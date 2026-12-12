import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../3d/js/torre-medialunas.js';

const at = (s, dx) => T.resolveDrop(s, T.top(s).x + dx);

test('caída centrada = perfecta: no recorta, suma bonus y racha', () => {
  const s = T.createGame();
  const e = at(s, T.PERFECT_TOL - 1);
  assert.equal(e.type, 'perfect');
  assert.equal(T.top(s).x, 0); // se ajusta al centro de la torre
  assert.equal(T.top(s).w, T.W0);
  assert.equal(s.streak, 1);
  assert.ok(e.points >= 50);
  const e2 = at(s, 0);
  assert.ok(e2.points > e.points - 1 || e2.streak === 2);
  assert.equal(s.streak, 2);
});

test('recorte: lo que sobresale se corta y el piso nuevo queda en el solape', () => {
  const s = T.createGame();
  const e = at(s, 60);
  assert.equal(e.type, 'cut');
  assert.equal(T.top(s).w, T.W0 - 60);
  assert.equal(T.top(s).x, 30); // centro del solape
  assert.equal(e.accuracy, (T.W0 - 60) / T.W0);
  assert.equal(e.side, 1);
  assert.equal(e.piece.x1 - e.piece.x0, 60);
  const l = at(T.createGame(), -40);
  assert.equal(l.side, -1);
  assert.equal(l.piece.x1 - l.piece.x0, 40);
  assert.equal(s.streak, 0);
});

test('derrumbe: no toca la torre o solape demasiado angosto; reinicia la base', () => {
  const s = T.createGame();
  at(s, 20); at(s, 0);
  assert.ok(T.height(s) >= 2);
  const e = at(s, T.top(s).w); // cae afuera
  assert.equal(e.type, 'collapse');
  assert.equal(s.collapses, 1);
  assert.equal(s.floors.length, 1);
  assert.equal(T.top(s).w, T.W0);
  assert.equal(s.streak, 0);
  const s2 = T.createGame();
  assert.equal(at(s2, T.W0 - T.MIN_W + 1).type, 'collapse'); // queda demasiado angosta
  assert.equal(at(T.createGame(), T.W0 - T.MIN_W - 1).type, 'cut');
});

test('el balanceo acelera cada 5 pisos', () => {
  const s = T.createGame();
  const v0 = T.swingSpeed(s);
  for (let i = 0; i < 4; i++) at(s, 0);
  assert.equal(T.swingSpeed(s), v0);
  at(s, 0);
  assert.equal(T.height(s), 5);
  assert.ok(Math.abs(T.swingSpeed(s) - v0 * T.SPEED_STEP) < 1e-9);
  for (let i = 0; i < 5; i++) at(s, 0);
  assert.ok(Math.abs(T.swingSpeed(s) - v0 * T.SPEED_STEP ** 2) < 1e-9);
});

test('péndulo: oscila dentro de la amplitud', () => {
  const s = T.createGame();
  let max = 0;
  for (let i = 0; i < 600; i++) { T.tick(s, 1 / 60); max = Math.max(max, Math.abs(T.swingX(s))); }
  assert.ok(max <= T.AMP + 1e-9 && max > T.AMP * 0.95);
});

test('fin por tiempo y por tres derrumbes', () => {
  const s = T.createGame();
  for (let i = 0; i < (T.DURATION - 1) * 60; i++) T.tick(s, 1 / 60);
  assert.equal(s.over, false);
  for (let i = 0; i < 2 * 60; i++) T.tick(s, 1 / 60);
  assert.equal(s.over, true);
  assert.equal(s.reason, 'time');
  assert.equal(s.elapsed, T.DURATION);
  assert.equal(T.resolveDrop(s, 0), null);
  const c = T.createGame();
  at(c, 500); at(c, 500);
  assert.equal(c.over, false);
  at(c, 500);
  assert.equal(c.over, true);
  assert.equal(c.reason, 'collapses');
  assert.equal(c.collapses, T.MAX_COLLAPSES);
});

test('el tiempo espera una caída en curso (busy)', () => {
  const s = T.createGame();
  s.busy = true;
  for (let i = 0; i < 46 * 60; i++) T.tick(s, 1 / 60);
  assert.equal(s.over, false);
  s.busy = false; T.finish(s);
  assert.equal(s.over, true);
});

test('puntaje: sube por piso, perfecta con racha da más', () => {
  const s = T.createGame();
  const a = at(s, 30); const b = at(s, 0); const c = at(s, 0);
  assert.ok(a.points > 0);
  assert.ok(c.points > b.points);
  assert.equal(s.score, a.points + b.points + c.points);
});

