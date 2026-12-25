package dto

import (
	"strings"

	"github.com/liel-almog/wedding/internal/models"
	"github.com/nyaruka/phonenumbers/v2"
)

// UpdateGuestRequest starts as the saved guest and the body is decoded over it,
// so a field that is not sent keeps its value, and null or a blank string clears
// it. A boolean, list or object must be a pointer that starts nil instead, so
// that null leaves it unchanged.
type UpdateGuestRequest struct {
	// Revision is the one the client's copy of the guest had.
	Revision       int64                   `json:"revision" validate:"required,gt=0"`
	FirstName      string                  `json:"firstName" validate:"required,max=100,excludesrune=\x00"`
	LastName       *string                 `json:"lastName" validate:"omitempty,max=100,excludesrune=\x00"`
	PhoneNumber    string                  `json:"phoneNumber" validate:"required,phone"`
	Affiliation    models.GuestAffiliation `json:"affiliation" validate:"validateFn=Valid"`
	Language       models.GuestLanguage    `json:"language" validate:"validateFn=Valid"`
	RSVP           models.GuestRSVP        `json:"rsvp" validate:"validateFn=Valid"`
	PlusOneAllowed *bool                   `json:"plusOneAllowed"`
	Notes          *string                 `json:"notes" validate:"omitempty,max=1000,excludesrune=\x00"`
	Allergies      *string                 `json:"allergies" validate:"omitempty,max=1000,excludesrune=\x00"`
	CustomMessage  string                  `json:"customMessage" validate:"max=1000,excludesrune=\x00"`
}

// NewUpdateGuestRequest fills the request with the saved guest. Revision is
// left empty because the client has to send it, and PlusOneAllowed because nil
// means unchanged.
func NewUpdateGuestRequest(guest models.Guest) UpdateGuestRequest {
	return UpdateGuestRequest{
		FirstName:     guest.FirstName,
		LastName:      guest.LastName,
		PhoneNumber:   guest.PhoneNumber,
		Affiliation:   guest.Affiliation,
		Language:      guest.Language,
		RSVP:          guest.RSVP,
		Notes:         guest.Notes,
		Allergies:     guest.Allergies,
		CustomMessage: guest.CustomMessage,
	}
}

func (input *UpdateGuestRequest) Normalize() error {
	input.FirstName = strings.TrimSpace(input.FirstName)
	input.PhoneNumber = strings.TrimSpace(input.PhoneNumber)
	input.CustomMessage = strings.TrimSpace(input.CustomMessage)

	// A blank optional field becomes nil, the same as null.
	input.LastName = trimSpace(input.LastName)
	input.Notes = trimSpace(input.Notes)
	input.Allergies = trimSpace(input.Allergies)

	// Leave unparseable input for the phone validator to report.
	if phone, err := phonenumbers.Parse(input.PhoneNumber, ""); err == nil {
		input.PhoneNumber = phonenumbers.Format(phone, phonenumbers.E164)
	}

	return nil
}

// ToGuest returns the guest to save in place of current.
func (input *UpdateGuestRequest) ToGuest(current models.Guest) models.Guest {
	plusOneAllowed := current.PlusOneAllowed
	if input.PlusOneAllowed != nil {
		plusOneAllowed = *input.PlusOneAllowed
	}

	return models.Guest{
		ID:       current.ID,
		Revision: input.Revision,
		GuestFields: models.GuestFields{
			FirstName:      input.FirstName,
			LastName:       input.LastName,
			PhoneNumber:    input.PhoneNumber,
			Affiliation:    input.Affiliation,
			Language:       input.Language,
			RSVP:           input.RSVP,
			PlusOneAllowed: plusOneAllowed,
			Notes:          input.Notes,
			Allergies:      input.Allergies,
			CustomMessage:  input.CustomMessage,
		},
	}
}
