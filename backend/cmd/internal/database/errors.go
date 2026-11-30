package database

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"strings"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/puddle/v2"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/errors/pgerrors"
)

// failure retains the driver cause without exposing SQL, row values, or DSNs.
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
	return target == apperrors.ErrDatabseUnavailable && IsUnavailable(e.cause)
}
func (e *failure) LogValue() slog.Value {
	return slog.GroupValue(slog.String("operation", e.operation), slog.String("sqlstate", e.state),
		slog.String("cause_type", fmt.Sprintf("%T", e.cause)))
}

// IsUnavailable recognizes both raw and wrapped driver failures. Returning a
// pgx error directly is sufficient for the HTTP boundary to classify it.
func IsUnavailable(err error) bool {
	if errors.Is(err, apperrors.ErrDatabseUnavailable) {
		return true
	}
	if joined, ok := errors.AsType[interface {
		error
		Unwrap() []error
	}](err); ok {
		for _, cause := range joined.Unwrap() {
			if IsUnavailable(cause) {
				return true
			}
		}
		return false
	}
	if pgErr, ok := errors.AsType[*pgconn.PgError](err); ok {
		switch pgErr.Code {
		case pgerrors.SerializationFailure, pgerrors.DeadlockDetected,
			pgerrors.LockNotAvailable, pgerrors.TooManyConnections,
			pgerrors.QueryCanceled, pgerrors.AdminShutdown,
			pgerrors.CrashShutdown, pgerrors.CannotConnectNow:
			return true
		}
		return strings.HasPrefix(pgErr.Code, "08")
	}
	_, connectFailure := errors.AsType[*pgconn.ConnectError](err)
	_, networkFailure := errors.AsType[*net.OpError](err)
	return connectFailure || networkFailure || errors.Is(err, net.ErrClosed) ||
		errors.Is(err, pgconn.ErrConnClosed) || errors.Is(err, puddle.ErrClosedPool) || errors.Is(err, io.EOF) ||
		errors.Is(err, io.ErrUnexpectedEOF) || errors.Is(err, context.DeadlineExceeded) || pgconn.Timeout(err)
}

// Failure adds a fixed operation name without logging. The caller that handles
// the error owns logging; callers may also return raw driver errors directly.
func Failure(operation string, cause error) error {
	err := &failure{operation: operation, cause: cause}
	if pgErr, ok := errors.AsType[*pgconn.PgError](cause); ok {
		err.state = pgErr.Code
	}
	return err
}
