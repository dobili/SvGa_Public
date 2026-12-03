"""Dauertest: Gegenstände ``auf`` einer Unterlage liegen in der App über ihr (heldtiefe.auflagetiefe).

Warum (Sichtprüfung 30.11.2026): Schilder, Körbe und Teller lagen hinter ihrer Unterlage, weil der
Kartenbau die Tiefe der Karte + 1 nahm, die App die Unterlage aber nach ihrer Sortierlinie zeichnet
(zeichentiefe.ts). Geprüft wird jede Szene mit der Rechnung der App (``heldtiefe.bildteile``, gegen
die App geprüft in heldtiefe.faelle.json): Tiefe der Auflage größer als jede Tiefe der Unterlage und
nicht die eigene Vorgabe (die App rechnete sie sonst neu, ``moebeltiefe``), aber weniger als ``KNAPP``
darüber: Eine Figur vor der Unterlage hebt die App um ``KNAPP`` über sie und liegt so auch vor der
Auflage (objektgruppen.py, Wunsch des Autors 3.12.2026: Kaffeemaschine deckte den Kopf). Eine Ebene am
Eintrag (Karteneditor, etwa der Teller mit ``ebene: -1`` im Diner) zieht der Test ab.
"""

from pathlib import Path

from pipeline.abenteuer.heldtiefe import KNAPP, _enthaelt, auflagetiefe, bildteile, in_welt, vorgabe
from pipeline.abenteuer.kartenbau import lade, platziere
from pipeline.abenteuer.moebelliste import lade_moebel

SZENEN = Path(__file__).parents[2] / "inhalte/abenteuer/szenen"


def _zu_tief(pfad: Path, moebel: dict) -> list[str]:
    """Auflagen einer Szene, die die App unter oder auf die Höhe ihrer Unterlage legt."""
    szene = lade(pfad)
    gesetzt = {s["id"]: s for s in platziere(szene, moebel)[0]}
    funde = []
    for nummer, eintrag in enumerate(szene.get("objekte", [])):
        auflage = gesetzt.get(eintrag.get("id", f"{eintrag['moebel']}@{nummer}"))
        basis = gesetzt.get(eintrag.get("auf", ""))
        if not auflage or not basis:
            continue
        # Nur die Bildteile unter dem Fuß der Auflage zählen (Theke der Glücksradbude, nicht ihr Dach).
        fuss = (auflage["x"] + auflage["breite"] / 2, auflage["y"] + auflage["hoehe"] - 1)
        teile = bildteile(basis, moebel[basis["name"]])
        unter_fuss = [t for t in teile if _enthaelt(in_welt(basis, t), fuss)] or teile
        unterlage = max(t.tiefe for t in unter_fuss)
        # Eine Ebene am Eintrag (Karteneditor) ist der Wille des Autors und zählt nicht mit.
        eigene = auflage["tiefe"] - eintrag.get("ebene", 0)
        zu_hoch = eigene - unterlage >= KNAPP
        if eigene <= unterlage or zu_hoch or auflage["tiefe"] == vorgabe(auflage):
            funde.append(
                f"{pfad.name}: {auflage['name']} ({auflage['tiefe']}) auf {basis['name']} ({unterlage})"
            )
    return funde


def test_auflagen_liegen_ueber_der_unterlage() -> None:
    moebel = lade_moebel()
    funde = [f for p in sorted(SZENEN.rglob("*.json")) for f in _zu_tief(p, moebel)]
    assert funde == []


def test_auflage_ueber_der_sortierlinie() -> None:
    """Pfosten auf y 100, Bild 48 hoch, Sortierlinie 46: Die App zeichnet ihn mit 146, nicht 140."""
    pfosten = {"name": "p", "x": 0, "y": 100, "breite": 16, "hoehe": 48, "tiefe": 140}
    assert auflagetiefe(pfosten, {"sortierlinie": 46}, 200) == 146.001
    assert auflagetiefe(pfosten, {}, 200) == 140.001  # ohne Linie: Regel der Maske/Unterkante
    assert auflagetiefe(pfosten, {}, 140.001) == 140.002  # eigene Vorgabe vermeiden
