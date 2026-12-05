import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, ORDER, scoreDrawing, gradeFor, starsFor, sample } from '../3d/js/crayones.js';
import { BOSS_LINES, interludeReward } from '../3d/js/interlude.js';

test('trazar justo sobre la línea da 3 estrellas en las tres formas', () => {
  for (const k of ORDER) { const s = scoreDrawing(k, SHAPES[k].strokes); assert.equal(s.stars, 3, k); assert.ok(s.similarity > 0.95, k); }
});
test('no dibujar nada da 0 y un dibujo corrido queda flojo', () => {
  assert.equal(scoreDrawing('sol', []).stars, 0);
  const corrido = SHAPES.sol.strokes.map(s => s.map(([x, y]) => [x + 0.35, y + 0.2]));
  assert.ok(scoreDrawing('sol', corrido).similarity < 0.55);
});
test('garabatear toda la hoja no regala el puntaje', () => {
  const zig = []; for (let y = -1; y <= 1; y += 0.08) { zig.push([-1, y], [1, y + 0.04]); }
  assert.ok(scoreDrawing('casa', [zig]).similarity < 0.5, 'el garabato tapa todo pero no se parece');
});
test('dibujar otra forma no cuenta como la pedida', () => {
  assert.ok(scoreDrawing('casa', SHAPES.flor.strokes).similarity < 0.5);
});
test('notas finales y premio del interludio de Pinky', () => {
  assert.deepEqual(['S', 'A', 'B', 'C', 'D'].map(g => gradeFor({ S: .9, A: .7, B: .55, C: .35, D: .1 }[g])), ['S', 'A', 'B', 'C', 'D']);
  assert.equal(starsFor(0.85), 3); assert.equal(interludeReward('S').hp, 24);
  const p = BOSS_LINES.pinky; assert.ok(p.card.line.es && p.card.line.fr && p.results.ko.fr);
  assert.ok(sample(SHAPES.sol.strokes).length > 100);
});
