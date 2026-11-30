package auth

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func RequireClerk() echo.MiddlewareFunc {
	env, err := configs.Load()
	if err != nil {
		panic(err)
	}

	clerk.SetKey(env.ClerkSecretKey)

	authorizedParry := clerkhttp.AuthorizedPartyMatches(env.CORSAllowedOrigins...)

	customClaims := clerkhttp.CustomClaimsConstructor(func(context.Context) any {
		return &models.ClerkCustomClaims{}
	})

	return echo.WrapMiddleware(clerkhttp.RequireHeaderAuthorization(customClaims, authorizedParry))
}

// UserID returns the authenticated user ID from Clerk's session claims.
// The handler must run behind RequireClerk or AdminMiddleware.
func UserID(ctx context.Context) string {
	claims, ok := clerk.SessionClaimsFromContext(ctx)
	if !ok || claims == nil {
		panic("auth: UserID called without an authenticated session")
	}

	return claims.Subject
}

func ClerkSession(ctx context.Context) *clerk.SessionClaims {
	claims, ok := clerk.SessionClaimsFromContext(ctx)
	if !ok || claims == nil {
		panic("auth: ClerkSession called without an authenticated session")
	}

	return claims
}

// Keeping for reference

func ClerkAdmin() echo.MiddlewareFunc {
	env, err := configs.Load()
	if err != nil {
		panic(err)
	}

	client := jwks.NewClient(&clerk.ClientConfig{BackendConfig: clerk.BackendConfig{
		Key: clerk.String(env.ClerkSecretKey), HTTPClient: &http.Client{Timeout: 4 * time.Second},
	}})

	return AdminMiddleware(clerkhttp.JWKSClient(client))
}

func AdminMiddleware(keySource clerkhttp.AuthorizationOption) echo.MiddlewareFunc {
	_, err := configs.Load()
	if err != nil {
		panic(err)
	}

	verify := echo.WrapMiddleware(clerkhttp.RequireHeaderAuthorization(keySource,
		clerkhttp.CustomClaimsConstructor(func(context.Context) any { return &models.ClerkCustomClaims{} }),
		clerkhttp.AuthorizationFailureHandler(http.HandlerFunc(unauthorized)),
	))

	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return verify(requireSession(next))
	}
}

// unauthorized responds identically to verification failures and missing sessions.
func unauthorized(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("WWW-Authenticate", `Bearer realm="wedding-admin"`)
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusUnauthorized)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": "valid admin session required"})
}

func requireSession(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c *echo.Context) error {
		c.Response().Header().Set("Cache-Control", "no-store")
		ctx := c.Request().Context()
		claims, ok := clerk.SessionClaimsFromContext(ctx)
		if !ok || claims == nil || claims.SessionID == "" || claims.Subject == "" || claims.Expiry == nil || claims.NotBefore == nil {
			unauthorized(c.Response(), c.Request())
			return nil
		}
		if state, ok := claims.Custom.(*models.ClerkCustomClaims); ok && state.Status == "pending" {
			unauthorized(c.Response(), c.Request())
			return nil
		}
		return next(c)
	}
}
