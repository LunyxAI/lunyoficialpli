import React, { useRef, useState, useEffect } from 'react';
import { QuantumSendCore } from './QuantumSendCore';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onStop: () => void;
  onTypingChange?: (isTyping: boolean) => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onStop,
  onTypingChange,
  isStreaming,
  disabled = false,
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 140)}px`;
    }
    onTypingChange?.(Boolean(text.trim()));
  }, [text, onTypingChange]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isStreaming || disabled) return;
    onSendMessage(text.trim());
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = Boolean(text.trim()) && !disabled;

  return (
    <div className="sticky bottom-0 z-20 w-full bg-gradient-to-t from-black via-black/95 to-transparent pb-6 pt-3 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="lunyx-input-orbit shadow-[0_0_32px_rgba(255,255,255,0.06)]">
          <form
            onSubmit={handleSubmit}
            className="relative z-10 flex items-center gap-2 p-1 pl-4 rounded-2xl bg-black"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem..."
              aria-label="Digite sua mensagem"
              disabled={disabled}
              className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 resize-none py-3 px-1 focus:outline-none max-h-36 leading-relaxed"
            />

            <QuantumSendCore
              canSend={canSend}
              isStreaming={isStreaming}
              onStop={onStop}
            />
          </form>
        </div>
      </div>
    </div>
  );
};
