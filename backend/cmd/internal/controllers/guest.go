package controllers

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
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
	return renderGuestError(c, err)
}

func renderGuestError(c *echo.Context, err error) error {
	var status int
	var message string
	switch {
	case errors.Is(err, context.DeadlineExceeded), errors.Is(err, apperrors.ErrUnavailable):
		status, message = http.StatusServiceUnavailable, "invitation temporarily unavailable"
	case errors.Is(err, models.ErrMissing):
		status, message = http.StatusNotFound, models.ErrMissing.Error()
	case errors.Is(err, models.ErrClosed):
		status, message = http.StatusForbidden, models.ErrClosed.Error()
	case errors.Is(err, models.ErrInvalid):
		status, message = http.StatusUnprocessableEntity, models.ErrInvalid.Error()
	case errors.Is(err, models.ErrStale):
		status, message = http.StatusConflict, models.ErrStale.Error()
	default:
		status, message = http.StatusInternalServerError, "unable to process invitation"
	}

	response := struct {
		Error        string `json:"error"`
		InvitationID int64  `json:"invitationId,omitempty"`
	}{Error: message}
	var invitationErr *models.InvitationError
	if status < http.StatusInternalServerError && errors.As(err, &invitationErr) {
		response.InvitationID = invitationErr.InvitationID
	}
	return c.JSON(status, response)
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
	if status, message := decodeRSVP(c, 64<<10, &req); status != 0 {
		return c.JSON(status, map[string]string{"error": message})
	}
	i, err := g.Service.Update(c.Request().Context(), hash, req)
	return renderInvitation(c, i, err)
}

func (g Guest) List(c *echo.Context) error {
	guests, err := g.Service.List(c.Request().Context())
	if err != nil {
		return renderGuestError(c, err)
	}
	return c.JSON(http.StatusOK, guests)
}

func (g Guest) PutBatch(c *echo.Context) error {
	var req models.BatchRSVPRequest
	if status, message := decodeRSVP(c, 1<<20, &req); status != 0 {
		return c.JSON(status, map[string]string{"error": message})
	}
	ctx := c.Request().Context()
	guests, err := g.Service.BatchUpdate(ctx, auth.UserID(ctx), req)
	if err != nil {
		return renderGuestError(c, err)
	}
	return c.JSON(http.StatusOK, guests)
}

func decodeRSVP(c *echo.Context, maxBytes int64, dest any) (int, string) {
	r := c.Request()
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return http.StatusUnsupportedMediaType, "send application/json"
	}
	body, err := io.ReadAll(http.MaxBytesReader(c.Response(), r.Body, maxBytes))
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		return http.StatusRequestEntityTooLarge, fmt.Sprintf("RSVP body exceeds %d KiB", maxBytes>>10)
	}
	if err != nil || !utf8.Valid(body) || !json.Valid(body) {
		return http.StatusBadRequest, "expected one UTF-8 JSON value"
	}
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dest); err != nil {
		return http.StatusUnprocessableEntity, models.ErrInvalid.Error()
	}
	return 0, ""
}
