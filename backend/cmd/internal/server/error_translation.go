package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/database"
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

			switch {
			// Panics always produce 500, even when the panic wraps an HTTP error.
			case hasType[*middleware.PanicStackError](err):
				return echo.ErrInternalServerError
			case hasType[*apperrors.PanicError](err):
				return echo.ErrInternalServerError

			case hasType[*pgconn.PgError](err):
				return echo.ErrInternalServerError

			case hasType[*echo.HTTPError](err):
				return err
			}

			if status := echo.StatusCode(err); status >= 400 && status <= 599 {
				return err
			}

			status := http.StatusInternalServerError
			switch {
			case errors.Is(err, context.DeadlineExceeded), errors.Is(err, context.Canceled), database.IsUnavailable(err):
				status = http.StatusServiceUnavailable
			case errors.Is(err, apperrors.ErrAdminRequired), errors.Is(err, apperrors.ErrResponseClosed):
				status = http.StatusForbidden
			case errors.Is(err, apperrors.ErrInvitationMissing):
				status = http.StatusNotFound
			case errors.Is(err, apperrors.ErrInvalidResponse):
				status = http.StatusUnprocessableEntity
			case errors.Is(err, apperrors.ErrRevisionConflict):
				status = http.StatusConflict
			}

			return echo.NewHTTPError(status, http.StatusText(status)).Wrap(err)
		}
	}
}

func hasType[E error](err error) bool {
	_, ok := errors.AsType[E](err)
	return ok
}
