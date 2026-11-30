package repositories

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/database"
)

type Admins struct{ Pool *pgxpool.Pool }

// NewAdmins creates a repository using the shared database pool.
func NewAdmins() Admins {
	return Admins{Pool: database.Pool()}
}

func (a Admins) Contains(ctx context.Context, userID string) (bool, error) {
	var allowed bool
	err := a.Pool.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM admins WHERE clerk_user_id = $1)", userID).Scan(&allowed)
	if err != nil {
		return false, database.Failure(ctx, "look up admin", err)
	}
	return allowed, nil
}
