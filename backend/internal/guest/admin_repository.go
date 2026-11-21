package guest

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/labstack/echo/v5"
	"time"
)

func (api API) processAdmin(ctx context.Context, id int64, input adminChange, adminID string) (invitation, bool, error) {

	tx, err := api.Pool.Begin(ctx)
	if err != nil {
		return invitation{}, false, err
	}
	defer tx.Rollback(ctx)
	var inv invitation
	err = tx.QueryRow(ctx, `SELECT id,recipient_name,language,allows_companion,revision FROM invitations WHERE id=$1 FOR UPDATE`, id).Scan(&inv.id, &inv.Name, &inv.Language, &inv.AllowsCompanion, &inv.Revision)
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
	err = tx.QueryRow(ctx, `SELECT status,dietary,companion_name,companion_dietary,note FROM rsvps WHERE invitation_id=$1`, id).Scan(&a.Status, &a.Dietary, &a.Companion, &a.CompanionDietary, &a.Note)
	if errors.Is(err, pgx.ErrNoRows) {
		a.Status = "unanswered"
	} else if err != nil {
		return invitation{}, false, err
	}

	if input.Revision != inv.Revision {
		return inv, true, nil
	}
	now := time.Now()
	if input.OverrideCutoff {
		now = inv.Cutoff.Add(-time.Nanosecond)
	}
	next, err := inv.apply(change{Revision: input.Revision, Action: input.Action, Answer: input.Answer}, now)
	if err != nil {
		return invitation{}, false, err
	}
	_, err = tx.Exec(ctx, `INSERT INTO rsvps(invitation_id,status,dietary,companion_name,companion_dietary,note,editor_admin_id) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(invitation_id) DO UPDATE SET status=excluded.status,dietary=excluded.dietary,companion_name=excluded.companion_name,companion_dietary=excluded.companion_dietary,note=excluded.note,editor_admin_id=excluded.editor_admin_id,updated_at=now()`, id, next.Status, next.Dietary, next.Companion, next.CompanionDietary, next.Note, adminID)
	if err != nil {
		return invitation{}, false, err
	}
	err = tx.QueryRow(ctx, `UPDATE invitations SET revision=revision+1 WHERE id=$1 RETURNING revision`, id).Scan(&inv.Revision)
	if err != nil {
		return invitation{}, false, err
	}
	inv.Answer = next
	if err = tx.Commit(ctx); err != nil {
		return invitation{}, false, err
	}
	return inv, false, nil
}
