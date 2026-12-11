# V2 a V5 con Google Flow (molde aprobado con la intro)

Método: 2 clips de 8 s por video (Veo 3.1 Lite, 16:9, 3 referencias por pedido), unidos con ffmpeg a 960×540,
subtítulos en `3d/assets/cine/subs/<id>.json`. Todos los prompts terminan con: «Pixar-style 3D animation, feet
firmly on the ground, consistent character sizes, no text, no subtitles. The baby never cries.»
Referencias en `subir_a_flow_cine/refs/` (local). `ref_familia` = Douge + Marine + Margot en el cochecito.

## V2 · post_chaky — Cepi escapa en el BYD y lo choca
- A (cepi, cepi_byd, margot_cochecito): en una avenida ancha de Buenos Aires con el Obelisco, Cepi (gorra, barba,
  paleta de pádel) sube el cochecito al BYD blanco y arranca a toda velocidad; la bebé se ríe.
- B (cepi, cepi_byd, f_cepi): el BYD frena de golpe y choca contra la entrada de un club de pádel, sale humo; Cepi
  baja furioso, saca la paleta y desafía a la cámara.
- Subtítulos: «BIG CHAKY: ¡Cepi! ¡Llevatela en el BYD!» · «CEPI: ¡A fondo por la 9 de Julio!» · «CEPI: ¡Mi
  eléctrico en 48 cuotas!» · «CEPI: ¡Si querés a Margot, ganame un Punto de Oro!»

## V3 · post_cepi — Lale se lleva a Margot a París
- A (lale, margot_cochecito, ref_jet = foto del hangar): Lale (remera con manchas de manteca) empuja el cochecito
  por la escalera de un jet privado que despega de noche.
- B (lale_skate, f_le_ble, familia): París con la torre Eiffel, Lale patina sobre manteca empujando el cochecito y
  entra a la panadería Le Blé; los papás llegan corriendo detrás.
- Subtítulos: «LALE: ¡Chaky me presta su jet!» · «LALE: ¡Me llevo a Margot a la casa central de Le Blé, en París!»
  · «LALE: ¡Tengo manteca para todos!»

## V4 · post_lale — Pinky se queda con Margot
- A (pinky, pinky_auto, familia): camino de campo francés con una granja; Pinky (anteojos negros, remera azul y
  amarilla) carga el cochecito en su auto rojo y escapa; los papás corren detrás.
- B (pinky, f_galpon, margot_cochecito): adentro del Galpón, Pinky deja el cochecito al lado del sillón rojo y
  cuenta billetes; la bebé juega con un billete.
- Subtítulos: «PINKY: ¡El cheque de Chaky rebotó!» · «PINKY: ¡Me llevo a Margot al Galpón hasta que me cuadren la
  caja!» · «PINKY: ¡Juntá los billetes y pagá la deuda!»

## V5 · post_pinky — el cheque lo firmó Facu
- A (pinky, f_pinky, margot_cochecito): en el estacionamiento, Pinky vencido mira un cheque, abre los ojos
  sorprendido y lo muestra a la cámara (sin letras legibles).
- B (facu, f_henris, margot_cochecito): de noche, frente a la galería HENRIS, Facu con su paleta de pintor sonríe
  al lado del cochecito y hace un gesto de «vengan».
- Subtítulos: «PINKY: ¡Hoy no se cobra… pero el cheque lo firmó Facu!» · «FACU: Pinky nunca pensó solo…» · «FACU:
  ¡Los espero en mi galería HENRIS, con Margot!»

## Clips generados (2026-12-10) — Flow, proyecto 636f0318-234c-4591-8fde-55189b51730e (`/edit/<id>`)

| Video | A | B | Recorte previsto |
|---|---|---|---|
| post_chaky | fedffbf7 | d29eff92 | A hasta ~5,5 s (después el auto se va sin el cochecito) |
| post_cepi | 8f246149 | 41430135 | — |
| post_lale | 05b6525e | 3397ae78 | A: 0–3,6 s + 6–8 s (en el medio Pinky corre con los papás) |
| post_pinky | d66f3583 | d1f2c1eb | — |

Para «campo» usar `ref_pinky`, `ref_douge`, `ref_marine` por separado: con `ref_familia` salieron los padres clonados.
V2–V5 montados a 960×540 con subtítulos ES/FR y publicados detrás de `?historia=video` en `6e39d8c`.
Queda la revisión de Facu en iPhone y de Marine para las frases en francés. Consultá `ESTADO.md` para el próximo paso.
