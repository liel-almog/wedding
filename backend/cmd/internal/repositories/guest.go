package repositories

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/liel-almog/wedding/cmd/internal/database"
	"github.com/liel-almog/wedding/cmd/internal/models"
	"github.com/liel-almog/wedding/cmd/internal/services"
)

type Guest struct {
	Pool   *pgxpool.Pool
	Cutoff time.Time
}

const selectInvitation = `
	SELECT i.id, i.recipient_name, i.language, i.plus_one_allowed, i.revision,
	       COALESCE(r.status, ''), COALESCE(r.dietary_needs, ''),
	       COALESCE(r.companion_name, ''), COALESCE(r.companion_dietary_needs, ''), COALESCE(r.note, '')
	FROM invitations i
	LEFT JOIN rsvps r ON r.invitation_id = i.id
	WHERE i.token_hash = $1`

const saveAnswer = `
	INSERT INTO rsvps (invitation_id, status, dietary_needs, companion_name,
	                   companion_dietary_needs, note, updated_at, last_editor)
	VALUES ($1, $2, NULLIF($3, ''), NULLIF($4, ''), NULLIF($5, ''), NULLIF($6, ''), clock_timestamp(), 'guest')
	ON CONFLICT (invitation_id) DO UPDATE SET
	    status = excluded.status,
	    dietary_needs = excluded.dietary_needs,
	    companion_name = excluded.companion_name,
	    companion_dietary_needs = excluded.companion_dietary_needs,
	    note = excluded.note,
	    updated_at = excluded.updated_at,
	    last_editor = excluded.last_editor`

func (g Guest) read(ctx context.Context, row pgx.Row) (models.Invitation, error) {
	invitation := models.Invitation{Cutoff: g.Cutoff}
	var answer models.Answer
	err := row.Scan(
		&invitation.ID, &invitation.RecipientName, &invitation.Language, &invitation.PlusOneAllowed, &invitation.Revision,
		&answer.Status, &answer.DietaryNeeds, &answer.CompanionName, &answer.CompanionDietaryNeeds, &answer.Note,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Invitation{}, models.ErrMissing
	}
	if err != nil {
		return models.Invitation{}, database.Failure(ctx, "read invitation", err)
	}
	if answer.Status != "" {
		invitation.Answer = &answer
	}
	return invitation, nil
}

func (g Guest) Get(ctx context.Context, hash []byte) (models.Invitation, error) {
	return g.read(ctx, g.Pool.QueryRow(ctx, selectInvitation, hash))
}

func (g Guest) Update(ctx context.Context, hash []byte, req models.RSVPRequest) (models.Invitation, error) {
	tx, err := g.Pool.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return models.Invitation{}, database.Failure(ctx, "begin RSVP transaction", err)
	}
	defer func() {
		// Client cancellation must not prevent returning the connection to the pool.
		cleanup, cancel := context.WithTimeout(context.WithoutCancel(ctx), 2*time.Second)
		defer cancel()
		if err := tx.Rollback(cleanup); err != nil && !errors.Is(err, pgx.ErrTxClosed) {
			database.Failure(cleanup, "roll back RSVP transaction", err)
		}
	}()
	// Read the RSVP in a fresh statement after any concurrent writer releases the lock.
	var id int64
	err = tx.QueryRow(ctx, `SELECT id FROM invitations WHERE token_hash = $1 FOR NO KEY UPDATE`, hash).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.Invitation{}, models.ErrMissing
	}
	if err != nil {
		return models.Invitation{}, database.Failure(ctx, "lock invitation", err)
	}
	invitation, err := g.read(ctx, tx.QueryRow(ctx, selectInvitation, hash))
	if err != nil {
		return models.Invitation{}, err
	}
	answer, err := services.NextAnswer(invitation, req, time.Now())
	if err != nil {
		return invitation, err
	}
	tag, err := tx.Exec(ctx, saveAnswer, id, answer.Status, answer.DietaryNeeds,
		answer.CompanionName, answer.CompanionDietaryNeeds, answer.Note)
	if err != nil {
		return models.Invitation{}, saveAnswerError(ctx, err)
	}
	if tag.RowsAffected() != 1 {
		return models.Invitation{}, database.Failure(ctx, "save RSVP (expected one row)", errors.New("unexpected RSVP row count"))
	}
	// The database advances the revision for every RSVP writer. Refuse to
	// commit against an outdated schema that did not invalidate the old view.
	err = tx.QueryRow(ctx, `SELECT revision FROM invitations WHERE id = $1 AND revision > $2`,
		id, req.Revision).Scan(&invitation.Revision)
	if err != nil {
		return models.Invitation{}, database.Failure(ctx, "verify updated invitation revision", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return models.Invitation{}, database.Failure(ctx, "commit RSVP transaction", err)
	}
	invitation.Answer = &answer
	return invitation, nil
}

func saveAnswerError(ctx context.Context, err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.TableName == "rsvps" {
		switch pgErr.Code {
		case "23503":
			if pgErr.ConstraintName == "rsvps_companion_eligible" {
				return models.ErrInvalid
			}
		case "23514":
			if pgErr.ConstraintName == "rsvps_companion_named" {
				return models.ErrInvalid
			}
		}
	}
	return database.Failure(ctx, "save RSVP", err)
}
