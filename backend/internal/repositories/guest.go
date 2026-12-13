package repositories

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/internal/errors/apperrors"
	"github.com/liel-almog/wedding/internal/errors/pgerrors"
	"github.com/liel-almog/wedding/internal/models"
)

type GuestRepository struct {
	pool *pgxpool.Pool
}

func NewGuestRepository(pool *pgxpool.Pool) *GuestRepository {
	return &GuestRepository{pool: pool}
}

const guestColumns = `id, first_name, last_name, phone_number, rsvp, notes,
	allergies, affiliation, language, custom_message, plus_one_allowed`

func (r *GuestRepository) List(ctx context.Context) ([]models.Guest, error) {
	rows, err := r.pool.Query(ctx, "SELECT "+guestColumns+", invitation_uuid::text AS invitation_uuid FROM guests ORDER BY last_name, first_name, id")
	if err != nil {
		return nil, fmt.Errorf("list guests: %w", err)
	}

	guests, err := pgx.CollectRows(rows, pgx.RowToStructByName[models.Guest])
	if err != nil {
		return nil, fmt.Errorf("list guests: %w", err)
	}
	return guests, nil
}

func (r *GuestRepository) Insert(ctx context.Context, guest models.NewGuest, invitationUUID string) (models.CreatedGuest, error) {
	const query = `
		INSERT INTO guests (
			first_name, last_name, phone_number, rsvp, notes, allergies, affiliation, language,
			custom_message, plus_one_allowed, invitation_uuid, response_changed_at, response_edited_by
		)
		VALUES (
			@first_name, @last_name, @phone_number, @rsvp, @notes, @allergies, @affiliation, @language,
			@custom_message, @plus_one_allowed, @invitation_uuid::text::uuid,
			CASE WHEN @rsvp <> 'awaiting_reply' THEN now() END,
			CASE WHEN @rsvp <> 'awaiting_reply' THEN NULLIF(@editor::text, '') END
		)
		RETURNING ` + guestColumns + `, invitation_uuid::text AS invitation_uuid`

	rows, err := r.pool.Query(ctx, query, pgx.StrictNamedArgs{
		"first_name":       guest.FirstName,
		"last_name":        guest.LastName,
		"phone_number":     guest.PhoneNumber,
		"rsvp":             guest.RSVP,
		"notes":            guest.Notes,
		"allergies":        guest.Allergies,
		"invitation_uuid":  invitationUUID,
		"affiliation":      guest.Affiliation,
		"language":         guest.Language,
		"custom_message":   guest.CustomMessage,
		"plus_one_allowed": guest.PlusOneAllowed,
		"editor":           guest.Editor,
	})
	if err != nil {
		return models.CreatedGuest{}, insertGuestError(err)
	}

	inserted, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.CreatedGuest])
	if err != nil {
		return models.CreatedGuest{}, insertGuestError(err)
	}
	return inserted, nil
}

func insertGuestError(err error) error {
	if pgErr, ok := errors.AsType[*pgconn.PgError](err); ok &&
		pgErr.Code == pgerrors.UniqueViolation && pgErr.ConstraintName == "guests_phone_number_uidx" {
		return fmt.Errorf("insert guest: %w: %w", apperrors.ErrGuestPhoneAlreadyExists, err)
	}

	return fmt.Errorf("insert guest: %w", err)
}

func (r *GuestRepository) UpdateInvitationUUID(ctx context.Context, id int64, invitationUUID string) error {
	result, err := r.pool.Exec(
		ctx,
		"UPDATE guests SET invitation_uuid = $1::text::uuid WHERE id = $2",
		invitationUUID,
		id,
	)

	if err != nil {
		return fmt.Errorf("rotate invitation: %w", err)
	}

	if result.RowsAffected() == 0 {
		return apperrors.ErrGuestNotFound
	}

	return nil
}
