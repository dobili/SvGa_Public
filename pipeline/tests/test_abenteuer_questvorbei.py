"""Dauertest: Dialogschritte, die vor ihrer Nebenquest möglich sind, haben ``variable`` oder einen Grund.

Warum: Befund „Post nach dem Epilog“ (22.12.2026), siehe pipeline/abenteuer/questvorbei.py.
"""

import copy

from pipeline.abenteuer.questvorbei import GEPRUEFT, befunde, gesetzt, quests, ungeprueft, wege


# Merker, die erst nach dem verlangten Knoten wahr werden, also nie zu früh: am Ende des Epilogs
# (epilog_lily) und nach dem Sieg gegen die Bullies (clique_sieg).
SPAETER_GESETZT = {
    "mapleFalls.epilog:0",
    "riverton.bullyClique:0",
    "riverton.bullyClique:1",
    "riverton.bullyClique:2",
}


def test_keine_befunde():
    assert ungeprueft() == []


def test_gepruefte_gibt_es_noch():
    """Ein Grund, dessen Schritt kein Befund mehr ist, ist veraltet."""
    gefunden = {f.split()[0] for f in befunde()}
    assert [k for k in GEPRUEFT if k not in gefunden] == []


def test_ohne_variable_ein_befund():
    """Gegenprobe: Ohne ``variable`` wären die drei Nebenquests und die Briefe wieder Befunde."""
    alle = copy.deepcopy(quests())
    for quest in alle:
        for schritt in quest["schritte"]:
            schritt["ereignis"].pop("variable", None)
    gefunden = {f.split()[0] for f in ungeprueft(alle)}
    assert {
        "wegGhostCapital.finchJagd:0",
        "capitalArena.kreidespringer:1",
        "siliconBay.spielberichte:1",
        "ghostTown.postPruitt:0",
        "siliconBay.postTheo:0",
    } <= gefunden


def test_variable_setzt_der_knoten_selbst():
    """Die Variable steht für das geführte Gespräch: Der verlangte Knoten setzt sie selbst.

    Sonst gälte ein Schritt als erledigt, ohne dass der Spieler das Gespräch erlebt hat.
    """
    fremd = [
        f"{q['kennung']}:{nr}"
        for q in quests()
        for nr, s in enumerate(q["schritte"])
        if s["ereignis"].get("variable") and s["ereignis"]["variable"] not in gesetzt(s["ereignis"])
    ]
    assert set(fremd) == SPAETER_GESETZT


def test_wege_mit_bedingung():
    """Odettes König steht hinter der Zahl der Figuren und dem eigenen Merker."""
    davor, durch = wege("weg-ghost-capital", "odette_koenig")[0]
    assert "finchKoenigErhalten" in davor and durch == ("odette",)
