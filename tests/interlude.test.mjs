import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INTERLUDE_HP, interludeReward, lifeCut, bossLifeAdvantage, BOSS_LINES } from '../3d/js/interlude.js';

test('la nota decide la vida del jefe', () => {
  assert.deepEqual(interludeReward('S'), { hp: 24, key: 'ko' });
  assert.deepEqual(interludeReward('A'), { hp: 26, key: 'mareado' });
  assert.deepEqual(interludeReward('B'), { hp: 28, key: 'aturdido' });
  assert.deepEqual(interludeReward('C'), { hp: 30, key: 'intento' });
  assert.deepEqual(interludeReward('D'), { hp: 30, key: 'intento' });
  assert.deepEqual(INTERLUDE_HP, { S: 24, A: 26, B: 28, C: 30, D: 30 });
});

test('saltear no da premio, ni con nota S', () => {
  assert.deepEqual(interludeReward('S', true), { hp: 30, key: 'intento' });
  assert.deepEqual(interludeReward(undefined, true), { hp: 30, key: 'intento' });
  assert.deepEqual(interludeReward('Z'), { hp: 30, key: 'intento' });
});

test('porcentaje de vida recortada', () => {
  assert.equal(lifeCut(24), 20);
  assert.equal(lifeCut(30), 0);
});

test('la ventaja visible corresponde a los premios reales de Margot, no a otras fases', () => {
  assert.equal(bossLifeAdvantage(24), 20);
  assert.equal(bossLifeAdvantage(26), 13);
  assert.equal(bossLifeAdvantage(28), 7);
  for (const hp of [null, undefined, 30, 20, 10]) assert.equal(bossLifeAdvantage(hp), 0);
});

test('cada jefe tiene textos ES y FR para los 4 resultados y la tarjeta', () => {
  for (const [id, b] of Object.entries(BOSS_LINES)) {
    for (const key of ['ko', 'mareado', 'aturdido', 'intento']) {
      assert.ok(b.results[key].es && b.results[key].fr, id + ' ' + key);
      assert.ok(b.poses[key], id + ' pose ' + key);
    }
    assert.ok(b.card.line.es && b.card.line.fr && b.card.go.es && b.card.skip.fr && b.back.fr);
    assert.match(b.results.ko.es, new RegExp(b.name));
  }
  assert.equal(BOSS_LINES.cepi.card.line.es, '¿Esta nena no se cansa nunca?');
});
