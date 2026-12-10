// node render.mjs [intro post_chaky … final_douge] → 3d/assets/cine/<id>.mp4
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia } from '@remotion/renderer';
import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ruta = p => fileURLToPath(new URL(p, import.meta.url));
const serveUrl = await bundle({ entryPoint: ruta('./src/index.ts'), publicDir: ruta('../3d/assets') });
const todas = await getCompositions(serveUrl);
const pedidos = process.argv.slice(2).map(id => id.replaceAll('_', '-'));
const faltan = pedidos.filter(id => !todas.some(c => c.id === id));
if (faltan.length) throw new Error('No existen: ' + faltan.join(', '));

for (const composition of todas.filter(c => !pedidos.length || pedidos.includes(c.id))) {
  const salida = ruta(`../3d/assets/cine/${composition.id.replaceAll('-', '_')}.mp4`);
  await renderMedia({
    serveUrl, composition, outputLocation: salida,
    codec: 'h264', crf: 29, pixelFormat: 'yuv420p', colorSpace: 'bt709', audioCodec: 'aac', enforceAudioTrack: true
  });
  console.log(composition.id, (statSync(salida).size / 1e6).toFixed(2) + ' MB');
}
