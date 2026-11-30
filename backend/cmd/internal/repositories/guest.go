package repositories

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
	"github.com/liel-almog/wedding/cmd/internal/errors/pgerrors"
	"github.com/liel-almog/wedding/cmd/internal/models"
)

type Guest struct{ Pool *pgxpool.Pool }

// NewGuest creates a repository using the shared database pool.
func NewGuest() Guest {
	return Guest{Pool: database.Pool()}
}

const selectInvitations = `
	SELECT i.id, i.recipient_name, i.language, i.plus_one_allowed, i.revision,
	       COALESCE(r.status, ''), COALESCE(r.dietary_needs, ''),
	       COALESCE(r.companion_name, ''), COALESCE(r.companion_dietary_needs, ''), COALESCE(r.note, '')
	FROM invitations i
	LEFT JOIN rsvps r ON r.invitation_id = i.id`

const saveAnswer = `
	INSERT INTO rsvps (invitation_id, status, dietary_needs, companion_name,
	                   companion_dietary_needs, note, updated_at, last_editor)
	VALUES ($1, $2, NULLIF($3, ''), NULLIF($4, ''), NULLIF($5, ''), NULLIF($6, ''), clock_timestamp(), $7)
	ON CONFLICT (invitation_id) DO UPDATE SET
	    status = excluded.status,
	    dietary_needs = excluded.dietary_needs,
	    companion_name = excluded.companion_name,
	    companion_dietary_needs = excluded.companion_dietary_needs,
	    note = excluded.note,
	    updated_at = excluded.updated_at,
	    last_editor = excluded.last_editor`

type invitationQuerier interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}

func scanInvitation(row pgx.CollectableRow) (models.Invitation, error) {
	var invitation models.Invitation
	var answer models.Answer
	err := row.Scan(
		&invitation.ID, &invitation.RecipientName, &invitation.Language, &invitation.PlusOneAllowed, &invitation.Revision,
		&answer.Status, &answer.DietaryNeeds, &answer.CompanionName, &answer.CompanionDietaryNeeds, &answer.Note,
	)
	if err != nil {
		return models.Invitation{}, err
	}
	if answer.Status != "" {
		invitation.Answer = &answer
	}
	return invitation, nil
}

func readInvitations(ctx context.Context, db invitationQuerier, query string, args ...any) ([]models.Invitation, error) {
	rows, err := db.Query(ctx, query, args...)
	if err != nil {
		return nil, database.Failure("read invitations", err)
	}
	invitations, err := pgx.CollectRows(rows, scanInvitation)
	if err != nil {
		return nil, database.Failure("read invitations", err)
	}
	return invitations, nil
}

func (g Guest) GetByTokenHash(ctx context.Context, hash []byte) (models.Invitation, error) {
	invitations, err := readInvitations(ctx, g.Pool, selectInvitations+` WHERE i.token_hash = $1`, hash)
	if err != nil {
		return models.Invitation{}, err
	}
	if len(invitations) == 0 {
		return models.Invitation{}, models.ErrMissing
	}
	return invitations[0], nil
}

func (g Guest) List(ctx context.Context) ([]models.Invitation, error) {
	return readInvitations(ctx, g.Pool, selectInvitations+` ORDER BY i.id`)
}

func (g Guest) UpdateByTokenHash(ctx context.Context, hash []byte, editor string, resolve func(models.Invitation) (models.Answer, error)) (models.Invitation, error) {
	invitations, err := g.updateRSVPs(ctx, editor, resolve, func(tx pgx.Tx) ([]int64, error) {
		var id int64
		err := tx.QueryRow(ctx, `SELECT id FROM invitations WHERE token_hash = $1 FOR NO KEY UPDATE`, hash).Scan(&id)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, models.ErrMissing
		}
		if err != nil {
			return nil, database.Failure("lock invitation", err)
		}
		return []int64{id}, nil
	})
	var invitationErr *models.InvitationError
	if errors.As(err, &invitationErr) {
		err = invitationErr.Err
	}
	if len(invitations) == 0 {
		return models.Invitation{}, err
	}
	return invitations[0], err
}

