// Capa de efectos en canvas: aros, chispas, papel picado, puntajes, luces que laten y motitas.
const GOLD = '#ffd27a';
const ease = u => 1 - Math.pow(1 - u, 3);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const now = () => performance.now() / 1000;
const MAX_PARTICLES = 400;

function star(ctx, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = i * Math.PI / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.fill();
}

export class FxLayer {
  // fxCanvas: base W×H; glowCanvas: mitad de resolución (luces).
  constructor(fxCanvas, glowCanvas, arte, { reduced = () => false } = {}) {
    const [W, H] = arte.base;
    this.W = W; this.H = H;
    this.lampsDef = arte.lamps || [];
    this.reduced = reduced;
    this.c = fxCanvas.getContext('2d');
    this.g = glowCanvas.getContext('2d');
    this.glowW = glowCanvas.width; this.glowH = glowCanvas.height;
    this.particles = []; this.rings = []; this.pops = [];
    this.pulse = 0;
    this.motes = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.8, s: 1 + Math.random() * 2.2, v: 6 + Math.random() * 12, p: Math.random() * 6 }));
  }
  ring(x, y, color = '#fff2cf', size = 1, delay = 0) {
    this.rings.push({ x, y, t0: now() + delay, color, size });
  }
  sparks(x, y, n, colors = [GOLD, '#fff5df'], power = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const s = (180 + Math.random() * 320) * power;
      this._push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.6 + Math.random() * 0.5, t0: now(),
        color: colors[i % colors.length], size: 3 + Math.random() * 5, spin: Math.random() * 6, kind: Math.random() < 0.4 ? 'star' : 'dot' });
    }
  }
  confetti(n = 60) {
    const colors = ['#ff8fb1', GOLD, '#8de4d8', '#ffae8f', '#fff5df'];
    for (let i = 0; i < n; i++) {
      this._push({ x: Math.random() * this.W, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 160,
        life: 2.2 + Math.random(), t0: now(), color: colors[i % colors.length], size: 6 + Math.random() * 6, spin: Math.random() * 8, kind: 'paper', grav: 60 });
    }
  }
  pop(text, x, y, color = GOLD) {
    this.pops.push({ text, x, y, t0: now(), color });
  }
  // Intensidad del latido de las luces (0-1), se aplica en el próximo draw.
  lamps(pulse) { this.pulse = pulse; }
  _push(p) {
    this.particles.push(p);
    if (this.particles.length > MAX_PARTICLES) this.particles.splice(0, this.particles.length - MAX_PARTICLES);
  }
  draw(t) {
    const { c, g, W, H } = this;
    g.clearRect(0, 0, this.glowW, this.glowH);
    g.globalCompositeOperation = 'lighter';
    for (const [lx, ly, r] of this.lampsDef) {
      const k = 0.35 + 0.25 * this.pulse + 0.05 * Math.sin(t * 3 + lx);
      const grd = g.createRadialGradient(lx / 2, ly / 2, 0, lx / 2, ly / 2, r);
      grd.addColorStop(0, `rgba(255,200,120,${k})`);
      grd.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = grd;
      g.fillRect(lx / 2 - r, ly / 2 - r, r * 2, r * 2);
    }
    c.clearRect(0, 0, W, H);
    if (!this.reduced()) {
      c.globalCompositeOperation = 'lighter';
      for (const m of this.motes) {
        const yy = (m.y - t * m.v) % (H * 0.8);
        const my = yy < 0 ? yy + H * 0.8 : yy;
        c.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(t * 2 + m.p)})`;
        c.beginPath(); c.arc(m.x + Math.sin(t * 0.6 + m.p) * 14, my, m.s, 0, 7); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      const u = (t - r.t0) / 0.45;
      if (u < 0) continue;
      if (u >= 1) { this.rings.splice(i, 1); continue; }
      c.strokeStyle = r.color;
      c.globalAlpha = 1 - u;
      c.lineWidth = 6 * (1 - u) + 1;
      c.beginPath();
      c.ellipse(r.x, r.y, (40 + 110 * ease(u)) * r.size, (16 + 44 * ease(u)) * r.size, 0, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      const age = t - p.t0;
      if (age > p.life) { this.particles.splice(i, 1); continue; }
      if (age < 0) continue;
      const gy = p.grav ?? 900;
      const px = p.x + p.vx * age + (p.kind === 'paper' ? Math.sin(age * 4 + p.spin) * 20 : 0);
      const py = p.y + p.vy * age + 0.5 * gy * age * age;
      c.globalAlpha = clamp(1 - age / p.life);
      c.fillStyle = p.color;
      c.save(); c.translate(px, py); c.rotate(p.spin * age * 3);
      if (p.kind === 'star') star(c, p.size * 1.6);
      else if (p.kind === 'paper') c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 7); c.fill(); }
      c.restore();
    }
    c.globalAlpha = 1;
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      const u = (t - p.t0) / 0.7;
      if (u >= 1) { this.pops.splice(i, 1); continue; }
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
  }
}
