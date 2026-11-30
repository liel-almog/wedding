package repositories

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"math"
	"os"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to a migrated local test database")
	}
	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		t.Fatal("invalid test database configuration")
	}
	switch cfg.ConnConfig.Host {
	case "localhost", "127.0.0.1", "::1":
	default:
		t.Fatal("test requires a loopback database")
	}
	for _, fallback := range cfg.ConnConfig.Fallbacks {
		if fallback.Host != cfg.ConnConfig.Host {
			t.Fatal("test requires a single local database")
		}
	}
	pool, err := pgxpool.NewWithConfig(t.Context(), cfg)
	if err != nil {
		t.Fatal("open test pool")
	}
	t.Cleanup(pool.Close)
	return pool
}

func testInvitation(t *testing.T, ctx context.Context, pool *pgxpool.Pool, plusOne bool, revision int64) (int64, []byte) {
	t.Helper()
	var raw [32]byte
	rand.Read(raw[:])
	hash := sha256.Sum256(raw[:])
	var id int64
	err := pool.QueryRow(ctx, `INSERT INTO invitations(recipient_name,language,plus_one_allowed,phone_number,token_hash,revision)
		VALUES('Test Guest','en',$1,'+12025550100',$2,$3) RETURNING id`, plusOne, hash[:], revision).Scan(&id)
	if err != nil {
		t.Fatalf("create test invitation: %v", err)
	}
	t.Cleanup(func() {
		cleanup, stop := context.WithTimeout(context.Background(), 5*time.Second)
		defer stop()
		if _, err := pool.Exec(cleanup, `DELETE FROM invitations WHERE id=$1`, id); err != nil {
			t.Errorf("remove test invitation: %v", err)
		}
	})
	return id, hash[:]
}

func TestConcurrentRSVP(t *testing.T) {
	pool := testPool(t)
	ctx, cancel := context.WithTimeout(t.Context(), 15*time.Second)
	defer cancel()
	const revision = 1
	_, hash := testInvitation(t, ctx, pool, true, revision)
	store := services.Guest{Store: Guest{Pool: pool}, Cutoff: time.Now().Add(time.Hour)}
	type result struct {
		inv models.Invitation
		err error
	}
	results := make(chan result, 2)
	start := make(chan struct{})
	for _, name := range []string{"Alex", "Robin"} {
		go func() {
			<-start
			i, e := store.Update(ctx, hash, models.RSVPRequest{Revision: revision, Action: "respond", Answer: &models.Answer{Status: "attending", CompanionName: name}})
			results <- result{i, e}
		}()
	}
	close(start)
	first, second := <-results, <-results
	if first.err != nil {
		first, second = second, first
	}
	if first.err != nil || !errors.Is(second.err, models.ErrStale) {
		t.Fatalf("edits returned %v and %v", first.err, second.err)
	}
	saved, err := store.Get(ctx, hash)
	if err != nil || saved.Revision != revision+1 || saved.Answer == nil || first.inv.Answer == nil || second.inv.Answer == nil ||
		*saved.Answer != *first.inv.Answer || *saved.Answer != *second.inv.Answer || second.inv.Revision != saved.Revision {
		t.Fatalf("saved and conflicting views differ: saved=%+v first=%+v second=%+v err=%v", saved, first, second, err)
	}
}

func requireSQLState(t *testing.T, err error, code string) {
	t.Helper()
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != code {
		t.Fatalf("expected SQLSTATE %s, got %v", code, err)
	}
}

