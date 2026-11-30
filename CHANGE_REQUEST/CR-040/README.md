# CR-040: Replace QStack with Private Document Assistant (RAG) & Refactor Project Showcase

## Title
Replace QStack with Private Document Assistant (RAG) and split reusable project showcase and architecture diagram components

## Description
Replaced the QStack portfolio entry with **Private Document Assistant (RAG)** (sourced from `C:\Users\Vyshnav P C\Desktop\Private Document Assistant (RAG)` / `https://github.com/vyshn4v/PageTurner`) while refactoring the Projects section to follow SOLID, DRY, and modern web accessibility principles:
1. Updated `src/data/projects.ts` to replace `qstack` with `private-document-assistant` (`status: 'completed'`, GitHub repository link, verified 10-item tech stack, factual implementation bullets, and 4-layer `ArchitectureBlueprint` covering Nx React/NestJS security gate, serverless Deno Edge Function ingestion, Evaluator-Optimizer RAG loop over SSE, and tenant-isolated PostgreSQL `pgvector` + Terraform IaC).
2. Extracted `src/components/Projects/ArchitectureSurface.tsx` (replacing both `QStackArchitectureMap.tsx` and `YohoAgentSurface.tsx`) using a clean icon lookup map, semantic `<figure>`/`<figcaption>` markup, decorative `aria-hidden="true"` icons, and defensive empty/missing data guards.
3. Extracted `src/components/Projects/ProjectShowcaseRow.tsx` so `src/components/Projects/Projects.tsx` renders all projects uniformly without duplicating row JSX.
4. Updated `src/components/Projects/Projects.css` to replace `.qstack-*` selectors with semantic `.arch-*` styles, move layer/badge tones out of inline styles via `data-tone`, style `.project-status-badge.completed`, and add `:focus-visible` outlines and `prefers-reduced-motion` support.
5. Updated the `<noscript>` fallback in `index.html` and added regression/unit tests in `tests/projects-showcase.test.mjs`.

## Date
2026-11-30

## File Location
- `src/data/projects.ts`
- `src/components/Projects/ArchitectureSurface.tsx`
- `src/components/Projects/ProjectShowcaseRow.tsx`
- `src/components/Projects/Projects.tsx`
- `src/components/Projects/Projects.css`
- `src/components/Projects/index.ts`
- `src/components/Projects/QStackArchitectureMap.tsx` (removed)
- `src/components/Projects/YohoAgentSurface.tsx` (removed)
- `index.html`
- `tests/projects-showcase.test.mjs`
