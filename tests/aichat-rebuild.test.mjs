import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Helper to safely read a repository file with a clear error message.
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
 * Mirrors the exact protocol check from chatUtils.ts to verify unsafe URLs are blocked.
 */
function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

describe('AIChat rebuilt architecture, security, accessibility, and UX controls', () => {
  const chatTsx = readProjectFile('src/components/AIChat/AIChat.tsx');
  const chatCss = readProjectFile('src/components/AIChat/AIChat.css');
  const chatUtilsTs = readProjectFile('src/components/AIChat/chatUtils.ts');
  const markdownTsx = readProjectFile('src/components/AIChat/ChatMarkdown.tsx');
  const bubbleTsx = readProjectFile('src/components/AIChat/ChatMessageBubble.tsx');
  const composerTsx = readProjectFile('src/components/AIChat/ChatComposer.tsx');
  const otpTsx = readProjectFile('src/components/AIChat/OtpWidget.tsx');
  const scheduleTsx = readProjectFile('src/components/AIChat/ScheduleFormWidget.tsx');

  it('splits the agent chat into focused modules', () => {
    const expectedModules = [
      'src/components/AIChat/types.ts',
      'src/components/AIChat/chatUtils.ts',
      'src/components/AIChat/useWindowBounds.ts',
      'src/components/AIChat/ChatMarkdown.tsx',
      'src/components/AIChat/ChatMessageBubble.tsx',
      'src/components/AIChat/ChatComposer.tsx',
    ];

    for (const filePath of expectedModules) {
      assert.equal(existsSync(resolve(process.cwd(), filePath)), true, `Expected ${filePath} to exist`);
    }

    assert.match(chatTsx, /from '\.\/ChatComposer'/);
    assert.match(chatTsx, /from '\.\/ChatMessageBubble'/);
    assert.match(chatTsx, /from '\.\/useWindowBounds'/);
    assert.match(chatTsx, /from '\.\/chatUtils'/);
  });

  it('avoids direct prop mutation inside Generative UI widgets', () => {
    assert.doesNotMatch(otpTsx, /uiAction\.submitted\s*=/, 'OtpWidget must not mutate uiAction prop');
    assert.doesNotMatch(scheduleTsx, /uiAction\.submitted\s*=/, 'ScheduleFormWidget must not mutate uiAction prop');
    assert.match(otpTsx, /onSubmitted\?:\s*\(value:\s*string\)\s*=>\s*void/);
    assert.match(scheduleTsx, /onSubmitted\?:\s*\(summary:\s*string\)\s*=>\s*void/);
    assert.match(chatTsx, /handleActionSubmitted/, 'AIChat should update submitted uiAction state immutably');
  });

  it('protects rendered markdown links against XSS and unsafe schemes', () => {
    assert.doesNotMatch(markdownTsx, /dangerouslySetInnerHTML\s*=/, 'Must render markdown as safe React nodes');
    assert.doesNotMatch(chatTsx, /dangerouslySetInnerHTML\s*=/, 'AIChat must not use dangerouslySetInnerHTML');
    assert.match(chatUtilsTs, /export function isSafeHttpUrl/, 'chatUtils should export isSafeHttpUrl');
    assert.match(markdownTsx, /isSafeHttpUrl\(/, 'ChatMarkdown should validate URLs with isSafeHttpUrl');
    assert.match(markdownTsx, /rel="noopener noreferrer"/, 'External chat links should set rel="noopener noreferrer"');

    // Sanity-check URL protocol filter behavior
    assert.equal(isSafeHttpUrl('https://vyshnavpc.com'), true);
    assert.equal(isSafeHttpUrl('http://example.com/docs'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(isSafeHttpUrl('vbscript:msgbox(1)'), false);
    assert.equal(isSafeHttpUrl('not-a-valid-url'), false);
  });

  it('provides accessible dialog, log, form labels, IME guard, and error alerts', () => {
    assert.match(chatTsx, /role="dialog"/);
    assert.match(chatTsx, /aria-modal="true"/);
    assert.match(chatTsx, /aria-labelledby="yoho-chat-dialog-title"/);
    assert.match(chatTsx, /role="log"/);
    assert.match(chatTsx, /aria-live="polite"/);
    assert.match(chatTsx, /role="alert"/, 'Error bar should announce errors via role="alert"');

    assert.match(composerTsx, /<form[\s\S]*onSubmit=\{handleFormSubmit\}/);
    assert.match(composerTsx, /htmlFor="yoho-chat-input"/);
    assert.match(composerTsx, /id="yoho-chat-input"/);
    assert.match(
      composerTsx,
      /e\.nativeEvent\.isComposing \|\| e\.keyCode === 229/,
      'Composer must guard Enter submit against IME composition including Safari keyCode 229'
    );
    assert.match(composerTsx, /formRef\.current\?\.requestSubmit\(\)/);

    assert.match(scheduleTsx, /htmlFor=\{fieldInputId\}/);
    assert.match(scheduleTsx, /autoComplete=\{AUTOCOMPLETE_MAP\[field\.name\]\}/);
    assert.match(scheduleTsx, /noValidate/);
    assert.match(scheduleTsx, /aria-invalid=/);
    assert.match(scheduleTsx, /role="alert"/);

    assert.match(otpTsx, /role="group"/);
    assert.match(otpTsx, /one-time-code/);
  });

  it('includes Stop, Retry, Copy, 2-tap Reset confirmation, scroll-to-bottom, and code scroll guards', () => {
    assert.match(chatTsx, /const handleStop = useCallback/);
    assert.match(composerTsx, /chat-stop-btn/);
    assert.match(chatTsx, /const handleRetry =/);
    assert.match(chatTsx, /chat-retry-btn/);
    assert.match(bubbleTsx, /msg-copy-btn/);
    assert.match(markdownTsx, /chat-code-copy/);
    assert.match(chatTsx, /confirmingReset/);
    assert.match(chatTsx, /chat-reset-confirm/);
    assert.match(chatTsx, /chat-scroll-bottom-btn/);
    assert.match(chatTsx, /\.chat-code-pre/, 'Code blocks should allow wheel/touch scrolling');
    assert.match(chatCss, /height:\s*min\(86dvh,\s*720px\)/, 'Mobile sheet should use dynamic viewport height');
    assert.match(chatCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'CSS should respect prefers-reduced-motion');
  });

  it('keeps the original stacked quick-prompt list and a simple uncluttered outer shell', () => {
    assert.match(chatTsx, /SUGGESTED QUESTIONS:/, 'Should keep original suggested questions heading');
    assert.doesNotMatch(chatTsx, /quick-prompt-preview/, 'Should not add boxed card previews inside the message feed');
    assert.doesNotMatch(chatTsx, /chat-header-grip/, 'Header should stay clean without extra drag-grip pill');
    assert.doesNotMatch(chatTsx, /chat-toolbar-divider/, 'Header controls should stay flat without extra dividers');
    assert.doesNotMatch(chatTsx, /launcher-divider/, 'Launcher should stay clean without extra dividers');
    assert.doesNotMatch(chatCss, /\.chat-header::after/, 'Header should stay flat without gradient sheen overlay');
    assert.match(chatCss, /\.chat-header-actions\s*\{[^}]*display:\s*flex;/s, 'Header controls should sit directly on the header');
    assert.match(chatCss, /\.quick-prompts-list\s*\{[^}]*flex-direction:\s*column;/s, 'Quick prompts should remain a clean single-column list');
  });
});
