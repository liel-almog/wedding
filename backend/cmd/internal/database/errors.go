package database

import (
	"context"
	"errors"
	"io"
	"log/slog"
	"net"
	"strings"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// failure retains the driver error for errors.As without formatting SQL, row
// details, connection strings, or bound values into application logs.
type failure struct {
	operation string
	state     string
	cause     error
}

func (e *failure) Error() string {
	if e.state != "" {
		return e.operation + " (SQLSTATE " + e.state + ")"
	}
	return e.operation + " failed"
}

func (e *failure) Unwrap() error { return e.cause }

func (e *failure) Is(target error) bool {
	if target != apperrors.ErrUnavailable {
		return false
	}
	switch e.state {
	case "40001", "40P01", "55P03", "53300", "57014", "57P01", "57P02", "57P03":
		// Serialization, deadlock, lock contention, capacity, cancellation or shutdown.
		return true
	}
	if e.state != "" {
		return strings.HasPrefix(e.state, "08")
	}
	var networkError *net.OpError
	return errors.As(e.cause, &networkError) || errors.Is(e.cause, io.EOF) ||
		errors.Is(e.cause, io.ErrUnexpectedEOF) || errors.Is(e.cause, context.DeadlineExceeded) ||
		pgconn.Timeout(e.cause)
}

// Failure records a database failure using a fixed operation name supplied by the caller.
func Failure(ctx context.Context, operation string, cause error) error {
	err := &failure{operation: operation, cause: cause}
	var pgErr *pgconn.PgError
	if errors.As(cause, &pgErr) {
		err.state = pgErr.Code
	}
	if !errors.Is(cause, context.Canceled) {
		slog.ErrorContext(ctx, "database operation failed", "operation", operation, "sqlstate", err.state)
	}
	return err
}
