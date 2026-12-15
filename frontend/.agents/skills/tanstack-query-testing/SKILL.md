---
name: react-query-testing
description: Write or review deterministic React Query tests with React Testing Library, MSW, isolated QueryClients, retries, cache invalidation and async UI assertions.
---

# Test React Query behavior

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

- Use the real QueryClient and provider; mock HTTP at the network boundary with MSW or the project's equivalent rather than mocking useQuery return objects.
- Construct a fresh client for each test, disable retry by default for predictable failures, and unmount/clear after use. Explicit per-query retry options override defaults.
- Use the installed React Testing Library version's async utilities (`findBy*`, `waitFor` with assertions). Avoid arbitrary sleeps.
- Reset server handlers between tests and fail on unexpected requests where appropriate. Do not globally suppress unexpected console errors; target expected noise only.

## Example (v4 and v5)

```tsx
function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const result = render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  )
  return { ...result, client }
}

// With an MSW handler returning an order named "Order A":
const view = renderWithQuery(<OrdersPage />)
try {
  expect(await screen.findByText('Order A')).toBeVisible()
} finally {
  view.unmount()
  view.client.clear()
}
```

Adapt imports and matchers to the existing Jest/Vitest and MSW versions. If timers cause process hangs, inspect cleanup; use `cacheTime` in v4 or `gcTime` in v5 if necessary. Do not use Infinity indiscriminately in production.

## Required scenarios

Cover success and failure; add background refresh, dependent queries, changing keys, invalidation, rollback or offline resume when the changed feature uses those behaviors. Assert visible outcomes and relevant network/cache effects rather than internal render counts.

## Sources

- [5: Testing React Query](https://tkdodo.eu/blog/testing-react-query)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