func (g Guest) UpdateByIDs(ctx context.Context, ids []int64, editor string, resolve func(models.Invitation) (models.Answer, error)) ([]models.Invitation, error) {
	return g.updateRSVPs(ctx, editor, resolve, func(tx pgx.Tx) ([]int64, error) {
		// Overlapping batches acquire invitation locks in the same order.
		rows, err := tx.Query(ctx, `SELECT id FROM invitations WHERE id = ANY($1) ORDER BY id FOR NO KEY UPDATE`, ids)
		if err != nil {
			return nil, database.Failure("lock invitations", err)
		}
		locked, err := pgx.CollectRows(rows, pgx.RowTo[int64])
		if err != nil {
			return nil, database.Failure("lock invitations", err)
		}
		if len(locked) != len(ids) {
			found := make(map[int64]bool, len(locked))
			for _, id := range locked {
				found[id] = true
			}
			for _, id := range ids {
				if !found[id] {
					return nil, &models.InvitationError{InvitationID: id, Err: models.ErrMissing}
				}
			}
		}
		return locked, nil
	})
}

func (g Guest) updateRSVPs(ctx context.Context, editor string, resolve func(models.Invitation) (models.Answer, error), lock func(pgx.Tx) ([]int64, error)) ([]models.Invitation, error) {
	tx, err := g.Pool.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return nil, database.Failure("begin RSVP transaction", err)
	}
	defer func() {
		// Client cancellation must not prevent returning the connection to the pool.
		cleanup, cancel := context.WithTimeout(context.WithoutCancel(ctx), 2*time.Second)
		defer cancel()
		if err := tx.Rollback(cleanup); err != nil && !errors.Is(err, pgx.ErrTxClosed) {
			// This independent cleanup failure is handled here; returning it would
			// obscure the original validation/write error and its response payload.
			apperrors.Log(cleanup, "roll back RSVP transaction failed", database.Failure("roll back RSVP transaction", err))
		}
	}()

	ids, err := lock(tx)
	if err != nil {
		return nil, err
	}
	const byIDs = selectInvitations + ` WHERE i.id = ANY($1) ORDER BY i.id`
	// Read the RSVP in a fresh statement after any concurrent writer releases the lock.
	current, err := readInvitations(ctx, tx, byIDs, ids)
	if err != nil {
		return nil, err
	}
	if len(current) != len(ids) {
		return nil, database.Failure("read locked invitations", apperrors.ErrInvitationRowCount)
	}

	batch := &pgx.Batch{}
	for _, inv := range current {
		answer, err := resolve(inv)
		if err != nil {
			return current, &models.InvitationError{InvitationID: inv.ID, Err: err}
		}
		batch.Queue(saveAnswer, inv.ID, answer.Status, answer.DietaryNeeds,
			answer.CompanionName, answer.CompanionDietaryNeeds, answer.Note, editor)
	}
	if err := writeAnswers(ctx, tx, batch, current); err != nil {
		return nil, err
	}

	saved, err := readInvitations(ctx, tx, byIDs, ids)
	if err != nil {
		return nil, err
	}
	// The database must invalidate every old invitation view before commit.
	if len(saved) != len(current) {
		return nil, database.Failure("verify updated invitation revisions", apperrors.ErrInvitationRowCount)
	}
	for i, inv := range saved {
		if inv.ID != current[i].ID || inv.Revision <= current[i].Revision {
			return nil, database.Failure("verify updated invitation revisions", apperrors.ErrInvitationRevisionNotAdvanced)
		}
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, database.Failure("commit RSVP transaction", err)
	}
	return saved, nil
}

func writeAnswers(ctx context.Context, tx pgx.Tx, batch *pgx.Batch, current []models.Invitation) (resultErr error) {
	results := tx.SendBatch(ctx, batch)
	defer func() {
		// pgx repeats an earlier batch error from Close; retain its invitation
		// context. Otherwise report an error discovered while closing the batch.
		if err := results.Close(); err != nil && resultErr == nil {
			resultErr = saveAnswerError(err)
		}
	}()
	for _, inv := range current {
		tag, err := results.Exec()
		if err != nil {
			return &models.InvitationError{InvitationID: inv.ID, Err: saveAnswerError(err)}
		}
		if tag.RowsAffected() != 1 {
			return database.Failure("save RSVP", apperrors.ErrRSVPRowCount)
		}
	}
	return nil
}

func saveAnswerError(err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.TableName == "rsvps" {
		switch pgErr.Code {
		case pgerrors.ForeignKeyViolation:
			if pgErr.ConstraintName == "rsvps_companion_eligible" {
				return models.ErrInvalid
			}

		case pgerrors.CheckViolation:
			if pgErr.ConstraintName == "rsvps_companion_named" {
				return models.ErrInvalid
			}
		}
	}
	return database.Failure("save RSVP", err)
}
