"""Tagesvielfalt (pipeline/abenteuer/tagesvielfalt.py): Dauertest und Regeln an kleinen Beispielen.

Warum: Auftrag des Autors vom 16.12.2026, „jede Figur hat einen logischen Tagesablauf und steht nicht
einfach dumm herum“. Die Obergrenzen je Staffel dürfen nur sinken (Ziel 0); Staffel 1 (Akt 1 und 2)
senkt S1, Staffel 2 (Akt 3 und 4) senkt S2.
"""

from pipeline.abenteuer import tagesvielfalt as tv

OBERGRENZE = {1: 0, 2: 0}


def test_obergrenze_je_staffel():
    """Echte Daten: Je Staffel höchstens so viele Personen mit zu einseitigem Tag wie bisher."""
    befunde = tv.pruefe()
    zahl = tv.zaehle_je_staffel(befunde)
    for staffel, grenze in OBERGRENZE.items():
        liste = [f"{b.ort} {b.person}: {b.art}" for b in befunde if b.staffel == staffel]
        assert zahl.get(staffel, 0) <= grenze, "\n".join(liste)


def _ort(kennung: str, karten: int, figuren: list[str], geist: bool = False) -> dict:
    return {
        "kennung": kennung,
        "staffel": 1,
        "karten": [{"kennung": f"{kennung}.k{i}"} for i in range(karten)],
        "figuren": [
            {"kennung": f"{kennung}.{n}", "sprite": f"figuren/{n}.png", "geist": geist} for n in figuren
        ],
    }


def _block(karte: str, feld: list[int], von: int, bis: int) -> dict:
    return {"art": "freizeit", "von": von, "bis": bis, "karte": karte, "feld": feld, "tut": "steht"}


def test_drei_plaetze_auf_zwei_karten_genuegen():
    """Drei Plätze auf zwei Karten: kein Befund; drei Plätze auf einer Karte bei zwei Karten: Befund."""
    orte = [_ort("dorf", 2, ["anna", "ben"])]
    ablaeufe = {
        "anna": {
            "ort": "dorf",
            "bloecke": [
                _block("dorf.k0", [1, 1], 6, 12),
                _block("dorf.k1", [2, 2], 12, 18),
                _block("dorf.k0", [3, 3], 18, 6),
            ],
        },
        "ben": {
            "ort": "dorf",
            "bloecke": [
                _block("dorf.k0", [1, 2], 6, 12),
                _block("dorf.k0", [2, 3], 12, 18),
                _block("dorf.k0", [3, 4], 18, 6),
            ],
        },
    }
    befunde = tv.pruefe(orte, ablaeufe)
    assert [(b.person, b.art) for b in befunde] == [("ben", "karten")]


def test_ohne_ablauf_und_ein_platz_sind_befunde_geist_und_ausnahme_nicht():
    """Keine Blöcke oder ein Platz: Befund; Geist, folgt_geschichte und Ausnahme mit Grund: keiner."""
    orte = [_ort("dorf", 1, ["cleo", "dora", "emil", "finn"]), _ort("weg", 1, ["gus"], geist=True)]
    ablaeufe = {
        "dora": {"ort": "dorf", "bloecke": [_block("dorf.k0", [1, 1], 0, 0)]},
        "emil": {"ort": "dorf", "folgt_geschichte": True},
        "finn": {"ort": "dorf", "vielfalt_ausnahme": "Fährmann, nur am Steg", "bloecke": []},
    }
    befunde = tv.pruefe(orte, ablaeufe)
    assert [(b.person, b.art) for b in befunde] == [("cleo", "ohne_ablauf"), ("dora", "stationen")]


def test_statisten_einer_szene_brauchen_keinen_tag():
    """Mitspieler mit Statistenbild (Arena, Turnhalle) zählen nicht; benannte ohne Ablauf schon."""
    befunde = tv.pruefe([_ort("dorf", 2, ["statist.mann", "ben"])], {})
    assert [(b.person, b.art) for b in befunde] == [("ben", "ohne_ablauf")]
