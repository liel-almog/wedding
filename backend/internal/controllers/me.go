package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/dto"
)

func Profile(c *echo.Context) error {
	ctx := c.Request().Context()
	customClaims, err := auth.ClerkCustomClaims(ctx)
	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, dto.AdminProfileResponse{FullName: customClaims.FullName})
}
