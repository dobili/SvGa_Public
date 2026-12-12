"""Dauertest Wandfuß: Kein Möbel steht mit seinem Fuß auf Wand oder Wasser (kartenbau.pruefe).

Warum (Befund des Autors 12.12.2026): In der Sternwarten-Kuppel steckte die Kiste mit Briefen unten
rechts in der runden Wand. Der Kartenbau meldete es („steht auf Wand oder Wasser“), aber die Meldung
ging unter, weil die Szene noch einen zweiten Befund hatte und kein Dauertest den Kartenbau aller
Szenen verlangt. kronenhoehe prüft nur die Krone der Nordwand, wandobjekte nur Bilder und Türen.
Dieser Test hält genau diese Meldung für alle Szenen bei 0.
"""

from pipeline.abenteuer.kartenbau import INHALTE, lade, lade_moebel, platziere, pruefe, raster

MELDUNG = "steht auf Wand oder Wasser"


def test_kein_moebel_mit_dem_fuss_in_der_wand():
    moebel = lade_moebel()
    befunde = []
    for pfad in sorted((INHALTE / "szenen").glob("*.json")):
        szene = lade(pfad)
        gesetzt, _ = platziere(szene, moebel)
        alle = pruefe(raster(szene), gesetzt, [], szene.get("art") == "aussen", moebel)
        befunde += [f"{pfad.stem}: {b}" for b in alle if MELDUNG in b]
    assert befunde == [], "\n".join(befunde)
