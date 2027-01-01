# CR-047: Redesign Side Section Navigator to Tactile Icon Dock & Mobile Bottom Sheet

## Title
Replace bare spine ticks with a unified Tactile Icon Dock (desktop) and native `<dialog>` Bottom Sheet (mobile)

## Description
Rebuilt `SectionNav` based on UX feedback requesting a richer, more intentional UI/UX design than the bare horizontal tick rail:
1. Extracted chapter metadata into `src/components/SectionNav/sections.ts` (single source of truth with 8 distinct Lucide icons, labels, short mobile labels, and concise descriptive subtitles).
2. Rebuilt desktop `SectionNav.tsx` & `SectionNav.css` as one cohesive frosted-glass **Tactile Icon Dock** (`54px` collapsed → `264px` expanded on hover, keyboard focus, or pin toggle):
   - Icons stay pinned to the right edge so the cursor never loses the hovered target as the drawer unfolds leftward.
   - Added a Framer Motion `layoutId` spring-sliding obsidian `#0B1220` active capsule (`useReducedMotion()` aware).
   - Added header metadata (`CHAPTERS`, live `04/08 · 42%`), Pin toggle button (`aria-pressed`), horizontal & vertical scroll-progress bars (`animation-timeline: scroll(root block)` with `--scroll-progress` fallback), chapter subtitles, integrated `Back to top ↑` action, and quick `Contact` button.
3. Rebuilt mobile (`<= 900px`) navigation as a compact **bottom-left progress-ring chapter pill** (`bottom: 14px; left: 14px`, balanced opposite `Meet Yoho` on bottom-right so mid-screen text stays clear) opening a native modal **`<dialog>` Bottom Sheet** with a 2-column touch-friendly chapter card grid, native `Escape`/backdrop dismissal, and focus restoration.
4. Updated regression tests in `tests/section-nav.test.mjs`.

## Date
2027-01-01

## File Location
- `src/components/SectionNav/sections.ts`
- `src/components/SectionNav/SectionNav.tsx`
- `src/components/SectionNav/SectionNav.css`
- `tests/section-nav.test.mjs`
- `CHANGE_REQUEST/CR-047/README.md`
