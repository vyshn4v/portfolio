import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a clear contextual error if reading fails.
 */
function readProjectFile(relativePath) {
  try {
    const absolutePath = resolve(process.cwd(), relativePath);
    return readFileSync(absolutePath, 'utf8');
  } catch (error) {
    throw new Error(
      `Unable to read "${relativePath}": ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Recursively collects all CSS file paths inside a directory with safe error handling.
 */
function collectCssFiles(relativeDir) {
  const results = [];
  const rootPath = resolve(process.cwd(), relativeDir);

  function walk(currentDir, prefix) {
    let entries;
    try {
      entries = readdirSync(currentDir, { withFileTypes: true });
    } catch (error) {
      throw new Error(
        `Unable to scan directory "${prefix}": ${error instanceof Error ? error.message : String(error)}`
      );
    }

    for (const entry of entries) {
      const nextRelative = join(prefix, entry.name);
      const nextAbsolute = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(nextAbsolute, nextRelative);
      } else if (entry.isFile() && entry.name.endsWith('.css')) {
        results.push(nextRelative);
      }
    }
  }

  walk(rootPath, relativeDir);
  return results;
}

describe('White background theme tokens and surfaces', () => {
  const variablesCss = readProjectFile('src/styles/variables.css');
  const globalsCss = readProjectFile('src/styles/globals.css');
  const indexHtml = readProjectFile('index.html');

  it('sets white background tokens and light color-scheme in CSS variables', () => {
    assert.match(variablesCss, /color-scheme:\s*light;/, 'Root color-scheme should remain light');
    assert.match(variablesCss, /--color-bg:\s*#FFFFFF;/i, 'Primary background token must be pure white (#FFFFFF)');
    assert.match(variablesCss, /--color-bg-rgb:\s*255,\s*255,\s*255;/, 'Shared RGB background token must match #FFFFFF');
    assert.match(variablesCss, /--color-bg-subtle:\s*#F5F5F5;/i, 'Subtle background token should align with neutral white');
  });

  it('applies var(--color-bg) to html and body and sets white browser theme-color', () => {
    assert.match(globalsCss, /html\s*\{[^}]*background-color:\s*var\(--color-bg\);/s, 'html must use var(--color-bg)');
    assert.match(globalsCss, /body\s*\{[^}]*background-color:\s*var\(--color-bg\);/s, 'body must use var(--color-bg)');
    assert.match(indexHtml, /<meta\s+name="theme-color"\s+content="#FFFFFF"\s*\/>/i, 'theme-color meta tag must be #FFFFFF');
    assert.match(indexHtml, /<meta\s+name="color-scheme"\s+content="light"\s*\/>/i, 'color-scheme meta tag must stay light');
  });

  it('uses var(--color-bg-rgb) on translucent overlays and removes legacy cream hex/rgb values', () => {
    const cssFiles = collectCssFiles('src');
    assert.ok(cssFiles.length > 0, 'Expected CSS files to exist under src/');

    for (const cssPath of cssFiles) {
      const content = readProjectFile(cssPath);
      assert.doesNotMatch(content, /#F7F6F0/i, `${cssPath} should not contain legacy cream hex #F7F6F0`);
      assert.doesNotMatch(content, /247,\s*246,\s*240/, `${cssPath} should not contain legacy cream RGB (247, 246, 240)`);
      assert.doesNotMatch(content, /#EDECE4/i, `${cssPath} should not contain legacy subtle cream hex #EDECE4`);
    }

    assert.doesNotMatch(indexHtml, /#F7F6F0/i, 'index.html should not reference legacy cream hex #F7F6F0');

    const overlayFiles = [
      'src/components/Navigation/Navigation.css',
      'src/components/SectionNav/SectionNav.css',
      'src/components/AIChat/AIChat.css',
      'src/components/Contact/Contact.css',
    ];
    for (const filePath of overlayFiles) {
      const content = readProjectFile(filePath);
      assert.match(
        content,
        /rgba\(var\(--color-bg-rgb\),\s*0\.\d+\)/,
        `${filePath} should derive translucent overlays from var(--color-bg-rgb)`
      );
    }
  });
});
