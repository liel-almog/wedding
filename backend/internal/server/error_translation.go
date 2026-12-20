package server

import (
	"errors"

	"github.com/go-playground/validator/v10"
	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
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

			// Panics always produce 500, even when the panic wraps an HTTP error.
			// These must be checked before the status passthrough below.
			if hasType[*middleware.PanicStackError](err) || hasType[*apperrors.PanicError](err) {
				return echo.ErrInternalServerError.Wrap(err)
			}

			if status := echo.StatusCode(err); status >= 400 && status <= 599 {
				return err
			}

			fields, hasValidationErrors := errors.AsType[validator.ValidationErrors](err)
			switch {
			case hasValidationErrors:
				return &configs.ValidationError{Fields: fields}
			case hasType[*echo.HTTPError](err):
				return err
			case hasType[*validator.InvalidValidationError](err):
				return echo.ErrBadRequest.Wrap(err)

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
