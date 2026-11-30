package models

// SessionState holds the status in Clerk v2 session tokens.
type SessionState struct {
	Status   string `json:"sts"`
	FullName string `json:"userFullName"`
}
