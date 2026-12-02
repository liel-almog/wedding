package server

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
)

// requestLogger records the final status and diagnostics for returned errors.
func requestLogger() echo.MiddlewareFunc {
	return middleware.RequestLoggerWithConfig(middleware.RequestLoggerConfig{
		HandleError: true, LogLatency: true,
		LogMethod: true, LogRoutePath: true, LogStatus: true,
		LogResponseSize: true,
		LogValuesFunc: func(c *echo.Context, v middleware.RequestLoggerValues) error {
			level := slog.LevelInfo

			attrs := []slog.Attr{
				slog.String("method", v.Method),
				slog.String("route", v.RoutePath),
				slog.Int("status", v.Status),
				slog.Duration("duration", v.Latency),
				slog.Int64("response_size", v.ResponseSize),
			}

			if v.Error != nil {
				if panicErr, ok := errors.AsType[*middleware.PanicStackError](v.Error); ok {
					attrs = append(attrs, slog.String("err", string(panicErr.Stack)))
				}

				attrs = append(attrs, slog.String("err", v.Error.Error()))

				slog.LogAttrs(c.Request().Context(), slog.LevelError.Level(), "request failed", attrs...)

				// apperrors.Log(c.Request().Context(), "request failed", v.Error, attrs...)
				return nil
			}

			if v.Status >= http.StatusInternalServerError {
				level = slog.LevelError
			}

			slog.LogAttrs(c.Request().Context(), level, "request completed", attrs...)
			return nil
		},
	})
}
