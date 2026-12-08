package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

// RegisterGuest registers invitation reads authenticated by invitation token.
// func RegisterGuest(api *echo.Group, guest controllers.GuestController) {
// 	group := api.Group("/guest")
// 	group.GET("/invitation", guest.Get)
// 	group.GET("/rsvp", guest.Get)
// }

func RegisterGuest(api *echo.Group) {
	guestRepository := repositories.NewGuestCreationRepository(database.Pool())
	guestService := services.NewGuestCreationService(guestRepository)
	guestController := controllers.NewGuestCreationController(guestService)
	requireClerk := auth.RequireClerk()

	group := api.Group("/guest")
	group.POST("", guestController.Create, requireClerk)
}
