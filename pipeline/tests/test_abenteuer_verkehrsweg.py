"""Dauertest und Einzeltests der Verkehrsprüfung (pipeline/abenteuer/verkehrsweg.py).

Warum: Wunsch des Autors (11.12.2026), vereinzelt Verkehr auf den Karten (Format von S4, Szenenfeld
``verkehr``). Jede Route liegt auf Straße oder Gleis, endet am Rand oder an Station und Sackgasse,
knickt je Ecke höchstens 45°; die Gegenspur liegt ebenfalls frei auf der Fahrbahn.
"""

from pipeline.abenteuer.verkehrsnetz import _nie_zugleich
from pipeline.abenteuer.verkehrsstau import laengster_abschnitt, staubefunde
from pipeline.abenteuer.verkehrsweg import alle_befunde, fahrspuren, gegenspur, routenfelder, sackgassenenden


def test_keine_befunde():
    """Alle Routen aller Szenen sind in Ordnung."""
    befunde = alle_befunde()
    assert befunde == [], "\n".join(befunde)


def test_gegenspur_wie_in_der_app():
    """Beispiel von S4 (verkehrsroute.ts gegenspur): rückwärts, an der Ecke Summe beider Normalen."""
    assert gegenspur([[0, 20], [39, 20], [39, 10]], 2) == [[37, 10], [37, 18], [0, 18]]


def test_routenfelder_schraeg_und_schiefer_abschnitt():
    felder, befunde = routenfelder([(0, 20), (3, 20), (5, 18)])
    assert felder == [(0, 20), (1, 20), (2, 20), (3, 20), (4, 19), (5, 18)] and befunde == []
    _, schief = routenfelder([(0, 0), (3, 1)])
    assert schief == ["Abschnitt (0, 0) → (3, 1) weder gerade noch 45°"]


def test_sackgasse_am_ende_der_fahrbahn_und_vor_sperre():
    strasse = {(x, 2) for x in range(8)}
    felder = [(x, 2) for x in range(3, 7)]
    assert sackgassenenden(felder, strasse, set()) == {(6, 2)}
    assert sackgassenenden(felder, strasse | {(8, 2), (9, 2)}, {(7, 2)}) == {(6, 2)}
    assert sackgassenenden([(x, 2) for x in range(4, 7)], {(x, 2) for x in range(12)}, set()) == set()


def test_bedingtes_objekt_sperrt_nur_zugleich():
    """Umzugs-LKW in Maple Falls (nicht ankunftGesehen) steht nie, wenn die Hauptstraße fährt."""
    assert _nie_zugleich("nicht ankunftGesehen", "ankunftGesehen")
    assert not _nie_zugleich("nicht ankunftGesehen", "nicht ankunftGesehen")
    assert not _nie_zugleich("ankunftGesehen", "ankunftGesehen")
    assert not _nie_zugleich("nicht ankunftGesehen", "")


def test_fahrzeugbilder_aus_dem_paket_und_zugkette(tmp_path, monkeypatch):
    """Bögen in spiel/fahrzeuge/<pkw|bus|zug>/ zählen, Abbiegebilder nicht; Zugketten am „+“ getrennt."""
    from pipeline.abenteuer.verkehrsweg import fahrzeugbilder, pruefe_eintrag

    for teil in ("zug/lok", "zug/personenwagen", "pkw/pkw_red", "pkw/pkw_red_abbiegen"):
        datei = tmp_path / "spiel" / "fahrzeuge" / f"{teil}.png"
        datei.parent.mkdir(parents=True, exist_ok=True)
        datei.write_bytes(b"")
    monkeypatch.setenv("SVGA_PRIVAT", str(tmp_path))
    bekannt = fahrzeugbilder()
    assert bekannt == {"lok", "personenwagen", "pkw_red"}
    netz = {
        "szene": {"raster": ["...."]},
        "katalog": {},
        "fahrbahn": set(),
        "gleis": set(),
        "ziele": set(),
        "bogen": set(),
    }
    netz |= {"groesse": (4, 1), "fahrzeuge": bekannt}
    eintrag = {"name": "z", "art": "zug", "route": [[0, 0], [3, 0]], "bilder": ["lok+gueterwagen"]}
    befunde = pruefe_eintrag(eintrag, netz)
    assert "Fahrzeugbild gueterwagen fehlt in spiel/fahrzeuge" in befunde
    assert not any("lok" in b for b in befunde)


