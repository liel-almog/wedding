# Wedding Clerk authentication demo

Use the existing Clerk application's **development instance**. In the Clerk Dashboard, copy its publishable key and secret key from **API keys**, and configure Clerk for invitation-only sign-in. Every user with a valid Clerk session has admin access. The examples contain placeholders.

## Backend

From the repository root, in one terminal:

```bash
cd backend
cp -n .env.example .env
```

Set `CLERK_SECRET_KEY` to the existing development secret, `DATABASE_URL` to a local test database, and `WEDDING_START` to the event start with its UTC offset. The API reads `backend/.env` when started from that directory.

Apply each numbered migration once, in order. For a database already on 001, run only 002. For a new test database, run both commands below. Run the following with its `DATABASE_URL` exported in your shell.

```bash
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f migrations/001_invitations.sql
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f migrations/002_rsvp_integrity.sql
```

Migration 002 validates existing RSVPs. If a companion is ineligible or has a blank name, the entire migration rolls back. Review the affected invitation with the couple before correcting it and rerunning the migration. PostgreSQL advances revisions for invitation updates and RSVP inserts, updates, and deletes. A companion must be removed or corrected before disabling that invitation’s plus-one allowance.

Run `go run ./cmd/api` from `backend/`. The default address is `127.0.0.1:8080`. `CORS_ALLOWED_ORIGINS` controls CORS and the permitted origin of admin session tokens. Clerk sessions are verified on each admin request; no database admin allowlist is required.

## RSVP API

Guests can read their invitation with `GET /api/guest/rsvp` and submit or update
their response with `PUT /api/guest/rsvp`. Send the invitation token as
`Authorization: Bearer INVITATION_TOKEN`. The original
`GET /api/guest/invitation` also returns the invitation. Guest updates use the
current `revision` and apply the 72-hour cutoff. After the cutoff, guests can
only cancel their attendance or remove their companion.

For either of the following routes, send a Clerk session token for an admin:

- `GET /api/guest` returns invitations with their `invitationId`, current
  `revision`, and saved `answer`.
- `PUT /api/guest/rsvp/batch` records one or more RSVP answers using
  `Content-Type: application/json`. Send the current revision for each
  invitation and its complete replacement answer. Admin edits are allowed
  after the guest cutoff.

```json
{
  "updates": [
    { "invitationId": 12, "revision": 3, "answer": { "status": "attending" } },
    { "invitationId": 19, "revision": 1, "answer": { "status": "declined" } }
  ]
}
```

The batch returns the updated records with their new revisions in request order.
If any invitation is unknown, stale, or invalid, the entire batch is rejected
with `404`, `409`, or `422` respectively. The error includes `invitationId` when
available. Use `GET /api/guest` to refresh revisions
before retrying a stale batch.

## Frontend

From the repository root, in another terminal:

```bash
cd frontend
npm ci
cp -n .env.example .env.local
```

Fill in `VITE_CLERK_PUBLISHABLE_KEY` in `frontend/.env.local`, run `npm run dev -- --strictPort` from `frontend/`, and open `http://localhost:3000`. Open **Sign in to the register** or visit `/login` and sign in with an invited Clerk account. The register at `/admin` lists invitations and offers **Edit reply** for each guest. **Check profile** reads `GET /api/me`.

`GET /api/admin` returns `200` and `{"user_id":"user_…"}` for any signed-in user, and `401` for missing or invalid session tokens. Use **Sign out** in the navigation to end the session.

Run `npm run build` in `frontend/` and `go test ./...` in `backend/` to verify the projects locally.

The PR check **Backend RSVP and Clerk checks** applies the migrations to an ephemeral PostgreSQL database and checks concurrent edits, database constraints, and rollback after a failed write. It also dumps and restores a synthetic RSVP into a second database and verifies the saved revision and companion. For a deployed database, keep independent backups and rehearse restoration against the deployment’s recovery objectives. For the same coverage locally, set `TEST_DATABASE_URL` to a migrated disposable loopback database and run `go test -count=1 ./...` from `backend/`. Add this check to the target branch’s required status checks in GitHub to enforce it before merge.
