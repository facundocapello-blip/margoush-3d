// PRUEBA (descartable): escena viva por capas para ¡Otra, Margot!
// No toca la lógica del juego: escucha los mismos atributos que ya escribe
// otra-margot.js (data-mode, data-actor, data-instrument, data-next,
// --note-progress, --beat-progress, #feedback) y anima recortes encima.

const W = 1200, H = 800;
const BEAT = 60 / 96;
const ART = 'assets/otra-margot/prueba/';
// Caja de cada recorte en la escena original (px) y punto de giro (0-1 dentro de la caja).
const LAYERS = {
  marine: { box: [103, 118, 470, 636], pivot: [0.45, 1], z: 2 },
  duque: { box: [781, 40, 1200, 644], pivot: [0.5, 1], z: 2 },
  margot: { box: [395, 155, 800, 700], pivot: [0.5, 0.97], z: 3 },
  plate: { box: [654, 612, 875, 708], pivot: [0.5, 0.85], z: 4 },
  cup: { box: [386, 643, 559, 777], pivot: [0.5, 0.95], z: 5 },
};
const LAMPS = [[263, 92, 70], [745, 255, 55], [885, 245, 55], [30, 140, 60], [470, 215, 40], [352, 262, 30]];
const DISH_CENTER = { cup: [472, 690], plate: [764, 650] };
const GOLD = '#ffd27a';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => 1 - Math.pow(1 - u, 3);

// Golpe con anticipación -> contacto -> rebote amortiguado. u en [0,1].
function strike(u, windup = 0.3) {
  if (u < windup) return -0.3 * ease(u / windup);
  if (u < windup + 0.1) return -0.3 + 1.3 * ((u - windup) / 0.1) ** 2;
  const v = (u - windup - 0.1) / (0.9 - windup);
  return Math.exp(-4.5 * v) * Math.cos(9 * v) * (1 - v);
}
// Rebote desde el contacto (cuando el golpe ya ocurrió: toque del jugador).
function rebound(u) { return Math.exp(-5 * u) * Math.cos(11 * u) * (1 - u); }

