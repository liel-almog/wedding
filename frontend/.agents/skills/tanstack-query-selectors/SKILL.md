---
name: react-query-selectors
description: Choose queryFn transformations, select, render-time derivation, and structural sharing; diagnose React Query re-render or selector performance problems.
---

# Transformations and subscriptions

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Decision procedure

- Prefer an API response shaped for its consumers when feasible.
- Put a shared canonical normalization in `queryFn` when every consumer needs it; this changes the cached representation.
- Use `select` for an observer-specific projection or small subscription. The underlying cached value remains unchanged.
- Derive UI-only values in rendering; memoize expensive work against actual dependencies rather than the entire query result object.

Keep selector references stable when their computation is expensive (module-level function or useCallback with real dependencies). Access only the result fields the component needs; avoid object-rest destructuring or spreading the full query result, which undermines tracked-property optimization. Keep structural sharing enabled for JSON-compatible values unless measurement shows a problem. Never mutate cached objects or arrays in place.

## Example (v4 and v5)

```ts
const selectOpenCount = (tickets: Ticket[]) =>
  tickets.filter(ticket => ticket.state === 'open').length

function useOpenTicketCount() {
  return useQuery({
    queryKey: ['tickets', 'list'],
    queryFn: fetchTickets,
    select: selectOpenCount,
  })
}
```

Another observer using the same key can access the full ticket list. `fetchTickets` must return the same canonical shape for both observers.

## Verify

- Use React Profiler before adding manual optimization.
- Check whether the component reads `isFetching`, which intentionally changes during background requests.
- Confirm irrelevant updates do not change the selected output and relevant updates still render.
- Cache writes must use the canonical data shape, not the selected output.

## Sources

- [2: React Query Data Transformations](https://tkdodo.eu/blog/react-query-data-transformations)
- [3: React Query Render Optimizations](https://tkdodo.eu/blog/react-query-render-optimizations)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
