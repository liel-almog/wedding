package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func RegisterAdmin(api *echo.Group) {
	admin := api.Group("/admin")

	adminRepository := repositories.NewAdminRepository(database.Pool())
	adminService := services.NewAdminService(adminRepository)
	adminController := controllers.NewAdminController(adminService)
	requireClerk := auth.RequireClerk()

	admin.GET("/profile", adminController.Profile, requireClerk)
}
