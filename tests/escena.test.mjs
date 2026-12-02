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
import { ARTE, ARTE_V } from '../3d/js/escena/otra-margot-arte.js';
import { stampedOtraMargot } from '../tools/stamp_versions.mjs';

for (const [nombre, arte, base] of [['horizontal', ARTE, [1200, 800]], ['vertical', ARTE_V, [720, 1280]]]) {
  test(`manifiesto ${nombre}: cajas dentro de la imagen base, pivotes en [0,1], padres y caras existentes`, () => {
    const [W, H] = arte.base;
    assert.deepEqual([W, H], base);
    for (const [name, l] of Object.entries(arte.layers)) {
      const [x0, y0, x1, y1] = l.box;
      assert.ok(x1 > x0 && y1 > y0, name + ' box');
      if (!l.parent) assert.ok(x0 >= 0 && y0 >= 0 && x1 <= W && y1 <= H, name + ' box dentro de la base');
      assert.ok(l.pivot.every(p => p >= 0 && p <= 1), name + ' pivot');
      if (l.parent) assert.ok(arte.layers[l.parent] && !arte.layers[l.parent].parent, name + ' parent');
      for (const f of Object.values(l.faces || {})) assert.match(f, /\.webp$/);
    }
    for (const pad of ['cup', 'plate']) assert.ok(arte.dishes[pad] && arte.layers[pad]);
    for (const k of ['margot', 'margotCara', 'margotBrazoTaza', 'margotBrazoPlato', 'marine', 'marineBrazo', 'duque', 'duqueBrazos', 'mesa'])
      assert.ok(arte.layers[k], k);
    assert.deepEqual(Object.keys(arte.layers.margotCara.faces).sort(), ['feliz', 'uy']);
  });

  test(`manifiesto ${nombre}: todos los archivos de arte existen`, () => {
    const files = [arte.fondo, arte.escena, ...Object.values(arte.layers).flatMap(l => [l.src, ...Object.values(l.faces || {})])];
    for (const f of files) assert.ok(fs.existsSync(new URL('../3d/' + f, import.meta.url)), f);
  });
}

test('otra-margot.html versiona la escena y todos los módulos de js/escena', () => {
  const html = fs.readFileSync(new URL('../3d/otra-margot.html', import.meta.url), 'utf8');
  assert.equal(html, stampedOtraMargot(html), 'correr: node tools/stamp_versions.mjs');
  assert.match(html, /js\/otra-margot-escena\.js\?v=[0-9a-f]{10}"/);
  assert.match(html, /<script type="importmap">/);
  for (const f of fs.readdirSync(new URL('../3d/js/escena/', import.meta.url)).filter(f => f.endsWith('.js'))) {
    assert.ok(new RegExp('"\\./js/escena/' + f.replace('.', '\\.') + '\\?v=[0-9a-f]{10}"').test(html), f);
  }
});
