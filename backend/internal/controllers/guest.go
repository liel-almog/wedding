package controllers

import (
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/services"
)

// GuestController handles guest HTTP requests.
type GuestController interface {
	Create(c *echo.Context) error
}

type guestControllerImpl struct {
	guestService services.GuestService
}

func NewGuestController(guests services.GuestService) GuestController {
	return &guestControllerImpl{guestService: guests}
}

type createGuestInput struct {
	FirstName   string           `json:"firstName"`
	LastName    string           `json:"lastName"`
	PhoneNumber string           `json:"phoneNumber"`
	RSVP        models.GuestRSVP `json:"rsvp"`
	Notes       string           `json:"notes"`
	Allergies   string           `json:"allergies"`
}

type createGuestOutput struct {
	ID int64 `json:"id"`
	createGuestInput
}

func (h *guestControllerImpl) Create(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")

	req := c.Request()
	validator := configs.GetValidator()

	var input createGuestInput
	if err := c.Bind(&input); err != nil {
		return err
	}

	if err := validator.StructCtx(req.Context(), &input); err != nil {
		return err
	}

	data := models.GuestDetails(input)
	guest, err := h.guestService.Create(req.Context(), &data)
	switch {
	case errors.Is(err, services.ErrInvalidGuest):
		return echo.NewHTTPError(http.StatusUnprocessableEntity, "Check the guest details and try again.")
	case err != nil:
		apperrors.Log(req.Context(), "create guest", err)
		return echo.ErrInternalServerError
	}

	return c.JSON(http.StatusCreated, createGuestOutput{
		ID:               guest.ID,
		createGuestInput: createGuestInput(guest.GuestDetails),
	})
}
