import { OllamaModel } from '../types';

/**
 * Normalizes Ollama host URL to prevent missing protocol or trailing slash errors
 */
export function normalizeOllamaHost(host: string): string {
  let cleaned = host.trim();
  if (!cleaned) {
    return 'http://localhost:11434';
  }
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = 'http://' + cleaned;
  }
  return cleaned.replace(/\/+$/, '');
}

/**
 * Parses Ollama stream line into text fragment
 */
export function parseOllamaChatChunk(line: string): { content: string; done: boolean } | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return {
      content: parsed.message?.content || '',
      done: Boolean(parsed.done),
    };
  } catch {
    return null;
  }
}

/**
 * Fetches available models from Ollama
 */
export async function fetchOllamaModels(host: string): Promise<OllamaModel[]> {
  const base = normalizeOllamaHost(host);
  const response = await fetch(`${base}/api/tags`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Falha ao conectar no Ollama (${response.status}): ${response.statusText}`);
  }
  const data = await response.json();
  return (data.models || []) as OllamaModel[];
}
