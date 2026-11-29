package routes

import (
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/controllers"
	"github.com/liel-almog/wedding/cmd/internal/repositories"
)

func RegisterGuest(app *echo.Echo, pool *pgxpool.Pool, weddingStart time.Time) {
	guest := controllers.Guest{Store: repositories.Guest{Pool: pool, Cutoff: weddingStart.Add(-72 * time.Hour)}}
	app.GET("/api/guest/invitation", guest.Get)
	app.PUT("/api/guest/rsvp", guest.Put)
}
