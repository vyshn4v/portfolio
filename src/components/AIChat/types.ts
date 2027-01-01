export interface FormField {
  name: string;
  type?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
}

export interface UIAction {
  type: string;
  title?: string;
  email?: string;
  length?: number;
  description?: string;
  placeholder?: string;
  fields?: FormField[];
  submitted?: boolean;
  submittedValue?: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  statusText?: string;
  uiAction?: UIAction | null;
  intent?: string;
  isStreaming?: boolean;
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';
