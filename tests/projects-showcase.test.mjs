import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Safely reads a repository file and throws a descriptive error if missing or unreadable.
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

describe('Portfolio Projects: PageTurner (Private Document Assistant RAG) integration & DRY showcase', () => {
  const projectsData = readProjectFile('src/data/projects.ts');
  const projectsTsx = readProjectFile('src/components/Projects/Projects.tsx');
  const projectRowTsx = readProjectFile('src/components/Projects/ProjectShowcaseRow.tsx');
  const archSurfaceTsx = readProjectFile('src/components/Projects/ArchitectureSurface.tsx');
  const projectsIndexTs = readProjectFile('src/components/Projects/index.ts');
  const projectsCss = readProjectFile('src/components/Projects/Projects.css');
  const indexHtml = readProjectFile('index.html');

  it('replaces QStack with PageTurner across data and fallback HTML', () => {
    assert.doesNotMatch(projectsData, /qstack/i, 'projects.ts should no longer contain QStack');
    assert.doesNotMatch(indexHtml, /<h3>QStack<\/h3>/i, 'index.html noscript fallback should not list QStack');
    assert.equal(
      existsSync(resolve(process.cwd(), 'src/components/Projects/QStackArchitectureMap.tsx')),
      false,
      'Obsolete QStackArchitectureMap.tsx file should be removed'
    );

    assert.match(projectsData, /slug:\s*'pageturner'/);
    assert.match(projectsData, /name:\s*'PageTurner'/);
    assert.match(projectsData, /badgeText:\s*'PRIVATE DOCUMENT ASSISTANT \(RAG\) \/\/ NX MONOREPO'/);
    assert.match(projectsData, /githubUrl:\s*'https:\/\/github\.com\/vyshn4v\/PageTurner'/);
    assert.match(projectsData, /match_document_chunks/);
    assert.match(projectsData, /Evaluator-Optimizer RAG loop/i);

    for (const tech of ['NestJS', 'React', 'TypeScript', 'Nx', 'Supabase', 'pgvector', 'Redis', 'BullMQ', 'Google Gemini', 'Terraform']) {
      assert.ok(projectsData.includes(`'${tech}'`), `Expected tech stack to include ${tech}`);
    }

    assert.match(indexHtml, /<h3>PageTurner<\/h3>/);
  });

  it('shares reusable ProjectShowcaseRow and ArchitectureSurface components without duplication', () => {
    assert.equal(
      existsSync(resolve(process.cwd(), 'src/components/Projects/YohoAgentSurface.tsx')),
      false,
      'Duplicate YohoAgentSurface.tsx should be merged into ArchitectureSurface.tsx'
    );
    assert.match(projectsIndexTs, /export \* from '\.\/ProjectShowcaseRow';/);
    assert.match(projectsIndexTs, /export \* from '\.\/ArchitectureSurface';/);
    assert.match(projectsTsx, /projectList\.map\(/, 'Projects.tsx should iterate over projects instead of duplicating row markup');
    assert.match(projectsTsx, /<ProjectShowcaseRow/, 'Projects.tsx should delegate row rendering to ProjectShowcaseRow');
    assert.match(projectsTsx, /<ArchitectureSurface/, 'Projects.tsx should delegate blueprint rendering to ArchitectureSurface');
    assert.doesNotMatch(projectsCss, /\.qstack-/, 'CSS should use semantic .arch-* classes instead of .qstack-*');
  });

  it('enforces defensive fallback guards and modern web accessibility semantics', () => {
    assert.match(
      archSurfaceTsx,
      /if\s*\(!data\s*\|\|\s*!Array\.isArray\(data\.layers\)\s*\|\|\s*data\.layers\.length === 0\)/,
      'ArchitectureSurface should guard against missing or empty blueprint layers'
    );
    assert.match(archSurfaceTsx, /<figure className="arch-diagram">/, 'ArchitectureSurface should use semantic <figure> element');
    assert.match(archSurfaceTsx, /<figcaption className="arch-diagram-header">/, 'ArchitectureSurface should use semantic <figcaption> header');
    assert.doesNotMatch(archSurfaceTsx, /<div[^>]*aria-label/, 'Should not place aria-label on a plain role-less <div>');
    assert.match(projectRowTsx, /<motion\.article/, 'Each project item should render as a semantic <article>');
    assert.match(projectsCss, /:where\(\.project-live-btn,\s*\.project-github-btn\):focus-visible/, 'Action buttons should define explicit :focus-visible rings');
    assert.match(projectsCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Projects.css should respect prefers-reduced-motion');
  });
});
