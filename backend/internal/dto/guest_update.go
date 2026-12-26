package dto

import (
	"github.com/liel-almog/wedding/internal/models"
	"github.com/liel-almog/wedding/internal/modules/optional"
)

// UpdateGuestRequest changes only the fields that are sent. Text is trimmed and
// cannot be blank. See optional.Optional for how the tags treat null.
type UpdateGuestRequest struct {
	ID int64 `param:"id" json:"-" validate:"gt=0"`
	// Revision is the one the client's copy of the guest had.
	Revision int64 `json:"revision" validate:"required,gt=0"`

	FirstName      optional.Optional[string]                  `json:"firstName" validate:"omitnil,required,min=1,max=100,excludesrune=\x00"`
	LastName       optional.Optional[string]                  `json:"lastName" validate:"omitempty,min=1,max=100,excludesrune=\x00"`
	PhoneNumber    optional.Optional[string]                  `json:"phoneNumber" validate:"omitnil,required,phone"`
	Affiliation    optional.Optional[models.GuestAffiliation] `json:"affiliation" validate:"omitnil,required,validateFn=Valid"`
	Language       optional.Optional[models.GuestLanguage]    `json:"language" validate:"omitnil,required,validateFn=Valid"`
	RSVP           optional.Optional[models.GuestRSVP]        `json:"rsvp" validate:"omitnil,required,validateFn=Valid"`
	PlusOneAllowed optional.Optional[bool]                    `json:"plusOneAllowed" validate:"omitnil,required"`
	Notes          optional.Optional[string]                  `json:"notes" validate:"omitempty,min=1,max=1000,excludesrune=\x00"`
	Allergies      optional.Optional[string]                  `json:"allergies" validate:"omitempty,min=1,max=1000,excludesrune=\x00"`
	CustomMessage  optional.Optional[string]                  `json:"customMessage" validate:"omitnil,required,min=1,max=1000,excludesrune=\x00"`
}

func (input *UpdateGuestRequest) Normalize() error {
	input.FirstName.Value = trimSpace(input.FirstName.Value)
	input.LastName.Value = trimSpace(input.LastName.Value)
	input.PhoneNumber.Value = trimSpace(input.PhoneNumber.Value)
	input.Affiliation.Value = trimSpace(input.Affiliation.Value)
	input.Language.Value = trimSpace(input.Language.Value)
	input.RSVP.Value = trimSpace(input.RSVP.Value)
	input.Notes.Value = trimSpace(input.Notes.Value)
	input.Allergies.Value = trimSpace(input.Allergies.Value)
	input.CustomMessage.Value = trimSpace(input.CustomMessage.Value)

	// Leave unparseable input for the phone validator to report.
	if phone, err := normalizePhoneNumber(input.PhoneNumber.Value); err == nil {
		input.PhoneNumber.Value = phone
	}

	return nil
}

func (input *UpdateGuestRequest) ToGuestUpdate(editor string) models.GuestUpdate {
	return models.GuestUpdate{
		ID:             input.ID,
		Revision:       input.Revision,
		Editor:         editor,
		FirstName:      input.FirstName,
		LastName:       input.LastName,
		PhoneNumber:    input.PhoneNumber,
		Affiliation:    input.Affiliation,
		Language:       input.Language,
		RSVP:           input.RSVP,
		PlusOneAllowed: input.PlusOneAllowed,
		Notes:          input.Notes,
		Allergies:      input.Allergies,
		CustomMessage:  input.CustomMessage,
	}
}
