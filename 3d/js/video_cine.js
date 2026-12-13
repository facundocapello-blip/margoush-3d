// Reproductor de los videos de la historia: franjas, subtítulos ES/FR en HTML, SALTAR y recuperación.
import { videoFile } from './campaign_flow.js';
import { tr, getLang } from './i18n.js';

const LOAD_MS = 8000;
const TAP_GRACE_MS = 600; // el último golpe al jefe no debe saltear el video
const REVISIONS = {
  post_cepi: '20261211-v3',
  post_pinky: '20261211-v5',
  final: '20261211-v6',
};

export function subtitleAt(cues, t, lang, heroId) {
  const cue = cues.find(c => c.t0 <= t && t < c.t1);
  if (!cue) return '';
  return (heroId === 'marine' && cue[lang + '_marine']) || cue[lang] || '';
}

export function createVideoCine({ root, audio, onPause, base = 'assets/' }) {
  const doc = root.ownerDocument;
  const make = (tag, className, text) => {
    const el = doc.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const button = (className, label, action) => {
    const el = make('button', className, tr(label));
    el.type = 'button';
    el.addEventListener('click', ev => { ev.stopPropagation(); action(); });
    return el;
  };

  const layer = make('section', 'hidden');
  layer.id = 'video-cine';
  const video = make('video');
  video.setAttribute('playsinline', '');
  video.preload = 'auto';
  const bottom = make('div', 'cine-bar bottom');
  const sub = make('p', 'cine-sub');
  bottom.append(sub);
  const controls = make('div', 'video-cine-controls');
  const pauseButton = button('cine-pause', 'Pausa', () => onPause?.());
  const skip = button('cine-skip', 'SALTAR ⏭', () => {
    if (current && Date.now() - current.since >= TAP_GRACE_MS) finish();
  });
  controls.append(pauseButton, skip);
  layer.append(video, bottom, controls);
  root.append(layer);

  let current = null; // { name, heroId, handlers, cues, since }
  let panel = null, timer = null;
  let suspended = false;

  const clearPanel = () => { panel?.remove(); panel = null; };
  const clearTimer = () => { clearTimeout(timer); timer = null; };
  const source = (file, name) => base + file + (REVISIONS[name] ? '?v=' + REVISIONS[name] : '');

  function stop() {
    if (!current) return;
    current = null;
    suspended = false;
    clearTimer();
    clearPanel();
    video.pause();
    video.removeAttribute('src');
    video.load();
    layer.classList.add('hidden');
    doc.body.classList.remove('cine-on');
    audio.resumeMusic();
  }

  function finish() {
    if (!current || suspended) return;
    const { onEnd } = current.handlers;
    stop();
    onEnd();
  }

  function recover() {
    if (!current || suspended) return;
    const run = current;
    video.pause();
    clearPanel();
    panel = make('div', 'video-cine-panel');
    const status = make('p', '', tr('No se pudo cargar el video.'));
    status.setAttribute('role', 'status');
    const actions = make('div', 'interlude-recovery-actions');
    const retry = button('big-btn', 'Reintentar', () => {
      run.retries++;
      load();
    });
    actions.append(retry,
      button('ghost-btn', 'Saltar', finish),
      button('ghost-btn', 'Volver al menú', () => { stop(); run.handlers.onMenu(); }));
    panel.append(status, actions);
    layer.append(panel);
    retry.focus();
  }

  // canplay y playing pueden llegar aunque la imagen quede congelada.
  // Renovar el plazo solo al avanzar, incluso si el corte ocurre a mitad del video.
  function watchProgress() {
    clearTimer();
    current.lastTime = video.currentTime;
    timer = setTimeout(recover, LOAD_MS);
  }

  function start() {
    const run = current;
    watchProgress();
    video.play()?.catch(err => {
      // 404 o carga cortada: lo resuelve el reloj. Cualquier otro rechazo es el bloqueo de Safari.
      if (current !== run || suspended || panel || err?.name === 'NotSupportedError' || err?.name === 'AbortError') return;
      clearTimer();
      clearPanel();
      panel = make('div', 'video-cine-panel');
      panel.append(button('big-btn', '▶ VER', () => { clearPanel(); start(); }));
      layer.append(panel);
    });
  }

  function load() {
    clearPanel();
    current.since = Date.now();
    const url = source(videoFile(current.name, current.heroId), current.name);
    const separator = url.includes('?') ? '&' : '?';
    video.src = current.retries ? url + separator + 'retry=' + current.retries : url;
    video.muted = audio.muted;
    video.load();
    start();
  }

  video.addEventListener('ended', finish);
  video.addEventListener('timeupdate', () => {
    if (!current || suspended || panel) return;
    if (video.currentTime > current.lastTime) watchProgress();
    const text = subtitleAt(current.cues, video.currentTime, getLang(), current.heroId);
    sub.textContent = text;
    sub.classList.toggle('on', !!text);
  });
  return {
    // Llamar dentro de un toque: deja el elemento habilitado para sonar después en Safari.
    unlock() {
      if (current) return;
      video.play()?.catch(() => {});
      video.pause();
    },
    play(name, heroId, handlers) {
      stop();
      const run = current = { name, heroId, handlers, cues: [], since: 0, retries: 0 };
      pauseButton.textContent = tr('Pausa');
      skip.textContent = tr('SALTAR ⏭');
      sub.textContent = '';
      sub.classList.remove('on');
      layer.classList.remove('hidden');
      doc.body.classList.add('cine-on');
      audio.pauseMusic();
      Promise.resolve()
        .then(() => fetch(source('cine/subs/' + name + '.json', name)))
        .then(res => res.json())
        .then(data => { if (current === run) run.cues = data.cues; })
        .catch(() => {}); // sin subtítulos el video igual se ve
      load();
    },
    pause() {
      if (!current || suspended) return;
      suspended = true;
      clearTimer();
      video.pause();
      layer.classList.add('hidden');
    },
    resume() {
      if (!current || !suspended) return;
      suspended = false;
      layer.classList.remove('hidden');
      if (video.ended) finish();
      else if (!panel) start();
    },
    stop,
    get playing() { return !!current; }
  };
}
