// «La fuga de Cepi»: arranque del Nivel 1 en Buenos Aires, se juega hacia el fondo (estilo Crash Bandicoot Warped).
// Cepi se lleva a Margot en su BYD (se la ve llorando en la luneta) tirando pelotazos; el héroe lo persigue en su vehículo
// (Douge en el Hongo móvil, Marine en la Maceta móvil). Corre solo: el joystick dobla y SALTO salta (nada más).
// Al final el BYD se queda sin batería en un cargador y sigue el mini nivel «¡ROMPÉ EL BYD!» (bonus.js).
// Usa el mismo renderer, HUD, carteles, controles y sonidos que el resto del juego.
import { fillText, translateDom } from './i18n.js';
import { bydTextureWithMargot } from './byd_margot.js';
import { placePops } from './pop_layout.js';

export const CHASE = {
  length: 270,        // metros hasta el cargador (~19 s de juego con arranque y frenada; antes 520 m, ~28 s)
  lane: 2.6, xMax: 3.7,
  speed: 19, speedGain: 6,
  steer: 10, jump: 10.8, gravity: 26,
  dash: { t: 0.36, cd: 1.05, speed: 15 },
  throwEvery: [2.4, 3.6], windup: 1.05, ballTime: 1.25, // aviso y vuelo más largos: DEVOLVER queda encendido más tiempo
  pickup: 50, catchBonus: 500, turboBonus: 200,
  brake: 2.6          // frenada final hacia el cargador (antes 1.7): menos tiempo muerto al llegar
};

// Primer obstáculo del BYD después del pelotazo de práctica (antes 132 m) y frecuencia de rampas ⚡ (antes cada 4)
export const BYD_FIRST = 112, RAMP_EVERY = 3, RAMP_TAIL = 85; // RAMP_TAIL: sin rampas en los últimos metros (antes 90)

export const CAMINITO = {
  length: 74, speed: 8.5, jump: 12.2, retry: 48,
  pit: { from: 54, to: 56.6 }
};

// Obstáculos: low = se salta (jumpH = altura mínima de salto para pasar limpio); smash = puntos
export const OBST = {
  table: { tex: 'chase_ob_table', h: 1.9, w: 1.25, low: true, jumpH: 0.8, smash: 150 },
  barricade: { tex: 'chase_ob_barricade', h: 2.5, w: 2.4, low: false, smash: 0, wide: true },
  scooter: { tex: 'chase_ob_scooter', h: 0.9, w: 1.2, low: true, jumpH: 0.55, smash: 120 },
  butter: { tex: 'chase_ob_butter', h: 0.55, w: 1.3, low: true, jumpH: 0.4, smash: 0, slip: true },
  pigeons: { tex: 'chase_ob_pigeons', h: 1.1, w: 1.25, low: true, jumpH: 0.6, smash: 100, birds: true },
  // Tramos nuevos (Caminito, París, campo): los dibujos 'cust_*' se arman en código a partir del arte que ya existe
  bombo: { tex: 'cust_bombo0', h: 1.9, w: 1.0, low: true, jumpH: 0.7, smash: 120, arc: true },
  cajones: { tex: 'prop_cajones', h: 2.2, w: 2.4, low: false, smash: 0, wide: true },
  maceta: { tex: 'prop_maceta', h: 1.5, w: 1.0, low: true, jumpH: 0.7, smash: 100, arc: true },
  cono: { tex: 'cust_cono', h: 1.3, w: 0.9, low: true, jumpH: 0.65, smash: 100, arc: true }
};
OBST.table.arc = true; OBST.scooter.arc = true;

// Cada tramo de persecución: quién escapa con Margot, cómo se ve y qué obstáculos tiene.
// 'byd' es el de siempre (Acto 2). Los otros tres reemplazan a las calles caminadas.
export const THEMES = {
  byd: {},
  caminito: {
    id: 'caminito', foot: true, tip: true, noThrow: true, chaserH: 4.2, chaserFrames: 12, icon: '👶', goal: '🕺', pick: 'coin',
    start: '¡CORRÉ DETRÁS DE CHAKY!', startSub: 'Se lleva a Margot en el cochecito: ¡no lo pierdas hasta el Hangar VIP!',
    wonLabel: '¡LLEGASTE AL HANGAR VIP!'
  },
  paris: {
    id: 'paris', tip: true, chaserH: 4.6, chaserFrames: 12, icon: '🧈', goal: '🥖', pick: 'cro', proj: 'butter', hitTxt: '¡MANTECAZO!',
    start: '¡SEGUÍ A LALE!', startSub: 'Patina para atrás con Margot y te tira manteca: ¡no lo pierdas hasta Le Blé!',
    endBanner: '¡LALE FRENA EN LE BLÉ!', endSub: 'Se resbaló con su propia manteca…', caughtTxt: '¡ALCANZASTE A LALE! +', wonLabel: '¡LLEGASTE A LA CASA CENTRAL DE LE BLÉ!',
    kinds: [['butter', 0.30], ['table', 0.22], ['scooter', 0.20], ['maceta', 0.16], ['pigeons', 0.12]]
  },
  campo: {
    id: 'campo', tip: true, chaserH: 4.3, chaserFrames: 12, icon: '🅿️', goal: '🏚️', pick: 'coin', proj: 'cone', hitTxt: '¡CONAZO!', wideTxt: '¡CERRADO!',
    start: '¡SEGUÍ A PINKY!', startSub: 'Se la lleva en su auto hacia el Galpón: esquivá lo que te tira.',
    endBanner: '¡PINKY SE QUEDÓ SIN NAFTA!', endSub: 'Cobrándose el estacionamiento…', caughtTxt: '¡ALCANZASTE A PINKY! +', wonLabel: 'ÚLTIMA PARADA · EL GALPÓN',
    kinds: [['cono', 0.34], ['cajones', 0.22], ['maceta', 0.22], ['pigeons', 0.12], ['butter', 0.10]]
  }
};

// Las indicaciones comparten un solo lugar y desaparecen después del salto.
export function caminitoGuideAt(distance) {
  if (distance < 18) return 'goal';
  if (distance < 34) return 'steer';
  if (distance < 60) return 'jump';
  return null;
}

// Pista fija (misma para todos): siempre queda un carril libre, acción desde los 48 m y rampas ⚡ Turbo
export function buildTrack(seed = 7, themeId = 'byd') {
  if (themeId === 'caminito') {
    return {
      obstacles: [{ kind: 'bombo', x: -2.6, s: 36 }],
      pickups: [
        { x: 0, y: 1.1, s: 10 }, { x: 0, y: 1.1, s: 16 },
        { x: 2.7, y: 1.1, s: 29 }, { x: 3.1, y: 1.1, s: 32 },
        { x: 3.1, y: 1.1, s: 35 }, { x: 2.7, y: 1.1, s: 38 },
        { x: 0, y: 1.1, s: 51 }, { x: 0, y: 2.6, s: 55.5 },
        { x: 0, y: 1.1, s: 61 }, { x: 0, y: 1.1, s: 64 }
      ],
      ramps: []
    };
  }
  const kinds = THEMES[themeId]?.kinds || null;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const obstacles = [], pickups = [], ramps = [];
  if (themeId === 'byd') obstacles.push({ kind: 'table', x: 0, s: 42 });
  let idx = 0;
  for (let at = themeId === 'byd' ? BYD_FIRST : 48; at < CHASE.length - 55; at += 20 + rnd() * 7) {
    const r = rnd();
    let kind = r < 0.32 ? 'table' : r < 0.56 ? 'scooter' : r < 0.74 ? 'barricade' : r < 0.88 ? 'butter' : 'pigeons';
    if (kinds) { let acc = 0; kind = kinds[kinds.length - 1][0]; for (const [k, w] of kinds) { acc += w; if (r < acc) { kind = k; break; } } }
    const lane = Math.floor(rnd() * 3) - 1;
    let x = lane * CHASE.lane;
    if (OBST[kind].wide) x = (rnd() < 0.5 ? -1 : 1) * CHASE.lane * 0.5; // tapa dos carriles
    obstacles.push({ kind, x, s: at });
    if (OBST[kind].arc) {
      for (let j = -1; j <= 1; j++) pickups.push({ x, y: 1.55 + (1 - Math.abs(j)) * 1.1, s: at + j * 2.2 });
    } else if (OBST[kind].wide) {
      const freeLane = x > 0 ? -1 : 1;
      for (let j = -1; j <= 1; j++) pickups.push({ x: freeLane * CHASE.lane, y: 0.9, s: at + j * 2.4 });
    }
    // Cada 3 tramos aparece una rampa ⚡ Turbo en un carril libre para chocar al BYD y bajarle batería
    if (idx > 0 && idx % RAMP_EVERY === 0 && at < CHASE.length - RAMP_TAIL) {
      const rampLane = OBST[kind].wide ? (x > 0 ? -1 : 1) : ((lane + 2) % 3) - 1;
      ramps.push({ x: rampLane * CHASE.lane, s: at + 10 });
    }
    idx++;
  }
  return { obstacles, pickups, ramps };
}

export function chaseAssets(theme, hero) {
  if (theme === 'caminito') return [`arena_${hero}_back_`, 'arena_aeropuerto_fondo', 'bombo_sheet', 'chase_chaky_run'];
  const obstacleKeys = buildTrack(7, theme).obstacles.map(({ kind }) => OBST[kind].tex).filter(key => key.startsWith('chase_'));
  const vehicle = `chase_${hero}_`;
  const extra = {
    byd: ['chase_ba_fondo', 'chase_cepi_', hero === 'marine' ? 'chase_pk_hoja' : 'chase_pk_hongo'],
    paris: ['chase_lale_run', 'chase_ob_butter'],
    campo: ['chase_pinky_run']
  };
  return [...new Set([vehicle, ...extra[theme], ...obstacleKeys])];
}

