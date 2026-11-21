package admin

import "github.com/jackc/pgx/v5/pgxpool"

type Invitations struct {
	Pool *pgxpool.Pool
	Key  []byte
}
type invitationInput struct {
	Name             string `json:"name"`
	Phone            string `json:"phone"`
	Language         string `json:"language"`
	AllowsCompanion  bool   `json:"allowsCompanion"`
	AutomaticSending bool   `json:"automaticSending"`
	CustomMessage    string `json:"customMessage"`
}
