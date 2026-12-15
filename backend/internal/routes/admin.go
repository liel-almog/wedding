package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/controllers"
)

func RegisterProtectedAdmin(protected *echo.Group) {
	admin := protected.Group("/admin")

	adminController := controllers.NewAdminController()

	admin.GET("/profile", adminController.Profile)
}
