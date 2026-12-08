package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/controllers"
)

// RegisterGuest registers the Clerk-protected guest creation endpoint.
func RegisterGuest(api *echo.Group, guest controllers.GuestController, requireClerk echo.MiddlewareFunc) {
	api.POST("/guests", guest.Create, requireClerk)
	// Keep the original singular path for existing clients.
	api.POST("/guest", guest.Create, requireClerk)
}
