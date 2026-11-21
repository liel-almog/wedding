package messaging

import "time"

type draftInput struct {
	Round         string  `json:"round"`
	InvitationIDs []int64 `json:"invitationIds"`
}
type recipient struct {
	InvitationID      int64      `json:"invitationId"`
	Name              string     `json:"name"`
	Destination       string     `json:"destination"`
	Language          string     `json:"language"`
	Message           string     `json:"message"`
	Body              string     `json:"body"`
	Rendered          string     `json:"rendered"`
	Template          string     `json:"template"`
	Link              string     `json:"link"`
	State             string     `json:"state"`
	FailureReason     *string    `json:"failureReason"`
	AttemptAt         *time.Time `json:"attemptAt"`
	ProviderMessageID *string    `json:"providerMessageId"`
	Eligible          bool       `json:"eligible"`
}
type batch struct {
	ID          int64       `json:"id"`
	Round       string      `json:"round"`
	State       string      `json:"state"`
	CreatedBy   string      `json:"createdBy"`
	ConfirmedAt *time.Time  `json:"confirmedAt"`
	Recipients  []recipient `json:"recipients"`
}
