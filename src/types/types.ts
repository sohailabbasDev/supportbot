export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  ts: number;
}

export interface ChatContext {
  product: string | null;
  issue: string | null;
  urgency: 'low' | 'medium' | 'high' | null;
  ticketId: string | null;
  state: 'greeting' | 'collecting_product' | 'collecting_issue' | 'collecting_urgency' | 'confirming' | 'complete';
}

export interface ChatSession {
  sessionId: string;
  messages: Message[];
  context: ChatContext;
  pending: boolean;
  lastLatencyMs: number;
  errors: string[];
}

export interface SessionResponse {
  sessionId: string;
}

export interface MessageRequest {
  sessionId: string;
  message: string;
  context: ChatContext;
}

export interface MessageResponse {
  reply: string;
  context: ChatContext;
  latencyMs?: number;
  error?: string;
  retryAfterMs?: number;
}