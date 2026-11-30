package controllers

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"time"
	"unicode/utf8"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

type Guest struct{ Service services.Guest }

func guestHash(c *echo.Context) []byte {
	c.Response().Header().Set("Cache-Control", "no-store")
	c.Response().Header().Set("Referrer-Policy", "no-referrer")
	return services.InvitationTokenHash("asd")
}

func renderInvitation(c *echo.Context, i models.Invitation, err error) error {
	if err == nil || errors.Is(err, models.ErrStale) {
		status := http.StatusOK
		if err != nil {
			status = http.StatusConflict
		}
		return c.JSON(status, struct {
			models.Invitation
			AllowedActions []string `json:"allowedActions"`
		}{i, services.AllowedActions(i, time.Now())})
	}
	return err
}

func (g Guest) Get(c *echo.Context) error {
	hash := guestHash(c)
	if hash == nil {
		return renderInvitation(c, models.Invitation{}, models.ErrMissing)
	}
	i, err := g.Service.Get(c.Request().Context(), hash)
	return renderInvitation(c, i, err)
}

func (g Guest) Put(c *echo.Context) error {
	hash := guestHash(c)
	if hash == nil {
		return renderInvitation(c, models.Invitation{}, models.ErrMissing)
	}
	var req models.RSVPRequest
	if err := decodeRSVP(c, &req); err != nil {
		return err
	}
	i, err := g.Service.Update(c.Request().Context(), hash, req)
	return renderInvitation(c, i, err)
}

func (g Guest) List(c *echo.Context) error {
	guests, err := g.Service.List(c.Request().Context())
	if err != nil {
		return err
	}
	return c.JSON(http.StatusOK, guests)
}

func (g Guest) PutBatch(c *echo.Context) error {
	var req models.BatchRSVPRequest
	if err := decodeRSVP(c, &req); err != nil {
		return err
	}
	ctx := c.Request().Context()
	guests, err := g.Service.BatchUpdate(ctx, auth.UserID(ctx), req)
	if err != nil {
		return err
	}
	return c.JSON(http.StatusOK, guests)
}

func decodeRSVP(c *echo.Context, dest any) error {
	r := c.Request()
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return apperrors.ErrJSONRequired
	}
	body, err := io.ReadAll(r.Body)
	if err != nil {
		// BodyLimit can reject a chunked body while it is being read. Preserve
		// its native 413 rather than wrapping it as a request-body 400 error.
		if echo.StatusCode(err) != 0 {
			return err
		}
		return apperrors.ErrRequestBodyRead.Wrap(err)
	}
	if !utf8.Valid(body) || !json.Valid(body) {
		return apperrors.ErrInvalidJSON
	}
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dest); err != nil {
		return apperrors.ErrInvalidRequest.Wrap(err)
	}
	return nil
}
