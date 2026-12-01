"""Auftragslogik der Questschritte: Ziel nicht in Sicht des Auftraggebers, Bote nicht überflüssig.

Warum: Befund des Autors (1.12.2026): Im Stadtpark sollte der Held ein Brett suchen, das neben
seinem Besitzer auf der Bank lag. ``pipeline/abenteuer/auftragslogik.py`` prüft alle Questschritte.
"""

from pipeline.abenteuer.ansprechziel import Ziel
from pipeline.abenteuer.auftragslogik import Schritt, Welt, abstand, in_sicht, main, pruefe, pruefe_schritt


def test_keine_befunde():
    befunde, _ = pruefe()
    assert befunde == []


def test_jede_ausnahme_wird_gebraucht(monkeypatch):
    from pipeline.abenteuer import auftragslogik

    ausnahmen = dict(auftragslogik.GEPRUEFT)
    monkeypatch.setattr(auftragslogik, "GEPRUEFT", {})
    befunde, _ = auftragslogik.pruefe()
    assert {b.split()[1].rstrip(":") for b in befunde} == set(ausnahmen)


def test_aufruf_ohne_befund(capsys):
    assert main([]) == 0
    assert capsys.readouterr().out.strip().endswith("0 Befunde")


def test_sicht_und_abstand():
    assert in_sicht((3, 12), (4, 12))
    assert in_sicht((3, 12), (10, 14))  # quer: 7 Spalten zur Seite
    assert not in_sicht((3, 12), (22, 24))
    assert abstand((3, 12), (4, 13)) == 1


class _OhneDialoge:
    def eigner(self, knoten: str) -> list[str]:
        return []


def _park(brettfeld: list[int]) -> Welt:
    """Der alte Park (Stand 30.11.2026): Brett auf Abernathys eigener Bank, oder verlegt."""
    szene = {
        "karte": "mapleFalls.park",
        "figuren": [{"name": "abernathy", "feld": [3, 12]}],
        "ausloeser": [{"name": "parkbank", "feld": brettfeld}],
    }
    orte = [{"kennung": "mapleFalls", "karten": [], "figuren": [{"kennung": "mapleFalls.abernathy"}]}]
    daten = {"orte": orte, "quests": [], "runden": [], "begegnungen": []}
    return Welt(daten, {"mapleFalls.park": [szene]}, {}, {}, _OhneDialoge())


def test_brett_neben_dem_besitzer_ist_ein_befund():
    schritt = Schritt(
        "mapleFalls.verlorenesBrett#0",
        "Die Parkbank suchen, auf der jemand ein Brett vergessen hat.",
        Ziel("x", "abernathy", ort="mapleFalls"),
        [Ziel("x", "parkbank", karte="mapleFalls.park")],
    )
    befunde, _ = pruefe_schritt(schritt, _park([4, 12]))
    assert len(befunde) == 1 and befunde[0].startswith("suche")
    assert pruefe_schritt(schritt, _park([22, 24]))[0] == []
