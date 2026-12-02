package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/server"
)

func run(ctx context.Context) error {
	err := configs.LoadEnv()
	if err != nil {
		return err
	}

	env := configs.GetEnv()

	if err := database.Init(ctx, env.DatabaseURL); err != nil {
		return err
	}
	defer database.Close()

	srv, err := server.New()
	if err != nil {
		return err
	}

	done := make(chan error, 1)
	go func() { done <- srv.Serve() }()
	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		return srv.Shutdown(context.Background())
	}
}

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stderr, nil)))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		slog.Log(ctx, slog.LevelError, "backend stopped", "error", err)
		os.Exit(1)
	}
}
