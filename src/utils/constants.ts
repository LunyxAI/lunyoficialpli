import { WebLLMModel } from '../types';

export const AVAILABLE_WEBLLM_MODELS: WebLLMModel[] = [
  {
    id: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
    name: 'SmolLM2 360M (Ultra Leve)',
    size: '~240 MB',
    vram: '< 1 GB RAM',
    recommendedFor: 'Celulares mais simples e conexões lentas. Respostas instantâneas.',
    description: 'Excelente para tarefas rápidas, resumos e conversas diretas sem pesar na bateria.',
  },
  {
    id: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
    name: 'Qwen 2.5 0.5B (Equilibrado)',
    size: '~390 MB',
    vram: '~1.5 GB RAM',
    recommendedFor: 'Maioria dos celulares Android e iPhones.',
    description: 'Ótima capacidade de raciocínio lógico e português fluente em tamanho reduzido.',
  },
  {
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    name: 'Llama 3.2 1B (Mais Inteligente)',
    size: '~880 MB',
    vram: '~2.5 GB RAM',
    recommendedFor: 'Smartphones modernos e PCs.',
    description: 'Alta precisão, criação de conteúdo, código e instruções detalhadas.',
  },
  {
    id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    name: 'Qwen 2.5 1.5B (Avançado)',
    size: '~1.2 GB',
    vram: '~3 GB RAM',
    recommendedFor: 'Aparelhos com 6 GB+ de RAM.',
    description: 'Modelo potente para análises mais profundas e raciocínio complexo.',
  },
];

export const SYSTEM_PERSONAS = [
  {
    id: 'helpful',
    name: 'Lunyx Padrão',
    prompt: 'Você é a Lunyx 2.0, uma assistente de inteligência artificial rápida, prestativa e objetiva que roda 100% offline no dispositivo do usuário.',
  },
  {
    id: 'coding',
    name: 'Especialista em Código',
    prompt: 'Você é um programador sênior especialista em TypeScript, Python, HTML/CSS e lógica de software. Forneça respostas concisas com exemplos limpos de código.',
  },
  {
    id: 'creative',
    name: 'Criativo & Escritor',
    prompt: 'Você é um escritor criativo fluente e inspirador. Ajude a redigir textos, histórias, ideias de vídeos e roteiros com riqueza de detalhes.',
  },
  {
    id: 'concise',
    name: 'Super Conciso',
    prompt: 'Responda sempre da forma mais direta e resumida possível, em poucas palavras ou tópicos, sem enrolação.',
  },
];

export const DEFAULT_SETTINGS = {
  engineMode: 'webllm' as const,
  webllmModelId: 'SmolLM2-360M-Instruct-q4f16_1-MLC',
  ollamaHost: 'http://localhost:11434',
  ollamaModel: 'llama3.2:3b',
  systemPrompt: 'Você é a Lunyx 2.0, uma IA rápida, prestativa e amigável. Responda em português com clareza.',
  temperature: 0.7,
  autoSpeechOutput: false,
};
