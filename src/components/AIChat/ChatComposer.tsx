import React, { useRef } from 'react';
import { ArrowUp, Square } from 'lucide-react';

interface ChatComposerProps {
  value: string;
  isLoading: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
}

/**
 * Semantic chat composer form with IME-safe Enter submission,
 * auto-sizing textarea, drafting while streaming, and Stop generation button.
 */
export const ChatComposer: React.FC<ChatComposerProps> = ({
  value,
  isLoading,
  inputRef,
  onChange,
  onSubmit,
  onStop,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const hasContent = value.trim().length > 0;

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    // Fallback auto-resize for browsers without field-sizing: content support
    if (inputRef.current && !CSS.supports?.('field-sizing', 'content')) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 128)}px`;
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!hasContent || isLoading) return;
    onSubmit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Prevent premature submission during IME composition (including Safari keyCode 229)
      if (e.nativeEvent.isComposing || e.keyCode === 229) {
        return;
      }
      if (!isLoading && hasContent) {
        formRef.current?.requestSubmit();
      }
    }
  };

  return (
    <form ref={formRef} className="chat-input-wrapper" onSubmit={handleFormSubmit}>
      <div className={`chat-input-box ${hasContent ? 'has-content' : ''}`}>
        <label htmlFor="yoho-chat-input" className="chat-visually-hidden">
          Message Yoho
        </label>
        <textarea
          id="yoho-chat-input"
          ref={inputRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Ask Yoho anything about Vyshnav..."
          className="chat-textarea"
          rows={1}
        />

        <div className="chat-input-bottom-bar">
          <div className="chat-input-hint">
            <span className="kbd-badge">Enter ↵</span>
            <span>send</span>
            <span className="hint-dot" aria-hidden="true">·</span>
            <span className="hint-shift">Shift+Enter newline</span>
          </div>

          {isLoading ? (
            <button
              type="button"
              onClick={onStop}
              className="chat-send-btn chat-stop-btn"
              aria-label="Stop generating response"
              title="Stop generating"
            >
              <Square size={12} fill="currentColor" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!hasContent}
              className="chat-send-btn"
              aria-label="Send message"
              title="Send message (Enter)"
            >
              <ArrowUp size={16} strokeWidth={2.4} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="chat-input-disclaimer">
        <span>Yoho explores Vyshnav&apos;s work &amp; schedules consultations</span>
      </div>
    </form>
  );
};
