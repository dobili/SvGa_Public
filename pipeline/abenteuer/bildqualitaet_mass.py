"""Messgrößen der Bildqualität eines Pixelbilds (Wunsch des Autors, 2.12.2026).

Warum: Die mit Gemini erzeugten und verkleinerten Bilder sollen nicht verpixelt wirken und zu den
gekauften LimeZu-Grafiken (Modern Exteriors, Modern Interiors) passen. „Passt“ wird hier in Zahlen
gefasst, je Bild im Spielmaß (ein Bildpunkt = ein Spielpixel), damit eine Prüfung die schlechtesten
findet und ein Verfahren sie messbar besser macht. Die Grenzen kommen aus den LimeZu-Bildern selbst
(``bildqualitaet.py``), diese Datei misst nur.

Messgrößen (alle nur über deckende Bildpunkte, Deckkraft ab ``DECKEND``):
- ``farben``: Zahl der Farben je 100 deckende Bildpunkte (LimeZu zeichnet mit wenigen Tönen je Fläche).
- ``palette``: mittlerer Farbabstand (ΔE, CIE 1976) je Bildpunkt zur nächsten Farbe, die LimeZu benutzt.
- ``sprenkel``: Anteil der Bildpunkte, deren Farbe kein einziger der 8 Nachbarn ungefähr teilt
  (Einzelpixel-Rauschen aus dem Verkleinern).
- ``matsch``: Anteil der Bildpunkte, die als Zwischenfarbe zwischen zwei gegenüberliegenden,
  deutlich verschiedenen Nachbarn liegen (Mischfarbe, wenn ein Gemini-Pixel nicht ganzzahlig auf
  das Ziel fällt).
- ``halbdurchsichtig``: Anteil der Bildpunkte mit Deckkraft zwischen 1 und 254.
- ``saum``: Anteil der Randpunkte mit Magenta- oder Grünstich (Rest des Freistellgrunds).
- ``umriss_hell``: mittlere Helligkeit der Randpunkte geteilt durch die des Inneren (LimeZu hat
  einen dunklen Umriss, also deutlich unter 1).
- ``umriss_schwarz``: Anteil der Randpunkte, die fast schwarz sind (LimeZu umrandet farbig dunkel).
- ``treppchen``: Ausreißer der Alphakante (einzelne Zacken und Kerben) je Randpunkt.
- ``detail``: Anteil der Nachbarpaare mit deutlichem Farbsprung (Detaildichte).
- ``licht_y``, ``licht_x``: Steigung der Helligkeit von oben nach unten und von links nach rechts
  (negativ = oben bzw. links heller); LimeZu beleuchtet von oben.
- ``doppelt``: Anteil gleicher Nachbarn an geraden gegenüber ungeraden Spalten und Zeilen (über 1,5
  heißt: das Bild ist innen gröber gezeichnet als sein Raster, effektiver Maßstab 2).

Beispiel: ``messen(Image.open("spiel/eigene/natur_fichte.png"), palette)`` →
``{"farben": 6.1, "palette": 3.2, …}``. Sonderfall: Bilder mit weniger als ``MIN_PUNKTE`` deckenden
Bildpunkten werden nicht gemessen (``None``).
"""

from __future__ import annotations

import numpy as np
from PIL import Image

DECKEND = 128  # ab dieser Deckkraft zählt ein Bildpunkt als gezeichnet
MIN_PUNKTE = 24  # kleinere Bilder (Splitter, Ränder) haben keine aussagekräftigen Anteile
GLEICH = 6.0  # ΔE, bis zu dem zwei Farben als gleich gelten (Sprenkel)
SPRUNG = 14.0  # ΔE eines deutlichen Farbsprungs (Detail, Matsch)
ZWISCHEN = 0.25  # Matsch: Abstand zur Mitte höchstens dieser Anteil des Nachbarabstands
SCHWARZ = 0.09  # relative Helligkeit, unter der ein Randpunkt als schwarz gilt
MAGENTA_STICH = 40  # min(R, B) − G eines Magentastichs
GRUEN_STICH, GRUEN_HELL = 120, 180  # Grünschirm: G − max(R, B) und G mindestens (Laub bleibt darunter)


