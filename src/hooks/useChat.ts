import { useState, useCallback, useRef, useEffect } from 'react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export interface UseChatOptions {
  initialMessages?: ChatMessage[];
  onSendMessage?: (message: string) => Promise<string>;
  autoScroll?: boolean;
}

export interface UseChatReturn {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  sendCode: (code: string, language: string) => Promise<void>;
  clearMessages: () => void;
  appendMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
}

export function useChat({
  initialMessages = [],
  onSendMessage,
  autoScroll = true,
}: UseChatOptions = {}): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (autoScroll && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [autoScroll]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const appendMessage = useCallback((message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMessage: ChatMessage = {
      ...message,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      appendMessage({ role: 'user', content });
      setIsLoading(true);
      setError(null);

      try {
        if (onSendMessage) {
          const response = await onSendMessage(content);
          appendMessage({ role: 'ai', content: response });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to send message';
        setError(message);
        appendMessage({ role: 'ai', content: `Error: ${message}` });
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, onSendMessage, appendMessage]
  );

  const sendCode = useCallback(
    async (code: string, language: string) => {
      const content = `Here is my solution:\n\`\`\`${language}\n${code}\n\`\`\``;
      await sendMessage(content);
    },
    [sendMessage]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    sendCode,
    clearMessages,
    appendMessage,
  };
}
