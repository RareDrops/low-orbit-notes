# low-orbit-notes

Personal blog built with Astro 7, strict TypeScript, Vanilla CSS, and an automated verification pipeline.

## Structure

- `src/content.config.ts` — Zod content collection schemas (`astro/zod`)
- `src/content/posts/` — Markdown notes
- `src/features/` — Isolated feature modules (`repository.ts` owns `astro:content` access)
- `src/lib/` — Pure, framework-agnostic utilities and unit tests
- `src/components/` & `src/layouts/` — Shared UI shells
- `src/pages/` — Static Astro routes
- `docs/feature-map.json` — Living route/selector registry for browser verification
- `scripts/verify.mjs` — Headless Chromium verification harness (`PASS` / `FAIL` / `BLOCKED`)
- `eslint/` — Custom architectural boundary rules and tests

## Commands

```bash
pnpm dev      # Start local Astro dev server
pnpm check    # Run astro check, ESLint (+ boundary checks), and Vitest
pnpm build    # Build static site into dist/
pnpm verify   # Verify built routes, selectors, reload stability, and screenshots in Chromium
```
