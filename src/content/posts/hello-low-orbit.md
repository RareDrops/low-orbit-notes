---
title: Hello, Low Orbit
description: Setting up a quiet editorial home on the web with strict boundaries, schema-checked writing, and live verification from day one.
publishedAt: 2026-12-05
tags:
  - meta
  - notes
draft: false
---

Welcome to **Low Orbit Notes** — a personal notebook for small essays, engineering field notes, and experiments built in the open.

Rather than bolting guardrails onto a messy codebase later, this site starts with a clean foundation: Markdown posts validated at the content boundary, isolated feature modules, and an automated browser verification loop.

## What lives here

- **Long-form notes** written in plain Markdown with strict frontmatter validation.
- **Zero unnecessary weight**: static HTML first, readable typography, and predictable layout rhythm.
- **Verifiable changes**: every route and interactive flow is checked in a real headless browser before landing.

> Good tools disappear into the background so writing and thinking stay effortless.

## Checking the kitchen

Everything from typechecking to boundary linting and live Chromium rendering runs through two commands:

```bash
pnpm check
pnpm build && pnpm verify
```

More notes coming soon.
