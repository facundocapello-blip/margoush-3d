import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../3d/assets/', import.meta.url));
const NAMES = ['douge_idle','douge_run','douge_attack','marine_idle','marine_run','marine_attack','chaky_run',
  'margot_sheet','kidnap_sheet','courier','street_bg',
  'face_secuaz_sheet','face_patovica_sheet','face_bombo_sheet','face_mozo_sheet','face_delivery_sheet',
  'cepi_sheet',
  'arena_chaky_dance_idle','arena_chaky_dance_jump','arena_chaky_dance_attack','arena_chaky_dance_dodge','arena_chaky_dance_laugh',
  'arena_douge_back_idle','arena_douge_back_punch','arena_douge_back_hurt','arena_douge_back_dodge',
  'arena_marine_back_idle','arena_marine_back_punch','arena_marine_back_hurt','arena_marine_back_dodge',
  'arena_cepi_idle','arena_cepi_smash','arena_cepi_block','arena_cepi_tired','arena_cepi_stun','arena_cepi_back','arena_cepi_point','arena_cepi_cardboard','arena_cepi_ko','arena_cepi_fondo',
  'arena_lale_idle','arena_lale_throw','arena_lale_skate','arena_lale_floured','arena_lale_hurt','arena_lale_ko','arena_lale_fondo',
  'arena_pinky_wave','arena_pinky_charge','arena_pinky_reveal','arena_pinky_hurt','arena_pinky_ko','arena_pinky_fondo',
  'arena_margot_hero','arena_douge_victory','arena_marine_victory','arena_familia_festejo',
  'arena_aeropuerto_fondo','douge_dance_sheet','marine_dance_sheet',
  'monumento_maradona','monumento_zidane','roland_garros',
  'arena_fondo'];

test('manifest lists every asset and each file exists', () => {
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  for (const n of NAMES) {
    assert.ok(m[n], `missing ${n}`);
    assert.ok(fs.existsSync(path.join(dir, m[n].file)), `missing file for ${n}`);
  }
});

test('assets weigh less than 25.0 MB in total and initial preload stays under 5.5 MB', () => {
  // 25,0 MB (subido el 2026-12-08 para permitir sprites HD 512–768 px y tiras animadas sin recortar calidad;
  // la carga inicial se controla por separado porque las arenas y persecuciones cargan bajo demanda con assets.ensure)
  function bytesIn(folder) {
    return fs.readdirSync(folder, { withFileTypes: true }).reduce((sum, entry) => {
      const file = path.join(folder, entry.name);
      return sum + (entry.isDirectory() ? bytesIn(file) : fs.statSync(file).size);
    }, 0);
  }
  const total = bytesIn(dir);
  assert.ok(total < 25_000_000, `total ${total}`);

  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const deferred = [
    'arena_chaky_', 'arena_cepi_', 'arena_lale_', 'arena_pinky_', 'arena_facu_',
    'arena_douge_back_', 'arena_marine_back_',
    'arena_fondo', 'arena_aeropuerto_fondo', 'arena_margot_',
    'arena_douge_victory', 'arena_marine_victory', 'arena_familia_festejo',
    'douge_dance_sheet', 'marine_dance_sheet', 'otra_margot_',
    'chase_', 'cepi_actions_sheet',
    'lale_actions_sheet', 'pinky_actions_sheet', 'shhh_'
  ];
  const isDeferred = (name) => name !== 'arena_margot_pacifier' && deferred.some((p) => name.startsWith(p));
  let initialBytes = 0;
  for (const [name, meta] of Object.entries(m)) {
    if (!meta?.file?.endsWith('.webp') || isDeferred(name)) continue;
    const fp = path.join(dir, meta.file);
    if (fs.existsSync(fp)) initialBytes += fs.statSync(fp).size;
  }
  assert.ok(initialBytes < 5_500_000, `initial preload too heavy: ${initialBytes}`);
});

test('sheet metadata and max texture width <= 2048 px', () => {
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  assert.equal(m.douge_run.frames, 6);
  assert.equal(m.margot_sheet.cols, 2);
  assert.equal(m.margot_sheet.rows, 2);
  const tooWide = Object.entries(m).filter(([, v]) => v.w > 2048).map(([k, v]) => `${k} (${v.w}x${v.h})`);
  assert.deepEqual(tooWide, [], `sprites > 2048px de ancho: ${tooWide.join(', ')}`);
});

test('isSnapPose covers all frame-by-frame animated strips in manifest (no double-image ghosting)', async () => {
  const { isSnapPose } = await import('../3d/js/poses.js');
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const stripKeys = Object.keys(m).filter((k) => /(_a\d+|run\d+|drive\d+|walk\d+)$/.test(k));
  assert.ok(stripKeys.length > 0, 'expected frame-by-frame strips in manifest');
  const missed = stripKeys.filter((k) => !isSnapPose(k));
  assert.deepEqual(missed, [], `strip frames missing from isSnapPose: ${missed.join(', ')}`);
});

test('all 5 bosses main arena poses are HD (>= 512px tall) and all 5 Margot finishers have 6-frame strips', () => {
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const bossIdles = ['arena_chaky_dance_idle', 'arena_cepi_idle', 'arena_lale_idle', 'arena_pinky_idle', 'arena_facu_idle'];
  for (const k of bossIdles) {
    assert.ok(m[k] && m[k].h >= 512, `boss pose ${k} below HD 512px: ${m[k]?.h}`);
  }
  const gags = ['arena_margot_ball', 'arena_margot_bottle', 'arena_margot_crayons', 'arena_margot_papilla', 'arena_margot_pacifier'];
  for (const g of gags) {
    for (let i = 0; i < 6; i++) {
      assert.ok(m[`${g}_a${i}`], `missing Margot finisher frame ${g}_a${i}`);
    }
  }
});

test('run strips are clean, feet aligned and head sizes recorded', async (t) => {
  const { spawnSync } = await import('node:child_process');
  const script = fileURLToPath(new URL('./check_sprites.py', import.meta.url));
  const candidates = process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python'];
  let r = null;
  for (const cmd of candidates) {
    const res = spawnSync(cmd, ['-I', script, dir], { encoding: 'utf8' });
    if (res.error?.code === 'ENOENT' || res.status === 9009) continue;
    r = res;
    break;
  }
  assert.ok(r, 'Python no encontrado para ejecutar check_sprites.py');
  if (r.status !== 0 && /ModuleNotFoundError: No module named '(numpy|PIL)'/.test(r.stderr || '')) {
    t.skip(`Python local sin dependencia requerida (${(r.stderr || '').trim().split(/\r?\n/).pop()})`);
    return;
  }
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('the Chaky preview ships a compact skinned GLB with all three dance clips', () => {
  const file = fs.readFileSync(path.join(dir, 'chaky-model.glb'));
  assert.equal(file.toString('ascii', 0, 4), 'glTF');
  assert.equal(file.readUInt32LE(4), 2);
  assert.equal(file.readUInt32LE(8), file.length);
  assert.ok(file.length < 750_000, 'keep the opt-in character lightweight');
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
  assert.ok(gltf.skins.some(({ joints }) => joints.length >= 10));
  assert.deepEqual(gltf.animations.map(({ name }) => name).sort(), ['Dance', 'Hit', 'Idle']);
  assert.ok(!gltf.images?.some(({ uri }) => uri), 'embed textures in the model');
});
