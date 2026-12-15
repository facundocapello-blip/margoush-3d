// Pulido gráfico opcional (muestra con ?gfx=1, se apaga con ?gfx=0).
// Se engancha a renderer.render, así cubre la calle, las persecuciones, las arenas y los bonus
// sin tocar cada escena. Todo es barato para Safari iPhone:
//  · Tone mapping ACES limpio en lo iluminado; el arte dibujado (sprites) queda con sus colores.
//  · Materiales PBR: lo que era Lambert pasa a Standard (piedra mate, metal dorado/brillante) con
//    un entorno neutro (RoomEnvironment) para que el metal refleje.
//  · Bloom selectivo: solo brillan pickups, chispas y halos (capa 1), a media resolución.
//  · Rim light en el borde de personajes y objetos recortados (1 lectura extra de textura).
//  · Sombra de contacto suave bajo cada pickup; las sombras planas y calcomanías no titilan
//    (polygonOffset) y la cámara gana precisión de profundidad (near ≥ 0.3).
// No hay sombras de mapa (shadowMap) en el juego: no hay rayado que corregir con bias.

const GLOW_LAYER = 1;

export function gfxEnabled() {
  try {
    const v = new URLSearchParams(location.search).get('gfx');
    if (v === '1') return true;
    if (v === '0') return false;
  } catch (_) {}
  return false; // muestra: apagado por defecto hasta el OK
}

function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

function hsl(c) { const o = {}; c.getHSL(o); return o; }

// Clasifica un Lambert: dorado/saturado y claro → metal; el resto → piedra/pintura mate.
function pbrKind(m) {
  if (m.userData.pbr) return m.userData.pbr;
  const { h, s, l } = hsl(m.color);
  // Postes, rejas, barandas: gris neutro sin textura → metal. Pintura y piedra siguen mate.
  if (!m.map && s < 0.18 && l > 0.12 && l < 0.6) return 'metal';
  return 'stone';
}

const PBR = {
  stone: { roughness: 1.0, metalness: 0.0, envMapIntensity: 0.0 },
  metal: { roughness: 0.3, metalness: 0.8, envMapIntensity: 1.2 }
};

function toStandard(m) {
  const k = PBR[pbrKind(m)];
  const n = new THREE.MeshStandardMaterial({
    color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap,
    emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity,
    side: m.side, alphaTest: m.alphaTest, depthWrite: m.depthWrite, depthTest: m.depthTest,
    fog: m.fog, vertexColors: m.vertexColors, blending: m.blending, visible: m.visible,
    polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
    ...k
  });
  n.userData = { ...m.userData, gfx: true, fromLambert: m };
  return n;
}

function addRim(m) {
  const u = { rimOff: { value: new THREE.Vector2(0.01, 0.012) }, rimColor: { value: new THREE.Color(1.0, 0.93, 0.78) }, rimStrength: { value: 0.35 } };
  m.userData.rimU = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform vec2 rimOff;\nuniform vec3 rimColor;\nuniform float rimStrength;\n' + sh.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
#ifdef USE_MAP
  float rimA = texture2D(map, vUv + rimOff).a;
  float rimK = clamp((diffuseColor.a - rimA) * 1.2, 0.0, 1.0);
  diffuseColor.rgb += diffuseColor.rgb * rimColor * rimK * rimStrength; // aclara el propio color del borde, sin halo blanco
#endif`);
  };
  m.customProgramCacheKey = () => 'gfx-rim';
  m.needsUpdate = true;
}

function radialTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  r.addColorStop(0, inner); r.addColorStop(0.45, inner.replace(/[\d.]+\)$/, m => (parseFloat(m) * 0.7).toFixed(2) + ')')); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export async function installGfx(renderer, { perfLevel = () => 0, base = '' } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;

  const seenMat = new WeakSet();
  const lambertSwap = new WeakMap();
  const preparedScene = new WeakMap(); // scene → { frame }
  const contactGeo = new THREE.CircleGeometry(0.5, 20);
  const contactMat = new THREE.MeshBasicMaterial({ map: radialTex('rgba(10,6,20,0.55)', 'rgba(10,6,20,0)'), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const softBlob = radialTex('rgba(0,0,0,0.9)', 'rgba(0,0,0,0)');
  let envTex = null;
  let frameNo = 0;

  function prepMaterial(m, obj) {
    if (seenMat.has(m)) return;
    seenMat.add(m);
    const flatDecal = m.transparent && m.depthWrite === false && !obj.isSprite;
    if (flatDecal && m.blending !== THREE.AdditiveBlending) {
      m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4;
      if (!m.map && obj.geometry && obj.geometry.type === 'CircleGeometry' && m.color.getHex() < 0x202020) { m.map = softBlob; m.color.setHex(0x000000); m.opacity = Math.min(0.55, m.opacity * 1.25); m.needsUpdate = true; }
    }
    if (m.isMeshBasicMaterial || m.isSpriteMaterial) {
      m.toneMapped = false;
      if (m.isMeshBasicMaterial && m.alphaTest >= 0.4 && !m.userData.noRim) addRim(m);
    }
  }

  function glowish(m) {
    return m.blending === THREE.AdditiveBlending || m.userData.pickup || m.userData.glow;
  }

  function prepObject(o) {
    if (o.userData.gfxDone) return;
    const mats = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
    if (o.isMesh && o.material && o.material.isMeshLambertMaterial && !Array.isArray(o.material)) {
      let n = lambertSwap.get(o.material);
      if (!n) { n = toStandard(o.material); lambertSwap.set(o.material, n); }
      o.userData.lambert = o.material;
      o.material = n;
    }
    for (const m of mats) {
      prepMaterial(m, o);
      if (glowish(m)) o.layers.enable(GLOW_LAYER);
      if (m.userData.pickup && o.isSprite && !o.userData.contact) {
        const s = new THREE.Mesh(contactGeo, contactMat);
        s.rotation.x = -Math.PI / 2; s.renderOrder = 1;
        s.userData.gfxDone = true;
        o.userData.contact = s;
      }
    }
    o.userData.gfxDone = true;
  }

  function syncObject(o) {
    // El juego sigue tocando el Lambert original (parpadeos, fundidos): reflejarlo en el Standard.
    const L = o.userData.lambert;
    if (L && o.material && o.material.userData.fromLambert === L) {
      const n = o.material, k = L.color.getHex() + ':' + L.opacity + ':' + L.visible + ':' + (L.emissive ? L.emissive.getHex() : 0);
      if (n.userData.lk !== k) {
        n.userData.lk = k;
        n.color.copy(L.color); n.opacity = L.opacity; n.visible = L.visible;
        if (L.emissive) n.emissive.copy(L.emissive);
      }
      if (n.map !== L.map) { n.map = L.map; n.needsUpdate = true; }
    } else if (L && o.material === L) {
      o.material = lambertSwap.get(L) || o.material;
    }
    const s = o.userData.contact;
    if (s) {
      const p = o.parent;
      const show = o.visible && p && p.isScene && o.position.y < 5 && (o.material.opacity ?? 1) > 0.2;
      if (show) {
        if (s.parent !== p) p.add(s);
        const sc = Math.max(o.scale.x, 0.3) * (1 - Math.min(0.5, o.position.y / 10));
        s.position.set(o.position.x, 0.03, o.position.z);
        s.scale.setScalar(sc);
        s.visible = true;
      } else s.visible = false;
    }
    const ru = o.material && o.material.userData && o.material.userData.rimU;
    if (ru && o.material.map) {
      const r = o.material.map.repeat;
      ru.rimOff.value.set(0.009 * r.x, 0.007 * r.y);
    }
  }

  function prepScene(scene) {
    if (!envTex && THREE.RoomEnvironment) {
      const pm = new THREE.PMREMGenerator(renderer);
      envTex = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
      pm.dispose();
    }
    if (envTex && !scene.environment) scene.environment = envTex;
    const st = preparedScene.get(scene) || { frame: -99 };
    preparedScene.set(scene, st);
    // Recorrer seguido (aparecen objetos nuevos) pero sin pasarse: cada 10 cuadros prepara, siempre sincroniza.
    const full = frameNo - st.frame >= 10;
    if (full) st.frame = frameNo;
    scene.traverse(o => {
      if (full && !o.userData.gfxDone) prepObject(o);
      if (o.userData.gfxDone) syncObject(o);
    });
  }

  function fixCamera(cam) {
    if (cam.isPerspectiveCamera && cam.near < 0.3 && cam.far > 50) { cam.near = 0.3; cam.updateProjectionMatrix(); }
  }

  // ---- Bloom selectivo ----
  let bloom = null;
  try {
    if (!THREE.EffectComposer) await loadScript(base + 'vendor/three-r128-postfx.js');
    const composer = new THREE.EffectComposer(renderer);
    composer.renderToScreen = false;
    const rp = new THREE.RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera(), null, new THREE.Color(0x000000), 1);
    const bp = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 1.1, 0.5, 0.0);
    composer.addPass(rp); composer.addPass(bp);
    const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0.9 });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
    const quadScene = new THREE.Scene(); quadScene.add(quad);
    const size = new THREE.Vector2();
    bloom = { composer, rp, bp, quadCam, quadMat, quadScene, size, w: 0, h: 0 };
  } catch (e) { console.warn('[gfx] sin bloom', e); }

  const render = renderer.render.bind(renderer);
  let inner = false;
  renderer.render = (scene, cam) => {
    if (inner || renderer.getRenderTarget() !== null || !scene || !scene.isScene || !cam) return render(scene, cam);
    frameNo++;
    prepScene(scene);
    fixCamera(cam);
    render(scene, cam);
    if (!bloom || perfLevel() >= 2) return;
    inner = true;
    try {
      const b = bloom;
      renderer.getDrawingBufferSize(b.size);
      const w = Math.max(2, Math.round(b.size.x * 0.5)), h = Math.max(2, Math.round(b.size.y * 0.5));
      if (w !== b.w || h !== b.h) { b.w = w; b.h = h; b.composer.setPixelRatio(1); b.composer.setSize(w, h); }
      const bg = scene.background, fog = scene.fog, mask = cam.layers.mask, ac = renderer.autoClear;
      scene.background = null; scene.fog = null;
      cam.layers.set(GLOW_LAYER);
      b.rp.scene = scene; b.rp.camera = cam;
      b.composer.render();
      cam.layers.mask = mask; scene.background = bg; scene.fog = fog;
      b.quadMat.map = b.composer.readBuffer.texture;
      renderer.autoClear = false;
      render(b.quadScene, b.quadCam);
      renderer.autoClear = ac;
    } finally { inner = false; }
  };
  return { glowLayer: GLOW_LAYER };
}
