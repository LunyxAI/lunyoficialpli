import React, { useState, useEffect } from 'react';
import { X, Cpu, Server, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { AppSettings, EngineMode } from '../types';
import { AVAILABLE_WEBLLM_MODELS, SYSTEM_PERSONAS } from '../utils/constants';
import { checkWebGPUSupport } from '../services/webllmService';
import { fetchOllamaModels } from '../utils/ollama';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [current, setCurrent] = useState<AppSettings>(settings);
  const [testingOllama, setTestingOllama] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [availableOllamaModels, setAvailableOllamaModels] = useState<string[]>([]);

  if (!isOpen) return null;

  const [webgpu, setWebgpu] = useState<{ supported: boolean; reason?: string }>({ supported: true });

  useEffect(() => {
    if (isOpen) {
      checkWebGPUSupport().then(setWebgpu);
    }
  }, [isOpen]);

  const handleTestOllama = async () => {
    setTestingOllama(true);
    setOllamaStatus(null);
    try {
      const models = await fetchOllamaModels(current.ollamaHost);
      const names = models.map((m) => m.name);
      setAvailableOllamaModels(names);
      if (names.length > 0 && !names.includes(current.ollamaModel)) {
        setCurrent((prev) => ({ ...prev, ollamaModel: names[0] }));
      }
      setOllamaStatus({
        ok: true,
        msg: `Conexão bem-sucedida! ${names.length} modelo(s) encontrado(s) no PC.`,
      });
    } catch (err) {
      setOllamaStatus({
        ok: false,
        msg: err instanceof Error ? err.message : 'Falha ao conectar no Ollama.',
      });
    } finally {
      setTestingOllama(false);
    }
  };

  const handleSave = () => {
    onSave(current);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm">
      <div className="w-full max-w-xl max-h-[90vh] bg-black border border-zinc-800 rounded-2xl flex flex-col shadow-2xl text-zinc-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-900 flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">Configurações</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Motor de execução e modelos locais</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
            aria-label="Fechar configurações"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs sm:text-sm">
          {/* Engine Selector */}
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
              Motor de Execução
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 rounded-xl border border-zinc-900">
              <button
                type="button"
                onClick={() => setCurrent({ ...current, engineMode: 'webllm' as EngineMode })}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-medium transition-all ${
                  current.engineMode === 'webllm'
                    ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Cpu className="w-4 h-4" />
                <span>Navegador (WebGPU)</span>
              </button>

              <button
                type="button"
                onClick={() => setCurrent({ ...current, engineMode: 'ollama' as EngineMode })}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-medium transition-all ${
                  current.engineMode === 'ollama'
                    ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Server className="w-4 h-4" />
                <span>Ollama no PC</span>
              </button>
            </div>
          </div>

          {/* Mode 1: WebGPU Browser Details */}
          {current.engineMode === 'webllm' && (
            <div className="space-y-4">
              {!webgpu.supported && (
                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-zinc-400" />
                  <div>
                    <span className="font-semibold text-white">Compatibilidade WebGPU:</span>{' '}
                    {webgpu.reason || 'WebGPU não detectado neste dispositivo.'}
                    <p className="mt-1 text-zinc-400">
                      Você pode usar o <strong>Modo Ollama no PC</strong> via Wi-Fi ou atualizar o navegador.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
                  Escolha o Modelo
                </label>
                <div className="space-y-2">
                  {AVAILABLE_WEBLLM_MODELS.map((m) => {
                    const isSelected = current.webllmModelId === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setCurrent({ ...current, webllmModelId: m.id })}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-500 text-white shadow-sm'
                            : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:border-zinc-800 hover:text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-xs sm:text-sm text-white">{m.name}</span>
                          <span className="text-[11px] font-mono text-zinc-500">{m.size}</span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed mb-1">{m.description}</p>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                          <span>{m.vram}</span>
                          <span aria-hidden="true">·</span>
                          <span>{m.recommendedFor}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Mode 2: Ollama PC Details */}
          {current.engineMode === 'ollama' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Endereço do PC na Rede Local (IP ou localhost)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={current.ollamaHost}
                    onChange={(e) => setCurrent({ ...current, ollamaHost: e.target.value })}
                    placeholder="http://192.168.1.50:11434"
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleTestOllama}
                    disabled={testingOllama}
                    className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-semibold text-xs flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${testingOllama ? 'animate-spin' : ''}`} />
                    <span>Testar</span>
                  </button>
                </div>
              </div>

              {ollamaStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                    ollamaStatus.ok
                      ? 'bg-zinc-900 border border-zinc-700 text-zinc-200'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-400'
                  }`}
                >
                  {ollamaStatus.ok ? (
                    <Check className="w-4 h-4 shrink-0 mt-0.5 text-white" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-zinc-400" />
                  )}
                  <span>{ollamaStatus.msg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Modelo do Ollama Selecionado
                </label>
                {availableOllamaModels.length > 0 ? (
                  <select
                    value={current.ollamaModel}
                    onChange={(e) => setCurrent({ ...current, ollamaModel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                  >
                    {availableOllamaModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={current.ollamaModel}
                    onChange={(e) => setCurrent({ ...current, ollamaModel: e.target.value })}
                    placeholder="llama3.2:3b"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-zinc-500 font-mono"
                  />
                )}
              </div>

              <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900 text-[11px] text-zinc-400 space-y-1.5">
                <p className="font-semibold text-white">Como liberar no seu PC para o celular acessar:</p>
                <p>1. No PowerShell do PC, execute:</p>
                <code className="block bg-zinc-900 p-2 rounded text-zinc-200 font-mono select-all">
                  $env:OLLAMA_HOST=&quot;0.0.0.0&quot;; $env:OLLAMA_ORIGINS=&quot;*&quot;; ollama serve
                </code>
                <p>2. Digite <code className="text-white font-mono">ipconfig</code> no PC para pegar seu IPv4 (ex: 192.168.1.50).</p>
              </div>
            </div>
          )}

          {/* Personas / System Prompt */}
          <div className="pt-2 border-t border-zinc-900">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
              Personalidade da IA
            </label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {SYSTEM_PERSONAS.map((p) => {
                const isSelected = current.systemPrompt === p.prompt;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCurrent({ ...current, systemPrompt: p.prompt })}
                    className={`p-2 rounded-xl border text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-zinc-800 border-zinc-500 text-white'
                        : 'bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="font-medium block">{p.name}</span>
                  </button>
                );
              })}
            </div>

            <textarea
              rows={3}
              value={current.systemPrompt}
              onChange={(e) => setCurrent({ ...current, systemPrompt: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-zinc-500 resize-none leading-relaxed"
            />
          </div>

          {/* Temperature */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-400">Criatividade (Temperatura)</label>
              <span className="text-xs font-mono text-white">{current.temperature}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={current.temperature}
              onChange={(e) => setCurrent({ ...current, temperature: parseFloat(e.target.value) })}
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-600 font-mono">
              <span>Mais Preciso</span>
              <span>Mais Criativo</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-900 flex items-center justify-end gap-2 bg-black">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-xs font-medium bg-white hover:bg-zinc-200 text-black shadow-sm transition-all"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};
