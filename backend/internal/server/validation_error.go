package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/go-playground/validator/v10"
	"github.com/liel-almog/wedding/internal/configs"
)

// validationError is the 400 response for a request body that failed validation.
// Echo's default error handler uses StatusCode for the status and MarshalJSON for the body.
type validationError struct {
	fields validator.ValidationErrors
}

func (e *validationError) Error() string   { return e.fields.Error() }
func (e *validationError) Unwrap() error   { return e.fields }
func (e *validationError) StatusCode() int { return http.StatusBadRequest }

// MarshalJSON maps each failing field path, such as "items[0].quantity", to the
// validator's English messages for it.
func (e *validationError) MarshalJSON() ([]byte, error) {
	translated := e.fields.Translate(configs.GetTranslator())

	fields := make(map[string][]string, len(translated))
	for namespace, message := range translated {
		path := fieldPath(namespace)
		fields[path] = append(fields[path], message)
	}

	return json.Marshal(struct {
		Message string              `json:"message"`
		Errors  map[string][]string `json:"errors"`
	}{
		Message: "Validation failed",
		Errors:  fields,
	})
}

func asValidationError(err error) (*validationError, bool) {
	fields, ok := errors.AsType[validator.ValidationErrors](err)
	if !ok {
		return nil, false
	}
	return &validationError{fields: fields}, true
}

// fieldPath drops the root struct name from a validator namespace, so
// "CreateGuestRequest.phoneNumber" becomes "phoneNumber".
func fieldPath(namespace string) string {
	if _, path, ok := strings.Cut(namespace, "."); ok {
		return path
	}
	return namespace
}
