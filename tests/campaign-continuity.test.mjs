import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { createInput } from '../3d/js/input.js';
import { LEVELS, LE_CONCEPT_X, GATES, WAVES } from '../3d/js/level.js';
import { STEPS, nextStep, checkpointStep } from '../3d/js/campaign_flow.js';

const main = readFileSync(new URL('../3d/js/main.js', import.meta.url), 'utf8');

test('la intro de Marine termina en la persecución del Acto 1 (a pie detrás de Chaky)', () => {
  const actor = {
    position: { x: LE_CONCEPT_X + 8, set(x, y, z) { Object.assign(this, { x, y, z }); } },
    setFacing() {},
    setPose() {},
    update() {}
  };
  const game = { state: 'intro', story: { endIntro: () => 'intro' }, hero: { actor }, banner() {} };
  const calls = [];
  const context = {
    game, LEVELS, TOUCH: true, input: { reset() {} }, saveCheckpoint: id => calls.push('cp:' + id), clearBanners() {},
    fx: { clear() {} }, audio: { music() {} }, updateCamera() {}, startChaseRun: theme => calls.push('chase:' + theme)
  };
  runInNewContext(main.slice(main.indexOf('function endIntro()'), main.indexOf('function startChaseRun(')) + '\nendIntro();', context);
  assert.deepEqual(calls, ['cp:calle', 'chase:caminito']);
  assert.equal(actor.position.x, LEVELS[0].start);
});

test('la pausa en la transición a Francia conserva el tramo al volver', () => {
  const game = { state: 'transition', chase: {}, bonus: {}, arena: {}, arenaCepi: {}, arenaLale: {}, arenaPinky: {} };
  const context = {
    game, pausedTransitions: [], document: { hidden: false }, input: { reset() {} },
    audio: { pauseMusic() {}, resumeMusic() {} }, showScreen() {}, tr: text => text,
    $: () => ({ classList: { toggle() {} } }), last: 0
  };
  const pauseLogic = main.slice(main.indexOf('const PAUSABLE'), main.indexOf('let last ='));
  const life = runInNewContext(pauseLogic + '\n({ pause, resume });', context);
  life.pause();
  assert.equal(game.state, 'paused');
  context.document.hidden = true;
  life.resume();
  assert.equal(game.state, 'paused');
  context.document.hidden = false;
  life.resume();
  assert.equal(game.state, 'transition');
});

test('un toque al borde del área del joystick no mueve al héroe hasta arrastrar', t => {
  const surface = new EventTarget();
  const zone = Object.assign(new EventTarget(), {
    getBoundingClientRect: () => ({ left: 0, top: 123, bottom: 898 })
  });
  const joystick = Object.assign(new EventTarget(), {
    offsetWidth: 118, clientLeft: 2,
    style: {},
    classList: { add() {}, remove() {} },
    getBoundingClientRect() { return { left: parseInt(this.style.left), top: parseInt(this.style.top), width: 118 }; }
  });
  Object.assign(globalThis, {
    addEventListener: (...args) => surface.addEventListener(...args), innerWidth: 430, innerHeight: 932
  });
  t.after(() => {
    delete globalThis.addEventListener;
    delete globalThis.innerWidth;
    delete globalThis.innerHeight;
  });
  const input = createInput({ canvas: new EventTarget(), joystick, knob: { style: {}, offsetWidth: 50 }, zone, buttons: [] });
  const pointer = (target, type, x, y) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    pointerId: 17, clientX: x, clientY: y
  }));
  pointer(zone, 'pointerdown', 189, 920);
  assert.ok(parseFloat(joystick.style.top) + 118 <= 898, 'el aro queda sobre la barra inferior');
  assert.equal(input.moveX, 0);
  assert.equal(input.moveZ, 0);
  pointer(surface, 'pointermove', 217, 920);
  assert.ok(input.moveX > 0);
  pointer(surface, 'pointercancel', 217, 920);
  pointer(zone, 'pointerdown', 4, 125);
  assert.ok(parseFloat(joystick.style.left) >= 0);
  assert.ok(parseFloat(joystick.style.top) >= 123);
  surface.dispatchEvent(new Event('resize'));
  assert.equal(joystick.style.left, '');
  assert.equal(input.moveX, 0);
  assert.equal(input.moveZ, 0);
});

