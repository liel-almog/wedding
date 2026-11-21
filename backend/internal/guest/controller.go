package guest

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"github.com/labstack/echo/v5"
	"io"
	"net/http"
	"strings"
	"time"
)

func (api API) handle(c *echo.Context) error {
	c.Response().Header().Set("Cache-Control", "no-store")
	c.Response().Header().Set("Referrer-Policy", "no-referrer")
	token, ok := strings.CutPrefix(c.Request().Header.Get("Authorization"), "Bearer ")
	raw, err := base64.RawURLEncoding.Strict().DecodeString(token)
	if !ok || err != nil || len(raw) != 32 || base64.RawURLEncoding.EncodeToString(raw) != token {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	hash := sha256.Sum256(raw)
	ctx := c.Request().Context()
	write := c.Request().Method == http.MethodPut
	var input change
	if write {
		reader := http.MaxBytesReader(c.Response(), c.Request().Body, 16<<10)
		dec := json.NewDecoder(reader)
		dec.DisallowUnknownFields()
		if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
			return echo.NewHTTPError(400, "invalid RSVP payload")
		}
	}
	inv, conflict, err := api.process(ctx, hash[:], write, input)
	if err != nil {
		return err
	}
	inv.AllowedActions = inv.allowedActions(time.Now())
	if conflict {
		return c.JSON(409, inv)
	}
	return c.JSON(200, inv)
}
