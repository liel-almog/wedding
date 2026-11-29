package routes

import (
	"context"
	"net/http"
	"slices"
	"time"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/cmd/internal/controllers"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

func RegisterAdmin(app *echo.Echo, admins controllers.AdminLookup, secret string, origins []string) {
	client := jwks.NewClient(&clerk.ClientConfig{BackendConfig: clerk.BackendConfig{
		Key: &secret, HTTPClient: &http.Client{Timeout: 4 * time.Second},
	}})
	registerAdmin(app, admins, origins, clerkhttp.JWKSClient(client))
}

func registerAdmin(app *echo.Echo, admins controllers.AdminLookup, origins []string, keySource clerkhttp.AuthorizationOption) {
	verify := clerkhttp.WithHeaderAuthorization(keySource,
		clerkhttp.CustomClaimsConstructor(func(context.Context) any { return &models.SessionState{} }),
		clerkhttp.AuthorizationJWTExtractor(controllers.BearerToken),
		clerkhttp.AuthorizationFailureHandler(http.HandlerFunc(controllers.Unauthorized)),
		clerkhttp.AuthorizedParty(func(origin string) bool { return slices.Contains(origins, origin) }),
	)
	group := app.Group("/api/admin", echo.WrapMiddleware(verify), controllers.RequireAdmin(admins))
	group.GET("", controllers.AdminIdentity)
}
