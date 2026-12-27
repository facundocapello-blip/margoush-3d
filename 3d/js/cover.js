import { tr, onLangChange } from './i18n.js';
import { createFestejo } from './festejo.js';

// Propuestas de portada (para elegir): ?portada=a | b | c en la dirección.
//  a) Póster de película: la familia adelante, la sombra de BIG CHAKY atrás, atardecer porteño.
//  b) Postal Buenos Aires → París: las dos ciudades del juego; el idioma son los sellos de cada ciudad.
//  c) Fileteado arcade: marco porteño, Margot en la «O» y la tabla de récords de los fichines.
//  Propuestas 28/11 (Facu no quería más la A): d) Fichín de los 80 · e) Placa roja de último momento · f) Flyer MARGOUSH 3D.
// 28/11: Facu mandó el póster ilustrado (G) y es la portada por defecto. Antes (20/11) era la A. ?portada=b|c muestra las otras; ?portada=vieja la de antes. Cada propuesta usa los mismos ids que la actual
// (btn-play, lang-pick, btn-ranking, podium-*, btn-continue): main.js no cambia.

const PLANE = '<svg class="plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
const CROWN = '<svg class="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/><rect x="5" y="19.2" width="14" height="2.3" rx="1"/></svg>';
// Rulo de fileteado (una esquina; las otras tres son la misma girada)
const FILETE = `<svg class="filete" viewBox="0 0 120 120" aria-hidden="true">
  <path d="M8 112 V40 C8 18 22 8 44 8 H112" fill="none" stroke="#e8b23a" stroke-width="4"/>
  <path d="M16 112 V44 C16 26 26 16 44 16 H112" fill="none" stroke="#3f8fd8" stroke-width="2.5"/>
  <path d="M30 70 C30 46 46 30 70 30 C86 30 92 44 82 52 C74 58 64 50 70 44" fill="none" stroke="#e8b23a" stroke-width="4" stroke-linecap="round"/>
  <path d="M38 88 C40 70 52 58 66 60" fill="none" stroke="#d8343f" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M88 38 C70 40 58 52 60 66" fill="none" stroke="#d8343f" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="70" cy="44" r="4" fill="#f4efe4"/><circle cx="44" cy="44" r="6" fill="#d8343f"/><circle cx="44" cy="44" r="2.5" fill="#f4efe4"/>
  <path d="M24 30 l6 -12 l6 12 l-6 6z" fill="#3f8fd8"/>
</svg>`;

const LANG = (cls = '') => `<div id="lang-pick" class="lang-pick ${cls}" role="group" aria-label="Idioma">
  <button data-lang="es" aria-label="Español"><i class="flag flag-ar" aria-hidden="true"></i><span>ES</span></button>
  <button data-lang="fr" aria-label="Français"><i class="flag flag-fr" aria-hidden="true"></i><span>FR</span></button>
</div>`;
const CONTINUE = '<button id="btn-continue" class="big-btn alt hidden">▶ CONTINUAR<small id="continue-where"></small></button>';
const PODIUM = (cls) => `<section id="cover-podium" class="${cls}" aria-label="Ranking">
  <h2 id="podium-title">Podio de la semana</h2>
  <ol id="podium-list"></ol>
  <p id="podium-empty" class="podium-empty hidden">Todavía nadie en el podio. ¡El primer lugar es tuyo!</p>
</section>`;

// Atajos para ir directo a cada jefe (demo / pruebas): main.js los conecta por #boss-jump [data-probar]
const BOSS_JUMP = `<div id="boss-jump" class="boss-jump" role="group" aria-label="Ir directo al jefe">
  <span class="boss-jump-t">Jefes</span>
  <div class="boss-jump-row">
    <button data-probar="chaky">🕺 CHAKY</button><button data-probar="cepi">🎾 CEPI</button><button data-probar="lale">🧈 LALE</button><button data-probar="pinky">🅿️ PINKY</button><button data-probar="facu">🎨 FACU</button>
  </div>
</div>`;

const BOSS_JUMP_ROW = `<div id="boss-jump" class="pg-bosses" role="group" aria-label="Ir directo al jefe">
  <button data-probar="chaky">🕺<b>Chaky</b></button><button data-probar="cepi">🎾<b>Cepi</b></button><button data-probar="lale">🧈<b>Lale</b></button><button data-probar="pinky">🅿️<b>Pinky</b></button><button data-probar="facu">🎨<b>Facu</b></button>
</div>`;

