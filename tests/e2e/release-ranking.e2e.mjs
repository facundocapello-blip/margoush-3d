import assert from 'node:assert/strict';
import { launch } from './harness.mjs';
import fs from 'node:fs';

const { browser, context } = await launch();
const file = fs.readFileSync('3d/js/ranking.js');
async function setup(ctx) {
  const page = await ctx.newPage();
  await page.route('http://game.local/rank', r => r.fulfill({ contentType:'text/html', body:'<title>QA</title>' }));
  await page.route('http://game.local/ranking.js', r => r.fulfill({ contentType:'application/javascript', body:file }));
  await page.goto('http://game.local/rank');
  await page.evaluate(async () => { window.r = (await import('/ranking.js')).createRanking({}); });
  return page;
}
try {
  const a = await setup(context);
  const other = await browser.newContext();
  const b = await setup(other);
  const top = page => page.evaluate(async () => (await window.r.top({ period:'all' })).rows.map(x => [x.nickname, x.score]));
  await context.setOffline(true);
  await a.evaluate(async () => {
    for (const [nickname,score] of [['Chaki',500], ['Marine',800], [' CHAKI ',250], ['Duque',600]]) {
      const res = await window.r.submit({ nickname, score, hero:'douge' });
      if (res.online || !res.ok) throw Error('guardado offline');
    }
  });
  await context.setOffline(false);
  const reopened = await setup(context);
  assert.deepEqual(await top(reopened), [['Marine',800],['Duque',600],['Chaki',500]]);
  assert.deepEqual(await top(b), []);
  console.log('Offline, reapertura y mejores por apodo OK. Sin sincronización entre dos contextos locales.');
} finally { await browser.close(); }
