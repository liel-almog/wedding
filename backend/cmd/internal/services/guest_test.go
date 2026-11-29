package services

import (
	"errors"
	"testing"
	"time"

	"github.com/liel-almog/wedding/cmd/internal/models"
)

func TestNextAnswer(t *testing.T) {
	cutoff := time.Date(2030, 1, 1, 12, 0, 0, 0, time.UTC)
	pair := models.Answer{Status: "attending", DietaryNeeds: "main", CompanionName: "Alex", CompanionDietaryNeeds: "companion", Note: "test"}
	solo := models.Answer{Status: "attending", DietaryNeeds: "main", Note: "test"}
	for _, tc := range []struct {
		name, action string
		allowed      bool
		old, answer  *models.Answer
		offset       time.Duration
		want         models.Answer
		err          error
	}{
		{"eligible companion", "respond", true, nil, &pair, -1, pair, nil},
		{"ineligible companion", "respond", false, nil, &pair, -1, models.Answer{}, models.ErrInvalid},
		{"missing companion name", "respond", true, nil, &models.Answer{Status: "attending", CompanionDietaryNeeds: "test"}, -1, models.Answer{}, models.ErrInvalid},
		{"unrepresentable note", "respond", true, nil, &models.Answer{Status: "attending", Note: "test\x00note"}, -1, models.Answer{}, models.ErrInvalid},
		{"decline clears details", "respond", true, &pair, &models.Answer{Status: "declined", CompanionName: "Alex", DietaryNeeds: "main"}, -1, models.Answer{Status: "declined"}, nil},
		{"cutoff blocks response", "respond", true, nil, &pair, 0, models.Answer{}, models.ErrClosed},
		{"cancel companion exactly at cutoff", "cancelCompanion", true, &pair, nil, 0, solo, nil},
		{"before cutoff use respond", "cancel", true, &pair, nil, -1, models.Answer{}, models.ErrInvalid},
		{"cancel all exactly at cutoff", "cancel", true, &pair, nil, 0, models.Answer{Status: "cancelled", Note: "test"}, nil},
		{"no companion to cancel", "cancelCompanion", true, &solo, nil, 1, models.Answer{}, models.ErrInvalid},
		{"unanswered cancellation", "cancel", true, nil, nil, 1, models.Answer{}, models.ErrInvalid},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := NextAnswer(models.Invitation{Revision: 1, PlusOneAllowed: tc.allowed, Cutoff: cutoff, Answer: tc.old}, models.RSVPRequest{Revision: 1, Action: tc.action, Answer: tc.answer}, cutoff.Add(tc.offset))
			if !errors.Is(err, tc.err) || got != tc.want {
				t.Fatalf("got %+v, %v", got, err)
			}
		})
	}
}
