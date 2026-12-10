"""Tests für dammschraege.py (schräge Übergänge am Dammfuß, Befund des Autors 9.12.2026, Nr. 31).

Warum: Der Bahndamm flachte in ganzen Kachelstufen ab. Geprüft wird, dass jede Stufe von einer Reihe
erkannt und schräg geteilt wird und dass kein Damm einen Stufenabfall von mehr als einer Reihe hat
(Regel „kein Stufenabfall an Dämmen“); gewollte Abfälle stehen mit Grund in GEPRUEFT.
"""

import json
from pathlib import Path

from PIL import Image

from pipeline.abenteuer import dammschraege as D
from pipeline.abenteuer.kartenbau import K

SZENEN = Path("inhalte/abenteuer/szenen")
BAHNDAMM = "weg-cedar-riverton-bahndamm"
BELAG, FRONT, BODEN = (172, 164, 149), (150, 120, 80), (60, 140, 70)

# Stufenabfälle mit Grund: Am Tunnelportal endet der Damm senkrecht an der Tunnelöffnung (Spalten 64/65).
GEPRUEFT = {
    (BAHNDAMM, (63, 12), (64, 10)),
    (BAHNDAMM, (66, 12), (65, 10)),
}


def _szene(name: str) -> dict:
    return json.loads((SZENEN / f"{name}.json").read_text(encoding="utf-8"))


def test_stufen_des_bahndamms():
    assert D.stufen(_szene(BAHNDAMM)) == [((111, 12), "rechts"), ((115, 11), "rechts")]


def _frontende(px, p: int) -> int:
    """Reihe unter dem letzten Pixel der Front in dieser Spalte."""
    return 1 + max(reihe for reihe in range(10 * K, 15 * K) if px[p, reihe] not in (BELAG, BODEN))


def _probebild() -> Image.Image:
    """Bahndamm-Ausschnitt in drei Farben: Belag, Front (3, 2, 1 Reihen) mit Schattensaum, Boden."""
    bild = Image.new("RGB", (K * 120, K * 15), BELAG)
    for x in range(100, 120):
        fuss = 12 if x <= 111 else 11 if x <= 115 else 10
        unten = (fuss + 1) * K + D.SCHATTEN  # Front mit Schattensaum
        bild.paste(FRONT, (x * K, 10 * K, (x + 1) * K, unten))
        bild.paste(BODEN, (x * K, unten, (x + 1) * K, 15 * K))
    return bild


def test_ende_des_bahndamms():
    assert D.enden(_szene(BAHNDAMM)) == [((119, 10), "rechts")]


def test_front_wird_weich_niedriger(monkeypatch):
    """Dreireihige Front (bis Reihe 12) läuft über zwei Kacheln auf die zweireihige (bis 11) herunter."""
    monkeypatch.setattr(D, "HANG_LICHT", 0)
    monkeypatch.setattr(D, "HANG_FUSS", 0)
    szene, bild = _szene(BAHNDAMM), _probebild()
    assert D.schraege_stufen(bild, szene) == len(D.stufen(szene)) + len(D.enden(szene))
    px = bild.load()
    verlauf = [_frontende(px, p) for p in range(111 * K, 113 * K)]
    assert verlauf == sorted(verlauf, reverse=True), "Fuß steigt stetig zur niedrigen Seite"
    assert verlauf[0] >= 13 * K + D.SCHATTEN - 1 and verlauf[-1] <= 12 * K + D.SCHATTEN + 1
    assert len(set(verlauf)) > K, "kein Kachelsprung, sondern ein Verlauf"


def test_wiese_steigt_als_hang_an():
    """Unter der Schräge ist die Wiese in der Hangmitte heller (zum Licht), am Fuß dunkler."""
    szene, bild = _szene(BAHNDAMM), _probebild()
    D.schraege_stufen(bild, szene)
    px, reihe = bild.load(), 13 * K + D.SCHATTEN + 2
    hangmitte, daneben = px[111 * K + K // 2, reihe], px[108 * K, reihe]
    assert daneben == BODEN and sum(hangmitte) > sum(BODEN)


def test_kein_stufenabfall_an_daemmen():
    funde = set()
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = json.loads(pfad.read_text(encoding="utf-8"))
        funde |= {(pfad.stem, unten, oben) for unten, oben in D.spruenge(szene)}
    assert funde - GEPRUEFT == set(), (
        "Damm springt um mehr als eine Reihe: Fuß abstufen (je Spalte eine Reihe)"
    )
    assert GEPRUEFT - funde == set(), "veralteter Eintrag in GEPRUEFT"