def test_bogenecke_ist_kein_knick_und_halbmesser_begrenzt():
    """Ecke [x, y, r] (Format von S4): Kreisbogen statt Knick; r von 0 bis 20 Felder."""
    from pipeline.abenteuer.verkehrsweg import _knicke, bogenbefunde, bogenecken

    ecken = [[0, 5], [5, 5, 3.5], [5, 0]]
    felder, _ = routenfelder(ecken)
    assert _knicke(felder) != []
    assert _knicke(felder, frozenset(bogenecken(ecken))) == []
    assert bogenbefunde(ecken) == []
    assert bogenbefunde([[0, 5], [5, 5, 25], [5, 0]]) == ["Bogen an (5, 5): Halbmesser 25 nicht in 0 bis 20"]
    assert gegenspur(ecken, 2)[1] == [3, 3, 3.5]


def test_zug_blendet_vor_einem_bogen_aus():
    """Wunsch des Autors (12.12.2026): Zugenden direkt vor einem Gleisbogen zählen als Station."""
    from pipeline.abenteuer.verkehrsweg import bogenenden

    felder = [(56, y) for y in range(25, 11, -1)]
    assert bogenenden(felder, {(56, 26), (56, 8)}) == {(56, 25)}
    assert bogenenden(felder, {(56, 26), (56, 10)}) == {(56, 25), (56, 12)}
    assert bogenenden(felder, set()) == set()


def test_route_darf_nicht_wie_ein_ausloeser_heissen():
    """Port Delacroix, 12.12.2026: Route „wuestenzug“ neben dem Auslöser „wuestenzug“."""
    from pipeline.abenteuer.verkehrsweg import namensgleiche

    szene = {"ausloeser": [{"name": "wuestenzug", "feld": [3, 19]}], "verkehr": [{"name": "wuestenzug"}]}
    assert namensgleiche(szene) == ["Route wuestenzug heißt wie ein Objekt der Szene"]
    assert namensgleiche({"ausloeser": [], "verkehr": [{"name": "wuestenzugFahrt"}]}) == []


def test_halt_nur_auf_geradem_stueck():
    """Wunsch des Hauptchats 19.12.2026: Ein stehender Bus steht nie schräg (Cedar Creek)."""
    from pipeline.abenteuer.verkehrsweg import haltbefunde

    route = [[-4, 22], [29, 22], [33, 26], [42, 26], [44, 24]]
    assert haltbefunde({"art": "bus", "route": route, "halt": [35, 26]})
    assert haltbefunde({"art": "bus", "route": route, "halt": [37, 26]}) == []
    assert haltbefunde({"art": "bus", "route": route, "halt": [31, 24]})  # mitten in der Schräge
    # Am Kartenrand zählt die Ecke nicht, Züge prüft die Regel nicht.
    assert haltbefunde({"art": "fernbus", "route": [[-4, 22], [60, 22]], "halt": [-2, 22]}) == []
    assert haltbefunde({"art": "zug", "route": [[1, 13], [1, 62]], "halt": [1, 14]}) == []


def test_stau_laengs_und_stehend_aber_nicht_querend():
    """Campus Silicon Bay (24.12.2026): Ellis ging auf der Spur; wer nur quert, ist kein Befund."""
    strasse = {"verkehr": [{"name": "ufer", "route": [[0, 5], [30, 5]], "gegen": 2}]}
    assert set(fahrspuren(strasse)) == {"ufer", "ufer:gegen"}

    def statist(name: str, von: str, bis: str) -> dict:
        x, y = von.split(",")
        weg = {"von": von, "bis": bis}
        return {"name": name, "typ": "statist", "feld": [int(x), int(y)], "eigenschaften": weg}

    szene = strasse | {
        "figuren": [{"name": "trey", "feld": [7, 5]}, {"name": "kip", "feld": [7, 6]}],
        "belebung": [statist("ellis", "3,5", "20,5"), statist("querend", "9,1", "9,9")],
    }
    befunde = staubefunde("probe", szene, fahrspuren(szene), [("luis", (12, 3))])
    assert befunde == [
        "probe ufer: trey steht auf der Fahrspur bei (7, 5)",
        "probe ufer: ellis geht 18 Felder auf der Fahrspur entlang",
        "probe ufer:gegen: luis steht auf der Fahrspur bei (12, 3)",
    ]
    assert laengster_abschnitt([(0, 0), (0, 1), (0, 2)], {(0, 1)}) == 1
