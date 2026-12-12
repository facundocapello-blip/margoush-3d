// Pone una «versión» (hash del contenido) a cada archivo del juego 3D en 3d/index.html:
// - un importmap que manda cada js/<x>.js a js/<x>.js?v=<hash>
// - main.js y game.css con ?v=<hash>
// Así Safari nunca mezcla un archivo nuevo con otro viejo que tenía guardado (eso congelaba la intro).
// Correr antes de subir:  node tools/stamp_versions.mjs   (la prueba tests/versions.test.mjs avisa si te olvidaste)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIR = path.join(ROOT, '3d');
const hash = (f) => crypto.createHash('sha1').update(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 10);

export function expectedStamps() {
  const js = fs.readdirSync(path.join(DIR, 'js')).filter(f => f.endsWith('.js')).sort();
  const imports = {};
  for (const f of js) imports['./js/' + f] = './js/' + f + '?v=' + hash(path.join(DIR, 'js', f));
  return { imports, main: imports['./js/main.js'], css: './css/game.css?v=' + hash(path.join(DIR, 'css', 'game.css')) };
}

export function stampedHtml(html) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const st = expectedStamps();
  const map = ('<script type="importmap">\n' + JSON.stringify({ imports: st.imports }, null, 2) + '\n  </script>').replace(/\n/g, eol);
  html = html.replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '');
  html = html.replace(/<script type="module" src="[^"]*"><\/script>/, map + eol + '  <script type="module" src="' + st.main.slice(2) + '"></script>');
  html = html.replace(/<link rel="stylesheet" href="css\/game\.css[^"]*">/, '<link rel="stylesheet" href="' + st.css.slice(2) + '">');
  return html;
}

export function stampedOtraMargot(html) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const dir = path.join(DIR, 'js', 'escena');
  const imports = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
    imports['./js/escena/' + f] = './js/escena/' + f + '?v=' + hash(path.join(dir, f));
  }
  const map = ('<script type="importmap">\n' + JSON.stringify({ imports }, null, 2) + '\n  </script>').replace(/\n/g, eol);
  html = html.replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '');
  html = html.replace(/(\s*)(<script type="module")/, (_, sp, tag) => eol + '  ' + map + eol + '  ' + tag);
  return html.replace(/(href|src)="((?:css|js)\/otra-margot(?:-escena)?\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
    (_, attr, file) => `${attr}="${file}?v=${hash(path.join(DIR, file))}"`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const f = path.join(DIR, 'index.html');
  const before = fs.readFileSync(f, 'utf8'), after = stampedHtml(before);
  fs.writeFileSync(f, after);
  console.log(before === after ? 'index.html ya estaba al día' : 'index.html actualizado con las versiones');
  const mini = path.join(DIR, 'otra-margot.html');
  const page = fs.readFileSync(mini, 'utf8');
  const stamped = stampedOtraMargot(page);
  if (stamped !== page) fs.writeFileSync(mini, stamped);
  const mgCssHash = hash(path.join(DIR, 'css', 'minigames.css'));
  const torreJsHash = hash(path.join(DIR, 'js', 'torre-medialunas.js'));
  for (const name of ['otra-margot.html', 'torre-medialunas.html', 'cuadra-caja.html', 'crayones.html', 'shhh.html']) {
    const p = path.join(DIR, name);
    const src = fs.readFileSync(p, 'utf8');
    let out = src.replace(/href="css\/minigames\.css(?:\?v=[a-f0-9]+)?"/g, `href="css/minigames.css?v=${mgCssHash}"`);
    if (name === 'cuadra-caja.html') {
      const logicHash = hash(path.join(DIR, 'js', 'cuadra-caja-logic.js'));
      out = out.replace(/cuadra-caja-logic\.js(?:\?v=[a-f0-9]+)?/, `cuadra-caja-logic.js?v=${logicHash}`);
    }
    if (name === 'torre-medialunas.html') {
      out = out.replace(/src="js\/torre-medialunas\.js(?:\?v=[a-f0-9]+)?"/g, `src="js/torre-medialunas.js?v=${torreJsHash}"`);
    }
    if (out !== src) fs.writeFileSync(p, out);
  }
}
