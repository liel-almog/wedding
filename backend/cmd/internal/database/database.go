package database

import (
	"context"
	"sync"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

var (
	initOnce sync.Once
	initErr  error
	poolMu   sync.RWMutex
	pool     *pgxpool.Pool
	closed   bool
)

// Init initializes and checks the shared pool once before serving requests.
// The first result, including any error, is retained for the process lifetime.
func Init(ctx context.Context, dsn string) error {
	initOnce.Do(func() {
		ready, cancel := context.WithTimeout(ctx, 5*time.Second)
		defer cancel()

		p, err := pgxpool.New(ready, dsn)
		if err != nil {
			initErr = apperrors.ErrDatabseUnavailable
			return
		}

		if err := p.Ping(ready); err != nil {
			p.Close()
			initErr = apperrors.ErrDatabseUnavailable
			return
		}
		poolMu.Lock()
		pool = p
		poolMu.Unlock()
	})
	return initErr
}

// Pool returns the shared pool. Init must succeed before repositories are created.
func Pool() *pgxpool.Pool {
	poolMu.RLock()
	defer poolMu.RUnlock()
	if pool == nil || closed {
		panic("database pool is not initialized or has been closed")
	}

	return pool
}

// Close closes the shared pool after all database work has stopped.
// Initialization cannot be repeated after shutdown.
func Close() {
	poolMu.Lock()
	if pool == nil || closed {
		poolMu.Unlock()
		return
	}

	closed = true
	p := pool
	poolMu.Unlock()
	p.Close()
}
