# Banda de sonido de los videos, sintetizada (sin archivos ni servicios): python sintetizar.py <id> <salida.wav>
# Mismo espíritu que 3d/js/music.js: tango, cumbia y disco hechos con ondas simples.
import sys
import wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def m2f(m):
    return 440 * 2 ** ((m - 69) / 12)


class Pista:
    def __init__(self, seg):
        self.buf = np.zeros(int(seg * SR))

    def add(self, t, sig):
        i = int(t * SR)
        if i >= len(self.buf):
            return
        sig = sig[: len(self.buf) - i]
        self.buf[i:i + len(sig)] += sig

    def wav(self, ruta):
        x = self.buf / max(1e-6, np.abs(self.buf).max()) * 0.85
        pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
        with wave.open(ruta, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())


def env(n, a=0.005, r=0.08):
    e = np.ones(n)
    na, nr = min(n, max(1, int(a * SR))), min(n // 2, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def tono(f0, f1, dur, forma='sine', vol=0.3):
    n = int(dur * SR)
    f = np.geomspace(f0, f1, n) if f0 != f1 else np.full(n, f0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    if forma == 'sine':
        s = np.sin(ph)
    elif forma == 'saw':
        s = 2 * ((ph / (2 * np.pi)) % 1) - 1
    elif forma == 'square':
        s = np.sign(np.sin(ph))
    else:
        s = 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    return s * env(n) * vol


def ruido(dur, vol=0.2, brillo=0.5):
    n = int(dur * SR)
    s = rng.standard_normal(n)
    if brillo < 1:  # paso bajo simple
        k = max(1, int((1 - brillo) * 30))
        s = np.convolve(s, np.ones(k) / k, 'same')
    return s * np.exp(-np.linspace(0, 6, n)) * vol


def kick(p, t, v=0.9):
    p.add(t, tono(150, 40, 0.18, vol=v))


def bando(p, t, notas, dur, v=0.07):
    for m in notas:
        f = m2f(m)
        p.add(t, tono(f, f, dur, 'saw', v) + tono(f * 1.006, f * 1.006, dur, 'saw', v * 0.8))


def tango(p, t0, t1, bpm=104):
    b = 60 / bpm
    acordes = [[62, 65, 69], [61, 64, 67], [62, 65, 69], [62, 67, 70]]
    bajos = [38, 33, 38, 43]
    t, n = t0, 0
    while t < t1:
        c = n // 4 % 4
        if n % 4 in (0, 2):
            f = m2f(bajos[c])
            p.add(t, tono(f, f, b * 0.9, 'tri', 0.35))
        if n % 4 in (1, 3):
            bando(p, t, acordes[c], b * 0.45)
        t += b
        n += 1


def cumbia(p, t0, t1, bpm=150):
    b = 60 / bpm
    bajo = [43, 43, 38, 38, 45, 45, 38, 38]
    t, n = t0, 0
    while t < t1:
        f = m2f(bajo[n % 8])
        p.add(t, tono(f, f, b * 0.8, 'tri', 0.4))
        p.add(t + b / 2, ruido(0.06, 0.12, 1))  # güiro
        p.add(t + b / 4, ruido(0.03, 0.06, 1))
        if n % 2:
            p.add(t, ruido(0.1, 0.25, 0.6))  # caja
        else:
            kick(p, t, 0.6)
        if n % 4 == 0:
            m = [74, 72, 71, 72][n // 4 % 4]
            p.add(t, tono(m2f(m), m2f(m), b * 1.5, 'square', 0.06))
        t += b
        n += 1


def disco(p, t0, t1, bpm=124):
    b = 60 / bpm
    t, n = t0, 0
    while t < t1:
        kick(p, t, 0.8)
        p.add(t + b / 2, ruido(0.05, 0.1, 1))
        f = m2f([45, 57][n % 2])
        p.add(t + b / 2, tono(f, f, b * 0.4, 'saw', 0.12))
        t += b
        n += 1


def risita(p, t):
    for i in range(4):
        f = 900 + i * 140
        p.add(t + i * 0.09, tono(f, f * 1.5, 0.07, 'sine', 0.18))


def intro():
    p = Pista(25)
    tango(p, 0, 4.5)
    risita(p, 3.1)
    risita(p, 3.6)
    p.add(4.5, tono(70, 28, 1.4, vol=1.0) + ruido(1.4, 0.4, 0.2))  # golpe: entra Chaky
    p.add(6.0, tono(55, 55, 2.0, 'saw', 0.08))  # tensión
    for i, t in enumerate([5.3, 5.6]):  # «¡jua, jua!»
        p.add(t, tono(300 - i * 40, 160, 0.22, 'saw', 0.18))
    for t in (8.6, 9.2, 9.8, 10.3):  # monedas
        p.add(t, tono(1975, 1975, 0.08, 'sine', 0.2))
        p.add(t + 0.06, tono(2637, 2637, 0.25, 'sine', 0.2))
    cumbia(p, 11.0, 20.5)
    for t in (15.9, 16.3, 16.7, 17.1, 17.5):  # bombo que se cruza
        p.add(t, tono(90, 50, 0.3, vol=0.9))
    p.add(20.4, ruido(0.6, 0.3, 0.3))  # whoosh al hangar
    p.add(20.5, tono(55, 55, 2.0, 'tri', 0.15))
    p.add(22.5, tono(110, 40, 0.5, vol=0.9) + ruido(0.5, 0.3, 0.8))  # golpe disco
    bando(p, 22.5, [69, 72, 76], 0.5, 0.1)
    disco(p, 22.5, 25)
    return p


PISTAS = {'intro': intro}

if __name__ == '__main__':
    nombre, salida = sys.argv[1], sys.argv[2]
    if nombre not in PISTAS:
        sys.exit(2)  # video sin banda propia
    PISTAS[nombre]().wav(salida)
