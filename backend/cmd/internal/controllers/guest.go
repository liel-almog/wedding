package controllers

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

type GuestController interface {
	Get(c *echo.Context) error
	Put(c *echo.Context) error
	List(c *echo.Context) error
	PutBatch(c *echo.Context) error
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

func NewGuestController(guestService services.GuestService) GuestController {
	return &guestControllerImpl{GuestService: guestService}
}
