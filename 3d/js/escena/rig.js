// Arma la escena por capas en el DOM a partir de un manifiesto (ver otra-margot-arte.js).
import { Actor } from './moves.js';
import { FxLayer } from './fx.js';

const pct = v => (v * 100).toFixed(4) + '%';

export function createRig(frame, arte, { reduced = () => false } = {}) {
  const [W, H] = arte.base;
  const rig = document.createElement('div');
  rig.className = 'rig' + (arte.vertical ? ' rig-v' : '');
  rig.style.setProperty('--ar', `${W} / ${H}`);
  const cam = document.createElement('div');
  cam.className = 'cam';
  // Relleno bajo la escena: en pantallas altas continúa la mesa con los colores del borde inferior del fondo.
  const fill = document.createElement('div');
  fill.className = 'rig-fill';
  rig.append(fill, cam);
  let failed = false;
  const fail = () => {
    if (failed) return;
    failed = true;
    // sin arte por capas: se ve la imagen completa y el juego sigue jugable
    rig.hidden = true;
    frame.classList.add('arte-fallback');
    const img = new Image();
    img.className = 'scene-fallback';
    img.alt = '';
    img.draggable = false;
    img.src = arte.escena;
    frame.append(img);
  };
  const image = (src, cls) => {
    const el = new Image();
    el.alt = ''; el.draggable = false;
    el.className = 'layer ' + cls;
    el.addEventListener('error', fail, { once: true });
    el.src = src;
    return el;
  };

  const bg = image(arte.fondo, 'bg');
  bg.style.cssText = 'left:0;top:0;width:100%;height:100%;z-index:0';
  bg.addEventListener('load', () => {
    try {
      const c = document.createElement('canvas');
      c.width = 24; c.height = 1;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(bg, 0, bg.naturalHeight - 14, bg.naturalWidth, 14, 0, 0, 24, 1);
      const px = g.getImageData(0, 0, 24, 1).data;
      const stops = [];
      for (let i = 0; i < 24; i++) stops.push(`rgb(${px[i * 4]},${px[i * 4 + 1]},${px[i * 4 + 2]}) ${(i / 23 * 100).toFixed(1)}%`);
      fill.style.background = `repeating-linear-gradient(rgba(255,235,200,.05) 0 2px, rgba(0,0,0,0) 2px 11px), linear-gradient(rgba(0,0,0,0) 10%, rgba(0,0,0,.55)), linear-gradient(to right, ${stops.join(',')})`;
    } catch { fill.style.background = '#6b3f1f'; }
  }, { once: true });
  cam.append(bg);
  const glow = document.createElement('canvas');
  glow.width = W / 2; glow.height = H / 2;
  glow.className = 'layer glow';
  cam.append(glow);

  const actors = {};
  const entries = Object.entries(arte.layers);
  // padres primero, así los hijos se anidan dentro del elemento del padre
  const placed = new Set();
  const place = (name) => {
    if (placed.has(name)) return;
    const def = arte.layers[name];
    if (def.parent) place(def.parent);
    placed.add(name);
    // contenedor con la caja y el movimiento; la imagen va dentro, así los hijos (brazos, caras) se anidan en él
    const el = document.createElement('div');
    el.className = 'actor ' + name;
    const img = image(def.src, 'actor-img');
    img.style.cssText = 'left:0;top:0;width:100%;height:100%;z-index:1';
    el.append(img);
    const [x0, y0, x1, y1] = def.box;
    // dentro del padre, la caja se mide contra la del padre; si no, contra la imagen base
    const [ox, oy, ow, oh] = def.parent
      ? [arte.layers[def.parent].box[0], arte.layers[def.parent].box[1],
        arte.layers[def.parent].box[2] - arte.layers[def.parent].box[0], arte.layers[def.parent].box[3] - arte.layers[def.parent].box[1]]
      : [0, 0, W, H];
    Object.assign(el.style, {
      left: pct((x0 - ox) / ow), top: pct((y0 - oy) / oh),
      width: pct((x1 - x0) / ow), height: pct((y1 - y0) / oh),
      transformOrigin: pct(def.pivot[0]) + ' ' + pct(def.pivot[1]),
      zIndex: def.z,
    });
    (def.parent ? actors[def.parent].el : cam).append(el);
    const actor = new Actor(name, Math.random() * 6);
    actor.el = el; actor.img = img; actor.def = def;
    actors[name] = actor;
    for (const face of Object.values(def.faces || {})) new Image().src = face; // precarga
  };
  for (const [name] of entries) place(name);

  const fxCanvas = document.createElement('canvas');
  fxCanvas.width = W; fxCanvas.height = H;
  fxCanvas.className = 'layer fx';
  cam.append(fxCanvas);
  frame.append(rig);
  const fx = new FxLayer(fxCanvas, glow, arte, { reduced });

  function setFace(name, face) {
    const a = actors[name];
    if (!a) return;
    const src = face && a.def.faces?.[face] ? a.def.faces[face] : a.def.src;
    if (a.img.getAttribute('src') !== src) a.img.src = src;
  }
  return { rig, cam, actors, fx, setFace, get failed() { return failed; } };
}
