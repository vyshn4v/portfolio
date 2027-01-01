import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a clear error message if reading fails.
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

describe('Footer Services section', () => {
  const footerTsx = readProjectFile('src/components/Footer/Footer.tsx');
  const footerCss = readProjectFile('src/components/Footer/Footer.css');

  it('does not render LixerLab or its consultancy card markup in the footer', () => {
    assert.doesNotMatch(footerTsx, /lixerlab/i, 'Footer.tsx should not reference LixerLab');
    assert.doesNotMatch(footerTsx, /footer-agency-card|agency-card-link/, 'Footer.tsx should not contain agency card markup');
    assert.doesNotMatch(footerTsx, /\bSparkles\b/, 'Unused Sparkles icon import should be removed');
  });

  it('keeps the core services list in the Services column', () => {
    assert.match(footerTsx, /footer-col-services/, 'Services column container should remain');
    assert.match(footerTsx, /<span className="footer-col-title">SERVICES<\/span>/, 'SERVICES heading should remain');

    const expectedServices = [
      'Agentic AI Development',
      'Backend &amp; API Architecture',
      'Distributed Systems &amp; Queues',
      'Database Design &amp; Optimization',
      'End-to-End Product Engineering',
    ];

    for (const service of expectedServices) {
      assert.ok(footerTsx.includes(`<li>${service}</li>`), `Expected service item "${service}" to remain`);
    }
  });

  it('removes unused agency card styles while preserving services list styles', () => {
    assert.doesNotMatch(
      footerCss,
      /\.footer-agency-card|\.agency-/,
      'Footer.css should not contain unused agency card styles'
    );
    assert.match(footerCss, /\.footer-services-list\s*\{/, 'Services list CSS should remain intact');
  });
});
