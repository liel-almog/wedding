package apperrors

import (
	"net/http"

	"github.com/labstack/echo/v5"
)

// HTTP errors use Echo's native type. Return shared values directly, or call
// Wrap to attach a cause without mutating the shared error or exposing its cause.
var (
	ErrUnauthenticated     = echo.NewHTTPError(http.StatusUnauthorized, "valid admin session required")
	ErrJSONRequired        = echo.NewHTTPError(http.StatusUnsupportedMediaType, "content type must be application/json")
	ErrInvalidJSON         = echo.NewHTTPError(http.StatusBadRequest, "request body must contain one valid UTF-8 JSON value")
	ErrRequestBodyRead     = echo.NewHTTPError(http.StatusBadRequest, "could not read request body")
	ErrRequestBodyTooLarge = echo.NewHTTPError(http.StatusRequestEntityTooLarge, "request body exceeds the maximum allowed size")
	ErrInvalidRequest      = echo.NewHTTPError(http.StatusUnprocessableEntity, "request contains unknown fields or invalid field values")
	ErrInternalServer      = echo.NewHTTPError(http.StatusInternalServerError, "internal server error")
	ErrRequestTimeout      = echo.NewHTTPError(http.StatusServiceUnavailable, "request timed out")
	ErrRequestCanceled     = echo.NewHTTPError(http.StatusServiceUnavailable, "request canceled")
	ErrServiceUnavailable  = echo.NewHTTPError(http.StatusServiceUnavailable, "service temporarily unavailable")
)
