export type EngineMode = 'webllm' | 'ollama';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  tokensPerSec?: number;
  modelUsed?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  engine: EngineMode;
  modelId: string;
}

export interface WebLLMModel {
  id: string;
  name: string;
  size: string;
  vram: string;
  recommendedFor: string;
  description: string;
}

export interface OllamaModel {
  name: string;
  size?: number;
  modified_at?: string;
  details?: {
    parameter_size?: string;
    family?: string;
  };
}

export interface AppSettings {
  engineMode: EngineMode;
  webllmModelId: string;
  ollamaHost: string;
  ollamaModel: string;
  systemPrompt: string;
  temperature: number;
  autoSpeechOutput: boolean;
}