test('probar un jefe conserva la partida guardada de la campaña', () => {
  const saved = JSON.stringify({ id: 'francia', heroId: 'marine', score: 1800 });
  const storage = new Map([['checkpoint', saved]]);
  const context = {
    game: {}, PROBAR: 'chaky', CP_KEY: 'checkpoint',
    localStorage: {
      setItem: (k, v) => storage.set(k, v), getItem: k => storage.get(k), removeItem: k => storage.delete(k)
    }
  };
  const src = main.slice(main.indexOf('function saveCheckpoint'), main.indexOf('game.storedCheckpoint ='));
  const api = runInNewContext(src + '\n({saveCheckpoint, clearCheckpoint, storedCheckpoint})', context);
  api.clearCheckpoint();
  api.saveCheckpoint('galpon');
  assert.equal(api.storedCheckpoint(), null);
  assert.equal(storage.get('checkpoint'), saved);
});

test('no hay piquete y los 4 jefes (Chaky, Cepi, Lale, Pinky) no aparecen como secuaces en la calle', () => {
  assert.equal(GATES.some(g => g.kind === 'piquete'), false);
  assert.equal(WAVES.some(w => w.id === 'piquete'), false);
  const bossKinds = new Set(['chaky', 'cepi', 'cepiJefe', 'lale', 'pinky']);
  for (const w of WAVES) {
    for (const s of w.spawns) {
      assert.equal(bossKinds.has(s.kind), false, `oleada ${w.id} no debe spawnear al jefe ${s.kind}`);
    }
  }
});

test('un golpe mortal al cruzar el umbral del jefe conserva la derrota', () => {
  const update = main.slice(main.indexOf('function frameStep('), main.indexOf('// Malos fuera de pantalla'));
  const noop = () => {};
  const idle = { update: noop };
  const game = {
    state: 'playing', timeScale: 1, hero: { ...idle, actor: { position: { x: 144 } } },
    enemies: { update() { game.state = 'result'; } },
    traps: idle, butter: idle, psycho: idle, powers: idle, cameos: idle, margot: idle,
    props: idle, combo: idle, stats: {}, score: { multiplier: 1 }, perf: { record: noop }
  };
  const context = {
    game, document: { hidden: false }, PAUSABLE: new Set(['playing']), input: { consume: () => false },
    last: 1, performance, fx: { frozen: () => false, update: noop }, updateHud: noop,
    updateZones() { game.state = 'curtain'; }, bannerCurrent: null, world: { updateGates: noop },
    updateCamera: noop, updateOffscreen: noop, renderer: { render: noop }, scene: {}, camera: {},
    frame: noop, requestAnimationFrame: noop
  };
  runInNewContext(update + '\nframeStep(17);', context);
  assert.equal(game.state, 'result');
});

