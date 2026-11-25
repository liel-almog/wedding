package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
	"github.com/liel-almog/wedding/cmd/internal/configs"
)

const (
	gracefulTimeout   = 10 * time.Second
	readHeaderTimeout = 5 * time.Second
	readTimeout       = 15 * time.Second
	writeTimeout      = 10 * time.Second
	idleTimeout       = 60 * time.Second
	maxHeaderBytes    = 16 << 10
	defaultAddr       = "127.0.0.1:8080"
	defaultOrigin     = "http://localhost:3000"
)

func registerRoutes(app *echo.Echo) {

}

// Server owns an HTTP server and its Echo router.
type Server struct {
	httpServer *http.Server
}

// New creates a server. registerRoutes is called before the server starts.
// Configuration is passed explicitly so the executable owns environment loading.
func New() (*Server, error) {
	env, err := configs.Load()
	if err != nil {
		return nil, fmt.Errorf("load env: %w", err)
	}

	app := echo.New()
	app.Use(middleware.Recover())
	app.Use(cors())

	if err != nil {
		return nil, fmt.Errorf("configure CORS: %w", err)
	}
	registerRoutes(app)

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
		return fmt.Errorf("shutdown HTTP server: %w", err)
	}
	return nil
}
