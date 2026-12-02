// Manifiesto del arte de ¡Otra, Margot! (coordenadas de la imagen base 1200×800).
// Para cambiar los recortes por el arte nuevo (brazos, caras) alcanza con editar este archivo:
//   layer.parent  -> capa padre (hereda su movimiento; la caja sigue en coordenadas de la imagen base)
//   layer.faces   -> { feliz: 'ruta.webp', uy: 'ruta.webp' } caras alternativas de la capa
const ART = 'assets/otra-margot/prueba/';

export const ARTE = {
  base: [1200, 800],
  escena: 'assets/otra-margot/escena.webp', // imagen completa de reserva si el arte por capas no carga
  fondo: ART + 'fondo.webp',
  layers: {
    marine: { src: ART + 'marine.webp', box: [103, 118, 470, 636], pivot: [0.45, 1], z: 2 },
    duque: { src: ART + 'duque.webp', box: [781, 40, 1200, 644], pivot: [0.5, 1], z: 2 },
    margot: { src: ART + 'margot.webp', box: [395, 155, 800, 700], pivot: [0.5, 0.97], z: 3 },
    plate: { src: ART + 'plate.webp', box: [654, 612, 875, 708], pivot: [0.5, 0.85], z: 4 },
    cup: { src: ART + 'cup.webp', box: [386, 643, 559, 777], pivot: [0.5, 0.95], z: 5 },
  },
  dishes: { cup: [472, 690], plate: [764, 650] },
  tray: [930, 430],
  lamps: [[263, 92, 70], [745, 255, 55], [885, 245, 55], [30, 140, 60], [470, 215, 40], [352, 262, 30]],
};
