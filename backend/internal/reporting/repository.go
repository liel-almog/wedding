package reporting

import (
	"context"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository struct{ Pool *pgxpool.Pool }

const peopleQuery = `SELECT i.id, i.recipient_name, r.dietary, false FROM invitations i JOIN rsvps r ON r.invitation_id=i.id WHERE r.status='attending'
 UNION ALL SELECT i.id, r.companion_name, r.companion_dietary, true FROM invitations i JOIN rsvps r ON r.invitation_id=i.id WHERE r.status='attending' AND r.companion_name <> ''`

func (r Repository) Counts(ctx context.Context) (c Counts, err error) {
	err = r.Pool.QueryRow(ctx, `SELECT count(*), count(*) FILTER (WHERE r.invitation_id IS NULL), count(*) FILTER (WHERE r.status='attending'), count(*) FILTER (WHERE r.status='declined'), count(*) FILTER (WHERE r.status='cancelled'), coalesce(sum(CASE WHEN r.status='attending' THEN 1 + CASE WHEN r.companion_name <> '' THEN 1 ELSE 0 END ELSE 0 END),0) FROM invitations i LEFT JOIN rsvps r ON r.invitation_id=i.id`).Scan(&c.Invitations, &c.Unanswered, &c.Attending, &c.Declined, &c.Cancelled, &c.Attendees)
	return
}
func (r Repository) People(ctx context.Context) ([]Person, error) {
	rows, err := r.Pool.Query(ctx, peopleQuery+` ORDER BY 1, 4`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Person{}
	for rows.Next() {
		var p Person
		if err = rows.Scan(&p.InvitationID, &p.Name, &p.Dietary, &p.Companion); err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}
func (r Repository) Reviews(ctx context.Context) ([]Review, error) {
	rows, err := r.Pool.Query(ctx, `SELECT i.id,r.companion_name,j.id,j.recipient_name FROM invitations i JOIN rsvps r ON r.invitation_id=i.id JOIN invitations j ON lower(btrim(j.recipient_name))=lower(btrim(r.companion_name)) WHERE r.status='attending' AND r.companion_name <> '' ORDER BY i.id,j.id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Review{}
	for rows.Next() {
		var v Review
		if err = rows.Scan(&v.InvitationID, &v.CompanionName, &v.MatchingInvitationID, &v.MatchingName); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (r Repository) Invitations(ctx context.Context, status, search string) ([]Invitation, error) {
	rows, err := r.Pool.Query(ctx, `SELECT i.id,i.recipient_name,i.phone,i.language,i.allows_companion,i.automatic_sending,i.custom_message,i.revision,coalesce(r.status,'unanswered'),coalesce(r.dietary,''),coalesce(r.companion_name,''),coalesce(r.companion_dietary,''),coalesce(r.note,''), EXISTS(SELECT 1 FROM invitations other WHERE other.phone=i.phone AND other.id<>i.id),r.updated_at,r.editor_admin_id FROM invitations i LEFT JOIN rsvps r ON r.invitation_id=i.id WHERE ($1='' OR coalesce(r.status,'unanswered')=$1) AND ($2='' OR position(lower($2) in lower(i.recipient_name))>0 OR position($2 in i.phone)>0) ORDER BY i.recipient_name,i.id`, status, search)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Invitation{}
	for rows.Next() {
		var v Invitation
		if err = rows.Scan(&v.ID, &v.Name, &v.Phone, &v.Language, &v.AllowsCompanion, &v.AutomaticSending, &v.CustomMessage, &v.Revision, &v.Status, &v.Dietary, &v.CompanionName, &v.CompanionDietary, &v.Note, &v.SharedPhone, &v.UpdatedAt, &v.EditorAdminID); err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}
