package messaging

import (
	"bytes"
	"context"
	"crypto/aes"
	"crypto/cipher"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Worker struct {
	Pool                                                        *pgxpool.Pool
	Key                                                         []byte
	BaseURL, AccessToken, PhoneNumberID, TemplateEN, TemplateHE string
	DefaultEN, DefaultHE                                        string
	GraphVersion                                                string
	AccountID                                                   string
	Client                                                      *http.Client
}
type job struct {
	batch, invitation                    int64
	destination, language, name, message string
	encrypted                            []byte
}

// Run marks interrupted attempts ambiguous before processing any new work.
func (w Worker) Run(ctx context.Context) error {
	if _, err := w.Pool.Exec(ctx, `UPDATE batch_recipients SET state='unknown',failure_reason='interrupted during dispatch' WHERE state='sending'`); err != nil {
		return err
	}
	timer := time.NewTicker(time.Second * 2)
	defer timer.Stop()
	for {
		// This worker dispatches synchronously: any remaining sending row is an
		// interrupted attempt, never a reason to dispatch it again.
		if _, err := w.Pool.Exec(ctx, `UPDATE batch_recipients SET state='unknown',failure_reason='interrupted during dispatch' WHERE state='sending'`); err != nil {
			log.Print("messaging recovery database error; retrying")
			select {
			case <-ctx.Done():
				return nil
			case <-timer.C:
				continue
			}
		}
		var pending bool
		err := w.Pool.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM batch_recipients br JOIN message_batches mb ON mb.id=br.batch_id WHERE mb.state='confirmed' AND br.state='pending')`).Scan(&pending)
		if err != nil {
			log.Print("messaging pending check failed")
			select {
			case <-ctx.Done():
				return nil
			case <-timer.C:
				continue
			}
		}
		if !pending {
			select {
			case <-ctx.Done():
				return nil
			case <-timer.C:
				continue
			}
		}
		bodies, err := w.TemplateBodies(ctx, w.AccountID)
		if err != nil {
			log.Print("messaging template metadata unavailable; retrying")
			select {
			case <-ctx.Done():
				return nil
			case <-timer.C:
				continue
			}
		}
		if err := w.process(ctx, bodies); err != nil && ctx.Err() == nil {
			log.Print("messaging worker database error; retrying")
		}
		select {
		case <-ctx.Done():
			return nil
		case <-timer.C:
		}
	}
}
func (w Worker) process(ctx context.Context, bodies map[string]string) error {
	tx, err := w.Pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	var j job
	var round, phone, language, name, message, status, snapshotHash, currentHash, customSnapshot, templateSnapshot, templateLanguage, baseURLSnapshot, bodySnapshot string
	var automatic bool
	err = tx.QueryRow(ctx, `SELECT br.batch_id,br.invitation_id,br.destination,br.language,br.message_parameters->>'name',br.message_parameters->>'message',i.token_encrypted,mb.round,i.phone,i.language,i.recipient_name,i.custom_message,i.automatic_sending,coalesce(r.status,'unanswered'),br.message_parameters->>'tokenHash',encode(i.token_hash,'hex'),coalesce(br.message_parameters->>'customMessage',''),coalesce(br.message_parameters->>'template',''),coalesce(br.message_parameters->>'templateLanguage',''),coalesce(br.message_parameters->>'baseURL',''),coalesce(br.message_parameters->>'body','') FROM batch_recipients br JOIN message_batches mb ON mb.id=br.batch_id JOIN invitations i ON i.id=br.invitation_id LEFT JOIN rsvps r ON r.invitation_id=i.id WHERE mb.state='confirmed' AND br.state='pending' ORDER BY br.batch_id,br.invitation_id FOR UPDATE OF br SKIP LOCKED LIMIT 1`).Scan(&j.batch, &j.invitation, &j.destination, &j.language, &j.name, &j.message, &j.encrypted, &round, &phone, &language, &name, &message, &automatic, &status, &snapshotHash, &currentHash, &customSnapshot, &templateSnapshot, &templateLanguage, &baseURLSnapshot, &bodySnapshot)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	// RSVP and invitation writers use the invitation lock; re-read after acquiring it
	// so a response committed while this worker waited cannot receive a reminder.
	if _, err = tx.Exec(ctx, `SELECT id FROM invitations WHERE id=$1 FOR UPDATE`, j.invitation); err != nil {
		return err
	}
	err = tx.QueryRow(ctx, `SELECT i.phone,i.language,i.recipient_name,i.custom_message,i.automatic_sending,coalesce(r.status,'unanswered'),i.token_encrypted,encode(i.token_hash,'hex') FROM invitations i LEFT JOIN rsvps r ON r.invitation_id=i.id WHERE i.id=$1`, j.invitation).Scan(&phone, &language, &name, &message, &automatic, &status, &j.encrypted, &currentHash)
	if err != nil {
		return err
	}
	// Serialize all initial attempts for the same invitation before checking history.
	if round == "initial" {
		var already bool
		err = tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM batch_recipients br JOIN message_batches mb ON mb.id=br.batch_id WHERE br.invitation_id=$1 AND mb.round='initial' AND mb.state='confirmed' AND br.batch_id<>$2 AND br.message_parameters->>'tokenHash'=$3 AND br.state IN ('sending','accepted','delivered','read','unknown'))`, j.invitation, j.batch, currentHash).Scan(&already)
		if err != nil {
			return err
		}
		if already {
			automatic = false
		}
	}
	effectiveMessage := message
	if effectiveMessage == "" {
		if language == "he" {
			effectiveMessage = w.DefaultHE
		} else {
			effectiveMessage = w.DefaultEN
		}
	}
	template := w.TemplateEN
	if language == "he" {
		template = w.TemplateHE
	}
	state := "sending"
	reason := ""
	if !automatic || (round == "reminder" && status != "unanswered") || (round == "final" && status != "attending") {
		state = "skipped"
		reason = "no longer eligible"
	} else if phone != j.destination || language != j.language || name != j.name || message != customSnapshot || effectiveMessage != j.message || templateSnapshot != template || templateLanguage != language || baseURLSnapshot != w.BaseURL || bodySnapshot != bodies[language] || len(j.encrypted) == 0 || snapshotHash != currentHash {
		state = "review"
		reason = "invitation changed"
	}
	_, err = tx.Exec(ctx, `UPDATE batch_recipients SET state=$3,attempt_at=CASE WHEN $3='sending' THEN now() ELSE attempt_at END,failure_reason=NULLIF($4,'') WHERE batch_id=$1 AND invitation_id=$2`, j.batch, j.invitation, state, reason)
	if err != nil {
		return err
	}
	if err = tx.Commit(ctx); err != nil {
		return err
	}
	if state != "sending" {
		return nil
	}
	id, definite, err := w.send(ctx, j)
	state = "accepted"
	reason = ""
	if err != nil {
		state = "unknown"
		reason = "dispatch outcome uncertain"
		if definite {
			state = "failed"
			reason = "provider rejected message"
		}
	}
	_, err = w.Pool.Exec(ctx, `UPDATE batch_recipients SET state=$3,provider_message_id=NULLIF($4,''),failure_reason=NULLIF($5,'') WHERE batch_id=$1 AND invitation_id=$2 AND state='sending'`, j.batch, j.invitation, state, id, reason)
	if err != nil {
		return err
	}
	if id != "" {
		return applyEvents(ctx, w.Pool, id)
	}
	return nil
}

