package guest

type adminChange struct {
	Revision       int64   `json:"revision"`
	Action         string  `json:"action"`
	Answer         *Answer `json:"answer"`
	OverrideCutoff bool    `json:"overrideCutoff"`
}
