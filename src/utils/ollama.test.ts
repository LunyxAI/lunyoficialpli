import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOllamaHost, parseOllamaChatChunk } from './ollama';

test('normalizeOllamaHost adds http prefix and removes trailing slash', () => {
  assert.equal(normalizeOllamaHost('localhost:11434/'), 'http://localhost:11434');
  assert.equal(normalizeOllamaHost('http://192.168.1.50:11434///'), 'http://192.168.1.50:11434');
  assert.equal(normalizeOllamaHost('https://my-ollama.local'), 'https://my-ollama.local');
  assert.equal(normalizeOllamaHost(''), 'http://localhost:11434');
});

test('parseOllamaChatChunk parses NDJSON streaming lines correctly', () => {
  const line1 = '{"model":"llama3.2:3b","message":{"role":"assistant","content":"Olá"},"done":false}';
  const parsed1 = parseOllamaChatChunk(line1);
  assert.deepEqual(parsed1, { content: 'Olá', done: false });

  const lineDone = '{"model":"llama3.2:3b","message":{"role":"assistant","content":""},"done":true}';
  const parsedDone = parseOllamaChatChunk(lineDone);
  assert.deepEqual(parsedDone, { content: '', done: true });

  assert.equal(parseOllamaChatChunk('   '), null);
  assert.equal(parseOllamaChatChunk('invalid json'), null);
});
