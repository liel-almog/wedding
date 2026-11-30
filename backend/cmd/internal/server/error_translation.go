package server

import (
	"context"
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// translateErrors converts returned failures to native Echo errors. Echo's
// default HTTP error handler remains responsible for writing the response.
func translateErrors() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			err := next(c)
			if err == nil {
				return nil
			}

			// A recovered panic is an internal failure even if its cause carries
			// a domain error or an HTTP status.
			if _, ok := errors.AsType[*middleware.PanicStackError](err); ok {
				return apperrors.ErrInternalServer.Wrap(err)
			}
			if _, ok := errors.AsType[*apperrors.PanicError](err); ok {
				return apperrors.ErrInternalServer.Wrap(err)
			}
			if status := echo.StatusCode(err); status >= 400 && status <= 599 {
				return err
			}

			var public *echo.HTTPError
			switch {
			case errors.Is(err, context.DeadlineExceeded):
				public = apperrors.ErrRequestTimeout
			case errors.Is(err, context.Canceled):
				public = apperrors.ErrRequestCanceled
			case database.IsUnavailable(err):
				public = apperrors.ErrServiceUnavailable
			case errors.Is(err, apperrors.ErrAdminRequired):
				public = echo.NewHTTPError(http.StatusForbidden, apperrors.ErrAdminRequired.Error())
			case errors.Is(err, apperrors.ErrInvitationMissing):
				public = echo.NewHTTPError(http.StatusNotFound, apperrors.ErrInvitationMissing.Error())
			case errors.Is(err, apperrors.ErrResponseClosed):
				public = echo.NewHTTPError(http.StatusForbidden, apperrors.ErrResponseClosed.Error())
			case errors.Is(err, apperrors.ErrInvalidResponse):
				public = echo.NewHTTPError(http.StatusUnprocessableEntity, apperrors.ErrInvalidResponse.Error())
			case errors.Is(err, apperrors.ErrRevisionConflict):
				public = echo.NewHTTPError(http.StatusConflict, apperrors.ErrRevisionConflict.Error())
			default:
				public = apperrors.ErrInternalServer
			}

			return public.Wrap(err)
		}
	}
}