def lab(rgb: np.ndarray) -> np.ndarray:
    """sRGB (0 bis 255, beliebige Form …×3) → CIE-Lab (D65)."""
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def helligkeit(rgb: np.ndarray) -> np.ndarray:
    """Relative Helligkeit 0 bis 1 (Rec. 709, ohne Gamma; genügt für Verhältnisse)."""
    return (rgb[..., :3].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])) / 255.0


def palettenabstand(farben_lab: np.ndarray, palette_lab: np.ndarray) -> np.ndarray:
    """ΔE jeder Farbe (N × 3) zur nächsten Palettenfarbe (P × 3)."""
    if len(farben_lab) == 0:
        return np.zeros(0)
    d = ((farben_lab[:, None, :] - palette_lab[None, :, :]) ** 2).sum(axis=2)
    return np.sqrt(d.min(axis=1))


def _verschoben(feld: np.ndarray, dy: int, dx: int, fuell: float) -> np.ndarray:
    """Feld um (dy, dx) verschoben, Rand mit `fuell` (gleiche Form)."""
    h, w = feld.shape[:2]
    aus = np.full_like(feld, fuell)
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    aus[yd, xd] = feld[ys, xs]
    return aus


NACHBARN8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def rand_maske(deckend: np.ndarray) -> np.ndarray:
    """Deckende Punkte mit mindestens einem durchsichtigen 4er-Nachbarn.

    Der Bildrand zählt als deckend: Kacheln und Gebäudestücke enden am Bildrand ohne Umriss.
    """
    innen = deckend.copy()
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        innen &= _verschoben(deckend, dy, dx, True)
    return deckend & ~innen


def _sprenkel(lab_feld: np.ndarray, deckend: np.ndarray) -> float:
    """Anteil deckender Punkte ohne ähnlichen deckenden 8er-Nachbarn."""
    allein = deckend.copy()
    for dy, dx in NACHBARN8:
        nb = _verschoben(lab_feld, dy, dx, 1e6)
        nd = _verschoben(deckend, dy, dx, False)
        gleich = nd & (np.sqrt(((lab_feld - nb) ** 2).sum(-1)) <= GLEICH)
        allein &= ~gleich
    return float(allein.sum() / deckend.sum())


def _matsch(lab_feld: np.ndarray, deckend: np.ndarray) -> float:
    """Anteil der Punkte, die als Mischfarbe zwischen zwei gegenüberliegenden Nachbarn liegen."""
    misch = np.zeros_like(deckend)
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        a, b = _verschoben(lab_feld, dy, dx, 0.0), _verschoben(lab_feld, -dy, -dx, 0.0)
        da, db = _verschoben(deckend, dy, dx, False), _verschoben(deckend, -dy, -dx, False)
        ab = np.sqrt(((a - b) ** 2).sum(-1))
        mitte = np.sqrt(((lab_feld - (a + b) / 2) ** 2).sum(-1))
        zu_a, zu_b = np.sqrt(((lab_feld - a) ** 2).sum(-1)), np.sqrt(((lab_feld - b) ** 2).sum(-1))
        misch |= da & db & (ab > 2 * SPRUNG) & (mitte < ZWISCHEN * ab) & (np.minimum(zu_a, zu_b) > GLEICH)
    return float((misch & deckend).sum() / deckend.sum())


def _treppchen(deckend: np.ndarray, rand: np.ndarray) -> float:
    """Zacken (deckend mit ≥ 3 leeren 4er-Nachbarn) und Kerben (leer mit ≥ 3 deckenden) je Randpunkt."""
    voll = np.zeros(deckend.shape, np.int8)
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        voll += _verschoben(deckend, dy, dx, False).astype(np.int8)
    zacken = deckend & (voll <= 1)
    kerben = ~deckend & (voll >= 3)
    return float((zacken.sum() + kerben.sum()) / max(1, rand.sum()))


