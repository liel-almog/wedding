package request

import (
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
)

func BindPathAndValidate(c *echo.Context, dst any) error {
	if err := echo.BindPathValues(c, dst); err != nil {
		return err
	}
	if err := configs.GetValidator().StructCtx(c.Request().Context(), dst); err != nil {
		return echo.ErrBadRequest
	}
	return nil
}

type Normalizer interface {
	Normalize() error
}

type Defaulter interface {
	SetDefaults() error
}

func BindAndValidate(c *echo.Context, dst any) error {
	if err := c.Bind(dst); err != nil {
		return err
	}

	if normalizer, ok := dst.(Normalizer); ok {
		err := normalizer.Normalize()
		if err != nil {
			return echo.ErrBadRequest.Wrap(err)
		}
	}

	if defaulter, ok := dst.(Defaulter); ok {
		err := defaulter.SetDefaults()
		if err != nil {
			return err
		}
	}

	// Call the custom validator

	return nil
}
