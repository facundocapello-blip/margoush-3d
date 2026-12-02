import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRound, gradeOf, BUILT, SONGS, LANES, DOUBLE, PERFECT, GOOD, FEVER_AT } from '../3d/js/otra-margot.js';

test('hay 3 temas y 4 carriles', () => {
  assert.equal(SONGS.length, 3);
  assert.equal(LANES.length, 4);
  assert.deepEqual(SONGS.map(s => s.level), [1, 2, 3]);
});

for (const song of BUILT) {
  test(song.id + ': partitura válida, ordenada, jugable y de 40 a 70 s', () => {
    for (const sec of song.sections) for (const row of sec.chart || []) assert.match(row, /^([0-3a-f.]{8}|[0-3a-f.]{16})$/, row);
    for (const sec of song.sections) for (const key of ['bass', 'sub', 'arp', 'stab', 'bells']) if (sec[key]) assert.equal(sec[key].length, 16, key);
    for (const sec of song.sections) for (const pat of Object.values(sec.drums || {})) assert.equal(pat.length, 16);
    assert.ok(song.duration >= 40 && song.duration <= 70, String(song.duration));
    assert.ok(song.firstNote >= 2 * 16 * song.step - 1e-9, 'cuenta regresiva de 2 compases');
    for (let i = 1; i < song.notes.length; i++) assert.ok(song.notes[i].t >= song.notes[i - 1].t);
    // en un mismo carril nunca hay dos notas a menos de 0,2 s
    for (const lane of [0, 1, 2, 3]) {
      const ts = song.notes.filter(n => n.lane === lane).map(n => n.t);
      for (let i = 1; i < ts.length; i++) assert.ok(ts[i] - ts[i - 1] >= 0.2, song.id + ' carril ' + lane + ' en ' + ts[i].toFixed(2));
    }
    assert.ok(song.notes.length >= 60, String(song.notes.length));
  });
}

test('los temas suben de densidad con la dificultad', () => {
  const nps = BUILT.map(s => s.notes.length / s.duration);
  assert.ok(nps[0] < nps[1] && nps[1] < nps[2], nps.map(x => x.toFixed(2)).join(' '));
});

const notes = BUILT[0].notes;
const first = notes[0];

test('ventanas de juicio: perfecto, bien y fuera de ventana', () => {
  for (const [offset, judge] of [[-GOOD, 'good'], [-PERFECT, 'perfect'], [0, 'perfect'], [PERFECT, 'perfect'], [GOOD, 'good']]) {
    const r = createRound(notes);
    assert.equal(r.tap(first.lane, first.t + offset).judge, judge, String(offset));
    assert.equal(r.tap(first.lane, first.t + offset).judge, null, 'cada nota cuenta una sola vez');
  }
  const r = createRound(notes);
  assert.equal(r.tap(first.lane, first.t - GOOD - 0.02).judge, null);
});

test('tocar sin nota no rompe el combo; dejar pasar una nota sí', () => {
  const r = createRound(notes);
  r.tap(first.lane, first.t);
  r.tap((first.lane + 1) % 4, first.t + 0.3);
  assert.equal(r.combo, 1);
  assert.equal(r.advance(notes[1].t + GOOD + 0.01).length, 1);
  assert.equal(r.combo, 0);
});

test('las notas dobles piden los dos carriles', () => {
  for (const [ch, pair] of Object.entries(DOUBLE)) assert.equal(pair.length, 2, ch);
  const song = BUILT[2];
  const i = song.notes.findIndex((n, k) => song.notes[k + 1] && song.notes[k + 1].t === n.t);
  const r = createRound(song.notes);
  r.advance(song.notes[i].t - 0.5);
  assert.equal(r.tap(song.notes[i].lane, song.notes[i].t).judge, 'perfect');
  assert.equal(r.tap(song.notes[i + 1].lane, song.notes[i].t).judge, 'perfect');
});

test('fiebre: desde el combo ' + FEVER_AT + ' cada golpe vale doble', () => {
  const r = createRound(notes);
  const pts = notes.slice(0, FEVER_AT + 1).map(n => r.tap(n.lane, n.t).points);
  assert.equal(pts[FEVER_AT - 2], 100);
  assert.equal(pts[FEVER_AT - 1], 200);
});

test('cada tema completo da lo mismo con frames lentos y rápidos, y todo perfecto es S', () => {
  for (const song of BUILT) {
    const results = [20, 60].map(fps => {
      const r = createRound(song.notes);
      let f = 0;
      for (const n of song.notes) {
        while (f / fps < n.t) r.advance(f++ / fps);
        r.tap(n.lane, n.t);
      }
      r.advance(song.duration);
      return [r.score, r.perfect, r.miss, r.maxCombo, r.grade()];
    });
    assert.deepEqual(results[0], results[1]);
    assert.equal(results[0][2], 0);
    assert.equal(results[0][4], 'S');
  }
});

test('notas finales', () => {
  assert.deepEqual([1, .95, .9, .75, .6, .2].map(gradeOf), ['S', 'S', 'A', 'B', 'C', 'D']);
});
