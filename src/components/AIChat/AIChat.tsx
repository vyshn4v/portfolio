import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, LayoutGroup, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowDown,
  Briefcase,
  Calendar,
  Cpu,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ChatComposer } from './ChatComposer';
import { ChatMessageBubble } from './ChatMessageBubble';
import {
  CONV_ID_STORAGE_KEY,
  MESSAGES_STORAGE_KEY,
  QUICK_PROMPTS,
  YOHO_ICON_SRC,
  createConversationId,
  createWelcomeMessage,
  formatStatus,
  formatTimestamp,
  getStreamUrl,
  safeSessionStorage,
  type QuickPromptItem,
} from './chatUtils';
import type { Message, ResizeDirection, UIAction } from './types';
import { useWindowBounds } from './useWindowBounds';
import './AIChat.css';

const API_ENDPOINT =
  import.meta.env.VITE_API_URL || 'https://api-pulse.vyshnavpc.com/api/chat';
const CHAT_CORNER_RADIUS = 12;
const NEAR_BOTTOM_THRESHOLD_PX = 120;
const RESET_CONFIRM_TIMEOUT_MS = 3000;
const SCROLLABLE_CHAT_SELECTOR =
  '.chat-messages-container, .chat-textarea, .schedule-field-textarea, .chat-code-pre';

const RESIZE_HANDLES: {
  direction: ResizeDirection;
  className: string;
  title: string;
  cornerMark?: 'nw' | 'se';
}[] = [
  { direction: 'nw', className: 'chat-resize-nw', title: 'Drag corner to resize', cornerMark: 'nw' },
  { direction: 'ne', className: 'chat-resize-ne', title: 'Drag corner to resize' },
  { direction: 'sw', className: 'chat-resize-sw', title: 'Drag corner to resize' },
  { direction: 'se', className: 'chat-resize-se', title: 'Drag corner to resize', cornerMark: 'se' },
  { direction: 'n', className: 'chat-resize-n', title: 'Drag edge to resize height' },
  { direction: 's', className: 'chat-resize-s', title: 'Drag edge to resize height' },
  { direction: 'w', className: 'chat-resize-w', title: 'Drag edge to resize width' },
  { direction: 'e', className: 'chat-resize-e', title: 'Drag edge to resize width' },
];

const hasBubblePayload = (
  msg: Pick<Message, 'sender' | 'text' | 'uiAction'>
): boolean =>
  msg.sender === 'user' ||
  msg.text.trim().length > 0 ||
  Boolean(msg.uiAction);

const sanitizeRestoredMessages = (raw: unknown): Message[] | null => {
  if (!Array.isArray(raw)) return null;

  const cleaned = raw
    .filter((item): item is Message => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Partial<Message>;
      const sender = candidate.sender;
      if (
        (sender !== 'user' && sender !== 'assistant') ||
        typeof candidate.id !== 'string' ||
        typeof candidate.text !== 'string'
      ) {
        return false;
      }
      return hasBubblePayload({
        sender,
        text: candidate.text,
        uiAction: candidate.uiAction ?? null,
      });
    })
    .map((msg) => ({
      ...msg,
      isStreaming: false,
      statusText: undefined,
    }));

  return cleaned.length > 0 ? cleaned : null;
};

function renderPromptIcon(category: QuickPromptItem['category']): React.ReactNode {
  switch (category) {
    case 'work':
      return <Briefcase size={13} aria-hidden="true" />;
    case 'architecture':
      return <Cpu size={13} aria-hidden="true" />;
    case 'project':
      return <Shield size={13} aria-hidden="true" />;
    case 'schedule':
      return <Calendar size={13} aria-hidden="true" />;
  }
}

interface AIChatProps {
  isReady?: boolean;
}