const STAR_EMBLEM = `<svg class="pa-star-svg" viewBox="0 0 240 240" aria-hidden="true">
  <defs>
    <radialGradient id="pa-halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff6b8" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#ffd24c" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ff9922" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pa-gold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff3a8"/>
      <stop offset="48%" stop-color="#ffd042"/>
      <stop offset="100%" stop-color="#f29416"/>
    </linearGradient>
  </defs>
  <circle cx="120" cy="122" r="114" fill="url(#pa-halo)"/>
  <path d="M120 14 L149 76 L217 85 L167 132 L179 200 L120 167 L61 200 L73 132 L23 85 L91 76 Z"
    fill="url(#pa-gold)" stroke="#fff8d6" stroke-width="10" stroke-linejoin="round"/>
  <circle cx="46" cy="102" r="3.5" fill="#fffbe6"/><circle cx="194" cy="102" r="3.5" fill="#fffbe6"/>
  <path d="M58 52 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z M184 48 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5z" fill="#fff9d2"/>
</svg>`;
const STAR_FRONT = `<svg class="pa-star-front" viewBox="0 0 240 240" aria-hidden="true">
  <path d="M73 132 L120 156 L167 132 L179 200 L120 167 L61 200 Z" fill="url(#pa-gold)"/>
  <path d="M167 132 L179 200 L120 167 L61 200 L73 132" fill="none" stroke="#fff8d6" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="84" cy="166" r="3.2" fill="#fffbe6"/><circle cx="156" cy="166" r="3.2" fill="#fffbe6"/>
</svg>`;

const CHALLENGES_SHEET = `    <dialog id="ph-sheet" class="ph-sheet" aria-labelledby="ph-sheet-t">
      <div class="ph-sheet-box">
        <header class="ph-sheet-head">
          <h2 id="ph-sheet-t">Desafíos</h2>
          <button type="button" class="ph-x" aria-label="Cerrar" autofocus>✕</button>
        </header>
        <div id="boss-jump" class="ph-bosslist">
          <button class="ph-item c-chaky" data-probar="chaky"><span class="ph-ava ph-face"><img src="assets/desafio_chaky.webp" alt=""></span><span><b>Chaky</b><small>Duelo de baile</small></span></button>
          <button class="ph-item c-cepi" data-probar="cepi"><span class="ph-ava ph-face"><img src="assets/desafio_cepi.webp" alt=""></span><span><b>Cepi</b><small>Pádel</small></span></button>
          <button class="ph-item c-lale" data-probar="lale"><span class="ph-ava ph-face"><img src="assets/desafio_lale.webp" alt=""></span><span><b>Lale</b><small>Manteca</small></span></button>
          <button class="ph-item c-pinky" data-probar="pinky"><span class="ph-ava ph-face"><img src="assets/desafio_pinky.webp" alt=""></span><span><b>Pinky</b><small>Cuadrá la caja</small></span></button>
          <button class="ph-item c-facu" data-probar="facu"><span class="ph-ava ph-face"><img src="assets/desafio_facu.webp" alt=""></span><span><b>Facu</b><small>Jefe final</small></span></button>
        </div>
        <h3>Mientras tanto, Margot…</h3>
        <div class="ph-bosslist">
          <a class="ph-item c-margot" href="otra-margot.html"><span class="ph-ava ph-face"><img src="assets/desafio_margot.webp" loading="lazy" alt=""></span><span><b>¡Otra, Margot!</b><small>Ritmo · Le Concept</small></span></a>
          <a class="ph-item c-torre" href="torre-medialunas.html"><span class="ph-ava ph-face"><img src="assets/desafio_torre.webp" loading="lazy" alt=""></span><span><b>Torre de medialunas</b><small>Equilibrio · Le Blé</small></span></a>
          <a class="ph-item c-crayones" href="crayones.html"><span class="ph-ava ph-face"><img src="assets/desafio_crayones.webp" loading="lazy" alt=""></span><span><b>Crayones en París</b><small>Dibujo · París</small></span></a>
          <a class="ph-item c-caja" href="cuadra-caja.html"><span class="ph-ava ph-face"><img src="assets/desafio_caja.webp" loading="lazy" alt=""></span><span><b>Cuadrá la caja</b><small>Cuentas · Pinky</small></span></a>
          <a class="ph-item c-shhh" href="shhh.html"><span class="ph-ava ph-face"><img src="assets/desafio_shhh.webp" loading="lazy" alt=""></span><span><b>Shhh… Margot duerme</b><small>Equilibrio · HENRIS</small></span></a>
        </div>
      </div>
    </dialog>`;

