package server

import (
	"context"
	"io/fs"
	"maps"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"strings"
	"testing"

	"github.com/clerk/clerk-sdk-go/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

// temporaryDatabase builds the schema from the migrations in session-only
// tables, so the real tables are never read or written.
func temporaryDatabase(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to a direct (not pooled) PostgreSQL connection")
	}

	parsed, err := url.Parse(dsn)
	if err != nil || strings.Contains(parsed.Host, "-pooler") {
		t.Fatal("TEST_DATABASE_URL must be a direct connection URL, not a pooled one")
	}

	config, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		t.Fatal("invalid TEST_DATABASE_URL")
	}
	// One session owns the temporary tables. Any new connection is restricted to
	// its own empty temporary schema too.
	config.MaxConns = 1
	config.AfterConnect = func(ctx context.Context, conn *pgx.Conn) error {
		_, err := conn.Exec(ctx, "SET search_path TO pg_temp")
		return err
	}

	pool, err := pgxpool.NewWithConfig(t.Context(), config)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)

	migrations, err := fs.Glob(os.DirFS("../../migrations"), "*.sql")
	if err != nil || len(migrations) == 0 {
		t.Fatal("no migrations found", err)
	}
	for _, name := range migrations {
		sql, err := os.ReadFile("../../migrations/" + name)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := pool.Exec(t.Context(), string(sql)); err != nil {
			t.Fatal(name, err)
		}
	}
	return pool
}

const resetGuest = `UPDATE guests SET first_name = 'Test', last_name = 'One', phone_number = '+972502345678',
	affiliation = 'both', language = 'english', rsvp = 'attending', notes = 'keep', allergies = 'nuts',
	custom_message = 'hi', plus_one_allowed = true, revision = 1,
	response_changed_at = NULL, response_edited_by = NULL WHERE id = 1`

