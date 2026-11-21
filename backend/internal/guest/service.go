package guest

import (
	"github.com/labstack/echo/v5"
	"strings"
	"time"
)

func (inv invitation) apply(input change, now time.Time) (Answer, error) {
	current := inv.Answer
	invalid := echo.NewHTTPError(422, "invalid RSVP change")
	switch input.Action {
	case "cancel", "cancelCompanion":
		if input.Answer != nil || current.Status != "attending" {
			return Answer{}, invalid
		}
		if input.Action == "cancel" {
			return Answer{Status: "cancelled"}, nil
		}
		if current.Companion == "" {
			return Answer{}, invalid
		}
		current.Companion = ""
		current.CompanionDietary = ""
		return current, nil
	case "respond":
		if !now.Before(inv.Cutoff) {
			return Answer{}, echo.NewHTTPError(403, "only cancellations are open")
		}
		if input.Answer == nil {
			return Answer{}, invalid
		}
		next := *input.Answer
		if next.Status == "declined" {
			return Answer{Status: "declined", Note: next.Note}, nil
		}
		next.Companion = strings.TrimSpace(next.Companion)
		if next.Status != "attending" || (next.Companion != "" && !inv.AllowsCompanion) || (next.Companion == "" && next.CompanionDietary != "") {
			return Answer{}, invalid
		}
		return next, nil
	default:
		return Answer{}, invalid
	}
}

// allowedActions describes changes currently available to the invitation holder.
func (inv invitation) allowedActions(now time.Time) []string {
	actions := []string{}
	if now.Before(inv.Cutoff) {
		actions = append(actions, "respond")
	}
	if inv.Answer.Status == "attending" {
		actions = append(actions, "cancel")
		if inv.Answer.Companion != "" {
			actions = append(actions, "cancelCompanion")
		}
	}
	return actions
}
