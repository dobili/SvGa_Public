"""Prüfung: Durchgänge mittig betretbar (durchgangsmitte.py).

Warum: Im Spieler-Durchlauf nach dem großen Kartenumbau (2.12.2026) kam der Held in Riverton nicht
in den Pavillon; der Auslöser lag eine halbe Kachel neben der Treppe, mitten auf seiner Kachel
stieß der Fußkörper an den Pfosten.
"""

import copy
import json

from pipeline.abenteuer.durchgangsmitte import pruefe, pruefe_szene
from pipeline.abenteuer.kartenbau import INHALTE
from pipeline.abenteuer.moebelliste import lade_moebel


def _szene(datei: str) -> dict:
    return copy.deepcopy(json.loads((INHALTE / "szenen" / f"{datei}.json").read_text(encoding="utf-8")))


def test_jeder_durchgang_ist_mittig_betretbar():
    """Alle Szenen: kein Übergang, auf dessen Kachel der Held nur am Rand passt."""
    assert pruefe() == []


def test_pavillon_vor_der_behebung_wird_gemeldet():
    """pavillonEingang auf (41, 53) mit der alten Treppenmaske: Der rechte Pfosten ragt in die Kachel.

    Die alte Maske hatte die rechte Wange in Zelle 26 statt am gezeichneten Pfosten (Zellen 27 und
    28, seit 3.12.2026); der Test setzt sie wieder, damit er den damaligen Fehler nachstellt.
    """
    szene = _szene("riverton-aussen")
    for a in szene["ausloeser"]:
        if a["name"] == "pavillonEingang":
            a["feld"] = [41, 53]
    pavillon = next(o for o in szene["objekte"] if o["moebel"] == "rvPavillonAchteck")
    pavillon["maske_fein"][-6:] = [
        ".........##########.......###########...........",
        "...........########.......########..............",
        "...........########.......########..............",
        *[".................##.......#....................."] * 3,
    ]
    befunde = pruefe_szene("riverton-aussen", szene, lade_moebel())
    assert any("pavillonEingang auf 41,53" in b for b in befunde)


def test_pavillon_nach_der_behebung_und_kellertreppe_sind_frei():
    """pavillonEingang auf (40, 53) und die Kellertreppe über zwei Kacheln: kein Befund."""
    moebel = lade_moebel()
    assert pruefe_szene("riverton-aussen", _szene("riverton-aussen"), moebel) == []
    bibliothek = _szene("cedar-creek-bibliothek")
    assert pruefe_szene("cedar-creek-bibliothek", bibliothek, moebel, {"kellertreppe"}) == []
