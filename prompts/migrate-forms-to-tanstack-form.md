# Prompt: move all form logic to TanStack Form

You are the **orchestrator**. Move every form in `frontend/` to **TanStack Form** (`@tanstack/react-form`, already in `package.json`) by delegating to subagents with the Agent tool. Do not write the code yourself. Plan, delegate, gather results, and make the final call.

## Product context (read first)

This is a wedding site for one couple. It holds real guest data and guests are not technical, so guest-facing screens must be simple and work well on phones. Follow `/AGENTS.md` and `/frontend/AGENTS.md`. The rules that matter most here:

- Never lose or overwrite a reply. A failed submit must keep what the user typed. Reset the form only after a confirmed success.
- RSVP updates carry the invitation revision, and stale edits are rejected. After the RSVP cutoff, guests can only cancel attendance or remove their companion. Admins can still edit.
- Prefer the simplest solution. Do not build for multiple couples or for scale.
- Do not touch `__root.tsx` or `main.tsx`. Do not start or restart the dev server, which is already running at `http://localhost:3000`.
- Do not commit or push. Do not add dependencies beyond `@tanstack/react-form`, which is already added.
- Never log guest data and never put it in URLs.

Design follows the GitHub issues, so read these with the GitHub MCP before designing anything:

- #8 Guest form (this branch, `8-guest-form`)
- #13 Guest invitation and RSVP page
- #10 Edit invitations and record RSVPs from the dashboard
- #26 Plus one
- #11 Concurrent edits

If GitHub access fails, stop and ask. Do not design from assumptions.

## Current state

