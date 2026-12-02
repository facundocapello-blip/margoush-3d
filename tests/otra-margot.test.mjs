import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRound, PHRASES, PHRASE_SECONDS, BEAT, DURATION } from '../3d/js/otra-margot.js';

const start = 4 * BEAT;

test('el arreglo tiene nueve frases y termina en 45 segundos', () => {
  assert.equal(PHRASES.length, 9);
  assert.equal(DURATION, 45);
  assert.equal(PHRASE_SECONDS, 5);
});

test('la primera respuesta admite ambos límites de precisión y cada nota cuenta una sola vez', () => {
  for (const [offset, points] of [[-0.15, 60], [-0.075, 100], [0.075, 100], [0.15, 60]]) {
    const round = createRound();
    assert.equal(round.tap('cup', start + offset), points);
    assert.equal(round.tap('cup', start + 0.15), 0);
    assert.equal(round.score, points);
  }
});

test('un toque durante la muestra es libre; un toque sobrante durante la respuesta quita el bonus', () => {
  for (const extra of [false, true]) {
    const round = createRound();
    round.tap('plate', BEAT);
    for (const note of PHRASES[0]) round.tap(note.pad, start + note.beat * BEAT);
    if (extra) round.tap('plate', start + 3 * BEAT);
    round.advance(PHRASE_SECONDS);
    assert.equal(round.score, 300 + (extra ? 0 : 100));
    round.advance(PHRASE_SECONDS);
    assert.equal(round.score, 300 + (extra ? 0 : 100));
  }
});

test('la canción completa da el mismo resultado con frames lentos y rápidos', () => {
  for (const fps of [20, 60]) {
    const round = createRound();
    let frame = 0;
    for (const [i, notes] of PHRASES.entries()) {
      for (const note of notes) {
        const hit = i * PHRASE_SECONDS + start + note.beat * BEAT;
        while (frame / fps < hit) round.advance(frame++ / fps);
        round.tap(note.pad, hit);
      }
    }
    round.advance(DURATION);
    const total = PHRASES.flat().length;
    assert.equal(round.perfect, total);
    assert.equal(round.score, (total + 9) * 100);
    assert.equal(round.tap('cup', DURATION + 0.01), 0);
  }
});
