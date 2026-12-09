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

type GuestFields struct {
	FirstName   string
	LastName    string
	PhoneNumber string
	RSVP        GuestRSVP
	Notes       string
	Allergies   string
}

// Guest is a saved guest record.
type Guest struct {
	ID int64
	GuestFields
}
