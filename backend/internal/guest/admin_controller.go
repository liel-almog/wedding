package guest

import (
	"encoding/json"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/labstack/echo/v5"
)

// RegisterAdmin registers manual RSVP writes on an authenticated admin group.

func (api API) adminRSVP(c *echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		return echo.NewHTTPError(404, "invitation unavailable")
	}

	var input adminChange
	dec := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 16<<10))
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid RSVP payload")
	}

	adminID, ok := c.Get("adminID").(string)
	if !ok || adminID == "" {
		return echo.NewHTTPError(401, "authentication required")
	}

	inv, conflict, err := api.processAdmin(c.Request().Context(), id, input, adminID)
	if err != nil {
		return err
	}

	inv.AllowedActions = inv.allowedActions(time.Now())
	c.Response().Header().Set("Cache-Control", "no-store")
	if conflict {
		return c.JSON(409, inv)
	}
	return c.JSON(200, inv)
}
