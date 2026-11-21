package reporting

import (
	"encoding/csv"
	"github.com/labstack/echo/v5"
	"net/http"
	"strconv"
	"strings"
)

type Controller struct{ Service Service }

func (c Controller) counts(ctx *echo.Context) error {
	v, e := c.Service.Repository.Counts(ctx.Request().Context())
	if e != nil {
		return e
	}
	ctx.Response().Header().Set("Cache-Control", "no-store")
	return ctx.JSON(http.StatusOK, v)
}
func (c Controller) people(ctx *echo.Context) error {
	v, e := c.Service.Repository.People(ctx.Request().Context())
	if e != nil {
		return e
	}
	ctx.Response().Header().Set("Cache-Control", "no-store")
	return ctx.JSON(http.StatusOK, v)
}
func (c Controller) reviews(ctx *echo.Context) error {
	v, e := c.Service.Repository.Reviews(ctx.Request().Context())
	if e != nil {
		return e
	}
	ctx.Response().Header().Set("Cache-Control", "no-store")
	return ctx.JSON(http.StatusOK, v)
}
func (c Controller) export(ctx *echo.Context) error {
	people, err := c.Service.Repository.People(ctx.Request().Context())
	if err != nil {
		return err
	}
	ctx.Response().Header().Set("Content-Type", "text/csv; charset=utf-8")
	ctx.Response().Header().Set("Content-Disposition", `attachment; filename="attendees.csv"`)
	ctx.Response().Header().Set("Cache-Control", "no-store")
	w := csv.NewWriter(ctx.Response())
	if err = w.Write([]string{"invitation_id", "name", "dietary", "companion"}); err != nil {
		return err
	}
	for _, p := range people {
		if err = w.Write([]string{strconv.FormatInt(p.InvitationID, 10), csvCell(p.Name), csvCell(p.Dietary), strconv.FormatBool(p.Companion)}); err != nil {
			return err
		}
	}
	w.Flush()
	return w.Error()
}

func (c Controller) invitations(ctx *echo.Context) error {
	status := ctx.QueryParam("status")
	switch status {
	case "", "unanswered", "attending", "declined", "cancelled":
	default:
		return echo.NewHTTPError(http.StatusBadRequest, "invalid status")
	}
	v, e := c.Service.Repository.Invitations(ctx.Request().Context(), status, ctx.QueryParam("search"))
	if e != nil {
		return e
	}
	ctx.Response().Header().Set("Cache-Control", "no-store")
	return ctx.JSON(http.StatusOK, v)
}

// Spreadsheet programs may interpret user-supplied cells as formulas.
func csvCell(s string) string {
	trimmed := strings.TrimLeft(s, " \t\r\n")
	if len(trimmed) > 0 && strings.ContainsAny(trimmed[:1], "=+-@") {
		return "'" + s
	}
	return s
}
func (c Controller) exportAll(ctx *echo.Context) error {
	items, err := c.Service.Repository.Invitations(ctx.Request().Context(), "", "")
	if err != nil {
		return err
	}
	ctx.Response().Header().Set("Content-Type", "text/csv; charset=utf-8")
	ctx.Response().Header().Set("Content-Disposition", `attachment; filename="invitations.csv"`)
	ctx.Response().Header().Set("Cache-Control", "no-store")
	w := csv.NewWriter(ctx.Response())
	if err = w.Write([]string{"id", "name", "phone", "language", "allows_companion", "automatic_sending", "status", "dietary", "companion_name", "companion_dietary", "note"}); err != nil {
		return err
	}
	for _, v := range items {
		if err = w.Write([]string{strconv.FormatInt(v.ID, 10), csvCell(v.Name), csvCell(v.Phone), v.Language, strconv.FormatBool(v.AllowsCompanion), strconv.FormatBool(v.AutomaticSending), v.Status, csvCell(v.Dietary), csvCell(v.CompanionName), csvCell(v.CompanionDietary), csvCell(v.Note)}); err != nil {
			return err
		}
	}
	w.Flush()
	return w.Error()
}
