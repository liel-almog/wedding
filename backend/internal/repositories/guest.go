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

// Update applies a partial edit if the guest is still at the given revision.
func (r *GuestRepository) Update(ctx context.Context, update models.GuestUpdate) (models.Guest, error) {
	// A NULL parameter keeps a column, except where a set_ flag stores it. SET
	// expressions read the old row, so the response columns only move when the
	// reply itself changes.
	const (
		rsvp      = `COALESCE(@rsvp::text, rsvp)`
		notes     = `CASE WHEN @set_notes::boolean THEN @notes::text ELSE notes END`
		allergies = `CASE WHEN @set_allergies::boolean THEN @allergies::text ELSE allergies END`
		// A stored '' and NULL both mean empty, so neither side tells them apart.
		changed = `(rsvp, NULLIF(notes, ''), NULLIF(allergies, ''))
			IS DISTINCT FROM (` + rsvp + `, NULLIF(` + notes + `, ''), NULLIF(` + allergies + `, ''))`
		query = `
		UPDATE guests SET
			first_name = COALESCE(@first_name::text, first_name),
			last_name = CASE WHEN @set_last_name::boolean THEN @last_name::text ELSE last_name END,
			phone_number = COALESCE(@phone_number::text, phone_number),
			affiliation = COALESCE(@affiliation::text, affiliation),
			language = COALESCE(@language::text, language),
			rsvp = ` + rsvp + `,
			plus_one_allowed = COALESCE(@plus_one_allowed::boolean, plus_one_allowed),
			notes = ` + notes + `,
			allergies = ` + allergies + `,
			custom_message = COALESCE(@custom_message::text, custom_message),
			response_changed_at = CASE WHEN ` + changed + ` THEN now() ELSE response_changed_at END,
			response_edited_by = CASE WHEN ` + changed + ` THEN @editor::text ELSE response_edited_by END,
			revision = revision + 1
		WHERE id = @id AND revision = @revision
		RETURNING ` + guestColumns
	)

	rows, err := r.pool.Query(ctx, query, pgx.StrictNamedArgs{
		"id":               update.ID,
		"revision":         update.Revision,
		"editor":           update.Editor,
		"first_name":       update.FirstName,
		"set_last_name":    update.LastName.Set,
		"last_name":        update.LastName.Value,
		"phone_number":     update.PhoneNumber,
		"affiliation":      update.Affiliation,
		"language":         update.Language,
		"rsvp":             update.RSVP,
		"plus_one_allowed": update.PlusOneAllowed,
		"set_notes":        update.Notes.Set,
		"notes":            update.Notes.Value,
		"set_allergies":    update.Allergies.Set,
		"allergies":        update.Allergies.Value,
		"custom_message":   update.CustomMessage,
	})
	if err != nil {
		return models.Guest{}, guestWriteError("update guest", err)
	}

	updated, err := pgx.CollectExactlyOneRow(rows, pgx.RowToStructByName[models.Guest])
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Guest{}, r.missedUpdateError(ctx, update.ID)
	}
	if err != nil {
		return models.Guest{}, guestWriteError("update guest", err)
	}
	return updated, nil
}

// missedUpdateError tells an unknown guest apart from a stale revision.
func (r *GuestRepository) missedUpdateError(ctx context.Context, id int64) error {
	var exists bool
	if err := r.pool.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM guests WHERE id = $1)", id).Scan(&exists); err != nil {
		return fmt.Errorf("update guest: %w", err)
	}

	if !exists {
		return apperrors.ErrGuestNotFound
	}
	return apperrors.ErrRevisionConflict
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
