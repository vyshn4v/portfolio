# CR-046: Redesign Side Section Navigator to Precision Editorial Spine Rail

## Title
Replace the sideways vertical pill navigator with a desktop Tick Spine Rail and mobile Circular Progress-Ring drawer

## Description
Redesigned the fixed right-side `SectionNav` component to remove sideways rotated text (`writing-mode: vertical-rl`), add real scroll-progress visualization, allow one-click jumping on desktop, and improve semantics and accessibility while reusing the CR-045 Architectural Slate, Deep Teal, and Signal Orange design tokens:
1. Updated `src/components/SectionNav/SectionNav.tsx`:
   - Replaced `<aside>` + `<div role="button">` + `<button>` items with semantic `<nav aria-label="Page sections">` and fragment anchor links (`<a href="#...">`) for all 8 sections.
   - Added a desktop compact counter (`01/08`), bottom-of-page scrollspy clamping so `#contact` activates reliably, native `animation-timeline: scroll()` feature detection with `useScrollProgress()` fallback, and a mobile circular SVG progress-ring trigger button (`44×44px`) opening a frosted section sheet with `Escape` key and outside-click dismissal.
2. Rewrote `src/components/SectionNav/SectionNav.css`:
   - Desktop (`> 900px`): minimal hairline vertical scroll-progress track with 8 horizontal ticks (`28×28px` hit targets); hovering or focusing the rail smoothly reveals frosted-glass section label chips (`#0B1220` active pill with `#FB923C` index and `#F8FAFC` label).
   - Mobile (`<= 900px`): compact circular SVG progress-ring button and frosted popover sheet.
   - Added progressive-enhancement `scroll-target-group: auto` paired safely via `:is(:target-current, .target-current)`, `animation-timeline: scroll(root block)` inside `@supports`, `prefers-reduced-motion`, and `@media (forced-colors: active)` safeguards.
3. Added regression tests in `tests/section-nav.test.mjs`.

## Date
2027-01-01

## File Location
- `src/components/SectionNav/SectionNav.tsx`
- `src/components/SectionNav/SectionNav.css`
- `tests/section-nav.test.mjs`
- `CHANGE_REQUEST/CR-046/README.md`
