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

	FirstName      optional.Optional[*string]                  `json:"firstName" validate:"notnull,min=1,max=100,excludesrune=\x00"`
	LastName       optional.Optional[*string]                  `json:"lastName" validate:"omitempty,min=1,max=100,excludesrune=\x00"`
	PhoneNumber    optional.Optional[*string]                  `json:"phoneNumber" validate:"notnull,phone"`
	Affiliation    optional.Optional[*models.GuestAffiliation] `json:"affiliation" validate:"notnull,validateFn=Valid"`
	Language       optional.Optional[*models.GuestLanguage]    `json:"language" validate:"notnull,validateFn=Valid"`
	RSVP           optional.Optional[*models.GuestRSVP]        `json:"rsvp" validate:"notnull,validateFn=Valid"`
	PlusOneAllowed optional.Optional[*bool]                    `json:"plusOneAllowed" validate:"notnull"`
	Notes          optional.Optional[*string]                  `json:"notes" validate:"omitempty,min=1,max=1000,excludesrune=\x00"`
	Allergies      optional.Optional[*string]                  `json:"allergies" validate:"omitempty,min=1,max=1000,excludesrune=\x00"`
	CustomMessage  optional.Optional[*string]                  `json:"customMessage" validate:"omitempty,min=1,max=1000,excludesrune=\x00"`
}

func (r *UpdateGuestRequest) Normalize() error {
	r.FirstName.Value = trimSpace(r.FirstName.Value)
	r.LastName.Value = trimSpace(r.LastName.Value)
	r.PhoneNumber.Value = trimSpace(r.PhoneNumber.Value)
	r.Affiliation.Value = trimSpace(r.Affiliation.Value)
	r.Language.Value = trimSpace(r.Language.Value)
	r.RSVP.Value = trimSpace(r.RSVP.Value)
	r.Notes.Value = trimSpace(r.Notes.Value)
	r.Allergies.Value = trimSpace(r.Allergies.Value)
	r.CustomMessage.Value = trimSpace(r.CustomMessage.Value)

	if phone := r.PhoneNumber.Value; phone != nil {
		*phone = normalizePhoneNumber(*phone)
	}

	return nil
}

func (r *UpdateGuestRequest) ToGuestUpdate(editor string) models.GuestUpdate {
	return models.GuestUpdate{
		ID:             r.ID,
		Revision:       r.Revision,
		Editor:         editor,
		FirstName:      r.FirstName,
		LastName:       r.LastName,
		PhoneNumber:    r.PhoneNumber,
		Affiliation:    r.Affiliation,
		Language:       r.Language,
		RSVP:           r.RSVP,
		PlusOneAllowed: r.PlusOneAllowed,
		Notes:          r.Notes,
		Allergies:      r.Allergies,
		CustomMessage:  r.CustomMessage,
	}
}
