import { sanitizeNickname } from './ranking.js';
import { fillText, getLang, tr } from './i18n.js';
import {
  DEFAULT_MODEL,
  fallbackCommentary,
  fetchMatchCommentary,
  getStoredApiKey,
  hasGeminiAccess,
  setStoredApiKey
} from './ai_commentary.js';

const NICK_KEY = 'margoush3d_nick';
const HERO_NAME = { douge: 'Douge', marine: 'Marine' };
const OFFLINE = 'Guardado solo en este navegador';
const rankingRule = () => el('p', { class: 'ranking-rule', text: 'Cuenta tu mejor partida individual por apodo y período. Prácticas y reintentos no suman.' });

const el = (tag, props = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'text') fillText(n, v);
    else if (k === 'placeholder' || k === 'alt' || k === 'aria-label') n.setAttribute(k, tr(v));
    else if (k === 'class') n.className = v;
    else n.setAttribute(k, v);
  }
  for (const c of [].concat(children)) if (c) n.append(c);
  return n;
};
// Si perdiste, aparece Cepi «el Niño», el hermano, enojadísimo y tirando trompadas
export const CEPI_LINES = ['¡¿Perdiste?! ¡No te lo puedo creer!', '¡Dale, que es fácil, che!', '¡Andá a jugar a la bolita!', '¡Hasta Margot lo hacía mejor!'];
const fmt = (n) => Math.round(n).toLocaleString('es-AR');

