package routes

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/controllers"
)

func RegisterAdmin(api *echo.Group) {
	admin := api.Group("/admin")
	admin.GET("", controllers.AdminIdentity)
}
