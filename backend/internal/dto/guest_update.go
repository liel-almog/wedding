package dto

import (
	"strings"

	"github.com/liel-almog/wedding/internal/models"
	"github.com/nyaruka/phonenumbers/v2"
)

// UpdateGuestRequest changes only the fields that are sent. null sets a Nullable
// field to NULL and is rejected for a NotNull one. Text is trimmed and cannot be
// blank.
type UpdateGuestRequest struct {
	ID int64 `param:"id" json:"-" validate:"gt=0"`
	// Revision is the one the client's copy of the guest had.
	Revision int64 `json:"revision" validate:"required,gt=0"`

	FirstName      NotNull[string]                  `json:"firstName" validate:"omitnil,required,min=1,max=100,excludesrune=\x00"`
	LastName       Nullable[string]                 `json:"lastName" validate:"omitnil,min=1,max=100,excludesrune=\x00"`
	PhoneNumber    NotNull[string]                  `json:"phoneNumber" validate:"omitnil,required,phone"`
	Affiliation    NotNull[models.GuestAffiliation] `json:"affiliation" validate:"omitnil,required,validateFn=Valid"`
	Language       NotNull[models.GuestLanguage]    `json:"language" validate:"omitnil,required,validateFn=Valid"`
	RSVP           NotNull[models.GuestRSVP]        `json:"rsvp" validate:"omitnil,required,validateFn=Valid"`
	PlusOneAllowed NotNull[bool]                    `json:"plusOneAllowed" validate:"omitnil,required"`
	Notes          Nullable[string]                 `json:"notes" validate:"omitnil,min=1,max=1000,excludesrune=\x00"`
	Allergies      Nullable[string]                 `json:"allergies" validate:"omitnil,min=1,max=1000,excludesrune=\x00"`
	CustomMessage  NotNull[string]                  `json:"customMessage" validate:"omitnil,required,min=1,max=1000,excludesrune=\x00"`
}

func (input *UpdateGuestRequest) Normalize() error {
	trimInPlace(input.FirstName.Value)
	trimInPlace(input.LastName.Value)
	trimInPlace(input.PhoneNumber.Value)
	trimInPlace(input.Affiliation.Value)
	trimInPlace(input.Language.Value)
	trimInPlace(input.RSVP.Value)
	trimInPlace(input.Notes.Value)
	trimInPlace(input.Allergies.Value)
	trimInPlace(input.CustomMessage.Value)

	// Leave unparseable input for the phone validator to report.
	if value := input.PhoneNumber.Value; value != nil {
		if phone, err := phonenumbers.Parse(*value, ""); err == nil {
			*value = phonenumbers.Format(phone, phonenumbers.E164)
		}
	}

	return nil
}

// trimInPlace keeps a blank string as "", for min=1 to reject. trimSpace would
// turn it into nil, which here means null.
func trimInPlace[T ~string](value *T) {
	if value != nil {
		*value = T(strings.TrimSpace(string(*value)))
	}
}

func (input *UpdateGuestRequest) ToGuestUpdate(editor string) models.GuestUpdate {
	return models.GuestUpdate{
		ID:             input.ID,
		Revision:       input.Revision,
		Editor:         editor,
		FirstName:      input.FirstName.Value,
		LastName:       models.NullableChange{Set: input.LastName.Set, Value: input.LastName.Value},
		PhoneNumber:    input.PhoneNumber.Value,
		Affiliation:    input.Affiliation.Value,
		Language:       input.Language.Value,
		RSVP:           input.RSVP.Value,
		PlusOneAllowed: input.PlusOneAllowed.Value,
		Notes:          models.NullableChange{Set: input.Notes.Set, Value: input.Notes.Value},
		Allergies:      models.NullableChange{Set: input.Allergies.Set, Value: input.Allergies.Value},
		CustomMessage:  input.CustomMessage.Value,
	}
}
