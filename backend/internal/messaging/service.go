package messaging

func validInput(in draftInput) bool {
	if in.Round != "initial" && in.Round != "reminder" && in.Round != "final" {
		return false
	}
	if len(in.InvitationIDs) == 0 || len(in.InvitationIDs) > 10000 {
		return false
	}
	seen := map[int64]bool{}
	for _, id := range in.InvitationIDs {
		if id <= 0 || seen[id] {
			return false
		}
		seen[id] = true
	}
	return true
}
