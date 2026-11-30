package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func AdminIdentity(c *echo.Context) error {
	return c.JSON(http.StatusOK, models.Admin{UserID: auth.UserID(c.Request().Context())})
}
