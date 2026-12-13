package models

// Change to stringer
type GuestRSVP string

const (
	GuestRSVPAwaiting  GuestRSVP = "awaiting_reply"
	GuestRSVPCancelled GuestRSVP = "cancelled"
	GuestRSVPAttending GuestRSVP = "attending"
	GuestRSVPMaybe     GuestRSVP = "maybe"
	GuestRSVPDeclined  GuestRSVP = "declined"
)

func (s GuestRSVP) Valid() bool {
	switch s {
	case GuestRSVPAwaiting, GuestRSVPCancelled, GuestRSVPAttending, GuestRSVPMaybe, GuestRSVPDeclined:
		return true
	default:
		return false
	}
}

type GuestLanguage string

const (
	GuestLanguageEnglish GuestLanguage = "english"
	GuestLanguageHebrew  GuestLanguage = "hebrew"
)

func (s GuestLanguage) Valid() bool {
	switch s {
	case GuestLanguageEnglish, GuestLanguageHebrew:
		return true
	default:
		return false
	}
}

type GuestAffiliation string

const (
	GuestAffiliationGroom GuestAffiliation = "groom"
	GuestAffiliationBride GuestAffiliation = "bride"
	GuestAffiliationBoth  GuestAffiliation = "both"
)

func (s GuestAffiliation) Valid() bool {
	switch s {
	case GuestAffiliationGroom, GuestAffiliationBride, GuestAffiliationBoth:
		return true
	default:
		return false
	}
}

type GuestFields struct {
	FirstName      string
	LastName       string
	PhoneNumber    string
	RSVP           GuestRSVP
	Notes          string
	Allergies      string
	Language       GuestLanguage
	CustomMessage  string
	PlusOneAllowed bool
}

// NewGuest contains the guest details and the authenticated editor.
type NewGuest struct {
	GuestFields
	Editor string
}

// Guest is the guest data shared by list and create.
type Guest struct {
	ID int64
	GuestFields
	InvitationUUID string
}

// CreatedGuest includes the invitation credential issued on creation.
type CreatedGuest struct {
	Guest
}
