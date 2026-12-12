// Ranking compartido en Supabase, con respaldo local si no hay conexión.
const HEROES = ['douge', 'marine'];
const LOCAL_KEY = 'margoush3d_scores';
const BEST_SCORES_KEY = 'margoush3d_best_scores';
const RECORD_KEY = 'margoush3d_run_record';
const LOCAL_LIMIT = 100;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function sanitizeNickname(raw) {
  if (typeof raw !== 'string') return null;
  const nick = Array.from(raw.trim()).slice(0, 16).join('').trim();
  return nick ? nick : null;
}

function browserStorage() {
  try { return globalThis.localStorage; } catch (_) { return null; }
}

function bestByNickname(rows, limit) {
  const records = new Map();
  for (const row of rows) {
    const key = sanitizeNickname(row?.nickname)?.toLowerCase();
    if (!key || !Number.isFinite(row.score)) continue;
    const previous = records.get(key);
    if (!previous || row.score > previous.score) records.set(key, row);
  }
  return [...records.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

export function createRanking({ url, anonKey, fetchImpl = globalThis.fetch, storage = browserStorage(), timeoutMs = 6000 }) {
  const configured = Boolean(url && anonKey);

  function readLocal(key) {
    try { return JSON.parse(storage.getItem(key)); } catch (_) { return null; }
  }

  function writeLocal(key, value) {
    try { storage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
  }

  function localRows(key) {
    const rows = readLocal(key);
    return Array.isArray(rows) ? rows : [];
  }

  // Migrar las marcas guardadas antes de distinguir la campaña de las prácticas.
  let runRecord = readLocal(RECORD_KEY);
  if (!Number.isFinite(runRecord)) {
    runRecord = localTop('all', 1)[0]?.score || 0;
    writeLocal(RECORD_KEY, runRecord);
  }

  function bestLocal() {
    return Math.max(runRecord, Number(readLocal(RECORD_KEY)) || 0);
  }

  // El límite de tiempo cubre también la lectura del cuerpo de la respuesta
  async function request(path, opts = {}, readJson = false) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const expired = new Promise((_, rej) => ctrl.signal.addEventListener('abort', () => rej(new Error('timeout'))));
    expired.catch(() => {});
    try {
      const res = await fetchImpl(url + path, {
        ...opts,
        signal: ctrl.signal,
        // La clave "anon" clásica (JWT) va también como Bearer; la nueva "publishable" solo como apikey
        headers: { apikey: anonKey, ...(anonKey.startsWith('eyJ') ? { Authorization: 'Bearer ' + anonKey } : {}), 'Content-Type': 'application/json', ...(opts.headers || {}) }
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return readJson ? await Promise.race([res.json(), expired]) : res;
    } finally {
      clearTimeout(timer);
    }
  }

  function localTop(period, limit) {
    const since = period === 'week' ? Date.now() - WEEK_MS : 0;
    const rows = [...localRows(BEST_SCORES_KEY), ...localRows(LOCAL_KEY)];
    return bestByNickname(rows.filter(row => Date.parse(row?.created_at) >= since), limit);
  }

  return {
    bestLocal,
    recordLocalRun(score) {
      const previous = bestLocal();
      if (Number.isFinite(score) && score > previous) {
        runRecord = score;
        writeLocal(RECORD_KEY, score);
      }
      return previous;
    },

    async submit({ nickname, hero, score }) {
      const nick = sanitizeNickname(nickname);
      if (!nick) return { ok: false, online: false, error: 'Poné un apodo.' };
      if (!HEROES.includes(hero)) return { ok: false, online: false, error: 'Héroe inválido.' };
      if (!Number.isInteger(score) || score < 0 || score > 200000) return { ok: false, online: false, error: 'Puntaje inválido.' };

      const row = { nickname: nick, hero, score };
      const recent = [{ ...row, created_at: new Date().toISOString() }, ...localRows(LOCAL_KEY)];
      const recorded = writeLocal(BEST_SCORES_KEY, bestByNickname([...localRows(BEST_SCORES_KEY), ...recent], LOCAL_LIMIT));
      const saved = writeLocal(LOCAL_KEY, recent.slice(0, LOCAL_LIMIT));
      const offline = saved || recorded ? { ok: true, online: false }
        : { ok: false, online: false, error: 'No se pudo guardar.' };
      if (!configured) return offline;
      try {
        await request('/rest/v1/scores', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
        return { ok: true, online: true };
      } catch (_) {
        return offline;
      }
    },

    async top({ period, limit = 20 }) {
      if (!configured) return { online: false, rows: localTop(period, limit) };
      const q = new URLSearchParams({ select: 'nickname,hero,score,created_at', order: 'score.desc', limit: String(limit) });
      if (period === 'week') q.set('created_at', 'gte.' + new Date(Date.now() - WEEK_MS).toISOString());
      try {
        // Supabase guarda intentos. Completar el podio con apodos distintos
        // aunque las primeras posiciones sean todas de la misma persona.
        const started = Date.now();
        let rows = [];
        for (let page = 0; page < 10; page++) {
          if (page) q.set('offset', String(page * limit));
          const batch = await request('/rest/v1/scores?' + q.toString(), { method: 'GET' }, true);
          rows = bestByNickname([...rows, ...batch], limit);
          if (rows.length >= limit || batch.length < limit || Date.now() - started >= timeoutMs) break;
        }
        return { online: true, rows };
      } catch (_) {
        return { online: false, rows: localTop(period, limit) };
      }
    }
  };
}
