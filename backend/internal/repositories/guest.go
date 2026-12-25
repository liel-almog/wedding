package repositories

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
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
	allergies, affiliation, language, custom_message, plus_one_allowed, invitation_uuid, revision`

func (r *GuestRepository) List(ctx context.Context) ([]models.Guest, error) {
	rows, err := r.pool.Query(ctx, "SELECT "+guestColumns+" FROM guests ORDER BY COALESCE(last_name, first_name), first_name, id")
	if err != nil {
		return nil, fmt.Errorf("list guests: %w", err)
	}

	guests, err := pgx.CollectRows(rows, pgx.RowToStructByName[models.Guest])
	if err != nil {
		return nil, fmt.Errorf("list guests: %w", err)
	}
	return guests, nil
}

func (r *GuestRepository) Insert(ctx context.Context, guest models.NewGuest, invitationUUID uuid.UUID) (models.Guest, error) {
	const query = `
		INSERT INTO guests (
			first_name, last_name, phone_number, rsvp, notes, allergies, affiliation, language,
			custom_message, plus_one_allowed, invitation_uuid, response_changed_at, response_edited_by
		)
		VALUES (
			@first_name, @last_name, @phone_number, @rsvp, @notes, @allergies, @affiliation, @language,
			@custom_message, @plus_one_allowed, @invitation_uuid,
			CASE WHEN @rsvp <> 'awaiting_reply' THEN now() END,
			CASE WHEN @rsvp <> 'awaiting_reply' THEN NULLIF(@editor::text, '') END
		)
		RETURNING ` + guestColumns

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
		return models.Guest{}, guestWriteError("insert guest", err)
	}

	inserted, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
	if err != nil {
		return models.Guest{}, guestWriteError("insert guest", err)
	}
	return inserted, nil
}

func (r *GuestRepository) Get(ctx context.Context, id int64) (models.Guest, error) {
	rows, err := r.pool.Query(ctx, "SELECT "+guestColumns+" FROM guests WHERE id = $1", id)
	if err != nil {
		return models.Guest{}, fmt.Errorf("get guest: %w", err)
	}

	guest, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Guest{}, apperrors.ErrGuestNotFound
	}
	if err != nil {
		return models.Guest{}, fmt.Errorf("get guest: %w", err)
	}
	return guest, nil
}

// Update saves an existing guest if it is still at guest.Revision.
func (r *GuestRepository) Update(ctx context.Context, guest models.Guest, editor string) (models.Guest, error) {
	// SET expressions read the old row, so the response columns only move when
	// the reply itself changes.
	const query = `
		UPDATE guests SET
			first_name = @first_name,
			last_name = @last_name,
			phone_number = @phone_number,
			affiliation = @affiliation,
			language = @language,
			rsvp = @rsvp,
			plus_one_allowed = @plus_one_allowed,
			notes = @notes::text,
			allergies = @allergies::text,
			custom_message = @custom_message,
			response_changed_at = CASE
				WHEN (rsvp, notes, allergies) IS DISTINCT FROM (@rsvp, @notes::text, @allergies::text) THEN now()
				ELSE response_changed_at
			END,
			response_edited_by = CASE
				WHEN (rsvp, notes, allergies) IS DISTINCT FROM (@rsvp, @notes::text, @allergies::text) THEN @editor::text
				ELSE response_edited_by
			END,
			revision = revision + 1
		WHERE id = @id AND revision = @revision
		RETURNING ` + guestColumns

	rows, err := r.pool.Query(ctx, query, pgx.StrictNamedArgs{
		"id":               guest.ID,
		"revision":         guest.Revision,
		"editor":           editor,
		"first_name":       guest.FirstName,
		"last_name":        guest.LastName,
		"phone_number":     guest.PhoneNumber,
		"affiliation":      guest.Affiliation,
		"language":         guest.Language,
		"rsvp":             guest.RSVP,
		"plus_one_allowed": guest.PlusOneAllowed,
		"notes":            guest.Notes,
		"allergies":        guest.Allergies,
		"custom_message":   guest.CustomMessage,
	})
	if err != nil {
		return models.Guest{}, guestWriteError("update guest", err)
	}

	updated, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Guest{}, apperrors.ErrRevisionConflict
	}
	if err != nil {
		return models.Guest{}, guestWriteError("update guest", err)
	}
	return updated, nil
}

func guestWriteError(operation string, err error) error {
	if pgErr, ok := errors.AsType[*pgconn.PgError](err); ok &&
		pgErr.Code == pgerrors.UniqueViolation && pgErr.ConstraintName == "guests_phone_number_uidx" {
		return fmt.Errorf("%s: %w: %w", operation, apperrors.ErrGuestPhoneAlreadyExists, err)
	}

	return fmt.Errorf("%s: %w", operation, err)
}

func (r *GuestRepository) UpdateInvitationUUID(ctx context.Context, id int64, invitationUUID uuid.UUID) error {
	result, err := r.pool.Exec(
		ctx,
		"UPDATE guests SET invitation_uuid = $1 WHERE id = $2",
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
