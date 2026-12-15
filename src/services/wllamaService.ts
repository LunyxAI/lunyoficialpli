import { Wllama, LoggerWithoutDebug } from '@wllama/wllama';
import { ChatMessage } from '../types';
import { ModelProgressReport } from './webllmService';

const DEFAULT_GGUF_REPO = 'Qwen/Qwen2.5-0.5B-Instruct-GGUF';
const DEFAULT_GGUF_FILE = 'qwen2.5-0.5b-instruct-q4_k_m.gguf';

let wllamaInstance: Wllama | null = null;
let modelLoaded = false;

export async function getOrInitWllama(
  onProgress?: (report: ModelProgressReport) => void
): Promise<Wllama> {
  if (wllamaInstance && modelLoaded) {
    return wllamaInstance;
  }

  if (!wllamaInstance) {
    wllamaInstance = new Wllama(
      {
        default: '/wasm/wllama.wasm',
        'single-thread/wllama.wasm': '/wasm/wllama.wasm',
      },
      {
        allowOffline: true,
        suppressNativeLog: true,
        logger: LoggerWithoutDebug,
      }
    );
  }

  if (!modelLoaded) {
    if (onProgress) {
      onProgress({
        text: 'Inicializando motor llama.cpp (WebAssembly)...',
        progress: 0.02,
      });
    }

    await wllamaInstance.loadModelFromHF(
      {
        repo: DEFAULT_GGUF_REPO,
        file: DEFAULT_GGUF_FILE,
      },
      {
        n_threads: 1,
        useCache: true,
        progressCallback: ({ loaded, total }) => {
          if (onProgress) {
            const ratio = total > 0 ? loaded / total : 0;
            const mbLoaded = (loaded / (1024 * 1024)).toFixed(1);
            const mbTotal = total > 0 ? (total / (1024 * 1024)).toFixed(1) : '?';
            onProgress({
              text: `Carregando modelo aberto Qwen 2.5 (${mbLoaded} / ${mbTotal} MB)...`,
              progress: Math.min(0.99, ratio),
            });
          }
        },
      }
    );

    modelLoaded = true;
    if (onProgress) {
      onProgress({
        text: 'Modelo Qwen 2.5 pronto',
        progress: 1,
      });
    }
  }

  return wllamaInstance;
}

export async function streamWllamaCompletion(
  messages: ChatMessage[],
  systemPrompt: string,
  temperature: number,
  onChunk: (chunk: string) => void,
  onProgress?: (report: ModelProgressReport) => void,
  signal?: AbortSignal
): Promise<string> {
  const wllama = await getOrInitWllama(onProgress);

  if (signal?.aborted) {
    throw new Error('Geração cancelada.');
  }

  const formattedMessages = [
    { role: 'system' as const, content: systemPrompt },
    ...messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
  ];

  const stream = await wllama.createChatCompletion({
    messages: formattedMessages,
    temperature,
    max_tokens: 512,
    stream: true,
    abortSignal: signal,
  });

  let fullResponse = '';
  for await (const chunk of stream) {
    if (signal?.aborted) {
      break;
    }
    const delta = chunk.choices?.[0]?.delta?.content || '';
    if (delta) {
      fullResponse += delta;
      onChunk(delta);
    }
  }

  return fullResponse;
}