test('nota: mismos umbrales que ¡Otra, Margot!', () => {
  assert.deepEqual([1, 0.95, 0.949, 0.85, 0.84, 0.7, 0.69, 0.5, 0.49].map(T.gradeOf), ['S', 'S', 'A', 'A', 'B', 'B', 'C', 'C', 'D']);
  const s = T.createGame();
  assert.equal(T.finalGrade(s), 'D'); // sin caídas
  for (let i = 0; i < 10; i++) at(s, 0);
  assert.equal(T.finalGrade(s), 'S');
  const m = T.createGame();
  for (let i = 0; i < 6; i++) at(m, 0);
  at(m, 500); // un derrumbe baja la media
  assert.ok(T.meanAccuracy(m) < 1 && T.meanAccuracy(m) > 0.8);
});

test('ancho se recupera con perfectas encadenadas y nunca pasa de la base', () => {
  const s = T.createGame();
  at(s, 60); const w = T.top(s).w;
  at(s, 0); at(s, 0);
  assert.equal(T.top(s).w, w + T.REGROW);
  for (let i = 0; i < 40; i++) at(s, 0);
  assert.equal(T.top(s).w, T.W0);
});

test('festejo escalonado: chico, mediano por racha, grande cada 5 pisos', () => {
  const small = T.celebration({ type: 'perfect', streak: 1, floor: 1 });
  const mid = T.celebration({ type: 'perfect', streak: 3, floor: 3 });
  const big = T.celebration({ type: 'perfect', streak: 1, floor: 5 });
  assert.equal(small.tier, 'small');
  assert.equal(mid.tier, 'mid');
  assert.equal(big.tier, 'big');
  assert.ok(small.sparks < mid.sparks && mid.sparks < big.sparks);
  assert.ok(small.hitstop < mid.hitstop && mid.hitstop <= big.hitstop);
  assert.ok(big.hitstop <= 0.12); // nunca se siente trabado
  // un corte que llega a 5 pisos también es hito; un corte común es chico y sin congelado
  assert.equal(T.celebration({ type: 'cut', floor: 10, accuracy: 0.8 }).tier, 'big');
  assert.equal(T.celebration({ type: 'cut', floor: 2, accuracy: 0.8 }).hitstop, 0);
  // la racha sigue escalando pero con techo
  assert.ok(T.celebration({ type: 'perfect', streak: 30, floor: 31 }).sparks <= 60);
});

test('daño a Lale: perfecta 6, corte proporcional a la precisión, derrumbe 0', () => {
  const s = T.createGame();
  assert.equal(s.laleHp, T.LALE_HP);
  const p = at(s, 0);
  assert.equal(p.damage, T.DMG_FLOOR + T.DMG_PERFECT);
  assert.equal(p.damage, 6);
  assert.equal(s.laleHp, T.LALE_HP - 6);
  assert.equal(p.laleHp, s.laleHp);
  const w = T.top(s).w;
  const c = at(s, w / 2); // solape 50 %
  assert.equal(c.type, 'cut');
  assert.equal(c.damage, Math.round(T.DMG_FLOOR * c.accuracy));
  assert.equal(c.damage, 2);
  assert.equal(T.laleDamage({ type: 'collapse' }), 0);
});

test('un derrumbe no devuelve vida a Lale', () => {
  const s = T.createGame();
  at(s, 0); at(s, 0);
  const hp = s.laleHp;
  const e = at(s, T.top(s).w * 2); // erró por completo
  assert.equal(e.type, 'collapse');
  assert.equal(e.damage, 0);
  assert.equal(s.laleHp, hp);
});

test('KO: Lale sin vida termina la partida con nota S', () => {
  const s = T.createGame();
  let n = 0;
  while (!s.over && n++ < 60) at(s, 0);
  assert.equal(s.laleHp, 0);
  assert.equal(s.over, true);
  assert.equal(s.reason, 'ko');
  assert.equal(T.laleFraction(s), 0);
  assert.equal(T.finalGrade(s), 'S');
  assert.equal(T.laleFraction(T.createGame()), 1);
});

test('KO y derrumbe: el derrumbe final no baja vida; el KO no se cierra dos veces', () => {
  const a = T.createGame();
  a.collapses = T.MAX_COLLAPSES - 1;
  const e = at(a, T.top(a).w * 2);
  assert.equal(e.type, 'collapse');
  assert.equal(a.reason, 'collapses');
  assert.equal(a.laleHp, T.LALE_HP);
  const b = T.createGame();
  b.laleHp = 1;
  const k = at(b, 0);
  assert.equal(k.type, 'perfect');
  assert.equal(b.reason, 'ko');
  assert.equal(b.laleHp, 0);
  assert.equal(T.resolveDrop(b, 0), null); // ya terminó
});
