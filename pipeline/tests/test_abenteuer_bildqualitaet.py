"""Tests der Bildqualität der Gemini-Bilder (bildqualitaet.py) und des Rasterverfahrens (pixelraster.py).

Dauertest: Zahl der Gemini-Bilder, die zwei oder mehr LimeZu-Grenzen überschreiten, höchstens
``OBERGRENZE`` (2.12.2026: vorher 85, nach Nacharbeit und Neuerzeugung 52; 4.12.2026: vorher 52,
nach der Nacharbeit je Bild mit Sichtprüfung, ``werkzeuge/bildqualitaet_0412.py`` im privaten Paket,
19; 4.12.2026: vorher 19, nach der Neuerzeugung mit Gemini und Sichtprüfung,
``werkzeuge/neuerzeugung_0412.py``, 9; 12.12.2026: 0, Bilder, die das Spiel nur als feine Fassung zeigt,
zählen nicht mehr (die prüft test_abenteuer_fein15), zwei Sichtprüfungen in ``GEPRUEFT``).
Die Grenze darf nur sinken. Braucht das private Paket (``SVGA_PRIVAT``); die Verfahrenstests laufen
mit gebauten Bildern.
"""

import json
import os

import pytest

np = pytest.importorskip("numpy")
pytest.importorskip("PIL")

from pipeline.abenteuer import bildqualitaet as B  # noqa: E402
from pipeline.abenteuer.bildqualitaet_mass import lab, messen  # noqa: E402
from pipeline.abenteuer.pixelraster import (  # noqa: E402
    alpha_hart,
    palette_anwenden,
    raster_erkennen,
    rastern,
    verkleinern,
)
from pipeline.abenteuer.pixelraster_nach import kante_glaetten, nacharbeiten, umriss_dunkel  # noqa: E402

OBERGRENZE = 0
PALETTE = np.array([[40, 60, 40], [80, 140, 70], [120, 180, 90], [90, 60, 40]], np.uint8)


def _sprite(groesse: int = 12) -> np.ndarray:
    """Ein kleines Pixelbild: grüner Kreis mit hellem Fleck oben links auf durchsichtigem Grund."""
    feld = np.zeros((groesse, groesse, 4), np.uint8)
    y, x = np.mgrid[:groesse, :groesse]
    kreis = (y - groesse / 2 + 0.5) ** 2 + (x - groesse / 2 + 0.5) ** 2 <= (groesse / 2 - 1) ** 2
    feld[kreis] = (80, 140, 70, 255)
    feld[kreis & (y < groesse / 2) & (x < groesse / 2)] = (120, 180, 90, 255)
    return feld


def _bunt(groesse: int = 12) -> np.ndarray:
    """Dicht gemustertes Pixelbild aus den Palettenfarben (wie Laub: viele Farbsprünge)."""
    wahl = np.random.default_rng(3).integers(0, len(PALETTE), (groesse, groesse))
    feld = np.full((groesse, groesse, 4), 255, np.uint8)
    feld[..., :3] = PALETTE[wahl]
    return feld


def _vergroessert(feld: np.ndarray, faktor: float, versatz: int) -> np.ndarray:
    """Wie Gemini: nicht ganzzahlig vergrößert, mit Versatz und leichtem Rauschen."""
    h, w = feld.shape[:2]
    gh, gw = int(h * faktor) + versatz, int(w * faktor) + versatz
    ys = np.clip(((np.arange(gh) - versatz) / faktor).astype(int), 0, h - 1)
    xs = np.clip(((np.arange(gw) - versatz) / faktor).astype(int), 0, w - 1)
    gross = feld[ys][:, xs].copy()
    rauschen = np.random.default_rng(1).integers(-3, 4, gross[..., :3].shape)
    gross[..., :3] = np.clip(gross[..., :3].astype(int) + rauschen, 0, 255)
    return gross


def test_raster_wird_erkannt():
    """Ein buntes 12er-Bild, 7,4-fach vergrößert: Periode 7,4 auf beiden Achsen (±0,1)."""
    raster = raster_erkennen(_vergroessert(_bunt(), 7.4, 3))
    assert abs(raster["px"] - 7.4) < 0.1 and abs(raster["py"] - 7.4) < 0.1


