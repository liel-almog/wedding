package server

import (
	"encoding/json/jsontext"
	json "encoding/json/v2"

	"github.com/labstack/echo/v5"
)

type V2JSONSerializer struct{}

var _ echo.JSONSerializer = V2JSONSerializer{}

func (V2JSONSerializer) Serialize(
	c *echo.Context, v any, indent string,
) error {
	if indent != "" {
		return json.MarshalWrite(
			c.Response(), v,
			jsontext.WithIndent(indent),
		)
	}

	return json.MarshalWrite(c.Response(), v)
}

func (V2JSONSerializer) Deserialize(
	c *echo.Context, v any,
) error {
	err := json.UnmarshalRead(
		c.Request().Body,
		v,
		json.RejectUnknownMembers(true),
	)

	if err != nil {
		return echo.NewHTTPError(400, "Invalid JSON")
	}
	return nil
}
