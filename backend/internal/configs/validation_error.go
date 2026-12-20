package configs

import (
	"encoding/json"
	"net/http"

	"strings"

	"github.com/go-playground/validator/v10"
)

// ValidationError is the 400 response for a request body that failed validation.
// Echo's default error handler uses StatusCode for the status and MarshalJSON for the body.
type ValidationError struct {
	Fields validator.ValidationErrors
}

func (e *ValidationError) Error() string   { return e.Fields.Error() }
func (e *ValidationError) Unwrap() error   { return e.Fields }
func (e *ValidationError) StatusCode() int { return http.StatusBadRequest }

type validationIssue struct {
	Path    string            `json:"path"`
	Code    string            `json:"code"`
	Params  map[string]string `json:"params,omitempty"`
	Message string            `json:"message"`
}

func (e *ValidationError) MarshalJSON() ([]byte, error) {
	issues := make([]validationIssue, 0, len(e.Fields))
	for _, field := range e.Fields {
		issue := validationIssue{
			Path:    fieldPath(field.Namespace()),
			Code:    field.Tag(),
			Message: ValidationMessage(field),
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
