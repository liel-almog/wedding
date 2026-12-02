package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func AdminIdentity(c *echo.Context) error {
	userID, err := auth.UserID(c.Request().Context())
	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, models.Admin{UserID: userID})
}
