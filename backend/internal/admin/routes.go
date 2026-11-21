package admin

import "github.com/labstack/echo/v5"

func (a Invitations) Register(g *echo.Group) {
	g.PUT("/invitations/:id", a.edit)
	g.POST("/invitations/:id/contact", a.contact)
	g.POST("/invitations", a.create)
	g.POST("/invitations/:id/rotate", a.rotate)
}
