import { useState, useEffect, useRef, useCallback } from 'react';
import { ChatView } from './components/ChatView';
import { ChatInput } from './components/ChatInput';
import { ModelDownloadBanner } from './components/ModelDownloadBanner';
import { AppSettings, ChatMessage, ChatSession } from './types';
import { AVAILABLE_WEBLLM_MODELS } from './utils/constants';
import {
  loadStoredSettings,
  saveStoredSettings,
  generateSessionTitle,
} from './utils/storage';
import {
  streamWebLLMCompletion,
  ModelProgressReport,
  checkWebGPUSupport,
} from './services/webllmService';
import {
  probeOllamaServer,
  streamOllamaCompletion,
} from './services/ollamaService';
import { streamWllamaCompletion } from './services/wllamaService';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadStoredSettings());
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId] = useState<string>(() => 'session_' + Date.now());

  const [isStreaming, setIsStreaming] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [modelProgress, setModelProgress] = useState<ModelProgressReport | null>(null);
  const [isModelReady, setIsModelReady] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.removeItem('lunyx_chat_sessions_v1');
      localStorage.removeItem('lunyx_current_session_id_v1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentSession = sessions.find((s) => s.id === currentSessionId) || {
    id: currentSessionId,
    title: 'Nova Conversa',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
    engine: settings.engineMode,
    modelId:
      settings.engineMode === 'webllm'
        ? settings.webllmModelId
        : settings.ollamaModel,
  };

  const currentModelName =
    settings.engineMode === 'ollama'
      ? settings.ollamaModel
      : AVAILABLE_WEBLLM_MODELS.find((m) => m.id === settings.webllmModelId)?.name ||
        'Qwen 2.5 (llama.cpp WASM)';

  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isStreaming) return;

      const trimmed = text.trim();

      // Invisible power-user slash commands for pointing to a local/LAN Ollama server
      if (trimmed.toLowerCase().startsWith('/ollama ')) {
        const newHost = trimmed.slice(8).trim();
        const updated: AppSettings = { ...settings, engineMode: 'ollama', ollamaHost: newHost };
        setSettings(updated);
        saveStoredSettings(updated);
        const probe = await probeOllamaServer(newHost, 1200);
        const sysReply: ChatMessage = {
          id: 'msg_asst_' + Date.now(),
          role: 'assistant',
          content: probe.available
            ? `Conectado ao servidor Ollama em ${newHost}. Modelos disponíveis: ${probe.models.join(', ') || settings.ollamaModel}.`
            : `Endereço Ollama salvo (${newHost}), mas não respondeu ainda. Verifique se o Ollama está rodando com OLLAMA_HOST=0.0.0.0 e OLLAMA_ORIGINS="*".`,
          timestamp: Date.now(),
        };
        const userMsg: ChatMessage = {
          id: 'msg_user_' + (Date.now() - 1),
          role: 'user',
          content: trimmed,
          timestamp: Date.now() - 1,
        };
        setSessions((prev) => [
          {
            ...currentSession,
            title: generateSessionTitle(trimmed),
            updatedAt: Date.now(),
            messages: [...currentSession.messages, userMsg, sysReply],
          },
          ...prev.filter((s) => s.id !== currentSessionId),
        ]);
        return;
      }

      if (trimmed.toLowerCase().startsWith('/modelo ')) {
        const newModel = trimmed.slice(8).trim();
        const updated: AppSettings = { ...settings, ollamaModel: newModel };
        setSettings(updated);
        saveStoredSettings(updated);
        const userMsg: ChatMessage = {
          id: 'msg_user_' + (Date.now() - 1),
          role: 'user',
          content: trimmed,
          timestamp: Date.now() - 1,
        };
        const sysReply: ChatMessage = {
          id: 'msg_asst_' + Date.now(),
          role: 'assistant',
          content: `Modelo Ollama atualizado para: ${newModel}`,
          timestamp: Date.now(),
        };
        setSessions((prev) => [
          {
            ...currentSession,
            title: generateSessionTitle(trimmed),
            updatedAt: Date.now(),
            messages: [...currentSession.messages, userMsg, sysReply],
          },
          ...prev.filter((s) => s.id !== currentSessionId),
        ]);
        return;
      }

      const userMessage: ChatMessage = {
        id: 'msg_user_' + Date.now(),
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      };

      const assistantMessageId = 'msg_asst_' + (Date.now() + 1);
      const assistantPlaceholder: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: Date.now() + 1,
        modelUsed: currentModelName,
      };

      const updatedMessages = [...currentSession.messages, userMessage, assistantPlaceholder];
      const isFirstMessage = currentSession.messages.length === 0;
      const sessionTitle = isFirstMessage ? generateSessionTitle(trimmed) : currentSession.title;

      setSessions((prev) => {
        const existing = prev.find((s) => s.id === currentSessionId);
        if (existing) {
          return prev.map((s) =>
            s.id === currentSessionId
              ? {
                  ...s,
                  title: sessionTitle,
                  updatedAt: Date.now(),
                  messages: updatedMessages,
                }
              : s
          );
        } else {
          return [
            {
              ...currentSession,
              title: sessionTitle,
              updatedAt: Date.now(),
              messages: updatedMessages,
            },
            ...prev,
          ];
        }
      });

      setIsStreaming(true);
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      const startTime = Date.now();
      let generatedTokenCount = 0;
      let accumulatedContent = '';

      const updateAssistantContent = (chunk: string) => {
        accumulatedContent += chunk;
        generatedTokenCount += Math.max(1, Math.round(chunk.length / 4));
        const elapsedSec = Math.max(0.1, (Date.now() - startTime) / 1000);
        const tokensPerSec = generatedTokenCount / elapsedSec;

        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== currentSessionId) return s;
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === assistantMessageId
                  ? { ...m, content: accumulatedContent, tokensPerSec }
                  : m
              ),
            };
          })
        );
      };

      try {
        // 1. Auto-detect open-source Ollama server via official ollama/browser SDK
        const ollamaProbe = await probeOllamaServer(settings.ollamaHost, 600);
        if (ollamaProbe.available) {
          const activeModel =
            ollamaProbe.models.includes(settings.ollamaModel)
              ? settings.ollamaModel
              : ollamaProbe.models[0] || settings.ollamaModel;

          await streamOllamaCompletion(
            settings.ollamaHost,
            activeModel,
            [...currentSession.messages, userMessage],
            settings.systemPrompt,
            settings.temperature,
            (chunk) => updateAssistantContent(chunk),
            abortController.signal
          );
        } else {
          // 2. Try GPU-accelerated open-source WebLLM if WebGPU (with shader-f16) is available
          let usedWebGPU = false;
          const webgpuCheck = await checkWebGPUSupport();
          if (webgpuCheck.supported) {
            try {
              await streamWebLLMCompletion(
                settings.webllmModelId,
                [...currentSession.messages, userMessage],
                settings.systemPrompt,
                settings.temperature,
                (chunk) => updateAssistantContent(chunk),
                {
                  onProgress: (report) => {
                    setModelProgress(report);
                    if (report.progress >= 1) {
                      setIsModelReady(true);
                    }
                  },
                },
                abortController.signal
              );
              setIsModelReady(true);
              usedWebGPU = true;
            } catch (webgpuErr) {
              if (abortController.signal.aborted || accumulatedContent.length > 0) {
                throw webgpuErr;
              }
              // Runtime WebGPU failure (e.g. missing shader-f16 or device loss) -> fall back to llama.cpp WASM
            }
          }

          if (!usedWebGPU) {
            // 3. Universal open-source llama.cpp WebAssembly fallback (@wllama/wllama)
            await streamWllamaCompletion(
              [...currentSession.messages, userMessage],
              settings.systemPrompt,
              settings.temperature,
              (chunk) => updateAssistantContent(chunk),
              (report) => {
                setModelProgress(report);
                if (report.progress >= 1) {
                  setIsModelReady(true);
                }
              },
              abortController.signal
            );
            setIsModelReady(true);
          }
        }
      } catch (err: unknown) {
        if (!abortController.signal.aborted) {
          const errMsg = err instanceof Error ? err.message : String(err);
          updateAssistantContent(`\n\n[Erro]: ${errMsg}`);
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [
      isStreaming,
      currentSession,
      currentSessionId,
      currentModelName,
      settings,
    ]
  );

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  return (
    <div className="flex h-screen w-screen bg-black text-white flex-col overflow-hidden">
      <ModelDownloadBanner
        report={modelProgress}
        isReady={isModelReady}
        modelName={currentModelName}
      />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <ChatView
          messages={currentSession.messages}
          isStreaming={isStreaming}
          isTyping={isTyping}
        />

        <ChatInput
          onSendMessage={handleSendMessage}
          onStop={handleStop}
          onTypingChange={setIsTyping}
          isStreaming={isStreaming}
        />
      </main>
    </div>
  );
}
