package controllers

import (
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/services"
)

// GuestController handles guest HTTP requests.
type GuestController interface {
	Create(c *echo.Context) error
}

type guestController struct {
	guests services.GuestService
}

func NewGuestController(guests services.GuestService) GuestController {
	return &guestController{guests: guests}
}

type guestDetailsJSON struct {
	FirstName   string           `json:"firstName"`
	LastName    string           `json:"lastName"`
	PhoneNumber string           `json:"phoneNumber"`
	RSVP        models.GuestRSVP `json:"rsvp"`
	Notes       string           `json:"notes"`
	Allergies   string           `json:"allergies"`
}

type createGuestResponse struct {
	ID int64 `json:"id"`
	guestDetailsJSON
}

func (h *guestController) Create(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")

	req := c.Request()

	var input guestDetailsJSON
	if err := c.Bind(&input); err != nil {
		return err
	}

	guest, err := h.guests.Create(req.Context(), models.GuestDetails(input))
	switch {
	case errors.Is(err, services.ErrInvalidGuest):
		return echo.NewHTTPError(http.StatusUnprocessableEntity, "Check the guest details and try again.")
	case err != nil:
		apperrors.Log(req.Context(), "create guest", err)
		return echo.ErrInternalServerError
	}

	return c.JSON(http.StatusCreated, createGuestResponse{
		ID:               guest.ID,
		guestDetailsJSON: guestDetailsJSON(guest.GuestDetails),
	})
}
