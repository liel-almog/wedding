---
name: react-query-offline
description: Implement or troubleshoot offline React Query behavior, networkMode, paused requests, persisted cache and resumable mutations.
---

# Offline behavior

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Choose the mode

- `online` (default): network-required work pauses when the library considers the client offline.
- `always`: work can execute without connectivity, e.g. local asynchronous storage; do not use to conceal network failures.
- `offlineFirst`: permit the first attempt (e.g. service-worker/HTTP cache); pause retries when offline.

Inspect `fetchStatus` (`idle`, `fetching`, `paused`) independently from whether data exists. Show cached content when valid and communicate offline or queued states instead of showing an indefinite spinner. A network status flag is not proof the backend is reachable.

## Example (v4 and v5)

```ts
const reportQuery = useQuery({
  queryKey: ['reports', reportId],
  queryFn: () => readLocalReport(reportId),
  networkMode: 'always',
})
```

## Persistence workflow (additional engineering safeguards)

If durable offline reads/writes are required, verify the installed persistence adapter docs. Configure a storage lifetime, schema/version buster and identity isolation. Keep sensitive cache data out of insecure storage. For persisted paused mutations, register a default mutation function for the matching mutation key before hydration/resume because functions are not serialized. Resume after successful restoration and connectivity as appropriate. Ensure server-side idempotency or another duplicate-write strategy before replaying consequential operations.

## Verify

Simulate offline cold start, cached reads, losing connectivity mid-request, reconnect, application restart and replay. Distinguish queued from confirmed writes; check logout/account switch removes or isolates stored data. Do not claim offline persistence exists merely because networkMode is configured.

## Sources

- [13: Offline React Query](https://tkdodo.eu/blog/offline-react-query)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
