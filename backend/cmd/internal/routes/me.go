package routes

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func Profile(c *echo.Context) error {
	ctx := c.Request().Context()
	claims := auth.ClerkSession(ctx)

	custom, ok := claims.Custom.(*models.ClerkCustomClaims)
	if !ok || custom == nil {
		return apperrors.ErrUnauthenticated
	}
	return c.JSON(http.StatusOK, map[string]any{"fullName": custom.FullName})
}
