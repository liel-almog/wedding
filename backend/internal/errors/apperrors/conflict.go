package apperrors

import (
	"encoding/json"
	"fmt"
	"net/http"
)

// ConflictError is a 409 response whose code tells clients which conflict happened.
// Echo's default error handler uses StatusCode for the status and MarshalJSON for the body.
type ConflictError struct {
	code    string
	message string
	err     error
}

func (e *ConflictError) Error() string {
	if e.err == nil {
		return e.message
	}
	return fmt.Sprintf("%s: %v", e.message, e.err)
}

func (e *ConflictError) Unwrap() error   { return e.err }
func (e *ConflictError) StatusCode() int { return http.StatusConflict }

// Wrap returns a copy with a cause, which is logged but never sent to the client.
func (e *ConflictError) Wrap(err error) error {
	return &ConflictError{code: e.code, message: e.message, err: err}
}

func (e *ConflictError) MarshalJSON() ([]byte, error) {
	return json.Marshal(struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	}{
		Code:    e.code,
		Message: e.message,
	})
}
