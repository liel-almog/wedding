package repositories

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/database"
)

type GuestRepository interface {
}

type guestRepositoryImpl struct{ Pool *pgxpool.Pool }

// NewGuestRepository creates a repository using the shared database pool.
func NewGuestRepository() GuestRepository {
	return &guestRepositoryImpl{Pool: database.Pool()}
}
