---
name: react-query-keys
description: Design query key factories, fix cache collisions and refetch-with-parameters bugs, organize feature queries and invalidation, and use QueryFunctionContext safely.
---

# Query keys and declarative fetching

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

1. Inventory response-changing inputs: resource ID, scope/account, filters, sorting, page and locale where applicable. Include them in the key; never include credentials or transient request mechanics (such as AbortSignal).
2. Use serializable array keys, structured from broad resource to specific representation. Separate normal, detail and infinite query shapes. Object property order is hashed consistently; array positions matter.
3. Co-locate a typed key factory and query definitions. Derive query-function inputs from the typed key for complex queries, or keep closure inputs and keys aligned. Forward the supplied abort signal where supported.
4. Change the applied filter or ID state to change the query. `refetch()` reruns the current key; it is not a new-parameters API. For dependent queries use `enabled` plus a runtime guard (or supported version-specific alternative).
5. Invalidate the narrowest correct prefix; use `exact: true` if targeting only one entry.

## Example (v4 and v5)

```ts
const issueKeys = {
  all: ['issues'] as const,
  lists: () => ['issues', 'list'] as const,
  list: (project: string, status: string) =>
    ['issues', 'list', { project, status }] as const,
  detail: (id: string) => ['issues', 'detail', id] as const,
  infinite: (project: string) => ['issues', 'infinite', project] as const,
}

const useIssues = (project: string, status: string) => useQuery({
  queryKey: issueKeys.list(project, status),
  queryFn: ({ queryKey: [, , input], signal }) =>
    fetchIssues(input.project, input.status, signal),
})

// After a change affecting list membership:
// await client.invalidateQueries({ queryKey: issueKeys.lists() })
```

`fetchIssues` is the application's typed transport function. Keep key factories feature-local; avoid forcing every resource into a single global registry.

## Verify

- Changing any request parameter yields the intended cache entry.
- Different users or tenants cannot receive each other's cached records; clear or isolate the cache at identity transitions.
- Normal and infinite queries cannot collide. In infinite queries, pageParam manages traversal within one collection key.
- If available, run TanStack Query ESLint exhaustive-deps checks. Test prefix invalidation and a switch back to a previously cached filter.

## Sources

- [8: Effective React Query Keys](https://tkdodo.eu/blog/effective-react-query-keys)
- [8a: Leveraging the Query Function Context](https://tkdodo.eu/blog/leveraging-the-query-function-context)
- [15: React Query FAQs](https://tkdodo.eu/blog/react-query-fa-qs)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
