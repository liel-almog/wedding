package models

// GuestRSVP is the attendance status recorded for a guest.
type GuestRSVP string

const (
	GuestRSVPAttending GuestRSVP = "attending"
	GuestRSVPMaybe     GuestRSVP = "maybe"
	GuestRSVPDeclined  GuestRSVP = "declined"
)

// Valid reports whether the status can be stored for a guest.
func (s GuestRSVP) Valid() bool {
	switch s {
	case GuestRSVPAttending, GuestRSVPMaybe, GuestRSVPDeclined:
		return true
	default:
		return false
	}
}

// GuestDetails contains the editable details of a guest.
type GuestDetails struct {
	FirstName   string    `validate:"required,max=100,excludesrune=\x00"`
	LastName    string    `validate:"required,max=100,excludesrune=\x00"`
	PhoneNumber string    `validate:"required,guest_phone"`
	RSVP        GuestRSVP `validate:"required,validateFn=Valid"`
	Notes       string    `validate:"max=1000,excludesrune=\x00"`
	Allergies   string    `validate:"max=1000,excludesrune=\x00"`
}

// Guest is a saved guest record.
type Guest struct {
	ID int64
	GuestDetails
}
