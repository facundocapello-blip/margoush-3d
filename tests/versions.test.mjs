import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stampedHtml, stampedOtraMargot } from '../tools/stamp_versions.mjs';

test('Otra Margot versions its standalone script and stylesheet', () => {
  const html = fs.readFileSync(new URL('../3d/otra-margot.html', import.meta.url), 'utf8');
  assert.equal(html, stampedOtraMargot(html));
  for (const suffix of ['js', 'css']) assert.ok(html.includes('otra-margot.' + suffix + '?v='));
});

// Si falla: correr «node tools/stamp_versions.mjs» antes de subir (si no, Safari puede mezclar versiones y congelarse)
test('3d/index.html has up-to-date version stamps for every js and the css', () => {
  const html = fs.readFileSync(new URL('../3d/index.html', import.meta.url), 'utf8');
  assert.equal(html, stampedHtml(html), 'correr: node tools/stamp_versions.mjs');
  assert.match(html, /<script type="importmap">/);
  assert.match(html, /js\/main\.js\?v=[0-9a-f]{10}/);
});
