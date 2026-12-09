package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/dto"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/services"
)

type AdminController interface {
	AdminIdentity(c *echo.Context) error
	Profile(c *echo.Context) error
}

type adminControllerImpl struct{ adminService services.AdminService }

func (*adminControllerImpl) AdminIdentity(c *echo.Context) error {
	userID, err := auth.UserID(c.Request().Context())
	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, models.Admin{UserID: userID})
}

func (*adminControllerImpl) Profile(c *echo.Context) error {
	ctx := c.Request().Context()
	customClaims, err := auth.ClerkCustomClaims(ctx)
	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, dto.AdminProfileResponse{FullName: customClaims.FullName})
}

func NewAdminController(ad services.AdminService) AdminController {
	return &adminControllerImpl{adminService: ad}
}