export function createUi({ ranking, assets, showScreen, onPlayAgain, onMenu, audio, gemini = {} }) {
  const resultEl = document.querySelector('#screen-result');
  const rankEl = document.querySelector('#screen-ranking');
  let backTo = 'screen-menu';
  let period = 'all';
  let lastSaved = null;
  let commentarySeq = 0;
  let cepiAnimTimer = 0;

  function readNick() { try { return localStorage.getItem(NICK_KEY) || ''; } catch (_) { return ''; } }
  function writeNick(v) { try { localStorage.setItem(NICK_KEY, v); } catch (_) {} }

  // retry: { label, onRetry } si hay un checkpoint para volver a intentar ese tramo
  function showResult(result, heroId, retry = null, { trackRecord = false } = {}) {
    clearInterval(cepiAnimTimer);
    cepiAnimTimer = 0;
    resultEl.replaceChildren();
    const cepiHd = assets.exists?.('arena_cepi_smash');
    const cepiWindup = cepiHd && assets.exists?.('arena_cepi_windup');
    const cepiSheet = !cepiHd && assets.has?.('cepi_sheet');
    const winKey = 'arena_' + (heroId === 'marine' ? 'marine' : 'douge') + '_victory';
    const winSheetKey = winKey + '_sheet';
    const hasWinSheet = !!assets.exists?.(winSheetKey);
    let cepiSpriteEl = null;
    if (!result.won && cepiHd) {
      cepiSpriteEl = el('div', { class: 'cepi-sprite cepi-hd', role: 'img', 'aria-label': 'Cepi, enojado', style: `background-image:url("${assets.url('arena_cepi_smash')}")` });
      if (cepiWindup) {
        let f = 0;
        const urls = [assets.url('arena_cepi_smash'), assets.url('arena_cepi_windup')];
        cepiAnimTimer = setInterval(() => {
          if (!cepiSpriteEl.isConnected || (resultEl.classList.contains('hidden') && rankEl.classList.contains('hidden'))) { clearInterval(cepiAnimTimer); cepiAnimTimer = 0; return; }
          f = 1 - f;
          cepiSpriteEl.style.backgroundImage = `url("${urls[f]}")`;
        }, 280);
      }
    }
    const host = result.won
      ? (hasWinSheet
        ? el('div', { class: 'host victory' }, [el('div', { class: 'victory-sprite', role: 'img', 'aria-label': 'Victoria', style: `background-image:url("${assets.url(winSheetKey)}")` })])
        : (assets.exists?.(winKey)
          ? el('div', { class: 'host victory' }, [el('img', { src: assets.url(winKey), alt: 'Victoria' })])
          : null))
      : el('div', { id: 'cepi', class: 'host cepi' + (cepiHd || cepiSheet ? '' : ' no-sheet') }, [
        cepiSpriteEl
          || (cepiSheet
            ? el('div', { class: 'cepi-sprite', role: 'img', 'aria-label': 'Cepi, enojado', style: `background-image:url("${assets.url('cepi_sheet')}")` })
            : el('img', { src: assets.url('courier'), alt: 'Cepi, enojado' })),
        el('div', { class: 'host-bubble', text: CEPI_LINES[Math.floor(Math.random() * CEPI_LINES.length)] })
      ]);
    if (!result.won) audio?.sfx('boo');
    const title = el('h2', { text: result.won ? '¡MARGOT ESTÁ A SALVO!' : '¡Margot te sigue esperando!' });
    const rank = el('div', { id: 'result-rank', class: 'rank rank-' + result.rank, text: result.rank });
    const total = el('div', { id: 'result-total', class: 'total', text: '0' });
    const previousBest = trackRecord ? ranking.recordLocalRun(result.total) : 0;
    const newRecord = trackRecord && result.total > previousBest;
    const comparison = previousBest || newRecord
      ? el('p', { id: 'result-record', class: 'status' })
      : null;
    if (comparison) {
      const previous = previousBest > 0 ? tr('Récord anterior') + ' · ' + fmt(previousBest) : '';
      comparison.textContent = [newRecord ? tr('¡Nuevo récord!') : '', previous].filter(Boolean).join('  •  ');
    }
    const b = result.breakdown;
    const rows = el('div', { class: 'breakdown' }, [
      el('span', { text: 'Pelea y objetos' }), el('b', { text: fmt(b.play) }),
      el('span', { text: 'Bonus por vida' }), el('b', { text: fmt(b.hpBonus) }),
      el('span', { text: 'Bonus por tiempo' }), el('b', { text: fmt(b.timeBonus) })
    ]);

    // Crónica dinámica con Gemini API (con respaldo local instantáneo sin clave/conexión)
    const seq = ++commentarySeq;
    const lang = getLang();
    const geminiProxy = gemini.proxyUrl || '';
    const geminiModel = gemini.model || DEFAULT_MODEL;
    const aiBadge = el('span', { class: 'ai-badge', text: '✨ Crónica Gemini' });
    const aiRefresh = el('button', { id: 'btn-ai-refresh', type: 'button', class: 'ai-icon-btn', 'aria-label': 'Otra crónica Gemini', text: '↻' });
    const aiKeyBtn = el('button', { id: 'btn-ai-key', type: 'button', class: 'ai-icon-btn', 'aria-label': 'Configurar clave de Gemini', text: '🔑' });
    const aiText = el('p', { id: 'ai-commentary-text', class: 'ai-text' });
    aiText.textContent = fallbackCommentary({ result, heroId, lang });
    const aiKeyInput = el('input', { id: 'ai-key-input', type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: 'Clave API de Gemini (solo en este dispositivo)' });
    const aiKeySave = el('button', { id: 'btn-ai-key-save', type: 'button', class: 'ai-mini-btn', text: 'Activar' });
    const aiKeyClear = el('button', { id: 'btn-ai-key-clear', type: 'button', class: 'ai-mini-btn ghost', text: 'Borrar' });
    const aiKeyForm = el('div', { id: 'ai-key-form', class: 'ai-key-form hidden' }, [aiKeyInput, aiKeySave, aiKeyClear]);
    const aiHint = el('small', { id: 'ai-commentary-hint', class: 'ai-hint' });
    const aiBox = el('div', { id: 'ai-commentary', class: 'ai-commentary' }, [
      el('div', { class: 'ai-head' }, [aiBadge, el('div', { class: 'ai-actions' }, [aiRefresh, aiKeyBtn])]),
      aiText,
      aiHint,
      aiKeyForm
    ]);

    const showGeminiSetup = new URLSearchParams(location.search).get('gemini') === '1';
    const syncAiControls = () => {
      const configured = hasGeminiAccess({ proxyUrl: geminiProxy });
      aiRefresh.classList.toggle('hidden', !configured);
      aiKeyBtn.classList.toggle('hidden', !showGeminiSetup && !configured);
      aiKeyBtn.classList.toggle('on', configured);
      aiKeyClear.classList.toggle('hidden', !getStoredApiKey());
      if (!configured) {
        aiHint.textContent = showGeminiSetup ? tr('Tocá 🔑 para activar crónicas en vivo con Gemini.') : '';
        aiHint.classList.toggle('hidden', !showGeminiSetup);
      } else {
        aiHint.classList.remove('hidden');
      }
    };

    const runCommentary = async () => {
      const configured = hasGeminiAccess({ proxyUrl: geminiProxy });
      syncAiControls();
      if (!configured) return;
      aiBox.classList.add('loading');
      aiRefresh.disabled = true;
      aiHint.textContent = tr('Gemini está escribiendo la crónica…');
      const res = await fetchMatchCommentary({
        result,
        heroId,
        lang: getLang(),
        checkpointLabel: retry?.label || '',
        proxyUrl: geminiProxy,
        model: geminiModel
      });
      if (seq !== commentarySeq) return;
      aiBox.classList.remove('loading');
      aiRefresh.disabled = false;
      aiText.textContent = res.text;
      if (res.ok) {
        aiBox.classList.add('live');
        aiHint.textContent = tr('Generado en vivo con Gemini');
      } else {
        aiBox.classList.remove('live');
        aiHint.textContent = tr('Sin respuesta de Gemini: mostrando crónica local.');
      }
    };

    aiRefresh.addEventListener('click', () => { runCommentary(); });
    aiKeyBtn.addEventListener('click', () => {
      const open = aiKeyForm.classList.toggle('hidden');
      if (!open) {
        aiKeyInput.value = getStoredApiKey();
        aiKeyInput.focus();
      }
    });
    aiKeySave.addEventListener('click', () => {
      setStoredApiKey(aiKeyInput.value);
      aiKeyForm.classList.add('hidden');
      syncAiControls();
      if (hasGeminiAccess({ proxyUrl: geminiProxy })) runCommentary();
      else aiText.textContent = fallbackCommentary({ result, heroId, lang: getLang() });
    });
    aiKeyClear.addEventListener('click', () => {
      setStoredApiKey('');
      aiKeyInput.value = '';
      aiKeyForm.classList.add('hidden');
      aiBox.classList.remove('live');
      aiText.textContent = fallbackCommentary({ result, heroId, lang: getLang() });
      syncAiControls();
    });
    aiKeyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') aiKeySave.click();
      e.stopPropagation();
    });
    syncAiControls();
    if (hasGeminiAccess({ proxyUrl: geminiProxy })) runCommentary();
    const nick = el('input', { id: 'nick', type: 'text', maxlength: '16', 'aria-label': 'Tu apodo', placeholder: 'Tu apodo', autocomplete: 'off', enterkeyhint: 'done' });
    nick.value = sanitizeNickname(readNick());
    const save = el('button', { id: 'btn-save', class: 'big-btn', text: 'Guardar puntaje' });
    const status = el('p', { id: 'save-status', class: 'status', role: 'status' });
    const again = el('button', { id: 'btn-again', class: retry ? 'ghost-btn' : 'big-btn alt', text: retry ? 'Empezar de cero' : 'Jugar de nuevo' });
    const retryBtn = retry ? el('button', { id: 'btn-retry', class: 'big-btn alt retry', text: '🔁 Reintentar: ' + retry.label }) : null;
    retryBtn?.addEventListener('click', retry.onRetry);
    const toRank = el('button', { id: 'btn-show-ranking', class: 'ghost-btn', text: '🏆 Ver ranking' });
    const menu = el('button', { id: 'btn-result-menu', class: 'ghost-btn', text: 'Menú' });

    // Sin puntos no hay nada para guardar
    if (result.total <= 0) { save.disabled = true; save.textContent = tr('Sin puntos todavía'); nick.disabled = true; }
    let saving = false;
    save.addEventListener('click', async () => {
      if (saving) return;
      const clean = sanitizeNickname(nick.value);
      if (!clean) { status.textContent = tr('Poné un apodo para entrar al ranking.'); nick.focus(); return; }
      saving = true;
      save.disabled = true;
      save.textContent = tr('Guardando…');
      writeNick(clean);
      const res = await ranking.submit({ nickname: clean, hero: heroId, score: result.total });
      if (!res.ok) {
        saving = false; save.disabled = false; save.textContent = tr('Guardar puntaje');
        status.textContent = tr(res.error || 'No se pudo guardar.');
        return;
      }
      lastSaved = { nickname: clean, score: result.total };
      save.textContent = tr('¡Guardado!');
      status.textContent = tr(res.online ? '¡Listo! Ya estás en el ranking de la familia.' : OFFLINE);
    });
    nick.addEventListener('keydown', (e) => { if (e.key === 'Enter') save.click(); e.stopPropagation(); });
    again.addEventListener('click', onPlayAgain);
    toRank.addEventListener('click', () => showRanking('screen-result'));
    menu.addEventListener('click', onMenu);

    // Foto familiar del rescate (si ganaste): usa la foto del rescate o el arte de Grupo E (`arena_familia_festejo`)
    let photoRow = null;
    const winPhoto = result.photo || (result.won && assets.exists?.('arena_familia_festejo') ? assets.url('arena_familia_festejo') : null);
    if (result.won && winPhoto) {
      const shareBtn = el('button', { id: 'btn-photo', class: 'ghost-btn', text: '📸 Guardar la foto' });
      shareBtn.addEventListener('click', async () => {
        let blob = null, mime = 'image/jpeg', ext = 'jpg';
        try {
          const im = new Image();
          im.crossOrigin = 'anonymous';
          await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = winPhoto; });
          const cv = document.createElement('canvas');
          cv.width = im.naturalWidth || 1200; cv.height = im.naturalHeight || 900;
          const cx = cv.getContext('2d');
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          cx.drawImage(im, 0, 0);
          blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', 0.92));
        } catch (_) {}
        if (!blob) {
          try { blob = await (await fetch(winPhoto)).blob(); mime = blob.type || 'image/webp'; ext = mime.includes('webp') ? 'webp' : 'jpg'; } catch (_) {}
        }
        const fname = 'margoush-foto-familiar.' + ext;
        try {
          if (blob) {
            const file = new File([blob], fname, { type: mime });
            if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'MARGOUSH: ¡Margot está a salvo!' }); return; }
          }
        } catch (_) {}
        const url = blob ? URL.createObjectURL(blob) : winPhoto;
        const a = el('a', { href: url, download: fname });
        document.body.append(a); a.click(); a.remove();
        if (blob) setTimeout(() => URL.revokeObjectURL(url), 4000);
      });
      photoRow = el('div', { class: 'photo-row' }, [el('img', { id: 'result-photo', src: winPhoto, alt: 'Foto familiar del rescate' }), shareBtn]);
    }

    const summary = el('div', { class: 'result-summary' }, [
      title,
      photoRow,
      el('div', { class: 'score-row' }, [rank, el('div', {}, [el('small', { text: 'PUNTAJE' }), total])]),
      comparison,
      rows,
      aiBox
    ]);
    const actions = el('div', { class: 'result-actions' }, [
      trackRecord ? el('div', { class: 'save-row' }, [nick, save]) : null,
      trackRecord ? status : null,
      trackRecord ? rankingRule() : null,
      retryBtn,
      el('div', { class: 'btn-row' }, [again, toRank, menu])
    ]);
    const card = el('div', { class: 'result-card' }, [summary, actions]);
    resultEl.append(el('div', { class: 'result-wrap' }, host ? [host, card] : [card]));
    showScreen('screen-result');

    // El puntaje sube contando
    const start = performance.now();
    const dur = 1100;
    const tick = (now) => {
      if (!total.isConnected) return;
      const k = Math.min(1, (now - start) / dur);
      total.textContent = fmt(result.total * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
      else { rank.classList.add('stamp'); if (!resultEl.classList.contains('hidden')) audio?.sfx('clear'); }
    };
    requestAnimationFrame(tick);
  }

  async function showRanking(from = 'screen-menu') {
    backTo = from;
    rankEl.replaceChildren();
    const tabs = el('div', { class: 'tabs' }, [
      el('button', { id: 'tab-week', class: 'tab', text: 'Esta semana' }),
      el('button', { id: 'tab-all', class: 'tab', text: 'Histórico' })
    ]);
    const title = el('h2', { text: '🏆 Ranking' });
    const status = el('p', { id: 'rank-status', class: 'status', text: 'Cargando…' });
    const table = el('table', { id: 'rank-table' }, [
      el('thead', {}, el('tr', {}, ['#', 'Apodo', 'Héroe', 'Puntaje', 'Fecha'].map(t => el('th', { text: t })))),
      el('tbody')
    ]);
    const back = el('button', { id: 'btn-rank-back', class: 'big-btn', text: 'Volver' });
    back.addEventListener('click', () => showScreen(backTo));
    rankEl.append(el('div', { class: 'rank-card' }, [title, tabs, status, rankingRule(), el('div', { class: 'table-wrap' }, table), back]));
    showScreen('screen-ranking');

    let loadSeq = 0;
    const load = async (p) => {
      const seq = ++loadSeq;
      period = p;
      tabs.querySelector('#tab-week').classList.toggle('on', p === 'week');
      tabs.querySelector('#tab-all').classList.toggle('on', p === 'all');
      status.textContent = tr('Cargando…');
      const res = await ranking.top({ period: p, limit: 20 });
      if (seq !== loadSeq || !table.isConnected) return;
      const body = table.querySelector('tbody');
      body.replaceChildren();
      res.rows.forEach((r, i) => {
        const date = new Date(r.created_at);
        const tr = el('tr', {}, [
          el('td', { text: String(i + 1) }),
          Object.assign(el('td', { class: 'nick' }), { textContent: r.nickname }),
          el('td', { text: HERO_NAME[r.hero] || r.hero }),
          el('td', { class: 'pts', text: fmt(r.score) }),
          el('td', { text: isNaN(date) ? '' : date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }) })
        ]);
        if (lastSaved && r.nickname === lastSaved.nickname && r.score === lastSaved.score) tr.className = 'me';
        body.append(tr);
      });
      if (!res.rows.length) body.append(el('tr', {}, el('td', { colspan: '5', class: 'empty', text: 'Todavía no hay puntajes. ¡El primer lugar te espera!' })));
      title.textContent = tr(res.online ? '🏆 Ranking de la familia' : '🏆 Ranking');
      status.textContent = tr(res.online ? 'Ranking en línea' : OFFLINE);
      status.classList.toggle('off', !res.online);
    };
    tabs.querySelector('#tab-week').addEventListener('click', () => load('week'));
    tabs.querySelector('#tab-all').addEventListener('click', () => load('all'));
    await load(period);
  }

  return { showResult, showRanking };
}
