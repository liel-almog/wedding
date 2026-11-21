package admin

import (
	"net/http"
	"strings"

	"github.com/clerk/clerk-sdk-go/v2/jwt"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
)

// Authenticate verifies the Clerk session and checks the database allowlist.
func Authenticate(pool *pgxpool.Pool, issuer string) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			c.Response().Header().Set("Cache-Control", "no-store")
			token, ok := strings.CutPrefix(c.Request().Header.Get("Authorization"), "Bearer ")
			if !ok || token == "" {
				return echo.NewHTTPError(http.StatusUnauthorized, "authentication required")
			}
			claims, err := jwt.Verify(c.Request().Context(), &jwt.VerifyParams{Token: token})
			if err != nil || claims.Subject == "" || claims.SessionID == "" || claims.Expiry == nil || claims.Issuer != issuer {
				return echo.NewHTTPError(http.StatusUnauthorized, "authentication required")
			}
			var allowed bool
			if err := pool.QueryRow(c.Request().Context(), "SELECT EXISTS(SELECT 1 FROM admins WHERE clerk_user_id=$1)", claims.Subject).Scan(&allowed); err != nil {
				return err
			}
			if !allowed {
				return echo.NewHTTPError(http.StatusForbidden, "access denied")
			}
			c.Set("adminID", claims.Subject)
			return next(c)
		}
	}
}
