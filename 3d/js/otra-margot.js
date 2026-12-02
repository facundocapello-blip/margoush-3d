export const BEAT = 60 / 96;
export const PHRASE_SECONDS = BEAT * 8;
const BAR = BEAT * 4;
const GOOD = 0.15;
const PERFECT = 0.075;
const EPSILON = 1e-8;
const CHART = [
  'C.P.P...', 'P.C.C...', 'C.P.C...',
  'C.PPC.P.', 'P.CCP.C.', 'C.P.CCP.',
  'C...P.C.', '..P.CCP.', 'C.PP..C.',
];

export const PHRASES = CHART.map(row => Array.from(row).flatMap((letter, i) =>
  letter === '.' ? [] : [{ beat: i / 2, pad: letter === 'C' ? 'cup' : 'plate' }]));
export const DURATION = PHRASES.length * PHRASE_SECONDS;

// Scoring reads song time directly; rendering cadence cannot change the result.
export function createRound() {
  const played = PHRASES.map(() => ({ hits: new Set(), wrong: new Set(), extra: false }));
  let settled = 0;
  return {
    score: 0, perfect: 0, played,
    advance(time) {
      const completed = Math.min(PHRASES.length, Math.floor(time / PHRASE_SECONDS));
      while (settled < completed) {
        const phrase = played[settled];
        if (!phrase.extra && phrase.hits.size === PHRASES[settled].length) this.score += 100;
        settled++;
      }
    },
    tap(pad, time) {
      if (time < 0 || time >= DURATION) return 0;
      this.advance(time);
      const i = Math.floor(time / PHRASE_SECONDS);
      const local = time - i * PHRASE_SECONDS - BAR;
      if (local < -GOOD - EPSILON) return 0;
      const phrase = played[i];
      let closest = -1;
      let distance = Infinity;
      PHRASES[i].forEach((note, j) => {
        const delta = Math.abs(local - note.beat * BEAT);
        if (note.pad === pad && !phrase.hits.has(j) && delta < distance) {
          closest = j;
          distance = delta;
        }
      });
      if (distance > GOOD + EPSILON) {
        const expected = PHRASES[i].findIndex((note, index) =>
          note.pad !== pad && !phrase.hits.has(index) && Math.abs(local - note.beat * BEAT) <= GOOD + EPSILON);
        if (expected >= 0) phrase.wrong.add(expected);
        phrase.extra = true;
        return 0;
      }
      phrase.hits.add(closest);
      const points = distance <= PERFECT + EPSILON ? 100 : 60;
      if (points === 100) this.perfect++;
      this.score += points;
      return points;
    },
  };
}

const TEXT = {
  es: {
    call: 'Escuchá a Marine', reply: '¡Tu turno!', practice: 'Probá la taza y el plato',
    cup: 'Taza', plate: 'Plato', rest: 'Silencio', exact: 'Perfecto', good: 'Bien',
    wrong: { cup: 'Era taza', plate: 'Era plato' }, omitted: 'Sin tocar', phrase: 'Frase', of: 'de', miss: 'Seguí el pulso', unmute: 'Activar sonido', mute: 'Silenciar',
  },
  fr: {
    call: 'Écoute Marine', reply: 'À toi !', practice: 'Essaie la tasse et l’assiette',
    cup: 'Tasse', plate: 'Assiette', rest: 'Silence', exact: 'Parfait', good: 'Bien',
    wrong: { cup: 'Tasse attendue', plate: 'Assiette attendue' }, omitted: 'Note manquée', phrase: 'Phrase', of: 'sur', miss: 'Suis le tempo', unmute: 'Activer le son', mute: 'Couper le son',
  },
};

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Private storage can be unavailable. */ }
}

