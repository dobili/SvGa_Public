"""Nacharbeit eines verkleinerten Gemini-Bilds wie ein Pixelkünstler (2.12.2026, zu ``pixelraster.py``).

Warum: Auch sauber gerastert bleiben Gemini-Bilder neben LimeZu fremd: einzelne Sprenkel, Zacken und
Kerben in der Kante, ein heller oder schwarzer Rand statt des dunklen, farbigen LimeZu-Umrisses und
Farben neben der Palette. Jeder Schritt hier ist klein und lokal, damit Form und Lesbarkeit bleiben.

Schritte von ``nacharbeiten`` (Reihenfolge zählt):
1. Alphakante hart (``alpha_hart``).
2. Kante: Streupixel (deckend ohne deckenden 4er-Nachbarn) weg, Kerben (leer, mindestens 3 deckende
   4er-Nachbarn) mit der häufigsten Nachbarfarbe füllen. Spitzen mit einem Nachbarn bleiben: Das sind
   oft gewollte Enden dünner Teile (Stäbe, Zweigspitzen).
3. Sprenkel: Pixel ohne ähnlichen 8er-Nachbarn, deren Nachbarn mehrheitlich (``SPRENKEL_MEHRHEIT``)
   eine Farbe haben, bekommen diese Farbe; danach helle Einzelpixel in bunter Umgebung
   (``helle_sprenkel_weg``). Dunkle Pixel am Rand bleiben (Umriss).
4. Umriss: Randpunkte (deckend neben durchsichtig), die nicht schon dunkel sind, werden auf
   ``UMRISS_DUNKEL`` ihrer Helligkeit abgedunkelt (in Lab, nicht unter ``UMRISS_L_MIN``); schwarze
   Randpunkte bekommen die abgedunkelte Farbe ihrer farbigen Nachbarn im Umkreis ``UMKREIS``
   (LimeZu umrandet farbig dunkel, nie schwarz).
5. Palette: Farben nahe einer LimeZu-Farbe gehen auf diese (``palette_anwenden``, ΔE bis
   ``PALETTE_NAEHE``); vor Schritt 3 wird die Farbzahl auf LimeZu-Maß begrenzt (``farben_begrenzen``).

Beispiel: ``nacharbeiten(np.array(Image.open("natur_fichte.png")), palette)``.
Sonderfall: ``umriss=False`` für Bodenstücke und Kacheln, die ohne Umriss aneinanderstoßen.
"""

from __future__ import annotations

import numpy as np
from PIL import Image

from pipeline.abenteuer.bildqualitaet_mass import NACHBARN8, _verschoben, helligkeit, lab, rand_maske
from pipeline.abenteuer.pixelraster import (
    AEHNLICH,
    SPRENKEL_MEHRHEIT,
    UMRISS_DUNKEL,
    UMRISS_L_MIN,
    UMRISS_SCHON,
    alpha_hart,
    palette_anwenden,
)

FARBEN_JE_HUNDERT, FARBEN_MIN, FARBEN_MAX = (
    10.0,
    6,
    256,
)  # unter der LimeZu-Grenze 12,5; Median Cut kann höchstens 256
SCHWARZ_HELL = 0.09  # wie die Messung: darunter gilt ein Randpunkt als schwarz
UMKREIS = 2  # so weit sucht ein schwarzer Randpunkt nach der Farbe seiner Nachbarn
VIER = ((-1, 0), (1, 0), (0, -1), (0, 1))
# Helle Sprenkel (``helle_sprenkel_weg``): so viel heller als der Median der Nachbarn (Lab-L) und
# höchstens so viele ähnliche Nachbarn.
HELL_SPRUNG, HELL_GLEICHE = 18.0, 0


def _nachbarzahl(deckend: np.ndarray) -> np.ndarray:
    """Zahl der deckenden 4er-Nachbarn je Punkt."""
    zahl = np.zeros(deckend.shape, np.int8)
    for dy, dx in VIER:
        zahl += _verschoben(deckend, dy, dx, False).astype(np.int8)
    return zahl


def _haeufigste_nachbarfarbe(feld: np.ndarray, y: int, x: int, nachbarn) -> tuple[np.ndarray, int]:
    """Häufigste deckende Nachbarfarbe um (y, x) und wie oft sie vorkommt."""
    h, w = feld.shape[:2]
    farben = [
        tuple(feld[y + dy, x + dx, :3])
        for dy, dx in nachbarn
        if 0 <= y + dy < h and 0 <= x + dx < w and feld[y + dy, x + dx, 3]
    ]
    if not farben:
        return np.zeros(3, np.uint8), 0
    werte, zahl = np.unique(np.array(farben), axis=0, return_counts=True)
    return werte[zahl.argmax()], int(zahl.max())


