---
name: react-query-cache-seeding
description: Reduce loading spinners with React Query initialData, placeholderData, initialDataUpdatedAt, prefetching and safe list-to-detail cache seeding.
---

# Seed the cache without inventing server data

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Choose the mechanism

- `initialData`: a complete valid resource snapshot to initialize a missing cache entry; it is shared by observers. Carry the source timestamp when copying from another query.
- `placeholderData`: temporary observer-only representation, not an authoritative cache write. Render `isPlaceholderData` appropriately, especially before enabling edits.
- `prefetchQuery`: start likely-needed work before rendering, e.g. link intent, or in a route boundary. Use matching key, function and freshness policy. It is not an error-propagating loader API.
- `setQueryData`: seed or update explicitly from authoritative data; avoid overwriting newer detail records with older list data.

## Example (v4 and v5)

```ts
function useAsset(id: string) {
  const client = useQueryClient()
  const listKey = ['assets', 'list'] as const
  return useQuery({
    queryKey: ['assets', 'detail', id],
    queryFn: () => fetchAsset(id),
    staleTime: 60_000,
    initialData: () => client.getQueryData<Asset[]>(listKey)
      ?.find(asset => asset.id === id),
    initialDataUpdatedAt: () => client.getQueryState(listKey)?.dataUpdatedAt,
  })
}
```

Use this only when list items contain the full detail schema. Otherwise use a preview model or a type-compatible placeholder explicitly. If no matching item exists, return undefined. Never use `[]` or `{}` merely to suppress loading indicators.

## Verify

- Old seed data still revalidates when stale; a newly mounted observer does not overwrite an existing cache record.
- Placeholder content is not saved as real server data and disappears if its request fails.
- Prefetching avoids redundant requests within freshness policy; list-to-detail push seeding does not create excessive unused entries.
- When keeping previous page data, v4 uses `keepPreviousData: true`; v5 uses `placeholderData: keepPreviousData` and different status/timestamp semantics.

## Sources

- [9: Placeholder and Initial Data in React Query](https://tkdodo.eu/blog/placeholder-and-initial-data-in-react-query)
- [17: Seeding the Query Cache](https://tkdodo.eu/blog/seeding-the-query-cache)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