// A short envelope and several non-harmonic partials suggest struck tableware.
function makeBand() {
  let context, master;
  let muted = false;
  const voices = {
    cup: [[960, 0.23, 0.16], [2330, 0.11, 0.05], [3180, 0.045, 0.02]],
    plate: [[510, 0.11, 0.22], [1320, 0.08, 0.06], [2670, 0.045, 0.028]],
    tray: [[860, 0.13, 0.06], [1690, 0.18, 0.035], [2970, 0.22, 0.035], [4110, 0.16, 0.022]],
    stick: [[1770, 0.025, 0.043], [780, 0.032, 0.03]],
  };
  function partial(frequency, duration, gain, when, type = 'sine') {
    const wave = context.createOscillator();
    const envelope = context.createGain();
    wave.type = type;
    wave.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(gain, when + 0.003);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    wave.connect(envelope).connect(master);
    wave.start(when);
    wave.stop(when + duration + 0.005);
    wave.onended = () => { wave.disconnect(); envelope.disconnect(); };
  }
  return {
    async unlock() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!context && Audio) {
        try {
          context = new Audio({ latencyHint: 'interactive' });
          master = context.createGain();
          master.gain.value = muted ? 0 : 0.75;
          master.connect(context.destination);
        } catch { context = null; }
      }
      if (context?.state === 'suspended') {
        try { await context.resume(); } catch { /* Continue visually. */ }
      }
    },
    clock() { return context?.state === 'running' ? context.currentTime : performance.now() / 1000; },
    get running() { return context?.state === 'running'; },
    audioClock() { return context?.currentTime ?? 0; },
    mute(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.75, context.currentTime, 0.012);
    },
    hit(name, when = context?.currentTime) {
      if (context?.state !== 'running' || muted) return;
      for (const [f, d, g] of voices[name]) partial(f, d, g, when);
    },
    pulse(beat, when) {
      if (context?.state !== 'running' || muted) return;
      const chord = [130.81, 110, 146.83, 98][Math.floor(beat / 8) % 4];
      if (beat % 2 === 0) partial(beat % 4 === 0 ? chord : chord * 1.5, 0.24, 0.13, when, 'triangle');
      this.hit('stick', when);
    },
  };
}

