import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { tr, setLang, TEXTOS, DICHOS } from '../3d/js/i18n.js';
import { sanitizeNickname } from '../3d/js/ranking.js';

const source = file => fs.readFileSync(new URL('../3d/' + file, import.meta.url), 'utf8');
const main = source('js/main.js');
const mounts = main.slice(main.indexOf('let closeMinigame'), main.indexOf('// Mini-escena cinematográfica entre nivel'));

// Ejercitar el listener real y las dos transiciones sin arrancar WebGL.
function run(probe = null, video = false) {
  const events = new EventTarget(), points = [], steps = [];
  const game = { heroId: 'marine', score: { addFlat: n => points.push(n) }, onBossDown: () => steps.push('practice') };
  let frame;
  const env = {
    game, PROBAR: probe, VIDEO_FLOW: video, location: { origin: 'https://game.local' },
    document: { createElement: () => ({ contentWindow: {}, append() {}, remove() {}, setAttribute() {} }),
      body: { append: (_, f) => { frame = f; } } },
    input: { reset() {} }, audio: { pauseMusic() {} }, getLang: () => 'fr', URLSearchParams,
    addEventListener: events.addEventListener.bind(events), removeEventListener: events.removeEventListener.bind(events),
    setTimeout() {}, clearTimeout() {}, tr, assets: { ensure() {} },
    runStep: id => steps.push(id), continueTransition: (_, f) => f(), playMiniScene: id => steps.push(id)
  };
  vm.runInNewContext(mounts, env);
  return { game, points, steps, url: () => new URL(frame.src, env.location.origin),
    result(data, from = frame.contentWindow) {
      events.dispatchEvent(Object.assign(new Event('message'), { origin: env.location.origin, source: from, data }));
    } };
}
for (const [mode, video, next, expected] of [[null,false,'post_pinky',[124]], [null,true,'video:post_pinky',[124]], ['pinky',false,'practice',[]], ['interludio-pinky',false,'post_pinky',[]]]) {
  test('Pinky una sola transición y crédito plano ' + (mode || next), () => {
    const t = run(mode,video);
    t.game.openCuadraCaja(28);
    t.result({ type: 'cc:result', score: 200 }, {});
    for (let i=0; i<2; i++) t.result({ type: 'cc:result', score: 123.6 });
    assert.deepEqual(t.steps,[next]);
    assert.deepEqual(t.points,expected);
  });
}
test('Pinky ignora resultados inválidos y deja continuar', () => {
  for (const score of [0, -5, NaN, Infinity, undefined, null, '42', true]) {
    const t = run();
    t.game.openCuadraCaja(28);
    t.result({ type: 'cc:result', score });
    assert.deepEqual(t.steps,['post_pinky']);
    assert.deepEqual(t.points,[]);
  }
});
test('El iframe de Crayones recibe el héroe y el idioma activos', () => {
  const t = run();
  t.game.openInterlude('pinky', () => {});
  assert.equal(t.url().pathname,'/crayones.html');
  assert.equal(t.url().searchParams.get('hero'),'marine');
  assert.equal(t.url().searchParams.get('lang'),'fr');
});
test('Margot alienta al héroe del enlace o al guardado', () => {
  const cr = source('crayones.html');
  const config = cr.slice(cr.indexOf('const params ='), cr.indexOf('const COLS'));
  for (const [search, stored, expected] of [
    ['?hero=marine&lang=fr','douge','Encore, maman !'], ['?lang=es','marine','¡Más, mamá!'],
    ['?hero=douge&lang=es','marine','¡Más, papá!'], ['?lang=fr',null,'Encore, papa !']
  ]) assert.equal(vm.runInNewContext(config + 'T().cheer[0]', {
    location: {search}, URLSearchParams, localStorage: {getItem: () => stored}
  }), expected);
});

const rule = 'Cuenta tu mejor partida individual por apodo y período. Prácticas y reintentos no suman.';
const offline = 'Guardado solo en este navegador';
test('Ranking permite guardar exactamente el límite que admite el apodo', () => {
  const ui = source('js/ui.js');
  assert.equal(sanitizeNickname('12345678901234567'),'1234567890123456');
  assert.match(ui,/id: 'nick'.*maxlength: '16'/);
  assert.ok(ui.includes(rule) && ui.includes(offline));
});
test('Francés de las tarjetas, juguetes, vidas, ranking y presentación de Facu', () => {
  globalThis.document = {documentElement:{}};
  setLang('fr');
  try {
    const pairs = {
      '3 vidas extra':'3 vies supplémentaires', Sonajero:'Hochet', Chupete:'Tétine', Mamadera:'Biberon', Pato:'Canard',
      '¡Otra, Margot!':'Encore, Margot !', 'Torre de medialunas':'Tour de croissants',
      'Cuentas · Pinky':'Comptes · Pinky', 'Crayones en París':'Crayons à Paris', 'Dibujo · París':'Dessin · Paris',
      'Shhh… Margot duerme':'Chut… Margot dort', 'Equilibrio · HENRIS':'Équilibre · HENRIS',
      'Tocá cada juguete cuando llegue al aro':'Appuie quand chaque jouet atteint le cercle',
      [rule]:'Compte ta meilleure partie individuelle par pseudo et période. Les entraînements et essais ne s’additionnent pas.',
      [offline]:'Enregistré uniquement dans ce navigateur'
    };
    for (const [es,fr] of Object.entries(pairs)) assert.equal(tr(es),fr);
    const intro = [...source('js/arena_facu.js').matchAll(/line[12]: '([^']+)'/g)];
    assert.equal(intro.length,2);
    for (const [,line] of intro) {
      assert.ok(TEXTOS[line] && !DICHOS[line]);
      assert.match(tr(line), /^(Vous croyiez|Bienvenue)/);
    }
  } finally { setLang('es'); }
});