- The only form today is `frontend/src/pages/NewGuestPage.tsx`. It uses `FormData`, a manual `createGuestSchema.safeParse`, `useState` for errors, and a `useRef` double-submit guard. It posts through `createGuestMutation()` in `src/features/guests/mutations.ts`.
- `LoginPage` uses Clerk's UI. It is not a form to migrate.
- Zod 4 schemas live in `src/models/guest.model.ts` and `src/utils/zodValidation.ts`. Error messages are Hebrew. Enums are objects whose keys and values are extracted.
- The RSVP form (#13) and the dashboard edit form (#10) are coming. They will need a nested companion object, possibly arrays, and revision-conflict handling. The shared form layer must be ready for them without inventing endpoints or UI that don't exist yet.

## Target

A small, headless, accessible form layer built on TanStack Form, with `NewGuestPage` fully migrated to it. The layer must show all of these:

1. **Typed form and field APIs.** Use `formOptions` and `createFormHook` with `createFormHookContexts` (`useAppForm`, `withForm`, `withFieldGroup`). Field names are type-checked, including deep paths such as `companion.name` and `items[0].name`. No `any`. No `as` casts on form values.
2. **Zod 4 through Standard Schema.** Pass the existing schemas straight to `validators`. Do not use an adapter and do not copy rules into field validators. Field-level validators reuse `schema.shape.*`. Form values use the schema's **input** type. Submit parses to the **output** type. Handle the existing `affiliation: ''` placeholder, the defaults, and the `'' -> null` transforms in a typed way.
3. **Synchronous and debounced async validation.** Sync validators run `onChange` or `onBlur`, and the rest of the time they run on submit. Async validators use `onChangeAsync` with `onChangeAsyncDebounceMs` and honor the abort `signal`. No backend route exists for duplicate phone numbers, and none may be created now. Do not add one, do not call a fake endpoint, and do not wire async validation into `NewGuestPage`. Instead, the kit supports async validators generically: the field helpers accept `onChangeAsync` and `onChangeAsyncDebounceMs` and pass the abort `signal` through. Prove the async path, including debounce and abort, only in the typecheck fixture and in a local, temporary check that uses an injected function. Remove that check before finishing.
4. **Deeply nested object and array fields.** The kit must support `mode="array"` fields (`pushValue`, `removeValue`) and nested objects, with the correct keys and error paths. Prove it with a typecheck-only fixture such as `*.typecheck.ts`, using `// @ts-expect-error` for bad paths. Do not ship demo UI or routes.
5. **Granular subscriptions.** Read state through `form.Subscribe` with a `selector`, or `useStore(store, selector)`. Never subscribe to the whole form store and never read `form.state` during render. For example, the submit button selects only `canSubmit` and `isSubmitting`, and a field error selects only that field's `meta.errors`. Typing in one field must not re-render the others.
6. **Server errors.** Map backend field errors into the form's field errors. Show a form-level error in a `role="alert"` region. Keep all values on failure, and keep the existing success `role="status"` message.
7. **Submit behavior.** Block double submits through the form state, so no manual `useRef`. On an invalid submit, focus the first invalid field. Disable the form while submitting. Keep the existing `autoComplete` values, `dir="auto"` on free text, the phone help text, and 44px (`min-h-11`) touch targets.

## Headless and accessible controls

- Build small product-specific controls in `src/components/form/`: text, textarea, native select, checkbox, a field-error component, a submit button, a form-status component, and an array-row helper. Native `select` stays, because it is best on phones.
- Controls get their label, description, and error through context. Generate ids with `useId` and wire `htmlFor`, `aria-describedby`, `aria-invalid`, and `aria-required`.
- Show a field's errors only after it is touched or after a submit attempt. Show an `aria-busy` state during async validation.
- Group related fields with `fieldset` and `legend`. Array add and remove buttons need names such as "Remove companion 1", and focus must move sensibly after a removal.
- Use logical Tailwind utilities (`ms-`, `ps-`, `text-start`) so Hebrew RTL works.
- Every component with props declares an `interface <Component>Props`.

## Styling

Use Tailwind with `frontend/DESIGN.md` and the tokens in `src/design-tokens.css`. Reuse the current control look (`rounded-field`, `border-control-border`, `bg-canvas`, `text-danger`, the `layout-*` spacing). Create as few CSS classes as possible. Use a `.module.scss` only if Tailwind can't do it. Put no literal colors in components. Define each color once as a named custom property.

## Before any code

Run `npm exec --no -- intent list` in `frontend/` and load any matching skills, including any TanStack Form skill. Read the skills in `frontend/.agents/skills/`: `css`, `web-design-guidelines`, `vercel-react-best-practices`, `tanstack-query-mutations`. Record the baseline output of `npx tsc --noEmit`, `npm run lint`, and `npm run check`, so existing failures aren't blamed on the new work.

## Phases and agents

**Phase 0: recon (parallel, read-only `Explore` agents).**

- R1 Frontend: the forms, the UI primitives, the tokens, `DESIGN.md`, the mutation and service layer, and how server errors reach the UI.
- R2 Backend contract: the guest create endpoint and its validation and error response shape, any RSVP, companion, or revision contract.
- R3 TanStack Form: the installed version's real API from `node_modules/@tanstack/*form*` types and docs, covering `createFormHook`, array fields, async debounce, listeners, `onSubmitInvalid`, and server-error mapping. Do not rely on memory.

**Phase 1: design (one `Plan` agent).** Use R1 to R3 to produce:

- the file layout and the public API of the kit
- the form-value types and the schema or option wiring
- an ownership table that gives each file to exactly one builder

You approve this contract before any builder starts.

**Phase 2: build (parallel `general-purpose` agents with disjoint files).**

- B1 Kit core: `src/components/form/*`, the hook and context setup, and the controls.
- B2 Guest form definition: `formOptions`, the typed values, schema wiring, and server-error mapping (no async validator for the guest form) in `src/features/guests/` and `src/models/`.
- B3 Page migration: `NewGuestPage.tsx`. Start after B1 and B2 publish their signatures. Delete the old `FormData`, `useState`, and `useRef` logic.
- B4 Type fixtures: the nested and array `*.typecheck.ts` cases, with `@ts-expect-error` for invalid paths and value types.

Each builder runs `tsc` and `eslint` on its own files before reporting. Builders report file paths and any contract deviation.

**Phase 3: validation (parallel, read-only, fresh-context agents that did not write the code).**

- V1 Types and validation: a clean `tsc --noEmit` with no new errors against the baseline. Look for `any`, `as` casts, and `@ts-ignore`. Check that schemas drive all validation with no duplicated rules, and that invalid paths fail to compile.
- V2 Accessibility, mobile, and design: drive the page at `localhost:3000` through the browser tools (load the relevant skill first). Check 375px width, keyboard-only use, focus order, error announcements, accessible names, RTL, and 44px targets. Check compliance with `DESIGN.md`, Tailwind-first styling, and token-only colors.
- V3 Behavior and data safety: values survive a failed submit. Reset happens only after success. No double submit. Server field errors land on the right field. The kit's async validation is debounced and aborts stale requests, as shown by the injected-function check. The first invalid field is focused. No guest data is logged. The behavior matches the old page.
- V4 Subscriptions: show with render counters or `<Profiler>` that typing in one field re-renders only that field and the subscribed parts. Remove all instrumentation afterwards.

Each validator returns a list of findings, each with `file:line`, severity, and evidence. A validator reports. It does not fix.

**Phase 4: fix loop.** Send the findings to the owning builder. Re-run the failed validators. Allow at most two rounds, then report anything still open instead of hiding it.

## Done when

All of these pass, and you show the actual command output:

- `npx tsc --noEmit` shows no errors beyond the baseline.
- `npm run lint` is clean for changed files.
- `npm run check` (Prettier) is clean.
- `npm run build` succeeds.
- V1 to V4 report no open important findings.

The final message states what changed per file, what was verified and how, and what could not be verified. State that no async validator is wired into a real form because no backend route exists for one.
