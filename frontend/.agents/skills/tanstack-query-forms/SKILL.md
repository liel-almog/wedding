---
name: react-query-forms
description: Build server-backed React Query forms, preserve dirty fields during background updates, initialize drafts, submit mutations and reset after successful saves.
---

# Server-backed editing

Before editing, check the installed `@tanstack/react-query` major/minor version and existing conventions. Examples use object syntax and target v4/v5 unless stated. Do not upgrade dependencies implicitly. Adapt application-specific names and imports.

## Workflow

1. Choose a snapshot form or a live merged form. For snapshot editing, initialize the draft after data arrives (mount a child form then). Background changes will not automatically reach copied fields; choose freshness and conflict behavior explicitly.
2. For collaborative or long-lived edits, store only dirty local fields and derive untouched values from the latest query data. Track dirty presence rather than truthiness so empty strings, false and intentional null values remain valid.
3. Submit validated values or a dirty-field patch, depending on API semantics. Detect version conflicts when the backend supports them. Do not assume dirty-field patches prevent conflicts to the same field.
4. Prevent duplicate saves, keep edits after failure, and reset dirty values after confirmed success and relevant cache reconciliation. Do not reset unrelated edits made during an in-flight save.

## Example: live field overlay (v4 and v5)

```tsx
const [draft, setDraft] = useState<{ title?: string }>({})
const query = useDocument(id)
// After guarding for data availability:
const title = draft.title === undefined ? query.data.title : draft.title
// In the input's change handler:
// setDraft(previous => ({ ...previous, title: nextTitle }))
```

Use explicit dirty metadata for fields where undefined is meaningful. Reset or scope draft state when entity ID changes (e.g. keyed form). Preserve the app's form library conventions and accessible error display.

## Verify

Check slow initial load, empty values, server refresh of untouched fields, local changes surviving refresh, validation failure, mutation failure, success and entity navigation. For conflicting server updates, provide the application's conflict resolution UX.

## Sources

- [14: React Query and Forms](https://tkdodo.eu/blog/react-query-and-forms)
- [Official v4 documentation](https://tanstack.com/query/v4/docs/framework/react/community/tkdodos-blog)
- [v5 migration guide](https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5)
