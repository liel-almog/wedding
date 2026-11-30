package models

import (
	"time"

	"github.com/liel-almog/wedding/cmd/internal/errors/apperrors"
)

// Existing names remain aliases so callers keep matching the central errors.
var (
	ErrMissing = apperrors.ErrInvitationMissing
	ErrStale   = apperrors.ErrRevisionConflict
	ErrClosed  = apperrors.ErrResponseClosed
	ErrInvalid = apperrors.ErrInvalidResponse
)

type Answer struct {
	Status                string `json:"status"`
	DietaryNeeds          string `json:"dietaryNeeds,omitempty"`
	CompanionName         string `json:"companionName,omitempty"`
	CompanionDietaryNeeds string `json:"companionDietaryNeeds,omitempty"`
	Note                  string `json:"note,omitempty"`
}

type Invitation struct {
	ID             int64     `json:"-"`
	RecipientName  string    `json:"recipientName"`
	Language       string    `json:"language"`
	PlusOneAllowed bool      `json:"plusOneAllowed"`
	Revision       int64     `json:"revision"`
	Cutoff         time.Time `json:"cutoff"`
	Answer         *Answer   `json:"answer"`
}

type RSVPRequest struct {
	Revision int64   `json:"revision"`
	Action   string  `json:"action"`
	Answer   *Answer `json:"answer,omitempty"`
}

type GuestRecord struct {
	Invitation
	InvitationID int64 `json:"invitationId"`
}

type BatchRSVPRequest struct {
	Updates []BatchRSVPUpdate `json:"updates"`
}

type BatchRSVPUpdate struct {
	InvitationID int64   `json:"invitationId"`
	Revision     int64   `json:"revision"`
	Answer       *Answer `json:"answer"`
}

type InvitationError struct {
	InvitationID int64
	Err          error
}

func (e *InvitationError) Error() string { return e.Err.Error() }
func (e *InvitationError) Unwrap() error { return e.Err }
