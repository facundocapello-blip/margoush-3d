# V1 · intro — guion (25 s, 1280×720, 30 fps)

Reemplaza: intro de `cine.js` + tramo Caminito + `pre_chaky`. Termina donde arranca el duelo de baile.
Héroe: aparecen **los dos** (Douge y Marine) como la familia del domingo, así sirve para cualquier elección.
Margot nunca llora: se ríe todo el viaje.
Zona segura: nada importante en los 94 px de arriba y de abajo (franjas y subtítulo del juego).

| # | Tiempo | Fondo / cámara | Actores (todos animados) | Subtítulo ES / FR | Sonido |
|---|---|---|---|---|---|
| 1 | 0,0–3,0 | `calle_buenos_aires`, paneo lento + rótulo «Le Concept» | Douge y Marine caminan con Margot en el cochecito (cuadros 0–1 de `margot_sheet`, rebota) | «¡Qué lindo domingo, Margot!» / « Quel beau dimanche, Margot ! » | tango tranquilo |
| 2 | 3,0–4,5 | acercamiento a Margot | Margot rebota en el cochecito | MARGOT: «¡Ajó, ajó!» / « Areuh, areuh ! » | risitas |
| 3 | 4,5–8,0 | temblor + fogonazo al entrar | BIG CHAKY entra grande caminando desde la derecha; la familia se frena | BIG CHAKY: «¡Esa bebé va a ser mía! ¡Jua, jua!» / « Ce bébé sera à moi ! Mouah, ah ! » | golpe grave, se corta la música |
| 4 | 8,0–11,0 | plano a la derecha | Pinky, Lale y Cepi entran caminando; vuelan billetes 💵 | BIG CHAKY: «¡Les pago lo que quieran! ¡Tráiganmela!» / « Je vous paie ce que vous voulez ! Ramenez-la-moi ! » | monedas |
| 5 | 11,0–13,5 | plano general | Chaky se lleva el cochecito corriendo (`chaky_run`) y sale por la derecha; Margot se ríe | MARGOT: «¡Más rápido, más rápido!» / « Plus vite, plus vite ! » | arranca la cumbia rápida |
| 6 | 13,5–20,5 | calle que corre rápido + rótulo «Caminito» | Chaky con el cochecito adelante; Douge y Marine corren atrás; **el del bombo se cruza y los traba** (16–18 s), lo esquivan y siguen | «¡Se la lleva a Ezeiza!» / « Il l’emmène à l’aéroport d’Ezeiza ! » | cumbia, golpes de bombo |
| 7 | 20,5–25,0 | `arena_aeropuerto_fondo` + rótulo «Ezeiza · Hangar VIP», zoom hacia la pista | Chaky de espaldas con el cochecito (`chase_chaky_run0..11`) entra al hangar; a los 22,5 s fogonazo y **remate**: Chaky de disco (`arena_chaky_dance_idle` ↔ `_laugh`) grande en primer plano | BIG CHAKY: «¡Bienvenidos a mi pista de baile!» / « Bienvenue sur ma piste de danse ! » | golpe disco y corte seco al duelo |

Revisión con la skill `sakurai` (aplicada arriba): el arranque bajó de 4,5 a 3 s («los primeros segundos tienen que mostrar
lo divertido», § 4); la toma 4 tenía tres subtítulos en 4 s, imposibles de leer: queda uno, y los pagos se cuentan con
billetes volando, que se entienden sin sonido; a la persecución le faltaba tensión («apretar y soltar», § 1): el bombo la
traba y después se suelta; el remate gana con fogonazo, cuadro grande y corte seco (§ 7, «exagerar», § 6).
