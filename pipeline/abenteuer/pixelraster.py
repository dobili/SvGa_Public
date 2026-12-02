"""Gemini-Bilder sauber auf das Pixelraster bringen (Wunsch des Autors, 2.12.2026).

Warum: Gemini zeichnet „Pixelkunst“ vergrößert, aber auf einem eigenen, nicht ganzzahligen Raster
(etwa 22,75 Bildpunkte je Gemini-Pixel), mit Farben neben der LimeZu-Palette, mit Sprenkeln,
gezackten Rändern und oft ohne dunklen Umriss. Wer so ein Bild mit festem Faktor verkleinert,
schneidet Gemini-Pixel an und bekommt Mischfarben (Matsch). Dieses Verfahren liest zuerst das Raster,
nimmt je Gemini-Pixel die häufigste Farbe (Modus statt Mittelwert) und arbeitet dann wie ein
Pixelkünstler nach: Palette auf LimeZu, Sprenkel weg, Zacken und Kerben glätten, Umriss 1 Pixel
dunkel und farbig wie bei LimeZu, Alphakante hart.

Bausteine (alle auf RGBA-Feldern ``H × B × 4``, uint8):
- ``raster_erkennen(feld)``: Periode und Lage des Gemini-Rasters je Achse (Fourier-Kamm über die
  Farbsprünge), dazu eine Güte 0 bis 1.
- ``zellen_lesen(feld, raster)``: je Rasterzelle die häufigste Farbe aus der Zellmitte → Bild in
  Gemini-Pixeln („Ursprungsraster“).
- ``verkleinern(feld, breite, hoehe)``: Modus je Block auf die Spielgröße (ganzzahlige Blöcke, wo
  möglich).
- ``nacharbeiten(feld, palette_rgb)``: Alphakante hart, Palette, Sprenkel, Kante, Umriss.

Beispiel: Fichte N1 (720 × 1456, Raster 22,75) → 31 × 64 Gemini-Pixel → Zielhöhe 62 heißt fast 1:1.
Sonderfall: Ist kein Raster zu erkennen (Güte unter ``GUETE_MIN``, etwa bei Fotos), liest
``rastern`` den Modus direkt aus den Blöcken der Zielgröße.
"""

from __future__ import annotations

import numpy as np

from pipeline.abenteuer.bildqualitaet_mass import DECKEND, lab

PERIODE_MIN, PERIODE_MAX, PERIODE_SCHRITT = 3.0, 48.0, 0.01
# Größte Periode, deren Kammwert mindestens dieser Anteil des besten ist (Untertöne P/2, P/3 sind
# gleich stark, das Doppelte schwächer).
UNTERTON = 0.92
SPLITTER = 0.5  # Randreste unter diesem Anteil einer Zelle werden nicht eigene Zellen
# Anteil deckender Punkte, ab dem eine Zelle deckend wird; dünne Striche (Kreide) brauchen weniger.
DECKUNG = 0.5
FEIN = 0.04  # Anteil der Periode, in dem die Feinwahl sucht
GUETE_MIN = 0.35  # darunter gilt das Raster als nicht erkannt
MITTE = 0.6  # Anteil der Zelle (je Achse), aus dem die Farbe gelesen wird
MITTE_MIN = 4  # Zellen ab dieser Breite in Bildpunkten werden nur in der Mitte gelesen
FARBSTUFE = 8  # Farben werden für den Modus auf Stufen dieser Breite gerundet (JPEG-Rauschen)
SPRENKEL_MEHRHEIT = 5  # so viele gleiche 8er-Nachbarn ersetzen einen Einzelpixel
AEHNLICH = 10.0  # ΔE, bis zu dem ein Nachbar als „gleich“ gilt
UMRISS_DUNKEL = 0.55  # Helligkeitsfaktor des Umrisses gegenüber der Farbe dahinter
UMRISS_SCHON = 0.72  # Randpunkte, die schon so dunkel sind (Verhältnis zum Inneren), bleiben
PALETTE_NAEHE = 6.0  # ΔE: nähere Farben gehen auf die LimeZu-Farbe, fernere bleiben
DUNKEL_L = 35.0  # dunkle Töne (Lab-L darunter) greifen nur nah zu: ein weiter Griff kippt dort den Farbton
UMRISS_L_MIN = 22.0  # Lab-Helligkeit, unter die ein Umriss nicht fällt (LimeZu: nie schwarz)


