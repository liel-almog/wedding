package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/routes"
)

const (
	gracefulTimeout   = 10 * time.Second
	requestTimeout    = 8 * time.Second
	readHeaderTimeout = 5 * time.Second
	readTimeout       = 15 * time.Second
	writeTimeout      = 10 * time.Second
	idleTimeout       = 60 * time.Second
	maxHeaderBytes    = 16 << 10
)

// Server owns an HTTP server and its Echo router.
type Server struct {
	httpServer *http.Server
}

// New builds the router.
func New(env configs.Env) *Server {
	app := echo.New()
	app.Use(middleware.Recover(), cors(env.CORSAllowedOrigins), middleware.ContextTimeout(requestTimeout))

	api := app.Group("/api")

	api.GET("/health", func(c *echo.Context) error {
		return c.String(http.StatusOK, "OK\n")
	})

	api.Use(auth.RequireClerk())

	api.GET("/me", routes.Profile)

	// requireAdmin := auth.ClerkAdmin(env.ClerkSecretKey, env.CORSAllowedOrigins)
	// guests := controllers.Guest{Service: services.Guest{
	// 	Store:  repositories.NewGuest(),
	// 	Cutoff: env.WeddingStart.Add(-72 * time.Hour),
	// }}
	// routes.RegisterGuest(api, guests, requireAdmin)
	// routes.RegisterAdmin(api, requireAdmin)
	return &Server{httpServer: &http.Server{
		Addr:              ":" + env.Port,
		Handler:           app,
		ReadHeaderTimeout: readHeaderTimeout,
		ReadTimeout:       readTimeout,
		WriteTimeout:      writeTimeout,
		IdleTimeout:       idleTimeout,
		MaxHeaderBytes:    maxHeaderBytes,
	}}
}

// Serve listens until shutdown or an error. A normal shutdown returns nil.
func (s *Server) Serve() error {
	if err := s.httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return fmt.Errorf("serve HTTP: %w", err)
	}

	return nil
}

// Shutdown allows in-flight requests to finish, bounded by ctx and the server timeout.
func (s *Server) Shutdown(ctx context.Context) error {
	ctx, cancel := context.WithTimeout(ctx, gracefulTimeout)
	defer cancel()
	if err := s.httpServer.Shutdown(ctx); err != nil {
		_ = s.httpServer.Close()
		return fmt.Errorf("shutdown HTTP server: %w", err)
	}
	return nil
}
