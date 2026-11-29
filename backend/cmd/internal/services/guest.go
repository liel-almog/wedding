package services

import (
	"slices"
	"strings"
	"time"

	"github.com/liel-almog/wedding/cmd/internal/models"
)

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
		return validateResponse(*req.Answer, inv.PlusOneAllowed)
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

func validateResponse(answer models.Answer, plusOneAllowed bool) (models.Answer, error) {
	// PostgreSQL text columns cannot store a NUL character.
	for _, field := range []string{answer.Note, answer.DietaryNeeds, answer.CompanionName, answer.CompanionDietaryNeeds} {
		if strings.ContainsRune(field, 0) {
			return models.Answer{}, models.ErrInvalid
		}
	}
	switch answer.Status {
	case "declined":
		return models.Answer{Status: "declined", Note: answer.Note}, nil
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
