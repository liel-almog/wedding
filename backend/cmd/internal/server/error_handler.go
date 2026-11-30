// Package httperrors owns HTTP error classification, responses, and reporting.
package server

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

type response struct {
	Error        string `json:"error"`
	InvitationID int64  `json:"invitationId,omitempty"`
}

const (
	handledKey        = "wedding.error_handled"
	requestContextKey = "wedding.request_context"
)

// RequestLogger records the final status after error handling. Capture the
// original context before timeout middleware creates and cancels its child.
func CustomRequestLogger() echo.MiddlewareFunc {
	return middleware.RequestLoggerWithConfig(middleware.RequestLoggerConfig{
		BeforeNextFunc: func(c *echo.Context) { c.Set(requestContextKey, c.Request().Context()) },
		HandleError:    true, LogLatency: true, LogMethod: true, LogRoutePath: true, LogStatus: true,
		LogValuesFunc: func(c *echo.Context, v middleware.RequestLoggerValues) error {
			// Log route templates, never token-bearing paths, headers, or query strings.
			slog.InfoContext(c.Request().Context(), "request completed", "method", v.Method,
				"route", v.RoutePath, "status", v.Status, "duration", v.Latency)
			return nil
		},
	})
}

// ErrorHandler is the only HTTP failure boundary. It also handles errors after a
// response was committed, reporting them without attempting a second response.
func ErrorHandler(c *echo.Context, err error) {
	if err == nil || c.Get(handledKey) != nil {
		return
	}

	c.Set(handledKey, true)
	_, panicStack := errors.AsType[*middleware.PanicStackError](err)
	_, panicError := errors.AsType[*apperrors.PanicError](err)
	requestContext := c.Request().Context()
	if original, ok := c.Get(requestContextKey).(context.Context); ok {
		requestContext = original
	}
	if !panicStack && !panicError && errors.Is(err, context.Canceled) && errors.Is(requestContext.Err(), context.Canceled) {
		return // The client has gone away; there is no useful response to write.
	}

	status, message := classify(err)
	res, _ := echo.UnwrapResponse(c.Response())
	committed := res != nil && res.Committed
	if status >= http.StatusInternalServerError || committed {
		attrs := []any{"method", c.Request().Method, "route", c.Path(), "status", status, "response_committed", committed}
		if recovered, ok := errors.AsType[*middleware.PanicStackError](err); ok {
			attrs = append(attrs, "stack", string(recovered.Stack))
		}
		apperrors.Log(c.Request().Context(), "request failed", err, attrs...)
	}
	if committed {
		return
	}

	c.Response().Header().Set("Cache-Control", "no-store")
	if status == http.StatusUnauthorized {
		c.Response().Header().Set("WWW-Authenticate", `Bearer realm="wedding-admin"`)
	}
	body := response{Error: message}
	if invitationErr, ok := errors.AsType[*models.InvitationError](err); ok && status < 500 {
		body.InvitationID = invitationErr.InvitationID
	}
	var writeErr error
	if c.Request().Method == http.MethodHead {
		writeErr = c.NoContent(status)
	} else {
		writeErr = c.JSON(status, body)
	}
	if writeErr != nil && !errors.Is(writeErr, context.Canceled) {
		apperrors.Log(c.Request().Context(), "write error response failed", writeErr,
			"method", c.Request().Method, "route", c.Path())
	}
}

func classify(err error) (int, string) {
	// A panic is always an internal failure, even if its value is a domain error.
	if _, ok := errors.AsType[*middleware.PanicStackError](err); ok {
		return apperrors.ErrInternalServer.Code, apperrors.ErrInternalServer.Message
	}
	if _, ok := errors.AsType[*apperrors.PanicError](err); ok {
		return apperrors.ErrInternalServer.Code, apperrors.ErrInternalServer.Message
	}
	switch {
	case errors.Is(err, context.DeadlineExceeded):
		return apperrors.ErrRequestTimeout.Code, apperrors.ErrRequestTimeout.Message
	case errors.Is(err, context.Canceled):
		return apperrors.ErrRequestCanceled.Code, apperrors.ErrRequestCanceled.Message
	}
	if status := echo.StatusCode(err); status >= 400 && status <= 599 {
		// Explicit HTTP errors take priority over their low-level causes: a
		// truncated request body is a 400 even though it wraps an unexpected EOF.
		// Echo HTTPError.Message is explicitly chosen for the client. Preserve
		// it for every status; the wrapped cause stays private.
		if public, ok := errors.AsType[*echo.HTTPError](err); ok && public.Message != "" {
			return status, public.Message
		}
		if status == http.StatusRequestEntityTooLarge {
			return status, apperrors.ErrRequestBodyTooLarge.Message
		}
		return status, http.StatusText(status)
	}
	switch {
	case database.IsUnavailable(err):
		return apperrors.ErrServiceUnavailable.Code, apperrors.ErrServiceUnavailable.Message
	case errors.Is(err, apperrors.ErrAdminRequired):
		return http.StatusForbidden, apperrors.ErrAdminRequired.Error()
	case errors.Is(err, apperrors.ErrInvitationMissing):
		return http.StatusNotFound, apperrors.ErrInvitationMissing.Error()
	case errors.Is(err, apperrors.ErrResponseClosed):
		return http.StatusForbidden, apperrors.ErrResponseClosed.Error()
	case errors.Is(err, apperrors.ErrInvalidResponse):
		return http.StatusUnprocessableEntity, apperrors.ErrInvalidResponse.Error()
	case errors.Is(err, apperrors.ErrRevisionConflict):
		return http.StatusConflict, apperrors.ErrRevisionConflict.Error()
	default:
		return apperrors.ErrInternalServer.Code, apperrors.ErrInternalServer.Message
	}
}
