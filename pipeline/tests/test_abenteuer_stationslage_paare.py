"""Zwei Sitzende auf einem Platz, auch Statisten der Szene (stationslage_paare.py).

Warum: Im Waschsalon von Cedar Creek verdeckte der Mann mit der Zeitung (Statist, Feld 3, 8) mittags
Jonah (Tagesablauf, Feld 3, 7) auf demselben Platz derselben Bank (Fund der Prüfrunde, 25.12.2026).
"""

from pipeline.abenteuer.stationslage import Station, karten_und_stationen
from pipeline.abenteuer.stationslage_geprueft import GEPRUEFT
from pipeline.abenteuer.stationslage_paare import OFFEN, alle_paare, doppelte, szenensitze
from pipeline.abenteuer.tagesablauf import lade

ZEITEN = {"arbeit": (6, 18), "nacht": (20, 6)}


class _Bank:
    """Eine Karte mit einer zwei Felder tiefen Bank: Jede Spalte ist ein Platz."""

    fassung = "probe"

    def __init__(self, *belebung: dict, figuren: tuple[dict, ...] = ()) -> None:
        self.szene = {"belebung": list(belebung), "figuren": list(figuren)}

    def sitzpunkt(self, st: Station) -> tuple[float, float, float]:
        return st.feld[0] * 16 + 8, 128, 0


def _statist(feld: list[int], **eigenschaften) -> dict:
    return {"name": "mann", "typ": "statist", "feld": feld, "eigenschaften": eigenschaften}


def _ablauf(von: int, bis: int, feld: tuple[int, int] = (3, 7)) -> dict:
    block = {"art": "freizeit", "von": von, "bis": bis, "karte": "probe", "feld": list(feld), "tut": "sitzt"}
    return {"jonah": {"bloecke": [block]}}


def _paare(bank: _Bank, ablaeufe: dict) -> list:
    return [p for p, _ in alle_paare({"probe": [bank]}, ablaeufe, {})]


def test_statist_auf_dem_nachbarfeld_desselben_platzes():
    mann = _statist([3, 8], sitzt="unten", wann="arbeit")
    assert _paare(_Bank(mann), _ablauf(12, 14)) == [("probe", "jonah", "mann")]
    # Zu einer anderen Stunde, auf einem anderen Platz oder im Stehen: kein Befund.
    assert _paare(_Bank(mann), _ablauf(19, 21)) == []
    assert _paare(_Bank(mann), _ablauf(12, 14, (5, 7))) == []
    assert _paare(_Bank(_statist([3, 8], wann="arbeit")), _ablauf(12, 14)) == []


def test_gleiches_feld_und_figur_ohne_tagesablauf_zaehlen():
    assert _paare(_Bank(_statist([3, 7], sitzt="unten")), _ablauf(12, 14)) == [("probe", "jonah", "mann")]
    sam = {"name": "sam", "feld": [3, 8], "sitzt": "unten"}
    assert _paare(_Bank(figuren=(sam,)), _ablauf(12, 14)) == [("probe", "jonah", "sam")]
    # Wer selbst einen Tagesablauf hat, sitzt nach diesem und nicht nach der Szene.
    jonah = {"name": "jonah", "feld": [3, 8], "sitzt": "unten"}
    assert _paare(_Bank(figuren=(jonah,)), _ablauf(12, 14)) == []


def test_stunden_der_statisten():
    nachts = _statist([1, 1], sitzt="links", wann="nacht")
    assert szenensitze({"belebung": [nachts]}, {}, ZEITEN) == [
        ("statist mann", (1, 1), "links", {20, 21, 22, 23, 0, 1, 2, 3, 4, 5})
    ]


def test_alle_karten_nur_bekannte_paare_und_die_liste_schrumpft():
    karten, _ = karten_und_stationen()
    ablaeufe = lade()
    assert [b.zeile() for b in doppelte(karten, ablaeufe, GEPRUEFT)] == []
    erledigt = OFFEN - {paar for paar, _ in alle_paare(karten, ablaeufe, GEPRUEFT)}
    assert erledigt == set(), "behoben: bitte aus OFFEN löschen"
