package auth

import (
	"context"
	"net/http"
	"time"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func RequireClerk(env configs.Env) echo.MiddlewareFunc {
	clerk.SetKey(env.ClerkSecretKey)

	authorizedParty := clerkhttp.AuthorizedPartyMatches(env.CORSAllowedOrigins...)

	customClaims := clerkhttp.CustomClaimsConstructor(func(context.Context) any {
		return &models.ClerkCustomClaims{}
	})

	return headerAuthorization(customClaims, authorizedParty)
}

// UserID returns the authenticated user ID from Clerk's session claims.
// The handler must run behind RequireClerk or AdminMiddleware.
func UserID(ctx context.Context) string {
	return ClerkSession(ctx).Subject
}

func ClerkSession(ctx context.Context) *clerk.SessionClaims {
	claims, ok := clerk.SessionClaimsFromContext(ctx)
	if !ok || claims == nil {
		panic("auth: ClerkSession called without an authenticated session")
	}

	return claims
}

// Keeping for reference

func ClerkAdmin(env configs.Env) echo.MiddlewareFunc {
	client := jwks.NewClient(&clerk.ClientConfig{BackendConfig: clerk.BackendConfig{
		Key: clerk.String(env.ClerkSecretKey), HTTPClient: &http.Client{Timeout: 4 * time.Second},
	}})

	return AdminMiddleware(clerkhttp.JWKSClient(client))
}

func AdminMiddleware(keySource clerkhttp.AuthorizationOption) echo.MiddlewareFunc {
	verify := headerAuthorization(keySource,
		clerkhttp.CustomClaimsConstructor(func(context.Context) any { return &models.ClerkCustomClaims{} }),
	)
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return verify(requireSession(next))
	}
}

// headerAuthorization adapts Clerk's net/http failure callback into a returned
// error so authentication uses the same HTTP boundary as the rest of the app.
func headerAuthorization(options ...clerkhttp.AuthorizationOption) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			c.Response().Header().Set("Cache-Control", "no-store")
			result := error(apperrors.ErrUnauthenticated)
			opts := append([]clerkhttp.AuthorizationOption(nil), options...)
			opts = append(opts, clerkhttp.AuthorizationFailureHandler(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
				result = apperrors.ErrUnauthenticated
			})))
			clerkhttp.WithHeaderAuthorization(opts...)(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
				claims, ok := clerk.SessionClaimsFromContext(r.Context())
				if !ok || claims == nil {
					return
				}
				c.SetRequest(r)
				result = next(c)
			})).ServeHTTP(c.Response(), c.Request())
			return result
		}
	}
}

func requireSession(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c *echo.Context) error {
		c.Response().Header().Set("Cache-Control", "no-store")
		ctx := c.Request().Context()
		claims, ok := clerk.SessionClaimsFromContext(ctx)
		if !ok || claims == nil || claims.SessionID == "" || claims.Subject == "" || claims.Expiry == nil || claims.NotBefore == nil {
			return apperrors.ErrUnauthenticated
		}
		if state, ok := claims.Custom.(*models.ClerkCustomClaims); ok && state != nil && state.Status == "pending" {
			return apperrors.ErrUnauthenticated
		}
		return next(c)
	}
}