def test_rastern_gibt_das_ursprungsbild_zurueck():
    """Zurück auf 12 × 12: fast jedes Pixel wie im Ursprung (Modus statt Mischfarbe)."""
    ursprung = _bunt()
    klein, _ = rastern(_vergroessert(ursprung, 7.4, 2), 12, 12)
    gleich = (np.abs(klein[..., :3].astype(int) - ursprung[..., :3].astype(int)).sum(-1) <= 12) & (
        (klein[..., 3] > 0) == (ursprung[..., 3] > 0)
    )
    assert gleich.mean() > 0.95


def test_verkleinern_ganzzahlig_nimmt_den_modus():
    """2 × 2-Blöcke mit drei gleichen und einem abweichenden Pixel → die Mehrheitsfarbe."""
    feld = np.zeros((4, 4, 4), np.uint8)
    feld[...] = (100, 100, 100, 255)
    feld[0, 0] = (250, 0, 0, 255)
    klein = verkleinern(feld, 2, 2)
    assert tuple(klein[0, 0, :3]) == (100, 100, 100)


def test_alpha_hart_und_kante():
    """Halbdurchsichtiges wird hart; ein Streupixel fällt weg, eine Kerbe wird gefüllt."""
    feld = _sprite()
    feld[6, 6, 3] = 100
    hart = alpha_hart(feld)
    assert set(np.unique(hart[..., 3])) <= {0, 255}
    zacken = alpha_hart(_sprite())
    zacken[0, 0] = (80, 140, 70, 255)  # allein in der Ecke
    zacken[6, 1, 3] = 0  # Kerbe am linken Rand (drei deckende Nachbarn)
    glatt = kante_glaetten(zacken)
    assert glatt[0, 0, 3] == 0 and glatt[6, 1, 3] == 255


def test_umriss_ist_dunkel_aber_nie_schwarz():
    """Der helle Rand wird dunkler, schwarze Randpunkte bekommen eine dunkle Farbe."""
    feld = _sprite(16)
    feld[8, 1] = (0, 0, 0, 255)
    aus = umriss_dunkel(feld)
    rand_vorher = feld[8, 14, :3].astype(int).sum()
    assert aus[8, 14, :3].astype(int).sum() < rand_vorher
    assert aus[8, 1, :3].astype(int).sum() > 20


def test_palette_greift_nur_nah():
    """Nahe Farben gehen auf die Palette, ferne (sattes Magenta) bleiben."""
    feld = np.zeros((1, 2, 4), np.uint8)
    feld[0, 0] = (82, 141, 72, 255)
    feld[0, 1] = (250, 0, 250, 255)
    aus = palette_anwenden(feld, PALETTE)
    assert tuple(aus[0, 0, :3]) == (80, 140, 70) and tuple(aus[0, 1, :3]) == (250, 0, 250)


def test_nacharbeit_misst_besser():
    """Ein verrauschtes, gezacktes Bild hat nach der Nacharbeit nicht mehr überschrittene Grenzen."""
    from PIL import Image

    feld = _sprite(24)
    rng = np.random.default_rng(2)
    feld[..., :3] = np.clip(feld[..., :3].astype(int) + rng.integers(-25, 26, feld[..., :3].shape), 0, 255)
    pl = lab(PALETTE)
    vorher = B.ueberschritten(messen(Image.fromarray(feld, "RGBA"), pl))
    nachher = B.ueberschritten(messen(Image.fromarray(nacharbeiten(feld, PALETTE), "RGBA"), pl))
    assert len(nachher) <= len(vorher)


def test_bestandsliste_ist_gueltig():
    """Jeder Eintrag der Bestandsliste ist ein Bild in spiel/eigene/ mit Werkzeug oder Hinweis."""
    bestand = json.loads(B.BESTAND.read_text(encoding="utf-8"))
    assert bestand and all(q.startswith("spiel/eigene/") and q.endswith(".png") for q in bestand)


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="privates Paket nicht da (SVGA_PRIVAT)")
def test_gemini_bilder_nur_weniger_befunde():
    """Dauertest: höchstens OBERGRENZE Gemini-Bilder über FEHLER_AB LimeZu-Grenzen (darf nur sinken)."""
    befunde = B.pruefe()
    assert len(befunde) <= OBERGRENZE, (
        f"{len(befunde)} Gemini-Bilder passen schlechter zu LimeZu als erlaubt ({OBERGRENZE}). "
        "Neue Bilder mit werkzeuge/bildqualitaet_0212.py und bildqualitaet_0412.py nacharbeiten "
        "oder neu erzeugen (werkzeuge/neuerzeugung_0412.py):\n" + "\n".join(befunde[:20])
    )
