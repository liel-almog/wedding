package database

import (
	"bytes"
	"context"
	"errors"
	"io"
	"log/slog"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

func TestFailure(t *testing.T) {
	var logs bytes.Buffer
	previous := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&logs, nil)))
	t.Cleanup(func() { slog.SetDefault(previous) })

	for _, tc := range []struct {
		name        string
		cause       error
		unavailable bool
	}{
		{"deadlock", &pgconn.PgError{Code: "40P01", Detail: "private row"}, true},
		{"serialization", &pgconn.PgError{Code: "40001"}, true},
		{"lock timeout", &pgconn.PgError{Code: "55P03"}, true},
		{"connection lost at commit", io.ErrUnexpectedEOF, true},
		{"deadline", context.DeadlineExceeded, true},
		{"missing table", &pgconn.PgError{Code: "42P01", Message: "private relation"}, false},
		{"overflow", &pgconn.PgError{Code: "22003"}, false},
		{"driver failure", errors.New("private DSN"), false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			logs.Reset()
			err := Failure(t.Context(), "write RSVP", tc.cause)
			if !errors.Is(err, tc.cause) || errors.Is(err, apperrors.ErrUnavailable) != tc.unavailable {
				t.Fatalf("incorrect classification for %v", err)
			}
			for _, text := range []string{err.Error(), logs.String()} {
				if !strings.Contains(text, "write RSVP") || strings.Contains(text, "private") {
					t.Fatalf("unsafe or missing operation diagnostic: %s", text)
				}
				var pgErr *pgconn.PgError
				if errors.As(tc.cause, &pgErr) && !strings.Contains(text, pgErr.Code) {
					t.Errorf("missing SQLSTATE: %s", text)
				}
			}
		})
	}
}