function install() {
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;
  const band = makeBand();
  const pads = { cup: $('cup'), plate: $('plate') };
  const bestKey = 'margoush_otra_margot_v1_best';
  const languageKey = 'margoush3d_lang';
  const queryLang = new URLSearchParams(location.search).get('lang');
  let lang = (queryLang || read(languageKey)) === 'fr' ? 'fr' : 'es';
  let best = Number(read(bestKey)) || 0;
  let muted = false;
  let round = createRound();
  let mode = 'menu';
  let origin = 0, audioClock = false, frame = 0, nextSound = 0, lastVisual = -1;
  let shownPhrase = -1, dots = [], cueTimer, feedbackTimer, intent = 0;
  const events = [];
  for (let beat = 0; beat < 72; beat++) events.push({ at: beat * BEAT, sound: 'pulse', beat });
  PHRASES.forEach((notes, i) => {
    for (const note of notes) {
      events.push({ at: i * PHRASE_SECONDS + note.beat * BEAT, sound: note.pad, actor: 'marine' });
    }
    events.push({ at: (i + 1) * PHRASE_SECONDS - 0.20, sound: 'tray', actor: 'duque', phrase: i });
  });
  events.sort((a, b) => a.at - b.at);

  function output(id, value) {
    const el = $(id);
    if (el && el.textContent !== String(value)) el.textContent = value;
  }
  function showBest() {
    output('best', best);
    document.querySelectorAll('[data-best]').forEach(el => { el.textContent = best; });
  }
  function setMode(value) {
    mode = value;
    stage.dataset.mode = value;
    announce('om:mode', { mode: value });
    if (value !== 'play') {
      cancelAnimationFrame(frame);
      stage.style.removeProperty('--beat-progress');
      stage.style.removeProperty('--note-progress');
      stage.classList.remove('perform');
      stage.removeAttribute('data-next');
    }
  }
  function language(value) {
    lang = value === 'fr' ? 'fr' : 'es';
    document.documentElement.lang = lang;
    if ($('lang')) $('lang').value = lang;
    document.querySelectorAll('[data-es][data-fr]').forEach(el => {
      el.textContent = el.dataset[lang];
    });
    document.querySelectorAll('[data-mute]').forEach(el => {
      const label = TEXT[lang][muted ? 'unmute' : 'mute'];
      el.title = label;
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-pressed', String(muted));
    });
    shownPhrase = -1;
    if (mode === 'practice') output('turn', TEXT[lang].practice);
  }
  function announce(name, detail) {
    stage.dispatchEvent(new CustomEvent(name, { detail }));
  }
  function cue(actor, pad) {
    announce('om:cue', { actor, pad });
    stage.dataset.actor = actor;
    stage.dataset.instrument = pad;
    stage.classList.remove('perform');
    const target = pads[pad];
    target?.classList.remove('struck');
    void stage.offsetWidth;
    stage.classList.add('perform');
    target?.classList.add('struck');
    clearTimeout(cueTimer);
    cueTimer = setTimeout(() => {
      stage.classList.remove('perform');
      Object.values(pads).forEach(el => el?.classList.remove('struck'));
    }, 300);
  }
  function displaySequence(i) {
    const seq = $('sequence');
    const notes = PHRASES[i];
    const fragment = document.createDocumentFragment();
    dots = [];
    for (let beat = 0; beat < 4; beat++) {
      const group = document.createElement('span');
      group.className = 'beat';
      const parts = notes.filter(n => Math.floor(n.beat) === beat);
      if (!parts.length) parts.push({ beat, pad: 'rest' });
      for (const note of parts) {
        const el = document.createElement('span');
        el.className = 'note';
        el.dataset.instrument = note.pad;
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', TEXT[lang][note.pad]);
        if (note.pad !== 'rest') {
          const image = pads[note.pad].querySelector('img').cloneNode();
          image.alt = '';
          el.append(image);
        }
        group.append(el);
        dots.push({ el, note, idx: notes.indexOf(note) });
      }
      fragment.append(group);
    }
    seq.replaceChildren(fragment);
    shownPhrase = i;
  }
  function elapsed() { return (audioClock ? band.audioClock() : performance.now() / 1000) - origin; }
  function canPlay(event) {
    if (event.sound !== 'tray') return true;
    const phrase = round.played[event.phrase];
    return !phrase.extra && phrase.hits.size === PHRASES[event.phrase].length;
  }
  function interrupt() {
    intent++;
    if (mode === 'play') setMode('interrupted');
  }
  function tick() {
    if (mode !== 'play') return;
    if (audioClock && !band.running) { interrupt(); return; }
    const t = elapsed();
    round.advance(t);
    if (t >= DURATION) {
      output('result-score', round.score);
      output('perfect', round.perfect);
      output('score', round.score);
      output('time', '0:00');
      best = Math.max(best, round.score, Number(read(bestKey)) || 0);
      store(bestKey, best);
      showBest();
      setMode('result');
      return;
    }
    while (nextSound < events.length && events[nextSound].at <= t + 0.1) {
      const e = events[nextSound++];
      if (e.at < t - 0.08 || !canPlay(e)) continue;
      const when = band.audioClock() + Math.max(0, e.at - t);
      if (e.sound === 'pulse') band.pulse(e.beat, when);
      else band.hit(e.sound, when);
    }
    while (lastVisual + 1 < events.length && events[lastVisual + 1].at <= t) {
      const e = events[++lastVisual];
      if (e.actor && e.at >= t - 0.12 && canPlay(e)) cue(e.actor, e.sound);
    }
    const safeTime = Math.max(0, t);
    const i = Math.floor(safeTime / PHRASE_SECONDS);
    const local = safeTime - i * PHRASE_SECONDS;
    const reply = local >= BAR - GOOD;
    const barTime = reply ? local - BAR : local;
    if (shownPhrase !== i) displaySequence(i);
    stage.dataset.turn = reply ? 'reply' : 'call';
    output('phase', TEXT[lang].phrase + ' ' + (i + 1) + ' ' + TEXT[lang].of + ' ' + PHRASES.length);
    output('turn', TEXT[lang][reply ? 'reply' : 'call']);
    output('time', '0:' + String(Math.ceil(DURATION - safeTime)).padStart(2, '0'));
    output('score', round.score);
    const beatPos = barTime / BEAT;
    stage.style.setProperty('--beat-progress', String(beatPos - Math.floor(beatPos)));
    const upcoming = dots.find(d => d.note.beat >= beatPos - 0.08);
    stage.dataset.next = upcoming?.note.pad || 'rest';
    stage.style.setProperty('--note-progress', String(upcoming ? Math.max(0, Math.min(1, 1 - (upcoming.note.beat - beatPos))) : 0));
    let active = dots[0];
    for (const d of dots) {
      if (d.note.beat <= beatPos) active = d;
    }
    for (const d of dots) {
      d.el.classList.toggle('current', d === active);
      const phrase = round.played[i];
      const hit = reply && phrase.hits.has(d.idx);
      const wrong = reply && !hit && phrase.wrong.has(d.idx);
      const omitted = reply && d.idx >= 0 && !hit && !wrong && barTime > d.note.beat * BEAT + GOOD;
      d.el.classList.toggle('done', hit);
      d.el.classList.toggle('omitted', omitted);
      const caption = wrong ? TEXT[lang].wrong[d.note.pad] : '';
      if (d.el.dataset.caption !== caption) d.el.dataset.caption = caption;
      const label = caption || (omitted ? TEXT[lang].omitted + ' · ' : '') + TEXT[lang][d.note.pad];
      if (d.el.getAttribute('aria-label') !== label) d.el.setAttribute('aria-label', label);
    }
    frame = requestAnimationFrame(tick);
  }
  async function start(practice) {
    const ticket = ++intent;
    await band.unlock();
    if (ticket !== intent || document.hidden) return;
    clearTimeout(feedbackTimer);
    output('feedback', '');
    if (practice) {
      setMode('practice');
      output('turn', TEXT[lang].practice);
      output('score', 0);
      output('time', '0:45');
      return;
    }
    cancelAnimationFrame(frame);
    round = createRound();
    shownPhrase = -1;
    nextSound = 0;
    lastVisual = -1;
    audioClock = band.running;
    origin = band.clock() + 0.12;
    setMode('play');
    tick();
  }
  function tap(pad) {
    if (mode !== 'play' && mode !== 'practice') return;
    band.hit(pad);
    cue('margot', pad);
    if (mode !== 'play') { announce('om:tap', { pad, points: null, wrong: false }); return; }
    const t = elapsed();
    if (t < 0 || t >= DURATION) return;
    const i = Math.floor(t / PHRASE_SECONDS);
    if (t - i * PHRASE_SECONDS < BAR - GOOD) return;
    const points = round.tap(pad, t);
    output('score', round.score);
    const wrong = !points && PHRASES[i].find((note, idx) => round.played[i].wrong.has(idx) &&
      !round.played[i].hits.has(idx) && note.pad !== pad &&
      Math.abs(t - i * PHRASE_SECONDS - BAR - note.beat * BEAT) <= GOOD + EPSILON);
    output('feedback', wrong ? TEXT[lang].wrong[wrong.pad] : TEXT[lang][points === 100 ? 'exact' : points ? 'good' : 'miss']);
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => output('feedback', ''), 450);
    announce('om:tap', { pad, points, wrong: Boolean(wrong) });
  }

  for (const [pad, el] of Object.entries(pads)) {
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      tap(pad);
    });
    el.addEventListener('click', e => { if (e.detail === 0) tap(pad); });
  }
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target?.matches('input, select, textarea')) return;
    const key = e.key.toLowerCase();
    const pad = ['a', 'arrowleft'].includes(key) ? 'cup' : ['l', 'arrowright'].includes(key) ? 'plate' : null;
    if (pad && (mode === 'play' || mode === 'practice')) { e.preventDefault(); tap(pad); }
  });
  $('start')?.addEventListener('click', () => start(true));
  document.querySelectorAll('#skip, #retry, #restart, [data-start-round]').forEach(el =>
    el.addEventListener('click', () => start(false)));
  $('lang')?.addEventListener('change', e => { store(languageKey, e.target.value); language(e.target.value); });
  document.querySelectorAll('[data-mute]').forEach(el => el.addEventListener('click', () => {
    muted = !muted;
    band.mute(muted);
    language(lang);
  }));
  window.addEventListener('blur', interrupt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) interrupt(); });
  window.addEventListener('pagehide', interrupt);
  setMode('menu');
  language(lang);
  showBest();
}
if (typeof document !== 'undefined') install();
