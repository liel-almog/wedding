package repositories

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/errors/pgerrors"
	"github.com/liel-almog/wedding/internal/models"
)

// GuestRepository persists guest records in PostgreSQL.
type GuestRepository interface {
	Insert(ctx context.Context, details *models.GuestFields) (models.Guest, error)
}

type guestRepository struct {
	pool *pgxpool.Pool
}

func NewGuestRepository(pool *pgxpool.Pool) GuestRepository {
	return &guestRepository{pool: pool}
}

func (r *guestRepository) Insert(ctx context.Context, details *models.GuestFields) (models.Guest, error) {
	const query = `
		INSERT INTO guest (first_name, last_name, phone_number, rsvp, notes, allergies, phone_hash)
		VALUES (@first_name, @last_name, @phone_number, @rsvp, @notes, @allergies, @phone_hash)
		RETURNING id, first_name, last_name, phone_number, rsvp, notes, allergies, phone_hash
	`

	rows, err := r.pool.Query(ctx, query, pgx.StrictNamedArgs{
		"first_name":   details.FirstName,
		"last_name":    details.LastName,
		"phone_number": details.PhoneNumber,
		"rsvp":         details.RSVP,
		"notes":        details.Notes,
		"allergies":    details.Allergies,
		"phone_hash":   details.PhoneHash,
	})
	if err == nil {
		var guest models.Guest
		guest, err = pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
		if err == nil {
			return guest, nil
		}
	}

	if pgerrors.HasAnySQLState(err, pgerrors.UniqueViolation) {
		return models.Guest{}, fmt.Errorf("insert guest: %w: %w", apperrors.ErrGuestPhoneAlreadyExists, err)
	}
	return models.Guest{}, fmt.Errorf("insert guest: %w", err)
}
