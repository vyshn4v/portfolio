# CR-044: Remove LixerLab from Footer Services Section

## Title
Remove the LixerLab consultancy card from the footer Services section

## Description
Removed the LixerLab consultancy promotional card from the **Services** column in the site footer while preserving the list of offered engineering services:
1. Updated `src/components/Footer/Footer.tsx` to remove the `lixerLabLink` lookup, unused `Sparkles` icon import, and `.footer-agency-card` markup.
2. Updated `src/components/Footer/Footer.css` to delete the now-unused `.footer-agency-card` and `.agency-*` style rules.
3. Added regression tests in `tests/footer-services.test.mjs` verifying LixerLab markup/styles are gone and all five service list items remain.

## Date
2027-01-01

## File Location
- `src/components/Footer/Footer.tsx`
- `src/components/Footer/Footer.css`
- `tests/footer-services.test.mjs`
- `CHANGE_REQUEST/CR-044/README.md`
