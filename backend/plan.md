# Wedding backend plan

Build a private invitation and RSVP site for one wedding. Use a Go service with Echo, PostgreSQL, and Clerk for the couple’s dashboard. Plan for around 300 invitations without imposing a hard limit.

## Guest experience

- Give each guest a unique private link. Anyone holding the link can open the invitation and respond without signing in. Opening the link leaves the RSVP untouched. The couple can replace a link to revoke access through the old one.
- Show the invitation in Hebrew or English, with the wedding details, address, Waze directions, and Google Calendar link.
- Guests can respond with yes, no, or maybe, see their saved response, and add one named companion when permitted. Collect dietary needs separately for each person.
- Guests can edit their response, cancel their attendance, or remove their companion. The couple can make corrections. Reject stale changes to protect newer replies.

## Couple’s dashboard

- Both partners sign in through Clerk. Any signed-in Clerk user has admin access, so keep sign-in invitation-only.
- List every guest in the couple’s dashboard, including guests who have not replied. Show each guest’s name and current RSVP status.
- Add guests individually and manage their contact details, language, plus-one allowance, and custom invitation message. Record responses received by phone or WhatsApp.
- Show response counts and confirmed headcount, flag possible duplicate guests or companions for review, and export attendee and dietary details. Removing a companion reduces the headcount by one and keeps the primary guest confirmed.
- Open the guest’s WhatsApp chat with an editable message in their language and their current invitation link. The admin sends it from their own account.

## Delivery milestones

1. **Guest RSVP.** Verify that a test guest can open their invitation, respond, and remove a companion. Verify that stale edits are rejected.
2. **Admin and invitations.** Verify that both partners can see every guest, including guests who have not replied, manage invitations, and record responses. Verify that replacing a link revokes the old one.
3. **Reporting.** Reconcile dashboard totals and the attendee export against a sample of guest and phone responses.
4. **WhatsApp.** Verify that a test invitation opens the right chat with the correct message and private link.
5. **Release.** Configure wedding details, rehearse the full workflow, and verify that invitations and responses can be restored before sharing real links.

## Open decisions

- Confirm whether to make a prefilled WhatsApp message and a reconciled sample export the first milestone.
- Confirm whether a companion attending independently should receive a separate invitation.
- Confirm the venue’s export columns. The proposed venue export has one row per confirmed person with their name and dietary needs.

[Backend implementation notes](implementation-notes.md) · [Archived planning discussion](planning-archive.md)
