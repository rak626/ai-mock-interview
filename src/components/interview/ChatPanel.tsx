'use client';

import { useRef, useEffect } from 'react';
import type { ChatMessage } from '~/types';

export interface ChatPanelProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function ChatPanel({
  messages,
  isLoading = false,
  emptyMessage = 'Start explaining your approach to solve this problem...',
  className = '',
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className={`flex flex-1 flex-col overflow-hidden rounded-lg bg-slate-800 ${className}`}>
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && !isLoading && (
          <div className="flex h-full items-center justify-center text-slate-500">
            <p>{emptyMessage}</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-700 text-white'
              }`}
            >
              <div className="mb-1 text-sm font-medium opacity-80">
                {msg.role === 'user' ? 'You' : 'AI Interviewer'}
              </div>
              <p className={`whitespace-pre-wrap ${msg.role === 'user' ? 'text-base' : 'text-lg leading-7'}`}>
                {msg.content}
              </p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="mb-4 flex justify-start">
            <div className="max-w-[85%] rounded-2xl bg-slate-700 px-4 py-3">
              <div className="mb-1 text-sm font-medium opacity-80">AI Interviewer</div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
