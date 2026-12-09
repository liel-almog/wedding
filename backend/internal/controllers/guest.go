package controllers

import (
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/dto"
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

	var input dto.CreateGuestRequest
	if err := c.Bind(&input); err != nil {
		return err
	}

	input.Normalize()

	if err := configs.GetValidator().StructCtx(req.Context(), input); err != nil {
		return echo.NewHTTPError(http.StatusUnprocessableEntity, "Check the guest details and try again.")
	}

	data := input.ToGuestFields()
	guest, err := h.guestService.Create(req.Context(), &data)
	if err != nil {
		apperrors.Log(req.Context(), "create guest", err)
		if errors.Is(err, apperrors.ErrGuestPhoneAlreadyExists) {
			return apperrors.ToEchoErrorWithMessage(http.StatusConflict, apperrors.ErrGuestPhoneAlreadyExists.Error())
		}
		return err
	}

	return c.JSON(http.StatusCreated, dto.ToGuestResponse(guest))
}
