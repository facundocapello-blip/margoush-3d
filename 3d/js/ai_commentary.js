// Comentario dinámico post-partida usando Gemini Interactions API v1 (gemini-4-hydrogen).
// - Sin clave ni proxy: devuelve al instante una frase local acorde al resultado (nunca bloquea ni rompe la UI).
// - Con clave del usuario en localStorage (BYOK) o proxy opcional en config.js: pide una crónica breve en ES/FR.
// - Usa `store: false` para no retener datos de la partida en el servidor.

export const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';
export const DEFAULT_MODEL = 'gemini-4-hydrogen';
export const STORAGE_KEY = 'margoush3d_gemini_key';

const HERO_LABELS = { douge: 'Douge', marine: 'Marine' };

export function getStoredApiKey(storage = globalThis.localStorage) {
  try {
    return (storage?.getItem?.(STORAGE_KEY) || '').trim();
  } catch (_) {
    return '';
  }
}

export function setStoredApiKey(key, storage = globalThis.localStorage) {
  const clean = typeof key === 'string' ? key.trim() : '';
  try {
    if (!clean) storage?.removeItem?.(STORAGE_KEY);
    else storage?.setItem?.(STORAGE_KEY, clean);
    return true;
  } catch (_) {
    return false;
  }
}

export function hasGeminiAccess({ apiKey = '', proxyUrl = '', storage = globalThis.localStorage } = {}) {
  return Boolean((proxyUrl && proxyUrl.trim()) || (apiKey && apiKey.trim()) || getStoredApiKey(storage));
}

export function fallbackCommentary({ result = {}, heroId = 'douge', lang = 'es' } = {}) {
  const hero = HERO_LABELS[heroId] || 'Douge';
  const rank = result.rank || 'B';
  const won = Boolean(result.won);
  if (lang === 'fr') {
    if (won && rank === 'S') return `Incroyable ${hero} ! Rang S et Margot rentre en héroïne chez Le Concept.`;
    if (won) return `Bravo ${hero} ! Margot est enfin libre et la bande promet une revanche.`;
    if (rank === 'S' || rank === 'A') return `Presque, ${hero} ! Cepi tremble déjà pour le prochain essai.`;
    return `Courage ${hero} ! Cepi rigole, mais Margot compte sur toi au prochain round.`;
  }
  if (won && rank === 'S') return `¡Imparable ${hero}! Rango S y Margot vuelve en andas a Le Concept.`;
  if (won) return `¡Grande ${hero}! Margot ya está a salvo y la banda pide revancha.`;
  if (rank === 'S' || rank === 'A') return `¡Estuviste ahí, ${hero}! Cepi se hace el guapo pero ya transpira.`;
  return `¡A no aflojar, ${hero}! Cepi se agranda, pero la próxima rescatás a Margot.`;
}

