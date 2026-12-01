"""Dauertest: Wer auf einem schmalen Sitz (Stuhl, Hocker) zum Betrachter sitzt, verdeckt ihn nicht ganz.

Warum (Sichtprüfung 30.11.2026): Mrs. Albescu auf dem Klapphocker in Riverton und Big Joe auf dem
Stuhl in der Kantine von Ironwood saßen mit den Füßen an der Unterkante ihres Möbels; das Sitzbild
deckte Hocker und Stuhl ganz, sie saßen wie in der Luft. Seitdem bleibt unter den Füßen ein Teil
des Möbels frei (sitzplatz.py EINZELSITZ_FREI, App oberwelt/sitzplatz.ts).
Geprüft werden alle Figuren und Statisten der Szenen mit ``sitzt: unten`` auf einem Sitz von einer
Kachel Breite; der sichtbare Teil kommt aus den deckenden Bildrändern (deckrahmen.json).
"""

from pathlib import Path

from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.deckrahmen import rahmen_von
from pipeline.abenteuer.kartenbau import K, lade, platziere
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.objektform import hat_form
from pipeline.abenteuer.sitzplatz import finde_sitz, ist_sitzmoebel, sitzlage

SZENEN = Path(__file__).parents[2] / "inhalte/abenteuer/szenen"
# So viele Pixel des Möbels bleiben mindestens unter den Füßen sichtbar.
MINDESTENS_FREI = 3


def _sitze(gesetzt: list[dict], katalog: dict, rahmen: dict) -> list[dict]:
    """Sitzmöbel wie sitzplatz.sitzmoebel, der sichtbare Teil aus den Bildrändern (ungeformt)."""
    sitze = []
    for s in gesetzt:
        angabe = katalog.get(s["name"], {})
        if not ist_sitzmoebel(s["name"], angabe.get("art")) or hat_form(s):
            continue
        x0, y0, x1, y1 = rahmen_von(s["name"], s, rahmen)
        sichtbar = (s["x"] + x0, s["y"] + y0, x1 - x0, y1 - y0)
        sitze.append({**s, "sichtbar": sichtbar, **({"blick": angabe["blick"]} if "blick" in angabe else {})})
    return sitze


def _sitzende(szene: dict) -> list[tuple[str, tuple[int, int]]]:
    """Name und Feld aller nach vorn Sitzenden (Figuren und Statisten)."""
    figuren = [(f["name"], tuple(f["feld"])) for f in szene.get("figuren", []) if f.get("sitzt") == "unten"]
    statisten = [
        (b["name"], tuple(b["feld"]))
        for b in szene.get("belebung", [])
        if b.get("eigenschaften", {}).get("sitzt") == "unten"
    ]
    return figuren + statisten


def test_nach_vorn_sitzende_lassen_den_schmalen_sitz_sehen() -> None:
    katalog, rahmen, funde = lade_moebel(), lade_rahmen(), []
    for pfad in sorted(SZENEN.glob("*.json")):
        szene = lade(pfad)
        sitzende = _sitzende(szene)
        if not sitzende:
            continue
        sitze = _sitze(platziere(szene, katalog)[0], katalog, rahmen)
        for name, feld in sitzende:
            sitz = finde_sitz(sitze, feld)
            if sitz is None or sitz["breite"] > K or sitz["hoehe"] > 2 * K:
                continue
            fuss = (feld[1] + 1) * K + sitzlage(sitz, feld, "unten")[1]
            unten = sitz["sichtbar"][1] + sitz["sichtbar"][3]
            if unten - fuss < MINDESTENS_FREI:
                funde.append(f"{pfad.name}: {name} auf {sitz['name']} ({unten - fuss} Pixel frei)")
    assert funde == []
