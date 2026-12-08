package controllers

import (
	"context"
	"mime"
	"net/http"
	"regexp"
	"strings"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/models"
)

var guestPhonePattern = regexp.MustCompile(`^\+[1-9][0-9]{1,14}$`)

type guestCreator interface {
	Create(context.Context, models.GuestDetails) (int64, error)
}

type GuestCreationController struct {
	guests guestCreator
}

func NewGuestCreationController(guests guestCreator) *GuestCreationController {
	return &GuestCreationController{guests: guests}
}

func (h *GuestCreationController) Create(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")
	req := c.Request()
	mediaType, _, err := mime.ParseMediaType(req.Header.Get(echo.HeaderContentType))
	if err != nil || mediaType != echo.MIMEApplicationJSON {
		return echo.ErrUnsupportedMediaType
	}

	var input models.CreateGuestRequest
	if err := c.Echo().JSONSerializer.Deserialize(c, &input); err != nil {
		return echo.ErrBadRequest
	}

	validator := configs.GetValidator()
	if !normalizeGuestText(&input.GuestDetails) || !guestPhonePattern.MatchString(input.PhoneNumber) || validator.Struct(input) != nil {
		return echo.NewHTTPError(http.StatusUnprocessableEntity, "Check the guest details and try again.")
	}

	id, err := h.guests.Create(req.Context(), input.GuestDetails)
	if err != nil {
		apperrors.Log(req.Context(), "create guest", err)
		return echo.ErrInternalServerError
	}

	output := models.CreateGuestResponse{ID: id, GuestDetails: input.GuestDetails}
	if err := validator.Struct(output); err != nil {
		apperrors.Log(req.Context(), "validate created guest", err)
		return echo.ErrInternalServerError
	}

	return c.JSON(http.StatusCreated, output)
}

func normalizeGuestText(guest *models.GuestDetails) bool {
	for _, field := range []*string{
		&guest.FirstName, &guest.LastName, &guest.PhoneNumber, &guest.Notes, &guest.Allergies,
	} {
		*field = strings.TrimSpace(*field)
		if strings.ContainsRune(*field, 0) {
			return false
		}
	}

	return true
}
