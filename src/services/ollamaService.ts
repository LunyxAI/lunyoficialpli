import { Ollama } from 'ollama/browser';
import { ChatMessage } from '../types';
import { normalizeOllamaHost } from '../utils/ollama';

export interface OllamaProbeResult {
  available: boolean;
  models: string[];
}

/**
 * Quickly checks whether an open-source Ollama server is reachable at the given host.
 */
export async function probeOllamaServer(
  host: string,
  timeoutMs = 700
): Promise<OllamaProbeResult> {
  const base = normalizeOllamaHost(host);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${base}/api/tags`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!response.ok) {
      return { available: false, models: [] };
    }
    const data = await response.json();
    const models = Array.isArray(data?.models)
      ? data.models.map((m: { name?: string }) => m.name).filter(Boolean)
      : [];
    return { available: true, models };
  } catch {
    return { available: false, models: [] };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Streams a chat completion using the official open-source Ollama JS SDK (ollama/browser).
 */
export async function streamOllamaCompletion(
  host: string,
  model: string,
  messages: ChatMessage[],
  systemPrompt: string,
  temperature: number,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal
): Promise<string> {
  const base = normalizeOllamaHost(host);
  const client = new Ollama({ host: base });

  const abortHandler = () => {
    client.abort();
  };

  if (signal) {
    if (signal.aborted) {
      throw new Error('Geração cancelada.');
    }
    signal.addEventListener('abort', abortHandler, { once: true });
  }

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  let fullResponse = '';

  try {
    const stream = await client.chat({
      model,
      messages: formattedMessages,
      options: {
        temperature,
      },
      stream: true,
    });

    for await (const part of stream) {
      if (signal?.aborted) {
        client.abort();
        break;
      }
      const delta = part.message?.content || '';
      if (delta) {
        fullResponse += delta;
        onChunk(delta);
      }
    }

    return fullResponse;
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new Error('Geração cancelada.');
    }
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
      throw new Error(
        `Não foi possível conectar ao Ollama em "${base}". Verifique se o Ollama está rodando com OLLAMA_HOST=0.0.0.0 e OLLAMA_ORIGINS="*".`
      );
    }
    throw err;
  } finally {
    if (signal) {
      signal.removeEventListener('abort', abortHandler);
    }
  }
}
