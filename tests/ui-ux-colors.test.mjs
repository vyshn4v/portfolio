import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a clear error if reading fails.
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

/**
 * Recursively collects source files matching the given extensions.
 */
function collectSourceFiles(relativeDir, extensions) {
  const results = [];
  const rootPath = resolve(process.cwd(), relativeDir);

  function walk(currentDir, prefix) {
    let entries;
    try {
      entries = readdirSync(currentDir, { withFileTypes: true });
    } catch (error) {
      throw new Error(
        `Unable to scan "${prefix}": ${error instanceof Error ? error.message : String(error)}`
      );
    }

    for (const entry of entries) {
      const nextRelative = join(prefix, entry.name);
      const nextAbsolute = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(nextAbsolute, nextRelative);
      } else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) {
        results.push(nextRelative);
      }
    }
  }

  walk(rootPath, relativeDir);
  return results;
}

/**
 * Converts a 6-digit hex color string into relative luminance per WCAG 2.1.
 */
function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  assert.match(clean, /^[0-9a-fA-F]{6}$/, `Expected 6-digit hex color, received "${hex}"`);
  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/**
 * Computes WCAG 2.1 contrast ratio between two 6-digit hex colors.
 */
function contrastRatio(hexA, hexB) {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

/**
 * Extracts a hex color token defined in variables.css.
 */
function getHexToken(variablesCss, tokenName) {
  const pattern = new RegExp(`${tokenName}:\\s*(#[0-9a-fA-F]{6});`);
  const match = variablesCss.match(pattern);
  assert.ok(match, `Expected CSS token "${tokenName}" to be defined as a 6-digit hex color`);
  return match[1];
}

describe('Architectural Slate, Deep Teal & Signal Orange UI/UX color system', () => {
  const variablesCss = readProjectFile('src/styles/variables.css');
  const globalsCss = readProjectFile('src/styles/globals.css');

  it('defines all core semantic tokens including the previously missing --color-teal-light', () => {
    const requiredTokens = [
      '--color-bg',
      '--color-surface',
      '--color-border-subtle',
      '--color-border',
      '--color-border-strong',
      '--color-ink',
      '--color-ink-light',
      '--color-ink-muted',
      '--color-surface-dark',
      '--color-surface-dark-elevated',
      '--color-ink-on-dark',
      '--color-ink-on-dark-muted',
      '--color-teal-dark',
      '--color-teal',
      '--color-teal-soft',
      '--color-teal-light',
      '--color-orange',
      '--color-orange-text',
      '--color-orange-hover',
      '--color-orange-soft',
      '--color-selection-bg',
      '--color-orange-warm',
    ];

    for (const token of requiredTokens) {
      assert.match(variablesCss, new RegExp(`${token}:`), `Expected ${token} to be declared in variables.css`);
    }

    const contactCss = readProjectFile('src/components/Contact/Contact.css');
    assert.match(
      globalsCss,
      /::selection\s*\{\s*background-color:\s*var\(--color-selection-bg\);\s*color:\s*var\(--color-ink\);\s*\}/,
      'globals.css should use an opaque light selection background with dark ink'
    );
    assert.match(
      contactCss,
      /\.contact-panel\s*::selection\s*\{\s*background-color:\s*var\(--color-orange-warm\);\s*color:\s*var\(--color-surface-dark\);\s*\}/,
      'Contact dark panel should define a high-contrast selection override'
    );
    assert.match(globalsCss, /@media\s*\(forced-colors:\s*active\)/, 'globals.css should safeguard overlays in forced-colors mode');
  });

  it('meets WCAG AA (>= 4.5:1) contrast for all text/background token pairings', () => {
    const bg = getHexToken(variablesCss, '--color-bg');
    const surface = getHexToken(variablesCss, '--color-surface');
    const dark = getHexToken(variablesCss, '--color-surface-dark');
    const darkElevated = getHexToken(variablesCss, '--color-surface-dark-elevated');

    const pairs = [
      ['ink on bg', getHexToken(variablesCss, '--color-ink'), bg],
      ['ink-light on bg', getHexToken(variablesCss, '--color-ink-light'), bg],
      ['ink-muted on bg', getHexToken(variablesCss, '--color-ink-muted'), bg],
      ['ink-muted on surface', getHexToken(variablesCss, '--color-ink-muted'), surface],
      ['teal-dark on bg', getHexToken(variablesCss, '--color-teal-dark'), bg],
      ['teal-dark on teal-soft', getHexToken(variablesCss, '--color-teal-dark'), getHexToken(variablesCss, '--color-teal-soft')],
      ['orange-text on bg', getHexToken(variablesCss, '--color-orange-text'), bg],
      ['orange-text on orange-soft', getHexToken(variablesCss, '--color-orange-text'), getHexToken(variablesCss, '--color-orange-soft')],
      ['white on orange-text button', bg, getHexToken(variablesCss, '--color-orange-text')],
      ['white on orange-hover button', bg, getHexToken(variablesCss, '--color-orange-hover')],
      ['ink-on-dark on dark', getHexToken(variablesCss, '--color-ink-on-dark'), dark],
      ['ink-on-dark-muted on dark', getHexToken(variablesCss, '--color-ink-on-dark-muted'), dark],
      ['orange-warm on dark elevated', getHexToken(variablesCss, '--color-orange-warm'), darkElevated],
      ['teal-light on dark elevated', getHexToken(variablesCss, '--color-teal-light'), darkElevated],
      ['success-on-dark on dark', getHexToken(variablesCss, '--color-success-on-dark'), dark],
      ['danger-text on danger-bg', getHexToken(variablesCss, '--color-danger-text'), getHexToken(variablesCss, '--color-danger-bg')],
      ['ink on selection-bg', getHexToken(variablesCss, '--color-ink'), getHexToken(variablesCss, '--color-selection-bg')],
      ['surface-dark on orange-warm selection', dark, getHexToken(variablesCss, '--color-orange-warm')],
    ];

    for (const [label, fg, background] of pairs) {
      const ratio = contrastRatio(fg, background);
      assert.ok(ratio >= 4.5, `${label} contrast (${ratio.toFixed(2)}:1) must be >= 4.5:1`);
    }
  });

  it('removes legacy khaki/forest hardcoded colors outside variables.css', () => {
    const sourceFiles = collectSourceFiles('src', ['.css', '.ts', '.tsx']).filter(
      (filePath) => !filePath.endsWith(join('styles', 'variables.css'))
    );
    assert.ok(sourceFiles.length > 0, 'Expected source files under src/');

    const legacyColorPattern = /(?:#(?:C6BEA5|0F2524|204E4A|2F6964|738F8A|D7720C|A84805|E6A54D|AE4818|0A1C1B|0f101f|0B0711)\b|rgba?\(\s*(?:198,\s*190,\s*165|15,\s*37,\s*36|13,\s*35,\s*34|47,\s*105,\s*100|215,\s*114,\s*12|168,\s*72,\s*5|230,\s*165,\s*77|230,\s*81,\s*0))/i;

    for (const filePath of sourceFiles) {
      const content = readProjectFile(filePath);
      assert.doesNotMatch(content, legacyColorPattern, `${filePath} should use centralized tokens instead of legacy colors`);
    }
  });
});
