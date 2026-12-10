import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STEPS, nextStep, checkpointStep, videoFile } from '../3d/js/campaign_flow.js';

test('el orden de la campaña encadena videos, interludios y jefes', () => {
  assert.equal(nextStep('video:intro'), 'boss:chaky');
  assert.equal(nextStep('boss:chaky'), 'video:post_chaky');
  assert.equal(nextStep('video:post_chaky'), 'interlude:cepi');
  assert.equal(nextStep('video:final'), null);
});

test('desde la intro hay 15 pasos y 6 videos', () => {
  const ids = [];
  for (let id = 'video:intro'; id; id = nextStep(id)) ids.push(id);
  assert.equal(ids.length, 15);
  assert.equal(ids.filter(id => id.startsWith('video:')).length, 6);
  assert.deepEqual(ids, STEPS.map(s => s.id));
});

test('un checkpoint viejo o nuevo entra directo al jefe siguiente', () => {
  const casos = { chaky: 'chaky', boss: 'chaky', calle: 'chaky', cepi: 'cepi', acto2: 'cepi', byd: 'cepi',
    lale: 'lale', acto3: 'lale', francia: 'lale', pinky: 'pinky', acto4: 'pinky', facu: 'facu' };
  for (const [cp, boss] of Object.entries(casos)) assert.equal(checkpointStep(cp), 'boss:' + boss, cp);
  assert.equal(checkpointStep('xyz'), 'video:intro');
});

test('solo el video final cambia según el héroe', () => {
  assert.equal(videoFile('final', 'marine'), 'cine/final_marine.mp4');
  assert.equal(videoFile('post_cepi', 'douge'), 'cine/post_cepi.mp4');
});
