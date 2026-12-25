package dto

import (
	"strings"

	"github.com/google/uuid"
	"github.com/liel-almog/wedding/internal/models"
	"github.com/nyaruka/phonenumbers/v2"
)

type CreateGuestRequest struct {
	Language       models.GuestLanguage    `json:"language" validate:"omitempty,validateFn=Valid"`
	CustomMessage  string                  `json:"customMessage,omitempty" validate:"max=1000,excludesrune=\x00"`
	PlusOneAllowed bool                    `json:"plusOneAllowed,omitempty"`
	FirstName      string                  `json:"firstName" validate:"required,max=100,min=1,excludesrune=\x00"`
	LastName       *string                 `json:"lastName" validate:"omitempty,max=100,excludesrune=\x00"`
	PhoneNumber    string                  `json:"phoneNumber" validate:"required,phone"`
	RSVP           models.GuestRSVP        `json:"rsvp" validate:"omitempty,validateFn=ValidForCreate"`
	Notes          *string                 `json:"notes,omitempty" validate:"omitempty,max=1000,excludesrune=\x00"`
	Allergies      *string                 `json:"allergies,omitempty" validate:"omitempty,max=1000,excludesrune=\x00"`
	Affiliation    models.GuestAffiliation `json:"affiliation" validate:"required,validateFn=Valid"`
}

func (input *CreateGuestRequest) SetDefaults() error {
	if input.Language == "" {
		input.Language = models.GuestLanguageHebrew
	}

	if input.RSVP == "" {
		input.RSVP = models.GuestRSVPAwaiting
	}

	return nil
}

func (input *CreateGuestRequest) Normalize() error {
	input.FirstName = strings.TrimSpace(input.FirstName)
	input.PhoneNumber = strings.TrimSpace(input.PhoneNumber)
	input.CustomMessage = strings.TrimSpace(input.CustomMessage)

	input.LastName = trimSpace(input.LastName)
	input.Notes = trimSpace(input.Notes)
	input.Allergies = trimSpace(input.Allergies)

	// Leave unparseable input for the required and phone validators to report by field.
	if phone, err := phonenumbers.Parse(input.PhoneNumber, ""); err == nil {
		input.PhoneNumber = phonenumbers.Format(phone, phonenumbers.E164)
	}

	return nil
}

func (input *CreateGuestRequest) ToNewGuest(editor string) models.NewGuest {
	return models.NewGuest{
		Editor: editor,
		GuestFields: models.GuestFields{
			Affiliation:    input.Affiliation,
			Language:       input.Language,
			CustomMessage:  input.CustomMessage,
			PlusOneAllowed: input.PlusOneAllowed,
			FirstName:      input.FirstName,
			LastName:       input.LastName,
			PhoneNumber:    input.PhoneNumber,
			RSVP:           input.RSVP,
			Notes:          input.Notes,
			Allergies:      input.Allergies,
		},
	}
}

type RotateInvitationRequest struct {
	ID int64 `param:"id" validate:"gt=0"`
}

type RotateInvitationResponse struct {
	InvitationUUID uuid.UUID `json:"invitationUuid"`
}

type GuestResponse struct {
	Affiliation    models.GuestAffiliation `json:"affiliation"`
	Language       models.GuestLanguage    `json:"language"`
	CustomMessage  string                  `json:"customMessage"`
	PlusOneAllowed bool                    `json:"plusOneAllowed"`
	ID             int64                   `json:"id"`
	FirstName      string                  `json:"firstName"`
	LastName       *string                 `json:"lastName"`
	PhoneNumber    string                  `json:"phoneNumber"`
	RSVP           models.GuestRSVP        `json:"rsvp"`
	Notes          *string                 `json:"notes"`
	Allergies      *string                 `json:"allergies"`
	InvitationUUID uuid.UUID               `json:"invitationUuid"`
	Revision       int64                   `json:"revision"`
}

func ToGuestResponse(guest models.Guest) GuestResponse {
	return GuestResponse{
		InvitationUUID: guest.InvitationUUID,
		Revision:       guest.Revision,
		Affiliation:    guest.Affiliation,
		ID:             guest.ID,
		Language:       guest.Language,
		CustomMessage:  guest.CustomMessage,
		PlusOneAllowed: guest.PlusOneAllowed,
		FirstName:      guest.FirstName,
		LastName:       guest.LastName,
		PhoneNumber:    guest.PhoneNumber,
		RSVP:           guest.RSVP,
		Notes:          guest.Notes,
		Allergies:      guest.Allergies,
	}
}
