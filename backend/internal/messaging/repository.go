package messaging

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/labstack/echo/v5"
	"strings"
)

func (a API) createDraft(ctx context.Context, in draftInput, admin string, bodies map[string]string) (int64, error) {
	tx, err := a.Pool.Begin(ctx)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback(ctx)
	var id int64
	err = tx.QueryRow(ctx, `INSERT INTO message_batches(round,created_by) VALUES($1,$2) RETURNING id`, in.Round, admin).Scan(&id)
	if err != nil {
		return 0, err
	}
	// Save the reviewed destination and message template parameters, never the bearer token.
	tag, err := tx.Exec(ctx, `INSERT INTO batch_recipients(batch_id,invitation_id,destination,language,message_parameters,state,failure_reason)
 SELECT $1,i.id,i.phone,i.language,jsonb_build_object('name',i.recipient_name,'message',coalesce(nullif(i.custom_message,''),CASE WHEN i.language='he' THEN $5 ELSE $4 END),'customMessage',i.custom_message,'template',CASE WHEN i.language='he' THEN $7 ELSE $6 END,'templateLanguage',i.language,'baseURL',$8::text,'body',CASE WHEN i.language='he' THEN $10 ELSE $9 END,'link','{{invitation_link}}','tokenHash',encode(i.token_hash,'hex')),
 CASE WHEN i.automatic_sending AND i.token_encrypted IS NOT NULL AND CASE $2 WHEN 'reminder' THEN r.invitation_id IS NULL WHEN 'final' THEN r.status='attending' ELSE NOT EXISTS (SELECT 1 FROM batch_recipients br JOIN message_batches mb ON mb.id=br.batch_id WHERE br.invitation_id=i.id AND mb.round='initial' AND mb.state='confirmed' AND br.message_parameters->>'tokenHash'=encode(i.token_hash,'hex') AND br.state IN ('pending','sending','accepted','delivered','read','unknown')) END THEN 'pending' ELSE 'skipped' END,
 CASE WHEN NOT i.automatic_sending THEN 'automation excluded' WHEN i.token_encrypted IS NULL THEN 'invitation link unavailable' WHEN $2='reminder' AND r.invitation_id IS NOT NULL THEN 'already answered' WHEN $2='final' AND r.status IS DISTINCT FROM 'attending' THEN 'not attending' WHEN $2='initial' AND EXISTS (SELECT 1 FROM batch_recipients br JOIN message_batches mb ON mb.id=br.batch_id WHERE br.invitation_id=i.id AND mb.round='initial' AND mb.state='confirmed' AND br.message_parameters->>'tokenHash'=encode(i.token_hash,'hex') AND br.state IN ('pending','sending','accepted','delivered','read','unknown')) THEN 'initial invitation already queued or sent' ELSE NULL END
 FROM invitations i LEFT JOIN rsvps r ON r.invitation_id=i.id WHERE i.id=ANY($3)`, id, in.Round, in.InvitationIDs, a.DefaultEN, a.DefaultHE, a.TemplateEN, a.TemplateHE, a.BaseURL, bodies["en"], bodies["he"])
	if err != nil {
		return 0, err
	}
	if tag.RowsAffected() != int64(len(in.InvitationIDs)) {
		return 0, echo.NewHTTPError(422, "unknown invitation")
	}
	if err = tx.Commit(ctx); err != nil {
		return 0, err
	}
	return id, nil
}
func (a API) readBatch(ctx context.Context, id int64) (batch, error) {
	b := batch{Recipients: []recipient{}}
	err := a.Pool.QueryRow(ctx, `SELECT id,round,state,created_by,confirmed_at FROM message_batches WHERE id=$1`, id).Scan(&b.ID, &b.Round, &b.State, &b.CreatedBy, &b.ConfirmedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return b, echo.NewHTTPError(404, "batch unavailable")
	}
	if err != nil {
		return b, err
	}
	rows, err := a.Pool.Query(ctx, `SELECT br.invitation_id,br.message_parameters->>'name',br.destination,br.language,br.message_parameters->>'message',br.message_parameters->>'link',br.message_parameters->>'template',br.message_parameters->>'body',br.state,br.failure_reason,br.attempt_at,br.provider_message_id FROM batch_recipients br WHERE br.batch_id=$1 ORDER BY br.invitation_id`, id)
	if err != nil {
		return b, err
	}
	defer rows.Close()
	for rows.Next() {
		var r recipient
		if err = rows.Scan(&r.InvitationID, &r.Name, &r.Destination, &r.Language, &r.Message, &r.Link, &r.Template, &r.Body, &r.State, &r.FailureReason, &r.AttemptAt, &r.ProviderMessageID); err != nil {
			return b, err
		}
		r.Rendered = strings.NewReplacer("{{1}}", r.Name, "{{2}}", r.Message, "{{3}}", r.Link).Replace(r.Body)
		r.Eligible = r.State != "skipped"
		b.Recipients = append(b.Recipients, r)
	}
	return b, rows.Err()
}
func (a API) confirmDraft(ctx context.Context, id int64, bodies map[string]string) error {
	tx, err := a.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var state string
	err = tx.QueryRow(ctx, `SELECT state FROM message_batches WHERE id=$1 FOR UPDATE`, id).Scan(&state)
	if errors.Is(err, pgx.ErrNoRows) {
		return echo.NewHTTPError(404, "batch unavailable")
	}
	if err != nil {
		return err
	}
	if state == "confirmed" {
		return tx.Commit(ctx)
	}
	// Lock invitations in a deterministic order so concurrent confirmations cannot queue duplicates.
	rows, err := tx.Query(ctx, `SELECT i.id FROM invitations i JOIN batch_recipients br ON br.invitation_id=i.id WHERE br.batch_id=$1 ORDER BY i.id FOR UPDATE OF i`, id)
	if err != nil {
		return err
	}
	for rows.Next() {
		var ignored int64
		if err = rows.Scan(&ignored); err != nil {
			rows.Close()
			return err
		}
	}
	err = rows.Err()
	rows.Close()
	if err != nil {
		return err
	}
	var duplicate bool
	err = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM message_batches current_batch JOIN batch_recipients current_recipient ON current_recipient.batch_id=current_batch.id JOIN batch_recipients other ON other.invitation_id=current_recipient.invitation_id JOIN message_batches other_batch ON other_batch.id=other.batch_id WHERE current_batch.id=$1 AND current_batch.round='initial' AND current_recipient.state='pending' AND other_batch.id<>current_batch.id AND other_batch.round='initial' AND other_batch.state='confirmed' AND other.message_parameters->>'tokenHash'=current_recipient.message_parameters->>'tokenHash' AND other.state IN ('pending','sending','accepted','delivered','read','unknown'))`, id).Scan(&duplicate)
	if err != nil {
		return err
	}
	if duplicate {
		return echo.NewHTTPError(409, "initial invitation already queued or sent; review again")
	}
	var changed bool
	err = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM batch_recipients br JOIN invitations i ON i.id=br.invitation_id WHERE br.batch_id=$1 AND (br.destination<>i.phone OR br.language<>i.language OR br.message_parameters->>'name'<>i.recipient_name OR br.message_parameters->>'customMessage'<>i.custom_message OR br.message_parameters->>'message'<>coalesce(nullif(i.custom_message,''),CASE WHEN i.language='he' THEN $3 ELSE $2 END) OR br.message_parameters->>'tokenHash'<>encode(i.token_hash,'hex') OR br.message_parameters->>'template' IS DISTINCT FROM CASE WHEN i.language='he' THEN $5 ELSE $4 END OR br.message_parameters->>'templateLanguage' IS DISTINCT FROM i.language OR br.message_parameters->>'baseURL' IS DISTINCT FROM $6 OR br.message_parameters->>'body' IS DISTINCT FROM CASE WHEN i.language='he' THEN $8 ELSE $7 END))`, id, a.DefaultEN, a.DefaultHE, a.TemplateEN, a.TemplateHE, a.BaseURL, bodies["en"], bodies["he"]).Scan(&changed)
	if err != nil {
		return err
	}
	if changed {
		return echo.NewHTTPError(409, "batch content changed; review again")
	}
	_, err = tx.Exec(ctx, `UPDATE message_batches SET state='confirmed',confirmed_at=now() WHERE id=$1`, id)
	if err != nil {
		return err
	}
	return tx.Commit(ctx)
}
