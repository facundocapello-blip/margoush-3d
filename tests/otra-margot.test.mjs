import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRound, gradeOf, NOTES, CHART, DURATION, BAR, LEAD_BARS, PERFECT, GOOD, FEVER_AT } from '../3d/js/otra-margot.js';

const first = NOTES[0];

test('la partitura es de corcheas válidas, ordenada y dura entre 40 y 45 s', () => {
  for (const row of CHART) assert.match(row, /^[CPB.]{8}$/);
  for (let i = 1; i < NOTES.length; i++) assert.ok(NOTES[i].t >= NOTES[i - 1].t);
  assert.equal(first.t, LEAD_BARS * BAR);
  assert.ok(DURATION >= 40 && DURATION <= 45, String(DURATION));
});

test('ventanas de juicio: perfecto, bien y fuera de ventana', () => {
  for (const [offset, judge] of [[-GOOD, 'good'], [-PERFECT, 'perfect'], [0, 'perfect'], [PERFECT, 'perfect'], [GOOD, 'good']]) {
    const r = createRound();
    assert.equal(r.tap(first.pad, first.t + offset).judge, judge, String(offset));
    assert.equal(r.tap(first.pad, first.t + offset).judge, null, 'cada nota cuenta una sola vez');
  }
  const r = createRound();
  assert.equal(r.tap(first.pad, first.t - GOOD - 0.02).judge, null);
  assert.equal(r.combo, 0);
});

test('tocar el carril equivocado o sin nota no rompe el combo; dejar pasar una nota sí', () => {
  const r = createRound();
  r.tap(first.pad, first.t);
  assert.equal(r.combo, 1);
  r.tap(first.pad === 'cup' ? 'plate' : 'cup', first.t + 0.3);
  assert.equal(r.combo, 1);
  const missed = r.advance(NOTES[1].t + GOOD + 0.01);
  assert.equal(missed.length, 1);
  assert.equal(r.combo, 0);
  assert.equal(r.miss, 1);
});

test('la nota doble pide los dos carriles', () => {
  const i = NOTES.findIndex((n, k) => NOTES[k + 1] && NOTES[k + 1].t === n.t);
  const r = createRound();
  r.advance(NOTES[i].t - 0.5);
  assert.equal(r.tap('cup', NOTES[i].t).judge, 'perfect');
  assert.equal(r.tap('plate', NOTES[i].t).judge, 'perfect');
});

test('fiebre: desde el combo ' + FEVER_AT + ' cada golpe vale doble', () => {
  const r = createRound();
  const pts = NOTES.slice(0, FEVER_AT + 1).map(n => r.tap(n.pad, n.t).points);
  assert.equal(pts[FEVER_AT - 2], 100);
  assert.equal(pts[FEVER_AT - 1], 200);
  assert.ok(r.fever);
});

test('la canción completa da lo mismo con frames lentos y rápidos, y todo perfecto es S', () => {
  const results = [20, 60].map(fps => {
    const r = createRound();
    let f = 0;
    for (const n of NOTES) {
      while (f / fps < n.t) r.advance(f++ / fps);
      r.tap(n.pad, n.t);
    }
    r.advance(DURATION);
    return [r.score, r.perfect, r.miss, r.maxCombo, r.grade()];
  });
  assert.deepEqual(results[0], results[1]);
  assert.equal(results[0][1], NOTES.length);
  assert.equal(results[0][3], NOTES.length);
  assert.equal(results[0][4], 'S');
});

test('notas finales', () => {
  assert.deepEqual([1, .95, .9, .75, .6, .2].map(gradeOf), ['S', 'S', 'A', 'B', 'C', 'D']);
});
