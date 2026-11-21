package messaging

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
)

type API struct {
	Pool                   *pgxpool.Pool
	DefaultEN, DefaultHE   string
	TemplateEN, TemplateHE string
	BaseURL                string
	Metadata               Worker
	AccountID              string
}

func (a API) Register(g *echo.Group) {
	g.POST("/batches", a.preview)
	g.GET("/batches/:id", a.inspect)
	g.POST("/batches/:id/confirm", a.confirm)
	g.POST("/batches/:id/recipients/:invitationId/retry", a.retry)
	g.POST("/batches/:id/recipients/:invitationId/reconcile", a.reconcile)
}
