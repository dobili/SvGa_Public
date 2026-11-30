"""Kachelnaht: gemalte Bodentexturen (Gemini) ohne Fugen und Quadrate (Sichtprüfung 30.11.2026).

Warum: Der Boden „nadelstreu“ (Waldboden im Zedernpfad, Zedernwald, Pinewood Camp, an den Hütten
und Riesenbäumen) kommt aus vier gemalten Kacheln, die nicht nahtlos sind: Eine hat am rechten Rand
eine dunkle Spalte, die nächste am linken, zwei sind grauer als die anderen. Auf der Karte lief so
an jeder zweiten Kachelgrenze eine dunkle Fuge, und die grauen Kacheln standen als Quadrate im Boden
(Kachelraster, Kartenblick M01). Die Bilder im Paket bleiben, wie sie sind; das Zeichnen gleicht sie an.

Wie (je Innenkachel, Angaben in ``variation`` von ``materialien.json``):
- ``angleichen``: Eine Randspalte oder Randzeile, die im Mittel deutlich anders gefärbt ist als die
  Linie daneben (die violette Fuge), wird durch diese ersetzt; dann bekommt jede Spalte und jede
  Zeile die mittlere Helligkeit der Kachel und die Kachel den mittleren Farbton aller Varianten
  (keine Quadrate).
  Das Rauschen der Textur (einzelne Pixel, Nadeln) bleibt.
- ``drehen``: Die Kachel liegt in einer von acht Lagen (gespiegelt, gedreht), fest je Karte und
  Feld; aus vier Kacheln werden 32 Ansichten, kein Muster wiederholt sich in Reihe.
"""

import numpy as np
from PIL import Image

# Ab dieser Abweichung (Summe über R, G, B der mittleren Farbe) ist eine Randlinie eine Fuge.
RANDFUGE = 24
# Höchstens so stark hebt oder senkt das Angleichen eine Spalte oder Zeile (Faktor auf die Farbe).
ANGLEICH_GRENZE = (0.7, 1.4)
VOLL = 255
# Die acht Lagen einer quadratischen Kachel (None: wie gemalt).
LAGEN = (
    None,
    Image.Transpose.FLIP_LEFT_RIGHT,
    Image.Transpose.FLIP_TOP_BOTTOM,
    Image.Transpose.ROTATE_90,
    Image.Transpose.ROTATE_180,
    Image.Transpose.ROTATE_270,
    Image.Transpose.TRANSPOSE,
    Image.Transpose.TRANSVERSE,
)


def mittelfarbe(kacheln: list[Image.Image]) -> np.ndarray:
    """Die mittlere Farbe (R, G, B) über alle deckenden Pixel der Kacheln."""
    pixel = np.concatenate([np.asarray(k.convert("RGBA"), dtype=np.float64).reshape(-1, 4) for k in kacheln])
    return pixel[pixel[:, 3] > 0, :3].mean(axis=0)


def angeglichen(kachel: Image.Image, ziel: np.ndarray) -> Image.Image:
    """Die Kachel mit ebenem Helligkeitsverlauf und dem Farbton ``ziel``.

    Zweck: Fugen und Quadrate einer nicht nahtlosen gemalten Textur verschwinden, das Korn bleibt.
    Eingaben: Kachel (RGBA), Zielfarbe (mittlere Farbe aller Varianten, ``mittelfarbe``).
    Ausgabe: neue Kachel gleicher Größe. Beispiel: Nadelstreu Kachel 2, Spalte 15 mit Helligkeit
    59 bei Kachelmittel 74 wird um den Faktor 1,25 aufgehellt. Sonderfall: Faktoren werden auf
    ``ANGLEICH_GRENZE`` begrenzt; durchsichtige Pixel bleiben durchsichtig.
    """
    feld = np.asarray(kachel.convert("RGBA"), dtype=np.float64)
    rgb = ohne_randfugen(feld[..., :3])
    for achse in (0, 1):  # erst Spalten (Mittel über die Zeilen), dann Zeilen
        hell = rgb.mean(axis=2)
        profil = hell.mean(axis=achse, keepdims=True)
        faktor = np.clip(hell.mean() / np.maximum(profil, 1), *ANGLEICH_GRENZE)
        rgb = rgb * faktor[..., None]
    rgb = rgb * (ziel / np.maximum(rgb.reshape(-1, 3).mean(axis=0), 1))
    feld[..., :3] = np.clip(np.rint(rgb), 0, VOLL)
    return Image.fromarray(feld.astype(np.uint8), "RGBA")


def ohne_randfugen(rgb: np.ndarray) -> np.ndarray:
    """Die Farben (Höhe × Breite × 3) mit ersetzten Randfugen (``RANDFUGE``), als Kopie.

    Beispiel: Nadelstreu Kachel 2, rechte Spalte im Mittel (76, 49, 53), die daneben
    (117, 66, 51): Abweichung 60, die rechte Spalte wird zur Kopie der Spalte daneben."""
    rgb = rgb.copy()
    for rand, innen, achse in ((0, 1, 1), (-1, -2, 1), (0, 1, 0), (-1, -2, 0)):
        linie = rgb[:, rand] if achse else rgb[rand]
        nachbar = rgb[:, innen] if achse else rgb[innen]
        if np.abs(linie.mean(axis=0) - nachbar.mean(axis=0)).sum() > RANDFUGE:
            linie[...] = nachbar
    return rgb


def gedreht(kachel: Image.Image, wurf: int) -> Image.Image:
    """Die Kachel in der Lage ``wurf`` (0 bis 7, ``LAGEN``); 0 lässt sie, wie sie ist."""
    lage = LAGEN[wurf % len(LAGEN)]
    return kachel if lage is None else kachel.transpose(lage)
