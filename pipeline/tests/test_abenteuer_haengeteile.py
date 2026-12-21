"""Dauertest der Prüfung haengeteile.py: Lichterketten, Banner und Wimpel hängen an beiden Enden.

Befunde B9 und B9b des Autors (18.12.2026): Kette und Banner schwebten neben den Laternen.

Abhängigkeiten: pipeline/abenteuer/haengeteile.py, pytest.
"""

from pipeline.abenteuer import haengeteile as ht

KETTE = "n6Lichterkette"
MAST = "n6Lichtermast"
KATALOG = {KETTE: {"breite": 64, "hoehe": 16}, MAST: {"breite": 16, "hoehe": 48}}
RAHMEN = {KETTE: [0, 1, 64, 14], MAST: [2, 0, 14, 48]}


def _stueck(name: str, x: int) -> dict:
    """Gesetztes Objekt wie aus der Karte, alle auf derselben Höhe."""
    return {"name": name, "x": x, "y": 0, "breite": KATALOG[name]["breite"], "hoehe": KATALOG[name]["hoehe"]}


def _fassung(*gesetzt: dict) -> dict:
    return {"gesetzt": list(gesetzt), "datei": "probe"}


def test_jedes_ende_haengt():
    """Kein Hängeteil auf einer Kartenfassung hat ein freies Ende (Ausnahmen in GEPRUEFT)."""
    befunde = ht.pruefe_alle()
    assert befunde == [], "\n".join(b.zeile() for b in befunde)


def test_kette_zwischen_masten_haengt():
    """Zwei Stücke Ende an Ende von Mastmitte zu Mastmitte: keine Befunde."""
    gut = _fassung(_stueck(MAST, 0), _stueck(KETTE, 8), _stueck(KETTE, 72), _stueck(MAST, 128))
    assert ht.pruefe_fassung("probe", gut, RAHMEN, KATALOG) == []


def test_zu_kurze_kette_schwebt():
    """Ein Stück, das keinen der beiden Masten erreicht: zwei freie Enden."""
    kurz = _fassung(_stueck(MAST, 0), _stueck(KETTE, 20), _stueck(MAST, 128))
    assert len(ht.pruefe_fassung("probe", kurz, RAHMEN, KATALOG)) == 2


def test_haengeteile_liegen_ueber_allem():
    """Zeichentiefe (Befund des Autors 21.12.2026, Foto 3: Bank über dem Banner in Desert Springs):
    In jeder Kartenfassung liegt jedes Hängeteil über allen anderen Bildern und über jeder Figur
    (deren Tiefe ist die Fußlinie, höchstens die Kartenhöhe in Pixeln)."""
    from pipeline.abenteuer.heldtiefe import HAENGETIEFE, app_tiefe
    from pipeline.abenteuer.kartenbau import raster
    from pipeline.abenteuer.moebelliste import lade_moebel

    katalog = lade_moebel()
    karten = ht.Karten()
    gezaehlt = 0
    for karte in sorted(karten.szenen):
        hoehe_px = len(raster(karten.szenen[karte])) * 16
        for info in karten.alle(karte):
            tiefen = [(o["name"], app_tiefe(o, katalog.get(o["name"], {}))) for o in info["gesetzt"]]
            haengend = [t for n, t in tiefen if ht.ist_haengeteil(n)]
            sonst = [t for n, t in tiefen if not ht.ist_haengeteil(n)]
            gezaehlt += len(haengend)
            assert all(t == HAENGETIEFE for t in haengend), karte
            assert all(t < HAENGETIEFE for t in sonst + [hoehe_px]), karte
    assert gezaehlt > 0  # es gibt Hängeteile (Desert Springs, Capital Arena, Jahrmarkt …)


def test_haengetiefe_wie_in_der_app():
    """Pipeline und App (zeichentiefe.ts) kennen dieselben Namensteile und dieselbe Tiefe, und die
    Tiefe liegt unter Fliegern (belebungsschicht.ts, FLUGTIEFE)."""
    import re
    from pathlib import Path

    from pipeline.abenteuer.heldtiefe import HAENGETIEFE, HAENGEWORTE

    app = Path(__file__).resolve().parents[2] / "app/src/abenteuer/oberwelt"
    text = (app / "zeichentiefe.ts").read_text(encoding="utf-8")
    assert int(re.search(r"HAENGETIEFE = ([\d_]+)", text).group(1).replace("_", "")) == HAENGETIEFE
    assert re.findall(r'"(\w+)"', re.search(r"HAENGEWORTE = \[([^\]]*)\]", text).group(1)) == list(
        HAENGEWORTE
    )
    flug = re.search(r"FLUGTIEFE = ([\d_]+)", (app / "belebungsschicht.ts").read_text(encoding="utf-8"))
    assert HAENGETIEFE < int(flug.group(1).replace("_", ""))
