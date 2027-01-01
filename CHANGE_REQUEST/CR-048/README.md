# CR-048: Simplify Side Section Navigator to Minimal Dot Rail

## Title
Replace heavy icon dock with a minimal boxless 8-dot rail (desktop) and clean list bottom sheet (mobile)

## Description
Streamlined `SectionNav` in response to feedback that the icon dock (`CR-047`) had too much UI chrome:
1. Removed `src/components/SectionNav/sections.ts`, Framer Motion dependency, dock container, pin button, subtitles, percentage badge, contact CTA, and extra icons from `SectionNav`.
2. Desktop (`> 900px`): minimal boxless rail pinned to `right: 22px` with 8 refined slate dots (`#64748B`, `28×28px` click hit target), a `1px` scroll-progress thread (`animation-timeline: scroll(root block)` with `--scroll-progress` fallback), an elongated `#EA580C` active pill marker, and a single obsidian label tooltip shown strictly on the hovered/focused dot.
3. Mobile (`<= 900px`): compact bottom-left frosted chip (orange dot + short label) opening a clean single-column native `<dialog>` bottom sheet with hairline dividers and active dot marker.
4. Updated regression tests in `tests/section-nav.test.mjs`.

## Date
2027-01-01

## File Location
- `src/components/SectionNav/SectionNav.tsx`
- `src/components/SectionNav/SectionNav.css`
- `src/components/SectionNav/sections.ts` (removed)
- `tests/section-nav.test.mjs`
- `CHANGE_REQUEST/CR-048/README.md`
