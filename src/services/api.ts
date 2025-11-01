import { MessageRequest, MessageResponse } from '../types/types';
import Constants from 'expo-constants';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: Constants.expoConfig?.extra?.openaiApiKey,
  dangerouslyAllowBrowser: true,
});

let abortController: AbortController | null = null;

const generateUniqueId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${timestamp}-${randomPart}`;
};

export const createSession = async (): Promise<string> => {
  const sessionId = generateUniqueId();
  return sessionId;
};

export const sendMessage = async (request: MessageRequest): Promise<MessageResponse> => {
  if (abortController) {
    abortController.abort('Request superseded by new message');
  }

  abortController = new AbortController();
  const signal = abortController.signal;

  const startTime = Date.now();

  try {
    const { context, message } = request;
    let updatedContext = { ...context };
    let reply = '';

    switch (context.state) {
      case 'greeting':
        reply = "Hi! I'm your support assistant. What product can I help you with today?";
        updatedContext.state = 'collecting_product';
        break;

      case 'collecting_product':
        updatedContext.product = message;
        reply = `Got it — which issue are you running into with ${message}?`;
        updatedContext.state = 'collecting_issue';
        break;

      case 'collecting_issue':
        updatedContext.issue = message;
        reply = `Understood: ${message}. How urgent is this — low, medium, or high?`;
        updatedContext.state = 'collecting_urgency';
        break;

      case 'collecting_urgency':
        const urgency = message.toLowerCase();
        if (['low', 'medium', 'high'].includes(urgency)) {
          updatedContext.urgency = urgency as 'low' | 'medium' | 'high';
          reply = `I'm creating a ticket for ${updatedContext.product}: ${updatedContext.issue} (${urgency}). Submit now?`;
          updatedContext.state = 'confirming';
        } else {
          reply = "Please specify the urgency as low, medium, or high.";
        }
        break;

      case 'confirming':
        if (message.toLowerCase().includes('yes')) {
          const ticketId = `T-${Math.floor(1000 + Math.random() * 9000)}`;
          updatedContext.ticketId = ticketId;
          updatedContext.state = 'complete';
          reply = `Ticket #${ticketId} submitted. We'll follow up shortly.`;
        } else {
          reply = "Would you like to make any changes? Please confirm when you're ready.";
        }
        break;

      case 'complete':
        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: "You are a helpful support assistant. The user has already submitted a support ticket. Be friendly and helpful, but don't create new tickets." },
            { role: "user", content: message }
          ],
          max_tokens: 150,
        }, { signal });

        reply = completion.choices[0].message.content || "I'm here to help with any other questions.";
        break;
    }

    const latencyMs = Date.now() - startTime;
    
    return {
      reply,
      context: updatedContext,
      latencyMs,
    };
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw new Error('Request was cancelled');
    }
    
    const errorResponse = {
      reply: '',
      context: request.context,
      retryAfterMs: 2000
    };
    
    if (error.status) {
      return {
        ...errorResponse,
        error: `OpenAI API error: ${error.status} - ${error.message || 'Unknown error'}`,
      };
    }

    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
      return {
        ...errorResponse,
        error: 'Connection timeout. Please check your internet connection and try again.',
        retryAfterMs: 3000,
      };
    }

    return {
      ...errorResponse,
      error: 'Failed to send message. Please try again.',
    };
  } finally {
    if (abortController && abortController.signal === signal) {
      abortController = null;
    }
  }
};

export const cancelActiveRequest = (): void => {
  if (abortController) {
    abortController.abort('User cancelled request');
    abortController = null;
  }
};