// I · El póster elige (Facu eligió la C del 12/12): la cara del héroe elegido se ilumina en el póster,
// el selector de abajo tiene su busto animado (cuadros reales de la tira de baile) y ¡JUGAR! dice con quién.
const CHECK = '<svg class="pi-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.3 14.2-4.1-4.1 1.6-1.6 2.5 2.5 5.5-5.5 1.6 1.6z"/></svg>';
const ICON_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.3 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.1l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const ICON_PODIUM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h6v15H9zM2 11h6v10H2zm14 3h6v7h-6zM12 1.5l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/></svg>';

const TEMPLATES = {
  i: `
    <div class="ph-bg" aria-hidden="true"></div>
    <button id="btn-mute-menu" class="icon-btn pg-mute pi-mute" aria-label="Silenciar">♪</button>
    ${LANG('ph-lang pi-lang')}
    <div class="pi-layout">
      <nav class="pi-menu" aria-label="Más">
        <button type="button" class="pi-mini" data-sheet="challenges">${ICON_STAR}<b>Desafíos</b></button>
        <button id="btn-ranking" type="button" class="pi-mini">${ICON_PODIUM}<b>Ranking</b></button>
      </nav>
      <div class="pi-seg" role="group" aria-label="Elegí tu héroe">
        <button type="button" class="ph-hero" data-hero="douge" aria-pressed="true"><canvas class="pi-bust" data-hero="douge" aria-hidden="true"></canvas>${CHECK}<b>Douge</b></button>
        <button type="button" class="ph-hero" data-hero="marine" aria-pressed="false"><canvas class="pi-bust" data-hero="marine" aria-hidden="true"></canvas>${CHECK}<b>Marine</b></button>
      </div>
      <div class="pi-poster"><div class="pi-art">
        <img class="pi-img" src="assets/portada_poster.webp?v=20261211a" alt="MARGOUSH · El rescate de Margot">
        <i class="pi-scrim" aria-hidden="true"></i>
        <button type="button" class="ph-hero pi-face" data-hero="douge" tabindex="-1" aria-hidden="true"></button>
        <button type="button" class="ph-hero pi-face" data-hero="marine" tabindex="-1" aria-hidden="true"></button>
        <span class="pi-tag" data-for="douge" aria-hidden="true">${CHECK}DOUGE</span>
        <span class="pi-tag" data-for="marine" aria-hidden="true">${CHECK}MARINE</span>
      </div></div>
      <div class="pi-side">
        ${PODIUM('pa-record pg-record ph-record pi-record hidden')}
        <div class="pi-actions">
          ${CONTINUE}
          <button id="btn-play" class="pg-play pi-play"><span class="pi-play-t">¡JUGAR!</span><span id="play-with" class="pi-with"><canvas class="pi-bust" data-follow aria-hidden="true"></canvas><span class="pi-with-t">con Douge</span></span></button>
        </div>
      </div>
    </div>
    ${CHALLENGES_SHEET}`,
  // H · La campaña arriba, las partidas cortas en un solo menú.
  h: `
    <div class="ph-bg" aria-hidden="true"></div>
    <button id="btn-mute-menu" class="icon-btn pg-mute" aria-label="Silenciar">♪</button>
    <div class="ph-layout">
      <div class="ph-poster"><img class="ph-art" src="assets/portada_poster.webp?v=20261211a" alt="MARGOUSH · El rescate de Margot">${LANG('ph-lang')}</div>
      <div class="ph-dock">
        ${CONTINUE}
        <div class="ph-heroes" role="group" aria-label="Elegí tu héroe">
          <button type="button" class="ph-hero on" data-hero="douge" aria-pressed="true"><span class="ph-ava" data-who="douge"><img src="assets/douge_idle.webp" alt=""></span><b>Douge</b></button>
          <button type="button" class="ph-hero" data-hero="marine" aria-pressed="false"><span class="ph-ava" data-who="marine"><img src="assets/marine_idle.webp" alt=""></span><b>Marine</b></button>
        </div>
        <button id="btn-play" class="pg-play">¡JUGAR!</button>
        <div class="ph-tabs">
          <button type="button" class="ph-tab" data-sheet="challenges"><b>Desafíos</b></button>
          <button id="btn-ranking" type="button" class="ph-tab"><b>Ranking</b></button>
        </div>
        ${PODIUM('pa-record pg-record ph-record hidden')}
      </div>
    </div>
    ${CHALLENGES_SHEET}`,
  // G · Póster ilustrado (Facu, 28/11): la imagen manda; el ¡JUGAR! y el ES|FR dibujados tienen botones reales encima.
  g: `
    <div class="pg-blur" aria-hidden="true"></div>
    <button id="btn-mute-menu" class="icon-btn pg-mute" aria-label="Silenciar">♪</button>
    <div class="pg-layout">
      <div class="pg-poster">
        <img class="pg-art" src="assets/portada_poster.webp?v=20261211a" alt="MARGOUSH · El rescate de Margot: Douge, Marine y Margot listos para pelear; atrás, BIG CHAKY con cabeza de bola de boliche">
        ${LANG('pg-lang')}
      </div>
      <div class="pg-side">
        ${CONTINUE}
        <button id="btn-play" class="pg-play">¡JUGAR!</button>
        ${PODIUM('pa-record pg-record')}
        <button id="btn-ranking" class="pa-link pg-link">Ver ranking completo</button>
        <div class="pg-block" role="group" aria-label="Minijuegos">
          <span class="pg-h">Minijuegos</span>
          <div class="pg-tiles">
            <a class="pg-tile" href="otra-margot.html"><i aria-hidden="true">🎵</i><b>¡Otra, Margot!</b></a>
            <a class="pg-tile" href="torre-medialunas.html"><i aria-hidden="true">🥐</i><b>Torre de medialunas</b></a>
            <a class="pg-tile" href="crayones.html"><i aria-hidden="true">🖍️</i><b>Crayones en París</b></a>
            <a class="pg-tile" href="cuadra-caja.html"><i aria-hidden="true">💵</i><b>Cuadrá la caja</b></a>
            <a class="pg-tile" href="shhh.html"><i aria-hidden="true">😴</i><b>Shhh… Margot duerme</b></a>
          </div>
        </div>
        <div class="pg-block">
          <span class="pg-h">Jefes</span>
          ${BOSS_JUMP_ROW}
        </div>
      </div>
    </div>`,
  a: `
    <div class="pa-bg" aria-hidden="true"></div>
    <div class="pa-plane-trail" aria-hidden="true">${PLANE}</div>
    <div class="pa-family" aria-hidden="true">
      <div class="pa-star-hero">${STAR_EMBLEM}<i class="pa-margot"></i>${STAR_FRONT}</div>
      <i class="pa-douge"></i>
      <i class="pa-marine"></i>
    </div>
    <div class="pa-top">${LANG('pa-lang')}</div>
    <button id="btn-mute-menu" class="icon-btn pa-mute" aria-label="Silenciar">♪</button>
    <div class="pa-title"><h1 class="pa-logo">MARGOUSH</h1><p class="pa-tag">¡El rescate de Margot!</p></div>
    <div class="pa-actions">
      ${PODIUM('pa-record')}
      ${CONTINUE}
      <button id="btn-play" class="pa-play">¡JUGAR!</button>
      <button id="btn-ranking" class="pa-link">Ver ranking completo</button>
      ${BOSS_JUMP}
    </div>`,
  b: `
    <div class="pb-ba" aria-hidden="true"></div>
    <div class="pb-fr" aria-hidden="true"></div>
    <svg class="pb-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 30 C 40 40, 60 58, 92 70" /></svg>
    <div class="pb-plane" aria-hidden="true">${PLANE}</div>
    <div class="pb-card">
      <h1 class="pb-logo">Margoush</h1>
      <p class="pb-route-txt">Buenos Aires <span>✦</span> París</p>
    </div>
    <div id="lang-pick" class="pb-stamps" role="group" aria-label="Idioma">
      <button data-lang="es" class="pb-stamp pb-stamp-es" aria-label="Español"><i class="flag flag-ar" aria-hidden="true"></i><b>ESPAÑOL</b><small>BUENOS AIRES</small></button>
      <button data-lang="fr" class="pb-stamp pb-stamp-fr" aria-label="Français"><i class="flag flag-fr" aria-hidden="true"></i><b>FRANÇAIS</b><small>PARIS</small></button>
    </div>
    <div class="pb-bottom">
      ${PODIUM('pb-board')}
      ${CONTINUE}
      <button id="btn-play" class="pb-ticket"><span class="pb-ticket-main">¡JUGAR!</span><span class="pb-ticket-stub">BUE ${PLANE} PAR</span></button>
      <button id="btn-ranking" class="pb-link">Ver ranking completo</button>
    </div>`,
  c: `
    <div class="pc-frame" aria-hidden="true">${FILETE}${FILETE}${FILETE}${FILETE}</div>
    <div class="pc-top">${LANG('pc-lang')}</div>
    <h1 class="pc-logo" aria-label="MARGOUSH">MARG<i class="pc-o" aria-hidden="true"></i>USH</h1>
    <p class="pc-tag">Un rescate de película, de Buenos Aires a París</p>
    ${PODIUM('pc-scores')}
    <div class="pc-actions">
      ${CONTINUE}
      <button id="btn-play" class="pc-play">¡JUGAR!</button>
      <button id="btn-ranking" class="pc-link">Ver ranking completo</button>
    </div>
    <i class="pc-douge" aria-hidden="true"></i><i class="pc-marine" aria-hidden="true"></i>`,
  d: `
    <div class="pd-crt" aria-hidden="true"></div>
    <div class="pd-top"><button id="btn-mute-menu" class="icon-btn pd-mute" aria-label="Silenciar">♪</button>${LANG('pd-lang')}</div>
    <div class="pd-head">
      <h1 class="pd-logo">MARGOUSH</h1>
      <p class="pd-tag">EL RESCATE DE MARGOT</p>
    </div>
    ${PODIUM('pd-score')}
    <div id="boss-jump" class="pd-roster" role="group" aria-label="Ir directo al jefe">
      <p class="pd-roster-t">ELEGÍ TU RIVAL</p>
      <div class="pd-grid">
        <button data-probar="chaky"><img src="assets/arena_chaky_dance_idle.webp" alt=""><b>CHAKY</b></button>
        <button data-probar="cepi"><img src="assets/arena_cepi_idle.webp" alt=""><b>CEPI</b></button>
        <button data-probar="lale"><img src="assets/arena_lale_idle.webp" alt=""><b>LALE</b></button>
        <button data-probar="pinky"><img src="assets/arena_pinky_idle.webp" alt=""><b>PINKY</b></button>
        <button data-probar="facu" class="pd-locked"><img src="assets/arena_facu_idle.webp" alt=""><b>FACU 🔒</b></button>
      </div>
    </div>
    <div class="pd-foot">
      ${CONTINUE}
      <button id="btn-play" class="pd-play">▶ INSERTE FICHA</button>
      <div class="pd-credits"><span>CRÉDITOS ∞</span><button id="btn-ranking" class="pd-link">RANKING</button></div>
    </div>`,
  e: `
    <div class="pe-bg" aria-hidden="true"></div>
    <div class="pe-top">
      <div class="pe-bug"><b>MARGOUSH</b><span><i></i>EN VIVO</span></div>
      <button id="btn-mute-menu" class="icon-btn pe-mute" aria-label="Silenciar">♪</button>${LANG('pe-lang')}
    </div>
    <div class="pe-placa">
      <p class="pe-urg">URGENTE</p>
      <h1 class="pe-title">SECUESTRARON<br>A MARGOT</h1>
    </div>
    <div class="pe-people" aria-hidden="true">
      <figure><img src="assets/douge_idle.webp" alt=""><figcaption><b>DOUGE</b>papá desesperado</figcaption></figure>
      <figure class="pe-baby"><img src="assets/arena_margot_scared.webp" alt=""></figure>
      <figure><img src="assets/marine_idle.webp" alt=""><figcaption><b>MARINE</b>mamá furiosa</figcaption></figure>
    </div>
    <div class="pe-actions">
      ${PODIUM('pe-rating')}
      ${CONTINUE}
      <button id="btn-play" class="pe-play">IR AL RESCATE ▶</button>
      <div id="boss-jump" class="pe-suspects" role="group" aria-label="Ir directo al jefe">
        <span>SOSPECHOSOS</span>
        <div class="boss-jump-row">
          <button data-probar="chaky">CHAKY</button><button data-probar="cepi">CEPI</button><button data-probar="lale">LALE</button><button data-probar="pinky">PINKY</button><button data-probar="facu">FACU 🔒</button>
        </div>
      </div>
      <button id="btn-ranking" class="pe-link">Ver ranking completo</button>
    </div>
    <div class="pe-ticker" aria-hidden="true"><div>
      <span>BIG CHAKY NIEGA TODO</span><span>LALE SIGUE UNTANDO MANTECA EN LA 9 DE JULIO</span><span>PINKY COBRA ESTACIONAMIENTO EN LA ESCENA DEL CRIMEN</span><span>CEPI: «YO SOLO VINE A JUGAR AL PÁDEL»</span><span>EL DUQUE NO CONFIESA CUÁNTOS FUERON</span>
      <span>BIG CHAKY NIEGA TODO</span><span>LALE SIGUE UNTANDO MANTECA EN LA 9 DE JULIO</span><span>PINKY COBRA ESTACIONAMIENTO EN LA ESCENA DEL CRIMEN</span><span>CEPI: «YO SOLO VINE A JUGAR AL PÁDEL»</span><span>EL DUQUE NO CONFIESA CUÁNTOS FUERON</span>
    </div></div>`,
  f: `
    <div class="pf-bg" aria-hidden="true"></div>
    <div class="pf-beams" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="pf-top"><button id="btn-mute-menu" class="icon-btn pf-mute" aria-label="Silenciar">♪</button>${LANG('pf-lang')}</div>
    <div class="pf-head">
      <p class="pf-date">SÁBADO · HANGAR VIP · HASTA QUE APAREZCA MARGOT</p>
      <h1 class="pf-logo">MARGOUSH<span>3D</span></h1>
    </div>
    <div class="pf-guest" aria-hidden="true"><img src="assets/arena_margot_cheer.webp" alt=""><b>INVITADA ESPECIAL</b></div>
    <div id="boss-jump" class="pf-lineup" role="group" aria-label="Ir directo al jefe">
      <p class="pf-lineup-t">LINE-UP</p>
      <button data-probar="chaky"><b>BIG CHAKY</b><span>disco de terror</span></button>
      <button data-probar="cepi"><b>CEPI «EL NIÑO»</b><span>pádel set</span></button>
      <button data-probar="lale"><b>LALE</b><span>set mantecoso</span></button>
      <button data-probar="pinky"><b>PINKY</b><span>cumbia de cancha</span></button>
      <button data-probar="facu" class="pf-secret"><b>FACU</b><span>secret set 🔒</span></button>
    </div>
    <div class="pf-actions">
      ${PODIUM('pf-vip')}
      ${CONTINUE}
      <button id="btn-play" class="pf-play">ENTRÁ GRATIS</button>
      <button id="btn-ranking" class="pf-link">Ver ranking completo</button>
    </div>`
};

