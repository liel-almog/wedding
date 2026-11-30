package routes

import (
	"net/http"

	"github.com/clerk/clerk-sdk-go/v2/user"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
)

func Profile(c *echo.Context) error {
	ctx := c.Request().Context()
	userID := auth.UserID(ctx)
	if userID == "" {
		return c.JSON(http.StatusUnauthorized, map[string]string{
			"error": "sign in required",
		})
	}

	clerkUser, err := user.Get(ctx, userID)
	if err != nil {
		return c.JSON(http.StatusBadGateway, map[string]string{
			"error": "could not retrieve user profile",
		})
	}

	return c.JSON(http.StatusOK, map[string]any{
		"first_name": clerkUser.FirstName,
		"last_name":  clerkUser.LastName,
		"username":   clerkUser.Username,
	})
}
