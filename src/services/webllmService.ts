import { ChatMessage } from '../types';

export interface ModelProgressReport {
  text: string;
  progress: number;
}

export interface EngineInitCallback {
  onProgress: (report: ModelProgressReport) => void;
}

// Check WebGPU compatibility
export async function checkWebGPUSupport(): Promise<{ supported: boolean; reason?: string }> {
  if (typeof window === 'undefined') {
    return { supported: false, reason: 'Ambiente não suporta navegador.' };
  }
  if (!('gpu' in navigator)) {
    return {
      supported: false,
      reason: 'WebGPU não está habilitado neste navegador.',
    };
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adapter = await (navigator as any).gpu.requestAdapter();
    if (!adapter) {
      return {
        supported: false,
        reason: 'Nenhum adaptador de GPU compatível encontrado neste navegador.',
      };
    }
    if (!adapter.features?.has?.('shader-f16')) {
      return {
        supported: false,
        reason: 'WebGPU deste navegador não possui suporte à extensão shader-f16.',
      };
    }
  } catch {
    return {
      supported: false,
      reason: 'Falha ao solicitar adaptador WebGPU.',
    };
  }
  return { supported: true };
}

// Holds the active MLC engine instance in memory
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let activeEngine: any = null;
let currentModelId: string | null = null;

export async function getOrInitWebLLMEngine(
  modelId: string,
  callbacks?: EngineInitCallback
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
  if (activeEngine && currentModelId === modelId) {
    return activeEngine;
  }

  const { CreateMLCEngine } = await import('@mlc-ai/web-llm');

  const engine = await CreateMLCEngine(modelId, {
    initProgressCallback: (report) => {
      if (callbacks?.onProgress) {
        callbacks.onProgress({
          text: report.text,
          progress: report.progress || 0,
        });
      }
    },
  });

  activeEngine = engine;
  currentModelId = modelId;
  return engine;
}

export async function streamWebLLMCompletion(
  modelId: string,
  messages: ChatMessage[],
  systemPrompt: string,
  temperature: number,
  onChunk: (chunk: string) => void,
  callbacks?: EngineInitCallback,
  signal?: AbortSignal
): Promise<string> {
  const engine = await getOrInitWebLLMEngine(modelId, callbacks);

  if (signal?.aborted) {
    throw new Error('Geração cancelada.');
  }

  const chatHistory = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  const chunks = await engine.chat.completions.create({
    messages: chatHistory,
    temperature,
    stream: true,
  });

  let fullResponse = '';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for await (const chunk of chunks as any) {
    if (signal?.aborted) {
      break;
    }
    const delta = chunk.choices[0]?.delta?.content || '';
    fullResponse += delta;
    onChunk(delta);
  }

  return fullResponse;
}
