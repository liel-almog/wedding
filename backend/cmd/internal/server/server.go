package server

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/auth"
	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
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
	maxBodyBytes      = 2 << 20
)

// Server owns an HTTP server and its Echo router.
type Server struct {
	httpServer *http.Server
}

// New builds the router.
func New() (*Server, error) {
	err := configs.LoadEnv()
	if err != nil {
		return nil, err
	}

	env := configs.GetEnv()

	app := echo.New()
	app.JSONSerializer = V2JSONSerializer{}

	app.Logger = slog.Default()

	app.Use(
		requestLogger(),
		rateLimit(),
		translateErrors(),
		middleware.RecoverWithConfig(middleware.RecoverConfig{DisableStackAll: true}),
		cors(env.CORSAllowedOrigins),
		middleware.ContextTimeout(requestTimeout),
		middleware.BodyLimit(maxBodyBytes),
	)

	api := app.Group("/api")

	api.GET("/health", func(c *echo.Context) error {
		return c.String(http.StatusOK, "OK\n")
	})

	api.Use(auth.RequireClerk())

	api.GET("/me", routes.Profile)

	return &Server{httpServer: &http.Server{
		Addr:              ":" + env.Port,
		Handler:           app,
		ReadHeaderTimeout: readHeaderTimeout,
		ReadTimeout:       readTimeout,
		WriteTimeout:      writeTimeout,
		IdleTimeout:       idleTimeout,
		MaxHeaderBytes:    maxHeaderBytes,
	}}, nil
}

// Serve listens until shutdown or an error. A normal shutdown returns nil.
func (s *Server) Serve() (err error) {
	// Serve runs in its own goroutine; its failures are reported by main.
	defer func() {
		if value := recover(); value != nil {
			err = apperrors.NewPanicError(value)
		}
	}()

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
		shutdownErr := fmt.Errorf("shutdown HTTP server: %w", err)
		if closeErr := s.httpServer.Close(); closeErr != nil {
			return errors.Join(shutdownErr, fmt.Errorf("close HTTP server: %w", closeErr))
		}
		return shutdownErr
	}
	return nil
}
