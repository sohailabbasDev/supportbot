import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatContext, ChatSession, Message } from '../types/types';

const generateUniqueId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${randomPart}`;
};

const initialContext: ChatContext = {
  product: null,
  issue: null,
  urgency: null,
  ticketId: null,
  state: 'greeting',
};

const initialState: ChatSession = {
  sessionId: '',
  messages: [],
  context: initialContext,
  pending: false,
  lastLatencyMs: 0,
  errors: [],
};

interface ChatStore extends ChatSession {
  setSessionId: (sessionId: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'ts'>) => void;
  updateContext: (context: Partial<ChatContext>) => void;
  setPending: (pending: boolean) => void;
  setLatency: (latencyMs: number) => void;
  addError: (error: string) => void;
  clearErrors: () => void;
  resetSession: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setSessionId: (sessionId: string) => set({ sessionId }),
      
      addMessage: (message) => {
        const newMessage: Message = {
          id: generateUniqueId(),
          ts: Date.now(),
          ...message,
        };
        
        set((state) => ({
          messages: [...state.messages, newMessage],
        }));
      },
      
      updateContext: (context) => {
        set((state) => ({
          context: { ...state.context, ...context },
        }));
      },
      
      setPending: (pending) => set({ pending }),
      
      setLatency: (latencyMs) => set({ lastLatencyMs: latencyMs }),
      
      addError: (error) => {
        set((state) => ({
          errors: [...state.errors, error],
        }));
      },
      
      clearErrors: () => set({ errors: [] }),
      
      resetSession: () => set({ ...initialState, sessionId: generateUniqueId() }),
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);