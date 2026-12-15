---
name: react-query-typescript
description: Improve TypeScript inference and runtime data validation for React Query, remove unsafe generics and casts, and share typed query definitions.
---

# Type-safe queries

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

1. Inspect the API boundary and installed versions of TypeScript and TanStack Query.
2. Type the fetcher return value, not merely the hook. Infer query data and selector output rather than supplying partial generic arguments that lock defaults for remaining parameters.
3. Treat remote JSON as untrusted; validate it with the project's schema or parser. A type assertion or Axios generic alone does not validate a response.
4. Narrow errors with runtime checks. v4 defaults to unknown errors; v5 defaults to Error unless configured otherwise. Do not assume all failures share an HTTP response shape.
5. Preserve query-result narrowing with `query.isSuccess` and `query.data` where needed. `enabled` controls execution, not TypeScript narrowing of optional inputs.

## Example (v4 and v5)

```ts
const productSchema = z.object({ id: z.string(), price: z.number() })
type Product = z.infer<typeof productSchema>

async function fetchProduct(id: string, signal?: AbortSignal): Promise<Product> {
  const response = await fetch(`/api/products/${encodeURIComponent(id)}`, { signal })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const json: unknown = await response.json()
  return productSchema.parse(json)
}

const productConfig = (id: string) => ({
  queryKey: ['products', 'detail', id] as const,
  queryFn: ({ signal }: { signal?: AbortSignal }) => fetchProduct(id, signal),
})
const useProductPrice = (id: string) => useQuery({
  ...productConfig(id), select: product => product.price,
})
```

Use the existing schema library (Zod illustrated). In v5, prefer `queryOptions` for reusable query definitions when it benefits cache access inference; v4 can reuse plain typed option factories. Do not introduce a dependency solely for this example without checking project policy.

## Verify

Run the repository's typecheck. Check wrong-shaped JSON, optional IDs, selector output and unknown failures. Keep cache reads/writes aligned with the actual resource shape; avoid broad generic wrapper hooks unless they solve a concrete need.

## Sources

- [6: React Query and TypeScript](https://tkdodo.eu/blog/react-query-and-type-script)
- [19: Type-safe React Query](https://tkdodo.eu/blog/type-safe-react-query)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
