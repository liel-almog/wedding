package routes

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/pem"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
	"github.com/labstack/echo/v5"
)

type testAdmins map[string]bool

func (a testAdmins) Contains(_ context.Context, user string) (bool, error) { return a[user], nil }

func TestAdminSession(t *testing.T) {
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	der, err := x509.MarshalPKIXPublicKey(&key.PublicKey)
	if err != nil {
		t.Fatal(err)
	}
	public := pem.EncodeToMemory(&pem.Block{Type: "PUBLIC KEY", Bytes: der})
	signer, err := jose.NewSigner(jose.SigningKey{Algorithm: jose.RS256, Key: key}, (&jose.SignerOptions{}).WithHeader("kid", "test"))
	if err != nil {
		t.Fatal(err)
	}
	origin := "http://localhost:3000"
	admins := testAdmins{"user_partner": true}
	app := echo.New()
	registerAdmin(app, admins, []string{origin}, clerkhttp.JSONWebKey(string(public)))
	now := time.Now()
	for _, tc := range []struct {
		name, user, party, session string
		expiry                     time.Time
		want                       int
	}{
		{"admin", "user_partner", origin, "sess_test", now.Add(time.Minute), 200},
		{"outsider", "user_outsider", origin, "sess_test", now.Add(time.Minute), 403},
		{"expired", "user_partner", origin, "sess_test", now.Add(-time.Minute), 401},
		{"other origin", "user_partner", "http://elsewhere.example", "sess_test", now.Add(time.Minute), 401},
		{"missing session", "user_partner", origin, "", now.Add(time.Minute), 401},
		{"duplicate credentials", "user_partner", origin, "sess_test", now.Add(time.Minute), 401},
		{"pending", "user_partner", origin, "sess_test", now.Add(time.Minute), 401},
		{"signed out", "", "", "", now, 401},
	} {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/admin", nil)
			if tc.user != "" {
				claims := map[string]any{
					"iss": "https://test.clerk.accounts.dev", "sub": tc.user, "azp": tc.party,
					"sid": tc.session, "exp": tc.expiry.Unix(), "nbf": now.Add(-2 * time.Minute).Unix(),
				}
				if tc.name == "pending" {
					claims["sts"] = "pending"
				}
				token, err := jwt.Signed(signer).Claims(claims).Serialize()
				if err != nil {
					t.Fatal(err)
				}
				req.Header.Set("Authorization", "Bearer "+token)
				if tc.name == "duplicate credentials" {
					req.Header.Add("Authorization", "Bearer "+token)
				}
			}
			rec := httptest.NewRecorder()
			app.ServeHTTP(rec, req)
			if rec.Header().Get("Cache-Control") != "no-store" {
				t.Error("admin response must be private")
			}
			if tc.want == http.StatusUnauthorized && rec.Header().Get("WWW-Authenticate") != `Bearer realm="wedding-admin"` {
				t.Error("missing Bearer challenge")
			}
			if rec.Code != tc.want {
				t.Errorf("got HTTP %d, want %d", rec.Code, tc.want)
			}
		})
	}
}
