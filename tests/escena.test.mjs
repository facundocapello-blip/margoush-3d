import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strike, rebound, Actor, toCss } from '../3d/js/escena/moves.js';
import { cameraTransform, clampDt } from '../3d/js/escena/camera.js';

test('strike: anticipación, contacto y rebote a cero', () => {
  assert.ok(strike(0) === 0);
  assert.ok(strike(0.2) < 0);
  assert.ok(Math.abs(strike(0.4) - 1) < 1e-9);
  assert.ok(Math.abs(strike(1)) < 1e-6);
});

test('rebound: 1 al inicio, 0 al final', () => {
  assert.equal(rebound(0), 1);
  assert.ok(Math.abs(rebound(1)) < 1e-9);
});

test('Actor limita a 6 movimientos activos', () => {
  const a = new Actor('margot');
  for (let i = 0; i < 10; i++) a.add(1, () => ({}), 0);
  assert.equal(a.active, 6);
});

test('Actor compone movimientos: suma x, multiplica sx', () => {
  const a = new Actor('marine');
  a.add(1, () => ({ x: 5, sx: 1.1 }), 0);
  a.add(1, () => ({ x: 3, sx: 1.1 }), 0);
  const T = a.sample(0.5);
  assert.equal(T.x, 8);
  assert.ok(Math.abs(T.sx - 1.21) < 1e-9);
  assert.equal(T.sy, 1);
});

test('Actor descarta movimientos vencidos y respeta los futuros', () => {
  const a = new Actor('duque');
  a.add(0.5, () => ({ y: 4 }), 0);
  a.add(0.5, () => ({ y: 9 }), 10);
  assert.equal(a.sample(1).y, 0);
  assert.equal(a.active, 1);
});

test('toCss expresa x/y como % de la caja de la capa', () => {
  const css = toCss({ x: 12, y: 0, rot: 0, sx: 1, sy: 1 }, [0, 0, 120, 80]);
  assert.ok(css.includes('translate(10.000%'));
});

test('clampDt recorta saltos grandes (pestaña oculta)', () => {
  assert.equal(clampDt(3), 0.05);
  assert.equal(clampDt(0.016), 0.016);
});

test('cámara: movimiento reducido no mueve nada', () => {
  assert.equal(cameraTransform({ t: 5, pulse: 1, punch: 1, shake: 1, playing: true, reduced: true }), 'none');
  assert.notEqual(cameraTransform({ t: 5, pulse: 1, punch: 0, shake: 0, playing: true, reduced: false }), 'none');
});

import fs from 'node:fs';
import { ARTE } from '../3d/js/escena/otra-margot-arte.js';
import { stampedOtraMargot } from '../tools/stamp_versions.mjs';

test('manifiesto: cajas dentro de la imagen base, pivotes en [0,1], padres existentes', () => {
  const [W, H] = ARTE.base;
  assert.deepEqual([W, H], [1200, 800]);
  for (const [name, l] of Object.entries(ARTE.layers)) {
    const [x0, y0, x1, y1] = l.box;
    assert.ok(x0 >= 0 && y0 >= 0 && x1 <= W && y1 <= H && x1 > x0 && y1 > y0, name + ' box');
    assert.ok(l.pivot.every(p => p >= 0 && p <= 1), name + ' pivot');
    if (l.parent) assert.ok(ARTE.layers[l.parent], name + ' parent');
  }
  for (const pad of ['cup', 'plate']) assert.ok(ARTE.dishes[pad] && ARTE.layers[pad]);
});

test('otra-margot.html versiona la escena y todos los módulos de js/escena', () => {
  const html = fs.readFileSync(new URL('../3d/otra-margot.html', import.meta.url), 'utf8');
  assert.equal(html, stampedOtraMargot(html), 'correr: node tools/stamp_versions.mjs');
  assert.match(html, /js\/otra-margot-escena\.js\?v=[0-9a-f]{10}"/);
  assert.match(html, /<script type="importmap">/);
  for (const f of fs.readdirSync(new URL('../3d/js/escena/', import.meta.url)).filter(f => f.endsWith('.js'))) {
    assert.ok(new RegExp('"\\./js/escena/' + f.replace('.', '\\.') + '\\?v=[0-9a-f]{10}"').test(html), f);
  }
});
