package repositories

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/internal/models"
)

// GuestRepository persists guest records in PostgreSQL.
type GuestRepository interface {
	InsertGuest(ctx context.Context, details models.GuestDetails) (models.Guest, error)
}

type guestRepository struct {
	pool *pgxpool.Pool
}

func NewGuestRepository(pool *pgxpool.Pool) GuestRepository {
	return &guestRepository{pool: pool}
}

func (r *guestRepository) InsertGuest(ctx context.Context, details models.GuestDetails) (models.Guest, error) {
	const query = `
		INSERT INTO guests (first_name, last_name, phone_number, rsvp, notes, allergies)
		VALUES (@first_name, @last_name, @phone_number, @rsvp, @notes, @allergies)
		RETURNING id, first_name, last_name, phone_number, rsvp, notes, allergies
	`

	rows, err := r.pool.Query(ctx, query, pgx.StrictNamedArgs{
		"first_name":   details.FirstName,
		"last_name":    details.LastName,
		"phone_number": details.PhoneNumber,
		"rsvp":         details.RSVP,
		"notes":        details.Notes,
		"allergies":    details.Allergies,
	})
	if err != nil {
		return models.Guest{}, fmt.Errorf("insert guest: %w", err)
	}

	guest, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
	if err != nil {
		return models.Guest{}, fmt.Errorf("read inserted guest: %w", err)
	}

	return guest, nil
}
