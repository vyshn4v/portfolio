import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { isSafeHttpUrl, splitTrailingUrlPunctuation } from './chatUtils';

interface ChatMarkdownProps {
  text: string;
  isStreaming?: boolean;
}

const INLINE_TOKEN_PATTERN =
  /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|https?:\/\/[^\s]+)/g;

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(INLINE_TOKEN_PATTERN);

  return parts.map((part, idx) => {
    // Markdown link: [label](url) — strictly allow http/https only (OWASP)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, rawUrl] = linkMatch;
      if (isSafeHttpUrl(rawUrl)) {
        return (
          <a
            key={idx}
            href={rawUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="chat-link"
          >
            {label}
          </a>
        );
      }
      return label;
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="chat-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('http://') || part.startsWith('https://')) {
      const { cleanUrl, trailing } = splitTrailingUrlPunctuation(part);
      if (isSafeHttpUrl(cleanUrl)) {
        return (
          <React.Fragment key={idx}>
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="chat-link"
            >
              {cleanUrl}
            </a>
            {trailing}
          </React.Fragment>
        );
      }
    }

    return part;
  });
}

const CodeBlock: React.FC<{ code: string; language?: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <div className="chat-code-block">
      <div className="chat-code-header">
        <span className="chat-code-lang">{language || 'code'}</span>
        <button
          type="button"
          className="chat-code-copy"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code snippet' : 'Copy code snippet'}
        >
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="chat-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Safe React markdown renderer (no dangerouslySetInnerHTML).
 * Supports headings, bullets, numbered lists, fenced code blocks,
 * bold/italic text, inline code, and OWASP-validated HTTP/HTTPS links.
 */
export const ChatMarkdown: React.FC<ChatMarkdownProps> = ({ text, isStreaming }) => {
  if (!text.trim()) {
    return isStreaming ? <span className="streaming-cursor" aria-hidden="true" /> : null;
  }

  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let inCodeFence = false;
  let codeLang = '';
  let codeLines: string[] = [];

  const flushCodeBlock = (key: string) => {
    blocks.push(
      <CodeBlock
        key={key}
        code={codeLines.join('\n')}
        language={codeLang || undefined}
      />
    );
    codeLines = [];
    codeLang = '';
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeFence) {
        flushCodeBlock(`code-${i}`);
        inCodeFence = false;
      } else {
        inCodeFence = true;
        codeLang = trimmed.slice(3).trim();
      }
      continue;
    }

    if (inCodeFence) {
      codeLines.push(rawLine);
      continue;
    }

    if (!trimmed) {
      blocks.push(<div key={`empty-${i}`} className="chat-empty-line" />);
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4 key={`h-${i}`} className="chat-heading-3">
          {renderInline(trimmed.replace(/^###\s+/, ''))}
        </h4>
      );
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      blocks.push(
        <div key={`ul-${i}`} className="chat-bullet-item">
          <span className="bullet-dot" aria-hidden="true" />
          <span>{renderInline(trimmed.replace(/^[-*]\s+/, ''))}</span>
        </div>
      );
      continue;
    }

    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      blocks.push(
        <div key={`ol-${i}`} className="chat-ordered-item">
          <span className="ordered-num">{orderedMatch[1]}.</span>
          <span>{renderInline(orderedMatch[2])}</span>
        </div>
      );
      continue;
    }

    blocks.push(<p key={`p-${i}`}>{renderInline(trimmed)}</p>);
  }

  // Handle unterminated code block while streaming
  if (inCodeFence && codeLines.length > 0) {
    flushCodeBlock('code-streaming');
  }

  return (
    <div className="chat-markdown">
      {blocks}
      {isStreaming && <span className="streaming-cursor" aria-hidden="true" />}
    </div>
  );
};
