package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

type AdminController interface {
}

type adminControllerImpl struct{ adminService services.AdminService }

func AdminIdentity(c *echo.Context) error {
	userID, err := auth.UserID(c.Request().Context())
	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, models.Admin{UserID: userID})
}

func NewAdminController(ad services.AdminService) AdminController {
	return &adminControllerImpl{adminService: ad}
}
