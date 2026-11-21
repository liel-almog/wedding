package guest

import "github.com/labstack/echo/v5"

func (api API) RegisterAdmin(g *echo.Group) { g.PUT("/invitations/:id/rsvp", api.adminRSVP) }
