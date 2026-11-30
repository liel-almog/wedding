package services

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/liel-almog/wedding/cmd/internal/models"
)

type GuestRepository interface {
	GetByTokenHash(context.Context, []byte) (models.Invitation, error)
	List(context.Context) ([]models.Invitation, error)
	UpdateByTokenHash(context.Context, []byte, string, func(models.Invitation) (models.Answer, error)) (models.Invitation, error)
	UpdateByIDs(context.Context, []int64, string, func(models.Invitation) (models.Answer, error)) ([]models.Invitation, error)
}

type Guest struct {
	Store  GuestRepository
	Cutoff time.Time
}

func InvitationTokenHash(token string) []byte {
	if len(token) != base64.RawURLEncoding.EncodedLen(32) {
		return nil
	}
	raw, err := base64.RawURLEncoding.Strict().DecodeString(token)
	if err != nil || len(raw) != 32 {
		return nil
	}
	hash := sha256.Sum256(raw)
	return hash[:]
}

func (g Guest) Get(ctx context.Context, hash []byte) (models.Invitation, error) {
	inv, err := g.Store.GetByTokenHash(ctx, hash)
	if err == nil {
		inv.Cutoff = g.Cutoff
	}
	return inv, err
}

func (g Guest) Update(ctx context.Context, hash []byte, req models.RSVPRequest) (models.Invitation, error) {
	if req.Revision < 1 {
		return models.Invitation{}, models.ErrInvalid
	}
	inv, err := g.Store.UpdateByTokenHash(ctx, hash, "guest", func(inv models.Invitation) (models.Answer, error) {
		inv.Cutoff = g.Cutoff
		return NextAnswer(inv, req, time.Now())
	})
	if err == nil || errors.Is(err, models.ErrStale) {
		inv.Cutoff = g.Cutoff
	}
	return inv, err
}

func (g Guest) List(ctx context.Context) ([]models.GuestRecord, error) {
	invitations, err := g.Store.List(ctx)
	if err != nil {
		return nil, err
	}
	records := make([]models.GuestRecord, 0, len(invitations))
	for _, invitation := range invitations {
		records = append(records, g.record(invitation))
	}
	return records, nil
}

func (g Guest) BatchUpdate(ctx context.Context, editor string, req models.BatchRSVPRequest) ([]models.GuestRecord, error) {
	if len(req.Updates) == 0 {
		return nil, models.ErrInvalid
	}
	byID := make(map[int64]models.BatchRSVPUpdate, len(req.Updates))
	ids := make([]int64, 0, len(req.Updates))
	for _, update := range req.Updates {
		id := update.InvitationID
		if id < 1 {
			return nil, models.ErrInvalid
		}
		if _, exists := byID[id]; exists || update.Revision < 1 || update.Answer == nil {
			return nil, &models.InvitationError{InvitationID: id, Err: models.ErrInvalid}
		}
		byID[id] = update
		ids = append(ids, id)
	}

	invitations, err := g.Store.UpdateByIDs(ctx, ids, editor, func(inv models.Invitation) (models.Answer, error) {
		update := byID[inv.ID]
		if update.Revision != inv.Revision {
			return models.Answer{}, models.ErrStale
		}
		return validateResponse(*update.Answer, inv.PlusOneAllowed, true)
	})
	if err != nil {
		return nil, err
	}

	saved := make(map[int64]models.GuestRecord, len(invitations))
	for _, invitation := range invitations {
		saved[invitation.ID] = g.record(invitation)
	}
	records := make([]models.GuestRecord, 0, len(ids))
	for _, id := range ids {
		records = append(records, saved[id])
	}
	return records, nil
}

func (g Guest) record(inv models.Invitation) models.GuestRecord {
	inv.Cutoff = g.Cutoff
	return models.GuestRecord{Invitation: inv, InvitationID: inv.ID}
}

// AllowedActions is evaluated against the same server clock and saved attendance
// for both the guest view and the write transaction.
func AllowedActions(inv models.Invitation, now time.Time) []string {
	if now.Before(inv.Cutoff) {
		return []string{"respond"}
	}
	if inv.Answer == nil || inv.Answer.Status != "attending" {
		return []string{}
	}
	if inv.Answer.CompanionName != "" {
		return []string{"cancel", "cancelCompanion"}
	}
	return []string{"cancel"}
}

// NextAnswer validates a complete replacement against the locked invitation.
func NextAnswer(inv models.Invitation, req models.RSVPRequest, now time.Time) (models.Answer, error) {
	if req.Revision != inv.Revision {
		return models.Answer{}, models.ErrStale
	}
	if !slices.Contains(AllowedActions(inv, now), req.Action) {
		if req.Action == "respond" {
			return models.Answer{}, models.ErrClosed
		}
		return models.Answer{}, models.ErrInvalid
	}
	if req.Action == "respond" {
		if req.Answer == nil {
			return models.Answer{}, models.ErrInvalid
		}
		return validateResponse(*req.Answer, inv.PlusOneAllowed, false)
	}

	if req.Answer != nil {
		return models.Answer{}, models.ErrInvalid
	}
	if req.Action == "cancel" {
		return models.Answer{Status: "cancelled", Note: inv.Answer.Note}, nil
	}
	answer := *inv.Answer
	answer.CompanionName = ""
	answer.CompanionDietaryNeeds = ""
	return answer, nil
}

func validateResponse(answer models.Answer, plusOneAllowed, allowCancelled bool) (models.Answer, error) {
	// PostgreSQL text columns cannot store a NUL character.
	for _, field := range []string{answer.Note, answer.DietaryNeeds, answer.CompanionName, answer.CompanionDietaryNeeds} {
		if strings.ContainsRune(field, 0) {
			return models.Answer{}, models.ErrInvalid
		}
	}
	switch answer.Status {
	case "declined", "cancelled":
		if answer.Status == "cancelled" && !allowCancelled {
			return models.Answer{}, models.ErrInvalid
		}
		return models.Answer{Status: answer.Status, Note: answer.Note}, nil
	case "attending":
		withCompanion := answer.CompanionName != "" || answer.CompanionDietaryNeeds != ""
		answer.CompanionName = strings.TrimSpace(answer.CompanionName)
		if withCompanion && (!plusOneAllowed || answer.CompanionName == "") {
			return models.Answer{}, models.ErrInvalid
		}
		return answer, nil
	default:
		return models.Answer{}, models.ErrInvalid
	}
}
