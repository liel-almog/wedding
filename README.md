# Wedding Clerk authentication demo

Use the existing Clerk application's **development instance**. In the Clerk Dashboard, copy its publishable key and secret key from **API keys**, and copy the two admins' `user_…` IDs from **Users** in that same instance. The admins need accounts that can sign in with one of the instance's enabled methods. The examples contain placeholders.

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

Provision each partner in that database using their development Clerk user ID. Replace the two example IDs before executing.

```sql
INSERT INTO admins (clerk_user_id) VALUES ('user_first_admin'), ('user_second_admin');
```

Run `go run ./cmd/api` from `backend/`. The default address is `127.0.0.1:8080`. `FRONTEND_ORIGIN` controls CORS and the permitted origin of admin session tokens. Membership in the database's `admins` table is checked on each admin request.

## Frontend

From the repository root, in another terminal:

```bash
cd frontend
npm ci
cp -n .env.example .env.local
```

Fill in `VITE_CLERK_PUBLISHABLE_KEY` in `frontend/.env.local`, run `npm run dev -- --strictPort` from `frontend/`, and open `http://localhost:3000`. Sign in, open **Open admin page**, and click **Call admin API**.

`GET /api/admin` returns `200` and `{"user_id":"user_…"}` for either configured admin, `403` for other signed-in users, and `401` for missing or invalid session tokens. Sign out from the home page.

Run `npm run build` in `frontend/` and `go test ./...` in `backend/` to verify the projects locally.


The PR check **Backend RSVP and Clerk checks** applies the migrations to an ephemeral PostgreSQL database and checks concurrent edits, database constraints, and rollback after a failed write. It also dumps and restores a synthetic RSVP into a second database and verifies the saved revision and companion. For a deployed database, keep independent backups and rehearse restoration against the deployment’s recovery objectives. For the same coverage locally, set `TEST_DATABASE_URL` to a migrated disposable loopback database and run `go test -count=1 ./...` from `backend/`. Add this check to the target branch’s required status checks in GitHub to enforce it before merge.
