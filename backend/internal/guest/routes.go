package guest

import "github.com/labstack/echo/v5"

func (api API) Register(e *echo.Echo) {
	e.GET("/api/guest/invitation", api.handle)
	e.PUT("/api/guest/rsvp", api.handle)
}
