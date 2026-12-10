# Backend implementation notes

Technical details preserved from the original backend plan. See the [current plan](plan.md) for scope and milestones. The guest creation and Stage 1 sections describe separate API contracts.

## Architecture and access

This service supports one wedding. Use one Go application with Echo for HTTP routes and middleware, a pgx connection pool for PostgreSQL, and versioned SQL migrations. The same service handles invitations, RSVPs, and WhatsApp link generation.

- **Couple’s dashboard.** Each partner signs in through Clerk. On every admin request, verify the Clerk session. Every signed-in Clerk user has admin access. Clerk manages passwords and sessions.
- **Guest invitations.** Generate a cryptographically random token for each invitation and store its hash. The private link grants access to that invitation, including when forwarded. Guests can view and respond without signing in or verifying a phone number. Opening the link only displays the invitation.
- **RSVP updates.** The API enforces each invitation’s plus-one allowance. Guests can edit their response until the RSVP cutoff. From that point they may cancel their whole attendance or just their companion. The invitation stays visible, and the couple can still record corrections through the dashboard.

## Runtime and ownership

Run one Go process with an Echo HTTP server and a pgx pool. HTTP handlers authenticate the caller and parse input. Go functions enforce invitation and RSVP rules and generate WhatsApp links on request. At the estimated 300 invitations, counts and exports can read from the primary database.

Keep the single event’s start instant, time zone, localized content, address, calendar details, and directions in deployment configuration. Expose these through the guest view. Keep Clerk configuration and the invitation encryption key in deployment secrets. Apply numbered SQL migrations before starting the service and back up the database and encryption key so saved invitations can be restored together.

## Records and constraints

| Record     | Stored fields and purpose                                                                                                                                                                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin      | Any signed-in Clerk user. Clerk controls who can sign in.                                                                                                                                                                                                                  |
| Invitation | ID, recipient name, normalized phone number, Hebrew or English language, plus-one allowance, optional custom message, unique token hash, encrypted token, and revision. One row per invited recipient. Flag shared numbers for review because relatives may share a phone. |
| RSVP       | Invitation ID as primary and foreign key, status, recipient dietary needs, optional companion name and dietary needs, note, update time, and last editor (guest or admin ID). A missing row means unanswered. Stored statuses are attending, declined, and cancelled.      |

Use at least 32 random bytes for the invitation token. Look up guests by its hash. Keep an authenticated-encrypted copy of the token so the service can reconstruct the invitation URL when an admin requests a WhatsApp link. Rotation replaces both token representations atomically and invalidates the old invitation URL. Generate a new WhatsApp link to share the replacement URL. Redact tokens, message bodies, and dietary notes from logs.

## API and RSVP workflow

Group all API routes by resource or domain. Set authentication requirements per endpoint and apply the appropriate middleware where required.

| Caller | Operation                                                               | Result                                                                                                                                                                                                                          |
| ------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Guest  | Open `/i/{token}`, then read their invitation                           | Show event details, recipient name, allowed actions, saved answer, revision, and cutoff. Unknown or revoked tokens return the same generic missing-invitation response. Suppress caching and referrer leakage on private pages. |
| Guest  | Submit a complete answer or request full or companion-only cancellation | Resolve the invitation solely from the token. Return the saved answer and new revision. Link previews only perform reads.                                                                                                       |
| Admin  | List, create, or edit invitations, rotate a link, or record an RSVP     | Require a verified Clerk session. Reuse RSVP validation for manual answers, with an explicit admin override for the time cutoff.                                                                                                |
| Admin  | Read counts, filter invitations, or export responses                    | Derive counts and exports from the current RSVP rows.                                                                                                                                                                           |
| Admin  | Generate a WhatsApp link for an invitation                              | Require a verified Clerk session. Return a link that opens a chat with the selected guest and prefills an editable invitation message.                                                                                          |

For each RSVP write, lock the invitation row in a transaction, check the submitted revision, read the current RSVP, and evaluate the cutoff against the server clock. Before the cutoff, accept attending or declined. Require a name for a companion, allow one only on an eligible attending invitation, and clear attendance details on decline. At or after the cutoff, allow an attending guest to cancel everyone or remove an existing companion. Full cancellation records cancelled. Companion cancellation leaves the recipient attending. Reject stale edits with a conflict and return the latest revision for review. Commit the RSVP and revision together. Apply the same lock to admin edits, and require explicit resolution before removing a plus-one allowance already in use.

Count one for each attending recipient and one more for each accompanying person. A matching companion and recipient name raises a review flag. The couple decides whether the records refer to the same person. For example, a companion-only cancellation on an invitation for two reduces the headcount by one while keeping the primary recipient confirmed.

