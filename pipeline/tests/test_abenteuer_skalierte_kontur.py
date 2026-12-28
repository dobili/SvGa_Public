"""Tests für die Kontur skalierter Möbel (``objektmassstab.skalierte_feine_maske``) und Dauertest.

Warum (Befund des Autors, 29.11.2026, Park Maple Falls): An die zwei Parkbänke (mf27Parkbank mit
``massstab`` 0.75) kam der Held von unten nicht heran. Mit Maßstab fiel die Kontur des Katalogs
(``maske_fein``) weg, und die grobe Regel sperrte eine ganze Kachel ab der Bildecke, 8 Pixel unter
den Füßen der Bank. Jetzt wächst die Kontur mit dem Bild. Der Dauertest prüft alle gebauten Karten:
Keine Sperre eines skalierten Möbels ragt eine Zelle (4 Pixel) oder mehr unter oder rechts aus dem
gezeichneten Bild (Grundsatz des Autors 28.11.2026: was begehbar aussieht, ist begehbar).
Kleine Kunstdaten und die Karten des Repositorys, ohne private Bilder.
"""

import json
import re
from pathlib import Path

from pipeline.abenteuer.objektform import geformt
from pipeline.abenteuer.objektmassstab import skalierte_feine_maske

KARTEN = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "karten"
ZELLE, KACHEL = 4, 16
# Bekannte Ausnahmen: eigene feine Masken der Szene aus dem Karteneditor (Blockhütten in Summit City,
# ragen 4 Pixel rechts über das Bild); die Maske hat der Autor gezeichnet, sie bleibt. Darf nur sinken.
OBERGRENZE = 3

# Parkbank mf27Parkbank: Kontur Sitzfläche und Beine (Reihen 5 bis 7, Pixel 20 bis 32).
PARKBANK = {
    "breite": 32,
    "hoehe": 32,
    "kollision": True,
    "maske_fein": ["........"] * 5 + ["########", "########", "#......#"],
}


def _gesperrt(fein: list[str]) -> set[tuple[int, int]]:
    return {(x, y) for y, z in enumerate(fein) for x, c in enumerate(z) if c == "#"}


def test_kontur_waechst_mit_dem_bild_und_endet_an_seiner_unterkante():
    fein = skalierte_feine_maske(PARKBANK, {"massstab": 0.75})
    assert fein is not None and len(fein) == 8 and all(len(z) == 8 for z in fein)
    # 24 × 24 Pixel: gesperrt höchstens bis Zelle 5 (Pixel 24, Unterkante und rechter Rand des Bildes).
    zellen = _gesperrt(fein)
    assert max(y for _, y in zellen) == 5 and max(x for x, _ in zellen) == 5
    assert fein[4][:6] == "######"
    # Vorher: grobe Regel, ganze Kachel unten links bis Pixel 32. Jetzt Kontur und grobe Maske dazu.
    angabe = geformt(PARKBANK, {"moebel": "bank", "massstab": 0.75})
    assert angabe is not None and angabe["maske_fein"] == fein and angabe["maske"] == ["..", "##"]


def test_eigene_maske_und_fehlende_kontur_bleiben_wie_bisher():
    eigene = geformt(PARKBANK, {"moebel": "bank", "massstab": 0.75, "maske": ["..", "#."]})
    assert eigene is not None and "maske_fein" not in eigene
    assert skalierte_feine_maske({"breite": 32, "hoehe": 32}, {"massstab": 2}) is None
    ungeformt = geformt(PARKBANK, {"moebel": "bank"})
    assert ungeformt is not None and ungeformt["maske_fein"] == PARKBANK["maske_fein"]


def test_kontur_mit_massstab_dreht_und_spiegelt_im_bild():
    # Doppelt so groß: 64 × 64, Kontur ab Pixel 40, Unterkante bei 64.
    gross = skalierte_feine_maske(PARKBANK, {"massstab": 2})
    assert gross is not None and gross[9] == "." * 16 and gross[10] == "#" * 16 and len(gross) == 16
    # Gedreht um 90 Grad liegt die Kontur links im Bild (24 breit), rechts davon bleibt alles frei.
    gedreht = skalierte_feine_maske(PARKBANK, {"massstab": 0.75, "drehung": 90, "spiegeln": True})
    assert gedreht is not None and gedreht[0][:2] == "##" and all(z[6:] == ".." for z in gedreht)


def _ueberstand(objekt: dict) -> tuple[int, bool] | None:
    """Wie weit die Sperre eines skalierten, sperrenden Möbels unter oder rechts aus dem Bild ragt
    (Pixel) und ob es eine feine Maske trägt; None ohne Maßstab, Kollision oder Maske am Objekt
    (dann sperrt die App nach der Standardregel innerhalb des Bildes, oberwelt/moebel.ts)."""
    p = {e["name"]: e["value"] for e in objekt.get("properties", [])}
    if not p.get("kollision", True) or "massstab" not in p or not ("maske_fein" in p or "maske" in p):
        return None
    fein = "maske_fein" in p
    groesse = ZELLE if fein else KACHEL
    zeilen = str(p["maske_fein" if fein else "maske"]).split("/")
    rechts, unten = objekt["x"] + objekt["width"], objekt["y"] + objekt["height"]
    ueber = [
        max(objekt["y"] + (y + 1) * groesse - unten, objekt["x"] + (x + 1) * groesse - rechts)
        for y, zeile in enumerate(zeilen)
        for x, c in enumerate(zeile)
        if c == "#"
    ]
    return max(ueber + [0]), fein


def test_dauertest_sperre_skalierter_moebel_endet_am_bild():
    raus = []
    for datei in sorted(KARTEN.glob("*.json")):
        for ebene in json.loads(datei.read_text(encoding="utf-8")).get("layers", []):
            for o in ebene.get("objects") or []:
                wert = _ueberstand(o) if o.get("type") == "moebel" else None
                if wert is not None and wert[0] >= ZELLE:
                    raus.append(f"{datei.stem}: {o['name']} ({o['x']}, {o['y']})")
    assert len(raus) <= OBERGRENZE, raus
    assert all(re.match(r"summit-city-aussen(-nach-fest)?: ld14Blockhuette", r) for r in raus), raus