export const COVER_VARIANT = (() => {
  let v = null;
  try { v = new URLSearchParams(location.search).get('portada'); } catch (_) {}
  v = (v || 'i').toLowerCase(); // la I (el póster elige, 12/12) es la portada elegida; ?portada=h la anterior, ?portada=g|a|b|c|d|e|f las viejas
  return TEMPLATES[v] ? v : null;
})();

// La portada H muestra el podio solo cuando hay una tabla en línea.
export function paintCoverRecord(ranking, standings) {
  const panel = document.querySelector('#cover-podium.ph-record');
  if (!panel) return false;
  if (standings.online && standings.rows?.length) {
    panel.classList.remove('hidden');
    return false;
  }
  const score = ranking.bestLocal();
  panel.classList.toggle('hidden', score <= 0);
  panel.querySelector('#podium-title').textContent = tr('Récord en este dispositivo');
  panel.querySelector('#podium-list').replaceChildren();
  const record = panel.querySelector('#podium-empty');
  record.classList.remove('hidden');
  record.textContent = tr(score.toLocaleString('es-AR') + ' puntos');
  return true;
}

// Reemplaza el contenido de la portada antes de que main.js conecte los botones
if (COVER_VARIANT) {
  const menu = document.getElementById('screen-menu');
  if (menu) {
    menu.dataset.v = COVER_VARIANT; menu.innerHTML = TEMPLATES[COVER_VARIANT];
    const sheet = menu.querySelector('#ph-sheet');
    if (sheet) {
      menu.querySelector('[data-sheet="challenges"]').addEventListener('click', () => sheet.showModal());
      sheet.addEventListener('click', (e) => {
        if (e.target === sheet || e.target.closest('.ph-x, [data-probar]')) sheet.close();
      }, true);
    }
  }
}

