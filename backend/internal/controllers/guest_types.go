package controllers

import (
	"strings"

	"github.com/liel-almog/wedding/internal/models"
)

// createGuestRequest contains the JSON fields accepted when creating a guest.
type createGuestRequest struct {
	FirstName   string           `json:"firstName"`
	LastName    string           `json:"lastName"`
	PhoneNumber string           `json:"phoneNumber"`
	RSVP        models.GuestRSVP `json:"rsvp"`
	Notes       string           `json:"notes"`
	Allergies   string           `json:"allergies"`
}

func (input *createGuestRequest) normalizedDetails() models.GuestDetails {
	details := models.GuestDetails(*input)
	details.FirstName = strings.TrimSpace(details.FirstName)
	details.LastName = strings.TrimSpace(details.LastName)
	details.PhoneNumber = strings.TrimSpace(details.PhoneNumber)
	details.Notes = strings.TrimSpace(details.Notes)
	details.Allergies = strings.TrimSpace(details.Allergies)
	return details
}

// guestResponse represents a saved guest in the API.
type guestResponse struct {
	ID          int64  `json:"id"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	PhoneNumber string `json:"phoneNumber"`
	RSVP        string `json:"rsvp"`
	Notes       string `json:"notes"`
	Allergies   string `json:"allergies"`
}

// toGuestResponse converts a saved guest to its API representation.
func toGuestResponse(guest models.Guest) guestResponse {
	return guestResponse{
		ID:          guest.ID,
		FirstName:   guest.FirstName,
		LastName:    guest.LastName,
		PhoneNumber: guest.PhoneNumber,
		RSVP:        string(guest.RSVP),
		Notes:       guest.Notes,
		Allergies:   guest.Allergies,
	}
}
