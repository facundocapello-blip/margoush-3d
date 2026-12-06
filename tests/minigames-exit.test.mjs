import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../3d/' + p, import.meta.url), 'utf8');

test('los 5 minijuegos tienen salida clara en modo suelto y mg:exit en modo campaña', () => {
  const files = [
    { name: 'cuadra-caja', src: read('cuadra-caja.html') },
    { name: 'crayones', src: read('crayones.html') },
    { name: 'shhh', src: read('shhh.html') },
    { name: 'torre-medialunas', src: read('torre-medialunas.html') + '\n' + read('js/torre-medialunas.js') },
    { name: 'otra-margot', src: read('otra-margot.html') + '\n' + read('js/otra-margot.js') },
  ];
  for (const { name, src } of files) {
    assert.match(src, /href="\.\/(index\.html)?"/, `${name} debe tener enlace para volver a portada`);
    assert.match(src, /Volver/, `${name} debe etiquetar la salida con Volver`);
    assert.match(src, /type:\s*'mg:exit'/, `${name} debe emitir mg:exit para salir al menú desde campaña`);
  }
});

test('otra-margot reemplaza LE CONCEPT por Volver y ofrece botón de pausa táctil', () => {
  const html = read('otra-margot.html');
  assert.doesNotMatch(html, /LE CONCEPT<\/a>/);
  assert.match(html, /data-pause/);
});

test('torre-medialunas muestra botón de volver/menú en la barra durante la partida', () => {
  const html = read('torre-medialunas.html');
  const header = html.slice(html.indexOf('<header class="bar">'), html.indexOf('</header>'));
  assert.match(header, /id="bar-back"|id="btn-menu"/);
});

test('crayones tiene Volver en pantalla de resultado en modo suelto', () => {
  const html = read('crayones.html');
  const res = html.slice(html.indexOf('data-s="result"'), html.indexOf('</section>', html.indexOf('data-s="result"')));
  assert.match(res, /href="\.\/index\.html"/);
});

test('shhh tiene botón de silencio y mantiene Volver accesible en modo suelto', () => {
  const html = read('shhh.html');
  assert.match(html, /id="btn-mute"/);
  assert.match(html, /id="btn-menu"/);
  assert.match(html, /id="btn-back"/);
});
