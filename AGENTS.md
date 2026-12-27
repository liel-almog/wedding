## About this project

This is a wedding website that I'm building for myself and my future wife. We are
its owners and admins, and our guests use it to view their invitation and RSVP.
Keep this in mind for every code change:

- It holds real guest data, so protect privacy and never lose or overwrite replies.
- Guests may not be technical, so guest-facing screens must be simple and work well on phones.
- It's a personal project for one wedding, so prefer simple solutions over
  building for scale or multiple couples.

## Rules that must keep working

- Any user with a valid Clerk session is an admin, so sign-in stays invitation-only.
- After the RSVP cutoff, guests can only cancel attendance or remove their companion. The cutoff is configured in code (`backend/internal/configs/wedding.go`) and is either a number of hours before the wedding, such as 72, or a fixed time, such as the start of March 8.
- Admins can still edit replies after that cutoff.
- RSVP updates check the invitation's revision so that stale edits are rejected.

## Working in this repo

- Before writing custom code, check whether the existing code or library defaults already meet the requirement. Use the defaults when they do. Only customize what is missing.
- Do not add comments above code unless necessary. Only comment on what the code
  cannot show by itself, such as why something unexpected is done.
- Read code from the local checkout, not through the GitHub MCP. The local files
  may have changes that aren't on GitHub yet. Use the MCP for GitHub things such
  as pull requests, issues and CI results.
- Before changing code, check for a relevant skill and follow it:
  - `.agents/skills/`: Clerk and general skills
  - `backend/.agents/skills/`: Go skills
  - `frontend/.agents/skills/`: React, TanStack and CSS skills
- Also read the `AGENTS.md` in `backend/` or `frontend/` before changing files there.
