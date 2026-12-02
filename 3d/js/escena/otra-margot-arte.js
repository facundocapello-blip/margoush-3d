// Manifiesto del arte de ¡Otra, Margot! en dos composiciones: horizontal (base 1200×800) y vertical (base 720×1280).
// Coordenadas de la imagen base de cada una. Para mover una pieza alcanza con editar este archivo:
//   layer.box     -> [x0, y0, x1, y1] de la capa (si tiene parent, igual en coordenadas de la imagen base)
//   layer.parent  -> capa padre (hereda su movimiento)
//   layer.faces   -> { feliz: 'ruta.webp', uy: 'ruta.webp' } caras alternativas (mismo lienzo que la capa)
//   layer.rest    -> grados de reposo de la capa
const ART = 'assets/otra-margot/escena/';
const OLD = 'assets/otra-margot/';

// Tamaños reales (px) de cada WebP de escena/.
const SZ = {
  margot: [428, 348], cabeza: [334, 290], marine: [385, 893], marineBrazo: [586, 599],
  duque: [473, 895], duqueBrazos: [701, 890], brazoTaza: [804, 689], brazoPlato: [824, 577],
};
// Margot: el cuerpo recortado nace en (8,266) de la imagen original (444×622) y la cabeza en (54,0).
const MARGOT_BODY_AT = [8, 266], MARGOT_HEAD_AT = [54, 0];

const r1 = v => Math.round(v * 10) / 10;
// Caja de una pieza cuyo punto `pin` (fracción de la pieza) cae en la posición `at` de la base.
const placeAt = (size, scale, at, pin) => {
  const w = size[0] * scale, h = size[1] * scale;
  const x = at[0] - pin[0] * w, y = at[1] - pin[1] * h;
  return [r1(x), r1(y), r1(x + w), r1(y + h)];
};

// P = personajes y piezas de una composición. cfg: escala y posiciones.
function compose(cfg) {
  const { margot: M, marine: N, duque: D } = cfg;
  const mx = (ox, oy) => [M.at[0] + ox * M.s, M.at[1] + oy * M.s]; // coordenada original de Margot -> base
  // coordenada del WebP de Marine / Duque (px propios) -> base
  const nx = (px, py) => { const b = placeAt(SZ.marine, N.s, N.at, [0.5, 1]); return [b[0] + px * N.s, b[1] + py * N.s]; };
  const dx = (px, py) => { const b = placeAt(SZ.duque, D.s, D.at, [0.5, 1]); return [b[0] + px * D.s, b[1] + py * D.s]; };
  const bodyBox = [...mx(MARGOT_BODY_AT[0], MARGOT_BODY_AT[1]), ...mx(MARGOT_BODY_AT[0] + SZ.margot[0], MARGOT_BODY_AT[1] + SZ.margot[1])];
  const headBox = [...mx(MARGOT_HEAD_AT[0], MARGOT_HEAD_AT[1]), ...mx(MARGOT_HEAD_AT[0] + SZ.cabeza[0], MARGOT_HEAD_AT[1] + SZ.cabeza[1])].map(r1);
  const layers = {
    marine: { src: ART + 'marine.webp', box: placeAt(SZ.marine, N.s, N.at, [0.5, 1]), pivot: [0.5, 0.95], z: 2 },
    marineBrazo: { src: ART + 'marine-brazo.webp', parent: 'marine', box: placeAt(SZ.marineBrazo, N.s * N.armK, nx(...N.shoulder), N.armPin), pivot: N.armPin, z: 2, rest: N.rest || 0 },
    duque: { src: ART + 'duque.webp', box: placeAt(SZ.duque, D.s, D.at, [0.5, 1]), pivot: [0.5, 0.95], z: 2 },
    duqueBrazos: { src: ART + 'duque-brazos.webp', parent: 'duque', box: placeAt(SZ.duqueBrazos, D.s * D.armK, dx(...D.sleeves), D.armPin), pivot: D.armPin, z: 0 },
    margot: { src: ART + 'margot.webp', box: bodyBox.map(r1), pivot: [0.5, 0.97], z: 5 },
    margotBrazoTaza: { src: ART + 'brazo-taza.webp', parent: 'margot', box: placeAt(SZ.brazoTaza, M.arm, mx(...M.shoulderL), M.pinTaza), pivot: M.pinTaza, z: 0, rest: M.restTaza || 0 },
    margotBrazoPlato: { src: ART + 'brazo-plato.webp', parent: 'margot', box: placeAt(SZ.brazoPlato, M.arm, mx(...M.shoulderR), M.pinPlato), pivot: M.pinPlato, z: 0, rest: M.restPlato || 0 },
    margotCara: {
      src: ART + 'cabeza.webp', parent: 'margot', box: headBox, pivot: [0.5, 0.92], z: 2,
      faces: { feliz: ART + 'cara-feliz.webp', uy: ART + 'cara-uy.webp' },
    },
    mesa: { src: ART + cfg.mesa.src, box: cfg.mesa.box, pivot: [0.5, 0.5], z: 3 },
    plate: { src: OLD + 'plato-control.webp', box: cfg.plate.box, pivot: [0.5, 0.85], z: 6 },
    cup: { src: OLD + 'taza-control.webp', box: cfg.cup.box, pivot: [0.5, 0.95], z: 7 },
  };
  return {
    base: cfg.base,
    vertical: cfg.vertical,
    escena: OLD + 'escena.webp', // imagen completa de reserva si el arte por capas no carga
    fondo: ART + cfg.fondo,
    layers,
    dishes: { cup: cfg.cup.at, plate: cfg.plate.at },
    tray: cfg.tray,
    lamps: cfg.lamps,
  };
}

