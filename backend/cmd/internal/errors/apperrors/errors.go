package apperrors

import (
	"errors"
	"strings"
)

var ErrUnavailable = errors.New("database temporarily unavailable")

var ErrInvalidEnv = errors.New("invalid environment")

type MissingEnvError struct {
	Env []string
}

func (e *MissingEnvError) Error() string {
	return "missing environment variables: " + strings.Join(e.Env, ", ")
}