def kante_glaetten(feld: np.ndarray) -> np.ndarray:
    """Streupixel weg, Kerben füllen (ein Durchgang, damit dünne Teile wie Stäbe bleiben)."""
    aus = feld.copy()
    deckend = aus[..., 3] > 0
    zahl = _nachbarzahl(deckend)
    for y, x in zip(*np.nonzero(deckend & (zahl == 0)), strict=False):
        aus[y, x] = 0  # ganz allein: Streupixel
    for y, x in zip(*np.nonzero(~deckend & (zahl >= 3)), strict=False):
        farbe, _ = _haeufigste_nachbarfarbe(feld, y, x, VIER)
        aus[y, x, :3], aus[y, x, 3] = farbe, 255
    return aus


def sprenkel_weg(feld: np.ndarray) -> np.ndarray:
    """Einzelpixel ohne ähnlichen Nachbarn bekommen die Mehrheitsfarbe ihrer 8 Nachbarn."""
    aus = feld.copy()
    deckend = feld[..., 3] > 0
    lab_feld = lab(feld[..., :3])
    allein = deckend.copy()
    for dy, dx in NACHBARN8:
        nb = _verschoben(lab_feld, dy, dx, 1e6)
        allein &= ~(
            _verschoben(deckend, dy, dx, False) & (np.sqrt(((lab_feld - nb) ** 2).sum(-1)) <= AEHNLICH)
        )
    rand = rand_maske(deckend)
    for y, x in zip(*np.nonzero(allein), strict=False):
        if rand[y, x]:
            continue  # Randpunkte gehören zum Umriss
        farbe, zahl = _haeufigste_nachbarfarbe(feld, y, x, NACHBARN8)
        if zahl >= SPRENKEL_MEHRHEIT:
            aus[y, x, :3] = farbe
    return aus


def helle_sprenkel_weg(feld: np.ndarray) -> np.ndarray:
    """Helle Einzelpixel in dunkler oder mittlerer Umgebung bekommen die häufigste Nachbarfarbe.

    Warum (Restbefund 2.12.2026, Lockport-Bäckerei ld20Dorfbaeckerei): ``sprenkel_weg`` greift nur,
    wenn ``SPRENKEL_MEHRHEIT`` Nachbarn genau eine Farbe haben. Auf Fachwerkbalken, Fensterscheiben
    und dem Schild liegen die Nachbarn in zwei, drei Tönen; die hellen Sprenkel blieben stehen. Hier
    zählt ein Pixel als Sprenkel, wenn er um mehr als ``HELL_SPRUNG`` (Lab-L) heller ist als der
    Median seiner 8 Nachbarn und höchstens ``HELL_GLEICHE`` ähnliche Nachbarn hat (ein Lichtstrich
    auf der Scheibe hat zwei, bleibt also).
    Beispiel: Ein beiger Punkt mitten im dunkelbraunen Balken → Balkenbraun.
    Sonderfall: Randpunkte bleiben (Umriss).
    """
    aus = feld.copy()
    deckend = feld[..., 3] > 0
    lab_feld = lab(feld[..., :3])
    hell = np.stack([_verschoben(lab_feld[..., 0], dy, dx, np.nan) for dy, dx in NACHBARN8])
    gleiche = np.zeros(deckend.shape, np.int8)
    for dy, dx in NACHBARN8:
        nb = _verschoben(lab_feld, dy, dx, 1e6)
        nah = np.sqrt(((lab_feld - nb) ** 2).sum(-1)) <= AEHNLICH
        gleiche += (_verschoben(deckend, dy, dx, False) & nah).astype(np.int8)
    with np.errstate(all="ignore"):
        median = np.nanmedian(hell, axis=0)
    sprenkel = deckend & ~rand_maske(deckend) & (gleiche <= HELL_GLEICHE)
    sprenkel &= np.nan_to_num(lab_feld[..., 0] - median, nan=0.0) > HELL_SPRUNG
    for y, x in zip(*np.nonzero(sprenkel), strict=False):
        farbe, _ = _haeufigste_nachbarfarbe(feld, y, x, NACHBARN8)
        aus[y, x, :3] = farbe
    return aus


def _abgedunkelt(rgb: np.ndarray, faktor: float) -> np.ndarray:
    """Farbe in Lab dunkler (L mal faktor, nicht unter UMRISS_L_MIN), Farbton bleibt, Buntheit 0,85."""
    hell_l, a, b = lab(rgb.astype(np.uint8)[None])[0]
    ziel_l = max(hell_l * faktor, UMRISS_L_MIN)
    return _rgb_aus_lab(np.array([ziel_l, a * 0.85, b * 0.85]))


