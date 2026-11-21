package guest

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/labstack/echo/v5"
	"time"
)

func (api API) process(ctx context.Context, hash []byte, write bool, input change) (invitation, bool, error) {
	tx, err := api.Pool.Begin(ctx)
	if err != nil {
		return invitation{}, false, err
	}
	defer tx.Rollback(ctx)
	query := `SELECT id, recipient_name, language, allows_companion, revision FROM invitations WHERE token_hash=$1`
	// Serialize reads with all writers so the revision and RSVP describe one state.
	if write {
		query += " FOR UPDATE"
	} else {
		query += " FOR SHARE"
	}
	var inv invitation
	err = tx.QueryRow(ctx, query, hash).Scan(&inv.id, &inv.Name, &inv.Language, &inv.AllowsCompanion, &inv.Revision)
	if errors.Is(err, pgx.ErrNoRows) {
		return invitation{}, false, echo.NewHTTPError(404, "invitation unavailable")
	}
	if err != nil {
		return invitation{}, false, err
	}
	inv.Cutoff = api.WeddingStart.Add(-72 * time.Hour)
	inv.WeddingStart = api.WeddingStart
	inv.Event = api.Event
	a := &inv.Answer
	err = tx.QueryRow(ctx, `SELECT status,dietary,companion_name,companion_dietary,note FROM rsvps WHERE invitation_id=$1`, inv.id).Scan(&a.Status, &a.Dietary, &a.Companion, &a.CompanionDietary, &a.Note)
	if errors.Is(err, pgx.ErrNoRows) {
		a.Status = "unanswered"
	} else if err != nil {
		return invitation{}, false, err
	}
	if write {
		if input.Revision != inv.Revision {
			return inv, true, nil
		}
		next, err := inv.apply(input, time.Now())
		if err != nil {
			return invitation{}, false, err
		}
		_, err = tx.Exec(ctx, `INSERT INTO rsvps(invitation_id,status,dietary,companion_name,companion_dietary,note) VALUES($1,$2,$3,$4,$5,$6)
   ON CONFLICT(invitation_id) DO UPDATE SET status=excluded.status,dietary=excluded.dietary,companion_name=excluded.companion_name,
   companion_dietary=excluded.companion_dietary,note=excluded.note,editor_admin_id=NULL,updated_at=now()`, inv.id, next.Status, next.Dietary, next.Companion, next.CompanionDietary, next.Note)
		if err != nil {
			return invitation{}, false, err
		}
		err = tx.QueryRow(ctx, "UPDATE invitations SET revision=revision+1 WHERE id=$1 RETURNING revision", inv.id).Scan(&inv.Revision)
		if err != nil {
			return invitation{}, false, err
		}
		inv.Answer = next
	}
	if err := tx.Commit(ctx); err != nil {
		return invitation{}, false, err
	}
	return inv, false, nil
}
