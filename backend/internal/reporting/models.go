package reporting

import "time"

type Counts struct {
	Invitations int `json:"invitations"`
	Unanswered  int `json:"unanswered"`
	Attending   int `json:"attending"`
	Declined    int `json:"declined"`
	Cancelled   int `json:"cancelled"`
	Attendees   int `json:"attendees"`
}
type Person struct {
	InvitationID int64  `json:"invitationId"`
	Name         string `json:"name"`
	Dietary      string `json:"dietary"`
	Companion    bool   `json:"companion"`
}
type Review struct {
	InvitationID         int64  `json:"invitationId"`
	CompanionName        string `json:"companionName"`
	MatchingInvitationID int64  `json:"matchingInvitationId"`
	MatchingName         string `json:"matchingName"`
}

type Invitation struct {
	ID               int64      `json:"id"`
	Name             string     `json:"name"`
	Phone            string     `json:"phone"`
	Language         string     `json:"language"`
	AllowsCompanion  bool       `json:"allowsCompanion"`
	AutomaticSending bool       `json:"automaticSending"`
	CustomMessage    string     `json:"customMessage"`
	Revision         int64      `json:"revision"`
	Status           string     `json:"status"`
	Dietary          string     `json:"dietary"`
	CompanionName    string     `json:"companionName"`
	CompanionDietary string     `json:"companionDietary"`
	Note             string     `json:"note"`
	SharedPhone      bool       `json:"sharedPhone"`
	UpdatedAt        *time.Time `json:"updatedAt"`
	EditorAdminID    *string    `json:"editorAdminId"`
}
