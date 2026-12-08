// Remate de Margot en las arenas finales (Pinky y Facu): algo gracioso, nunca llorando.
//  · 'papilla'  → Margot festeja y le revolea el plato de papilla de zapallo a la cara del jefe:
//                 queda con la cara embadurnada (ciego) mientras dura el remate.
//  · 'crayons'  → Margot gatea hasta el atril del jefe y garabatea el cuadro con crayones;
//                 el jefe se derrite de amor (corazones). La vista de Facu pinta los garabatos en el lienzo.
//  · 'chupete'  → (BIG CHAKY) le revolea el chupete a la bola de espejos: se traba y el jefe queda congelado.
//  · 'pelota'   → (Cepi) gatea hasta la pelota de pádel, la muerde y la pincha: «pfff».
//  · 'mamadera' → (Lale) revolea la mamadera, queda un charco de leche y el jefe patina.
// Sólo vista (Three.js); la lógica de cada arena decide cuándo y cuánto daño hace.

// Pose dedicada de cada remate (si falta el dibujo, Margot usa su pose contenta y el objeto en canvas)
export const MARGOT_GAGS = {
  papilla: { asset: 'arena_margot_papilla' },
  crayons: { asset: 'arena_margot_crayons' },
  chupete: { asset: 'arena_margot_pacifier' },
  pelota: { asset: 'arena_margot_ball' },
  mamadera: { asset: 'arena_margot_bottle' }
};

// baseY: altura del piso de la arena (tarima de Chaky) · idleVisible=false: Margot solo aparece durante el remate
// (la arena ya dibuja su propia Margot en reposo)
// Margot festejando con animación real (12 cuadros de video): devuelve la clave del cuadro para el reloj t (s) o null
export function cheerKey(assets, t) {
  const k = 'arena_margot_cheer_a' + (Math.floor(t * 12) % 12);
  return assets.has(k) ? k : null;
}

