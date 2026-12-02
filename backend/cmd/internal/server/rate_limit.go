package server

import (
	"time"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

const (
	rateLimitRate      = 10
	rateLimitBurst     = 30
	rateLimitExpiresIn = 1 * time.Minute
)

func rateLimit() echo.MiddlewareFunc {
	config := middleware.RateLimiterConfig{
		Skipper: middleware.DefaultSkipper,
		Store: middleware.NewRateLimiterMemoryStoreWithConfig(
			middleware.RateLimiterMemoryStoreConfig{Rate: rateLimitRate, Burst: rateLimitBurst, ExpiresIn: rateLimitExpiresIn},
		),
		IdentifierExtractor: func(c *echo.Context) (string, error) {
			id := c.RealIP()
			return id, nil
		},
		ErrorHandler: func(c *echo.Context, err error) error {
			return echo.ErrForbidden
		},
		DenyHandler: func(c *echo.Context, identifier string, err error) error {
			err = &apperrors.RateLimitError{
				RetryAfter: rateLimitExpiresIn.Seconds(),
			}

			c.Response().Header().Add("Retry-After", rateLimitExpiresIn.String())

			return echo.HTTPError{
				Code:    echo.ErrTooManyRequests.StatusCode(),
				Message: err.Error(),
			}.Wrap(err)
		},
	}

	return middleware.RateLimiterWithConfig(config)
}
