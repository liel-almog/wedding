package dto

import (
	"strings"

	"github.com/liel-almog/wedding/internal/models"
)

// CreateGuestRequest contains the JSON fields accepted when creating a guest.
type CreateGuestRequest struct {
	FirstName   string           `json:"firstName" validate:"required,max=100,excludesrune=\x00"`
	LastName    string           `json:"lastName" validate:"required,max=100,excludesrune=\x00"`
	PhoneNumber string           `json:"phoneNumber" validate:"required,guest_phone"`
	RSVP        models.GuestRSVP `json:"rsvp" validate:"required,validateFn=Valid"`
	Notes       string           `json:"notes" validate:"max=1000,excludesrune=\x00"`
	Allergies   string           `json:"allergies" validate:"max=1000,excludesrune=\x00"`
}

// Normalize trims whitespace before validation.
func (input *CreateGuestRequest) Normalize() {
	input.FirstName = strings.TrimSpace(input.FirstName)
	input.LastName = strings.TrimSpace(input.LastName)
	input.PhoneNumber = strings.TrimSpace(input.PhoneNumber)
	input.Notes = strings.TrimSpace(input.Notes)
	input.Allergies = strings.TrimSpace(input.Allergies)
}

// ToGuestDetails maps validated input to the service's guest data.
func (input CreateGuestRequest) ToGuestDetails() models.GuestFields {
	return models.GuestFields{
		FirstName:   input.FirstName,
		LastName:    input.LastName,
		PhoneNumber: input.PhoneNumber,
		RSVP:        input.RSVP,
		Notes:       input.Notes,
		Allergies:   input.Allergies,
	}
}

// GuestResponse represents a saved guest in the API.
type GuestResponse struct {
	ID          int64  `json:"id"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	PhoneNumber string `json:"phoneNumber"`
	RSVP        string `json:"rsvp"`
	Notes       string `json:"notes"`
	Allergies   string `json:"allergies"`
}

// ToGuestResponse converts a saved guest to its API representation.
func ToGuestResponse(guest models.Guest) GuestResponse {
	return GuestResponse{
		ID:          guest.ID,
		FirstName:   guest.FirstName,
		LastName:    guest.LastName,
		PhoneNumber: guest.PhoneNumber,
		RSVP:        string(guest.RSVP),
		Notes:       guest.Notes,
		Allergies:   guest.Allergies,
	}
}
