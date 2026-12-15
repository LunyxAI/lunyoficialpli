import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSessionTitle } from './storage';

test('generateSessionTitle extracts clean title from user prompt', () => {
  assert.equal(generateSessionTitle('Como funciona a inteligência artificial?'), 'Como funciona a inteligência art...');
  assert.equal(generateSessionTitle('Olá'), 'Olá');
  assert.equal(generateSessionTitle('   Linha 1\nLinha 2   '), 'Linha 1 Linha 2');
  assert.equal(generateSessionTitle(''), 'Nova Conversa');
});
