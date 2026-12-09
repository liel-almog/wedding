package controllers

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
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

func (h *guestControllerImpl) Create(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")

	req := c.Request()

	var input createGuestRequest
	if err := c.Bind(&input); err != nil {
		return err
	}

	data := input.normalizedDetails()

	if err := configs.GetValidator().StructCtx(req.Context(), data); err != nil {
		return echo.NewHTTPError(http.StatusUnprocessableEntity, "Check the guest details and try again.")
	}

	guest, err := h.guestService.Create(req.Context(), &data)
	if err != nil {
		apperrors.Log(req.Context(), "create guest", err)
		return echo.ErrInternalServerError
	}

	return c.JSON(http.StatusCreated, toGuestResponse(guest))
}
