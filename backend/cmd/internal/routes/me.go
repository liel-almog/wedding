package routes

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func Profile(c *echo.Context) error {
	ctx := c.Request().Context()
	claims := auth.ClerkSession(ctx)

	return c.JSON(http.StatusOK, map[string]any{
		"fullName": (claims.Custom).(*models.ClerkCustomClaims).FullName,
	})
}