func TestUpdateGuest(t *testing.T) {
	pool := temporaryDatabase(t)
	exec := func(sql string) {
		t.Helper()
		if _, err := pool.Exec(t.Context(), sql); err != nil {
			t.Fatal(err)
		}
	}
	exec(`INSERT INTO guests (first_name, phone_number, affiliation, invitation_uuid) VALUES
		('Test', '+972502345678', 'both', gen_random_uuid()),
		('Other', '+972523456789', 'both', gen_random_uuid())`)

	app := echo.NewWithConfig(echo.Config{JSONSerializer: V2JSONSerializer{}, Validator: configs.NewCustomValidator()})
	app.Use(translateErrors())
	controller := controllers.NewGuestController(services.NewGuestService(repositories.NewGuestRepository(pool)))
	app.PATCH("/guests/:id", controller.Update)

	patch := func(path, body string) int {
		claims := &clerk.SessionClaims{}
		claims.Subject = "user_test"
		req := httptest.NewRequest(http.MethodPatch, path, strings.NewReader(body))
		req = req.WithContext(clerk.ContextWithSessionClaims(req.Context(), claims))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		app.ServeHTTP(rec, req)
		return rec.Code
	}
	// row returns the saved guest, so that each case also proves what did not change.
	row := func() map[string]any {
		t.Helper()
		var guest map[string]any
		err := pool.QueryRow(t.Context(), `SELECT to_jsonb(g) - 'id' - 'invitation_uuid' - 'response_changed_at'
			FROM guests g WHERE id = 1`).Scan(&guest)
		if err != nil {
			t.Fatal(err)
		}
		return guest
	}

	// "changed at" must move exactly when the reply does, which is when the editor is recorded.
	changedAtSet := func() bool {
		t.Helper()
		var set bool
		if err := pool.QueryRow(t.Context(), "SELECT response_changed_at IS NOT NULL FROM guests WHERE id = 1").Scan(&set); err != nil {
			t.Fatal(err)
		}
		return set
	}

	type changes = map[string]any
	reply := func(columns changes) changes {
		columns["response_edited_by"] = "user_test"
		return columns
	}
	cases := []struct {
		body   string
		status int
		want   changes // columns that differ from the reset guest, besides revision
	}{
		{`{"revision":1}`, 200, changes{}},
		{`{"revision":1,"firstName":" New "}`, 200, changes{"first_name": "New"}},
		{`{"revision":1,"lastName":null}`, 200, changes{"last_name": nil}},
		{`{"revision":1,"lastName":"   "}`, 400, nil},
		{`{"revision":1,"phoneNumber":" +972 54-345-6789 "}`, 200, changes{"phone_number": "+972543456789"}},
		{`{"revision":1,"affiliation":"bride"}`, 200, changes{"affiliation": "bride"}},
		{`{"revision":1,"affiliation":" bride "}`, 200, changes{"affiliation": "bride"}},
		{`{"revision":1,"language":"hebrew"}`, 200, changes{"language": "hebrew"}},
		{`{"revision":1,"rsvp":"declined"}`, 200, reply(changes{"rsvp": "declined"})},
		{`{"revision":1,"rsvp":"attending"}`, 200, changes{}},
		{`{"revision":1,"notes":"new"}`, 200, reply(changes{"notes": "new"})},
		{`{"revision":1,"notes":""}`, 400, nil},
		{`{"revision":1,"notes":null}`, 200, reply(changes{"notes": nil})},
		{`{"revision":1,"allergies":null}`, 200, reply(changes{"allergies": nil})},
		{`{"revision":1,"customMessage":null}`, 200, changes{"custom_message": nil}},
		{`{"revision":1,"customMessage":" yo "}`, 200, changes{"custom_message": "yo"}},
		{`{"revision":1,"plusOneAllowed":false}`, 200, changes{"plus_one_allowed": false}},
		{`{"revision":1,"plusOneAllowed":null}`, 400, nil},
		{`{"revision":1,"firstName":"New","lastName":null,"plusOneAllowed":false,"rsvp":"maybe","notes":"new","allergies":null}`, 200,
			reply(changes{"first_name": "New", "last_name": nil, "plus_one_allowed": false, "rsvp": "maybe", "notes": "new", "allergies": nil})},
		// One changed reply field is enough, even when the others stay the same.
		{`{"revision":1,"rsvp":"attending","notes":"keep","allergies":"eggs"}`, 200, reply(changes{"allergies": "eggs"})},
		{`{"revision":1,"firstName":"   "}`, 400, nil},
		{`{"revision":1,"rsvp":null}`, 400, nil},
		{`{"revision":2,"notes":"stale"}`, 409, nil},
		{`{"revision":1,"phoneNumber":"+972523456789"}`, 409, nil},
	}
	for _, test := range cases {
		exec(resetGuest)
		want := row()
		if test.status == http.StatusOK {
			want["revision"] = float64(2)
			maps.Copy(want, test.want)
		}
		status := patch("/guests/1", test.body)
		if got := row(); status != test.status || !maps.Equal(got, want) {
			t.Errorf("%s: status %d, want %d\n got %v\nwant %v", test.body, status, test.status, got, want)
		}
		if got, wantSet := changedAtSet(), test.want["response_edited_by"] != nil; got != wantSet {
			t.Errorf("%s: changed at set = %v, want %v", test.body, got, wantSet)
		}
	}

	if status := patch("/guests/999", `{"revision":1,"notes":"x"}`); status != http.StatusNotFound {
		t.Errorf("unknown guest: status %d", status)
	}

	// An old row can hold '' where new ones hold NULL. Clearing it is not a new reply.
	exec(resetGuest)
	exec(`UPDATE guests SET notes = '' WHERE id = 1`)
	if status := patch("/guests/1", `{"revision":1,"notes":null}`); status != http.StatusOK {
		t.Fatalf("status %d", status)
	}
	if editor := row()["response_edited_by"]; editor != nil {
		t.Errorf("clearing empty notes was recorded as a reply by %v", editor)
	}
	if changedAtSet() {
		t.Error("clearing empty notes moved changed at")
	}
}
