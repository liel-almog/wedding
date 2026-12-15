package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/controllers"
	"github.com/liel-almog/wedding/internal/database"
	"github.com/liel-almog/wedding/internal/repositories"
	"github.com/liel-almog/wedding/internal/services"
)

func RegisterProtectedGuest(protected *echo.Group) {
	guestRepository := repositories.NewGuestRepository(database.Pool())
	guestService := services.NewGuestService(guestRepository)
	guestController := controllers.NewGuestController(guestService)

	guests := protected.Group("/guests")
	guests.POST("", guestController.Create, noStore)
	guests.GET("", guestController.List, noStore)
	guests.POST("/:id/invitation/rotate", guestController.RotateInvitation)
}

func noStore(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c *echo.Context) error {
		c.Response().Header().Set(echo.HeaderCacheControl, "no-store")
		return next(c)
	}
}
