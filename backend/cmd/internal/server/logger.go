package server

import (
	"log/slog"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
)

// requestLogger records the final status after error handling. Capture the
// original context before timeout middleware creates and cancels its child.
func requestLogger() echo.MiddlewareFunc {
	return middleware.RequestLoggerWithConfig(middleware.RequestLoggerConfig{
		HandleError: true, LogLatency: true, LogMethod: true, LogRoutePath: true, LogStatus: true,
		LogValuesFunc: func(c *echo.Context, v middleware.RequestLoggerValues) error {
			// Log route templates, never token-bearing paths, headers, or query strings.
			slog.InfoContext(c.Request().Context(), "request completed", "method", v.Method, "route", v.RoutePath, "status", v.Status, "duration", v.Latency)
			return nil
		},
	})
}
