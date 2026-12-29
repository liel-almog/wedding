package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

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
	query, args := updateGuestQuery(update)
	rows, err := r.pool.Query(ctx, query, args)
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

// updateGuestQuery sets only the columns that were sent. Column names are fixed
// here and every value is a parameter.
func updateGuestQuery(update models.GuestUpdate) (string, pgx.StrictNamedArgs) {
	args := pgx.StrictNamedArgs{"id": update.ID, "revision": update.Revision}
	sets := []string{"revision = revision + 1"}
	var replyChanges []string

	setText := func(column string, value any) {
		sets = append(sets, column+" = @"+column+"::text")
		args[column] = value
	}
	// setReply also records who changed the reply. A stored '' and NULL both mean
	// empty, so the comparison does not tell them apart.
	setReply := func(column string, value any) {
		setText(column, value)
		replyChanges = append(replyChanges,
			fmt.Sprintf("NULLIF(%[1]s, '') IS DISTINCT FROM NULLIF(@%[1]s::text, '')", column))
	}

	if update.FirstName.Set {
		setText("first_name", update.FirstName.Value)
	}
	if update.LastName.Set {
		setText("last_name", update.LastName.Value)
	}
	if update.PhoneNumber.Set {
		setText("phone_number", update.PhoneNumber.Value)
	}
	if update.Affiliation.Set {
		setText("affiliation", update.Affiliation.Value)
	}
	if update.Language.Set {
		setText("language", update.Language.Value)
	}
	if update.CustomMessage.Set {
		setText("custom_message", update.CustomMessage.Value)
	}
	if update.PlusOneAllowed.Set {
		sets = append(sets, "plus_one_allowed = @plus_one_allowed")
		args["plus_one_allowed"] = update.PlusOneAllowed.Value
	}
	if update.RSVP.Set {
		setReply("rsvp", update.RSVP.Value)
	}
	if update.Notes.Set {
		setReply("notes", update.Notes.Value)
	}
	if update.Allergies.Set {
		setReply("allergies", update.Allergies.Value)
	}

	// SET expressions read the old row, so these only move when the reply differs.
	if len(replyChanges) > 0 {
		changed := "CASE WHEN " + strings.Join(replyChanges, " OR ")
		sets = append(sets,
			"response_changed_at = "+changed+" THEN now() ELSE response_changed_at END",
			"response_edited_by = "+changed+" THEN @editor::text ELSE response_edited_by END")
		args["editor"] = update.Editor
	}

	query := "UPDATE guests SET " + strings.Join(sets, ", ") +
		" WHERE id = @id AND revision = @revision RETURNING " + guestColumns
	return query, args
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