func TestDatabaseCompanionIntegrity(t *testing.T) {
	pool := testPool(t)
	ctx, cancel := context.WithTimeout(t.Context(), 15*time.Second)
	defer cancel()
	id, hash := testInvitation(t, ctx, pool, false, 1)
	store := services.Guest{Store: Guest{Pool: pool}, Cutoff: time.Now().Add(time.Hour)}
	const addCompanion = `INSERT INTO rsvps(invitation_id, status, companion_name, last_editor)
		VALUES ($1, 'attending', $2, 'guest')`
	_, err := pool.Exec(ctx, addCompanion, id, "Alex")
	requireSQLState(t, err, "23503")

	var revision int64
	err = pool.QueryRow(ctx, "UPDATE invitations SET plus_one_allowed=true WHERE id=$1 RETURNING revision", id).Scan(&revision)
	if err != nil || revision != 2 {
		t.Fatalf("enable companion: revision=%d, err=%v", revision, err)
	}
	_, err = pool.Exec(ctx, addCompanion, id, "\t")
	requireSQLState(t, err, "23514")
	if _, err := pool.Exec(ctx, addCompanion, id, "Alex"); err != nil {
		t.Fatal(err)
	}
	_, err = pool.Exec(ctx, "UPDATE invitations SET plus_one_allowed=false WHERE id=$1", id)
	requireSQLState(t, err, "23503")

	inv, err := store.Update(ctx, hash, models.RSVPRequest{Revision: 2, Action: "respond", Answer: &models.Answer{Status: "declined"}})
	if !errors.Is(err, models.ErrStale) || inv.Revision != 3 || !inv.PlusOneAllowed || inv.Answer == nil || inv.Answer.CompanionName != "Alex" {
		t.Fatalf("stale write after direct SQL: %+v, err=%v", inv, err)
	}
	if _, err := pool.Exec(ctx, "UPDATE rsvps SET companion_name=NULL WHERE invitation_id=$1", id); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "UPDATE invitations SET plus_one_allowed=false WHERE id=$1", id); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, "DELETE FROM rsvps WHERE invitation_id=$1", id); err != nil {
		t.Fatal(err)
	}
	inv, err = store.Get(ctx, hash)
	if err != nil || inv.Revision != 6 || inv.PlusOneAllowed || inv.Answer != nil {
		t.Fatalf("direct SQL changes: %+v, err=%v", inv, err)
	}
}

func TestFailedRevisionUpdateRollsBackAnswer(t *testing.T) {
	pool := testPool(t)
	ctx, cancel := context.WithTimeout(t.Context(), 15*time.Second)
	defer cancel()

	// The second write reaches its AFTER trigger and fails there. Both the
	// previously saved answer and its revision must survive the aborted write.
	_, hash := testInvitation(t, ctx, pool, true, math.MaxInt64-1)
	store := services.Guest{Store: Guest{Pool: pool}, Cutoff: time.Now().Add(time.Hour)}
	original := models.Answer{Status: "attending", CompanionName: "Alex"}
	_, err := store.Update(ctx, hash, models.RSVPRequest{Revision: math.MaxInt64 - 1, Action: "respond", Answer: &original})
	if err != nil {
		t.Fatal(err)
	}
	_, err = store.Update(ctx, hash, models.RSVPRequest{Revision: math.MaxInt64, Action: "respond", Answer: &models.Answer{Status: "declined"}})
	requireSQLState(t, err, "22003")
	saved, err := store.Get(ctx, hash)
	if err != nil || saved.Revision != math.MaxInt64 || saved.Answer == nil || *saved.Answer != original {
		t.Fatalf("aborted update changed saved RSVP: %+v, err=%v", saved, err)
	}
}

func TestSaveAnswerError(t *testing.T) {
	for _, tt := range []struct {
		code, constraint, table string
		invalid                 bool
	}{
		{"23503", "rsvps_companion_eligible", "rsvps", true},
		{"23514", "rsvps_companion_named", "rsvps", true},
		{"23514", "unknown_constraint", "rsvps", false},
		{"23503", "rsvps_companion_eligible", "other_table", false},
		{"22003", "", "", false},
	} {
		cause := &pgconn.PgError{Code: tt.code, ConstraintName: tt.constraint, TableName: tt.table}
		err := saveAnswerError(t.Context(), cause)
		if errors.Is(err, models.ErrInvalid) != tt.invalid {
			t.Errorf("%+v: got %v", tt, err)
		}
		if !tt.invalid && !errors.Is(err, cause) {
			t.Errorf("%+v: lost driver error", tt)
		}
	}
}
