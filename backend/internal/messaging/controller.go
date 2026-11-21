package messaging

import (
	"encoding/json"
	"github.com/labstack/echo/v5"
	"io"
	"net/http"
	"strconv"
)

func (a API) preview(c *echo.Context) error {
	var in draftInput
	d := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 65536))
	d.DisallowUnknownFields()
	if d.Decode(&in) != nil || d.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid batch")
	}
	if a.DefaultEN == "" || a.DefaultHE == "" || a.TemplateEN == "" || a.TemplateHE == "" || a.BaseURL == "" {
		return echo.NewHTTPError(503, "default messages are not configured")
	}
	if !validInput(in) {
		return echo.NewHTTPError(422, "invalid batch")
	}
	bodies, err := a.Metadata.TemplateBodies(c.Request().Context(), a.AccountID)
	if err != nil {
		return echo.NewHTTPError(503, "template metadata unavailable")
	}
	id, err := a.createDraft(c.Request().Context(), in, c.Get("adminID").(string), bodies)
	if err != nil {
		return err
	}
	b, err := a.readBatch(c.Request().Context(), id)
	if err != nil {
		return err
	}
	return c.JSON(201, b)
}
func batchID(c *echo.Context) (int64, error) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil || id <= 0 {
		return 0, echo.NewHTTPError(404, "batch unavailable")
	}
	return id, nil
}
func (a API) inspect(c *echo.Context) error {
	id, err := batchID(c)
	if err != nil {
		return err
	}
	b, err := a.readBatch(c.Request().Context(), id)
	if err != nil {
		return err
	}
	return c.JSON(200, b)
}
func (a API) confirm(c *echo.Context) error {
	id, err := batchID(c)
	if err != nil {
		return err
	}
	existing, err := a.readBatch(c.Request().Context(), id)
	if err != nil {
		return err
	}
	if existing.State == "confirmed" {
		return c.JSON(200, existing)
	}
	bodies, err := a.Metadata.TemplateBodies(c.Request().Context(), a.AccountID)
	if err != nil {
		return echo.NewHTTPError(503, "template metadata unavailable")
	}
	if err = a.confirmDraft(c.Request().Context(), id, bodies); err != nil {
		return err
	}
	b, err := a.readBatch(c.Request().Context(), id)
	if err != nil {
		return err
	}
	return c.JSON(200, b)
}

// retry only permits definite failures; unknown dispatches must first be reconciled.
func (a API) retry(c *echo.Context) error {
	id, err := batchID(c)
	if err != nil {
		return err
	}
	invitationID, err := strconv.ParseInt(c.Param("invitationId"), 10, 64)
	if err != nil || invitationID <= 0 {
		return echo.NewHTTPError(404, "recipient unavailable")
	}
	tag, err := a.Pool.Exec(c.Request().Context(), `UPDATE batch_recipients br SET state='pending',attempt_at=NULL,provider_message_id=NULL,failure_reason=NULL FROM message_batches mb WHERE br.batch_id=$1 AND br.invitation_id=$2 AND mb.id=br.batch_id AND mb.state='confirmed' AND br.state='failed'`, id, invitationID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return echo.NewHTTPError(409, "recipient cannot be retried")
	}
	return c.NoContent(204)
}
func (a API) reconcile(c *echo.Context) error {
	id, err := batchID(c)
	if err != nil {
		return err
	}
	invitationID, err := strconv.ParseInt(c.Param("invitationId"), 10, 64)
	if err != nil || invitationID <= 0 {
		return echo.NewHTTPError(404, "recipient unavailable")
	}
	var in struct {
		Outcome           string `json:"outcome"`
		ProviderMessageID string `json:"providerMessageId"`
	}
	d := json.NewDecoder(http.MaxBytesReader(c.Response(), c.Request().Body, 4096))
	d.DisallowUnknownFields()
	if d.Decode(&in) != nil || d.Decode(new(any)) != io.EOF {
		return echo.NewHTTPError(400, "invalid reconciliation")
	}
	if in.Outcome != "accepted" && in.Outcome != "failed" {
		return echo.NewHTTPError(422, "invalid reconciliation")
	}
	if in.Outcome == "failed" && in.ProviderMessageID != "" {
		return echo.NewHTTPError(422, "provider message ID is only valid for accepted outcomes")
	}
	if in.Outcome == "accepted" && in.ProviderMessageID == "" {
		return echo.NewHTTPError(422, "provider message ID required")
	}
	tag, err := a.Pool.Exec(c.Request().Context(), `UPDATE batch_recipients SET state=$3,provider_message_id=NULLIF($4,''),failure_reason=CASE WHEN $3='failed' THEN 'reconciled as failed' ELSE NULL END WHERE batch_id=$1 AND invitation_id=$2 AND state='unknown'`, id, invitationID, in.Outcome, in.ProviderMessageID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return echo.NewHTTPError(409, "recipient does not require reconciliation")
	}
	if in.Outcome == "accepted" {
		if err := applyEvents(c.Request().Context(), a.Pool, in.ProviderMessageID); err != nil {
			return err
		}
	}
	return c.NoContent(204)
}
