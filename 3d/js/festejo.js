// Fiesta de la portada y de la pantalla de victoria: papelitos, brillos y las luces de la bola de espejos.
// Un solo canvas por pantalla, sin tocar el juego 3D. Con «efectos suaves» o movimiento reducido no dibuja nada.
import { isReducedMotion } from './feedback.js';

const PAPER = ['#ff5f9e', '#7ee0c3', '#ffd36e', '#a98bff', '#5fb8ff'];
const rnd = (a, b) => a + Math.random() * (b - a);

// Mancha de luz suave, dibujada una sola vez
let speck = null;
function speckSprite() {
  if (speck) return speck;
  speck = document.createElement('canvas');
  speck.width = speck.height = 48;
  const g = speck.getContext('2d'), r = g.createRadialGradient(24, 24, 2, 24, 24, 24);
  r.addColorStop(0, 'rgba(255,228,160,1)'); r.addColorStop(0.45, 'rgba(255,196,120,.5)'); r.addColorStop(1, 'rgba(255,150,170,0)');
  g.fillStyle = r; g.fillRect(0, 0, 48, 48);
  return speck;
}

// drizzle: papelitos cayendo siempre · lights: luces de la bola · glints: brillos [x, y] en fracciones de `glintBox()`
export function createFestejo(host, { drizzle = 0, lights = 0, lightAlpha = 0.3, glints = [], glintBox = null, className = '' } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'festejo ' + className;
  cv.setAttribute('aria-hidden', 'true');
  host.append(cv);
  const g = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, last = 0, time = 0, raf = 0, idle = 0, dead = false;
  const bits = [];
  const spots = Array.from({ length: lights }, (_, i) => ({ a: (i / lights) * Math.PI * 2, y: rnd(0.04, 0.96), v: rnd(0.16, 0.24), s: rnd(16, 34) }));

  function size() {
    const w = cv.clientWidth, h = cv.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    if (w === W && h === H && cv.width) return;
    W = w; H = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const paper = (o) => bits.push({ w: rnd(6, 10), h: rnd(9, 15), rot: rnd(0, 6.28), vr: rnd(-3, 3), flip: rnd(0, 6.28), vf: rnd(5, 11), c: PAPER[Math.floor(Math.random() * PAPER.length)], sway: rnd(0, 6.28), ...o });
  const rain = (y) => paper({ x: rnd(0, W), y, vx: 0, vy: rnd(28, 52), g: 0, forever: true });

  function frame(now) {
    raf = 0;
    if (dead || !cv.isConnected) return;
    // Pantalla oculta o efectos suaves: se queda quieto y mira cada tanto si volvió
    if (!cv.clientWidth || document.hidden || isReducedMotion()) {
      if (cv.width && isReducedMotion()) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
      bits.length = 0; last = 0;
      idle = setTimeout(wake, 500);
      return;
    }
    size();
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; time += dt;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    if (spots.length) {
      g.globalCompositeOperation = 'lighter';
      const im = speckSprite();
      for (const p of spots) {
        const a = p.a + time * p.v, depth = Math.cos(a);
        if (depth <= 0) continue;
        g.globalAlpha = depth * lightAlpha;
        const w = p.s * (0.45 + depth * 0.75);
        g.drawImage(im, W / 2 + Math.sin(a) * W * 0.6 - w / 2, p.y * H - p.s / 2, w, p.s);
      }
      g.globalCompositeOperation = 'source-over';
    }

    if (glints.length && glintBox) {
      const b = glintBox();
      g.fillStyle = '#fffbe6';
      glints.forEach(([x, y, r], i) => {
        const k = Math.sin(((time / 3.4 + i / glints.length) % 1) * Math.PI * 4);
        if (k <= 0 || (time / 3.4 + i / glints.length) % 1 > 0.25) return;
        const px = b.x + x * b.w, py = b.y + y * b.h, R = r * k, n = R * 0.13;
        g.globalAlpha = k;
        g.beginPath();
        for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4 + time * 0.35, l = q % 2 ? n : R; g.lineTo(px + Math.cos(an) * l, py + Math.sin(an) * l); }
        g.fill();
      });
    }

    const falling = bits.reduce((n, b) => n + (b.forever ? 1 : 0), 0);
    if (falling < drizzle) rain(time < 0.1 ? rnd(0, H) : -16);
    g.globalAlpha = 1;
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.vy += b.g * dt;
      if (!b.forever) { const drag = Math.exp(-2.1 * dt); b.vx *= drag; b.vy *= drag; }
      b.x += (b.vx + Math.sin(time * 1.7 + b.sway) * 14) * dt; b.y += b.vy * dt;
      b.rot += b.vr * dt; b.flip += b.vf * dt;
      if (b.y > H + 20) { bits.splice(i, 1); continue; }
      const f = Math.cos(b.flip), c = Math.cos(b.rot), s = Math.sin(b.rot);
      g.setTransform(dpr * c, dpr * s, -dpr * s * f, dpr * c * f, dpr * b.x, dpr * b.y);
      g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      if (f < 0) { g.fillStyle = 'rgba(20,8,50,.28)'; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
    }
    if (bits.length || drizzle || spots.length || glints.length) raf = requestAnimationFrame(frame);
  }
  function wake() { clearTimeout(idle); if (!raf && !dead) raf = requestAnimationFrame(frame); }
  wake();

  return {
    // Explosión de papelitos desde (x, y) en px de la pantalla; angle = hacia dónde (−π/2 = arriba)
    burst(x, y, { n = 40, angle = -Math.PI / 2, spread = 1.1, power = 720 } = {}) {
      if (isReducedMotion()) return;
      const o = cv.getBoundingClientRect();
      for (let i = 0; i < n && bits.length < 220; i++) {
        const a = angle + rnd(-spread, spread) / 2, v = power * rnd(0.35, 1);
        paper({ x: x - o.left, y: y - o.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420 });
      }
      wake();
    },
    burstAt(node, opts) { const r = node.getBoundingClientRect(); this.burst(r.left + r.width / 2, r.top + r.height / 2, opts); },
    stop() { dead = true; clearTimeout(idle); cancelAnimationFrame(raf); cv.remove(); }
  };
}
