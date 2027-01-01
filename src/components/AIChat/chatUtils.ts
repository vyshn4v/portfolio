import type { Message } from './types';

export const YOHO_ICON_SRC = '/Kawaii Ghost Coder Icon.png';
export const CONV_ID_STORAGE_KEY = 'vyshnav_chat_conv_id';
export const MESSAGES_STORAGE_KEY = 'vyshnav_yoho_messages';

export interface QuickPromptItem {
  label: string;
  prompt: string;
  category: 'work' | 'architecture' | 'project' | 'schedule';
}

export const QUICK_PROMPTS: QuickPromptItem[] = [
  {
    label: 'Work at Neutrinos',
    prompt: 'What did Vyshnav build at Neutrinos?',
    category: 'work',
  },
  {
    label: 'Yoho Architecture',
    prompt: 'How was Yoho AI-Agent architected?',
    category: 'architecture',
  },
  {
    label: 'Domain Scanner SaaS',
    prompt: 'Tell me about the Domain Scanner SaaS platform',
    category: 'project',
  },
  {
    label: 'Book a Consultation',
    prompt: 'Schedule a technical consultation with Vyshnav',
    category: 'schedule',
  },
];

/**
 * Formats the current local clock time for display beneath chat messages.
 */
export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Creates a unique conversation ID with safe fallback for non-HTTPS/older browsers.
 */
export function createConversationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Single source of truth for Yoho's welcome greeting (initial load and reset).
 */
export function createWelcomeMessage(id: string = 'welcome-1'): Message {
  return {
    id,
    sender: 'assistant',
    text: "👋 Hi! I'm Yoho, Vyshnav's AI assistant. Ask me about his backend engineering work at Neutrinos, multi-agent RAG projects, or tech stack—or book a technical consultation.",
    timestamp: formatTimestamp(),
  };
}

/**
 * Maps backend SSE node status codes to concise, human-readable status messages.
 */
export function formatStatus(data: { node?: string; status?: string }): string {
  switch (data.status) {
    case 'understanding_query':
      return 'Analyzing your query...';
    case 'searching_knowledge_base':
      return "Searching Vyshnav's knowledge base...";
    case 'verifying_relevance':
      return 'Verifying technical relevance...';
    case 'generating_answer':
      return 'Drafting response...';
    case 'starting':
      return 'Preparing response...';
    default:
      if (data.status) {
        return `${data.status.replace(/_/g, ' ')}...`;
      }
      return 'Thinking...';
  }
}

/**
 * Guarded sessionStorage helper that gracefully degrades when storage is unavailable.
 */
export const safeSessionStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === 'undefined') return null;
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(key, value);
      }
    } catch {
      // Ignore quota or privacy-mode storage errors
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore privacy-mode storage errors
    }
  },
};

/**
 * Normalizes the configured chat endpoint into its SSE streaming URL.
 */
export function getStreamUrl(endpoint: string): string {
  return endpoint.endsWith('/stream')
    ? endpoint
    : `${endpoint.replace(/\/+$/, '')}/stream`;
}

/**
 * Validates that a link uses only safe HTTP or HTTPS schemes (OWASP XSS protection).
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Splits sentence-ending punctuation off a bare URL so links remain valid.
 */
export function splitTrailingUrlPunctuation(rawUrl: string): {
  cleanUrl: string;
  trailing: string;
} {
  let cleanUrl = rawUrl;
  let trailing = '';

  while (/[.,;:!?)\]]$/.test(cleanUrl)) {
    const lastChar = cleanUrl.slice(-1);
    // Keep balanced closing parens (e.g. Wikipedia URLs)
    if (lastChar === ')') {
      const openCount = (cleanUrl.match(/\(/g) || []).length;
      const closeCount = (cleanUrl.match(/\)/g) || []).length;
      if (closeCount <= openCount) break;
    }
    cleanUrl = cleanUrl.slice(0, -1);
    trailing = lastChar + trailing;
  }

  return { cleanUrl, trailing };
}
