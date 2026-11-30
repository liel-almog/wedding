package apperrors

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"runtime/debug"

	"github.com/jackc/pgx/v5/pgconn"
)

// Log reports a failure at the boundary that handles it. Arbitrary error strings
// may contain SQL values, tokens, or credentials, so only approved structured
// details and error types are logged.
func Log(ctx context.Context, message string, err error, attrs ...any) {
	attrs = append(attrs, "error_type", fmt.Sprintf("%T", err))
	if detail, ok := errors.AsType[interface {
		error
		slog.LogValuer
	}](err); ok {
		attrs = append(attrs, "error", detail.LogValue())
	}
	if pgErr, ok := errors.AsType[*pgconn.PgError](err); ok {
		attrs = append(attrs, "sqlstate", pgErr.Code)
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
