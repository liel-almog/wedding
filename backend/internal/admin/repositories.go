package admin

import "context"

func (a Invitations) createRecord(ctx context.Context, in invitationInput, hash, encrypted []byte) (int64, error) {
	var id int64
	err := a.Pool.QueryRow(ctx, `INSERT INTO invitations(recipient_name,phone,language,allows_companion,automatic_sending,custom_message,token_hash,token_encrypted) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`, in.Name, in.Phone, in.Language, in.AllowsCompanion, in.AutomaticSending, in.CustomMessage, hash, encrypted).Scan(&id)
	return id, err
}
func (a Invitations) rotateRecord(ctx context.Context, id int64, hash, encrypted []byte) (bool, error) {
	tag, err := a.Pool.Exec(ctx, `UPDATE invitations SET token_hash=$1,token_encrypted=$2,revision=revision+1 WHERE id=$3`, hash, encrypted, id)
	return err == nil && tag.RowsAffected() > 0, err
}
func (a Invitations) phone(ctx context.Context, id int64) (string, error) {
	var phone string
	err := a.Pool.QueryRow(ctx, `SELECT phone FROM invitations WHERE id=$1`, id).Scan(&phone)
	return phone, err
}

func (a Invitations) editRecord(ctx context.Context, id int64, in invitationInput, revision int64) (int64, bool, error) {
	tx, err := a.Pool.Begin(ctx)
	if err != nil {
		return 0, false, err
	}
	defer tx.Rollback(ctx)
	var rev int64
	var companion string
	err = tx.QueryRow(ctx, `SELECT revision FROM invitations WHERE id=$1 FOR UPDATE`, id).Scan(&rev)
	if err != nil {
		return 0, false, err
	}
	if rev != revision {
		return rev, true, nil
	}
	err = tx.QueryRow(ctx, `SELECT COALESCE((SELECT companion_name FROM rsvps WHERE invitation_id=$1), '')`, id).Scan(&companion)
	if err != nil {
		return 0, false, err
	}
	if !in.AllowsCompanion && companion != "" {
		return 0, false, errCompanionInUse
	}
	_, err = tx.Exec(ctx, `UPDATE invitations SET recipient_name=$1,phone=$2,language=$3,allows_companion=$4,automatic_sending=$5,custom_message=$6,revision=revision+1 WHERE id=$7`, in.Name, in.Phone, in.Language, in.AllowsCompanion, in.AutomaticSending, in.CustomMessage, id)
	if err != nil {
		return 0, false, err
	}
	if err = tx.Commit(ctx); err != nil {
		return 0, false, err
	}
	return rev + 1, false, nil
}
