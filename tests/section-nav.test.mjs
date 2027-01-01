import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a contextual error if reading fails.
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

describe('SectionNav minimal dot rail & mobile bottom-sheet list', () => {
  const tsx = readProjectFile('src/components/SectionNav/SectionNav.tsx');
  const css = readProjectFile('src/components/SectionNav/SectionNav.css');

  it('keeps the implementation minimal with all 8 semantic section anchor links', () => {
    assert.equal(
      existsSync(resolve(process.cwd(), 'src/components/SectionNav/sections.ts')),
      false,
      'Extra sections.ts metadata file should be removed in minimal design'
    );
    assert.doesNotMatch(tsx, /framer-motion/, 'Minimal dot rail should not depend on framer-motion');
    assert.doesNotMatch(tsx, /Pin|isPinned|chapter-dock/, 'Heavy dock chrome should be removed');
    assert.doesNotMatch(css, /writing-mode:\s*vertical-rl/, 'Must not rotate text vertically');

    for (const id of ['hero', 'about', 'experience', 'projects', 'skills', 'philosophy', 'certifications', 'contact']) {
      assert.ok(tsx.includes(`id: '${id}'`), `Expected section "${id}" in SECTIONS list`);
    }

    assert.match(tsx, /<nav[\s\S]*?aria-label="Page sections"/, 'Desktop rail must use semantic <nav>');
    assert.match(tsx, /href=\{`#\$\{item\.id\}`\}/, 'Links must use real fragment identifiers');
    assert.match(tsx, /aria-current=\{isActive \? 'true' : undefined\}/, 'Active item must expose aria-current');
  });

  it('uses a single hover tooltip per dot and native <dialog> minimal list on mobile', () => {
    assert.match(css, /\.section-dots-link:hover \.section-dots-tooltip/, 'Only hovered/focused dot should reveal its label');
    assert.match(tsx, /<dialog[\s\S]*?className="section-mobile-dialog"/, 'Mobile sheet should use native <dialog>');
    assert.match(tsx, /dialog\.showModal\(\)/, 'Mobile sheet should open as a top-layer modal');
    assert.match(css, /min-inline-size:\s*28px;/, 'Dot hit targets must exceed 24px');
    assert.match(css, /min-block-size:\s*44px;/, 'Mobile chip must meet 44px touch height');
  });

  it('keeps progressive-enhancement scrollspy, scroll progress, reduced motion, and forced colors', () => {
    assert.match(css, /scroll-target-group:\s*auto;/, 'Should enable scroll-target-group on dot list');
    assert.match(css, /:is\(:target-current,\s*\.target-current\)/, 'Must guard :target-current inside :is()');
    assert.doesNotMatch(css, /(?<!:is\():target-current,\s*\.target-current/, 'Must not use unguarded :target-current comma list');
    assert.match(css, /@supports\s*\(animation-timeline:\s*scroll\(\)\)/, 'Scroll progress thread should feature-detect animation-timeline');
    assert.match(css, /animation:\s*sectionDotsScrollFill auto linear;\s*animation-timeline:\s*scroll\(root block\);/, 'animation-timeline must follow animation shorthand');
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Must respect prefers-reduced-motion');
    assert.match(css, /@media\s*\(forced-colors:\s*active\)/, 'Must safeguard colors in forced-colors mode');
  });
});
