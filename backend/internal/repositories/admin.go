package repositories

import (
	"github.com/jackc/pgx/v5/pgxpool"
)

type AdminRepository interface {
}

type adminRepositoryImpl struct{ Pool *pgxpool.Pool }

func NewAdminRepository(pool *pgxpool.Pool) AdminRepository {
	return &adminRepositoryImpl{Pool: pool}
}