export const AIChat: React.FC<AIChatProps> = ({ isReady = true }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasOpenedOnce, setHasOpenedOnce] = useState<boolean>(false);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);
  const [showScrollBottom, setShowScrollBottom] = useState<boolean>(false);

  const [conversationId, setConversationId] = useState<string>(() => {
    const saved = safeSessionStorage.getItem(CONV_ID_STORAGE_KEY);
    if (saved) return saved;
    const generated = createConversationId();
    safeSessionStorage.setItem(CONV_ID_STORAGE_KEY, generated);
    return generated;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = safeSessionStorage.getItem(MESSAGES_STORAGE_KEY);
      if (saved) {
        const restored = sanitizeRestoredMessages(JSON.parse(saved));
        if (restored) return restored;
      }
    } catch {
      // Fall back to fresh welcome message when stored JSON cannot be parsed
    }
    return [createWelcomeMessage()];
  });

  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const activeRequestIdRef = useRef<number>(0);
  const activeBotMessageIdRef = useRef<string | null>(null);
  const lastQueryRef = useRef<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const isNearBottomRef = useRef<boolean>(true);
  const wasOpenRef = useRef<boolean>(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const launcherBtnRef = useRef<HTMLButtonElement>(null);

  const isMobile = useMediaQuery('(max-width: 640px)');
  const prefersReducedMotion = useReducedMotion();

  const {
    bounds,
    isMaximized,
    handleHeaderPointerDown,
    handleResizeStart,
    handleToggleMaximize,
  } = useWindowBounds(windowRef, isMobile);

  const clearResetConfirmation = useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setConfirmingReset(false);
  }, []);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth') => {
      messagesEndRef.current?.scrollIntoView({ behavior });
      isNearBottomRef.current = true;
      setShowScrollBottom(false);
    },
    [prefersReducedMotion]
  );

  const handleMessagesScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < NEAR_BOTTOM_THRESHOLD_PX;
    isNearBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom);
  }, []);

  // Persist messages to sessionStorage and follow new content only when user is near bottom
  useEffect(() => {
    safeSessionStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    if (isOpen && isNearBottomRef.current) {
      scrollToBottom(prefersReducedMotion ? 'auto' : 'smooth');
    }
  }, [messages, isOpen, prefersReducedMotion, scrollToBottom]);

  useEffect(() => {
    if (conversationId) {
      safeSessionStorage.setItem(CONV_ID_STORAGE_KEY, conversationId);
    } else {
      safeSessionStorage.removeItem(CONV_ID_STORAGE_KEY);
    }
  }, [conversationId]);

  // Abort any in-flight stream and clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
        activeAbortControllerRef.current = null;
      }
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  // Manage focus between launcher button and composer input on open/close
  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (isOpen) {
      isNearBottomRef.current = true;
      setShowScrollBottom(false);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
        scrollToBottom('auto');
      }, 150);
      return () => window.clearTimeout(timer);
    }

    if (wasOpen) {
      clearResetConfirmation();
      launcherBtnRef.current?.focus();
    }
  }, [isOpen, clearResetConfirmation, scrollToBottom]);

  // Handle Escape dismissal and lock background page scrolling without mutating html/body overflow
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    let lastTouchY: number | null = null;

    const resolveTargetElement = (target: EventTarget | null): HTMLElement | null => {
      if (target instanceof HTMLElement) return target;
      if (target instanceof Node) return target.parentElement;
      return null;
    };

    const canScrollInDirection = (el: HTMLElement, deltaY: number): boolean => {
      if (el.scrollHeight <= el.clientHeight) return false;
      if (deltaY < 0) return el.scrollTop > 0;
      if (deltaY > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      return true;
    };

    const hasScrollableChatAncestor = (
      target: EventTarget | null,
      deltaY: number
    ): boolean => {
      let current = resolveTargetElement(target)?.closest(
        SCROLLABLE_CHAT_SELECTOR
      ) as HTMLElement | null;

      while (current) {
        if (canScrollInDirection(current, deltaY)) {
          return true;
        }
        current = current.parentElement?.closest(
          SCROLLABLE_CHAT_SELECTOR
        ) as HTMLElement | null;
      }
      return false;
    };

    const handleWheel = (e: WheelEvent) => {
      // Allow browser zoom / trackpad pinch-to-zoom gestures uninterrupted
      if (e.ctrlKey) return;
      if (!hasScrollableChatAncestor(e.target, e.deltaY)) {
        e.preventDefault();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      lastTouchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) return;
      const curY = e.touches[0]?.clientY;
      const deltaY =
        typeof curY === 'number' && lastTouchY !== null ? lastTouchY - curY : 0;
      if (typeof curY === 'number') {
        lastTouchY = curY;
      }

      if (!hasScrollableChatAncestor(e.target, deltaY)) {
        e.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    window.addEventListener('keydown', handleEscape);
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isOpen]);

  const handleStop = useCallback(() => {
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    activeRequestIdRef.current++;

    const stoppedBotId = activeBotMessageIdRef.current;
    activeBotMessageIdRef.current = null;
    setIsLoading(false);

    if (!stoppedBotId) return;

    setMessages((prev) =>
      prev
        .map((msg) =>
          msg.id === stoppedBotId
            ? { ...msg, isStreaming: false, statusText: undefined }
            : msg
        )
        .filter(
          (msg) =>
            msg.id !== stoppedBotId ||
            msg.text.trim().length > 0 ||
            Boolean(msg.uiAction)
        )
    );
  }, []);

  const handleActionSubmitted = useCallback(
    (messageId: string, submittedValue: string) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId && msg.uiAction
            ? {
                ...msg,
                uiAction: {
                  ...msg.uiAction,
                  submitted: true,
                  submittedValue,
                },
              }
            : msg
        )
      );
    },
    []
  );

  const handleSend = async (textToSend?: string): Promise<boolean> => {
    const query = (textToSend ?? input).trim();
    if (!query || isLoading) return false;

    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }

    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;
    const currentRequestId = ++activeRequestIdRef.current;

    clearResetConfirmation();
    setError(null);
    lastQueryRef.current = query;
    if (textToSend === undefined) {
      setInput('');
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }

    const currentConvId = conversationId || createConversationId();
    if (!conversationId) {
      setConversationId(currentConvId);
    }

    const now = Date.now();
    const userMessage: Message = {
      id: `user-${now}`,
      sender: 'user',
      text: query,
      timestamp: formatTimestamp(),
    };

    const botMessageId = `agent-${now}`;
    activeBotMessageIdRef.current = botMessageId;
    const botPlaceholder: Message = {
      id: botMessageId,
      sender: 'assistant',
      text: '',
      timestamp: formatTimestamp(),
      statusText: 'Thinking...',
      isStreaming: true,
    };

    isNearBottomRef.current = true;
    setShowScrollBottom(false);
    setMessages((prev) => [...prev, userMessage, botPlaceholder]);
    setIsLoading(true);

    const updateBotMessage = (updater: (msg: Message) => Message) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === botMessageId ? updater(m) : m))
      );
    };

    try {
      const streamUrl = getStreamUrl(API_ENDPOINT);
      const streamResponse = await fetch(streamUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          message: query,
          conversationId: currentConvId,
        }),
        signal: abortController.signal,
      });

      if (!streamResponse.ok) {
        throw new Error(`Server returned HTTP ${streamResponse.status}`);
      }
      if (!streamResponse.body) {
        throw new Error('Streaming response body is unavailable');
      }

      const reader = streamResponse.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let currentEvent = 'message';
      let accumulatedText = '';
      let capturedUiAction: UIAction | null = null;
      let capturedIntent: string | undefined;
      let streamCompleted = false;

      const processSseLine = (rawLine: string): boolean => {
        const line = rawLine.trim();
        if (!line) {
          currentEvent = 'message';
          return false;
        }
        if (line.startsWith('event:')) {
          currentEvent = line.slice(6).trim();
          return false;
        }
        if (!line.startsWith('data:')) {
          return false;
        }

        let data: Record<string, unknown>;
        try {
          data = JSON.parse(line.slice(5).trim());
        } catch {
          return false;
        }

        if (abortController.signal.aborted || activeRequestIdRef.current !== currentRequestId) {
          return true;
        }

        if (typeof data.conversationId === 'string' && data.conversationId) {
          setConversationId(data.conversationId);
        }

        if (currentEvent === 'status') {
          if (typeof data.status === 'string' && data.status) {
            const nextStatus = formatStatus({
              node: typeof data.node === 'string' ? data.node : undefined,
              status: data.status,
            });
            updateBotMessage((m) => ({ ...m, statusText: nextStatus }));
          }
        } else if (currentEvent === 'token') {
          if (typeof data.token === 'string' && data.token) {
            accumulatedText += data.token;
            const hasVisibleText = accumulatedText.trim().length > 0;
            updateBotMessage((m) => ({
              ...m,
              text: accumulatedText,
              statusText: hasVisibleText ? undefined : m.statusText,
              isStreaming: true,
            }));
          }
        } else if (currentEvent === 'ui_action') {
          capturedUiAction = data as unknown as UIAction;
          updateBotMessage((m) => ({ ...m, uiAction: capturedUiAction }));
        } else if (currentEvent === 'error') {
          const errMessage =
            (typeof data.error === 'string' && data.error) ||
            (typeof data.message === 'string' && data.message) ||
            'Streaming request failed';
          throw new Error(errMessage);
        } else if (currentEvent === 'done') {
          streamCompleted = true;
          if (data.uiAction) {
            capturedUiAction = data.uiAction as UIAction;
          }
          if (typeof data.intent === 'string') {
            capturedIntent = data.intent;
          }
          const doneReply = typeof data.reply === 'string' ? data.reply : '';
          if (doneReply && !accumulatedText.trim()) {
            accumulatedText = doneReply;
          }
          const finalText = accumulatedText.trim()
            ? accumulatedText
            : doneReply.trim()
              ? doneReply
              : capturedUiAction
                ? ''
                : 'No response received.';

          updateBotMessage((m) => ({
            ...m,
            text: finalText || m.text,
            statusText: undefined,
            uiAction: capturedUiAction || m.uiAction,
            intent: capturedIntent,
            isStreaming: false,
          }));
        }

        return false;
      };

      while (true) {
        if (abortController.signal.aborted || activeRequestIdRef.current !== currentRequestId) {
          void reader.cancel().catch(() => {});
          return false;
        }

        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          if (processSseLine(rawLine)) return false;
        }
      }

      if (abortController.signal.aborted || activeRequestIdRef.current !== currentRequestId) {
        return false;
      }

      buffer += decoder.decode();
      if (buffer) {
        for (const rawLine of buffer.split('\n')) {
          if (processSseLine(rawLine)) return false;
        }
      }

      if (abortController.signal.aborted || activeRequestIdRef.current !== currentRequestId) {
        return false;
      }

      if (!streamCompleted) {
        const finalText = accumulatedText.trim()
          ? accumulatedText
          : capturedUiAction
            ? ''
            : 'No response received.';
        updateBotMessage((m) => ({
          ...m,
          text: finalText || m.text,
          statusText: undefined,
          uiAction: capturedUiAction || m.uiAction,
          intent: capturedIntent,
          isStreaming: false,
        }));
      }

      return true;
    } catch (err: unknown) {
      if (abortController.signal.aborted || activeRequestIdRef.current !== currentRequestId) {
        return false;
      }
      console.error('AI chat error:', err);
      const errorMessage = 'Unable to reach Yoho right now. Please try again.';
      setError(errorMessage);
      updateBotMessage((m) => ({
        ...m,
        text: errorMessage,
        statusText: undefined,
        isStreaming: false,
      }));
      return false;
    } finally {
      if (activeRequestIdRef.current === currentRequestId) {
        activeAbortControllerRef.current = null;
        activeBotMessageIdRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleRetry = () => {
    if (!lastQueryRef.current || isLoading) return;
    void handleSend(lastQueryRef.current);
  };

  const handleResetClick = () => {
    const hasConversation = messages.length > 1 || Boolean(messages[0]?.uiAction);
    if (hasConversation && !confirmingReset) {
      setConfirmingReset(true);
      resetTimerRef.current = window.setTimeout(() => {
        setConfirmingReset(false);
        resetTimerRef.current = null;
      }, RESET_CONFIRM_TIMEOUT_MS);
      return;
    }

    clearResetConfirmation();
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
      activeAbortControllerRef.current = null;
    }
    activeRequestIdRef.current++;
    activeBotMessageIdRef.current = null;
    lastQueryRef.current = null;
    setIsLoading(false);
    setError(null);
    setShowScrollBottom(false);
    isNearBottomRef.current = true;

    const newConvId = createConversationId();
    setConversationId(newConvId);
    safeSessionStorage.setItem(CONV_ID_STORAGE_KEY, newConvId);
    setMessages([createWelcomeMessage(`welcome-${Date.now()}`)]);
  };

  if (!isReady) {
    return null;
  }

  const morphTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.34, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="ai-chat-root">
      <LayoutGroup id="yoho-chat-morph">
        {!isOpen ? (
          <div className="ai-chat-launcher-wrap">
            <motion.button
              ref={launcherBtnRef}
              key="chat-launcher"
              type="button"
              layoutId={prefersReducedMotion ? undefined : 'yoho-chat-surface'}
              layoutDependency={isOpen}
              initial={hasOpenedOnce || prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={{
                layout: morphTransition,
                opacity: { duration: 0.2 },
                y: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                scale: { duration: 0.12 },
              }}
              onClick={() => {
                setHasOpenedOnce(true);
                setIsOpen(true);
              }}
              className="ai-chat-launcher-btn"
              style={{ borderRadius: CHAT_CORNER_RADIUS }}
              aria-label="Meet Yoho — Open AI Chat"
            >
              <motion.span
                className="ai-chat-launcher-inner"
                initial={hasOpenedOnce && !prefersReducedMotion ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.01 : 0.14,
                  delay: hasOpenedOnce && !prefersReducedMotion ? 0.12 : 0,
                }}
              >
                <span className="ai-chat-launcher-label">Meet Yoho</span>
                <span className="launcher-avatar-box" aria-hidden="true">
                  <span className="launcher-yoho-wrap">
                    <img
                      src={YOHO_ICON_SRC}
                      alt=""
                      aria-hidden="true"
                      className="yoho-chat-btn-img"
                    />
                  </span>
                  <span className="launcher-status-dot" />
                </span>
              </motion.span>
            </motion.button>
          </div>
        ) : (
          <>
            <div
              className="ai-chat-backdrop"
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              ref={windowRef}
              key="chat-window"
              layoutId={prefersReducedMotion ? undefined : 'yoho-chat-surface'}
              layoutDependency={isOpen}
              className="ai-chat-window"
              initial={prefersReducedMotion ? { opacity: 0 } : undefined}
              animate={{ opacity: 1 }}
              transition={{
                layout: morphTransition,
                opacity: { duration: prefersReducedMotion ? 0.01 : 0.15 },
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="yoho-chat-dialog-title"
              style={
                !isMobile
                  ? {
                      left: `${bounds.x}px`,
                      top: `${bounds.y}px`,
                      width: `${bounds.width}px`,
                      height: `${bounds.height}px`,
                      right: 'auto',
                      bottom: 'auto',
                      borderRadius: CHAT_CORNER_RADIUS,
                    }
                  : { borderRadius: CHAT_CORNER_RADIUS }
              }
            >
              <motion.div
                className="ai-chat-window-content"
                initial={prefersReducedMotion ? false : { opacity: 0.25 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.14,
                  delay: 0,
                  ease: 'easeOut',
                }}
              >
                {!isMobile &&
                  RESIZE_HANDLES.map(({ direction, className, title, cornerMark }) => (
                    <div
                      key={direction}
                      className={`chat-resize-handle ${className}`}
                      onPointerDown={(e) => handleResizeStart(e, direction)}
                      title={title}
                      aria-hidden="true"
                    >
                      {cornerMark && (
                        <span
                          className={
                            cornerMark === 'se'
                              ? 'resize-corner-mark resize-corner-mark-se'
                              : 'resize-corner-mark'
                          }
                        />
                      )}
                    </div>
                  ))}

                <div
                  className={`chat-header ${!isMobile ? 'chat-header-draggable' : ''}`}
                  onPointerDown={handleHeaderPointerDown}
                  title={!isMobile ? 'Drag to move' : undefined}
                >
                  <div className="chat-header-info">
                    <div className="agent-avatar-wrap">
                      <img
                        src={YOHO_ICON_SRC}
                        alt=""
                        aria-hidden="true"
                        className="yoho-header-avatar"
                      />
                      <span
                        className={`agent-status-indicator ${isLoading ? 'is-streaming' : ''}`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="chat-header-copy">
                      <div className="chat-header-title">
                        <span id="yoho-chat-dialog-title">Yoho · AI Agent</span>
                        <span className={`chat-badge ${isLoading ? 'is-streaming' : ''}`}>
                          {isLoading ? 'THINKING' : 'LIVE'}
                        </span>
                      </div>
                      <div className="chat-header-subtitle">
                        {isLoading ? 'Streaming response...' : 'Multi-Agent RAG · Ready'}
                      </div>
                    </div>
                  </div>

                  <div className="chat-header-actions">
                    {!isMobile && (
                      <button
                        type="button"
                        onClick={handleToggleMaximize}
                        className="chat-action-btn"
                        title={isMaximized ? 'Restore size' : 'Maximize chat'}
                        aria-label={isMaximized ? 'Restore size' : 'Maximize chat'}
                      >
                        {isMaximized ? (
                          <Minimize2 size={14} aria-hidden="true" />
                        ) : (
                          <Maximize2 size={14} aria-hidden="true" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleResetClick}
                      className={`chat-action-btn ${confirmingReset ? 'chat-reset-confirm' : ''}`}
                      title={
                        confirmingReset ? 'Click again to clear chat' : 'Reset conversation'
                      }
                      aria-label={
                        confirmingReset ? 'Confirm reset conversation' : 'Reset conversation'
                      }
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      {confirmingReset && <span>Reset?</span>}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="chat-action-btn chat-close-btn"
                      title="Close chat (Esc)"
                      aria-label="Close chat"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="chat-messages-stage">
                  <div
                    ref={messagesContainerRef}
                    className="chat-messages-container"
                    role="log"
                    aria-live="polite"
                    aria-relevant="additions text"
                    onScroll={handleMessagesScroll}
                  >
                    {messages.map((msg) => (
                      <ChatMessageBubble
                        key={msg.id}
                        message={msg}
                        showBubble={hasBubblePayload(msg)}
                        isLoading={isLoading}
                        onSubmitAction={(text) => handleSend(text)}
                        onActionSubmitted={handleActionSubmitted}
                      />
                    ))}

                    {messages.length <= 1 && !isLoading && (
                      <div className="chat-quick-prompts">
                        <div className="quick-prompts-label">Try asking</div>
                        <div className="quick-prompts-list">
                          {QUICK_PROMPTS.map((item) => (
                            <button
                              key={item.category}
                              type="button"
                              className={`quick-prompt-btn prompt-${item.category}`}
                              onClick={() => void handleSend(item.prompt)}
                            >
                              <span className="quick-prompt-icon" aria-hidden="true">
                                {renderPromptIcon(item.category)}
                              </span>
                              <span className="quick-prompt-copy">
                                <span className="quick-prompt-title">{item.label}</span>
                                <span className="quick-prompt-preview">{item.prompt}</span>
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {showScrollBottom && (
                    <button
                      type="button"
                      className="chat-scroll-bottom-btn"
                      onClick={() => scrollToBottom()}
                      aria-label="Scroll to latest messages"
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                      <span>Latest</span>
                    </button>
                  )}
                </div>

                {error && (
                  <div className="chat-error-bar" role="alert">
                    <div className="chat-error-copy">
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                    {lastQueryRef.current && !isLoading && (
                      <button
                        type="button"
                        className="chat-retry-btn"
                        onClick={handleRetry}
                      >
                        <RefreshCw size={12} aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                )}

                <ChatComposer
                  value={input}
                  isLoading={isLoading}
                  inputRef={inputRef}
                  onChange={setInput}
                  onSubmit={() => void handleSend()}
                  onStop={handleStop}
                />
              </motion.div>
            </motion.div>
          </>
        )}
      </LayoutGroup>
    </div>
  );
};

export default AIChat;
