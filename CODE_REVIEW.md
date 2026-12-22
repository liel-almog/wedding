# Review a wedding project change

Review the code as a teammate who will maintain it through the wedding.
Find bugs, question design decisions, and explain what you would keep or
change. Keep the solution proportionate to a single wedding.

## Walk through the change

1. Read the root and applicable directory `AGENTS.md` files. Identify the
   intended behavior from the request, PR description, and linked issues.
2. For a PR, use GitHub for metadata and CI results. Save review discussions
   for after your first pass through the code.
3. Read code locally. Check the branch, commit, and working tree. Compare
   the PR head with the merge base of its target branch. Distinguish local
   edits from PR changes. If reviewing uncommitted work, include staged,
   unstaged, and relevant new files.
4. Inspect every changed file. Follow each affected flow through callers,
   implementations, and consumers, including unchanged code. For a guest
   form, trace a submission from the UI through validation, the API, SQL,
   and back to the message the user sees.
5. Walk through a successful request and realistic failure cases. Check
   existing tests and run relevant checks when permitted. Report anything
   you could not verify. Never install dependencies without explicit approval.
6. Write down your initial findings and questions. Then read GitHub reviews,
   inline replies, and general comments, including resolved and outdated
   threads. Note decisions, unanswered questions, and work tracked in issues.
7. Revisit each open thread against the current code. Answer the author's
   question directly. Flag a resolved topic again only if a concrete problem
   remains or new evidence changes the conclusion.

## What deserves a comment?

- **Correctness and data integrity.** Can an edit silently overwrite a newer
  RSVP? Do duplicate submissions, missing values, and failed saves produce
  the expected result? Can an existing database upgrade safely?
- **Wedding rules and privacy.** Check guest and admin permissions, the RSVP
  cutoff, revision checks, and handling of private guest data. Account for
  the project's invitation-only Clerk setup.
- **Responsibility.** Does this logic belong in the controller, DTO,
  service, or repository? Which caller would benefit from moving it?
- **Simplicity.** What does this interface, wrapper, conversion, or extra
  type accomplish today? If removing it makes the flow easier to follow,
  show how. If it protects a useful boundary, explain why you'd keep it.
- **Naming and contracts.** Would a caller reasonably infer the wrong
  behavior from a name, return type, default, or error? Check that frontend,
  backend, and database agree on required fields and allowed values.
- **User experience.** Can someone on a phone understand what happened,
  correct an error, and retry without losing their input?
- **Coverage.** Identify a specific behavior that could regress and the
  assertion that would catch it. Follow the repository's rules on tests.

## Challenge your findings

Before recommending a change, consider the strongest reason to keep the
current implementation. Weigh the benefit of your suggestion against the
complexity it adds. Drop the suggestion if you can't explain the gain.

When the author pushes back, check their argument against the requirements
and code. If you missed something, revise or withdraw the finding and explain
why. If it still holds, explain the evidence even if the author disagrees.

## Write short, useful comments

Anchor each comment to a file and line. Give the scenario, consequence, and
smallest useful change. Ask a question when intent matters. State confirmed
bugs directly. Label assumptions and say what would settle them.

Examples of the tone and level of detail to aim for:

> `BindAndValidate` binds, normalizes, and sets defaults. The controller
> still has to call `StructCtx`. Could we move validation into the helper
> so the next caller can't accidentally skip it?

> I'd keep `ToNewGuest` returning a value. It always produces a guest, and
> the service doesn't need to mutate the caller's copy.

> Have migrations 001 and 002 already run anywhere we need to preserve data?
> If so, can we add a forward migration so those databases get the new schema?

Skip personal style preferences, speculative future requirements, and
repeated comments about the same cause. Avoid generic advice like “add
tests” or “refactor this.” There is no minimum number of findings.

## Return the review

1. **New findings** — highest impact first. Mark each as blocking,
   non-blocking, or a question. Include a suggested comment ready to paste.
2. **Existing discussions** — give a recommendation and reasoning for each
   open question. Identify threads that appear resolved by the latest code.
3. **Verification** — summarize the scope, checks performed, and remaining
   uncertainties. If nothing deserves a new comment, say so plainly.

Keep the review read-only unless explicitly asked to edit code, post
comments, resolve threads, or create issues.
