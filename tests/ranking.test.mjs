import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRanking, sanitizeNickname } from '../3d/js/ranking.js';

function memStorage() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}
function okFetch(log, body = []) {
  return async (url, opts = {}) => { log.push({ url, opts }); return { ok: true, status: 200, json: async () => body }; };
}
const never = (url, opts) => new Promise((_, rej) => opts.signal.addEventListener('abort', () => rej(new Error('aborted'))));

test('sanitizeNickname trims, caps at 16 and rejects blanks', () => {
  assert.equal(sanitizeNickname('  Faca  '), 'Faca');
  assert.equal(sanitizeNickname('x'.repeat(40)).length, 16);
  assert.equal(sanitizeNickname(''), null);
  assert.equal(sanitizeNickname('   '), null);
  assert.equal(sanitizeNickname('<b>x</b>'), '<b>x</b>');
  assert.equal(sanitizeNickname(undefined), null);
});

test('submit rejects invalid score or hero', async () => {
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: okFetch([]), storage: memStorage() });
  for (const score of [1.5, -1, 250000]) assert.equal((await r.submit({ nickname: 'A', hero: 'douge', score })).ok, false);
  assert.equal((await r.submit({ nickname: 'A', hero: 'chaky', score: 10 })).ok, false);
  assert.equal((await r.submit({ nickname: '  ', hero: 'douge', score: 10 })).ok, false);
});

test('submit posts to supabase with keys', async () => {
  const log = [];
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'eyJk', fetchImpl: okFetch(log), storage: memStorage() });
  const res = await r.submit({ nickname: ' Faca ', hero: 'marine', score: 1234 });
  assert.deepEqual(res, { ok: true, online: true });
  assert.equal(log[0].url, 'https://x.supabase.co/rest/v1/scores');
  assert.equal(log[0].opts.method, 'POST');
  assert.equal(log[0].opts.headers.apikey, 'eyJk');
  assert.equal(log[0].opts.headers.Authorization, 'Bearer eyJk');
  assert.deepEqual(JSON.parse(log[0].opts.body), { nickname: 'Faca', hero: 'marine', score: 1234 });
});

test('submit times out, stays local and reports offline', async () => {
  const storage = memStorage();
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: never, storage, timeoutMs: 30 });
  const res = await r.submit({ nickname: 'Faca', hero: 'douge', score: 500 });
  assert.deepEqual(res, { ok: true, online: false });
  const local = JSON.parse(storage.getItem('margoush3d_scores'));
  assert.equal(local[0].nickname, 'Faca');
});

test('top week builds the supabase query', async () => {
  const log = [];
  const rows = [{ nickname: 'A', hero: 'douge', score: 9, created_at: '2026-11-15T00:00:00Z' }];
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: okFetch(log, rows), storage: memStorage() });
  const before = Date.now();
  const res = await r.top({ period: 'week' });
  assert.equal(res.online, true);
  assert.deepEqual(res.rows, rows);
  const u = new URL(log[0].url);
  assert.equal(u.pathname, '/rest/v1/scores');
  assert.equal(u.searchParams.get('order'), 'score.desc');
  assert.equal(u.searchParams.get('limit'), '20');
  const since = Date.parse(u.searchParams.get('created_at').replace('gte.', ''));
  assert.ok(Math.abs(before - 7 * 864e5 - since) < 5000);
});

test('top all has no date filter', async () => {
  const log = [];
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: okFetch(log), storage: memStorage() });
  await r.top({ period: 'all' });
  assert.equal(new URL(log[0].url).searchParams.get('created_at'), null);
});

test('without config, everything is local and offline', async () => {
  const storage = memStorage();
  const r = createRanking({ url: '', anonKey: '', fetchImpl: okFetch([]), storage });
  assert.deepEqual(await r.submit({ nickname: 'B', hero: 'douge', score: 10 }), { ok: true, online: false });
  await r.submit({ nickname: 'C', hero: 'marine', score: 30 });
  const res = await r.top({ period: 'all' });
  assert.equal(res.online, false);
  assert.deepEqual(res.rows.map(x => x.nickname), ['C', 'B']);
});

test('top falls back to local rows when the request fails', async () => {
  const storage = memStorage();
  const failing = async () => ({ ok: false, status: 500, json: async () => ({}) });
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: failing, storage });
  await r.submit({ nickname: 'D', hero: 'douge', score: 70 });
  const res = await r.top({ period: 'all' });
  assert.equal(res.online, false);
  assert.equal(res.rows[0].nickname, 'D');
});