def kamm(sprung: np.ndarray, periode: float) -> tuple[float, float]:
    """Betrag und Lage der Fourier-Komponente 1/periode der Sprungstärken (je Grenze x + 0,5)."""
    lage = np.arange(len(sprung)) + 0.5
    welle = np.exp(2j * np.pi * lage / periode)
    wert = (sprung * welle).sum() / max(sprung.sum(), 1e-9)
    phase = (np.angle(wert) / (2 * np.pi) * periode) % periode
    return float(abs(wert)), float(phase)


def _achse(feld: np.ndarray, achse: int) -> tuple[float, float, float]:
    """(Periode, Lage der ersten Grenze, Güte) einer Achse; 0 = waagrecht (Spalten)."""
    rgb = feld[..., :3].astype(np.int32)
    sichtbar = feld[..., 3] >= DECKEND
    if achse == 0:
        d = np.abs(np.diff(rgb, axis=1)).sum(-1) * (sichtbar[:, 1:] & sichtbar[:, :-1])
        sprung = d.sum(axis=0).astype(np.float64)
    else:
        d = np.abs(np.diff(rgb, axis=0)).sum(-1) * (sichtbar[1:] & sichtbar[:-1])
        sprung = d.sum(axis=1).astype(np.float64)
    perioden = np.arange(PERIODE_MIN, min(PERIODE_MAX, len(sprung) / 4), PERIODE_SCHRITT)
    if len(perioden) == 0:
        return 1.0, 0.0, 0.0
    werte = np.array([kamm(sprung, p)[0] for p in perioden])
    bester = werte.max()
    kandidaten = np.flatnonzero(werte >= UNTERTON * bester)
    grob = perioden[kandidaten.max()]
    # Feinwahl: in der Nähe der gewählten Periode die stärkste (die Auswahl „größte über UNTERTON“
    # liegt sonst am oberen Rand des Gipfels).
    nah = np.flatnonzero(np.abs(perioden - grob) <= FEIN * grob)
    periode = float(perioden[nah[werte[nah].argmax()]])
    guete, phase = kamm(sprung, periode)
    return periode, phase, guete


def raster_erkennen(feld: np.ndarray) -> dict[str, float]:
    """Gemini-Raster beider Achsen: ``{"px", "py", "ox", "oy", "guete"}`` (Lage der ersten Grenze)."""
    px, ox, gx = _achse(feld, 0)
    py, oy, gy = _achse(feld, 1)
    return {"px": px, "py": py, "ox": ox, "oy": oy, "guete": min(gx, gy)}


def _modus(farben: np.ndarray) -> np.ndarray:
    """Häufigste Farbe (nach Rundung auf FARBSTUFE), zurück als Mittel der Pixel dieser Stufe."""
    stufe = farben // FARBSTUFE
    schluessel = (stufe[:, 0] << 16) | (stufe[:, 1] << 8) | stufe[:, 2]
    werte, zahl = np.unique(schluessel, return_counts=True)
    gewinner = werte[zahl.argmax()]
    return farben[schluessel == gewinner].mean(axis=0).round().astype(np.uint8)


def _grenzen(laenge: int, periode: float, lage: float) -> np.ndarray:
    """Zellgrenzen entlang einer Achse (erste Zelle beginnt bei 0, auch wenn sie angeschnitten ist)."""
    erste = lage - periode * np.floor(lage / periode)
    innen = np.arange(erste, laenge, periode)
    # Schmale Reste am Anfang und Ende (unter SPLITTER einer Zelle) gehören zur Nachbarzelle.
    innen = innen[(innen >= SPLITTER * periode) & (innen <= laenge - SPLITTER * periode)]
    return np.unique(np.concatenate([[0.0], innen, [float(laenge)]]))


def zellen_lesen(feld: np.ndarray, raster: dict[str, float], deckung: float = DECKUNG) -> np.ndarray:
    """Je Rasterzelle eine Farbe (Modus der Zellmitte) und Deckung (Mehrheit) → Bild in Gemini-Pixeln."""
    gx = _grenzen(feld.shape[1], raster["px"], raster["ox"])
    gy = _grenzen(feld.shape[0], raster["py"], raster["oy"])
    aus = np.zeros((len(gy) - 1, len(gx) - 1, 4), np.uint8)
    for j in range(len(gy) - 1):
        for i in range(len(gx) - 1):
            aus[j, i] = _zelle(feld, gy[j], gy[j + 1], gx[i], gx[i + 1], deckung)
    return aus


