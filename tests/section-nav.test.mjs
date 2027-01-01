import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

describe('SectionNav precision editorial spine rail & mobile progress ring', () => {
  const tsx = readProjectFile('src/components/SectionNav/SectionNav.tsx');
  const css = readProjectFile('src/components/SectionNav/SectionNav.css');

  it('uses semantic nav landmarks and real fragment anchor links for all 8 sections', () => {
    assert.match(tsx, /<nav[\s\S]*?aria-label="Page sections"/, 'Desktop rail should use a labeled <nav> landmark');
    assert.match(tsx, /<nav[\s\S]*?aria-label="Mobile page sections"/, 'Mobile sheet should use a distinct <nav> label');
    assert.doesNotMatch(tsx, /role="button"/, 'Should use native <button>/<a> instead of div role="button"');
    assert.doesNotMatch(tsx, /writing-mode:\s*vertical-rl/, 'Sideways vertical text pill should be replaced');
    assert.doesNotMatch(css, /writing-mode:\s*vertical-rl/, 'CSS should no longer rotate section labels vertically');

    for (const id of ['hero', 'about', 'experience', 'projects', 'skills', 'philosophy', 'certifications', 'contact']) {
      assert.ok(tsx.includes(`id: '${id}'`), `Expected section "${id}" in SECTIONS list`);
    }

    assert.match(tsx, /href=\{`#\$\{item\.id\}`\}/, 'Links should point to fragment IDs for native scrollspy');
    assert.match(tsx, /aria-current=\{isActive \? 'true' : undefined\}/, 'Active link must mirror state via aria-current');
  });

  it('supports native CSS scrollspy and scroll-progress timeline with fallbacks', () => {
    assert.match(css, /scroll-target-group:\s*auto;/, 'Rail list should opt into native scroll-target-group');
    assert.match(css, /:is\(:target-current,\s*\.target-current\)/, 'Must combine :target-current and fallback class via :is()');
    assert.doesNotMatch(
      css,
      /(?<!:is\():target-current,\s*\.target-current/,
      'Must not use unguarded comma list with :target-current'
    );
    assert.match(css, /@supports\s*\(animation-timeline:\s*scroll\(\)\)/, 'Scroll progress fill should feature-detect animation-timeline');
    assert.match(css, /animation:\s*sectionNavScrollFill auto linear;\s*animation-timeline:\s*scroll\(root block\);/, 'animation-timeline must follow animation shorthand');
    assert.match(tsx, /useScrollProgress\(\)/, 'Should fall back to useScrollProgress when scroll-timeline is unsupported');
  });

  it('keeps target sizes >= 24px, Escape dismissal, reduced motion, and forced-colors support', () => {
    assert.match(css, /min-inline-size:\s*28px;/, 'Desktop tick anchors should exceed 24px width');
    assert.match(css, /min-block-size:\s*28px;/, 'Desktop tick anchors should exceed 24px height');
    assert.match(css, /min-inline-size:\s*44px;/, 'Mobile ring button should enforce 44px touch target');
    assert.match(css, /min-block-size:\s*44px;/, 'Mobile ring button should enforce 44px touch target');
    assert.match(tsx, /event\.key === 'Escape'/, 'Mobile sheet should close on Escape');
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Should respect prefers-reduced-motion');
    assert.match(css, /@media\s*\(forced-colors:\s*active\)/, 'Should define forced-colors active state styles');
  });
});
