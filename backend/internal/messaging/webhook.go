package messaging

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/labstack/echo/v5"
)

type Webhook struct {
	Pool                   *pgxpool.Pool
	AppSecret, VerifyToken string
}

func (w Webhook) Register(e *echo.Echo) {
	e.GET("/api/webhooks/whatsapp", w.verify)
	e.POST("/api/webhooks/whatsapp", w.receive)
}
func (w Webhook) verify(c *echo.Context) error {
	if w.VerifyToken != "" && c.QueryParam("hub.mode") == "subscribe" && c.QueryParam("hub.verify_token") == w.VerifyToken {
		return c.String(200, c.QueryParam("hub.challenge"))
	}
	return echo.NewHTTPError(403, "verification failed")
}
func (w Webhook) receive(c *echo.Context) error {
	body, err := io.ReadAll(http.MaxBytesReader(c.Response(), c.Request().Body, 1<<20))
	if err != nil {
		return echo.NewHTTPError(400, "invalid payload")
	}
	sig, err := hex.DecodeString(strings.TrimPrefix(c.Request().Header.Get("X-Hub-Signature-256"), "sha256="))
	mac := hmac.New(sha256.New, []byte(w.AppSecret))
	mac.Write(body)
	if w.AppSecret == "" || err != nil || !strings.HasPrefix(c.Request().Header.Get("X-Hub-Signature-256"), "sha256=") || !hmac.Equal(sig, mac.Sum(nil)) {
		return echo.NewHTTPError(401, "invalid signature")
	}
	var event struct {
		Entry []struct {
			Changes []struct {
				Value struct {
					Statuses []struct {
						ID     string `json:"id"`
						Status string `json:"status"`
					} `json:"statuses"`
				} `json:"value"`
			} `json:"changes"`
		} `json:"entry"`
	}
	if json.Unmarshal(body, &event) != nil {
		return echo.NewHTTPError(400, "invalid payload")
	}
	for _, entry := range event.Entry {
		for _, change := range entry.Changes {
			for _, s := range change.Value.Statuses {
				if s.ID == "" {
					continue
				}
				switch s.Status {
				case "delivered", "read", "failed":
				default:
					continue
				}
				_, err = w.Pool.Exec(c.Request().Context(), `INSERT INTO whatsapp_status_events(provider_message_id,status) VALUES($1,$2) ON CONFLICT DO NOTHING`, s.ID, s.Status)
				if err == nil {
					err = applyEvents(c.Request().Context(), w.Pool, s.ID)
				}
				if err != nil {
					return err
				}
			}
		}
	}
	return c.NoContent(http.StatusOK)
}

// Events are durable before matching; replaying all of them makes arrival order irrelevant.
func applyEvents(ctx context.Context, pool *pgxpool.Pool, id string) error {
	_, err := pool.Exec(ctx, `UPDATE batch_recipients SET state=CASE WHEN state='read' OR EXISTS(SELECT 1 FROM whatsapp_status_events WHERE provider_message_id=$1 AND status='read') THEN 'read' WHEN state='delivered' OR EXISTS(SELECT 1 FROM whatsapp_status_events WHERE provider_message_id=$1 AND status='delivered') THEN 'delivered' WHEN EXISTS(SELECT 1 FROM whatsapp_status_events WHERE provider_message_id=$1 AND status='failed') THEN 'failed' ELSE state END, failure_reason=CASE WHEN state IN ('read','delivered') OR EXISTS(SELECT 1 FROM whatsapp_status_events WHERE provider_message_id=$1 AND status IN ('read','delivered')) THEN NULL WHEN EXISTS(SELECT 1 FROM whatsapp_status_events WHERE provider_message_id=$1 AND status='failed') THEN 'provider reported failure' ELSE failure_reason END WHERE provider_message_id=$1 AND state IN ('accepted','failed','delivered','read')`, id)
	return err
}
