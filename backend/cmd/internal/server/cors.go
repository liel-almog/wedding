package server

import (
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/configs"
)

func cors() echo.MiddlewareFunc {
	env, err := configs.Load()
	if err != nil {
		return nil
	}

	return middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: env.CORSAllowedOrigins,
		AllowMethods: []string{http.MethodGet, http.MethodPost, http.MethodPut, http.MethodDelete, http.MethodOptions},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
	})
}
