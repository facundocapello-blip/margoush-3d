import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildTrack, BYD_FIRST, CAMINITO, CHASE, OBST } from '../3d/js/chase.js';
import { WAVES } from '../3d/js/level.js';

test('el BYD abre con un desvío y deja pista libre para ensayar una devolución', () => {
  const { obstacles, ramps } = buildTrack();
  assert.deepEqual(obstacles[0], { kind: 'table', x: 0, s: 42 });
  assert.ok(obstacles[1].s >= BYD_FIRST && BYD_FIRST >= 110, 'deja pasar el pelotazo de práctica');
  assert.ok(ramps.every(r => r.s > BYD_FIRST));
});

test('the chase track always leaves a free lane, allows jumping tables, and includes turbo ramps', () => {
  const { obstacles, pickups, ramps } = buildTrack();
  assert.equal(OBST.table.low, true, 'las mesas deben poderse saltar');
  assert.ok(obstacles.length >= 6 && obstacles.length <= 9, `obstacles ${obstacles.length}`);
  assert.ok(pickups.length >= 6 && pickups.length % 3 === 0, `pickups ${pickups.length}`);
  assert.ok(ramps.length >= 1, `turbo ramps ${ramps.length}`);
  assert.ok(obstacles.every(o => ['table', 'barricade', 'scooter', 'butter', 'pigeons'].includes(o.kind)), 'tipos válidos de obstáculos');
  for (const o of obstacles) {
    assert.ok(o.s > 40 && o.s < CHASE.length - 40, `obstacle at ${o.s}`);
    // ninguno ocupa los tres carriles: la barricada tapa dos, el resto uno
    assert.ok(Math.abs(o.x) <= CHASE.lane, `obstacle x ${o.x}`);
  }
  const gaps = obstacles.slice(1).map((o, i) => o.s - obstacles[i].s);
  assert.ok(Math.min(...gaps) >= 20, 'there is room to react between obstacles');
});

test('las tres persecuciones en auto conservan turbo y espacio para frenar', () => {
  assert.ok(CHASE.length <= 320);
  for (const id of ['byd', 'paris', 'campo']) {
    const { obstacles, pickups, ramps } = buildTrack(7, id);
    assert.ok(ramps.length >= 1, id);
    assert.ok([...obstacles, ...pickups, ...ramps].every(o => o.s < CHASE.length - 34));
  }
});

test('las persecuciones miden entre 40 y 60 % menos que los 520 m originales y conservan rampas ⚡', () => {
  assert.ok(CHASE.length >= 520 * 0.4 && CHASE.length <= 520 * 0.6, `largo ${CHASE.length}`);
  const top = CHASE.speed + CHASE.speedGain;
  assert.ok(CHASE.length / top <= 11, 'menos de ~11 s a velocidad máxima');
  for (const th of ['byd', 'paris', 'campo']) assert.ok(buildTrack(7, th).ramps.length >= 1, th);
});

test('the chase is no longer in the boulevard: it opens level 1 (no wave triggers it)', () => {
  assert.equal(WAVES.some(w => w.chase), false);
});

test('mozo projectiles do not use undefined global origin and arenas use valid sfx names', () => {
  const enemiesSrc = fs.readFileSync('3d/js/enemies.js', 'utf8');
  const mozoBlock = enemiesSrc.slice(enemiesSrc.indexOf('function mozo('), enemiesSrc.indexOf('function lale('));
  assert.equal(/\borigin\s*\|\|/.test(mozoBlock), false, 'mozo() no debe leer window.origin');
  for (const file of ['3d/js/arena_pinky.js', '3d/js/arena_facu.js']) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(src.includes("sfx('honk')"), false, `${file} no debe llamar a sfx('honk') inexistente`);
  }
});

test('Caminito muestra una indicación a la vez y la retira después del primer obstáculo', async () => {
  const { caminitoGuideAt } = await import('../3d/js/chase.js');
  assert.equal(caminitoGuideAt(0), 'goal');
  assert.equal(caminitoGuideAt(18), 'steer');
  assert.equal(caminitoGuideAt(34), 'jump');
  assert.equal(caminitoGuideAt(48), 'jump');
  assert.equal(caminitoGuideAt(61), null);
});

test('Caminito has a handcrafted route with room to jump and retry', () => {
  const track = buildTrack(7, 'caminito');
  assert.deepEqual(track, buildTrack(49, 'caminito'));
  assert.deepEqual(track.obstacles.map(({ kind }) => kind), ['bombo']);
  assert.equal(track.ramps.length, 0);
  const finish = CAMINITO.length - 6;
  assert.ok(finish / CAMINITO.speed <= 8, 'ocho segundos en línea recta');
  assert.ok(track.pickups.every(({ s }) => s < finish), 'todos los premios quedan antes de la meta');
  assert.ok(CAMINITO.retry < CAMINITO.pit.from && CAMINITO.pit.to < CAMINITO.length);
  assert.ok(track.pickups.some(({ x }) => Math.abs(x) > 2), 'premio del desvío');
  assert.ok(track.pickups.some(({ s, y }) => s > CAMINITO.pit.from && s < CAMINITO.pit.to && y > 2), 'premio por saltar');
});
