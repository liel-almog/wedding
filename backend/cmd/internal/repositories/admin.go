package repositories

import (
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/database"
)

type AdminRepository interface {
}

type adminRepositoryImpl struct{ Pool *pgxpool.Pool }

func NewAdminRepository() AdminRepository {
	return &adminRepositoryImpl{Pool: database.Pool()}
}
