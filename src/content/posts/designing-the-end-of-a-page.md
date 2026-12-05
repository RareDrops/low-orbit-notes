---
title: Designing the End of a Page
description: Why fake confetti and dead-end footers fail the same moment, and the small closing section I wired up at the bottom of every post here.
publishedAt: 2026-12-05
tags:
  - ux
  - notes
draft: false
---

Finishing the first post on this site felt oddly abrupt: the prose ended, a thin rule appeared, and then `© 2026 RareDrops`. Meanwhile, `← Back to all notes` sat stranded back above the headline.

Most websites fumble the bottom of a flow in one of two opposite ways. Consumer apps love tossing confetti the second you submit a sign-up form—before the product has actually done anything useful for you. Minimalist technical blogs do the reverse: you read an entire essay, hit the end, and drop straight onto a bare copyright line with nowhere to go.

## Two ways to miss the Peak-End moment

Peter Ramsey's Built for Mars teardowns frame this cleanly (most of his UX Bites are consulting observations rather than controlled lab trials, so they work best as practical design hypotheses rather than rules carved in stone). In his Chase Bank teardown, he puts it bluntly: *nobody wants their bank to behave like Duolingo*. Firing balloons after account creation celebrates the company's funnel milestone instead of the user's finished job.

On a blog, the mirror mistake happens at the real finish line. Under the Peak-End Rule, people judge an experience heavily by its emotional peak and how it ends. Reaching the final paragraph of an article is the actual completion moment—and sites either ambush that moment with a newsletter modal (which mostly triggers annoyance and immediate tab-closing) or leave a quiet vacuum.

Both failures ignore what the reader just finished doing.

## What I wired up here

Instead of adding pop-ups or reaction counters, I wired up a small closing band (`PostEndNav.astro`) below every article body. It handles three things at the exact point a reader runs out of text:

1. **Restores navigation where your eyes already are.** A second `← All notes` link sits on the bottom left so leaving an essay does not mean scrolling back past the title.
2. **Picks one specific next note.** At build time, `selectNextPost` in `src/features/posts/model.ts` ranks other published posts by shared tags first and `publishedAt` second. It renders one card with the actual title, summary, date, reading time, and matched tag—not a mystery `Next →` link.
3. **Puts sharing one click away.** A `Copy link` button calls `navigator.clipboard.writeText` with the canonical URL and flips inline to `Link copied` (or `Copy failed` if the browser blocks clipboard access).

None of it asks for an email address or interrupts reading on the way down.

## What I left out

It was tempting to invent a custom `nextPrompt` frontmatter field to hand-write transition hooks on every post, or to build a TF-IDF similarity scorer across Markdown bodies. Both sounded clever for about five minutes and would have turned into chores by post six. Tag overlap plus recency in about 45 lines of pure TypeScript gives a predictable pick with zero extra authoring overhead.

The zero-state matters too. When only one post is published, `selectNextPost` returns `null` and the recommendation block stays absent—no placeholder box pretending a single post is a catalog.

`pnpm check` and `pnpm build && pnpm verify` caught broken routes, console errors, and mobile overflow from day one, yet signed off on an article page whose only exit link sat stranded above the title. Green builds prove the HTML works—they say nothing about how the last scroll feels.
