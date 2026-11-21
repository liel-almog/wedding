# API reference

All payloads are JSON unless otherwise noted. Send `Authorization: Bearer <credential>`: guest endpoints use the invitation token, and admin endpoints use a Clerk session belonging to an allowlisted admin. Keep tokens and personal data out of logs. Guest and admin responses must not be cached.

## Guest

`GET /api/guest/invitation` returns `name`, `language`, `allowsCompanion`, `revision`, `weddingStart`, `cutoff`, configured `event`, `answer`, and `allowedActions`. The latter includes `respond` before the cutoff, `cancel` when attending, and `cancelCompanion` when an attending guest has a companion. An unanswered invitation has answer status `unanswered`. The URL holder can access the invitation; forwarding a link forwards that access.

`PUT /api/guest/rsvp` requires the revision from the latest read. Before the cutoff, send a complete response, for example:

```json
{"revision":1,"action":"respond","answer":{"status":"attending","dietary":"","companionName":"Alex","companionDietary":"","note":""}}
```

A response can instead have status `declined`. A companion requires permission and a name. Full or companion-only cancellation uses `{"revision":1,"action":"cancel"}` or `{"revision":1,"action":"cancelCompanion"}`, respectively. After the cutoff, guests may only cancel attendance or remove an existing companion. Success returns the updated invitation; 409 returns the current invitation on a revision conflict, 403 means the editing window closed, 422 indicates an invalid change, and 404 means the invitation is unavailable.

## Admin

All paths below are relative to `/api/admin`.

- `GET /invitations?status=unanswered&search=...` lists invitations; `status` may be `unanswered`, `attending`, `declined`, or `cancelled` and both filters are optional.
- `POST /invitations` creates an invitation. The JSON fields are `name`, normalized international `phone` (for example `+972501234567`), `language` (`he` or `en`), `allowsCompanion`, `automaticSending`, and `customMessage`. It returns the ID and token.
- `PUT /invitations/:id` takes the same fields plus `revision`. It returns the new revision; 409 returns the latest revision. Remove any existing companion from the RSVP before disabling the allowance.
- `POST /invitations/:id/rotate` replaces the invitation token and returns the new token. The old link immediately stops working.
- `PUT /invitations/:id/rsvp` takes the guest RSVP fields and `overrideCutoff`. An administrator must set `overrideCutoff` to `true` for a full edit after the deadline. A conflict returns the current invitation.
- `POST /invitations/:id/contact` takes `{"message":"..."}` and returns a WhatsApp `url` for a personal conversation. Opening it does not record an automatic send.
- `GET /reports/counts`, `/reports/attendees`, and `/reports/duplicate-names` provide counts, confirmed people, and potential name matches. `/reports/attendees.csv` exports one row per confirmed person; `/reports/invitations.csv` exports invitation and response details.

## Reviewed batches

`POST /api/admin/batches` accepts `{"round":"initial","invitationIds":[1,2]}`; rounds are `initial`, `reminder`, and `final`. It creates a draft with reviewed destination, language, template, message, link placeholder, eligibility, and exclusion reasons. Each recipient's `rendered` field shows the provider template with personalized parameters and a link placeholder. `GET /api/admin/batches/:id` inspects it. `POST /api/admin/batches/:id/confirm` queues the reviewed eligible entries; repeated confirmation is idempotent. Changed content or a conflicting initial send requires a new review. Template metadata must be available for draft creation, confirmation, and dispatch.

Inspect recipient `state`, `attemptAt`, `providerMessageId`, and `failureReason`. Accepted means accepted by the provider, not delivered. A definite failure can be requeued with `POST /api/admin/batches/:id/recipients/:invitationId/retry`. An unknown outcome must first be reconciled with `POST /api/admin/batches/:id/recipients/:invitationId/reconcile`, using `{"outcome":"accepted","providerMessageId":"..."}` or `{"outcome":"failed"}`. Only retry after determining that the earlier dispatch did not succeed.

The provider callback is `/api/webhooks/whatsapp`; the server verifies its signature before processing status events.