test('new publishable keys go only in the apikey header', async () => {
  const log = [];
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'sb_publishable_abc', fetchImpl: okFetch(log), storage: memStorage() });
  await r.submit({ nickname: 'A', hero: 'douge', score: 1 });
  assert.equal(log[0].opts.headers.apikey, 'sb_publishable_abc');
  assert.equal(log[0].opts.headers.Authorization, undefined);
});

test('top gives up when the body never arrives', async () => {
  const storage = memStorage();
  const stalled = async (url, opts) => ({ ok: true, status: 200, json: () => new Promise((_, rej) => opts.signal.addEventListener('abort', () => rej(new Error('aborted')))) });
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', fetchImpl: stalled, storage, timeoutMs: 40 });
  const t0 = Date.now();
  const res = await Promise.race([r.top({ period: 'all' }), new Promise(ok => setTimeout(() => ok('colgado'), 500))]);
  assert.notEqual(res, 'colgado');
  assert.equal(res.online, false);
  assert.ok(Date.now() - t0 < 500);
});

const localKey = 'margoush3d_scores';

test('local ranking shows one best attempt per nickname within each period', async () => {
  const storage = memStorage();
  const ago = days => new Date(Date.now() - days * 864e5).toISOString();
  storage.setItem(localKey, JSON.stringify([
    { nickname: 'Faca', hero: 'douge', score: 900, created_at: ago(8) },
    { nickname: ' faca ', hero: 'marine', score: 620, created_at: ago(2) },
    { nickname: 'FACA', hero: 'douge', score: 400, created_at: ago(1) },
    { nickname: 'Marine', hero: 'marine', score: 480, created_at: ago(3) },
  ]));
  const ranking = createRanking({ storage });
  assert.deepEqual((await ranking.top({ period: 'week', limit: 2 })).rows.map(row => row.score), [620, 480]);
  assert.deepEqual((await ranking.top({ period: 'all', limit: 2 })).rows.map(row => row.score), [900, 480]);
});

test('the historical local record survives repeated lower scores', async () => {
  const storage = memStorage();
  const ranking = createRanking({ storage });
  await ranking.submit({ nickname: 'Faca', hero: 'marine', score: 900 });
  for (let i = 0; i < 101; i++) await ranking.submit({ nickname: 'faca', hero: 'douge', score: 500 });
  const reopened = createRanking({ storage });
  assert.deepEqual((await reopened.top({ period: 'all' })).rows.map(row => row.score), [900]);
  assert.deepEqual((await reopened.top({ period: 'week' })).rows.map(row => row.score), [900]);
});

test('a completed run compares with the previous device record without entering the leaderboard', async () => {
  const storage = memStorage();
  storage.setItem(localKey, JSON.stringify([{ nickname: 'Faca', hero: 'marine', score: 900, created_at: new Date().toISOString() }]));
  const ranking = createRanking({ storage });
  assert.equal(ranking.bestLocal(), 900);
  assert.equal(ranking.recordLocalRun(800), 900);
  assert.equal(ranking.recordLocalRun(1100), 900);
  assert.equal(ranking.recordLocalRun(1000), 1100);
  assert.equal(createRanking({ storage }).bestLocal(), 1100);
  assert.deepEqual((await ranking.top({ period: 'all' })).rows.map(row => row.score), [900]);
});

test('a manual practice score does not become the campaign record', async () => {
  const storage = memStorage();
  const ranking = createRanking({ storage });
  await ranking.submit({ nickname: 'Faca', hero: 'marine', score: 900 });
  assert.equal(createRanking({ storage }).bestLocal(), 0);
});

test('si los mejores intentos son del mismo apodo, sigue buscando jugadores distintos', async () => {
  const all = [['Ana', 300], [' ANA ', 290], ['Duque', 200], ['Ana', 100]];
  const r = createRanking({ url: 'https://x.supabase.co', anonKey: 'k', storage: memStorage(),
    fetchImpl: async url => {
      const q = new URL(url).searchParams, i = Number(q.get('offset'));
      const items = all.slice(i, i + Number(q.get('limit')));
      return { ok: true, json: async () => items.map(([nickname, score]) => ({ nickname, score, hero: 'marine' })) };
    }
  });
  const top = await r.top({ period: 'all', limit: 2 });
  assert.equal(top.online, true);
  assert.deepEqual(top.rows.map(r => r.score), [300, 200]);
});

test('si el dispositivo impide guardar, no anuncia un éxito local', async () => {
  const r = createRanking({ storage: { setItem() { throw Error('quota'); }, getItem() { return null; } } });
  assert.equal((await r.submit({ nickname: 'Chaki', hero: 'douge', score: 20 })).ok, false);
});
