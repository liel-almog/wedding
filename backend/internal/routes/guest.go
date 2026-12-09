package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

// RegisterGuest registers the Clerk-protected guest creation endpoint.
func RegisterGuest(api *echo.Group) {
	guestRepository := repositories.NewGuestRepository(database.Pool())
	guestService := services.NewGuestService(guestRepository)
	guestController := controllers.NewGuestController(guestService)
	requireClerk := auth.RequireClerk()

	// Keep the original singular path for existing clients.
	api.POST("/guest", guestController.Create, requireClerk)
}
