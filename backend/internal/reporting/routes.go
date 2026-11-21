package reporting

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
)

// Register must be called on the authenticated, allowlisted admin group.
func Register(group *echo.Group, pool *pgxpool.Pool) {
	c := Controller{Service{Repository{pool}}}
	group.GET("/invitations", c.invitations)
	group.GET("/reports/counts", c.counts)
	group.GET("/reports/attendees", c.people)
	group.GET("/reports/duplicate-names", c.reviews)
	group.GET("/reports/attendees.csv", c.export)
	group.GET("/reports/invitations.csv", c.exportAll)
}
