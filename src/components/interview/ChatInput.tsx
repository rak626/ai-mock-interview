'use client';

import { useState, useCallback } from 'react';
import { Button } from '~/components/ui';

export interface ChatInputProps {
  onSend: (content: string) => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatInput({
  onSend,
  disabled = false,
  isLoading = false,
  placeholder = "Type your message... (Shift+Enter for new line)",
  className = '',
}: ChatInputProps) {
  const [value, setValue] = useState('');

  const handleSend = useCallback(async () => {
    if (!value.trim() || disabled || isLoading) return;
    
    const message = value;
    setValue('');
    await onSend(message);
  }, [value, disabled, isLoading, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`flex gap-2 rounded-lg bg-slate-800 p-3 ${className}`}>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={2}
        disabled={disabled || isLoading}
        className="flex-1 resize-none rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 text-sm text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      />
      <Button
        onClick={handleSend}
        disabled={disabled || isLoading || !value.trim()}
        isLoading={isLoading}
        variant="primary"
        className="self-end"
      >
        Send
      </Button>
    </div>
  );
}
