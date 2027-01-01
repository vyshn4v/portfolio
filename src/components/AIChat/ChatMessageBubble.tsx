import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ChatMarkdown } from './ChatMarkdown';
import { OtpWidget } from './OtpWidget';
import { ScheduleFormWidget } from './ScheduleFormWidget';
import { YOHO_ICON_SRC } from './chatUtils';
import type { Message } from './types';

interface ChatMessageBubbleProps {
  message: Message;
  showBubble: boolean;
  isLoading: boolean;
  onSubmitAction: (messageText: string) => Promise<boolean>;
  onActionSubmitted: (messageId: string, submittedValue: string) => void;
}

/**
 * Renders a single user or assistant chat message row, including
 * optional copy action, Generative UI widgets, and live streaming status.
 */
export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  showBubble,
  isLoading,
  onSubmitAction,
  onActionSubmitted,
}) => {
  const [copied, setCopied] = useState(false);
  const isAssistant = message.sender === 'assistant';
  const canCopy = isAssistant && !message.isStreaming && message.text.trim().length > 0;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className={`chat-message-row ${isAssistant ? 'message-row-agent' : 'message-row-user'}`}
    >
      {isAssistant && (
        <div className="msg-avatar msg-avatar-yoho" aria-hidden="true">
          <img src={YOHO_ICON_SRC} alt="" className="yoho-msg-avatar-img" />
        </div>
      )}

      <div className="msg-bubble-wrap">
        {showBubble && (
          <div className={`msg-bubble ${isAssistant ? 'bubble-agent' : 'bubble-user'}`}>
            {isAssistant ? (
              <ChatMarkdown text={message.text} isStreaming={message.isStreaming} />
            ) : (
              message.text
            )}

            {message.uiAction?.type === 'form_input' && (
              <ScheduleFormWidget
                uiAction={message.uiAction}
                onSubmit={(formattedMessage) => onSubmitAction(formattedMessage)}
                onSubmitted={(summary) => onActionSubmitted(message.id, summary)}
                isLoading={isLoading}
              />
            )}

            {message.uiAction?.type === 'otp_input' && (
              <OtpWidget
                uiAction={message.uiAction}
                onSubmit={(code) => onSubmitAction(code)}
                onSubmitted={(code) => onActionSubmitted(message.id, code)}
                isLoading={isLoading}
              />
            )}
          </div>
        )}

        {message.statusText && (
          <div className="msg-status-under-bubble" role="status">
            <span className="pipeline-spinner" aria-hidden="true" />
            <span className="status-under-text">{message.statusText}</span>
          </div>
        )}

        {showBubble && (
          <div className="msg-meta-row">
            <span className="msg-timestamp">{message.timestamp}</span>
            {canCopy && (
              <button
                type="button"
                className="msg-copy-btn"
                onClick={handleCopy}
                aria-label={copied ? 'Copied response' : 'Copy response'}
                title={copied ? 'Copied!' : 'Copy response'}
              >
                {copied ? (
                  <>
                    <Check size={11} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
