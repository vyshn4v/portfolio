# CR-045: Upgrade UI/UX Color Palette to Architectural Slate, Deep Teal & Signal Orange

## Title
Centralize and upgrade portfolio UI/UX color palette while keeping site structure unchanged

## Description
Refreshed the site's full UI/UX color system on the existing pure white (`#FFFFFF`) canvas and unchanged layout structure to remove muddy warm-khaki neutrals, eliminate mismatched dark blacks, harmonize with the `Vyshnav PC` logo and Yoho ghost mascot, and achieve WCAG AA (>= 4.5:1) contrast across text, buttons, badges, and dark diagrams:
1. Centralized Tier 1–3 semantic tokens in `src/styles/variables.css`: Architectural Slate neutrals (`#F4F6F8`, `#E2E8F0`, `#CBD5E1`, `#64748B`, `#0F172A`, `#475569`, `#526071`), unified obsidian dark panel surfaces (`#0B1220`, `#111B2E`), Deep Teal accents (`#0F766E`, `#0D9488`, `#2DD4BF`), Signal Orange accents (`#EA580C`, `#C2410C`, `#9A3412`, `#FB923C`), and semantic status colors.
2. Defined the previously missing `--color-teal-light` token used by `Projects.css`, restoring intended cyan-teal highlights in architecture blueprints.
3. Added `::selection` styling, stronger `:focus-visible` ring contrast, lowered grain opacity, and `@media (forced-colors: active)` overlay protection in `src/styles/globals.css`, plus progressive-enhancement `--in-oklab` gradient interpolation.
4. Migrated all component stylesheets and inline SVG/status references (`Navigation`, `SectionNav`, `Hero`, `Marquee`, `About`, `Experience`, `Projects`, `Skills`, `Philosophy`, `Certifications`, `Contact`, `Footer`, `Preloader`, `Blob`, `AIChat`, `OtpWidget`, `ScheduleFormWidget`, `DomainScannerSurface`, `ArchitectureSurface`, and `src/data/projects.ts`) off hardcoded legacy colors.
5. Replaced the muddy blurred orange glow on the dark Contact panel with layered subtle radial gradients over `#0B1220`.
6. Added regression and WCAG contrast tests in `tests/ui-ux-colors.test.mjs`.

## Date
2027-01-01

## File Location
- `src/styles/variables.css`
- `src/styles/globals.css`
- `src/data/projects.ts`
- `src/components/Navigation/Navigation.css`
- `src/components/SectionNav/SectionNav.css`
- `src/components/Hero/Hero.css`
- `src/components/Marquee/Marquee.css`
- `src/components/About/About.css`
- `src/components/Experience/Experience.css`
- `src/components/Projects/Projects.css`
- `src/components/Projects/ArchitectureSurface.tsx`
- `src/components/Projects/DomainScannerSurface.tsx`
- `src/components/Skills/Skills.css`
- `src/components/Philosophy/Philosophy.css`
- `src/components/Certifications/Certifications.css`
- `src/components/Contact/Contact.css`
- `src/components/Footer/Footer.css`
- `src/components/Preloader/Preloader.css`
- `src/components/Preloader/Preloader.tsx`
- `src/components/Blob/Blob.css`
- `src/components/Blob/Blob.tsx`
- `src/components/AIChat/AIChat.css`
- `src/components/AIChat/OtpWidget.css`
- `src/components/AIChat/ScheduleFormWidget.css`
- `tests/ui-ux-colors.test.mjs`
- `CHANGE_REQUEST/CR-045/README.md`
