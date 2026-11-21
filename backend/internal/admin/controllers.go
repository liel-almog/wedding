package admin

import (
	"encoding/json"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/labstack/echo/v5"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
)

func (a Invitations) create(c *echo.Context) error {
	var in invitationInput
	d := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 16384))
	d.DisallowUnknownFields()
	if d.Decode(&in) != nil || d.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid invitation")
	}
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" || !phonePattern.MatchString(in.Phone) || (in.Language != "he" && in.Language != "en") {
		return echo.NewHTTPError(422, "invalid invitation")
	}
	token, hash, encrypted, err := a.token()
	if err != nil {
		return err
	}
	var id int64
	id, err = a.createRecord(c.Request().Context(), in, hash, encrypted)
	if err != nil {
		return err
	}
	c.Response().Header().Set("Cache-Control", "no-store")
	return c.JSON(201, map[string]any{"id": id, "token": token})
}
func (a Invitations) rotate(c *echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	token, hash, encrypted, err := a.token()
	if err != nil {
		return err
	}
	found, err := a.rotateRecord(c.Request().Context(), id, hash, encrypted)
	if err != nil {
		return err
	}
	if !found {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	c.Response().Header().Set("Cache-Control", "no-store")
	return c.JSON(200, map[string]any{"id": id, "token": token})
}

func (a Invitations) edit(c *echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	var in struct {
		invitationInput
		Revision int64 `json:"revision"`
	}
	d := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 16384))
	d.DisallowUnknownFields()
	if d.Decode(&in) != nil || d.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid invitation")
	}
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" || !phonePattern.MatchString(in.Phone) || (in.Language != "he" && in.Language != "en") {
		return echo.NewHTTPError(422, "invalid invitation")
	}
	rev, conflict, err := a.editRecord(c.Request().Context(), id, in.invitationInput, in.Revision)
	if errors.Is(err, pgx.ErrNoRows) {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	if errors.Is(err, errCompanionInUse) {
		return echo.NewHTTPError(422, "remove companion from RSVP first")
	}
	if err != nil {
		return err
	}
	if conflict {
		return c.JSON(409, map[string]any{"revision": rev})
	}
	return c.JSON(200, map[string]any{"id": id, "revision": rev})
}

func (a Invitations) contact(c *echo.Context) error {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	var phone string
	phone, err = a.phone(c.Request().Context(), id)
	if errors.Is(err, pgx.ErrNoRows) {
		return echo.NewHTTPError(404, "invitation unavailable")
	}
	if err != nil {
		return err
	}
	var input struct {
		Message string `json:"message"`
	}
	dec := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 16384))
	dec.DisallowUnknownFields()
	if dec.Decode(&input) != nil || dec.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid contact message")
	}
	values := url.Values{}
	values.Set("text", input.Message)
	return c.JSON(200, map[string]string{"url": "https://wa.me/" + strings.TrimPrefix(phone, "+") + "?" + values.Encode()})
}
