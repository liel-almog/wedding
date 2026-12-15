package routes

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func checkGuestStatus(t *testing.T, app *echo.Echo, status int) []byte {
	t.Helper()
	rec := httptest.NewRecorder()
	app.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/guests", nil))
	if rec.Code != status || (status != http.StatusForbidden && rec.Header().Get("Cache-Control") != "no-store") {
		t.Fatalf("status %d, Cache-Control %q", rec.Code, rec.Header().Get("Cache-Control"))
	}
	if strings.Contains(rec.Body.String(), "closed pool") {
		t.Fatal("leaked database error")
	}
	return rec.Body.Bytes()
}

// A closed pool makes database access fail deterministically without a connection.
func unavailableGuestController(t *testing.T) *controllers.GuestController {
	t.Helper()
	pool, err := pgxpool.New(t.Context(), "postgres://localhost/test?pool_min_conns=0")
	if err != nil {
		t.Fatal(err)
	}
	pool.Close()
	repo := repositories.NewGuestRepository(pool)
	return controllers.NewGuestController(services.NewGuestService(repo))
}

func TestGuestListRequiresClerk(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgres://localhost/test")
	t.Setenv("CLERK_SECRET_KEY", "test")
	t.Setenv("CORS_ALLOWED_ORIGINS", "http://localhost:3000")
	if err := configs.LoadEnv(); err != nil {
		t.Fatal(err)
	}
	app := echo.New()
	bindGuestHandlers(Protected(app.Group("/api")), unavailableGuestController(t))
	checkGuestStatus(t, app, http.StatusForbidden)
}

func TestGuestListDatabaseFailure(t *testing.T) {
	app := echo.New()
	bindGuestHandlers(app.Group("/api"), unavailableGuestController(t))
	checkGuestStatus(t, app, http.StatusInternalServerError)
}

func TestGuestListResponse(t *testing.T) {
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL for the PostgreSQL guest list test")
	}

	// Each request sees only its transaction's temporary table. Closing the
	// connection rolls back the fixture, including on test failure.
	request := func(empty bool) []byte {
		t.Helper()
		cfg, err := pgxpool.ParseConfig(dsn)
		if err != nil {
			t.Fatal(err)
		}
		cfg.MaxConns = 1
		cfg.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeExec
		cfg.AfterConnect = func(ctx context.Context, conn *pgx.Conn) error {
			query := `BEGIN;
    SET LOCAL search_path = pg_temp;
    CREATE TEMP TABLE guests ON COMMIT DROP AS
    SELECT id, first_name, last_name, '' AS phone_number, 'maybe' AS rsvp,
           NULL::text AS notes, NULL::text AS allergies, 'both' AS affiliation,
           'english' AS language, '' AS custom_message, false AS plus_one_allowed,
           '00000000-0000-0000-0000-000000000001'::uuid AS invitation_uuid
    FROM (VALUES (1,'Ada','Brown'), (4,'Zoe','Adams'), (3,'Ben','Adams'), (2,'Ben','Adams'))
    AS names(id, first_name, last_name)`
			if empty {
				query += " WHERE false"
			}
			_, err := conn.Exec(ctx, query)
			return err
		}
		pool, err := pgxpool.NewWithConfig(t.Context(), cfg)
		if err != nil {
			t.Fatal(err)
		}
		defer pool.Close()
		app := echo.New()
		repo := repositories.NewGuestRepository(pool)
		service := services.NewGuestService(repo)
		bindGuestHandlers(app.Group("/api"), controllers.NewGuestController(service))
		return checkGuestStatus(t, app, http.StatusOK)
	}
	if body := strings.TrimSpace(string(request(true))); body != "[]" {
		t.Fatalf("empty response: %s", body)
	}
	type guest struct {
		ID        int64  `json:"id"`
		FirstName string `json:"firstName"`
		LastName  string `json:"lastName"`
		RSVP      string `json:"rsvp"`
		Side      string `json:"affiliation"`
		Language  string `json:"language"`
	}
	var got []guest
	if err := json.Unmarshal(request(false), &got); err != nil {
		t.Fatal(err)
	}
	want := []guest{
		{2, "Ben", "Adams", "maybe", "both", "english"},
		{3, "Ben", "Adams", "maybe", "both", "english"},
		{4, "Zoe", "Adams", "maybe", "both", "english"},
		{1, "Ada", "Brown", "maybe", "both", "english"},
	}
	if !slices.Equal(got, want) {
		t.Errorf("unexpected guest list: %+v", got)
	}
}