export function buildCommentaryRequest({
  result = {},
  heroId = 'douge',
  lang = 'es',
  checkpointLabel = '',
  model = DEFAULT_MODEL
} = {}) {
  const hero = HERO_LABELS[heroId] || 'Douge';
  const won = Boolean(result.won);
  const rank = result.rank || 'C';
  const total = Math.round(Number(result.total) || 0);
  const b = result.breakdown || {};
  const playPts = Math.round(Number(b.play) || 0);
  const hpBonus = Math.round(Number(b.hpBonus) || 0);
  const timeBonus = Math.round(Number(b.timeBonus) || 0);
  const isFr = lang === 'fr';

  const system_instruction = isFr
    ? (won
      ? 'Tu es le commentateur malicieux et chaleureux du jeu familial MARGOUSH 3D (Douge et Marine sauvent bébé Margot de Big Chaky, Cepi, Lale, Pinky et Facu). Écris UNE ou DEUX phrases courtes, drôles et familiales en français (maximum 150 caractères), sans guillemets ni markdown.'
      : 'Tu es Cepi « el Niño », le frère taquin du jeu MARGOUSH 3D. Fais une petite pique drôle et bienveillante sur cette défaite en français (maximum 150 caractères), sans guillemets ni markdown.')
    : (won
      ? 'Sos el relator cómico y cariñoso del juego familiar MARGOUSH 3D (Douge y Marine rescatan a la bebé Margot de Big Chaky, Cepi, Lale, Pinky y Facu). Escribí UNA o DOS frases cortas en español rioplatense (máximo 150 caracteres), con humor familiar, sin comillas ni markdown.'
      : 'Sos Cepi «el Niño», el hermano canchero y cargador de MARGOUSH 3D. Tirale una cargada graciosa y cariñosa por esta derrota en español rioplatense (máximo 150 caracteres), sin comillas ni markdown.');

  const stageNote = checkpointLabel ? ` Stage/checkpoint: ${checkpointLabel}.` : '';
  const input = [
    `Hero: ${hero}.`,
    `Outcome: ${won ? 'VICTORY (Margot rescued!)' : 'DEFEAT'}.`,
    `Rank: ${rank}. Total score: ${total} (combat/items: ${playPts}, HP bonus: ${hpBonus}, time bonus: ${timeBonus}).${stageNote}`,
    isFr ? 'Réponds uniquement avec le commentaire en français.' : 'Respondé únicamente con el comentario en español rioplatense.'
  ].join(' ');

  return {
    model: model || DEFAULT_MODEL,
    store: false,
    system_instruction,
    input,
    generation_config: {
      max_output_tokens: 90
    }
  };
}

export function extractInteractionText(data) {
  if (!data || typeof data !== 'object') return '';
  let raw = '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    raw = data.output_text;
  } else if (Array.isArray(data.steps)) {
    const parts = [];
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (!step || step.type !== 'model_output') {
        if (parts.length > 0) break;
        continue;
      }
      const content = Array.isArray(step.content) ? step.content : [];
      const texts = content
        .filter(c => c && c.type === 'text' && typeof c.text === 'string')
        .map(c => c.text);
      if (texts.length) parts.unshift(texts.join(''));
    }
    raw = parts.join('');
  }
  const clean = raw
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["«“'`]+|["»”'`]+$/g, '')
    .trim();
  if (!clean) return '';
  return clean.length > 220 ? clean.slice(0, 217).trimEnd() + '…' : clean;
}

export async function fetchMatchCommentary({
  result = {},
  heroId = 'douge',
  lang = 'es',
  checkpointLabel = '',
  apiKey = '',
  proxyUrl = '',
  model = DEFAULT_MODEL,
  fetchImpl = globalThis.fetch,
  storage = globalThis.localStorage,
  timeoutMs = 7000
} = {}) {
  const fallback = fallbackCommentary({ result, heroId, lang });
  const targetProxy = (proxyUrl || '').trim();
  const key = (apiKey || '').trim() || getStoredApiKey(storage);
  if (!targetProxy && !key) {
    return { ok: false, source: 'fallback', reason: 'no_key', text: fallback };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, source: 'fallback', reason: 'no_fetch', text: fallback };
  }

  const endpoint = targetProxy || GEMINI_INTERACTIONS_URL;
  const payload = buildCommentaryRequest({ result, heroId, lang, checkpointLabel, model });
  const headers = { 'Content-Type': 'application/json' };
  if (!targetProxy && key) headers['x-goog-api-key'] = key;

  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: ctrl?.signal
    });
    if (!res.ok) {
      return { ok: false, source: 'fallback', reason: 'http_' + res.status, text: fallback };
    }
    const json = await res.json();
    const text = extractInteractionText(json);
    if (!text) {
      return { ok: false, source: 'fallback', reason: 'empty', text: fallback };
    }
    return { ok: true, source: 'gemini', model: payload.model, text };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : 'network';
    return { ok: false, source: 'fallback', reason, text: fallback };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
