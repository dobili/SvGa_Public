"""Begleitung je Ort (Probelauf Akt 3, 23.12.2026): Niemand geht beim Betreten eines Orts wortlos verloren.

Im Steinbruch stand der Held allein; Juno war bis zum Hohlweg mitgegangen. Steinbruch, Pelikaninsel und
Bayou hatten in orte.json gar kein Feld ``begleiter``. begleitluecke-lauf.cjs sah das nicht: Es geht die
Übergänge nur bei einem neuen Stand der Begleitung ab, und da fehlte die Laterne für den Hohlweg.
"""

import json
from pathlib import Path

ORTE = Path(__file__).resolve().parents[2] / "inhalte" / "abenteuer" / "orte.json"
# (Ort, Figur) → Grund, warum sie dort nicht als Begleiterin eingetragen ist.
GEPRUEFT = {("mapleFalls", "mutter"): "Hier wohnt Mama; sie geht an ihren Platz, die Ankunft erzählt es."}


def fehlende(orte: list[dict]) -> list[tuple[str, str]]:
    """Orte (ohne Erinnerungen), denen ein Eintrag für Juno oder Mama fehlt."""
    return [
        (o["kennung"], wer)
        for o in orte
        if o.get("art") != "erinnerung"
        for wer in ("juno", "mutter")
        if wer not in {b["name"] for b in o.get("begleiter", [])}
    ]


def test_jeder_ort_kennt_juno_und_mama():
    orte = json.loads(ORTE.read_text(encoding="utf-8"))["orte"]
    assert set(fehlende(orte)) == set(GEPRUEFT)


def test_ort_ohne_feld_wird_gemeldet():
    assert fehlende([{"kennung": "steinbruch"}]) == [("steinbruch", "juno"), ("steinbruch", "mutter")]
    assert fehlende([{"kennung": "erinnerungLondon", "art": "erinnerung"}]) == []
