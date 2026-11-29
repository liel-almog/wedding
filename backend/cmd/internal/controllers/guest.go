package controllers

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"time"
	"unicode/utf8"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

type InvitationStore interface {
	Get(context.Context, []byte) (models.Invitation, error)
	Update(context.Context, []byte, models.RSVPRequest) (models.Invitation, error)
}

type Guest struct{ Store InvitationStore }

func guestHash(c *echo.Context) []byte {
	c.Response().Header().Set("Cache-Control", "no-store")
	c.Response().Header().Set("Referrer-Policy", "no-referrer")
	token := BearerToken(c.Request())
	if len(token) != base64.RawURLEncoding.EncodedLen(32) {
		return nil
	}
	raw, err := base64.RawURLEncoding.Strict().DecodeString(token)
	if err != nil || len(raw) != 32 {
		return nil
	}
	hash := sha256.Sum256(raw)
	return hash[:]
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
	switch {
	case errors.Is(err, context.DeadlineExceeded), errors.Is(err, apperrors.ErrUnavailable):
		return c.JSON(http.StatusServiceUnavailable, map[string]string{"error": "invitation temporarily unavailable"})
	case errors.Is(err, models.ErrMissing):
		return c.JSON(http.StatusNotFound, map[string]string{"error": models.ErrMissing.Error()})
	case errors.Is(err, models.ErrClosed):
		return c.JSON(http.StatusForbidden, map[string]string{"error": models.ErrClosed.Error()})
	case errors.Is(err, models.ErrInvalid):
		return c.JSON(http.StatusUnprocessableEntity, map[string]string{"error": models.ErrInvalid.Error()})
	default:
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "unable to process invitation"})
	}
}

func (g Guest) Get(c *echo.Context) error {
	hash := guestHash(c)
	if hash == nil {
		return renderInvitation(c, models.Invitation{}, models.ErrMissing)
	}
	i, err := g.Store.Get(c.Request().Context(), hash)
	return renderInvitation(c, i, err)
}

func (g Guest) Put(c *echo.Context) error {
	hash := guestHash(c)
	if hash == nil {
		return renderInvitation(c, models.Invitation{}, models.ErrMissing)
	}
	r := c.Request()
	mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" {
		return c.JSON(http.StatusUnsupportedMediaType, map[string]string{"error": "send application/json"})
	}
	const maxRSVPBytes = 64 << 10
	body, err := io.ReadAll(http.MaxBytesReader(c.Response(), r.Body, maxRSVPBytes))
	var tooLarge *http.MaxBytesError
	if errors.As(err, &tooLarge) {
		return c.JSON(http.StatusRequestEntityTooLarge, map[string]string{"error": "RSVP body exceeds 64 KiB"})
	}
	if err != nil || !utf8.Valid(body) || !json.Valid(body) {
		return c.JSON(http.StatusBadRequest, map[string]string{"error": "expected one UTF-8 JSON value"})
	}
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	var req models.RSVPRequest
	if err := dec.Decode(&req); err != nil || req.Revision < 1 {
		return renderInvitation(c, models.Invitation{}, models.ErrInvalid)
	}
	i, err := g.Store.Update(c.Request().Context(), hash, req)
	return renderInvitation(c, i, err)
}
