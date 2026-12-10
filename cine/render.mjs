// node render.mjs [intro post_chaky … final_douge] → 3d/assets/cine/<id>.mp4
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia } from '@remotion/renderer';
import { existsSync, renameSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ruta = p => fileURLToPath(new URL(p, import.meta.url));
import { mkdirSync } from 'node:fs';
mkdirSync(ruta('./out'), { recursive: true });
const serveUrl = await bundle({ entryPoint: ruta('./src/index.ts'), publicDir: ruta('../3d/assets') });
const todas = await getCompositions(serveUrl);
const pedidos = process.argv.slice(2).map(id => id.replaceAll('_', '-'));
const faltan = pedidos.filter(id => !todas.some(c => c.id === id));
if (faltan.length) throw new Error('No existen: ' + faltan.join(', '));

for (const composition of todas.filter(c => !pedidos.length || pedidos.includes(c.id))) {
  const salida = ruta(`../3d/assets/cine/${composition.id.replaceAll('-', '_')}.mp4`);
  await renderMedia({
    serveUrl, composition, outputLocation: salida,
    codec: 'h264', crf: 33, scale: 0.75, x264Preset: 'slower', pixelFormat: 'yuv420p', colorSpace: 'bt709', audioCodec: 'aac', enforceAudioTrack: true
  });
  // Banda de sonido sintetizada (audio/sintetizar.py), si el video tiene la suya
  const id = composition.id.replaceAll('-', '_');
  const wav = ruta(`./out/${id}.wav`);
  const sint = spawnSync('python', [ruta('./audio/sintetizar.py'), id, wav]); // sin -I: numpy vive en el sitio del usuario
  if (sint.status !== 0 && sint.status !== 2) throw new Error('sintetizar.py: ' + sint.stderr);
  if (sint.status === 0 && existsSync(wav)) {
    const tmp = salida + '.tmp.mp4';
    const mux = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', salida, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-shortest', '-movflags', '+faststart', tmp]);
    if (mux.status !== 0) throw new Error('ffmpeg: ' + mux.stderr);
    rmSync(salida); renameSync(tmp, salida);
  }
  console.log(composition.id, (statSync(salida).size / 1e6).toFixed(2) + ' MB');
}