export function createMargotFinish({ T, scene, assets, keep, unit, L, kind = 'papilla', baseY = 0, idleVisible = true }) {
  const root = new T.Group(); root.position.y = baseY; scene.add(root);
  // Margot contenta en reposo: arena_margot_cheer (brazos arriba) o la celda «feliz» de margot_sheet;
  // durante el remate cambia a su pose gag dedicada: arena_margot_papilla o arena_margot_crayons.
  let idleMap = null, idleAsp = 1;
  if (assets.has('arena_margot_cheer')) {
    const m = assets.meta('arena_margot_cheer'); idleMap = assets.texture('arena_margot_cheer'); idleAsp = m.w / m.h;
  } else if (assets.has('margot_sheet')) {
    const m = assets.meta('margot_sheet');
    const tx = keep(assets.texture('margot_sheet').clone());
    tx.needsUpdate = true; tx.repeat.set(0.5, 0.5); tx.offset.set(0.5, 0); // celda 3: feliz con los brazos arriba
    idleMap = tx; idleAsp = (m.w / 2) / (m.h / 2);
  }
  const gagKey = (MARGOT_GAGS[kind] || MARGOT_GAGS.papilla).asset;
  const hasOwnGag = assets.has(gagKey);
  const gagAnimFrames = [];
  for (let i = 0; i < 12; i++) {
    const k = gagKey + '_a' + i;
    if (assets.has(k)) gagAnimFrames.push(k);
  }
  const gagMap = hasOwnGag ? assets.texture(gagKey) : idleMap;
  const gagAsp = hasOwnGag ? (assets.meta(gagKey).w / assets.meta(gagKey).h) : idleAsp;
  const mesh = new T.Mesh(unit, keep(new T.MeshBasicMaterial({ map: idleMap, alphaTest: 0.4, side: T.DoubleSide })));
  mesh.visible = false; root.add(mesh);
  let usingGag = false;
  let aspect = idleAsp;
  const setPose = (gag) => {
    if (usingGag === gag) return;
    usingGag = gag;
    mesh.material.map = gag ? gagMap : idleMap;
    mesh.material.needsUpdate = true;
    aspect = gag ? gagAsp : idleAsp;
  };

  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = keep(new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; return t;
  };
  const spr = (map, sx, sy) => {
    const s = new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthWrite: false })));
    s.scale.set(sx, sy, 1); s.visible = false; root.add(s); return s;
  };

  // Plato de papilla de zapallo (con cuchara) y la plasta en la cara
  const bowl = spr(tex(128, 96, (g) => {
    g.fillStyle = '#ffb347'; g.beginPath(); g.ellipse(64, 40, 46, 20, 0, 0, 6.283); g.fill();
    g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(56, 34, 22, 8, 0, 0, 6.283); g.fill();
    g.fillStyle = '#ff8ec7'; g.beginPath(); g.moveTo(14, 42); g.quadraticCurveTo(64, 98, 114, 42); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.globalAlpha = 0.5; g.fillRect(30, 56, 40, 6); g.globalAlpha = 1;
    g.strokeStyle = '#d9d9e6'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(88, 30); g.lineTo(118, 6); g.stroke();
  }), 1.3, 1.0);
  const splat = spr(tex(160, 160, (g) => {
    g.fillStyle = '#ffa53a';
    g.beginPath(); g.arc(80, 70, 46, 0, 6.283); g.fill();
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; g.beginPath(); g.arc(80 + Math.cos(a) * 52, 70 + Math.sin(a) * 44, 14 + (i % 3) * 5, 0, 6.283); g.fill(); }
    for (const dx of [-30, 4, 34]) { g.fillRect(80 + dx - 6, 100, 12, 34 + (dx & 15)); g.beginPath(); g.arc(80 + dx, 136 + (dx & 15), 8, 0, 6.283); g.fill(); }
    g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(66, 56, 18, 9, -0.5, 0, 6.283); g.fill();
  }), 2.1, 2.1);

  // Crayones volando y corazones
  const heartTex = tex(64, 64, (g) => {
    g.fillStyle = '#ff4f8b'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-6, 30, 12, 2, 32, 20); g.bezierCurveTo(52, 2, 70, 30, 32, 56); g.fill();
  });
  const hearts = Array.from({ length: 7 }, () => spr(heartTex, 0.8, 0.8));
  const CRAY = ['#ff3b3b', '#2f8bff', '#ffd400', '#28c76f', '#a24bff'];
  const crayons = CRAY.map((c) => spr(tex(64, 16, (g) => {
    g.fillStyle = c; g.fillRect(8, 3, 48, 10); g.beginPath(); g.moveTo(56, 3); g.lineTo(64, 8); g.lineTo(56, 13); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(14, 5, 22, 2);
  }), 0.9, 0.22));

  // Chupete rosa (BIG CHAKY) + estrellitas de «trabado»
  const pacifier = spr(tex(96, 96, (g) => {
    g.fillStyle = '#ff7eb8'; g.beginPath(); g.ellipse(48, 52, 34, 22, 0, 0, 6.283); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(48, 20, 15, 0, 6.283); g.stroke();
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(48, 74, 13, 16, 0, 0, 6.283); g.fill();
    g.fillStyle = '#ffffff'; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(36, 44, 10, 5, -0.4, 0, 6.283); g.fill();
  }), 0.9, 0.9);
  const starTex = tex(64, 64, (g) => {
    g.fillStyle = '#fff36b'; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 30, a = i / 10 * 6.283 - 1.571; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    g.closePath(); g.fill();
  });
  const stars = Array.from({ length: 5 }, () => spr(starTex, 0.6, 0.6));
  // Pelota de pádel (Cepi) que se desinfla, y el «pfff» de aire
  const ball = spr(tex(64, 64, (g) => {
    g.fillStyle = '#e6f53b'; g.beginPath(); g.arc(32, 32, 28, 0, 6.283); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(6, 32, 22, -1.1, 1.1); g.stroke(); g.beginPath(); g.arc(58, 32, 22, 2.04, 4.24); g.stroke();
  }), 0.8, 0.8);
  const puffTex = tex(64, 64, (g) => { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(32, 32, 26, 0, 6.283); g.fill(); });
  const puffs = Array.from({ length: 6 }, () => spr(puffTex, 0.5, 0.5));
  // Mamadera (Lale) y charco de leche
  const bottle = spr(tex(64, 128, (g) => {
    g.fillStyle = '#ff9fcf'; g.fillRect(18, 22, 28, 10);
    g.fillStyle = '#ffe2a3'; g.beginPath(); g.moveTo(24, 22); g.quadraticCurveTo(32, -4, 40, 22); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(14, 32, 36, 86);
    g.strokeStyle = '#9ecbff'; g.lineWidth = 3; g.strokeRect(14, 32, 36, 86);
    g.fillStyle = '#9ecbff'; for (let y = 50; y < 112; y += 16) g.fillRect(16, y, 10, 3);
  }), 0.55, 1.1);
  const puddle = spr(tex(256, 96, (g) => {
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(128, 48, 118, 38, 0, 0, 6.283); g.fill();
    for (const [x, y, r] of [[40, 30, 22], [210, 62, 26], [150, 20, 18]]) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    g.fillStyle = '#d8ecff'; g.beginPath(); g.ellipse(110, 40, 40, 10, 0, 0, 6.283); g.fill();
  }), 3.2, 1.2);

  let faceT = 0, landed = false; // faceT: tiempo desde que la papilla le pegó en la cara

  // t: reloj · mT: margotT restante · dur: duración total del remate
  // boss: { x, z, h } · idle: { x, z } dónde espera Margot · easel: { x, y, z } (crayones)
  function draw(dt, t, mT, dur, boss, idle, easel) {
    const active = mT > 0;
    setPose(active);
    const p = active ? 1 - mT / dur : 0; // 0 → 1
    if (active) {
      if (gagAnimFrames.length) {
        // Sincronizar con el progreso del remate (0→1) para contar el gag en orden (morder → pfff → reír)
        const idx = Math.min(gagAnimFrames.length - 1, Math.floor(p * gagAnimFrames.length));
        const gk = gagAnimFrames[idx];
        const tx = assets.texture(gk);
        if (mesh.material.map !== tx) { mesh.material.map = tx; mesh.material.needsUpdate = true; }
        const gm = assets.meta(gk); aspect = gm.w / gm.h;
      } else {
        // Si aún falta la tira propia (_a0..5), animar con cheer_a0..11 antes/después del lanzamiento y mostrar la pose gag en el pico
        const showGagPeak = hasOwnGag && p >= 0.22 && p <= 0.68;
        if (showGagPeak) {
          if (mesh.material.map !== gagMap) { mesh.material.map = gagMap; mesh.material.needsUpdate = true; }
          aspect = gagAsp;
        } else {
          const ck = cheerKey(assets, t * 1.15);
          if (ck) { const tx = assets.texture(ck); if (mesh.material.map !== tx) { mesh.material.map = tx; mesh.material.needsUpdate = true; } const cm = assets.meta(ck); aspect = cm.w / cm.h; }
        }
      }
      mesh.rotation.z = Math.sin(t * 11) * 0.06;
    } else {
      mesh.rotation.z = 0;
    }
    if (!active) {
      mesh.visible = idleVisible;
      const ck = cheerKey(assets, t);
      if (ck) { const tx = assets.texture(ck); if (mesh.material.map !== tx) { mesh.material.map = tx; mesh.material.needsUpdate = true; } const cm = assets.meta(ck); aspect = cm.w / cm.h; }
      const h = 1.85; mesh.scale.set(h * aspect, h, 1);
      mesh.position.set(idle.x, Math.abs(Math.sin(t * 5)) * 0.12, idle.z);
      bowl.visible = false; for (const c of crayons) c.visible = false;
      pacifier.visible = false; ball.visible = false; bottle.visible = false; puddle.visible = false;
      for (const s2 of stars) s2.visible = false; for (const s2 of puffs) s2.visible = false;
      landed = false;
    } else if (kind === 'papilla') {
      // Margot salta al frente, festeja y revolea el plato
      const h = 2.3 + Math.sin(Math.min(1, p * 4) * Math.PI) * 0.3; mesh.scale.set(h * aspect, h, 1);
      mesh.visible = true; mesh.position.set(0, Math.abs(Math.sin(t * 9)) * 0.35, -5.2);
      const fly = Math.min(1, p / 0.32);
      bowl.visible = fly < 1;
      if (bowl.visible) {
        const sx = 0.6, sy = 2.0, sz = -5.2, ex = boss.x - 0.45, ey = boss.h * 0.74, ez = boss.z + 0.6;
        bowl.position.set(sx + (ex - sx) * fly, sy + (ey - sy) * fly + Math.sin(fly * Math.PI) * 3.2, sz + (ez - sz) * fly);
        bowl.material.rotation = fly * 9;
      } else if (!landed) { landed = true; faceT = 0.01; }
    } else if (kind === 'chupete' || kind === 'mamadera') {
      // Margot salta al frente y revolea el chupete (a la bola de espejos) o la mamadera (al piso de Lale)
      const h = 2.2 + Math.sin(Math.min(1, p * 4) * Math.PI) * 0.3; mesh.scale.set(h * aspect, h, 1);
      mesh.visible = true; mesh.position.set(idle.x, Math.abs(Math.sin(t * 9)) * 0.3, idle.z);
      const prop = kind === 'chupete' ? pacifier : bottle;
      const fly = Math.min(1, p / 0.32);
      prop.visible = fly < 1;
      const ex = kind === 'chupete' ? boss.x : boss.x - 1.2;
      const ey = kind === 'chupete' ? boss.h * 0.92 : 0.3;
      const ez = boss.z + 0.6;
      if (prop.visible) {
        const sx = idle.x, sy = 1.8, sz = idle.z;
        prop.position.set(sx + (ex - sx) * fly, sy + (ey - sy) * fly + Math.sin(fly * Math.PI) * 3.0, sz + (ez - sz) * fly);
        prop.material.rotation = fly * 8;
      }
      const after = fly >= 1;
      // Chupete trabado en la bola + estrellitas girando
      pacifier.visible = kind === 'chupete' && (prop.visible || after);
      if (kind === 'chupete' && after) { pacifier.position.set(ex + 0.35, ey, ez + 0.1); pacifier.material.rotation = 0.6; }
      stars.forEach((st, i) => {
        st.visible = kind === 'chupete' && after;
        if (!st.visible) return;
        const a = t * 5 + i * 1.257;
        st.position.set(boss.x + Math.cos(a) * 1.3, boss.h * 0.95 + Math.sin(a) * 0.35, boss.z + 0.7);
      });
      // Charco de leche bajo el jefe
      puddle.visible = kind === 'mamadera' && after;
      if (puddle.visible) { const k = Math.min(1, (p - 0.32) * 5); puddle.scale.set(3.2 * k, 1.2 * k, 1); puddle.position.set(boss.x - 0.3, 0.12, boss.z + 0.9); }
    } else if (kind === 'pelota') {
      // Margot gatea hasta el jefe, muerde la pelota y sale el aire
      mesh.visible = true;
      const h = 1.8; mesh.scale.set(h * aspect, h, 1);
      const k = Math.min(1, p / 0.3), e = k * k * (3 - 2 * k);
      const tx = boss.x - 1.3, tz = boss.z + 1.2;
      mesh.position.set(idle.x + (tx - idle.x) * e, Math.abs(Math.sin(t * 12)) * 0.16, idle.z + (tz - idle.z) * e);
      ball.visible = gagAnimFrames.length === 0;
      const deflate = Math.max(0, Math.min(1, (p - 0.35) / 0.4));
      ball.scale.set(0.8 * (1 + deflate * 0.4), 0.8 * (1 - deflate * 0.75), 1);
      ball.position.set(tx + 0.5, 0.9 - deflate * 0.5, tz + 0.2);
      puffs.forEach((pf, i) => {
        pf.visible = p > 0.35 && p < 0.9;
        if (!pf.visible) return;
        const q = ((t * 1.6 + i / puffs.length) % 1);
        pf.position.set(tx + 0.5 + q * 2.2, 1.0 + q * 1.4 + Math.sin(i) * 0.3, tz + 0.3);
        pf.material.opacity = 1 - q; pf.scale.setScalar(0.3 + q * 0.6);
      });
    } else {
      // Margot gatea hasta el atril y garabatea; tira crayones y corazones
      mesh.visible = true;
      const h = 1.7; mesh.scale.set(h * aspect, h, 1);
      const k = Math.min(1, p / 0.25), e = k * k * (3 - 2 * k);
      mesh.position.set(idle.x + (easel.x + 0.9 - idle.x) * e, Math.abs(Math.sin(t * 12)) * 0.18, idle.z + (easel.z + 0.9 - idle.z) * e);
      crayons.forEach((c, i) => {
        c.visible = p > 0.25 && p < 0.85;
        const a = t * 8 + i * 1.3;
        c.position.set(easel.x + Math.cos(a) * 1.1, easel.y + Math.sin(a * 1.4) * 0.8, easel.z + 0.4);
        c.material.rotation = a;
      });
    }
    // Plasta de papilla pegada en la cara (si Pinky tiene su sprite 3D arena_pinky_stun, la papilla ya está dibujada en él)
    if (faceT > 0) { faceT += dt; if (faceT > 3.2) faceT = 0; }
    splat.visible = kind === 'papilla' && faceT > 0 && !assets.has('arena_pinky_stun');
    if (splat.visible) {
      const pop = Math.min(1, faceT * 6);
      splat.scale.set(1.8 * pop, 1.8 * pop, 1);
      splat.position.set(boss.x - 0.45, boss.h * 0.74 - Math.min(0.4, faceT * 0.1), boss.z + 0.7);
    }
    // Corazones (crayones) — salen de Facu derretido
    hearts.forEach((s, i) => {
      s.visible = kind === 'crayons' && active && p > 0.45;
      if (!s.visible) return;
      const q = ((t * 0.7 + i / hearts.length) % 1);
      s.position.set(boss.x + Math.sin(i * 2.1 + t * 2) * 1.6, boss.h * 0.6 + q * 3.2, boss.z + 0.6);
      s.material.opacity = 1 - q;
      s.scale.setScalar(0.5 + q * 0.7);
    });
  }

  return { draw, mesh, get blind() { return faceT > 0; } };
}
