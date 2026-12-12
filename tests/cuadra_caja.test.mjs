import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { slide, newBoard, makeRng, canMove, maxTile, roundsFor, BLOCK, debtLeft, slideTiles, ladderFor, findBestMergeHint } from '../3d/js/cuadra-caja-logic.js';

test('Pinky en campaña conserva las trampas y la ventaja de Margot sin pedir billetes de 128 o 256', () => {
  const standalone = roundsFor(30);
  const campaign = roundsFor(30, true);
  assert.deepEqual(campaign.map(r => r.goal), [64, 64, 64]);
  assert.deepEqual(roundsFor(24, true).map(r => r.goal), [32, 64, 64]);
  assert.equal(roundsFor(28, true)[0].secs, 98);
  assert.deepEqual(campaign, standalone.map(r => ({ ...r, goal: 64 })));
  assert.deepEqual(roundsFor(30).map(r => r.goal), [64, 128, 256]);
});

test('junta billetes iguales una sola vez por movimiento', () => {
  const r = slide([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left');
  assert.deepEqual(r.board[0], [4, 4, 0, 0]); assert.equal(r.gained, 8); assert.ok(r.moved);
});
test('hacia la derecha y hacia abajo', () => {
  assert.deepEqual(slide([[4, 4, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'right').board[0], [0, 0, 8, 2]);
  const d = slide([[2, 0, 0, 0], [2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'down').board;
  assert.equal(d[3][0], 4);
});
test('sin cambios no cuenta como movimiento', () => {
  assert.equal(slide([[2, 4, 8, 16], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').moved, false);
});
test('el cheque rebotado bloquea y no deja pasar ni juntar', () => {
  const r = slide([[2, BLOCK, 2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left');
  assert.deepEqual(r.board[0], [2, BLOCK, 2, 0]); assert.equal(r.moved, false);
  const r2 = slide([[0, 2, BLOCK, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left');
  assert.deepEqual(r2.board[0], [2, 0, BLOCK, 2]);
});
test('tablero lleno sin jugadas termina', () => {
  const full = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]];
  assert.equal(canMove(full), false);
});
test('ronda 3 trae un cheque y arranca con dos billetes', () => {
  const b = newBoard(roundsFor()[2], makeRng(7));
  assert.equal(b.flat().filter(v => v === BLOCK).length, 1);
  assert.equal(b.flat().filter(v => v > 0).length, 2);
  assert.ok(maxTile(b) <= 4);
});
test('el premio del interludio baja la meta de la primera ronda', () => {
  assert.equal(roundsFor(30)[0].goal, 64); assert.equal(roundsFor(24)[0].goal, 32);
  assert.equal(roundsFor(28)[0].goal, 64);
  assert.equal(roundsFor(28)[0].secs - roundsFor(30)[0].secs, 8);
});
test('la deuda de Pinky baja de 1 a 0', () => {
  assert.equal(debtLeft(0, 0), 1); assert.equal(debtLeft(2, 1), 0);
});

test('reintentar Pinky conserva solo los puntos de las rondas que se ganaron', () => {
  const html = readFileSync(new URL('../3d/cuadra-caja.html', import.meta.url), 'utf8');
  let restarted, cancelled, retry;
  const context = {
    ri: 1, points: 92, pointsAtRoundStart: 64, state: 'anim', move: { t: 27 },
    clearTimeout: id => { cancelled = id; },
    showCard(options) { retry = options; },
    startRound() { restarted = true; }
  };
  runInNewContext(html.slice(html.indexOf('function lose('), html.indexOf('function win(')) + "\nlose('time');", context);
  retry.fn();
  assert.equal(context.points, 64);
  assert.equal(cancelled, 27);
  assert.equal(restarted, true);
});

test('slideTiles coincide con slide en 200 tableros al azar', () => {
  const rng = makeRng(99);
  for (let n = 0; n < 200; n++) {
    const b = newBoard({ blocked: n % 2 }, rng);
    for (let i = 0; i < 6; i++) { const f = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (b[r][c] === 0 && rng() < 0.45) b[r][c] = [2, 2, 4, 8][Math.floor(rng() * 4)]; }
    for (const dir of ['left', 'right', 'up', 'down']) {
      const tiles = []; let id = 1;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (b[r][c] !== 0) tiles.push({ id: id++, r, c, v: b[r][c] });
      const exp = slide(b, dir).board, got = Array.from({ length: 4 }, () => Array(4).fill(0));
      const { moves, merges } = slideTiles(tiles, dir);
      const dead = new Set(merges.map(m => m.b));
      for (const m of merges) got[m.r][m.c] = m.v;
      for (const t of tiles) if (t.v === BLOCK) got[t.r][t.c] = BLOCK;
      for (const mv of moves) { if (dead.has(mv.id) || merges.some(m => m.a === mv.id)) continue; got[mv.r][mv.c] = tiles.find(t => t.id === mv.id).v; }
      assert.deepEqual(got, exp, dir);
    }
  }
});

test('ladderFor genera la escalera de billetes desde $2 hasta la meta', () => {
  assert.deepEqual(ladderFor(32), [2, 4, 8, 16, 32]);
  assert.deepEqual(ladderFor(64), [2, 4, 8, 16, 32, 64]);
  assert.deepEqual(ladderFor(256), [2, 4, 8, 16, 32, 64, 128, 256]);
});

test('findBestMergeHint detecta dirección y par combinable, o null si no hay fusiones', () => {
  const b1 = [[2, 0, 2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const h1 = findBestMergeHint(b1);
  assert.ok(h1 && (h1.dir === 'right' || h1.dir === 'left'));
  assert.equal(h1.value, 2);
  assert.equal(h1.pairs.length >= 1, true);
  const b2 = [[4, 0, 0, 0], [0, 0, 0, 0], [4, 0, 0, 0], [0, 0, 0, 0]];
  const h2 = findBestMergeHint(b2);
  assert.ok(h2 && (h2.dir === 'down' || h2.dir === 'up'));
  assert.equal(h2.value, 4);
  const noMerge = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]];
  assert.equal(findBestMergeHint(noMerge), null);
});

test('cuadra-caja.html tiene escalera visual, ayuda ?, paso automático de ronda y salida en suelto/campaña', () => {
  const html = readFileSync(new URL('../3d/cuadra-caja.html', import.meta.url), 'utf8');
  assert.match(html, /id="ladder"/);
  assert.match(html, /id="btn-help"/);
  assert.match(html, /id="tm-txt"/);
  assert.match(html, /type:\s*'mg:exit'/);
  assert.match(html, /href="\.\/index\.html"/);
  const checkEndSrc = html.slice(html.indexOf('function checkEnd('), html.indexOf('function lose('));
  assert.doesNotMatch(checkEndSrc, /showCard\(/, 'checkEnd no debe abrir cartel modal entre rondas');
  assert.match(checkEndSrc, /ri\+\+;\s*startRound\(\)/, 'checkEnd debe pasar automáticamente a la siguiente ronda');
});
