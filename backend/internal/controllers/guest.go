package controllers

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/services"
)

type GuestController interface {
	Get(c *echo.Context) error
	Put(c *echo.Context) error
	List(c *echo.Context) error
	PutBatch(c *echo.Context) error
	Create(c *echo.Context) error
}

type guestControllerImpl struct{ GuestService services.GuestService }

func (g *guestControllerImpl) Get(c *echo.Context) error {
	return nil
}

func (g *guestControllerImpl) Put(c *echo.Context) error {
	return nil
}

func (g *guestControllerImpl) List(c *echo.Context) error {
	return nil
}

func (g *guestControllerImpl) PutBatch(c *echo.Context) error {
	return nil
}

type CreateInput struct {
	FirstName   string `json:"firstName" validate:"required,max=100"`
	LastName    string `json:"lastName" validate:"max=100"`
	PhoneNumber string `json:"phoneNumber" validate:"required"`
	RSVP        string `json:"rsvp" validate:"required,oneof=attending maybe declined"`
	Notes       string `json:"notes" validate:"max=1000"`
	Allergies   string `json:"allergies" validate:"max=1000"`
}

func (g *guestControllerImpl) Create(c *echo.Context) error {
	c.Response().Header().Set(echo.HeaderCacheControl, "no-store")

	validator := configs.GetValidator()
	var input CreateInput

	if err := c.Bind(&input); err != nil {
		return err
	}
	if err := validator.Struct(input); err != nil {
		return err
	}

	return nil
}

func NewGuestController(guestService services.GuestService) GuestController {
	return &guestControllerImpl{GuestService: guestService}
}