// Validate rejects incomplete configuration before enabling dispatch.
func (w Worker) Validate() error {
	u, err := url.Parse(w.BaseURL)
	if err != nil || u.Scheme != "https" || u.Host == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" {
		return errors.New("invalid public invitation URL")
	}
	if !regexp.MustCompile(`^v[0-9]+\.[0-9]+$`).MatchString(w.GraphVersion) {
		return errors.New("invalid WhatsApp Graph API version")
	}
	if len(w.Key) != 32 || w.AccessToken == "" || w.PhoneNumberID == "" || w.TemplateEN == "" || w.TemplateHE == "" || w.DefaultEN == "" || w.DefaultHE == "" {
		return errors.New("incomplete WhatsApp configuration")
	}
	return nil
}
func (w Worker) send(ctx context.Context, j job) (string, bool, error) {
	block, err := aes.NewCipher(w.Key)
	if err != nil {
		return "", true, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", true, err
	}
	if len(j.encrypted) < gcm.NonceSize() {
		return "", true, errors.New("invalid encrypted token")
	}
	raw, err := gcm.Open(nil, j.encrypted[:gcm.NonceSize()], j.encrypted[gcm.NonceSize():], nil)
	if err != nil {
		return "", true, err
	}
	link := strings.TrimRight(w.BaseURL, "/") + "/i/" + base64.RawURLEncoding.EncodeToString(raw)
	template := w.TemplateEN
	if j.language == "he" {
		template = w.TemplateHE
	}
	payload := map[string]any{"messaging_product": "whatsapp", "to": j.destination, "type": "template", "template": map[string]any{"name": template, "language": map[string]string{"code": j.language}, "components": []any{map[string]any{"type": "body", "parameters": []any{map[string]string{"type": "text", "text": j.name}, map[string]string{"type": "text", "text": j.message}, map[string]string{"type": "text", "text": link}}}}}}
	body, _ := json.Marshal(payload)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://graph.facebook.com/"+w.GraphVersion+"/"+w.PhoneNumberID+"/messages", bytes.NewReader(body))
	if err != nil {
		return "", true, err
	}
	req.Header.Set("Authorization", "Bearer "+w.AccessToken)
	req.Header.Set("Content-Type", "application/json")
	client := w.Client
	if client == nil {
		client = &http.Client{Timeout: 15 * time.Second}
	}
	resp, err := client.Do(req)
	if err != nil {
		return "", false, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", resp.StatusCode >= 400 && resp.StatusCode < 500, fmt.Errorf("provider HTTP %d", resp.StatusCode)
	}
	var result struct {
		Messages []struct {
			ID string `json:"id"`
		} `json:"messages"`
	}
	if json.NewDecoder(resp.Body).Decode(&result) != nil || len(result.Messages) == 0 || result.Messages[0].ID == "" {
		return "", false, errors.New("missing provider id")
	}
	return result.Messages[0].ID, false, nil
}
