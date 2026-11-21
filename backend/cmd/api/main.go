package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	urlpkg "net/url"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/clerk/clerk-sdk-go/v2"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
	"github.com/liel-almog/wedding/internal/admin"
	"github.com/liel-almog/wedding/internal/configs"
	"github.com/liel-almog/wedding/internal/guest"
	"github.com/liel-almog/wedding/internal/messaging"
	"github.com/liel-almog/wedding/internal/reporting"
)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}
func run() error {
	start, err := time.Parse(time.RFC3339, os.Getenv("WEDDING_START"))
	if err != nil {
		return errors.New("set WEDDING_START to an RFC3339 timestamp")
	}
	event := json.RawMessage(os.Getenv("WEDDING_EVENT_JSON"))
	if err := configs.ValidateEvent(event); err != nil {
		return err
	}
	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return errors.New("set DATABASE_URL")
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return errors.New("invalid database configuration")
	}
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil {
		return errors.New("database unavailable")
	}
	secret, issuer := os.Getenv("CLERK_SECRET_KEY"), os.Getenv("CLERK_ISSUER")
	key, err := base64.StdEncoding.DecodeString(os.Getenv("INVITATION_ENCRYPTION_KEY"))
	if secret == "" || issuer == "" || err != nil || len(key) != 32 {
		return errors.New("set CLERK_SECRET_KEY, CLERK_ISSUER, and base64-encoded 32-byte INVITATION_ENCRYPTION_KEY")
	}
	clerk.SetKey(secret)
	baseURL := os.Getenv("PUBLIC_BASE_URL")
	parsedURL, parseErr := urlpkg.Parse(baseURL)
	accessToken, phoneID := os.Getenv("WHATSAPP_ACCESS_TOKEN"), os.Getenv("WHATSAPP_PHONE_NUMBER_ID")
	templateEN, templateHE := os.Getenv("WHATSAPP_TEMPLATE_EN"), os.Getenv("WHATSAPP_TEMPLATE_HE")
	defaultEN, defaultHE := os.Getenv("WHATSAPP_DEFAULT_MESSAGE_EN"), os.Getenv("WHATSAPP_DEFAULT_MESSAGE_HE")
	appSecret, verifyToken := os.Getenv("WHATSAPP_APP_SECRET"), os.Getenv("WHATSAPP_VERIFY_TOKEN")
	if parseErr != nil || parsedURL.Scheme != "https" || parsedURL.Host == "" || accessToken == "" || phoneID == "" || templateEN == "" || templateHE == "" || defaultEN == "" || defaultHE == "" || appSecret == "" || verifyToken == "" {
		return errors.New("set PUBLIC_BASE_URL and all WHATSAPP configuration")
	}
	e := echo.New()
	group := e.Group("/api/admin", admin.Authenticate(pool, issuer))
	admin.Invitations{Pool: pool, Key: key}.Register(group)
	reporting.Register(group, pool)

	guest.API{Pool: pool, WeddingStart: start, Event: event}.RegisterAdmin(group)
	guest.API{Pool: pool, WeddingStart: start, Event: event}.Register(e)
	messaging.Webhook{Pool: pool, AppSecret: appSecret, VerifyToken: verifyToken}.Register(e)
	worker := messaging.Worker{Pool: pool, Key: key, BaseURL: baseURL, AccessToken: accessToken, PhoneNumberID: phoneID, TemplateEN: templateEN, TemplateHE: templateHE, DefaultEN: defaultEN, DefaultHE: defaultHE, GraphVersion: os.Getenv("WHATSAPP_GRAPH_VERSION"), AccountID: os.Getenv("WHATSAPP_BUSINESS_ACCOUNT_ID")}
	messaging.API{Pool: pool, DefaultEN: defaultEN, DefaultHE: defaultHE, TemplateEN: templateEN, TemplateHE: templateHE, BaseURL: baseURL, Metadata: worker, AccountID: worker.AccountID}.Register(group)
	if err := worker.Validate(); err != nil {
		return err
	}
	if err := worker.ValidateTemplates(ctx, os.Getenv("WHATSAPP_BUSINESS_ACCOUNT_ID")); err != nil {
		return err
	}
	go func() {
		if err := worker.Run(ctx); err != nil {
			log.Print("message worker stopped")
			stop()
		}
	}()
	addr := os.Getenv("LISTEN_ADDR")
	if addr == "" {
		addr = "127.0.0.1:8080"
	}
	server := echo.StartConfig{
		Address: addr,
		BeforeServeFunc: func(s *http.Server) error {
			s.ReadTimeout = 10 * time.Second
			s.WriteTimeout = 15 * time.Second
			return nil
		},
	}
	return server.Start(ctx, e)
}
