package controllers

import (
	"errors"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/dto"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/request"
	"github.com/liel-almog/wedding/internal/services"
)

type GuestController struct {
	guestService *services.GuestService
}

func NewGuestController(guests *services.GuestService) *GuestController {
	return &GuestController{guestService: guests}
}

func (h *GuestController) Create(c *echo.Context) error {
	req := c.Request()
	var input dto.CreateGuestRequest

	if err := request.BindAndValidate(c, &input); err != nil {
		return err
	}

	editor, err := auth.UserID(req.Context())
	if err != nil {
		return err
	}

	guest, err := h.guestService.Create(req.Context(), input.ToNewGuest(editor))
	if err != nil {
		if errors.Is(err, apperrors.ErrGuestPhoneAlreadyExists) {
			return apperrors.ErrGuestPhoneConflict.Wrap(err)
		}

		return err
	}

	return c.JSON(http.StatusCreated, dto.ToGuestResponse(guest))
}

func (h *GuestController) List(c *echo.Context) error {
	guests, err := h.guestService.List(c.Request().Context())
	if err != nil {
		return err
	}

	response := make([]dto.GuestResponse, len(guests))
	for i, guest := range guests {
		response[i] = dto.ToGuestResponse(guest)
	}

	return c.JSON(http.StatusOK, response)
}

func (h *GuestController) Update(c *echo.Context) error {
	req := c.Request()
	id, err := echo.PathParam[int64](c, "id")
	if err != nil {
		return echo.ErrBadRequest.Wrap(err)
	}

	current, err := h.guestService.Get(req.Context(), id)
	if err != nil {
		if errors.Is(err, apperrors.ErrGuestNotFound) {
			return echo.ErrNotFound.Wrap(err)
		}

		return err
	}

	input := dto.NewUpdateGuestRequest(current)
	if err := request.BindAndValidate(c, &input); err != nil {
		return err
	}

	editor, err := auth.UserID(req.Context())
	if err != nil {
		return err
	}

	guest, err := h.guestService.Update(req.Context(), input.ToGuest(current), editor)
	if err != nil {
		switch {
		case errors.Is(err, apperrors.ErrRevisionConflict):
			return apperrors.ErrGuestRevisionConflict.Wrap(err)
		case errors.Is(err, apperrors.ErrGuestPhoneAlreadyExists):
			return apperrors.ErrGuestPhoneConflict.Wrap(err)
		default:
			return err
		}
	}

	return c.JSON(http.StatusOK, dto.ToGuestResponse(guest))
}

func (h *GuestController) RotateInvitation(c *echo.Context) error {
	var input dto.RotateInvitationRequest
	if err := request.BindAndValidate(c, &input); err != nil {
		return err
	}

	invitationUUID, err := h.guestService.RotateInvitation(c.Request().Context(), input.ID)

	if err != nil {
		if errors.Is(err, apperrors.ErrGuestNotFound) {
			return echo.ErrNotFound.Wrap(err)
		}

		return err
	}

	return c.JSON(http.StatusOK, dto.RotateInvitationResponse{
		InvitationUUID: invitationUUID,
	})
}