function install() {
  const stage = document.getElementById('stage');
  const frame = stage?.querySelector('.frame');
  if (!frame) return;
  document.body.classList.add('escena-viva');

  const rig = document.createElement('div');
  rig.className = 'rig';
  const cam = document.createElement('div');
  cam.className = 'cam';
  rig.append(cam);
  const bg = new Image();
  bg.src = ART + 'fondo.webp';
  bg.className = 'layer bg';
  bg.style.cssText = 'left:0;top:0;width:100%;height:100%;z-index:0';
  cam.append(bg);

  const glow = document.createElement('canvas');
  glow.width = W / 2; glow.height = H / 2;
  glow.className = 'layer glow';
  cam.append(glow);

  const actors = {};
  for (const [name, def] of Object.entries(LAYERS)) {
    const [x0, y0, x1, y1] = def.box;
    const el = new Image();
    el.src = ART + name + '.webp';
    el.alt = '';
    el.className = 'layer actor ' + name;
    el.draggable = false;
    Object.assign(el.style, {
      left: (x0 / W * 100) + '%', top: (y0 / H * 100) + '%',
      width: ((x1 - x0) / W * 100) + '%', height: ((y1 - y0) / H * 100) + '%',
      transformOrigin: (def.pivot[0] * 100) + '% ' + (def.pivot[1] * 100) + '%',
      zIndex: def.z,
    });
    cam.append(el);
    actors[name] = { el, moves: [], phase: Math.random() * 6 };
  }
  const fx = document.createElement('canvas');
  fx.width = W; fx.height = H;
  fx.className = 'layer fx';
  cam.append(fx);
  frame.append(rig);
  const g = glow.getContext('2d');
  const c = fx.getContext('2d');

  // ---------- movimientos ----------
  function move(name, dur, fn) {
    actors[name].moves.push({ t0: performance.now() / 1000, dur, fn });
  }
  const particles = [];
  const rings = [];
  const pops = [];
  function ring(pad, color = '#fff2cf', size = 1) {
    const [x, y] = DISH_CENTER[pad];
    rings.push({ x, y, t0: now(), color, size });
  }
  function sparks(x, y, n, colors, power = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const s = (180 + Math.random() * 320) * power;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6 + Math.random() * 0.5, t0: now(),
        color: colors[i % colors.length], size: 3 + Math.random() * 5, spin: Math.random() * 6, kind: Math.random() < 0.4 ? 'star' : 'dot' });
    }
  }
  function confetti(n = 60) {
    const colors = ['#ff8fb1', '#ffd27a', '#8de4d8', '#ffae8f', '#fff5df'];
    for (let i = 0; i < n; i++) {
      particles.push({ x: Math.random() * W, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 160,
        life: 2.2 + Math.random(), t0: now(), color: colors[i % colors.length], size: 6 + Math.random() * 6, spin: Math.random() * 8, kind: 'paper', grav: 60 });
    }
  }
  function pop(text, pad, color = GOLD) {
    const [x, y] = DISH_CENTER[pad];
    pops.push({ text, x, y: y - 70, t0: now(), color });
  }
  let shake = 0, punch = 0;
  const now = () => performance.now() / 1000;

  // Golpe de un personaje sobre una pieza.
  function hit(actor, pad, { player = false } = {}) {
    const dir = pad === 'cup' ? -1 : 1;
    if (actor === 'margot') {
      const shape = player ? rebound : u => strike(u, 0.22);
      move('margot', player ? 0.42 : 0.5, u => {
        const k = shape(u);
        return { rot: 5 * dir * k, y: 10 * k, sx: 1 + 0.05 * k, sy: 1 - 0.07 * k };
      });
    }
    if (actor === 'marine') {
      move('marine', 0.55, u => { const k = rebound(u); return { rot: 4 * k, x: 10 * k, y: 4 * k }; });
      move('margot', 0.6, u => { const k = rebound(u) * 0.5; return { rot: 2 * dir * k }; }); // Margot mira
    }
    // la pieza salta, se aplasta y vibra
    const dish = pad;
    const amp = actor === 'margot' ? 1 : 0.6;
    move(dish, 0.5, u => {
      const k = rebound(u) * amp;
      return dish === 'cup'
        ? { y: -18 * k * (u < 0.15 ? u / 0.15 : 1), sx: 1 + 0.12 * k, sy: 1 - 0.14 * k, rot: 3 * Math.sin(u * 40) * (1 - u) * amp }
        : { y: -8 * k, rot: 6 * Math.sin(u * 34) * (1 - u) * amp, sx: 1 + 0.06 * k, sy: 1 - 0.08 * k };
    });
    ring(dish, actor === 'marine' ? '#ffcfb8' : '#fff2cf', actor === 'margot' ? 1 : 0.7);
    const [x, y] = DISH_CENTER[dish];
    sparks(x, y - 30, actor === 'margot' ? 10 : 5, dish === 'cup' ? ['#ffae8f', '#fff2cf'] : ['#8de4d8', '#fff2cf'], actor === 'margot' ? 1 : 0.6);
    if (actor === 'margot') { shake = Math.max(shake, 0.6); }
  }
  function duqueRemate() {
    move('duque', 0.9, u => {
      const k = strike(u, 0.25);
      return { y: -22 * k, rot: -4 * k, sx: 1 + 0.03 * k, sy: 1 + 0.03 * k };
    });
    rings.push({ x: 930, y: 430, t0: now() + 0.12, color: '#ffe9a8', size: 2 });
    setTimeout(() => { sparks(930, 420, 22, [GOLD, '#fff5df', '#8de4d8'], 1.3); shake = 1; punch = 1; }, 120);
    celebrate(0.9);
  }
  function celebrate(level = 1) {
    move('margot', 0.9, u => { const b = Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u); return { y: -26 * b * level, sx: 1 - 0.03 * b, sy: 1 + 0.05 * b }; });
    move('marine', 0.9, u => { const b = Math.abs(Math.sin(u * Math.PI * 4)) * (1 - u); return { y: -8 * b * level, rot: -2 * b }; });
  }
  function oops() {
    move('margot', 0.5, u => ({ rot: 3 * Math.sin(u * 28) * (1 - u), y: 3 * (1 - u) }));
  }

  // ---------- escucha al juego (sin tocar su lógica) ----------
  let lastCue = 0;
  new MutationObserver(() => {
    if (!stage.classList.contains('perform')) return;
    const t = performance.now();
    if (t - lastCue < 30) return;
    lastCue = t;
    const actor = stage.dataset.actor;
    const pad = stage.dataset.instrument;
    if (actor === 'duque') duqueRemate();
    else if (actor === 'marine') hit('marine', pad);
    else if (actor === 'margot') hit('margot', pad, { player: true });
  }).observe(stage, { attributes: true, attributeFilter: ['class'] });

  let prevMode = stage.dataset.mode;
  new MutationObserver(() => {
    const m = stage.dataset.mode;
    if (m === prevMode) return;
    if (m === 'result') { confetti(90); celebrate(1.2); setTimeout(() => celebrate(1), 900); }
    if (m === 'play') { punch = 1; }
    prevMode = m;
  }).observe(stage, { attributes: true, attributeFilter: ['data-mode'] });

  const feedback = document.getElementById('feedback');
  new MutationObserver(() => {
    const text = feedback.textContent.trim();
    if (!text) return;
    const pad = lastPad;
    if (/Perfect|Parfait/.test(text)) { pop('+100', pad); sparks(...DISH_CENTER[pad], 14, [GOLD, '#fff5df'], 1.2); }
    else if (/Bien/.test(text)) pop('+60', pad, '#fff5df');
    else { pop('×', pad, '#ffb3a7'); oops(); }
  }).observe(feedback, { childList: true, characterData: true, subtree: true });
  let lastPad = 'cup';
  document.querySelectorAll('.pad').forEach(el => el.addEventListener('pointerdown', () => { lastPad = el.dataset.instrument; }, true));
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'a' || k === 'arrowleft') lastPad = 'cup';
    if (k === 'l' || k === 'arrowright') lastPad = 'plate';
  }, true);

  // Modo vidriera en el menú: Margot practica sola de vez en cuando.
  let attract = 0;

  // ---------- bucle ----------
  const motes = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.8, s: 1 + Math.random() * 2.2, v: 6 + Math.random() * 12, p: Math.random() * 6 }));
  function beatPhase(t) {
    const mode = stage.dataset.mode;
    if (mode === 'play') {
      const p = parseFloat(stage.style.getPropertyValue('--beat-progress'));
      if (!Number.isNaN(p)) return p;
    }
    return (t / BEAT) % 1;
  }
  function frameLoop() {
    const t = now();
    const mode = stage.dataset.mode;
    const bp = beatPhase(t);
    const pulse = Math.pow(1 - bp, 4); // 1 justo en el pulso, cae rápido
    const playing = mode === 'play';
    const turn = stage.dataset.turn;
    const next = stage.dataset.next;
    const np = parseFloat(stage.style.getPropertyValue('--note-progress')) || 0;

    if (mode === 'menu' && !reduced && t > attract) {
      attract = t + 2.4 + Math.random();
      const pad = Math.random() < 0.5 ? 'cup' : 'plate';
      hit('margot', pad);
      if (Math.random() < 0.35) setTimeout(() => hit('marine', pad === 'cup' ? 'plate' : 'cup'), 420);
    }

    for (const [name, a] of Object.entries(actors)) {
      let x = 0, y = 0, rot = 0, sx = 1, sy = 1;
      if (!reduced && name !== 'cup' && name !== 'plate') {
        // respiración + cabeceo al pulso
        const br = Math.sin(t * 2.1 + a.phase);
        sy += 0.008 * br; sx -= 0.004 * br;
        const bob = (playing ? 1 : 0.5) * pulse;
        y += (name === 'margot' ? 5 : 3) * bob;
        rot += Math.sin(t * 0.7 + a.phase) * 0.6;
      }
      if (name === 'margot' && !reduced) {
        // mira la próxima pieza durante su turno; durante la llamada sigue a Marine
        const target = next === 'cup' ? -1 : next === 'plate' ? 1 : 0;
        const lean = playing ? (turn === 'reply' ? 2.2 + 1.5 * np : 1.2) : 0;
        a.lean = (a.lean || 0) + (target * lean - (a.lean || 0)) * 0.12;
        rot += a.lean;
      }
      if (name === 'marine' && playing && turn === 'call' && !reduced) {
        // anticipación: se carga antes de cada golpe de su frase
        const w = Math.pow(np, 3);
        rot -= 2.5 * w; y -= 4 * w;
      }
      if (name === 'duque' && playing && !reduced) {
        y -= 2 * pulse;
      }
      a.moves = a.moves.filter(m => {
        const u = (t - m.t0) / m.dur;
        if (u >= 1) return false;
        if (u < 0) return true;
        const d = m.fn(u);
        x += d.x || 0; y += d.y || 0; rot += d.rot || 0;
        sx *= d.sx || 1; sy *= d.sy || 1;
        return true;
      });
      a.el.style.transform = `translate(${(x / W * 100 * W / (LAYERS[name].box[2] - LAYERS[name].box[0])).toFixed(3)}%, ${(y / H * 100 * H / (LAYERS[name].box[3] - LAYERS[name].box[1])).toFixed(3)}%) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }

    // cámara: deriva lenta + golpe en el primer pulso del compás + temblor
    shake *= 0.86; punch *= 0.9;
    const drift = reduced ? 0 : Math.sin(t * 0.18) * 0.6;
    const zoom = 1.03 + (reduced ? 0 : 0.006 * pulse * (playing ? 1 : 0) + 0.02 * punch);
    const sxk = reduced ? 0 : (Math.random() - 0.5) * 6 * shake, syk = reduced ? 0 : (Math.random() - 0.5) * 6 * shake;
    cam.style.transform = `translate(${(drift + sxk / 12).toFixed(3)}%, ${(syk / 8).toFixed(3)}%) scale(${zoom.toFixed(4)})`;

    // luces de los faroles que laten con la música
    g.clearRect(0, 0, glow.width, glow.height);
    g.globalCompositeOperation = 'lighter';
    for (const [lx, ly, r] of LAMPS) {
      const k = 0.35 + 0.25 * pulse * (playing ? 1 : 0.4) + 0.05 * Math.sin(t * 3 + lx);
      const grd = g.createRadialGradient(lx / 2, ly / 2, 0, lx / 2, ly / 2, r);
      grd.addColorStop(0, `rgba(255,200,120,${k})`);
      grd.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = grd;
      g.fillRect(lx / 2 - r, ly / 2 - r, r * 2, r * 2);
    }

    // partículas, aros y puntajes
    c.clearRect(0, 0, W, H);
    if (!reduced) {
      c.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        const yy = (m.y - t * m.v) % (H * 0.8);
        const my = yy < 0 ? yy + H * 0.8 : yy;
        c.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(t * 2 + m.p)})`;
        c.beginPath(); c.arc(m.x + Math.sin(t * 0.6 + m.p) * 14, my, m.s, 0, 7); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      const u = (t - r.t0) / 0.45;
      if (u < 0) continue;
      if (u >= 1) { rings.splice(i, 1); continue; }
      c.strokeStyle = r.color;
      c.globalAlpha = 1 - u;
      c.lineWidth = 6 * (1 - u) + 1;
      c.beginPath();
      c.ellipse(r.x, r.y, (40 + 110 * ease(u)) * r.size, (16 + 44 * ease(u)) * r.size, 0, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      const age = t - p.t0;
      if (age > p.life) { particles.splice(i, 1); continue; }
      const gy = p.grav ?? 900;
      const px = p.x + p.vx * age + (p.kind === 'paper' ? Math.sin(age * 4 + p.spin) * 20 : 0);
      const py = p.y + p.vy * age + 0.5 * gy * age * age;
      c.globalAlpha = clamp(1 - age / p.life);
      c.fillStyle = p.color;
      c.save(); c.translate(px, py); c.rotate(p.spin * age * 3);
      if (p.kind === 'star') { star(c, p.size * 1.6); }
      else if (p.kind === 'paper') { c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
      else { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 7); c.fill(); }
      c.restore();
    }
    c.globalAlpha = 1;
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      const u = (t - p.t0) / 0.7;
      if (u >= 1) { pops.splice(i, 1); continue; }
      const s = u < 0.2 ? 0.6 + 2.5 * u : 1.1 - 0.1 * u;
      c.save();
      c.translate(p.x, p.y - 50 * ease(u));
      c.scale(s, s);
      c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
      c.font = '800 46px "Avenir Next", system-ui, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 8; c.strokeStyle = '#2a1a10cc'; c.strokeText(p.text, 0, 0);
      c.fillStyle = p.color; c.fillText(p.text, 0, 0);
      c.restore();
    }
    requestAnimationFrame(frameLoop);
  }
  function star(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = i * Math.PI / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.fill();
  }
  requestAnimationFrame(frameLoop);
}

install();
