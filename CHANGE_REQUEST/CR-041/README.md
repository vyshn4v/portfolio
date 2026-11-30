# CR-041: Rename Portfolio RAG Project Title to PageTurner

## Title
Update the portfolio display name and slug of the Private Document Assistant (RAG) project to **PageTurner**

## Description
Updated the newly added Private Document Assistant (RAG) portfolio entry so its primary display name and identifier reflect its official project name **PageTurner**:
1. Updated `src/data/projects.ts` (`slug: 'pageturner'`, `name: 'PageTurner'`, `badgeText: 'PRIVATE DOCUMENT ASSISTANT (RAG) // NX MONOREPO'`, and `architecture.title: 'PAGETURNER // PRIVATE DOCUMENT ASSISTANT (RAG)'`).
2. Updated the `<noscript>` fallback `<article>` in `index.html` to `<h3>PageTurner</h3>`.
3. Updated unit/regression assertions in `tests/projects-showcase.test.mjs`.

## Date
2026-11-30

## File Location
- `src/data/projects.ts`
- `index.html`
- `tests/projects-showcase.test.mjs`
