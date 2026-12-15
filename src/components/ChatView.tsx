import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { ChatMessage } from '../types';
import { QuantumLunyxEntity, LunyxMood } from './QuantumLunyxEntity';

interface ChatViewProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  isTyping: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  isStreaming,
  isTyping,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const mood: LunyxMood = isStreaming
    ? 'thinking'
    : isTyping
    ? 'listening'
    : 'idle';

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 w-full">
        <QuantumLunyxEntity mood={mood} />
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 space-y-5 max-w-3xl w-full mx-auto">
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        return (
          <div
            key={msg.id}
            className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1.5 px-1 text-[11px] text-zinc-500">
              <span className="font-medium text-zinc-400">{isUser ? 'Você' : 'Lunyx 2.0'}</span>
            </div>

            <div
              className={`relative rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-[90%] sm:max-w-[85%] break-words ${
                isUser
                  ? 'bg-zinc-900 text-white border border-zinc-700/80 rounded-tr-sm'
                  : 'bg-black text-zinc-100 border border-zinc-800 rounded-tl-sm'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>

              {!isUser && msg.content && (
                <div className="mt-3 pt-2 border-t border-zinc-900 flex items-center gap-2 text-zinc-500 text-xs">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="p-1 rounded hover:text-white hover:bg-zinc-900 transition-colors flex items-center gap-1"
                    aria-label="Copiar texto da mensagem"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span className="text-[10px] text-white">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span className="text-[10px]">Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {isStreaming && (
        <div className="flex items-center gap-2 text-xs text-zinc-400 py-1 px-1">
          <span className="w-2 h-2 rounded-full bg-zinc-300 animate-pulse" />
          <span>Gerando resposta...</span>
        </div>
      )}
    </div>
  );
};
