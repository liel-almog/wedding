package models

// ClerkCustomClaims holds the status in Clerk v2 session tokens.
type ClerkCustomClaims struct {
	Status   string `json:"sts"`
	FullName string `json:"userFullName"`
}
