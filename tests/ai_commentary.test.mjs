import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MODEL,
  GEMINI_INTERACTIONS_URL,
  STORAGE_KEY,
  buildCommentaryRequest,
  extractInteractionText,
  fallbackCommentary,
  fetchMatchCommentary,
  getStoredApiKey,
  hasGeminiAccess,
  setStoredApiKey
} from '../3d/js/ai_commentary.js';

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

test('buildCommentaryRequest uses Gemini Interactions v1 shape with gemini-4-hydrogen and store=false', () => {
  const req = buildCommentaryRequest({
    result: { won: true, rank: 'S', total: 18450, breakdown: { play: 14000, hpBonus: 2450, timeBonus: 2000 } },
    heroId: 'marine',
    lang: 'fr'
  });
  assert.equal(req.model, DEFAULT_MODEL);
  assert.equal(req.model, 'gemini-4-hydrogen');
  assert.equal(req.store, false);
  assert.equal(req.generation_config.max_output_tokens, 90);
  assert.match(req.system_instruction, /français/i);
  assert.match(req.input, /Marine/);
  assert.match(req.input, /18450/);
});

test('extractInteractionText reads trailing model_output steps and cleans quotes', () => {
  const data = {
    id: 'v1_abc',
    status: 'completed',
    steps: [
      { type: 'thought', summary: [{ type: 'text', text: 'thinking...' }] },
      { type: 'model_output', content: [{ type: 'text', text: ' «¡Imparable Douge! ' }, { type: 'text', text: 'Cepi quedó recalculando.» ' }] }
    ]
  };
  assert.equal(extractInteractionText(data), '¡Imparable Douge! Cepi quedó recalculando.');
  assert.equal(extractInteractionText({ output_text: '"Bravo Marine !"' }), 'Bravo Marine !');
  assert.equal(extractInteractionText({}), '');
});

test('fetchMatchCommentary falls back offline when no key or proxy is configured', async () => {
  const storage = memoryStorage();
  let called = false;
  const res = await fetchMatchCommentary({
    result: { won: false, rank: 'C', total: 1200 },
    heroId: 'douge',
    lang: 'es',
    storage,
    fetchImpl: async () => { called = true; throw new Error('should not call'); }
  });
  assert.equal(called, false);
  assert.equal(res.ok, false);
  assert.equal(res.source, 'fallback');
  assert.equal(res.reason, 'no_key');
  assert.equal(res.text, fallbackCommentary({ result: { won: false, rank: 'C', total: 1200 }, heroId: 'douge', lang: 'es' }));
});

test('fetchMatchCommentary calls Interactions API with x-goog-api-key and returns Gemini text', async () => {
  const storage = memoryStorage();
  setStoredApiKey('test-key-123', storage);
  assert.equal(getStoredApiKey(storage), 'test-key-123');
  assert.equal(hasGeminiAccess({ storage }), true);

  let seenUrl = '';
  let seenHeaders = null;
  let seenBody = null;
  const res = await fetchMatchCommentary({
    result: { won: false, rank: 'B', total: 7200, breakdown: { play: 6000, hpBonus: 0, timeBonus: 1200 } },
    heroId: 'douge',
    lang: 'es',
    checkpointLabel: 'Cepi',
    storage,
    fetchImpl: async (url, init) => {
      seenUrl = url;
      seenHeaders = init.headers;
      seenBody = JSON.parse(init.body);
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            steps: [{ type: 'model_output', content: [{ type: 'text', text: '¡Che Douge, con esa paleta no llegás ni a la esquina!' }] }]
          };
        }
      };
    }
  });

  assert.equal(seenUrl, GEMINI_INTERACTIONS_URL);
  assert.equal(seenHeaders['x-goog-api-key'], 'test-key-123');
  assert.equal(seenBody.model, 'gemini-4-hydrogen');
  assert.equal(seenBody.store, false);
  assert.match(seenBody.input, /Cepi/);
  assert.equal(res.ok, true);
  assert.equal(res.source, 'gemini');
  assert.equal(res.text, '¡Che Douge, con esa paleta no llegás ni a la esquina!');

  setStoredApiKey('', storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});

test('fetchMatchCommentary uses proxyUrl without sending x-goog-api-key and handles HTTP errors gracefully', async () => {
  const storage = memoryStorage();
  let seenUrl = '';
  let seenHeaders = null;
  const res = await fetchMatchCommentary({
    result: { won: true, rank: 'A', total: 12000 },
    heroId: 'marine',
    lang: 'fr',
    proxyUrl: 'https://example.workers.dev/gemini',
    storage,
    fetchImpl: async (url, init) => {
      seenUrl = url;
      seenHeaders = init.headers;
      return { ok: false, status: 503, async json() { return {}; } };
    }
  });
  assert.equal(seenUrl, 'https://example.workers.dev/gemini');
  assert.equal('x-goog-api-key' in seenHeaders, false);
  assert.equal(res.ok, false);
  assert.equal(res.source, 'fallback');
  assert.equal(res.reason, 'http_503');
  assert.match(res.text, /Marine/);
});
