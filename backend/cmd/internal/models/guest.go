package models

import (
	"errors"
	"time"
)

var (
	ErrMissing = errors.New("invitation unavailable")
	ErrStale   = errors.New("revision conflict")
	ErrClosed  = errors.New("response window closed")
	ErrInvalid = errors.New("invalid response")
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
