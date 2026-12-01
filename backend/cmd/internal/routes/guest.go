package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/controllers"
)

func RegisterGuest(api *echo.Group, guest controllers.GuestController, requireAdmin echo.MiddlewareFunc) {
	group := api.Group("/guest")
	group.GET("/invitation", guest.Get)
	group.GET("/rsvp", guest.Get)
	group.PUT("/rsvp", guest.Put)
	group.GET("", guest.List, requireAdmin)
	group.PUT("/rsvp/batch", guest.PutBatch, requireAdmin)
}
