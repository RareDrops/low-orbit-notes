Astro 7 static personal blog (`RareDrops/low-orbit-notes`) built with strict TypeScript, Vanilla CSS, Zod-validated Content Collections, and isolated feature modules under `src/features/`.

### Workflow
- Run concurrent sessions in isolated git worktrees.
- Follow user requirements strictly without silent scope expansion.
- Follow `docs/voice-and-style.md` when drafting blog posts.
- Verify UI or route changes against the built site (`pnpm build && pnpm verify`) and report the verdict (`PASS`, `FAIL`, or `BLOCKED`) with evidence; update `docs/feature-map.json` whenever routes or verified selectors change.
- Encode repeated review corrections upward into TypeScript types, ESLint rules (`eslint.config.mjs` / `eslint/feature-boundaries.mjs`), or Vitest tests rather than adding more prose here.

### Commands
- Dev server: `pnpm dev`
- Deterministic suite (`astro check`, ESLint + boundaries, Vitest): `pnpm check`
- Production build: `pnpm build`
- Live browser verification + desktop/mobile screenshots: `pnpm verify`

### Coding & Boundaries
- Validate Markdown frontmatter at the boundary in `src/content.config.ts` and adapt entries exclusively inside `src/features/<feature>/repository.ts`.
- Keep `src/lib/` pure and framework-agnostic; keep `src/components/` and `src/layouts/` decoupled from `astro:content` and feature internals.
- Never import across sibling directories in `src/features/*`.
- Format bare content dates in UTC (`src/lib/format-date.ts`) so midnight UTC timestamps never shift across timezones.
- Error messages describe the failure state, not the expected state.
- Avoid narrating comments, `any`, `@ts-ignore`, and compatibility shims; prefer the smallest root-cause change.
