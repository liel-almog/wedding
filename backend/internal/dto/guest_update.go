package dto

import (
	"strings"

	"github.com/liel-almog/wedding/internal/models"
	"github.com/nyaruka/phonenumbers/v2"
)

// UpdateGuestRequest changes only the fields that are sent. LastName, Notes,
// Allergies and CustomMessage are cleared by null or a blank string, and the
// other strings cannot be cleared. A boolean, list or object must be a plain
// pointer, so that null leaves it unchanged.
type UpdateGuestRequest struct {
	ID int64 `param:"id" json:"-" validate:"gt=0"`
	// Revision is the one the client's copy of the guest had.
	Revision int64 `json:"revision" validate:"required,gt=0"`

	FirstName      Optional[string]                  `json:"firstName" validate:"omitnil,min=1,max=100,excludesrune=\x00"`
	LastName       Optional[string]                  `json:"lastName" validate:"omitnil,max=100,excludesrune=\x00"`
	PhoneNumber    Optional[string]                  `json:"phoneNumber" validate:"omitnil,phone"`
	Affiliation    Optional[models.GuestAffiliation] `json:"affiliation" validate:"omitnil,validateFn=Valid"`
	Language       Optional[models.GuestLanguage]    `json:"language" validate:"omitnil,validateFn=Valid"`
	RSVP           Optional[models.GuestRSVP]        `json:"rsvp" validate:"omitnil,validateFn=Valid"`
	PlusOneAllowed *bool                             `json:"plusOneAllowed"`
	Notes          Optional[string]                  `json:"notes" validate:"omitnil,max=1000,excludesrune=\x00"`
	Allergies      Optional[string]                  `json:"allergies" validate:"omitnil,max=1000,excludesrune=\x00"`
	CustomMessage  Optional[string]                  `json:"customMessage" validate:"omitnil,max=1000,excludesrune=\x00"`
}

func (input *UpdateGuestRequest) Normalize() error {
	for _, value := range []*string{
		input.FirstName.Value, input.LastName.Value, input.PhoneNumber.Value,
		input.Notes.Value, input.Allergies.Value, input.CustomMessage.Value,
	} {
		// Trim in place: trimSpace returns nil for a blank string, which here
		// would mean unchanged instead of clear.
		if value != nil {
			*value = strings.TrimSpace(*value)
		}
	}

	// Leave unparseable input for the phone validator to report.
	if value := input.PhoneNumber.Value; value != nil {
		if phone, err := phonenumbers.Parse(*value, ""); err == nil {
			*value = phonenumbers.Format(phone, phonenumbers.E164)
		}
	}

	return nil
}

func (input *UpdateGuestRequest) ToGuestUpdate(editor string) models.GuestUpdate {
	return models.GuestUpdate{
		ID:             input.ID,
		Revision:       input.Revision,
		Editor:         editor,
		FirstName:      input.FirstName.Value,
		LastName:       input.LastName.Value,
		PhoneNumber:    input.PhoneNumber.Value,
		Affiliation:    input.Affiliation.Value,
		Language:       input.Language.Value,
		RSVP:           input.RSVP.Value,
		PlusOneAllowed: input.PlusOneAllowed,
		Notes:          input.Notes.Value,
		Allergies:      input.Allergies.Value,
		CustomMessage:  input.CustomMessage.Value,
	}
}
