package server

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// requestLogger records the final status and safe diagnostics for server failures.
func requestLogger() echo.MiddlewareFunc {
	return middleware.RequestLoggerWithConfig(middleware.RequestLoggerConfig{
		HandleError: true, LogLatency: true,
		LogMethod: true, LogRoutePath: true, LogStatus: true,
		LogValuesFunc: func(c *echo.Context, v middleware.RequestLoggerValues) error {
			attrs := []any{"method", v.Method, "route", v.RoutePath, "status", v.Status, "duration", v.Latency}
			if v.Error != nil && v.Status >= http.StatusInternalServerError {
				if panicErr, ok := errors.AsType[*middleware.PanicStackError](v.Error); ok {
					attrs = append(attrs, "stack", string(panicErr.Stack))
				}
				apperrors.Log(c.Request().Context(), "request failed", v.Error, attrs...)
				return nil
			}
			slog.InfoContext(c.Request().Context(), "request completed", attrs...)
			return nil
		},
	})
}
