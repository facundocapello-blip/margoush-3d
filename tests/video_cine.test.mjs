import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createVideoCine, subtitleAt } from '../3d/js/video_cine.js';

// DOM falso mínimo: solo lo que usa el reproductor.
function fakeEl(tag, doc) {
  const cls = new Set(), handlers = {};
  const el = {
    tag, ownerDocument: doc, children: [], parent: null, textContent: '', muted: false, currentTime: 0, plays: 0,
    set className(v) { cls.clear(); v.split(' ').filter(Boolean).forEach(c => cls.add(c)); },
    get className() { return [...cls].join(' '); },
    classList: {
      add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c),
      toggle: (c, on) => (on ? cls.add(c) : cls.delete(c))
    },
    append(...n) { n.forEach(c => { c.parent = el; el.children.push(c); }); },
    remove() { if (el.parent) el.parent.children = el.parent.children.filter(c => c !== el); el.parent = null; },
    addEventListener(t, fn) { (handlers[t] ||= []).push(fn); },
    emit(t) { const ev = { target: el, stopPropagation() { ev.stopped = true; } }; for (let n = el; n && !ev.stopped; n = n.parent) n.fire(t, ev); },
    fire(t, ev) { (handlers[t] || []).forEach(fn => fn(ev)); },
    setAttribute() {}, removeAttribute(k) { delete el[k]; }, focus() {},
    play() { el.plays++; return Promise.reject(); }, pause() {}, load() {}
  };
  return el;
}
function setup({ muted = false, play } = {}) {
  const doc = {};
  doc.createElement = tag => {
    const el = fakeEl(tag, doc);
    if (tag === 'video' && play) el.play = play;
    return el;
  };
  doc.body = fakeEl('body', doc);
  const calls = { pause: 0, resume: 0, end: 0, menu: 0 };
  const audio = { muted, pauseMusic: () => calls.pause++, resumeMusic: () => calls.resume++ };
  const cine = createVideoCine({ root: doc.body, audio });
  const handlers = { onEnd: () => calls.end++, onMenu: () => calls.menu++ };
  const all = (n = doc.body) => [n, ...n.children.flatMap(c => all(c))];
  const button = text => all().find(e => e.tag === 'button' && e.textContent === text && !e.classList.contains('hidden'));
  return { cine, calls, handlers, all, button, video: () => all().find(e => e.tag === 'video') };
}
const tick = () => new Promise(r => setImmediate(r));

test('subtitleAt elige la cue por tiempo, idioma y héroe', () => {
  const cues = [{ t0: 0, t1: 2, es: 'Hola', fr: 'Salut' }];
  assert.equal(subtitleAt(cues, 1, 'fr'), 'Salut');
  assert.equal(subtitleAt(cues, 2, 'fr'), '');
  const m = [{ t0: 0, t1: 1, es: 'campeón', es_marine: 'campeona', fr: 'champion', fr_marine: 'championne' }];
  assert.equal(subtitleAt(m, 0.5, 'es', 'marine'), 'campeona');
  assert.equal(subtitleAt(m, 0.5, 'es', 'douge'), 'campeón');
});

test('si el navegador bloquea el audio aparece «▶ VER» y ese toque reintenta', async () => {
  const s = setup();
  s.cine.play('intro', 'douge', s.handlers);
  await tick();
  assert.ok(s.button('▶ VER'));
  assert.equal(s.video().plays, 1);
  s.button('▶ VER').emit('click');
  assert.equal(s.video().plays, 2);
  assert.equal(s.calls.end, 0, 'tocar VER no saltea el video');
});

test('respeta el silencio y pausa/reanuda la música una sola vez', () => {
  const s = setup({ muted: true, play: () => Promise.resolve() });
  s.cine.play('intro', 'douge', s.handlers);
  assert.equal(s.video().muted, true);
  assert.equal(s.cine.playing, true);
  s.cine.stop();
  s.cine.stop();
  assert.deepEqual([s.calls.pause, s.calls.resume], [1, 1]);
  assert.equal(s.cine.playing, false);
});

test('sin video a los 8 s ofrece Reintentar, Saltar y Volver al menú', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const s = setup({ play: () => new Promise(() => {}) });
    s.cine.play('intro', 'douge', s.handlers);
    mock.timers.tick(7999);
    assert.equal(s.button('Reintentar'), undefined);
    mock.timers.tick(1);
    assert.ok(s.button('Reintentar'));
    assert.ok(s.button('Volver al menú'));
    s.button('Saltar').emit('click');
    assert.equal(s.calls.end, 1);
    assert.equal(s.cine.playing, false);
  } finally { mock.timers.reset(); }
});

test('el final del video avanza una sola vez y un toque apurado no lo saltea', () => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
    const s = setup({ play: () => Promise.resolve() });
    s.cine.play('intro', 'douge', s.handlers);
    s.video().emit('click');
    assert.equal(s.calls.end, 0, 'toque venido del último golpe');
    mock.timers.tick(700);
    s.video().emit('ended');
    s.video().emit('ended');
    assert.equal(s.calls.end, 1);
  } finally { mock.timers.reset(); }
});

test('canplay no basta: si el video no arranca hay salida a los 8 s', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const s = setup({ play: () => new Promise(() => {}) });
    s.cine.play('intro', 'douge', s.handlers);
    s.video().emit('canplay');
    mock.timers.tick(8000);
    assert.ok(s.button('Reintentar'));
    s.button('Reintentar').emit('click');
    assert.match(s.video().src, /retry=1/);
    s.video().emit('ended');
    mock.timers.tick(8000);
    assert.equal(s.calls.end, 1);
    assert.equal(s.button('Reintentar'), undefined);
  } finally { mock.timers.reset(); }
});

test('si se corta a mitad de escena solo el avance real reinicia los 8 s; ni pausa ni salida dejan relojes', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const s = setup({ play: () => Promise.resolve() });
    s.cine.play('intro', 'marine', s.handlers);
    const v = s.video();
    v.emit('playing');
    for (let i = 1; i <= 3; i++) {
      mock.timers.tick(6500);
      assert.equal(s.button('Reintentar'), undefined);
      v.currentTime = i * 6.5;
      v.emit('timeupdate');
    }
    s.cine.pause();
    mock.timers.tick(9000);
    assert.equal(s.button('Reintentar'), undefined);
    s.cine.resume();
    v.emit('playing');
    v.emit('waiting');
    mock.timers.tick(4500);
    v.emit('timeupdate');
    v.emit('canplay');
    mock.timers.tick(3499);
    assert.equal(s.button('Reintentar'), undefined);
    mock.timers.tick(1);
    assert.ok(s.button('Reintentar'));
    v.emit('playing');
    assert.ok(s.button('Volver al menú'));
    s.button('Volver al menú').emit('click');
    mock.timers.tick(9000);
    assert.equal(s.button('Reintentar'), undefined);
    assert.deepEqual([s.calls.end, s.calls.menu, s.calls.resume], [0, 1, 1]);
  } finally { mock.timers.reset(); }
});
