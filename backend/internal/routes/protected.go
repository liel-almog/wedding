package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
)

func Protected(api *echo.Group) *echo.Group {
	return api.Group("", auth.RequireClerk())
}

func noStore(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c *echo.Context) error {
		c.Response().Header().Set(echo.HeaderCacheControl, "no-store")
		return next(c)
	}
}
