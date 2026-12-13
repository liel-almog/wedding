package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func RegisterProtectedAdmin(protected *echo.Group) {
	admin := protected.Group("/admin")

	adminRepository := repositories.NewAdminRepository(database.Pool())
	adminService := services.NewAdminService(adminRepository)
	adminController := controllers.NewAdminController(adminService)

	admin.GET("/profile", adminController.Profile)
}