test('el cartel de ronda de Big Chaky no tapa los 5 carriles y las notas no interceptan el toque', () => {
  const css = readFileSync(new URL('../3d/css/game.css', import.meta.url), 'utf8');
  assert.match(css, /body\.chaky-dance #arena-ui \.phase-card\.p2\s*\{[^}]*bottom:\s*calc\(var\(--deck-height\)/);
  assert.match(css, /#arena-ui \.rec,\s*#arena-ui \.note\s*\{[^}]*pointer-events:\s*none;/);
});

test('entrar a Big Chaky desde la calle limpia carteles y combo pendientes', () => {
  const spawnSrc = main.slice(main.indexOf('function spawnBoss('), main.indexOf('function spawnCepi('));
  let bannersCleared = 0, comboReset = 0, inputReset = 0, healed = 0, arenaStarted = 0;
  const game = {
    heroId: 'douge',
    combo: { reset() { comboReset++; } },
    ctx: { audio: { music() {} } },
    arena: { start() { arenaStarted++; } }
  };
  const context = {
    game,
    input: { reset() { inputReset++; } },
    clearBanners() { bannersCleared++; },
    healBeforeBoss() { healed++; },
    assets: { ensure: () => Promise.resolve() },
    saveCheckpoint() {},
    CHECKPOINTS: { chaky: { label: 'JEFE 1 · BIG CHAKY' } },
    curtain(fn) { fn(); },
    continueTransition(_, fn) { fn(); }
  };
  runInNewContext(spawnSrc + '\nspawnBoss();', context);
  assert.equal(inputReset, 1);
  assert.equal(bannersCleared, 1);
  assert.equal(comboReset, 1);
  assert.equal(healed, 1);
  assert.equal(arenaStarted, 1);
});

test('Pinky guarda la ventaja del interludio en el checkpoint que abre el tablero', () => {
  const source = main.slice(main.indexOf('function spawnPinky('), main.indexOf('function spawnFacu('));
  const observed = [];
  const game = { heroId: 'marine', checkpoint: { id: 'acto4' }, ctx: {} };
  runInNewContext(source + '\nspawnPinky({ hp: 28 });', {
    game,
    input: { reset() {} },
    healBeforeBoss() {},
    assets: { ensure: () => Promise.resolve() },
    saveCheckpoint(id, hp) { observed.push([id, hp]); },
    openCuadraCaja(hp) { observed.push(hp); },
    CHECKPOINTS: { pinky: { label: 'Galpón' } },
    curtain(go) { go(); }
  });
  assert.deepEqual(observed, [['pinky', 28], 28]);
});

test('señales de Margot en fuga/Pinky y claridad de objetivo en ¡Rompé el BYD! con traducción FR', () => {
  const chase = readFileSync(new URL('../3d/js/chase.js', import.meta.url), 'utf8');
  const bonus = readFileSync(new URL('../3d/js/bonus.js', import.meta.url), 'utf8');
  const pinky = readFileSync(new URL('../3d/js/arena_pinky.js', import.meta.url), 'utf8');
  const i18n = readFileSync(new URL('../3d/js/i18n.js', import.meta.url), 'utf8');
  assert.match(chase, /margot-ico/);
  assert.match(chase, /hintE\.classList\.remove\('hidden'\)/);
  assert.match(bonus, /CEPI SE QUEDÓ SIN BYD/);
  assert.match(bonus, /bonus-goal/);
  assert.doesNotMatch(bonus, /drawImage\(bydCanvasWithMargot/);
  assert.match(bonus, /arena_margot_cheer_a/);
  assert.match(pinky, /pinky-margot-cue/);
  assert.match(pinky, /¡MARGOT SE PREPARA PARA AYUDAR!/);
  assert.match(i18n, /¡CUIDADO! ¡CAMBIÁ DE CARRIL!/);
  assert.match(i18n, /¡PEGALE A CEPI A LA DERECHA PARA DESENCHUFAR!/);
  assert.match(i18n, /¡TOCÁ PARA EL GRITO DE MARGOT!/);
  const bydStart = main.slice(main.indexOf('function startBydLevel()'), main.indexOf('function bydDone()'));
  assert.match(bydStart, /_back_/);
  // Cortinas narrativas en lugar de «JEFE X» y mini-intro de historia en Cepi, Lale y Pinky
  assert.match(main, /¡LLEGASTE AL HANGAR VIP!/);
  assert.match(main, /¡LLEGASTE A LA CASA CENTRAL DE LE BLÉ!/);
  assert.match(main, /ÚLTIMA PARADA · EL GALPÓN/);
  for (const file of ['arena_cepi.js', 'arena_lale.js', 'arena_pinky.js']) {
    const src = readFileSync(new URL('../3d/js/' + file, import.meta.url), 'utf8');
    assert.match(src, /attachBossIntro\(/, `${file} debe tener su mini-intro de historia`);
  }
});

test('H-6: continuidad de los 5 actos, Margot en cada traspaso, checkpoint facu, CREW completo y Ezeiza al fin del Acto 1', () => {
  const cine = readFileSync(new URL('../3d/js/cine.js', import.meta.url), 'utf8');
  const story = readFileSync(new URL('../3d/js/story.js', import.meta.url), 'utf8');
  const world = readFileSync(new URL('../3d/js/world.js', import.meta.url), 'utf8');

  // 1) Las 8 mini-escenas de los 5 actos en orden exacto en endIntro()
  const order = ['pre_chaky', 'post_chaky', 'pre_cepi', 'post_cepi', 'pre_lale', 'post_lale', 'pre_pinky', 'post_pinky'];
  const endIntroSrc = main.slice(main.indexOf('function endIntro()'), main.indexOf('function startChaseRun()'));
  let prevIdx = -1;
  for (const kind of order) {
    const idx = endIntroSrc.indexOf(`'${kind}'`);
    assert.ok(idx > prevIdx, `endIntro() debe despachar ${kind} en orden`);
    prevIdx = idx;
  }

  // 2) Cada escena de traspaso en cine.js muestra a Margot (stroller) en pantalla
  const fns = ['preChaky', 'postChaky', 'preCepi', 'postCepi', 'preLale', 'postLale', 'prePinky', 'postPinky'];
  for (let i = 0; i < fns.length; i++) {
    const start = cine.indexOf(`function ${fns[i]}(`);
    const end = i + 1 < fns.length ? cine.indexOf(`function ${fns[i + 1]}(`) : cine.indexOf('return {', start);
    assert.ok(start > 0 && end > start, `falta ${fns[i]} en cine.js`);
    const body = cine.slice(start, end);
    assert.match(body, /const stroller = actor\(strollerPoses/, `${fns[i]} debe mostrar a Margot (stroller) en pantalla`);
  }

  // 3) Checkpoint facu definido y soportado en resumeAt()
  assert.match(main, /facu:\s*\{\s*label:\s*'ACTO 5/);
  const resumeSrc = main.slice(main.indexOf('function resumeAt('), main.indexOf('game.resumeAt ='));
  assert.match(resumeSrc, /if \(id === 'facu'\)[\s\S]*?spawnFacu\(/);
  assert.match(main, /if \(kind === 'post_pinky'\) \{\s*openInterlude\('facu'/);
  assert.match(main, /saveCheckpoint\('facu',\s*hp\)/);

  // 4) La foto final (CREW) incluye a toda la banda: Pinky, Lale, Cepi, Chaky y Facu
  const crewSrc = story.slice(story.indexOf('const CREW = ['), story.indexOf('];', story.indexOf('const CREW = [')));
  for (const id of ['pinky', 'lale', 'cepi', 'chaky', 'facu']) {
    assert.match(crewSrc, new RegExp(`id:\\s*'${id}'`), `CREW final debe incluir a ${id}`);
  }

  // 5) Fin del Acto 1 muestra Ezeiza Hangar VIP en juego y Le Concept solo en la intro
  assert.match(world, /ezeizaTerminal/);
  assert.match(world, /leConcept\.visible = !!on;/);
  assert.match(world, /ezeizaTerminal\.visible = !on;/);
});

test('openInterlude y openCuadraCaja manejan mg:exit para volver al menú sin romper el iframe', () => {
  const sharedSrc = main.slice(main.indexOf('function mountMinigame('), main.indexOf('function openInterlude('));
  const interludeSrc = main.slice(main.indexOf('function openInterlude('), main.indexOf('game.openInterlude ='));
  const pinkySrc = main.slice(main.indexOf('function openCuadraCaja('), main.indexOf('game.openCuadraCaja ='));
  assert.match(sharedSrc, /ev\.data\.type === 'mg:exit'/);
  assert.match(sharedSrc, /game\.goMenu\(\)/);
  assert.match(interludeSrc, /mountMinigame\(/);
  assert.match(pinkySrc, /mountMinigame\(/);
  const mgCss = readFileSync(new URL('../3d/css/minigames.css', import.meta.url), 'utf8');
  assert.match(mgCss, /\.mg-pause-sheet/);
});

test('cover.js usa la portada i por defecto (h sigue disponible) y lista los 5 minijuegos en portada g', () => {
  const cover = readFileSync(new URL('../3d/js/cover.js', import.meta.url), 'utf8');
  assert.match(cover, /\(v \|\| ['"]i['"]\)/);
  const iBlock = cover.slice(cover.indexOf('  i: `'), cover.indexOf('  h: `'));
  for (const id of ['id="btn-play"', '${CONTINUE}', '${LANG(', 'id="btn-ranking"', 'id="btn-mute-menu"', '${PODIUM(', 'data-sheet="challenges"', '${CHALLENGES_SHEET}'])
    assert.ok(iBlock.includes(id), `portada i conserva ${id}`);
  for (const hero of ['douge', 'marine']) assert.match(iBlock, new RegExp(`class="ph-hero" data-hero="${hero}" aria-pressed`), `selector accesible de ${hero}`);
  assert.ok(cover.includes('h: `'), 'la portada h queda como respaldo (?portada=h)');
  const gBlock = cover.slice(cover.indexOf('g: `'), cover.indexOf('a: `'));
  for (const href of ['otra-margot.html', 'torre-medialunas.html', 'crayones.html', 'cuadra-caja.html', 'shhh.html']) {
    assert.match(gBlock, new RegExp(href.replace('.', '\\.')), `portada g debe listar ${href}`);
  }
});

// ---------- historia en video (?historia=video) ----------
const runStepSrc = () => main.slice(main.indexOf('function runStep('), main.indexOf('game.runStep = runStep;'));
function videoContext(calls) {
  const played = [];
  return {
    played,
    game: { heroId: 'douge', state: 'playing', goMenu() {} },
    VIDEO_FLOW: true, STEPS, nextStep, checkpointStep,
    input: { reset() {} },
    saveCheckpoint: id => calls.push('cp:' + id),
    videoCine: { play: (video, heroId, handlers) => { calls.push('video:' + video); played.push(handlers); } },
    openInterlude: (boss, done) => { calls.push('interlude:' + boss); done(12); },
    spawnBoss: () => calls.push('boss:chaky'),
    spawnCepi: ({ hp }) => calls.push('boss:cepi:' + hp),
    spawnLale: () => calls.push('boss:lale'), spawnPinky: () => calls.push('boss:pinky'), spawnFacu: () => calls.push('boss:facu'),
    startChaseRun: () => calls.push('chase'), startBydLevel: () => calls.push('byd'),
    finish: won => calls.push('finish:' + won)
  };
}

test('con videos, después de Chaky: guarda Cepi, pasa el video y abre ¡Otra, Margot! (sin persecución ni BYD)', () => {
  const calls = [];
  const ctx = videoContext(calls);
  runInNewContext(runStepSrc() + "\nrunStep('video:post_chaky');", ctx);
  assert.deepEqual(calls, ['cp:cepi', 'video:post_chaky']);
  assert.equal(ctx.game.state, 'video');
  ctx.played[0].onEnd();
  assert.deepEqual(calls, ['cp:cepi', 'video:post_chaky', 'interlude:cepi', 'boss:cepi:12']);
});

test('con videos, el video final termina la partida ganada', () => {
  const calls = [];
  const ctx = videoContext(calls);
  runInNewContext(runStepSrc() + "\nrunStep('video:final');", ctx);
  ctx.played[0].onEnd();
  assert.deepEqual(calls, ['video:final', 'finish:true']);
});

test('con videos, una partida guardada en el BYD entra directo a Cepi sin video', () => {
  const calls = [];
  const ctx = videoContext(calls);
  Object.assign(ctx, {
    CHECKPOINTS: { byd: {} }, startRun() {},
    game: { ...ctx.game, score: { restore() {} } }
  });
  const resumeSrc = main.slice(main.indexOf('function resumeAt('), main.indexOf('game.resumeAt = resumeAt;'));
  runInNewContext(runStepSrc() + resumeSrc + "\nresumeAt({ id: 'byd', heroId: 'douge', score: 0 });", ctx);
  assert.deepEqual(calls, ['boss:cepi:null']);
});
