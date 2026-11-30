package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"

	"github.com/liel-almog/wedding/cmd/internal/configs"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/server"
)

func run(ctx context.Context) error {
	env, err := configs.Load()
	if err != nil {
		return err
	}

	if err := database.Init(ctx, env.DatabaseURL); err != nil {
		return err
	}
	defer database.Close()

	srv := server.New(env)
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
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	if err := run(ctx); err != nil {
		log.Fatal(err)
	}
}
