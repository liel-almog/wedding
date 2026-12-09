package apperrors

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"runtime/debug"

	"github.com/jackc/pgx/v5/pgconn"
)

type ErrorLogger interface {
	slog.LogValuer
	error
}

// Log reports a failure at the boundary that handles it. Structured error
// details take precedence over error text. For PostgreSQL errors, it records
// the SQLSTATE and primary message.
func Log(ctx context.Context, message string, err error, attrs ...any) {
	attrs = append(attrs, "error_type", fmt.Sprintf("%T", err))
	pgErr, isPostgresError := errors.AsType[*pgconn.PgError](err)
	if detail, ok := errors.AsType[ErrorLogger](err); ok {
		attrs = append(attrs, "error", detail.LogValue())
	} else if !isPostgresError {
		attrs = append(attrs, "error", err.Error())
	}

	if isPostgresError {
		attrs = append(attrs, "sqlstate", pgErr.Code, "cause_message", pgErr.Message)
	}

	cause := err
	for errors.Unwrap(cause) != nil {
		cause = errors.Unwrap(cause)
	}

	attrs = append(attrs, "cause_type", fmt.Sprintf("%T", cause))
	slog.ErrorContext(ctx, message, attrs...)
}

// PanicError retains a panic's cause and current-goroutine stack without
// formatting the panic value, which may contain sensitive data.
type PanicError struct {
	cause     error
	stack     []byte
	valueType string
}

func NewPanicError(value any) *PanicError {
	cause, _ := value.(error)
	return &PanicError{cause: cause, stack: debug.Stack(), valueType: fmt.Sprintf("%T", value)}
}

func (e *PanicError) Error() string        { return ErrUnexpectedPanic.Error() }
func (e *PanicError) Is(target error) bool { return target == ErrUnexpectedPanic }
func (e *PanicError) Unwrap() error        { return e.cause }
func (e *PanicError) LogValue() slog.Value {
	return slog.GroupValue(slog.String("panic_type", e.valueType), slog.String("stack", string(e.stack)))
}
