package controllers

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/clerk/clerk-sdk-go/v2"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

type AdminLookup interface {
	Contains(context.Context, string) (bool, error)
}

// Unauthorized responds identically to verification failures and missing sessions.
func Unauthorized(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("WWW-Authenticate", `Bearer realm="wedding-admin"`)
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusUnauthorized)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": "valid admin session required"})
}

func RequireAdmin(admins AdminLookup) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			c.Response().Header().Set("Cache-Control", "no-store")
			ctx := c.Request().Context()
			claims, ok := clerk.SessionClaimsFromContext(ctx)
			if !ok || claims == nil || claims.SessionID == "" || claims.Subject == "" || claims.Expiry == nil || claims.NotBefore == nil {
				Unauthorized(c.Response(), c.Request())
				return nil
			}
			if state, ok := claims.Custom.(*models.SessionState); ok && state.Status == "pending" {
				Unauthorized(c.Response(), c.Request())
				return nil
			}
			allowed, err := admins.Contains(ctx, claims.Subject)
			if errors.Is(err, apperrors.ErrUnavailable) || errors.Is(err, context.DeadlineExceeded) {
				return c.JSON(http.StatusServiceUnavailable, map[string]string{"error": "admin lookup temporarily unavailable"})
			}
			if err != nil {
				return c.JSON(http.StatusInternalServerError, map[string]string{"error": "unable to check admin access"})
			}
			if !allowed {
				return c.JSON(http.StatusForbidden, map[string]string{"error": "admin access required"})
			}
			return next(c)
		}
	}
}

func AdminIdentity(c *echo.Context) error {
	claims, _ := clerk.SessionClaimsFromContext(c.Request().Context())
	return c.JSON(http.StatusOK, map[string]string{"user_id": claims.Subject})
}