export function createChase({ game, input, audio, assets, renderer, banner, updateHud, pause, POWER, onCaught, onDown, wonLabel = '' }) {
  let cur = null;

  function start(themeId = 'byd') {
    if (cur) return;
    const TH = THEMES[themeId] || THEMES.byd, foot = !!TH.foot;
    const byd = themeId === 'byd';
    const T = THREE, hero = game.hero, isM = game.heroId === 'marine', pre = foot ? 'arena_' + (isM ? 'marine' : 'douge') + '_back' : 'chase_' + (isM ? 'marine' : 'douge');
    const hasHeroDriveAnim = !foot && assets.has(pre + '_drive0');
    // Pose del héroe: en vehículo (Hongo/Maceta móvil, 6 cuadros animados) o a pie, de espaldas, corriendo
    const hk = (n, d = 0) => foot
      ? ({ drive: pre + '_run' + (Math.floor(d * 0.75) % 4), idle: pre + '_idle', hit: pre + '_hurt', jump: pre + '_jump', power: pre + '_power' })[n]
      : (n === 'drive' && hasHeroDriveAnim ? pre + '_drive' + (Math.floor(d * 0.65) % 6) : pre + '_' + (n === 'hit' ? 'hit' : n));
    const L = (h) => new T.Color(h).convertSRGBToLinear();
    const own = [], keep = (o) => (own.push(o), o);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 400);
    // Atardecer porteño: cielo celeste que baja a naranja (Francia era lila y rosa)
    scene.background = new T.Color('#5f9fe0'); // sin L(): sale igual que el borde de arriba del fondo (sin corte en el cielo)
    scene.fog = new T.Fog(L('#c9d8ea'), 55, 172);
    scene.add(new T.HemisphereLight(0xf4f6ff, 0x4a4f5c, 1.05));
    const sun = new T.DirectionalLight(0xffd2a0, 0.9); sun.position.set(-4, 10, -6); scene.add(sun);
    const ROAD = 5.2, WALK = 4.4, FX = ROAD + WALK + 0.3, LEN = foot ? CAMINITO.length : CHASE.length;
    const mk = (geo, mat) => { const m = new T.Mesh(keep(geo), keep(mat)); scene.add(m); return m; };
    const canvasTex = (w, h, draw, rx, ry) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
    };
    // Avenida 9 de Julio: asfalto con carriles marcados y el carril amarillo del Metrobus a los lados,
    // veredas de baldosas grises porteñas (texturas por código, se deslizan con el avance)
    let RY = 46, WY = 60;
    let cobble = canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#34363d'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.03 + Math.random() * 0.05})` : `rgba(0,0,0,${0.08 + Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      // carril del Metrobus: franja rojiza del carril exclusivo y línea amarilla continua
      g.fillStyle = 'rgba(176,58,46,.5)'; g.fillRect(0, 0, w * 0.07, h); g.fillRect(w * 0.93, 0, w * 0.07, h);
      g.fillStyle = '#f2c230'; g.fillRect(w * 0.07 - 6, 0, 12, h); g.fillRect(w * 0.93 - 6, 0, 12, h);
      // separación de carriles: líneas blancas cortadas
      g.fillStyle = '#eceae2';
      for (const u of [0.375, 0.625]) { g.fillRect(u * w - 4, h * 0.08, 8, h * 0.42); g.fillRect(u * w - 4, h * 0.58, 8, h * 0.42); }
    }, 1, 46);
    let walkTex = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#a7a8ab'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const x = c * 32, y = r * 32;
        g.fillStyle = `hsl(220,4%,${60 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, 30, 30);
        g.fillStyle = 'rgba(70,72,80,.45)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { g.beginPath(); g.arc(x + 8 + a * 8, y + 8 + b * 8, 1.6, 0, Math.PI * 2); g.fill(); } // vainillas
      }
      g.strokeStyle = '#7d7f85'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); }
    }, 3, 60);
    const road = mk(new T.PlaneGeometry(ROAD * 2, 260), new T.MeshLambertMaterial({ map: cobble })); road.rotation.x = -Math.PI / 2;
    const walks = [-1, 1].map(sd => { const m = mk(new T.PlaneGeometry(WALK, 260), new T.MeshLambertMaterial({ map: walkTex })); m.rotation.x = -Math.PI / 2; m.position.set(sd * (ROAD + WALK / 2), 0.12, 0); return m; });
    const curbs = [-1, 1].map(sd => { const m = mk(new T.BoxGeometry(0.35, 0.24, 260), new T.MeshLambertMaterial({ color: L('#c8c6c0') })); m.position.set(sd * ROAD, 0.1, 0); return m; });
    // Avenida 9 de Julio antes del vuelo a París.
    const fondoKey = assets.has('chase_ba_fondo') ? 'chase_ba_fondo' : null;
    const fondoTex = fondoKey ? assets.texture(fondoKey) : (() => {
      const c = document.createElement('canvas'); c.width = 1200; c.height = 300; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#5f9fe0'); gr.addColorStop(0.55, '#a9cdee'); gr.addColorStop(0.85, '#f6c48a'); gr.addColorStop(1, '#f39a5e');
      g.fillStyle = gr; g.fillRect(0, 0, 1200, 300);
      let r = 3; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
      // torres de la 9 de Julio: más altas hacia los costados, con ventanas prendidas
      for (let x = 0; x < 1200; x += 24 + rnd() * 26) {
        const far = Math.abs(x - 600) / 600, h = 30 + rnd() * 70 + far * 120, bw = 26 + rnd() * 34;
        if (Math.abs(x + bw / 2 - 600) < 70) continue; // la avenida abre el centro
        g.fillStyle = `hsl(${215 + rnd() * 15},${14 + rnd() * 10}%,${30 + rnd() * 14}%)`; g.fillRect(x, 300 - h, bw, h);
        g.fillStyle = 'rgba(255,214,140,.55)';
        for (let wy = 300 - h + 6; wy < 292; wy += 9) for (let wx = x + 4; wx < x + bw - 4; wx += 7) if (rnd() < 0.35) g.fillRect(wx, wy, 3, 4);
      }
      // el Obelisco: blanco, con una cara iluminada por el atardecer y la ventanita de arriba
      g.fillStyle = '#d9d3cc'; g.beginPath(); g.moveTo(582, 300); g.lineTo(591, 70); g.lineTo(600, 52); g.lineTo(609, 70); g.lineTo(618, 300); g.fill();
      g.fillStyle = '#fbf3e6'; g.beginPath(); g.moveTo(600, 300); g.lineTo(600, 52); g.lineTo(609, 70); g.lineTo(618, 300); g.fill();
      g.fillStyle = '#5a5a66'; g.fillRect(597, 76, 6, 5);
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return keep(t);
    })();
    const fondo = fondoKey ? assets.meta(fondoKey) : { w: 1200, h: 300 }, BW = 260, BH = BW * fondo.h / fondo.w;
    let backY = BH / 2 - 3;
    const back = mk(new T.PlaneGeometry(BW, BH), new T.MeshBasicMaterial({ map: fondoTex, fog: false }));
    // Fachadas porteñas a los costados.
    const fachada = assets.texture('calle_buenos_aires');
    const facW = 13.2, facH = 8.8, facs = [];
    for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) {
      const m = mk(new T.PlaneGeometry(facW, facH), new T.MeshLambertMaterial({ map: fachada }));
      m.rotation.y = -sd * Math.PI / 2; m.position.set(sd * FX, facH / 2 - 0.05, -i * facW); facs.push(m);
    }
    // Árboles y faroles
    const trunkG = keep(new T.CylinderGeometry(0.16, 0.24, 2.6, 7)), leafG = keep(new T.IcosahedronGeometry(1.25, 1));
    const poleG = keep(new T.CylinderGeometry(0.09, 0.14, 6.4, 6)), bulbG = keep(new T.BoxGeometry(0.9, 0.14, 0.38)), armG = keep(new T.BoxGeometry(1.6, 0.09, 0.09));
    const trunkM = keep(new T.MeshLambertMaterial({ color: L('#6b4a33') })), leafM = keep(new T.MeshLambertMaterial({ color: L('#4f8f3a') }));
    const leafM2 = keep(new T.MeshLambertMaterial({ color: L('#78b04f') })), poleM = keep(new T.MeshLambertMaterial({ color: L('#4a5551') }));
    const bulbM = keep(new T.MeshBasicMaterial({ color: L('#fff4d6') }));
    // Árbol pintado del kit (el mismo de Buenos Aires), si está
    const treeArt = assets.has('prop_arbol');
    const treeMeta = treeArt ? assets.meta('prop_arbol') : null;
    const treeGeo = treeArt ? keep(new T.PlaneGeometry(5 * treeMeta.w / treeMeta.h, 5).translate(0, 2.5, 0)) : null;
    const treeMat = treeArt ? keep(new T.MeshBasicMaterial({ map: assets.texture('prop_arbol'), alphaTest: 0.3, transparent: true, side: T.DoubleSide })) : null;
    const deco = [];
    for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) {
      const g = new T.Group();
      if (i % 2 === 0 && treeArt) {
        const m = new T.Mesh(treeGeo, treeMat); m.scale.x = i % 4 ? -1 : 1; g.add(m);
      } else if (i % 2 === 0) {
        const tr = new T.Mesh(trunkG, trunkM); tr.position.y = 1.3;
        const l1 = new T.Mesh(leafG, leafM); l1.position.y = 3.1;
        const l2 = new T.Mesh(leafG, leafM2); l2.scale.setScalar(0.75); l2.position.set(0.5, 3.8, 0.2);
        g.add(tr, l1, l2);
      } else {
        // columna de alumbrado de avenida: alta, con brazo hacia la calle
        const p = new T.Mesh(poleG, poleM); p.position.y = 3.2;
        const arm = new T.Mesh(armG, poleM); arm.position.set(-sd * 0.75, 6.3, 0);
        const b = new T.Mesh(bulbG, bulbM); b.position.set(-sd * 1.45, 6.2, 0);
        g.add(p, arm, b);
      }
      g.position.set(sd * (ROAD + 0.9), 0, -i * 9); scene.add(g); deco.push(g);
    }
    // Sprites (planos parados que miran a la cámara) con sombra redonda
    const shadowTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(20,10,40,.55)'); r.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, 1, 1);
    const shG = keep(new T.PlaneGeometry(1, 1)); shG.rotateX(-Math.PI / 2);
    const shM = keep(new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    const unit = keep(new T.PlaneGeometry(1, 1)); unit.translate(0, 0.5, 0);
    const cust = {};
    const metaOf = (k) => cust[k]?.meta || assets.meta(k), texOf = (k) => cust[k]?.tex || assets.texture(k);
    const bydMaps = new Map();
    const setTex = (m, key) => {
      const meta = metaOf(key);
      if (m.userData.margot && key !== 'chase_cepi_dead' && !bydMaps.has(key)) {
        const map = bydTextureWithMargot(assets, key);
        if (map) keep(map);
        bydMaps.set(key, map);
      }
      m.material.map = (m.userData.margot && bydMaps.get(key)) || texOf(key);
      m.userData.key = key;
      m.scale.set(m.userData.h * meta.w / meta.h, m.userData.h, 1);
    };
    function sprite(key, h, shadow = 1) {
      const m = new T.Mesh(unit, keep(new T.MeshBasicMaterial({ alphaTest: 0.45, side: T.DoubleSide })));
      m.userData.h = h; setTex(m, key); scene.add(m);
      if (shadow) { const s = new T.Mesh(shG, shM); s.scale.set(h * 0.8 * shadow, 1, h * 0.45 * shadow); s.renderOrder = 1; scene.add(s); m.userData.sh = s; }
      return m;
    }
    function place(m, x, y, z) {
      m.position.set(x, y, z);
      m.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z) * 0.6;
      const s = m.userData.sh; if (s) { s.position.set(x, 0.14, z); s.visible = m.visible; }
    }
    // ---- Tramos nuevos: se re-viste la misma persecución con el arte que ya existe (sin imágenes nuevas) ----
    const mkCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const imgOf = (k) => assets.texture(k).image;
    const crop = (k, sx, sy, sw, sh) => { const [c, g] = mkCv(sw, sh); g.drawImage(imgOf(k), sx, sy, sw, sh, 0, 0, sw, sh); return c; };
    const reg = (key, c) => { const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.anisotropy = 4; cust[key] = { tex: t, meta: { w: c.width, h: c.height } }; };
    const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.6})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
    const rn = (() => { let r = 11; return () => ((r = (r * 16807) % 2147483647) / 2147483647); })();
    let PK = isM ? 'chase_pk_hoja' : 'chase_pk_hongo';
    if (themeId !== 'byd') {
      const setBackdrop = (key, W, sky) => {
        const i0 = imgOf(key), [i, bx] = mkCv(i0.width, i0.height); bx.drawImage(i0, 0, 0);
        bx.globalCompositeOperation = 'destination-in';
        const fw = i.width * 0.12, fh = i.height * 0.22;
        let gr = bx.createLinearGradient(0, 0, i.width, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(fw / i.width, '#000'); gr.addColorStop(1 - fw / i.width, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); bx.fillStyle = gr; bx.fillRect(0, 0, i.width, i.height);
        gr = bx.createLinearGradient(0, 0, 0, i.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(fh / i.height, '#000'); gr.addColorStop(1, '#000'); bx.fillStyle = gr; bx.fillRect(0, 0, i.width, i.height);
        const t = keep(new T.CanvasTexture(i)); t.encoding = T.sRGBEncoding;
        back.material.map = t; back.material.transparent = true; back.material.depthWrite = false; back.material.needsUpdate = true;
        const H = W * i.height / i.width; back.scale.set(W / BW, H / BH, 1); backY = H / 2 - 1.2;
        const [c, g] = mkCv(16, 512); const lg = g.createLinearGradient(0, 0, 0, 512); sky.forEach((col, k) => lg.addColorStop(k / (sky.length - 1), col)); g.fillStyle = lg; g.fillRect(0, 0, 16, 512);
        const st = keep(new T.CanvasTexture(c)); st.encoding = T.sRGBEncoding; scene.background = st;
      };
      const setFacades = (keys, curb) => {
        const ts = keys.map(k => assets.texture(k));
        facs.forEach((m, i) => { m.material.map = ts[i % ts.length]; m.material.needsUpdate = true; });
        if (curb) for (const c of curbs) c.material.color = L(curb);
      };
      const setRoad = (draw, rx, ry) => { cobble = canvasTex(512, 512, draw, rx, ry); road.material.map = cobble; road.material.needsUpdate = true; RY = ry; };
      const setWalk = (draw, rx, ry) => { walkTex = canvasTex(256, 256, draw, rx, ry); for (const w of walks) { w.material.map = walkTex; w.material.needsUpdate = true; } WY = ry; };
      const stones = (g, w, h, base, hue, sat, light, cols, rows, off) => {
        g.fillStyle = base; g.fillRect(0, 0, w, h);
        for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) { const o = (r % 2) * off; g.fillStyle = `hsl(${hue},${sat + rn() * 8}%,${light + rn() * 14}%)`; g.beginPath(); g.roundRect(c * (w / cols) + o, r * (h / rows) + 2, w / cols - 4, h / rows - 4, 6); g.fill(); }
        grain(g, w, h, 1200, 0.035);
      };
      if (themeId === 'caminito') {
        scene.fog.color = L('#f3c9a0');
        setBackdrop('arena_aeropuerto_fondo', 23, ['#2a2f7a', '#6a4fa8', '#f08a6a', '#ffc58a']);
        setFacades(['calle_buenos_aires'], '#e8c13a');
        setRoad((g, w, h) => stones(g, w, h, '#5b5552', 20, 6, 30, 11, 16, 26), 2, 40);
        // Chaky corriendo con el cochecito: cuadros de la tira que ya existe
        for (let f = 0; f < 12; f++) reg('cust_chaser' + f, imgOf('chase_chaky_run' + f)); // 12 cuadros reales de espaldas (video → cuadros)
        for (let frame = 0; frame < 4; frame++) {
          reg('cust_bombo' + frame, crop('bombo_sheet', frame * 224, 0, 224, 384));
        }
      } else if (themeId === 'paris') {
        scene.fog.color = L('#d9c4e6');
        setBackdrop('le_ble', 90, ['#3b3f8f', '#8a6fc4', '#e7a4c4', '#ffd2a8']);
        setFacades(['le_ble', 'henris', 'roland_garros'], '#d8cfc0');
        setRoad((g, w, h) => stones(g, w, h, '#4c4a55', 250, 6, 34, 16, 18, 16), 2, 40);
        setWalk((g, w, h) => { g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a99f8f'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } grain(g, w, h, 400, 0.05); }, 2, 60);
        // Lale patina de frente (para atrás) empujando el cochecito con Margot
        // 12 cuadros reales de patinaje (video → cuadros), con el cochecito y Margot pegados a cada uno
        const ms = imgOf('margot_sheet');
        for (let f = 0; f < 12; f++) {
          const [c, g] = mkCv(1000, 800), lale = imgOf('chase_lale_run' + f);
          g.drawImage(lale, 70, 32, 394, 768); g.save(); g.translate(1000, 0); g.scale(-1, 1); g.drawImage(ms, 400, 0, 400, 400, 0, 330, 470, 470); g.restore();
          reg('cust_chaser' + f, c);
        }
        reg('cust_cro', crop('objetos_sheet', 0, 512, 256, 256));
      } else if (themeId === 'campo') {
        scene.fog.color = L('#f4d0a6');
        setBackdrop('granja_lapadite', 95, ['#5f9fe0', '#a9cdee', '#f6c48a', '#f39a5e']);
        setFacades(['granja_lapadite'], '#8a6a45');
        setRoad((g, w, h) => { g.fillStyle = '#a9855a'; g.fillRect(0, 0, w, h); grain(g, w, h, 4000, 0.06); g.fillStyle = 'rgba(90,62,35,.35)'; g.fillRect(w * 0.3, 0, w * 0.08, h); g.fillRect(w * 0.62, 0, w * 0.08, h); g.fillStyle = 'rgba(120,160,70,.6)'; g.fillRect(0, 0, w * 0.05, h); g.fillRect(w * 0.95, 0, w * 0.05, h); }, 1, 30);
        setWalk((g, w, h) => { g.fillStyle = '#6f9a3e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `hsl(${85 + rn() * 25},45%,${28 + rn() * 22}%)`; g.fillRect(rn() * w, rn() * h, 2, 5); } }, 2, 60);
        // Pinky agitando la bandera sobre su auto rojo: 12 cuadros reales (video → cuadros)
        for (let f = 0; f < 12; f++) reg('cust_chaser' + f, imgOf('chase_pinky_run' + f));
        const [k, y] = mkCv(200, 240); y.fillStyle = '#ff6a1a'; y.beginPath(); y.moveTo(100, 8); y.lineTo(160, 210); y.lineTo(40, 210); y.fill();
        y.fillStyle = '#fff'; y.beginPath(); y.moveTo(82, 80); y.lineTo(118, 80); y.lineTo(128, 116); y.lineTo(72, 116); y.fill(); y.beginPath(); y.moveTo(64, 146); y.lineTo(136, 146); y.lineTo(146, 178); y.lineTo(54, 178); y.fill();
        y.fillStyle = '#c2410c'; y.fillRect(20, 206, 160, 26); reg('cust_cono', k);
      }
      if (TH.pick === 'coin') {
        const [k, y] = mkCv(128, 128), gr = y.createRadialGradient(54, 50, 6, 64, 64, 60); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.6, '#f2c230'); gr.addColorStop(1, '#b8860b');
        y.fillStyle = gr; y.beginPath(); y.arc(64, 64, 58, 0, 7); y.fill(); y.strokeStyle = '#a0700a'; y.lineWidth = 6; y.beginPath(); y.arc(64, 64, 44, 0, 7); y.stroke();
        y.fillStyle = '#9a6a08'; y.font = 'bold 60px sans-serif'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillText('$', 64, 68); reg('cust_coin', k);
      }
      if (TH.pick) PK = 'cust_' + TH.pick;
    }
    if (foot) {
      road.visible = false;
      const { from, to } = CAMINITO.pit;
      const slabs = [[-12, from], [to, LEN + 13]];
      for (const [start, end] of slabs) {
        const material = road.material.clone();
        const map = keep(cobble.clone());
        map.repeat.y = (end - start) / 7;
        material.map = map;
        const slab = mk(new T.PlaneGeometry(ROAD * 2, end - start), material);
        slab.rotation.x = -Math.PI / 2;
        slab.position.z = -(start + end) / 2;
      }
      const recess = mk(new T.BoxGeometry(ROAD * 2, 0.2, to - from), new T.MeshBasicMaterial({ color: 0x221825 }));
      recess.position.set(0, -3, -(from + to) / 2);
      for (const edge of [from, to]) {
        const wall = mk(new T.BoxGeometry(ROAD * 2, 3, 0.24), new T.MeshLambertMaterial({ color: L('#462d2a') }));
        wall.position.set(0, -1.52, -edge);
        const lip = mk(new T.BoxGeometry(ROAD * 2, 0.06, 0.22), new T.MeshLambertMaterial({ color: L('#efb861') }));
        lip.position.set(0, 0.03, -edge);
      }
    }
    const P = sprite(hk(foot ? 'idle' : 'drive'), 2.6);
    const chaserKey = TH.chaserFrames ? 'cust_chaser0' : 'cust_chaser';
    const C = themeId === 'byd' ? sprite(assets.has('chase_cepi_drive') ? 'chase_cepi_drive' : 'chase_cepi_windup', 4.1, 1.1) : sprite(chaserKey, TH.chaserH, 1.1);
    const CEPI_DRIVE = C.userData.key;
    if (themeId === 'byd') { C.userData.margot = true; setTex(C, CEPI_DRIVE); } // Margot feliz en la luneta
    let chF = 0;
    const mark = mk(new T.RingGeometry(0.55, 0.78, 28), new T.MeshBasicMaterial({ color: L('#ff4d5e'), transparent: true, opacity: 0.85, depthWrite: false }));
    mark.rotation.x = -Math.PI / 2; mark.visible = false; mark.renderOrder = 2;
    // Polvo que levantan las ruedas traseras del BYD (va de atrás: las ruedas no se ven girar, el polvo vende la velocidad)
    const dustTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(236,222,214,.85)'); r.addColorStop(1, 'rgba(236,222,214,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, 1, 1);
    const dustMat = keep(new T.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false }));
    const dust = [];
    for (let i = 0; i < 28; i++) { const sp = new T.Sprite(dustMat.clone()); keep(sp.material); sp.visible = false; scene.add(sp); dust.push({ sp, t: 9, life: 0.6, v: new T.Vector3() }); }
    let dustAt = 0, dustI = 0;
    // Chispas de impacto (choques, golpes devueltos): estallan hacia afuera y se apagan en 0,45 s
    const sparks = [];
    for (let i = 0; i < 40; i++) { const sp = new T.Sprite(dustMat.clone()); keep(sp.material); sp.visible = false; scene.add(sp); sparks.push({ sp, t: 9, life: 0.45, v: new T.Vector3() }); }
    let sparkI = 0;
    function burst(px, py, pz, n, color, power = 1) {
      for (let i = 0; i < n; i++) {
        const s = sparks[sparkI++ % sparks.length], a = Math.random() * Math.PI * 2, sp = (2.5 + Math.random() * 4) * power;
        s.t = 0; s.life = 0.3 + Math.random() * 0.25; s.sp.visible = true; s.sp.material.color.set(color); s.sp.position.set(px, py, pz);
        s.v.set(Math.cos(a) * sp, 1.5 + Math.random() * 3.5 * power, Math.sin(a) * sp * 0.6);
      }
    }
    // «Jugo»: pausa corta al golpear, sacudida de cámara y achatar/estirar al saltar y caer
    let laneTilt = 0, heroDustAt = 0, freezeT = 0, shakeT = 0, shakeA = 0, sq = 0, wasAir = false, swingT = 0, cJolt = 0;
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const juice = (freeze, shake, amp) => { freezeT = Math.max(freezeT, freeze); if (shake > 0 && !calm) { shakeT = Math.max(shakeT, shake); shakeA = Math.max(shakeA, amp); } };
    const butterBall = () => { // pan de manteca del mismo arte del charco, con brillo, girando en el aire
      const im = imgOf('chase_ob_butter');
      const tex = canvasTex(256, 256, (g) => {
        const gl = g.createRadialGradient(128, 128, 20, 128, 128, 126); gl.addColorStop(0, 'rgba(255,236,140,.85)'); gl.addColorStop(1, 'rgba(255,236,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, 256, 256);
        g.drawImage(im, 96, 6, 190, 122, 38, 66, 180, 116);
      }, 1, 1);
      const sp = new T.Sprite(keep(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))); sp.scale.set(1.5, 1.5, 1); scene.add(sp); return sp;
    };
    const ball = TH.proj === 'butter' ? butterBall()
      : TH.proj === 'cone' ? mk(new T.ConeGeometry(0.3, 0.65, 12), new T.MeshLambertMaterial({ color: L('#ff6a1a'), emissive: L('#5a2000') }))
      : mk(new T.SphereGeometry(0.2, 14, 10), new T.MeshLambertMaterial({ color: L('#e6f04a'), emissive: L('#6a6a00') }));
    ball.visible = false;
    const track = buildTrack(7, themeId);
    const obs = track.obstacles.map(o => ({ ...o, ...OBST[o.kind], m: sprite(OBST[o.kind].tex, OBST[o.kind].h, OBST[o.kind].slip ? 0.6 : 0.9), dead: false, vy: 0, y: 0, spin: 0 }));
    const picks = track.pickups.map(p => ({ ...p, m: sprite(PK, 0.85, 0), got: false }));
    // Rampas ⚡ Turbo en el asfalto: te disparan para chocar el BYD y bajarle batería
    const rampTex = canvasTex(128, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, h, 0, 0);
      gr.addColorStop(0, 'rgba(0,220,255,0.2)'); gr.addColorStop(0.5, 'rgba(0,245,255,0.85)'); gr.addColorStop(1, 'rgba(255,225,80,0.95)');
      g.fillStyle = gr; g.fillRect(10, 6, w - 20, h - 12);
      g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const cy of [34, 68, 100]) {
        g.beginPath(); g.moveTo(26, cy + 16); g.lineTo(w / 2, cy - 10); g.lineTo(w - 26, cy + 16); g.stroke();
      }
    }, 1, 1);
    const rampGeo = keep(new T.PlaneGeometry(2.0, 3.4)); rampGeo.rotateX(-Math.PI / 2);
    const rampMat = keep(new T.MeshBasicMaterial({ map: rampTex, transparent: true, opacity: 0.95, depthWrite: false }));
    const ramps = (track.ramps || []).map(r => {
      const m = new T.Mesh(rampGeo, rampMat);
      m.renderOrder = 2; scene.add(m);
      return { ...r, m, used: false };
    });

    // Carteles propios: batería del BYD, aviso de Margot antes del saque, destello rojo y textos que flotan
    const ui = document.createElement('div'); ui.id = 'chase-ui';
    ui.dataset.theme = themeId;
    ui.innerHTML = '<div class="chase-flash"></div><div id="chase-bat" aria-label="Distancia al cargador"><b><i></i><s>' + (TH.icon || '🚗') + '</s></b><em>' + (TH.goal || '🔌') + '</em></div><div id="chase-hint" class="hidden"><i class="margot-ico" aria-hidden="true"></i><span>¡CUIDADO! ¡CAMBIÁ DE CARRIL!</span></div><button id="chase-ret" type="button" class="hidden"><i class="ring"></i><b aria-hidden="true">' + (TH.proj === 'cone' ? '🔶' : TH.proj === 'butter' ? '🧈' : '⚾') + '</b><em>DEVOLVER</em></button><button id="chase-help" type="button" aria-label="Margot ayuda"><i class="face"></i><em>MARGOT</em></button><div id="chase-margot" class="hidden"><i></i><b>¡CHUPETAZO!</b></div>';
    // Controles de la persecución (como los juegos de autos/carreras del celu): deslizar ← → cambia de carril
    // y tocar (o deslizar ↑) salta. En compu: flechas ← → y Espacio. Sin joystick ni botones.
    const pad = document.createElement('div'); pad.id = 'chase-pad';
    const hint = document.createElement('div'); hint.id = 'chase-tip';
    const tactile = matchMedia('(pointer: coarse)').matches;
    hint.innerHTML = tactile
      ? '<span><b>👈 👉</b>Deslizá para cambiar de carril</span><span><b>👆</b>Tocá para saltar mesas y cosas</span>'
      : '<span><b>← →</b>Cambiá de carril</span><span><b>Espacio</b>Saltá mesas y cosas</span>';
    const guide = document.createElement('p');
    guide.id = 'caminito-guide';
    guide.setAttribute('role', 'status');
    const guideText = {
      goal: 'Seguí a Chaky hasta el Hangar VIP',
      steer: tactile ? 'Movete con el joystick' : 'Movete con las flechas',
      jump: tactile ? 'Tocá SALTO en el borde' : 'Presioná Espacio en el borde'
    };
    let guideStep;
    function paintGuide(distance) {
      const step = caminitoGuideAt(distance);
      if (step === guideStep) return;
      guideStep = step;
      guide.hidden = !step;
      if (step) fillText(guide, guideText[step]);
    }
    if (foot) {
      ui.querySelector('#chase-bat').setAttribute('aria-label', 'Camino al Hangar VIP');
      ui.querySelector('#chase-help').hidden = true;
      ui.append(guide);
      translateDom(ui);
      paintGuide(0);
    } else {
      if (TH.tip !== false) ui.append(hint);
      translateDom(ui);
    }
    if (!foot) document.body.append(pad);
    document.body.append(ui);
    document.body.classList.add('chasing');
    if (foot) document.body.classList.add('caminito-platform');
    let help = 0, wantHelp = false, helpOn = false, lane = 0, swipe = null, tapJump = false, lastMx = 0, wantReturn = false, ret = null, retOn = false;
    const laneStep = (d) => { const nl = Math.max(-1, Math.min(1, lane + d)); if (nl !== lane) { lane = nl; sfx('whoosh'); } };
    pad.addEventListener('pointerdown', (e) => { swipe = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, id: e.pointerId }; try { pad.setPointerCapture(e.pointerId); } catch (_) {} });
    pad.addEventListener('pointermove', (e) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) { laneStep(Math.sign(dx)); swipe.x = e.clientX; swipe.y = e.clientY; swipe.moved = true; }
      else if (dy < -34 && Math.abs(dy) > Math.abs(dx)) { tapJump = true; swipe.y = e.clientY; swipe.moved = true; }
    });
    const up = (e) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      if (!swipe.moved && performance.now() - swipe.t < 350) tapJump = true;
      swipe = null;
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', () => { swipe = null; });
    const batI = ui.querySelector('#chase-bat i'), batCar = ui.querySelector('#chase-bat s'), hintE = ui.querySelector('#chase-hint'), flash = ui.querySelector('.chase-flash');
    const shotHint = hintE.querySelector('span');
    const coach = document.createElement('p');
    coach.id = 'byd-coach';
    coach.className = 'hidden';
    if (byd) ui.append(coach);
    const showCoach = (text) => {
      coach.classList.toggle('hidden', !text);
      if (text) fillText(coach, text);
    };
    const retBtn = ui.querySelector('#chase-ret');
    const helpBtn = ui.querySelector('#chase-help'), margotFx = ui.querySelector('#chase-margot'), margotFxI = margotFx.querySelector('i');
    let margotAnimTimer = 0;
    const stopMargotAnim = () => { clearInterval(margotAnimTimer); margotAnimTimer = 0; };
    const playMargotAnim = () => {
      stopMargotAnim();
      let f = 0;
      const paint = () => {
        const k = 'arena_margot_cheer_a' + (f % 12);
        if (assets.exists?.(k)) margotFxI.style.backgroundImage = `url("${assets.url(k)}")`;
        f++;
      };
      paint();
      margotAnimTimer = setInterval(paint, 84);
    };
    helpBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); wantHelp = true; });
    retBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); wantReturn = true; });
    const pops = [];
    const pop = (x, y, z, txt, col = '#ffd36e', size = 22) => { const e = document.createElement('div'); e.className = 'pop'; fillText(e, txt); e.style.color = col; e.style.fontSize = size + 'px'; ui.append(e); pops.push({ e, v: new T.Vector3(x, y, z), t: 0 }); };
    const sfx = (n) => { try { audio.sfx(n); } catch (_) {} };

    // Estado
    let dist = 0, x = 0, y = 0, vy = 0, v = 0, t = 0, phase = foot ? 'run' : 'intro', phaseT = 0, gap = 14, cx = 0;
    let stride = 0, grounded = true, edgeGrace = 0;
    const inPit = () => dist > CAMINITO.pit.from && dist < CAMINITO.pit.to;
    let dashT = 0, dashCd = 0, dashDir = 1, slipT = 0, slipDir = 1, hurtT = 0, inv = 0, holdT = 0, powT = 0, stunT = 0, turboT = 0, ramT = 0;
    let throwT = 3.2, windT = 0, shot = null, lastPick = 0, chain = 0;
    let firstThrow = byd;
    let coachUntil = 0;
    const unlockPracticeHelp = () => {
      help = 1;
      showCoach(tactile ? 'Tocá a Margot para acercarte al BYD.' : 'Presioná L para que Margot te acerque al BYD.');
      coachUntil = t + 5;
    };
    // Cepi maneja mirando adelante; se da vuelta para sacar y vuelve al volante (turnT = «giro» del cambio de pose)
    let cepiPose = 'drive', poseT = 0, turnT = 0, cxPrev = 0, carTilt = 0;
    const cepiTo = (pose) => {
      if (cepiPose === pose) return;
      cepiPose = pose; poseT = 0; turnT = 0.2;
      if (themeId !== 'byd') return; // los otros perseguidos usan un solo dibujo; el «giro» de abajo marca el cambio
      setTex(C, pose === 'drive' ? CEPI_DRIVE : pose === 'windup' ? 'chase_cepi_windup' : pose === 'throw' ? 'chase_cepi_throw' : 'chase_cepi_dead');
    };
    game.state = 'chase';
    if (!foot) banner(TH.start || '¡SEGUÍ AL BYD!', TH.startSub || 'Se está quedando sin batería: no lo pierdas hasta el cargador 🔌', 2.4);

    function hurt(txt) {
      if (inv > 0 || dashT > 0 || powT > 0) return;
      hero.hp = Math.max(0, hero.hp - 1); game.score.takeDamage(); game.combo?.reset?.();
      hurtT = 0.75; inv = 1.8; v *= 0.7; setTex(P, hk('hit')); sfx('hurt'); // frena menos y protege más (antes inv 1.6, v×0.55)
      pop(x, 2.8, -dist, txt, '#ff7c8f', 24);
      flash.style.opacity = '.45'; setTimeout(() => { flash.style.opacity = '0'; }, 120);
      juice(0.07, 0.4, 0.5); burst(x, 1.2 + y, -dist, 14, '#ff9aa6', 1); sq = -0.25;
      if (hero.hp <= 0) { phase = 'down'; phaseT = 0; }
    }
    function charge(a) {
      // En la persecución se carga la barra para la siguiente pelea, sin activar poder acá
      hero.power = Math.min(1, hero.power + a);
    }
    function usePower() {
      hero.power = 0; holdT = 0; powT = 1.3; setTex(P, hk('power')); sfx('power');
      banner(isM ? '¡HIEDRA!' : '¡VERDADES A LOS GRITOS!', isM ? 'La hiedra atrapa todo lo que viene.' : 'La verdad duele: todo vuela por el aire.', 2);
      for (const o of obs) if (!o.dead && o.s > dist - 2 && o.s < dist + 48) {
        o.dead = true; o.vy = isM ? 3 : 9; o.spin = isM ? 0 : 6; game.score.addBonus(80);
      }
      if (shot) { shot = null; ball.visible = false; mark.visible = false; stunT = 1.6; gap = Math.max(6, gap - 4); game.score.addBonus(200); pop(cx, 3.4, -(dist + gap), '¡TOMÁ!', '#ffd36e', 26); }
    }
    function smashAhead() {
      for (const o of obs) {
        if (o.dead || !o.smash) continue;
        const dz = o.s - dist;
        if (dz > -0.5 && dz < 5.2 && Math.abs(o.x - x) < o.w / 2 + 1.1) {
          o.dead = true; o.vy = o.birds ? 7 : 6; o.spin = o.birds ? 0 : 8; game.score.addBonus(o.smash);
          pop(o.x, 2.2, -o.s, '¡PUM!', '#ffd36e', 22); sfx('crate'); charge(0.08); juice(0.04, 0.15, 0.25); burst(o.x, 1.2, -o.s, 10, '#ffd36e', 0.9);
          return;
        }
      }
    }
    // Salida con la cortina: se tapa, se cambia de escena y se destapa (la música vuelve a la de la calle)
    let closing = false;
    function close(won) {
      if (closing) return;
      closing = true;
      if (game.curtain) game.curtain(() => end(won), { label: won ? (TH.wonLabel || wonLabel) : '' }); else end(won);
    }
    function end(won) {
      if (!cur) return;
      const secs = t;
      dispose();
      game.time += secs;
      input.reset();
      if (won) onCaught(themeId); else onDown();
    }

    const proj = new T.Vector3();

    function moveCaminito(dt) {
      const mx = input.moveX, forward = -input.moveZ;
      const norm = Math.max(1, Math.hypot(mx, forward));
      const oldX = x, oldDist = dist;
      v = 0;
      if (phase === 'run' && (grounded || y > 0 || edgeGrace > 0)) {
        const speed = CAMINITO.speed / norm;
        x = T.MathUtils.clamp(x + speed * mx * dt, -3.85, 3.85);
        dist = T.MathUtils.clamp(dist + speed * forward * dt, 0, LEN - 6);
        const moved = Math.hypot(x - oldX, dist - oldDist);
        stride += moved;
        v = dt > 0 ? moved / dt : 0;
        laneTilt = -mx * 0.08;
      }
      if (grounded && inPit()) {
        grounded = false;
        edgeGrace = 0.13;
      }
      if (input.consume('jump') && phase === 'run' && (grounded || edgeGrace > 0)) {
        vy = CAMINITO.jump; y = Math.max(0, y); grounded = false; edgeGrace = 0;
        sfx('jump'); sq = 0.2;
      }
      edgeGrace = Math.max(0, edgeGrace - dt);
      if (!grounded) {
        const aboveSurface = y >= 0;
        vy -= CHASE.gravity * dt;
        y += vy * dt;
        if (y <= 0 && !inPit() && (aboveSurface || edgeGrace > 0)) {
          y = 0; vy = 0; grounded = true; sq = -0.2;
        } else if (y < -2.6) {
          dist = CAMINITO.retry; x = 0; y = 0; vy = 0; v = 0; grounded = true;
          sfx('fall');
        }
      }
    }

    function update(dt) {
      if (input.consume('pause')) { pause(); return; }
      if (freezeT > 0) { freezeT -= dt; draw(0, phase === 'battery' || phase === 'end' ? -LEN : -(dist + gap)); return; }
      t += dt; phaseT += dt;
      if (coachUntil && t >= coachUntil) { showCoach(''); coachUntil = 0; }
      inv = Math.max(0, inv - dt); dashCd = Math.max(0, dashCd - dt); stunT = Math.max(0, stunT - dt);
      slipT = Math.max(0, slipT - dt); turboT = Math.max(0, turboT - dt); ramT = Math.max(0, ramT - dt);
      const mx = input.moveX, prog = dist / LEN, playing = phase === 'run' || phase === 'intro';
      if ((byd ? dist > 46 : t > 4.5) && !hint.classList.contains('out')) hint.classList.add('out');
      if (foot) moveCaminito(dt);
      else if (phase === 'intro') { v = Math.min(v + dt * 13, 9); if (phaseT > 1.0) phase = 'run'; }
      else if (phase === 'run') { const top = CHASE.speed + prog * CHASE.speedGain + (turboT > 0 ? 14 : 0); v += (top - v) * Math.min(1, dt * (hurtT > 0 ? 0.8 : turboT > 0 ? 4.5 : 2.2)); }
      else if (phase === 'battery') v = Math.max(2.5, Math.min(v, (LEN - 6 - dist) * CHASE.brake));
      else if (phase === 'down') v = Math.max(0, v - dt * 20);
      if (playing && !foot) {
        if ((input.consume('jump') || tapJump) && y <= 0) { vy = CHASE.jump; sfx('jump'); sq = 0.2; }
        tapJump = false;
        // En la persecución solo se cambia de carril y se salta (sin piña, esquive ni poder)
        input.consume('dodge'); if (input.consume('power')) wantHelp = true; if (input.consume('attack')) wantReturn = true;
        const km = Math.sign(Math.round(mx)); if (km !== 0 && km !== lastMx) laneStep(km); lastMx = km; // flechas: un carril por toque
        const tx = lane * CHASE.lane;
        x += (tx - x) * Math.min(1, dt * 12);
        laneTilt = (tx - x) * -0.06; // se inclina al cambiar de carril
      }
      hero.holdT = holdT;
      if (!foot && wasAir && y <= 0 && vy <= 0) sq = -0.2;
      wasAir = y > 0.05;
      sq += (0 - sq) * Math.min(1, dt * 11); swingT = Math.max(0, swingT - dt); cJolt = Math.max(0, cJolt - dt);
      if (!foot) {
        vy -= CHASE.gravity * dt; y = Math.max(0, y + vy * dt); if (y <= 0) vy = Math.max(0, vy);
        dist = Math.min(LEN + 6, dist + v * dt);
      }
      if (foot) paintGuide(dist);
      if (hurtT > 0) { hurtT -= dt; if (hurtT <= 0 && phase !== 'down') setTex(P, hk('drive', dist)); }
      if (powT > 0) { powT -= dt; if (powT <= 0) setTex(P, hk('drive', dist)); }
      if (hurtT <= 0 && powT <= 0 && phase !== 'down') {
        let pose = 'drive';
        if (swingT > 0) pose = 'power';
        else if (!grounded || y > 0.15) pose = 'jump';
        else if (foot && (!playing || v < 0.01)) pose = 'idle';
        const key = hk(pose, foot ? stride : dist);
        if (P.userData.key !== key) setTex(P, key);
      }

      // Obstáculos
      for (const o of obs) {
        if (o.dead) { o.y += o.vy * dt; o.vy -= 14 * dt; o.m.rotation.z += o.spin * dt; if (o.y < -4) o.m.visible = false; continue; }
        const dz = o.s - dist;
        if (phase !== 'run' || Math.abs(dz) > 0.95 || Math.abs(o.x - x) > o.w / 2 + 0.52) continue;
        if (o.low && y > (o.jumpH ?? o.h * 0.75)) continue; // lo saltó (incluye mesas de café)
        if (o.slip) {
          if (slipT <= 0 && turboT <= 0) {
            slipT = 0.75;
            slipDir = lane === -1 ? 1 : lane === 1 ? -1 : (Math.random() < 0.5 ? -1 : 1);
            laneStep(slipDir);
            pop(x, 2.6, -dist, '¡RESBALÓN!', '#ffd23a', 24); sfx('fall');
          }
          continue;
        }
        if (o.birds) { o.dead = true; o.vy = 7; v *= 0.82; pop(x, 2.6, -dist, '¡PALOMAS!', '#cfd8ff', 22); sfx('flap'); continue; }
        if (dashT > 0 || powT > 0 || inv > 0 || turboT > 0) {
          if (turboT > 0) { o.dead = true; o.vy = 8; o.spin = 7; game.score.addBonus(80); pop(o.x, 2.4, -o.s, '¡PUM!', '#6ef7ff', 22); sfx('crate'); juice(0.03, 0.12, 0.2); burst(o.x, 1.2, -o.s, 8, '#6ef7ff', 0.9); }
          continue;
        }
        o.dead = true; o.vy = 5; o.spin = 5; hurt(o.wide ? (TH.wideTxt || '¡PIQUETE!') : '¡PAF!');
      }
      // Rampas ⚡ Turbo: aceleran, chocan el BYD y le drenan batería
      for (const r of ramps) {
        if (r.used || phase !== 'run') continue;
        if (Math.abs(r.s - dist) < 1.9 && Math.abs(r.x - x) < 1.35 && y < 1.15) {
          r.used = true; r.m.visible = false;
          turboT = 1.15; ramT = 0.7; inv = Math.max(inv, 1.35); stunT = Math.max(stunT, 1.2);
          gap = 5.4;
          dist = Math.min(LEN - 46, dist + 20);
          game.score.addBonus(CHASE.turboBonus);
          sfx('power'); sfx('crate'); juice(0.05, 0.3, 0.4); burst(x, 0.6, -dist, 16, '#6ef7ff', 1.3);
          pop(x, 3.0, -dist, '⚡ ¡TURBO! +' + CHASE.turboBonus, '#6ef7ff', 26);
          pop(cx, 4.1, -(dist + gap), (themeId === 'byd' ? Math.random() < 0.5 : Math.random() < 0.5) ? (themeId === 'byd' ? '¡EY, EL PARAGOLPES!' : '¡EY, CUIDADO!') : (themeId === 'byd' ? '¡MIS CUOTAS!' : '¡NO TAN RÁPIDO!'), '#ffd36e', 22);
          flash.style.background = '#5ff2ff'; flash.style.opacity = '.35';
          setTimeout(() => { flash.style.opacity = '0'; flash.style.background = ''; }, 140);
        }
      }
      // Coleccionables: hongos (Douge) u hojitas (Marine)
      for (const p of picks) {
        if (p.got || Math.abs(p.s - dist) > 1.15 || Math.abs(p.x - x) > 1.15 || Math.abs(p.y - (y + 1)) > 1.6) continue;
        p.got = true; p.m.visible = false;
        chain = t - lastPick < 0.65 ? chain + 1 : 0; lastPick = t;
        const pts = CHASE.pickup + chain * 10; game.score.addBonus(pts); charge(0.045); help = Math.min(1, help + 0.1);
        if (chain % 3 === 0) sfx('pickup');
      }
      // Cepi en su BYD: se mantiene adelante, zigzaguea y tira pelotazos a donde estabas
      if (phase === 'run') {
        const want = ramT > 0 ? 5.2 : stunT > 0 ? 8.5 : 11.5 + Math.sin(t * 0.75) * 1.4; // el BYD va adelante sin tapar lo que viene
        gap += (want - gap) * dt * (ramT > 0 ? 5 : 1.1);
        cx += ((foot ? 1.75 : Math.sin(t * 0.65) * 2.4) - cx) * dt * 1.3;
        if (!shot && stunT <= 0 && windT <= 0 && !TH.noThrow) {
          throwT -= dt;
          if (firstThrow ? dist >= 54 : throwT <= 0) {
            windT = firstThrow ? 1.15 : CHASE.windup;
            cepiTo('windup');
            fillText(shotHint, firstThrow ? '¡PELOTA A LA VISTA! Esquivá o esperá para devolver.' : '¡CUIDADO! ¡CAMBIÁ DE CARRIL!');
            hintE.classList.remove('hidden'); sfx('tick');
          }
        }
        if (windT > 0) {
          windT -= dt;
          if (windT <= 0) {
            shot = { r: gap, x0: cx, x1: x, t: 0, duration: firstThrow ? 1.65 : CHASE.ballTime, practice: firstThrow };
            firstThrow = false;
            ball.visible = true; cepiTo('throw'); hintE.classList.add('hidden');
            if (shot.practice) showCoach(tactile ? 'Tocá DEVOLVER cuando se encienda.' : 'Presioná J cuando se encienda DEVOLVER.');
            const [a, b] = CHASE.throwEvery; throwT = a + Math.random() * (b - a) - prog * 0.6 + (prog < 0.25 ? 0.9 : 0); sfx('crate');
          }
        }
        if (foot && dist >= LEN - 6) {
          phase = 'end'; phaseT = 0; v = 0;
          game.score.addBonus(CHASE.catchBonus); sfx('clear');
        } else if (!foot && dist >= LEN - 34) {
          phase = 'battery'; phaseT = 0; shot = null; ball.visible = false; mark.visible = false; windT = 0; hintE.classList.add('hidden');
          banner(TH.endBanner || '¡SIN BATERÍA!', TH.endSub || 'El BYD de Cepi se apaga en el cargador…', 2.4);
        }
      }
      let returnProgress = 0;
      let returnInRange = false;
      if (shot) {
        shot.t += dt;
        const k = Math.min(1, shot.t / shot.duration), bx = shot.x0 + (shot.x1 - shot.x0) * k;
        returnProgress = k;
        returnInRange = phase === 'run' && k >= 0.4 && Math.abs(bx - x) < 2;
        ball.position.set(bx, 2.2 - 1.1 * k + Math.sin(Math.PI * k) * 1.4, -(dist + shot.r * (1 - k)));
        ball.rotation.x += dt * 12; if (ball.material && ball.material.rotation !== undefined && TH.proj === 'butter') { ball.material.rotation += dt * 9; if (Math.random() < dt * 40) burst(ball.position.x, ball.position.y, ball.position.z, 1, '#ffe169', 0.35); }
        // Devolver lo que te tiran: desde que viene cerca se puede mandar de vuelta (más justo = más premio)
        const by = 2.2 - 1.1 * k + Math.sin(Math.PI * k) * 1.4, bz = -(dist + shot.r * (1 - k));
        if (wantReturn && k >= 0.4 && phase === 'run') {
          if (returnInRange) {
            const perfect = k >= 0.78;
            ret = { t: 0, dur: 0.42, x: bx, y: by, z: bz, perfect, practice: shot.practice };
            shot = null; mark.visible = false; swingT = 0.32; setTex(P, hk('power')); sfx('whoosh');
            juice(perfect ? 0.07 : 0.04, 0.18, 0.25); burst(bx, by, bz, perfect ? 14 : 8, perfect ? '#ffd36e' : '#ffffff', 0.9); sq = 0.22;
            pop(x, 2.9, -dist, perfect ? '¡PERFECTO!' : '¡TOMÁ!', perfect ? '#ffd36e' : '#7ee0c3', perfect ? 26 : 22);
          } else pop(x, 2.8, -dist, '¡LEJOS!', '#ff9aa6', 18);
        }
      }
      if (shot) {
        const k = Math.min(1, shot.t / shot.duration), bx = shot.x0 + (shot.x1 - shot.x0) * k;
        mark.visible = true; mark.position.set(shot.x1, 0.16, -dist - 1.3); mark.scale.setScalar(1.5 - 0.6 * k); mark.material.opacity = 0.35 + 0.55 * k;
        if (k >= 1) {
          const hit = Math.abs(bx - x) < 1.05 && y < 1.1;
          if (hit && !shot.practice) {
            if (dashT > 0 || turboT > 0) { game.score.addBonus(100); charge(0.15); pop(x, 2.8, -dist, '¡ESQUIVE JUSTO!', '#7ee0c3', 24); }
            else hurt(TH.hitTxt || '¡PELOTAZO!');
          }
          if (shot.practice) {
            if (!hit) pop(x, 2.6, -dist, '¡BIEN ESQUIVADO!', '#7ee0c3');
            unlockPracticeHelp();
          }
          shot = null; ball.visible = false; mark.visible = false;
        }
      }
      if (ret) {
        ret.t += dt; const k = Math.min(1, ret.t / ret.dur), tz = -(dist + gap);
        ball.visible = true; ball.rotation.x -= dt * 18;
        ball.position.set(ret.x + (cx - ret.x) * k, ret.y + (2.2 - ret.y) * k + Math.sin(Math.PI * k) * 0.9, ret.z + (tz - ret.z) * k);
        if (k >= 1) {
          const { perfect: pf, practice } = ret;
          ret = null; ball.visible = false;
          stunT = Math.max(stunT, pf ? 2.6 : 1.8); cJolt = 0.38;
          if (practice) gap = Math.max(6, gap - 3);
          game.score.addBonus(pf ? 300 : 200); charge(pf ? 0.22 : 0.15); help = Math.min(1, help + (pf ? 0.3 : 0.2));
          if (practice) unlockPracticeHelp();
          pop(cx, 4.0, tz, TH.retTxt || '¡DEVUELTO! +' + (pf ? 300 : 200), '#ffd36e', 26); sfx('crate'); sfx('hurt');
          juice(pf ? 0.1 : 0.07, 0.45, 0.55); burst(cx, 2.4, tz, pf ? 26 : 18, TH.proj === 'butter' ? '#ffe169' : TH.proj === 'cone' ? '#ff8a3a' : '#e6f04a', 1.4);
        }
      }
      const showRet = !!shot && returnInRange;
      if (showRet !== retOn) { retOn = showRet; retBtn.classList.toggle('hidden', !showRet); }
      if (showRet) retBtn.style.setProperty('--k', String(returnProgress));
      wantReturn = false;
      // Margot ayudante: la barra se llena juntando premios y devolviendo; al tocar, Margot sale y aturde al perseguido
      if (wantHelp && help >= 1 && phase === 'run') {
        help = 0; stunT = Math.max(stunT, 2.4); gap = Math.max(6, gap - 5); cJolt = 0.38;
        game.score.addBonus(250); sfx('power'); sfx('crate'); juice(0.08, 0.4, 0.5);
        burst(cx, 2.4, -(dist + gap), 22, '#ff9ccf', 1.5);
        margotFx.classList.remove('hidden'); margotFx.style.animation = 'none'; void margotFx.offsetWidth; margotFx.style.animation = '';
        playMargotAnim();
        if (byd) {
          showCoach('¡MARGOT TE ACERCÓ AL BYD!');
          coachUntil = t + 1.25;
        }
        setTimeout(() => { margotFx.classList.add('hidden'); stopMargotAnim(); }, 1300);
      }
      wantHelp = false;
      helpBtn.style.setProperty('--h', String(help));
      const full = help >= 1 && phase === 'run';
      if (full !== helpOn) { helpOn = full; helpBtn.classList.toggle('ready', full); if (full) sfx('pickup'); }
      poseT += dt;
      if (cepiPose === 'throw' && poseT > 0.55) cepiTo('drive');
      if (cepiPose === 'windup' && windT <= 0 && !shot) cepiTo('drive');
      let carZ = -Math.min(foot ? LEN : Infinity, dist + gap);
      if (phase === 'battery' || phase === 'end') {
        carZ = -LEN; cx += (0 - cx) * dt * 2;
        cepiTo('dead');
        const stopAt = LEN - 6;
        if (phase === 'battery' && dist >= stopAt - 0.5) {
          phase = 'end'; phaseT = 0; v = 0; game.score.addBonus(CHASE.catchBonus);
          pop(x, 3, -dist, (TH.caughtTxt || '¡ALCANZASTE A CEPI! +') + CHASE.catchBonus, '#ffd36e', 26); sfx('clear');
        }
        if (dist > stopAt) dist = stopAt;
        if (phase === 'end' && phaseT > 1.2) return close(true);
      }
      if (phase === 'down' && phaseT > 1.3) return close(false);

      // Camino del BYD hasta el cargador 🔌: cuando llega, se queda sin batería y se frena
      const prog100 = Math.min(100, 100 * dist / (LEN - 6));
      batI.style.width = prog100 + '%'; batCar.style.left = prog100 + '%';
      draw(dt, carZ);
      updateHud(dt);
    }

    function draw(dt, carZ = -(dist + gap)) {
      const pz = -dist;
      // Entrada: la cámara llega desde arriba y atrás en el primer segundo (no aparece quieta)
      const ik = Math.max(0, 1 - t / 1.0), ie = ik * ik * (3 - 2 * ik);
      shakeT = Math.max(0, shakeT - dt); if (shakeT <= 0) shakeA = 0;
      const sa = shakeA * Math.min(1, shakeT / 0.25), sx = (Math.random() - 0.5) * sa, sy = (Math.random() - 0.5) * sa;
      cam.position.set(x * 0.45 + sx, 5.0 + y * 0.25 + ie * 5 + sy, pz + 8.2 + ie * 7); cam.lookAt(x * 0.3, 1.5 - ie * 0.8, pz - 20); // alta y lejos: se ve por encima del BYD lo que viene
      if (foot) {
        cam.position.set(x * 0.55, 4.8 + Math.max(0, y) * 0.18, pz + 6.8);
        cam.lookAt(x * 0.4, 1.15, pz - 8.5);
      }
      cam.aspect = innerWidth / innerHeight; cam.fov = (cam.aspect < 0.9 ? 74 : 58) + (turboT > 0 ? 8 : 0) + Math.min(1, v / 25) * 2.5; cam.updateProjectionMatrix();
      road.position.set(0, 0, pz - 100); cobble.offset.y = dist / (260 / RY);
      for (const w of walks) w.position.z = pz - 100; walkTex.offset.y = dist / (260 / WY);
      for (const c of curbs) c.position.z = pz - 100;
      back.position.set(0, foot ? backY + 1.2 : backY, foot ? -LEN - 12 : pz - 176);
      for (const f of facs) if (f.position.z > pz + 10) f.position.z -= 14 * facW;
      for (const g of deco) if (g.position.z > pz + 10) g.position.z -= 16 * 9;
      const vk = Math.min(1, v / 20), driveBob = y <= 0.01 && v > 1 ? (foot ? Math.abs(Math.sin(dist * 1.15)) * 0.17 : Math.abs(Math.sin(dist * 1.4)) * 0.075 + Math.sin(dist * 3.1) * 0.012) * vk : 0;
      place(P, x, y + driveBob, pz);
      P.rotation.z = laneTilt + (y <= 0.01 ? Math.sin(dist * (foot ? 1.15 : 0.7)) * (foot ? 0.05 : 0.035) * vk : 0);
      { const mP = metaOf(P.userData.key); P.scale.set(P.userData.h * mP.w / mP.h * (1 - sq * 0.6), P.userData.h * (1 + sq), 1); }
      if (foot && inPit()) P.userData.sh.visible = false;
      P.userData.sh.scale.set(2 * (1 - Math.min(0.5, y * 0.15)), 1, 1.1);
      // El BYD: rebota con el empedrado, se inclina al doblar y «gira» (se aplasta un toque) cuando Cepi cambia de pose
      turnT = Math.max(0, turnT - dt);
      const lat = dt > 0 ? (cx - cxPrev) / dt : 0; cxPrev = cx;
      carTilt += (Math.max(-0.12, Math.min(0.12, -lat * 0.05)) - carTilt) * Math.min(1, dt * 6);
      const parked = cepiPose === 'dead', k = turnT / 0.2;
      const waiting = foot && v < 0.05;
      const bob = waiting ? Math.sin(t * 3) * 0.035 : parked ? 0 : Math.abs(Math.sin(t * 9)) * 0.07 + Math.sin(t * 23) * 0.015 + (ramT > 0 ? Math.abs(Math.sin(t * 36)) * 0.22 : 0);
      if (TH.chaserFrames && !parked) {
        // En espera alterna tres poses contiguas sin completar una zancada.
        const frame = waiting ? 1 + Math.round(Math.sin(t * 3))
          : Math.floor(foot ? dist * 0.58 : t * 12) % TH.chaserFrames;
        if (frame !== chF) { chF = frame; setTex(C, 'cust_chaser' + frame); }
      } else if (themeId === 'byd' && cepiPose === 'drive' && !parked && assets.has('chase_cepi_drive0')) {
        const frame = Math.floor(t * 7) % 6;
        if (frame !== chF || C.userData.key === CEPI_DRIVE) { chF = frame; setTex(C, 'chase_cepi_drive' + frame); }
      }
      const pitStart = CAMINITO.pit.from - 1;
      const pitEnd = CAMINITO.pit.to + 1;
      const overPit = foot && -carZ > pitStart && -carZ < pitEnd;
      const chaserJump = overPit ? 1.65 * Math.sin(Math.PI * (-carZ - pitStart) / (pitEnd - pitStart)) : 0;
      place(C, cx, chaserJump + bob + Math.sin(Math.PI * k) * 0.25 + Math.sin(Math.PI * Math.min(1, cJolt / 0.38)) * 0.55, carZ);
      if (overPit) C.userData.sh.visible = false;
      const meta = metaOf(C.userData.key), w0 = C.userData.h * meta.w / meta.h;
      C.scale.set(w0 * (1 - 0.22 * Math.sin(Math.PI * k)), C.userData.h * (1 + 0.06 * Math.sin(Math.PI * k)), 1);
      C.rotation.z = parked ? 0 : carTilt + Math.sin(t * 8) * 0.03 + (cJolt > 0 ? Math.sin(t * 55) * 0.16 * (cJolt / 0.38) : 0);
      // polvo de las ruedas (más con más velocidad; nada estacionado)
      dustAt -= dt;
      if (!foot && !parked && dt > 0 && dustAt <= 0) {
        dustAt = 0.06;
        const wHalf = C.userData.h * metaOf(C.userData.key).w / metaOf(C.userData.key).h * 0.36;
        for (const sd of [-1, 1]) {
          const d = dust[dustI++ % dust.length];
          d.t = 0; d.life = 0.5 + Math.random() * 0.25; d.sp.visible = true;
          d.sp.position.set(cx + sd * wHalf + (Math.random() - 0.5) * 0.3, 0.25, carZ + 0.5);
          d.v.set(sd * (0.6 + Math.random() * 0.8), 0.6 + Math.random() * 0.6, v * 0.35 + 2);
        }
      }
      heroDustAt -= dt;
      if (dt > 0 && heroDustAt <= 0 && y <= 0.01 && v > 4 && phase !== 'down') {
        heroDustAt = foot ? 0.11 : 0.07;
        const d = dust[dustI++ % dust.length];
        d.t = 0; d.life = 0.4 + Math.random() * 0.2; d.sp.visible = true;
        d.sp.position.set(x + (Math.random() - 0.5) * 0.8, 0.22, pz + 0.5);
        d.v.set((Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 0.5, v * 0.3 + 2);
      }
      for (const d of dust) {
        if (!d.sp.visible) continue;
        d.t += dt; const k = d.t / d.life;
        if (k >= 1) { d.sp.visible = false; continue; }
        d.sp.position.addScaledVector(d.v, dt);
        const sc = 0.5 + k * 1.4; d.sp.scale.set(sc, sc, 1); d.sp.material.opacity = 0.55 * (1 - k);
      }
      for (const d of sparks) {
        if (!d.sp.visible) continue;
        d.t += dt; const k = d.t / d.life;
        if (k >= 1) { d.sp.visible = false; continue; }
        d.v.y -= 9 * dt; d.sp.position.addScaledVector(d.v, dt);
        const sc = 0.55 * (1 - k * 0.7); d.sp.scale.set(sc, sc, 1); d.sp.material.opacity = 1 - k;
      }
      for (const o of obs) if (o.m.visible) {
        if (o.kind === 'bombo' && o.s - dist < 70) {
          // Espera, levanta el mazo, golpea. El cuarto dibujo es el impacto recibido.
          const beat = Math.floor((t + o.s * 0.013) * 6) % 8;
          const frame = o.dead ? 3 : beat < 3 ? 0 : beat < 6 ? 1 : 2;
          const key = 'cust_bombo' + frame;
          if (o.m.userData.key !== key) setTex(o.m, key);
        }
        place(o.m, o.x, o.y, -o.s);
        if (o.dead && o.m.userData.sh) o.m.userData.sh.visible = false;
      }
      for (const r of ramps) if (!r.used) { r.m.position.set(r.x, 0.06, -r.s); r.m.material.opacity = 0.72 + Math.sin(t * 10 + r.s) * 0.22; }
      for (const p of picks) if (!p.got) { place(p.m, p.x, p.y + Math.sin(t * 4 + p.s) * 0.15, -p.s); p.m.rotation.y = Math.sin(t * 3 + p.s) * 0.6; }
      const popLay = [];
      for (let i = pops.length - 1; i >= 0; i--) {
        const q = pops[i]; q.t += dt; q.v.y += dt * 0.9;
        q.e.style.opacity = String(Math.max(0, 1 - q.t / 1.1));
        if (q.t > 1.1) { q.e.remove(); pops.splice(i, 1); continue; }
        const sp = proj.copy(q.v).project(cam);
        q.e.style.removeProperty('right');
        popLay.unshift({ o: q, el: q.e, x: (sp.x + 1) / 2 * innerWidth, y: (1 - sp.y) / 2 * innerHeight });
      }
      if (popLay.length) placePops(popLay, dt || 1 / 60);
    }

    function dispose() {
      stopMargotAnim();
      ui.remove(); pad.remove(); document.body.classList.remove('chasing', 'caminito-platform');
      for (const o of own) o.dispose?.();
      bydMaps.clear();
      cur = null;
    }

    cur = {
      update,
      render() { renderer.render(scene, cam); },
      redraw() { draw(0, phase === 'battery' || phase === 'end' ? -LEN : -(dist + gap)); },
      dispose,
      get state() { return { theme: themeId, phase, dist, x, y, gap, chaserFrame: chF, cepi: cepiPose, hp: hero.hp, power: hero.power, obstacles: obs.length, pickups: picks.length, length: LEN }; }
    };
    draw(0);
  }

  return {
    start,
    get active() { return !!cur; },
    update(dt) { cur?.update(dt); },
    render() { cur?.render(); },
    dispose() { cur?.dispose(); },
    get state() { return cur?.state || null; }
  };
}
