package controllers

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/auth"
	"github.com/liel-almog/wedding/internal/configs"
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
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")

	req := c.Request()
	var input dto.CreateGuestRequest

	err := request.BindAndValidate(c, &input)
	if err != nil {
		return err
	}

	if err := configs.GetValidator().StructCtx(req.Context(), &input); err != nil {
		return echo.ErrBadRequest
	}

	editor, err := auth.UserID(req.Context())
	if err != nil {
		return err
	}

	guest, err := h.guestService.Create(req.Context(), input.ToNewGuest(editor))
	if err != nil {
		apperrors.Log(req.Context(), "create guest", err)
		if errors.Is(err, apperrors.ErrGuestPhoneAlreadyExists) {
			return apperrors.ToEchoErrorWithMessage(http.StatusConflict, apperrors.ErrGuestPhoneAlreadyExists.Error())
		}

		return err
	}

	return c.JSON(http.StatusCreated, dto.CreateGuestResponse{
		GuestResponse:  dto.ToGuestResponse(guest.Guest),
		InvitationUUID: guest.InvitationUUID,
	})
}

func (h *GuestController) List(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")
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

func (h *GuestController) RotateInvitation(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")
	// this should be validated with validation and bind to a struct
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id < 1 {
		return echo.ErrBadRequest
	}

	invitationUUID, err := h.guestService.RotateInvitation(c.Request().Context(), id)

	if errors.Is(err, apperrors.ErrGuestNotFound) {
		return echo.ErrNotFound
	}

	if err != nil {
		return err
	}

	return c.JSON(http.StatusOK, struct {
		InvitationUUID string `json:"invitationUuid"`
	}{InvitationUUID: invitationUUID})
}
