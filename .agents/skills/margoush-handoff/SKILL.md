---
name: margoush-handoff
description: Protocolo universal de entrada, trabajo y traspaso entre IAs (Codex, Claude Code, Cline/Gemini, Antigravity) para MARGOUSH 3D. Activar al iniciar o cerrar cualquier sesión de trabajo.
---

# Traspaso y Continuidad entre IAs — MARGOUSH 3D

Objetivo: que cualquier IA (Codex, Claude Code, Cline/Gemini o Antigravity) trabaje siempre sobre la misma versión real del proyecto en `main`, sin pisarse ni perder contexto.

## 1. Al iniciar la sesión (antes de editar nada)
1. Verificar estado de Git en la carpeta del proyecto:
   - En PC: `git fetch --all --tags --prune && git status -sb` (o `ia-estado` si está disponible).
   - Si hay commits remotos sin integrar y la carpeta está limpia: `git merge --ff-only origin/main`.
   - Si hay cambios sin commitear o ramas divergentes: **detenerse y preguntar a Facundo**.
2. Leer siempre:
   - `AGENTS.md` (reglas obligatorias, incluyendo la regla de **cero personajes estáticos**).
   - `docs/PROTOCOLO-IA.md` (reglas de continuidad).
   - El bloque «Continuidad» de `ESTADO.md` (estado actual y próxima tarea).

## 2. Durante el trabajo
- **Una sola IA editando por turno.** Nunca editar archivos en paralelo con otra IA.
- No tocar otros proyectos ni restaurar elementos eliminados (*Chupete Rush*, barriles de Big Chaky).
- Si se edita JS o CSS dentro de `3d/`:
  1. Correr `node tools/stamp_versions.mjs`.
  2. Correr `npm test`.
  3. Si hubo cambios visuales o de gameplay, probar en escritorio (`1280×720`) y móvil táctil emulado (`430×932`), revisando consola sin errores.

## 3. Al terminar (o antes de cambiar de IA)
1. Si quedó a medias por falta de créditos o tiempo: hacer commit `WIP: <qué falta>` para no dejar trabajo suelto.
2. Si quedó completo:
   - Actualizar el bloque «Continuidad» de `ESTADO.md` (fecha, herramienta usada, qué se hizo, pruebas reales, rollback previo, próxima tarea).
   - Anotar el detalle y commit de rollback en `PROJECT_STATUS.md` si hubo cambios de código/arte.
3. Hacer `git add` selectivo (nunca commitear `.env`, claves ni archivos ajenos), `git commit` y `git push origin main` (con OK de Facundo si corresponde).
4. Confirmar la URL publicada en GitHub Pages (`https://facundocapello-blip.github.io/margoush-3d/3d/`).
