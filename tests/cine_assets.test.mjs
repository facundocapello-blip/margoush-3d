import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('../3d/assets/cine/', import.meta.url);
const VIDEOS = ['intro', 'post_chaky', 'post_cepi', 'post_lale', 'post_pinky', 'final_douge', 'final_marine'];
const SUBS = ['intro', 'post_chaky', 'post_cepi', 'post_lale', 'post_pinky', 'final'];

test('están los 7 videos y ninguno pasa de 2,5 MB', () => {
  for (const v of VIDEOS) {
    const f = new URL(v + '.mp4', dir);
    assert.ok(existsSync(f), 'falta ' + v);
    assert.ok(statSync(f).size <= 2_500_000, v + ' pesa ' + statSync(f).size);
  }
});

test('los subtítulos tienen ES y FR, en orden y sin pisarse', () => {
  for (const s of SUBS) {
    const { cues } = JSON.parse(readFileSync(new URL('subs/' + s + '.json', dir), 'utf8'));
    assert.ok(cues.length > 0, s);
    let end = 0;
    for (const c of cues) {
      assert.ok(c.t0 >= end && c.t0 < c.t1, s + ': tiempos');
      assert.ok(c.es?.trim() && c.fr?.trim(), s + ': falta idioma');
      end = c.t1;
    }
  }
});
