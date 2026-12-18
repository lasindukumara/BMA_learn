<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project conventions

- This is a Next.js App Router application using React, TypeScript, Redux Toolkit, Tailwind CSS, and MUI. Route and page code lives under `src/app/`; shared UI, state, hooks, and utilities live in their existing `src/` directories.
- Before changing a feature, inspect nearby components and follow their established data flow, styling, and naming patterns. Keep changes scoped to the requested behavior.
- Preserve existing route URLs, API contracts, authentication and authorization behavior, and localization patterns.
- Reuse existing Redux slices, hooks, API utilities, and shared components where appropriate instead of introducing parallel implementations.
- Follow the installed Next.js documentation and current APIs, as described above; do not assume conventions from older Next.js versions.
- Avoid editing generated files such as `next-env.d.ts` and `tsconfig.tsbuildinfo` unless explicitly required.

## Validation

- Run `npm run lint` for lint validation.
- Run `npm run build` when a production build is needed to validate changes.
