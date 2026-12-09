# Frontend guidance

## Development server

The server is already running at `http://localhost:3000`. Do not start or restart it.

DO NOT change the __root.tsx or main.tsx unless you are making a major refactoring.

## Styling

- Use the DESIGN.md when making styling decisions.
- Create as few CSS classes as possible. Use Tailwind as much as you can.
- Use Tailwind utilities for component styling by default. Use a component's own `.module.scss` file when custom styles provide clearer or necessary behavior.
- Define color values in named CSS custom properties. Reuse the existing variable or a utility backed by it wherever the color is needed. Keep each literal color value in one place.

<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:

- Run `npm exec --no -- intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `npm exec --no -- intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.

<!-- intent-skills:end -->

## Authentication

Everything depends on clerk, make sure clerk is loaded.

## Validations and types

- Use zod as the validation library
- Create enums as objects and extract the keys and the values

## Components

- When a component takes props, declare an `interface` named after the component plus `Props`, such as `SiteHeaderProps` for `SiteHeader`.
