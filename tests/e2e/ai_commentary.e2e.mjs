// Prueba E2E de crónica post-partida con Gemini API (escritorio 1280x720 + emulación iPhone 15 Pro Max 430x932 táctil).
// Chromium emulado en ambos perfiles: no reemplaza la prueba en Safari físico.
import { launch, open, startRun, check, shot } from './harness.mjs';

const PROFILES = [
  { name: 'desktop', opts: { viewport: { width: 1280, height: 720 } }, touch: false, won: false, lang: 'es' },
  { name: 'mobile', opts: { viewport: { width: 430, height: 932 }, mobile: true }, touch: true, won: true, lang: 'fr' }
];

for (const P of PROFILES) {
  console.log('== ai_commentary ' + P.name);
  const { browser, page, errors } = await launch(P.opts);
  try {
    let intercepted = null;
    await page.route('https://generativelanguage.googleapis.com/v1/interactions', async (route) => {
      const req = route.request();
      intercepted = {
        method: req.method(),
        headers: req.headers(),
        body: req.postDataJSON()
      };
      const reply = P.lang === 'fr'
        ? 'Bravo Marine ! Margot applaudit déjà depuis Le Concept.'
        : '¡Che Douge, te comiste el amague de Cepi con papas!';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'v1_test_123',
          status: 'completed',
          steps: [{ type: 'model_output', content: [{ type: 'text', text: reply }] }]
        })
      });
    });

    await open(page);
    if (P.lang === 'fr') {
      await page.click('#lang-pick button[data-lang="fr"]');
    }
    await startRun(page, P.lang === 'fr' ? 'marine' : 'douge');

    // Sumamos puntos reales y cerramos la partida para ver #screen-result
    await page.evaluate((won) => {
      const g = window.__game;
      g.score.addMinion?.();
      g.score.addMinion?.();
      g.finish(won);
    }, P.won);

    await page.waitForSelector('#screen-result:not(.hidden)');
    await page.waitForSelector('#ai-commentary');

    // 1) Sin clave: debe mostrar crónica local y botón de clave visible
    const fallbackText = await page.textContent('#ai-commentary-text');
    check(fallbackText && fallbackText.trim().length > 10, 'crónica local visible en ' + P.name);
    const refreshHidden = await page.locator('#btn-ai-refresh').evaluate(el => el.classList.contains('hidden'));
    check(refreshHidden, 'botón refrescar oculto sin clave en ' + P.name);

    // 2) Abrir formulario de clave, guardar clave y verificar llamada a Gemini Interactions API v1
    if (P.touch) {
      const box = await page.locator('#btn-ai-key').boundingBox();
      check(box && box.width >= 44 && box.height >= 44, 'botón 🔑 >= 44px táctil en mobile (' + JSON.stringify(box) + ')');
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    } else {
      await page.click('#btn-ai-key');
    }
    await page.waitForSelector('#ai-key-form:not(.hidden)');
    await page.fill('#ai-key-input', 'demo-gemini-key-e2e');
    await page.click('#btn-ai-key-save');

    // Esperar respuesta live
    await page.waitForFunction(() => document.querySelector('#ai-commentary')?.classList.contains('live'), { timeout: 5000 });
    const liveText = await page.textContent('#ai-commentary-text');
    check(intercepted !== null, 'llamó a /v1/interactions en ' + P.name);
    check(intercepted.body.model === 'gemini-4-hydrogen', 'usa modelo gemini-4-hydrogen');
    check(intercepted.body.store === false, 'usa store=false');
    check(intercepted.headers['x-goog-api-key'] === 'demo-gemini-key-e2e', 'envía x-goog-api-key');
    check(liveText.includes(P.lang === 'fr' ? 'Bravo Marine' : '¡Che Douge'), 'muestra crónica live en ' + P.name + ': ' + liveText);

    // Verificar que no haya desborde horizontal
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    check(!overflow, 'sin desborde horizontal en ' + P.name);

    await shot(page, 'ai_commentary_' + P.name);
    check(errors.length === 0, 'sin errores de consola en ' + P.name + ' ' + JSON.stringify(errors));
  } finally {
    await browser.close();
  }
}
console.log('OK ai_commentary e2e');