def _zelle(feld: np.ndarray, y0: float, y1: float, x0: float, x1: float, deckung: float = 0.5) -> np.ndarray:
    """Farbe und Deckung einer Zelle [y0, y1) × [x0, x1) (Mitte MITTE je Achse)."""
    ganz = feld[int(y0) : max(int(y0) + 1, int(np.ceil(y1))), int(x0) : max(int(x0) + 1, int(np.ceil(x1)))]
    if (ganz[..., 3] >= DECKEND).mean() < deckung:
        return np.zeros(4, np.uint8)
    # Kleine Zellen (unter MITTE_MIN Bildpunkten) ganz lesen: die Mitte wäre nur ein einziger Punkt.
    rand_y = (y1 - y0) * (1 - MITTE) / 2 if y1 - y0 >= MITTE_MIN else 0.0
    rand_x = (x1 - x0) * (1 - MITTE) / 2 if x1 - x0 >= MITTE_MIN else 0.0
    mitte = feld[
        int(y0 + rand_y) : max(int(y0 + rand_y) + 1, int(y1 - rand_y)),
        int(x0 + rand_x) : max(int(x0 + rand_x) + 1, int(x1 - rand_x)),
    ]
    farben = mitte[mitte[..., 3] >= DECKEND][:, :3].astype(np.int32)
    if len(farben) == 0:
        farben = ganz[ganz[..., 3] >= DECKEND][:, :3].astype(np.int32)
    return np.append(_modus(farben), 255).astype(np.uint8)


def verkleinern(feld: np.ndarray, breite: int, hoehe: int, deckung: float = DECKUNG) -> np.ndarray:
    """Modus je Block auf breite × hoehe; Blockgrenzen gerundet (gleich große Blöcke bei ganzem Faktor)."""
    h, w = feld.shape[:2]
    if (h, w) == (hoehe, breite):
        return feld.copy()
    gy = np.round(np.linspace(0, h, hoehe + 1)).astype(int)
    gx = np.round(np.linspace(0, w, breite + 1)).astype(int)
    aus = np.zeros((hoehe, breite, 4), np.uint8)
    for j in range(hoehe):
        for i in range(breite):
            aus[j, i] = _zelle(
                feld, gy[j], max(gy[j + 1], gy[j] + 1), gx[i], max(gx[i + 1], gx[i] + 1), deckung
            )
    return aus


def rastern(
    feld: np.ndarray, breite: int, hoehe: int, deckung: float = DECKUNG
) -> tuple[np.ndarray, dict[str, float]]:
    """Objektausschnitt (Rohbild, freigestellt) → Spielgröße über das Gemini-Raster; dazu das Raster."""
    raster = raster_erkennen(feld)
    if raster["guete"] < GUETE_MIN:
        return verkleinern(feld, breite, hoehe, deckung), raster
    return verkleinern(zellen_lesen(feld, raster, deckung), breite, hoehe, deckung), raster


def alpha_hart(feld: np.ndarray) -> np.ndarray:
    """Deckkraft nur 0 oder 255 (LimeZu hat keine halbdurchsichtigen Ränder an Gegenständen)."""
    aus = feld.copy()
    aus[..., 3] = np.where(feld[..., 3] >= DECKEND, 255, 0)
    aus[aus[..., 3] == 0, :3] = 0
    return aus


def palette_anwenden(feld: np.ndarray, palette_rgb: np.ndarray, naehe: float | None = None) -> np.ndarray:
    """Deckende Farben auf die nächste Palettenfarbe (ΔE in Lab), höchstens ``naehe`` entfernt.

    Warum die Grenze: Weit entfernte Farben (ein sattes Oliv, ein dunkles Schieferblau) würden sonst
    auf einen fremden Farbton springen; sie bleiben und werden nur gezählt.
    """
    naehe = PALETTE_NAEHE if naehe is None else naehe
    aus = feld.copy()
    deckend = aus[..., 3] > 0
    farben, index = np.unique(aus[..., :3][deckend], axis=0, return_inverse=True)
    if len(farben) == 0:
        return aus
    d = ((lab(farben)[:, None, :] - lab(palette_rgb)[None, :, :]) ** 2).sum(-1)
    grenze = np.where(lab(farben)[:, 0] < DUNKEL_L, min(naehe, PALETTE_NAEHE), naehe)
    neu = np.where((np.sqrt(d.min(axis=1)) <= grenze)[:, None], palette_rgb[d.argmin(axis=1)], farben)
    aus[..., :3][deckend] = neu[index.ravel()]
    return aus