### Guest creation

The signed-in dashboard links to the guest form at `/guests/new`. The form sends JSON to `POST /api/guest` with the Clerk session token in the `Authorization: Bearer <token>` header. Clerk verification applies to this endpoint.

The request includes `firstName`, `lastName`, `phoneNumber` in international format, and `rsvp` (`attending`, `maybe`, or `declined`). `notes` and `allergies` are optional. A successful request returns HTTP 201 with the saved fields and the generated `id`. The endpoint stores the record in the `guests` table created by `migrations/003_guests.sql`.

## WhatsApp invitation links

Each guest record has an **Open in WhatsApp** action. When an admin selects it, build a `https://wa.me/<number>?text=<message>` link using the guest’s phone number in international format with digits only. Prefill the guest’s Hebrew or English invitation message, using their custom text when present, and include their current private invitation URL. URL-encode the full message. WhatsApp opens the chat with the text ready to edit, and the admin presses Send from their own account.

## Decisions to confirm before implementation

- Proposed first milestone is to open a prefilled WhatsApp message for a test guest and reconcile a small set of guest and phone responses against an exported headcount.
- Proposed companion rule: a companion attending independently receives a separate invitation. This keeps each RSVP tied to one primary recipient.
- Proposed export: both admins can download the full list. A venue export contains one row per confirmed person with their name and dietary needs. Confirm the columns with the venue.

## Implementation structure and delivery order

| Stage                    | Code ownership                                                                                                                                                                                                                                        | Completion check                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Guest RSVP            | `cmd/api` loads configuration and owns the HTTP server and pgx pool. `cmd/internal/routes`, `controllers`, `models`, `services`, and `repositories` implement the guest API. `migrations/001_invitations.sql` creates admins, invitations, and RSVPs. | Two editors reading the same revision can produce only one successful update. A companion-only cancellation preserves the main guest’s place. |
| 2. Admin and invitations | Add manual invitation creation, guest settings, secure link generation and rotation. Add encrypted token storage with the issuance migration. Share the RSVP rules when implementing phone responses.                                                 | Only a user with a valid Clerk session can list guests. Each partner can issue an invitation, and rotating it invalidates the old link.       |
| 3. Reporting             | Add read queries for dashboard counts, filters, duplicate-name review and spreadsheet export. Define a single query for attending people that yields the recipient and any named companion.                                                           | A guest with a companion yields two export rows. Cancelling the companion removes exactly one row.                                            |
| 4. WhatsApp links        | Add the admin action to generate a per-guest WhatsApp link with the current invitation URL.                                                                                                                                                           | Opening the link selects the correct chat and prefills the guest’s message, including Hebrew text and the private invitation URL.             |
| 5. Release               | Configure event content, Clerk identities, and default invitation messages. Point the frontend and API at the same origin. Apply migrations once per database before deploying the binary.                                                            | Rehearse the complete flow with test recipients, check a restore, and reconcile the attendee export before sending real invitations.          |

### Stage 1 guest API contract

The frontend reads the token from its private invitation link and sends it as an HTTP bearer credential on API requests. The credential is the unpadded base64url encoding of 32 random bytes. The database lookup hashes the decoded bytes with SHA-256. Treat this as a separate credential from the Clerk session used by authenticated endpoints such as guest creation.

- `GET /api/guest/invitation` returns the recipient name, language, companion allowance, revision, cutoff, allowed actions, and current answer. Event content is still a frontend/configuration integration task.
- `PUT /api/guest/rsvp` accepts a JSON body with the revision from the last read. Set `Content-Type: application/json`. The maximum body size is 64 KiB. Use `{"revision":1,"action":"respond","answer":{"status":"attending","companionName":"Alex"}}` to respond. The other actions are `cancel` and `cancelCompanion` and take only the action and revision.
- A successful write returns the updated invitation. HTTP 409 returns the current invitation for review after a concurrent edit. HTTP 400 indicates malformed JSON, 413 means the body exceeds the size limit, and 415 means the request needs a JSON media type. HTTP 403 means the full-edit window closed, 422 means the requested change is invalid, and 404 means the credential cannot open an invitation.
- HTTP 503 means the database was unavailable or the operation timed out or hit temporary contention. After an interrupted write, read the invitation again before submitting another change. An unexpected schema or database failure returns HTTP 500; server logs identify the operation and the PostgreSQL error code when available.

The executable reads multiple envs from code. From `backend/`, `go test ./...` runs the database-independent checks. With an already provisioned database and all numbered migrations applied, `go run ./cmd/api` serves the guest endpoints. The current first slice expects an existing invitation row.