def _rgb_aus_lab(wert: np.ndarray) -> np.ndarray:
    """CIE-Lab (D65) → sRGB 0 bis 255 (Umkehrung von ``lab``)."""
    fy = (wert[0] + 16) / 116
    f = np.array([fy + wert[1] / 500, fy, fy - wert[2] / 200])
    xyz = np.where(f**3 > 0.008856, f**3, (f - 16 / 116) / 7.787) * np.array([0.95047, 1.0, 1.08883])
    m = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = np.clip(m @ xyz, 0, 1)
    c = np.where(c > 0.0031308, 1.055 * c ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(np.round(c * 255), 0, 255).astype(np.uint8)


def _farbige_nachbarn(feld: np.ndarray, schwarz: np.ndarray, y: int, x: int) -> list[np.ndarray]:
    """Deckende, nicht schwarze Farben im Umkreis UMKREIS um (y, x)."""
    y0, y1 = max(0, y - UMKREIS), min(feld.shape[0], y + UMKREIS + 1)
    x0, x1 = max(0, x - UMKREIS), min(feld.shape[1], x + UMKREIS + 1)
    fenster = feld[y0:y1, x0:x1]
    wahl = (fenster[..., 3] > 0) & ~schwarz[y0:y1, x0:x1]
    return list(fenster[..., :3][wahl])


def umriss_dunkel(feld: np.ndarray) -> np.ndarray:
    """Randpunkte dunkel und farbig: helle abdunkeln, schwarze in der Farbe der Nachbarn abdunkeln."""
    aus = feld.copy()
    deckend = feld[..., 3] > 0
    rand = rand_maske(deckend)
    innen = deckend & ~rand
    if not innen.any():
        return aus
    hell = helligkeit(feld)
    schwarz = deckend & (hell < SCHWARZ_HELL)
    schwelle = UMRISS_SCHON * float(hell[innen].mean())
    for y, x in zip(*np.nonzero(rand), strict=False):
        if schwarz[y, x]:
            farbig = _farbige_nachbarn(feld, schwarz, y, x)
            if farbig:
                aus[y, x, :3] = _abgedunkelt(np.mean(farbig, axis=0), UMRISS_DUNKEL)
        elif hell[y, x] > schwelle and any(
            _drin(feld, y + dy, x + dx) and innen[y + dy, x + dx] for dy, dx in VIER
        ):
            # nur wo dahinter Inneres liegt: dünne Teile (Geländerstäbe, Rohre) blieben sonst ganz dunkel
            aus[y, x, :3] = _abgedunkelt(feld[y, x, :3], UMRISS_DUNKEL)
    return aus


def _drin(feld: np.ndarray, y: int, x: int) -> bool:
    """Liegt (y, x) im Feld?"""
    return 0 <= y < feld.shape[0] and 0 <= x < feld.shape[1]


def farben_begrenzen(feld: np.ndarray, je_hundert: float = FARBEN_JE_HUNDERT) -> np.ndarray:
    """Farbzahl auf ``je_hundert`` je 100 deckende Punkte (mindestens FARBEN_MIN), Median Cut.

    Warum: LimeZu zeichnet eine Fläche mit wenigen Tönen; Gemini-Bilder haben oft doppelt so viele,
    das wirkt wie Rauschen (Messgröße ``farben``, LimeZu-Grenze 12,5).
    """
    deckend = feld[..., 3] > 0
    rgb = feld[..., :3][deckend]
    ziel = min(FARBEN_MAX, max(FARBEN_MIN, int(je_hundert * len(rgb) / 100)))
    if len(np.unique(rgb, axis=0)) <= ziel:
        return feld.copy()
    streifen = Image.fromarray(rgb.reshape(1, -1, 3))
    klein = streifen.quantize(colors=ziel, method=Image.Quantize.MEDIANCUT).convert("RGB")
    aus = feld.copy()
    aus[..., :3][deckend] = np.array(klein).reshape(-1, 3)
    return aus


def nacharbeiten(
    feld: np.ndarray,
    palette_rgb: np.ndarray | None,
    umriss: bool = True,
    naehe: float | None = None,
    sprenkel: bool = True,
) -> np.ndarray:
    """Alle Schritte (siehe Dateikopf); ``palette_rgb`` None lässt die Farben, wie sie sind.

    ``naehe`` (ΔE) weitet den Griff der Palette, etwa für Laub, dessen Gelbgrün neben LimeZu fremd
    wirkt (Vorgabe ``PALETTE_NAEHE``). ``sprenkel=False`` lässt Einzelpixel stehen: In fertigen
    Spielbildern sind sie oft gewollte Lichter (Solarzellen, Nieten), nur in frisch gerasterten
    Rohbildern sind sie Rauschen (Sichtprüfung 2.12.2026).
    """
    aus = farben_begrenzen(kante_glaetten(alpha_hart(feld)))
    if sprenkel:
        aus = helle_sprenkel_weg(sprenkel_weg(aus))
    if umriss:
        aus = umriss_dunkel(aus)
    if palette_rgb is not None:
        aus = palette_anwenden(aus, palette_rgb, naehe)
    return aus