const around = (c, w, h) => [r1(c[0] - w / 2), r1(c[1] - h / 2), r1(c[0] + w / 2), r1(c[1] + h / 2)];

export const ARTE = compose({
  base: [1200, 800], vertical: false, fondo: 'fondo.webp',
  mesa: { src: 'mesa.webp', box: [0, 623, 1200, 800] },
  margot: {
    s: 0.88, at: [405, 195], arm: 0.4, shoulderL: [105, 345], shoulderR: [345, 345],
    pinTaza: [0.89, 0.21], pinPlato: [0.063, 0.18], restTaza: 0, restPlato: 0,
  },
  marine: { s: 0.66, at: [225, 700], shoulder: [322, 425], armK: 0.62, armPin: [0.14, 0.16], rest: 28 },
  duque: { s: 0.64, at: [975, 700], sleeves: [236, 560], armK: 0.7, armPin: [0.5, 0.96] },
  cup: { at: [300, 715], box: around([300, 715], 173, 134) },
  plate: { at: [900, 715], box: around([900, 715], 221, 96) },
  tray: [975, 280],
  lamps: [[263, 92, 70], [745, 255, 55], [885, 245, 55], [30, 140, 60], [470, 215, 40], [352, 262, 30]],
});

export const ARTE_V = compose({
  base: [720, 1280], vertical: true, fondo: 'fondo-v.webp',
  mesa: { src: 'mesa-v.webp', box: [0, 863, 720, 1280] },
  margot: {
    s: 0.75, at: [226, 430], arm: 0.3, shoulderL: [105, 345], shoulderR: [345, 345],
    pinTaza: [0.89, 0.21], pinPlato: [0.063, 0.18], restTaza: 0, restPlato: 0,
  },
  marine: { s: 0.62, at: [185, 945], shoulder: [322, 425], armK: 0.62, armPin: [0.14, 0.16], rest: 28 },
  duque: { s: 0.6, at: [545, 945], sleeves: [236, 560], armK: 0.7, armPin: [0.5, 0.96] },
  cup: { at: [200, 1115], box: around([200, 1115], 190, 147) },
  plate: { at: [505, 1115], box: around([505, 1115], 230, 100) },
  tray: [545, 580],
  lamps: [[100, 330, 60], [655, 485, 50], [20, 400, 45], [300, 455, 35]],
});
