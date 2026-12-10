# CR-042: Change Website Background Color to White

## Title
Switch portfolio primary background color and translucent overlays from warm off-white (`#F7F6F0`) to pure white (`#FFFFFF`)

## Description
Updated the global background design tokens, translucent overlays, and browser theme metadata so the entire portfolio renders on a clean white (`#FFFFFF`) background while keeping all text contrast and dark panels intact:
1. Updated `src/styles/variables.css` (`--color-bg: #FFFFFF`, `--color-bg-subtle: #F5F5F5`) and added a single shared `--color-bg-rgb: 255, 255, 255` token to keep translucent RGBA values DRY.
2. Replaced hardcoded off-white `rgba(247, 246, 240, ...)` values with `rgba(var(--color-bg-rgb), ...)` in `src/components/Navigation/Navigation.css`, `src/components/SectionNav/SectionNav.css`, `src/components/AIChat/AIChat.css`, and `src/components/Contact/Contact.css`.
3. Updated `<meta name="theme-color" content="#FFFFFF" />` in `index.html`.
4. Added unit/regression tests in `tests/background-theme.test.mjs` with defensive file/directory error handling.

## Date
2026-12-10

## File Location
- `src/styles/variables.css`
- `src/components/Navigation/Navigation.css`
- `src/components/SectionNav/SectionNav.css`
- `src/components/AIChat/AIChat.css`
- `src/components/Contact/Contact.css`
- `index.html`
- `tests/background-theme.test.mjs`
