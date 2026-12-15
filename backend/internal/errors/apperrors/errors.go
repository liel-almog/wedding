package apperrors

import (
	"errors"
	"log/slog"
	"strings"
)

var ErrDatabseUnavailable = errors.New("database temporarily unavailable")

var (
	ErrInvalidEnv                    = errors.New("invalid environment")
	ErrInvitationMissing             = errors.New("invitation unavailable")
	ErrRevisionConflict              = errors.New("revision conflict")
	ErrResponseClosed                = errors.New("response window closed")
	ErrInvalidResponse               = errors.New("invalid response")
	ErrAdminRequired                 = errors.New("admin access required")
	ErrUnexpectedPanic               = errors.New("unexpected panic")
	ErrInvitationRowCount            = errors.New("unexpected invitation row count")
	ErrInvitationRevisionNotAdvanced = errors.New("invitation revision did not advance")
	ErrRSVPRowCount                  = errors.New("unexpected RSVP row count")
	ErrGuestPhoneAlreadyExists       = errors.New("guest phone number already exists")
	ErrGuestNotFound                 = errors.New("guest not found")
)

type MissingEnvError struct {
	Env []string
}

func (e *MissingEnvError) Error() string {
	return "missing environment variables: " + strings.Join(e.Env, ", ")
}

func (e *MissingEnvError) LogValue() slog.Value {
	return slog.GroupValue(slog.Any("missing_environment", e.Env))
}
