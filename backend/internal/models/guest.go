package models

type GuestRSVP string

const (
	GuestRSVPAttending GuestRSVP = "attending"
	GuestRSVPMaybe     GuestRSVP = "maybe"
	GuestRSVPDeclined  GuestRSVP = "declined"
)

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
	PhoneHash   []byte
}

type Guest struct {
	ID int64
	GuestFields
}
