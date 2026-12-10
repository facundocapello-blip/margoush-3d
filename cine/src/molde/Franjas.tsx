// El reproductor del juego tapa un 13 % arriba y abajo en apaisado: nada importante va ahí.
export const FRANJA = 94;

export const Franjas = () => (
  <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: FRANJA, background: '#0b0712' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: FRANJA, background: '#0b0712' }} />
  </>
);