def _doppelt(feld: np.ndarray, deckend: np.ndarray) -> float:
    """Gleiche Nachbarn an geraden gegenüber ungeraden Grenzen (Spalten und Zeilen zusammen)."""
    gerade = ungerade = 1
    for achse in (0, 1):
        a = np.moveaxis(feld[..., :3], achse, 0).astype(np.int16)
        d = np.moveaxis(deckend, achse, 0)
        gleich = (np.abs(a[1:] - a[:-1]).sum(-1) == 0) & d[1:] & d[:-1]
        gerade += int(gleich[0::2].sum())
        ungerade += int(gleich[1::2].sum())
    return max(gerade, ungerade) / min(gerade, ungerade)


def _licht(hell: np.ndarray, innen: np.ndarray) -> tuple[float, float]:
    """Steigung der Helligkeit je Bildhöhe (y) und Bildbreite (x) über die inneren Punkte."""
    ys, xs = np.nonzero(innen)
    if len(ys) < MIN_PUNKTE:
        return 0.0, 0.0
    werte = hell[ys, xs]
    ny, nx = (ys - ys.mean()) / max(1, np.ptp(ys)), (xs - xs.mean()) / max(1, np.ptp(xs))
    matrix = np.stack([ny, nx, np.ones_like(ny)], 1)
    steigung = np.linalg.lstsq(matrix, werte, rcond=None)[0]
    return float(steigung[0]), float(steigung[1])


def messen(bild: Image.Image, palette_lab: np.ndarray) -> dict[str, float] | None:
    """Alle Messgrößen eines Bilds im Spielmaß (siehe Dateikopf); zu kleine Bilder → None."""
    feld = np.array(bild.convert("RGBA"))
    alpha = feld[..., 3]
    deckend = alpha >= DECKEND
    anzahl = int(deckend.sum())
    if anzahl < MIN_PUNKTE:
        return None
    lab_feld = lab(feld[..., :3])
    rand = rand_maske(deckend)
    innen = deckend & ~rand
    hell = helligkeit(feld)
    farben, zahl = np.unique(feld[..., :3][deckend], axis=0, return_counts=True)
    rgb_rand = feld[..., :3][rand].astype(np.int16)
    r, g, b = rgb_rand[:, 0], rgb_rand[:, 1], rgb_rand[:, 2]
    stich = (np.minimum(r, b) - g > MAGENTA_STICH) | (
        (g - np.maximum(r, b) > GRUEN_STICH) & (g >= GRUEN_HELL)
    )
    hell_innen = float(hell[innen].mean()) if innen.any() else float(hell[deckend].mean())
    paare = sprung = 0
    for dy, dx in ((0, 1), (1, 0)):
        nb, nd = _verschoben(lab_feld, dy, dx, 0.0), _verschoben(deckend, dy, dx, False)
        beide = deckend & nd
        paare += int(beide.sum())
        sprung += int((beide & (np.sqrt(((lab_feld - nb) ** 2).sum(-1)) > SPRUNG)).sum())
    licht_y, licht_x = _licht(hell, innen)
    return {
        "punkte": anzahl,
        "farben": round(100 * len(farben) / anzahl, 2),
        "palette": round(float((palettenabstand(lab(farben), palette_lab) * zahl).sum() / anzahl), 2),
        "sprenkel": round(_sprenkel(lab_feld, deckend), 4),
        "matsch": round(_matsch(lab_feld, deckend), 4),
        "halbdurchsichtig": round(float(((alpha > 0) & (alpha < 255)).sum() / anzahl), 4),
        "saum": round(float(stich.mean()) if len(stich) else 0.0, 4),
        "umriss_hell": round(float(hell[rand].mean()) / max(hell_innen, 1e-3), 3) if rand.any() else 0.0,
        "umriss_schwarz": round(float((hell[rand] < SCHWARZ).mean()), 3) if rand.any() else 0.0,
        "treppchen": round(_treppchen(deckend, rand), 4),
        "detail": round(sprung / max(1, paare), 4),
        "licht_y": round(licht_y, 3),
        "licht_x": round(licht_x, 3),
        "doppelt": round(_doppelt(feld, deckend), 2),
    }
