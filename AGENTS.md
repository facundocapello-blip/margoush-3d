# Instrucciones para agentes — MARGOUSH 3D

> **Continuidad entre IA (obligatorio):** seguir `docs/PROTOCOLO-IA.md`. Carpeta oficial: `C:\Users\fcapello\work\proyectos\margoush-3d`. Rama de trabajo: `main`. Estado de traspaso: bloque «Continuidad» de `ESTADO.md` (leerlo al empezar, reescribirlo al terminar).

- Leer README.md, `3d/index.html`, PROJECT_STATUS.md y estado de GitHub Pages antes de editar. Verificar rama, diff y recursos existentes.
- La raíz (`index.html`) redirige a `3d/`, donde vive **MARGOUSH 3D · El rescate de Margot** (4 actos). *Chupete Rush* fue eliminado y los barriles de Big Chaky fueron reemplazados por el duelo de baile; no restaurarlos. La referencia vigente es `main`.
- Equipo de agentes del workspace (`.agents/skills/`):
  - **Auditores (solo lectura):** `margoush-qa` (calidad/continuidad/deploy), `margoush-gameplay` (jugabilidad/ritmo/ES-FR), `margoush-visual` (arte/UI/HUD iPhone), `margoush-perf` (performance Three.js/Safari).
  - **Productores (solo con OK del usuario):** `margoush-art` (imágenes faltantes/sprites/`manifest.json`), `margoush-dev` (código `3d/`, `stamp_versions.mjs`, `npm test`, `PROJECT_STATUS.md`, deploy).
- Rama única de trabajo y publicación: `main` (GitHub Pages publica `main` en cada push). `feat-3d` se archivó el 2026-12-01 (tag `archivo/feat-3d`) y su workflow quedó desactivado: no recrearla. Tras editar JS o CSS de `3d/`, regenerá las versiones con `node tools/stamp_versions.mjs` y corré `npm test`.
- Mantener controles táctiles (joystick flotante + botones en arco), idiomas español/francés (`ES`/`FR`), música/audio tras gesto del usuario. Ranking **compartido y abierto** (Supabase, cualquiera con el link puede sumarse; decisión de Facu del 2026-12-01) con respaldo local sin conexión. No afirmar que está activo hasta que `3d/js/config.js` tenga URL y clave y se haya verificado.
- Priorizar Safari iPhone (iPhone 15 Pro Max) y audio tras gesto del usuario. No confundir prueba de Chromium con Safari físico.
- Cambios incrementales; preservar versiones y recursos. No modificar otros proyectos.
- Publicar pruebas personales mediante GitHub Pages HTTPS con rollback, comprobar el despliegue si las herramientas lo permiten y entregar URL. No entregar solo HTML/ZIP.
- Traspaso entre IA: bloque «Continuidad» de `ESTADO.md`. Detalle de cada tanda (QA, rollback): `PROJECT_STATUS.md`.
- **Regla del usuario:** al terminar cualquier cambio, siempre dejarlo listo para probar: commit y push a `main` (publica solo en GitHub Pages), y entregar el link. No quedarse en una rama sin publicar. Con el rollback anotado en PROJECT_STATUS.md.
- **Regla del usuario (pruebas):** antes de entregar el link, hacer 2 pruebas como si fuera el usuario: (1) Chrome de escritorio (1280×720) y (2) celular (emulación iPhone 15 Pro Max 430×932, táctil, con los botones en pantalla). Jugar de verdad el cambio (no solo `npm test`), mirar capturas y errores de consola. Hay una base en `tests/e2e/golpe_feel.e2e.mjs`. Decir siempre que es Chromium emulado y no Safari físico.
