package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func RegisterGuest(api *echo.Group) {
	guestRepository := repositories.NewGuestRepository(database.Pool())
	guestService := services.NewGuestService(guestRepository)
	guestController := controllers.NewGuestController(guestService)
	requireClerk := auth.RequireClerk()

	api.POST("/guests", guestController.Create, requireClerk)
	api.GET("/guests", guestController.List, requireClerk)
	api.POST("/guests/:id/invitation/rotate", guestController.RotateInvitation, requireClerk)
}