// Portada I: bustos animados con cuadros reales (tira de baile de 4 cuadros) y «con <héroe>» dentro de ¡JUGAR!.
// El elegido baila a 6 cuadros/s; el otro, más lento y apagado. Con movimiento reducido queda el primer cuadro.
const BUST = { douge: { src: 'assets/douge_dance_sheet.webp', fw: 300 }, marine: { src: 'assets/marine_dance_sheet.webp', fw: 290 } };
function startCoverBusts(menu) {
  const canvases = [...menu.querySelectorAll('canvas.pi-bust')];
  if (!canvases.length) return;
  const img = {};
  for (const h in BUST) { img[h] = new Image(); img[h].decoding = 'async'; img[h].src = BUST[h].src; }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const label = menu.querySelector('.pi-with-t');
  const chosen = () => menu.querySelector('.pi-seg .ph-hero[aria-pressed="true"]')?.dataset.hero || 'douge';
  const paintLabel = () => { if (label) label.textContent = tr(chosen() === 'marine' ? 'con Marine' : 'con Douge'); };
  let tick = 0;
  const draw = () => {
    if (menu.classList.contains('hidden') || document.hidden) return;
    const sel = chosen();
    for (const c of canvases) {
      const hero = c.hasAttribute('data-follow') ? sel : c.dataset.hero, im = img[hero];
      if (!im.complete || !im.naturalWidth) continue;
      const dpr = Math.min(devicePixelRatio || 1, 3), w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) continue;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const f = still.matches ? 0 : (hero === sel ? tick : Math.floor(tick / 3)) % 4;
      const g = c.getContext('2d'), crop = 216, fw = BUST[hero].fw;
      g.clearRect(0, 0, c.width, c.height);
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, f * fw + fw / 2 - crop / 2, 2, crop, crop, 0, 0, c.width, c.height);
    }
    tick++;
  };
  setInterval(draw, 1000 / 6);
  for (const h in img) img[h].addEventListener('load', draw);
  // main.js marca aria-pressed al elegir: de ahí salen la etiqueta y el cambio de ritmo
  const mo = new MutationObserver(() => { paintLabel(); draw(); });
  for (const b of menu.querySelectorAll('.pi-seg .ph-hero')) mo.observe(b, { attributes: true, attributeFilter: ['aria-pressed'] });
  onLangChange(paintLabel);
  paintLabel();
}
// Portada I viva: papelitos y luces de la bola de espejos sobre el póster, brillos en el logo y papelitos al elegir héroe.
function startCoverParty(menu) {
  const poster = menu.querySelector('.pi-poster'), art = menu.querySelector('.pi-art');
  if (!poster || !art) return;
  const fest = createFestejo(menu, {
    className: 'pi-fest', drizzle: 12, lights: 22, lightAlpha: 0.38,
    glints: [[0.115, 0.135, 17], [0.45, 0.115, 20], [0.83, 0.13, 17], [0.63, 0.2, 13]],
    glintBox: () => { const r = art.getBoundingClientRect(), o = menu.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; }
  });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('.ph-hero');
    if (!b) return;
    const tag = menu.querySelector('.pi-tag[data-for="' + b.dataset.hero + '"]');
    if (tag) fest.burstAt(tag, { n: 22, spread: 3.4, power: 460 });
  }, true);
}
if (COVER_VARIANT === 'i') { const menu = document.getElementById('screen-menu'); if (menu) { startCoverBusts(menu); startCoverParty(menu); } }
