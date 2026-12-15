---
name: react-query-status-errors
description: Implement React Query loading, disabled, empty, paused, success and background refresh states; handle query errors, toasts, retry policy and error boundaries.
---

# Status and error UX

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

1. Separate data availability from network activity. Preserve existing valid data during refetches and recoverable background failures; avoid replacing it with a full-page spinner or error screen.
2. For absent data, distinguish first request, blocking error, offline pause, and intentionally disabled query. Treat empty arrays, zero and false as valid data. Respect domain-specific cases where old data must not be shown (e.g. changed permissions).
3. Ensure query functions reject on unsuccessful requests (native fetch requires explicit HTTP status checks). Retry only errors that may recover.
4. Handle initial or field-specific failures locally. Use a boundary for unexpected blocking failures; v4 uses `useErrorBoundary`, v5 `throwOnError`. Wire retry/reset through the boundary integration.
5. For global background notices, prefer QueryCache-level onError rather than one callback per observer; sanitize messages and avoid duplicate notifications. Query-level callbacks exist in v4 but were removed in v5.

## Example (v4 and v5)

```tsx
const query = useOrders()
if (query.data !== undefined) {
  return <OrderList orders={query.data} refreshing={query.isFetching}
    refreshFailed={query.isError} />
}
if (query.isError) return <LoadError retry={() => void query.refetch()} />
if (query.fetchStatus === 'paused') return <OfflineNotice />
if (query.fetchStatus === 'fetching') return <Loading />
return <WaitingForInput />
```

Illustrative components are application-specific. v4 `isInitialLoading` corresponds to v5 `isLoading`; v4 `isLoading` corresponds to v5 `isPending`. These flags are not interchangeable.

## Verify

Exercise cold load, cached refresh, initial error, failed refresh with data, empty success, disabled query, offline pause and retry recovery. Ensure errors are announced accessibly and not repeated for every observer.

## Sources

- [4: Status Checks in React Query](https://tkdodo.eu/blog/status-checks-in-react-query)
- [11: React Query Error Handling](https://tkdodo.eu/blog/react-query-error-handling)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
