package guest

import (
	"encoding/json"
	"github.com/jackc/pgx/v5/pgxpool"
	"time"
)

type API struct {
	Pool         *pgxpool.Pool
	WeddingStart time.Time
	Event        json.RawMessage
}

type Answer struct {
	Status           string `json:"status"`
	Dietary          string `json:"dietary"`
	Companion        string `json:"companionName"`
	CompanionDietary string `json:"companionDietary"`
	Note             string `json:"note"`
}

type invitation struct {
	id              int64
	Name            string          `json:"name"`
	Language        string          `json:"language"`
	AllowsCompanion bool            `json:"allowsCompanion"`
	Revision        int64           `json:"revision"`
	Cutoff          time.Time       `json:"cutoff"`
	WeddingStart    time.Time       `json:"weddingStart"`
	Answer          Answer          `json:"answer"`
	Event           json.RawMessage `json:"event"`
	AllowedActions  []string        `json:"allowedActions"`
}

type change struct {
	Revision int64   `json:"revision"`
	Action   string  `json:"action"`
	Answer   *Answer `json:"answer"`
}
