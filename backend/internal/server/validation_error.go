package server

import (
	"encoding/json"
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

type validationIssue struct {
	Path    string            `json:"path"`
	Code    string            `json:"code"`
	Params  map[string]string `json:"params,omitempty"`
	Message string            `json:"message"`
}

func (e *validationError) MarshalJSON() ([]byte, error) {
	issues := make([]validationIssue, 0, len(e.fields))
	for _, field := range e.fields {
		issue := validationIssue{
			Path:    fieldPath(field.Namespace()),
			Code:    field.Tag(),
			Message: configs.ValidationMessage(field),
		}
		// Only expose limits. Other parameters can contain Go method names or control characters.
		if issue.Code == "min" || issue.Code == "max" || issue.Code == "gt" {
			issue.Params = map[string]string{"limit": field.Param(), "kind": field.Kind().String()}
		}
		issues = append(issues, issue)
	}

	return json.Marshal(struct {
		Message string            `json:"message"`
		Errors  []validationIssue `json:"errors"`
	}{
		Message: "Validation failed",
		Errors:  issues,
	})
}

// fieldPath drops the root struct name from a validator namespace, so
// "CreateGuestRequest.phoneNumber" becomes "phoneNumber".
func fieldPath(namespace string) string {
	if _, path, ok := strings.Cut(namespace, "."); ok {
		return path
	}
	return namespace
}
