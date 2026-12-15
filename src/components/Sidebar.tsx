import React from 'react';
import { Plus, Trash2, Download, X, MessageSquare } from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onExportSessions: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onExportSessions,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-80 max-w-[85vw] bg-black border-r border-zinc-900 h-full flex flex-col z-50 text-white shadow-2xl">
        {/* Top Header */}
        <div className="p-4 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-zinc-900 border border-zinc-750 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">L2</span>
            </div>
            <span className="font-semibold text-sm text-white">Conversas</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
            aria-label="Fechar menu lateral"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            onClick={() => {
              onNewChat();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-black font-semibold text-xs transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Conversa</span>
          </button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
          {sessions.length === 0 ? (
            <div className="text-center py-12 px-4 text-xs text-zinc-600">
              Nenhuma conversa salva ainda.
            </div>
          ) : (
            sessions.map((s) => {
              const isActive = s.id === currentSessionId;
              return (
                <div
                  key={s.id}
                  className={`group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-900 text-white font-medium border border-zinc-800'
                      : 'text-zinc-400 hover:bg-zinc-950 hover:text-zinc-200'
                  }`}
                  onClick={() => {
                    onSelectSession(s.id);
                    onClose();
                  }}
                >
                  <div className="flex items-center gap-2 truncate mr-2">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
                    <span className="truncate">{s.title || 'Conversa sem título'}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Deseja excluir esta conversa?')) {
                        onDeleteSession(s.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity shrink-0"
                    title="Excluir conversa"
                    aria-label={`Excluir conversa ${s.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Footer Actions */}
        <div className="p-3 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-400">
          <button
            onClick={onExportSessions}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-zinc-900 hover:text-white transition-colors"
            title="Exportar todas as conversas como arquivo JSON"
          >
            <Download className="w-3.5 h-3.5 text-zinc-500" />
            <span>Exportar Backup</span>
          </button>

          <span className="text-[10px] text-zinc-600 font-mono">100% Offline</span>
        </div>
      </div>
    </div>
  );
};
