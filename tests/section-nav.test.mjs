import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a clear error message if reading fails.
 */
function readProjectFile(relativePath) {
  try {
    return readFileSync(resolve(process.cwd(), relativePath), 'utf8');
  } catch (error) {
    throw new Error(
      `Unable to read "${relativePath}": ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

describe('SectionNav tactile icon dock & mobile bottom-sheet chapter guide', () => {
  const sectionsTs = readProjectFile('src/components/SectionNav/sections.ts');
  const tsx = readProjectFile('src/components/SectionNav/SectionNav.tsx');
  const css = readProjectFile('src/components/SectionNav/SectionNav.css');

  it('defines all 8 chapters with icons and subtitles in a shared data module', () => {
    for (const id of ['hero', 'about', 'experience', 'projects', 'skills', 'philosophy', 'certifications', 'contact']) {
      assert.ok(sectionsTs.includes(`id: '${id}'`), `Expected chapter "${id}" in sections.ts`);
    }

    const subtitleMatches = sectionsTs.match(/subtitle:\s*'[^']+'/g) || [];
    assert.equal(subtitleMatches.length, 8, 'Every chapter should include a descriptive subtitle');
    const iconMatches = [...sectionsTs.matchAll(/icon:\s*(?!LucideIcon\b)([A-Z][a-zA-Z]+)/g)].map(
      (match) => match[1]
    );
    assert.equal(new Set(iconMatches).size, 8, 'Every chapter should map to a distinct Lucide icon');
  });

  it('renders a unified desktop dock with pin toggle, scroll-to-top, and spring active pill', () => {
    assert.match(tsx, /<nav[\s\S]*?aria-label="Page sections"/, 'Desktop dock should use semantic <nav>');
    assert.match(tsx, /layoutId=\{prefersReducedMotion \? undefined : 'chapter-dock-active-pill'\}/, 'Active indicator should glide via layoutId when motion is allowed');
    assert.match(tsx, /aria-pressed=\{isPinned\}/, 'Pin toggle should expose aria-pressed state');
    assert.match(tsx, /scrollToPageTop/, 'Dock should include integrated scroll-to-top control');
    assert.match(tsx, /href=\{`#\$\{item\.id\}`\}/, 'Chapter rows must be real fragment anchor links');
    assert.match(tsx, /aria-current=\{isActive \? 'true' : undefined\}/, 'Active row must set aria-current');
  });

  it('uses a native modal <dialog> bottom sheet on mobile with 2-column card grid', () => {
    assert.match(tsx, /<dialog[\s\S]*?className="chapter-sheet-dialog"/, 'Mobile chapter guide should use native <dialog>');
    assert.match(tsx, /dialog\.showModal\(\)/, 'Mobile sheet should open with showModal() for top-layer inert backdrop');
    assert.match(css, /\.chapter-sheet-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,/s, 'Mobile sheet should render a 2-column touch-friendly grid');
    assert.match(css, /\.chapter-mobile-pill\s*\{[^}]*left:\s*14px;\s*bottom:\s*14px;/s, 'Mobile pill should sit bottom-left opposite Meet Yoho');
    assert.match(css, /min-block-size:\s*46px;/, 'Mobile pill should exceed 44px touch target height');
  });

  it('enforces scrollspy, scroll-progress animation, reduced-motion, and forced-colors safeguards', () => {
    assert.match(css, /scroll-target-group:\s*auto;/, 'Chapter list should opt into scroll-target-group');
    assert.match(css, /:is\(:target-current,\s*\.target-current\)/, 'Must guard :target-current inside :is()');
    assert.doesNotMatch(css, /(?<!:is\():target-current,\s*\.target-current/, 'Must not use unguarded :target-current comma list');
    assert.match(css, /@supports\s*\(animation-timeline:\s*scroll\(\)\)/, 'Scroll progress bars should feature-detect animation-timeline');
    assert.match(css, /animation:\s*dockProgressY auto linear;\s*animation-timeline:\s*scroll\(root block\);/, 'animation-timeline must follow animation shorthand');
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Must respect prefers-reduced-motion');
    assert.match(css, /@media\s*\(forced-colors:\s*active\)/, 'Must safeguard borders in forced-colors mode');
    assert.doesNotMatch(css, /writing-mode:\s*vertical-rl/, 'Must never revert to rotated sideways text');
  });
});
