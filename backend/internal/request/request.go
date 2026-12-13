package request

import "github.com/labstack/echo/v5"

type Normalizer interface {
	Normalize()
}

type Defaulter interface {
	SetDefaults()
}

func BindAndValidate(c *echo.Context, dst any) error {
	if err := c.Bind(dst); err != nil {
		return err
	}

	if normalizer, ok := dst.(Normalizer); ok {
		normalizer.Normalize()
	}

	if defaulter, ok := dst.(Defaulter); ok {
		defaulter.SetDefaults()
	}

	// Call the custom validator

	return nil
}
