package server

import (
	"errors"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// translateErrors assigns HTTP status codes to application failures.
// Standard status text is public; wrapped causes remain available to logging.
func translateErrors() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			err := next(c)
			if err == nil {
				return nil
			}

			if status := echo.StatusCode(err); status >= 400 && status <= 599 {
				return err
			}

			switch {
			// Panics always produce 500, even when the panic wraps an HTTP error.
			case hasType[*middleware.PanicStackError](err):
				return echo.ErrInternalServerError
			case hasType[*apperrors.PanicError](err):
				return echo.ErrInternalServerError

			case hasType[*echo.HTTPError](err):
				return err

			default:
				return echo.ErrInternalServerError.Wrap(err)
			}
		}
	}
}

func hasType[E error](err error) bool {
	_, ok := errors.AsType[E](err)
	return ok
}
