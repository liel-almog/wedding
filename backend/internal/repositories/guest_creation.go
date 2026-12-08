package repositories

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/internal/models"
)

type GuestCreationRepository struct {
	pool *pgxpool.Pool
}

func NewGuestCreationRepository(pool *pgxpool.Pool) *GuestCreationRepository {
	return &GuestCreationRepository{pool: pool}
}

func (r *GuestCreationRepository) InsertGuest(ctx context.Context, details models.GuestDetails) (int64, error) {
	const insert = `
		INSERT INTO guests (first_name, last_name, phone_number, rsvp, notes, allergies)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`

	var id int64
	err := r.pool.QueryRow(ctx, insert, details.FirstName, details.LastName,
		details.PhoneNumber, details.RSVP, details.Notes, details.Allergies).Scan(&id)
	if err != nil {
		return 0, fmt.Errorf("insert guest: %w", err)
	}

	return id, nil
}
