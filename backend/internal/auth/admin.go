package auth

import (
	"context"
	"net/http"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/origins"
)

func RequireClerk(originMatcher *origins.Matcher) echo.MiddlewareFunc {
	env := configs.GetEnv()

	clerk.SetKey(env.ClerkSecretKey)

	authorizedParty := clerkhttp.AuthorizedParty(func(azp string) bool {
		// Preserve Clerk's default behavior when the token omits azp.
		return azp == "" || originMatcher.Matches(azp)
	})

	customClaims := clerkhttp.CustomClaimsConstructor(func(context.Context) any {
		return &models.ClerkCustomClaims{}
	})

	onFail := clerkhttp.AuthorizationFailureHandler(http.HandlerFunc(
		func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			w.Header().Set("Cache-Control", "no-store")
			w.WriteHeader(http.StatusUnauthorized)
			w.Write([]byte(`{"error":"unauthorized"}`))
		},
	))

	return echo.WrapMiddleware(clerkhttp.RequireHeaderAuthorization(customClaims, authorizedParty, onFail))
}

// UserID returns the authenticated user ID from Clerk's session claims.
// The handler must run behind RequireClerk or AdminMiddleware.
func UserID(ctx context.Context) (string, error) {
	claims, err := ClerkSession(ctx)
	if err != nil {
		return "", err
	}

	return claims.Subject, nil
}

func ClerkSession(ctx context.Context) (*clerk.SessionClaims, error) {
	claims, ok := clerk.SessionClaimsFromContext(ctx)
	if !ok || claims == nil {
		return nil, echo.ErrUnauthorized
	}

	return claims, nil
}

func ClerkCustomClaims(ctx context.Context) (*models.ClerkCustomClaims, error) {
	claims, err := ClerkSession(ctx)
	if err != nil {
		return nil, err
	}

	custom, ok := claims.Custom.(*models.ClerkCustomClaims)
	if !ok || custom == nil {
		return nil, echo.ErrInternalServerError
	}

	return custom, nil
}

// Keeping for reference

// func ClerkAdmin(env configs.Env) echo.MiddlewareFunc {
// 	client := jwks.NewClient(&clerk.ClientConfig{BackendConfig: clerk.BackendConfig{
// 		Key: clerk.String(env.ClerkSecretKey), HTTPClient: &http.Client{Timeout: 4 * time.Second},
// 	}})

// 	return AdminMiddleware(clerkhttp.JWKSClient(client))
// }

// func AdminMiddleware(keySource clerkhttp.AuthorizationOption) echo.MiddlewareFunc {
// 	verify := headerAuthorization(keySource,
// 		clerkhttp.CustomClaimsConstructor(func(context.Context) any { return &models.ClerkCustomClaims{} }),
// 	)
// 	return func(next echo.HandlerFunc) echo.HandlerFunc {
// 		return verify(requireSession(next))
// 	}
// }

// func requireSession(next echo.HandlerFunc) echo.HandlerFunc {
// 	return func(c *echo.Context) error {
// 		c.Response().Header().Set("Cache-Control", "no-store")
// 		ctx := c.Request().Context()
// 		claims, ok := clerk.SessionClaimsFromContext(ctx)
// 		if !ok || claims == nil || claims.SessionID == "" || claims.Subject == "" || claims.Expiry == nil || claims.NotBefore == nil {
// 			return apperrors.ErrUnauthenticated
// 		}
// 		if state, ok := claims.Custom.(*models.ClerkCustomClaims); ok && state != nil && state.Status == "pending" {
// 			return apperrors.ErrUnauthenticated
// 		}
// 		return next(c)
// 	}
// }
