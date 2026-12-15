package server

import (
	"net/http"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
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
		DenyHandler: func(c *echo.Context, _ string, _ error) error {
			// Echo's memory store sets Retry-After before calling this handler.
			message := "rate limit exceeded"
			switch seconds := c.Response().Header().Get(echo.HeaderRetryAfter); seconds {
			case "":
				return echo.NewHTTPError(http.StatusTooManyRequests, message)
			case "1":
				message += ", retry after 1 second"
			default:
				message += ", retry after " + seconds + " seconds"
			}
			return echo.NewHTTPError(http.StatusTooManyRequests, message)
		},
	}

	return middleware.RateLimiterWithConfig(config)
}
