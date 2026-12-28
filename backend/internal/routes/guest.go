package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func RegisterProtectedGuests(protected *echo.Group) {
	guestRepository := repositories.NewGuestRepository(database.Pool())
	guestService := services.NewGuestService(guestRepository)
	guestController := controllers.NewGuestController(guestService)

	bindGuestHandlers(protected, guestController)
}

func bindGuestHandlers(protected *echo.Group, guestController *controllers.GuestController) {
	guests := protected.Group("/guests")
	guests.POST("", guestController.Create, noStore)
	guests.GET("", guestController.List, noStore)
	guests.GET("/:id", guestController.Get, noStore)
	guests.PATCH("/:id", guestController.Update, noStore)
	guests.POST("/:id/invitation/rotate", guestController.RotateInvitation)
}
