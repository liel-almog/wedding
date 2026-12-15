---
name: react-query-realtime
description: Integrate WebSocket, SSE or subscription events with React Query using targeted invalidation, immutable cache updates, reconnect synchronization and subscription cleanup.
---

# Real-time synchronization

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

1. Keep normal HTTP-backed queries as the baseline snapshot mechanism. Own a subscription at an appropriate session/provider boundary and dispose it when that scope changes.
2. Validate messages and map resource identifiers to existing key factories. Prefer targeted invalidation when event data is incomplete or affects sorting, filtering, counts or pagination.
3. For complete canonical updates, use immutable `setQueryData`; for compatible existing collections use `setQueriesData` with a narrow prefix and correctly typed updater. Do not manufacture partial cache entries or patch incompatible shapes.
4. Decide how to recover after reconnect or missed/out-of-order events. Revalidate impacted data on reconnect; use server versions or event IDs when the protocol supports them. Long freshness windows only make sense with a dependable synchronization strategy.
5. Avoid subscribing multiple times accidentally; handle identity changes and prevent events from a previous tenant/session reaching current cache entries.

## Example (v4 and v5)

```ts
function handleInventoryEvent(client: QueryClient, event: InventoryEvent) {
  // event has already been validated for the current session
  if (event.type === 'item.changed') {
    void client.invalidateQueries({
      queryKey: ['inventory', 'detail', event.itemId], exact: true,
    })
    void client.invalidateQueries({ queryKey: ['inventory', 'list'] })
  }
}
```

For high-rate events, consider batching or coalescing invalidations based on measured request volume. Do not assume WebSocket delivery guarantees.

## Verify

Test events while a view is open and closed, reconnection, invalid messages, duplicates, cleanup, and changes affecting list membership. Check that a subsequent fetch reconciles the authoritative server state.

## Sources

- [7: Using WebSockets with React Query](https://tkdodo.eu/blog/using-web-sockets-with-react-query)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
