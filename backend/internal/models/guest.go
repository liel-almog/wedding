package models

import (
	"github.com/google/uuid"
	"github.com/liel-almog/wedding/internal/modules/optional"
)

// Change to stringer
type GuestRSVP string

const (
	GuestRSVPAwaiting  GuestRSVP = "awaiting_reply"
	GuestRSVPCancelled GuestRSVP = "cancelled"
	GuestRSVPAttending GuestRSVP = "attending"
	GuestRSVPMaybe     GuestRSVP = "maybe"
	GuestRSVPDeclined  GuestRSVP = "declined"
)

func (r GuestRSVP) Valid() bool {
	switch r {
	case GuestRSVPAwaiting, GuestRSVPCancelled, GuestRSVPAttending, GuestRSVPMaybe, GuestRSVPDeclined:
		return true
	default:
		return false
	}
}

func (r GuestRSVP) ValidForCreate() bool {
	return r != GuestRSVPCancelled && r.Valid()
}

type GuestLanguage string

const (
	GuestLanguageEnglish GuestLanguage = "english"
	GuestLanguageHebrew  GuestLanguage = "hebrew"
)

func (l GuestLanguage) Valid() bool {
	switch l {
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

func (a GuestAffiliation) Valid() bool {
	switch a {
	case GuestAffiliationGroom, GuestAffiliationBride, GuestAffiliationBoth:
		return true
	default:
		return false
	}
}

type GuestFields struct {
	Affiliation    GuestAffiliation
	FirstName      string
	LastName       *string
	PhoneNumber    string
	RSVP           GuestRSVP
	Notes          *string
	Allergies      *string
	Language       GuestLanguage
	CustomMessage  *string
	PlusOneAllowed bool
}

type NewGuest struct {
	GuestFields
	Editor string
}

type Guest struct {
	ID int64
	GuestFields
	InvitationUUID uuid.UUID
	Revision       int64
}

// GuestUpdate is a partial edit of the guest at Revision.
type GuestUpdate struct {
	ID       int64
	Revision int64
	Editor   string

	FirstName      optional.Optional[*string]
	LastName       optional.Optional[*string]
	PhoneNumber    optional.Optional[*string]
	Affiliation    optional.Optional[*GuestAffiliation]
	Language       optional.Optional[*GuestLanguage]
	RSVP           optional.Optional[*GuestRSVP]
	PlusOneAllowed optional.Optional[*bool]
	Notes          optional.Optional[*string]
	Allergies      optional.Optional[*string]
	CustomMessage  optional.Optional[*string]
}
