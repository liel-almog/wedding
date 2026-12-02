package apperrors

import (
	"net/http"

	"github.com/labstack/echo/v5"
)

func toEchoError(status int) *echo.HTTPError {
	return echo.NewHTTPError(status, http.StatusText(status))
}

// HTTP errors use Echo's native type. Return shared values directly, or call
// Wrap to attach a cause without mutating the shared error or exposing its cause.
var (
	ErrConflict            = toEchoError(http.StatusConflict)
	ErrUnprocessableEntity = toEchoError(http.StatusUnprocessableEntity)
)

// Examples

/**

type dummyError struct{}

func (*dummyError) Error() string {
	return "dummy internal detail that must stay out of the response"
}

app.GET("/debug/custom-error", func(c *echo.Context) error {
		return &dummyError{}
	})

app.GET("/debug/explicit-error", func(c *echo.Context) error {
	return echo.NewHTTPError(
		http.StatusUnprocessableEntity,
		"dummy validation failed",
	).Wrap(&dummyError{})
})

*/
