import React from 'react';
import { Menu, Settings, CloudUpload, Cpu, Server } from 'lucide-react';
import { EngineMode } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  engineMode: EngineMode;
  modelName: string;
  isOnline: boolean;
  hasMessages: boolean;
  onOpenSidebar: () => void;
  onOpenSettings: () => void;
  onOpenDeployGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  engineMode,
  modelName,
  isOnline,
  hasMessages,
  onOpenSidebar,
  onOpenSettings,
  onOpenDeployGuide,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full h-14 bg-black/90 backdrop-blur-md border-b border-zinc-900 px-3 sm:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Sidebar button and Brand */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenSidebar}
          className="p-2 -ml-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          aria-label="Abrir histórico de conversas"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* When there are active messages, show compact header brand. When screen is empty, the center title dominates */}
        {hasMessages && (
          <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            Lunyx 2.0
          </span>
        )}
      </div>

      {/* Zone 2: Engine status (clean unboxed silver text) */}
      <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400 truncate">
        {engineMode === 'webllm' ? (
          <span className="flex items-center gap-1.5 text-zinc-300">
            <Cpu className="w-3.5 h-3.5 text-zinc-400" />
            <span>WebGPU</span>
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-zinc-300">
            <Server className="w-3.5 h-3.5 text-zinc-400" />
            <span>Ollama PC</span>
          </span>
        )}
        <span aria-hidden="true" className="text-zinc-600">·</span>
        <span className="truncate max-w-[150px] text-zinc-300 font-medium">{modelName}</span>
        <span aria-hidden="true" className="text-zinc-600">·</span>
        <span className={isOnline ? 'text-zinc-400' : 'text-zinc-200 font-medium'}>
          {isOnline ? 'Pronto' : '100% Offline'}
        </span>
      </div>

      {/* Zone 3: Silver action controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <PWAInstallButton />

        <button
          onClick={onOpenDeployGuide}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-colors whitespace-nowrap"
          title="Como publicar no Cloudflare Pages de graça"
          aria-label="Publicar no Cloudflare Pages"
        >
          <CloudUpload className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Publicar</span>
        </button>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          title="Configurações de IA e Modelos"
          aria-label="Abrir configurações"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
