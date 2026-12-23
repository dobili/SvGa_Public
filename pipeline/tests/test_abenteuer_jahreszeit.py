"""Dauertest der Jahreszeiten (pipeline/abenteuer/jahreszeit.py, RO53.5 vom 24.11.2026).

Warum: Winter ohne Schnee im Süden, Schnee nur im Norden und in den Bergen, kein Sprung vom Schnee in
den Sommer an einer Kartengrenze. Ohne privates Paket, außer dem Test auf fehlende Bilder.
"""

import json
import os
from pathlib import Path

import pytest

from pipeline.abenteuer import jahreszeit as J


def test_keine_befunde():
    befunde = J.pruefe()
    assert befunde == [], befunde[:5]


def test_raststaette_und_glasbruecke_sind_nachbarn():
    orte = J.json.loads((J.INHALTE / "orte.json").read_text(encoding="utf-8"))
    paare = J.nachbarn(orte, J.lade_szenen())
    assert ("wegIronwoodSilicon.glasbruecke", "wegIronwoodSilicon.raststaette") in paare
    # Die Busfahrt von Ironwood zur Raststätte ist kein Ausgang am Rand.
    assert ("ironwood.aussen", "wegIronwoodSilicon.raststaette") not in paare


def test_sprung_wird_gemeldet(monkeypatch):
    szenen = J.lade_szenen()
    rast = "weg-ironwood-silicon-raststaette"
    szenen[rast] = {**szenen[rast], "jahreszeit": "winter"}
    szenen["weg-ironwood-silicon-glasbruecke"] = {
        k: v for k, v in szenen["weg-ironwood-silicon-glasbruecke"].items() if k != "jahreszeit"
    }
    monkeypatch.setattr(J, "lade_szenen", lambda: szenen)
    befunde = J.pruefe()
    assert any("Sprung" in b for b in befunde)
    assert any("nicht im Norden" in b for b in befunde)


def test_riverton_und_kanalweg_sind_nachbarn():
    """Ausgänge ohne ``karte`` in orte.json zählen auf der Karte, deren Szene sie hat (P6 Akt 2)."""
    paare = J.nachbarn(J.lade_orte(), J.lade_szenen())
    assert ("riverton.aussen", "wegRivertonIronwood.kanalweg") in paare
    assert ("ironwood.aussen", "wegRivertonIronwood.bruecke") in paare


def test_erster_schnee_nach_dem_kauf_im_ganzen_norden():
    """Spieltest P6: Riverton im Schnee, Kanalweg, Brücke und Ironwood zur selben Zeit grün."""
    szenen, eintraege = J.lade_szenen(), J.karteneintraege(J.lade_orte())
    for karte in ("riverton.aussen", "wegRivertonIronwood.kanalweg", "wegRivertonIronwood.bruecke",
                  "ironwood.aussen"):  # fmt: skip
        zeiten = {(st, z) for st, _, z in J.zeitpunkte(eintraege[karte], szenen)}
        assert ("Wintereinbruch und Akt 3", "winter") in zeiten, karte
        assert ("Akt 2 nach der Nadel in Ironwood", "winter") not in zeiten, karte
        assert ("Akt 4 und Finale", "winter") not in zeiten, karte


def test_sprung_zur_selben_zeit_wird_gemeldet(monkeypatch):
    """Schnee in einer Fassung neben Sommer in der Nachbarkarte zum selben Stand fällt auf."""
    orte = J.lade_orte()
    for ort in orte["orte"]:
        for karte in ort["karten"]:
            if karte["kennung"] == "wegRivertonIronwood.kanalweg":
                del karte["jahreszeit_zustaende"]
    monkeypatch.setattr(J, "lade_orte", lambda: orte)
    befunde = J.pruefe()
    assert any(b.startswith("Wintereinbruch und Akt 3: riverton.aussen") and "Sprung" in b for b in befunde)


def test_alternative_hintergruende():
    """kartenbild.py zeichnet je Fassung im Winter einen eigenen Hintergrund."""
    alternativen = J.alternativen()
    assert alternativen["riverton-aussen-tische-kaputt"] == {"winter"}
    assert alternativen["weg-cedar-riverton-bahndamm"] == {"winter_mild"}
    szene = J.fuer_jahreszeit(
        {"objekte": [{"moebel": "wc5Wildblumen"}, {"moebel": "rv9PfuetzeKlein"}]}, "winter"
    )
    assert szene == {"objekte": [], "jahreszeit": "winter", "belebung": []}
    # Bahndamm (22.12.2026): Löwenzahn und Kürbisfeld fehlen nur in der Winterfassung, Ware im Korb bleibt
    feld = [{"moebel": m} for m in ("wc5Loewenzahn", "n1Kuerbis", "iw8KorbKuerbis")]
    assert J.fuer_jahreszeit({"objekte": feld}, "winter_mild")["objekte"] == [{"moebel": "iw8KorbKuerbis"}]
    assert J.fuer_jahreszeit({"objekte": feld}, "herbst")["objekte"] == feld
    rosen = {"objekte": [{"moebel": "mf27Seerose1"}]}  # Schneehauben auf offenem Wasser (22.12.2026)
    assert J.fuer_jahreszeit(rosen, "winter")["objekte"] == []
    assert J.fuer_jahreszeit(rosen, "herbst")["objekte"] == rosen["objekte"]


def test_ruhende_tiere_im_winter():
    """Spieltest 8.12.2026: Libellen im Schneetreiben am Kanalweg. Im Winter (mit und ohne Schnee)
    bleiben Sommertiere fort, im Herbst nicht; die App rechnet gleich (kartenjahreszeit.ts)."""
    belebung = [{"name": "libellen", "typ": "tier"}, {"name": "enten", "typ": "tier"}]
    for zeit, namen in (("winter", ["enten"]), ("winter_mild", ["enten"]), ("herbst", ["libellen", "enten"])):
        szene = J.fuer_jahreszeit({"objekte": [], "belebung": belebung}, zeit)
        assert [b["name"] for b in szene["belebung"]] == namen
    kanalweg = json.loads((J.SZENEN / "weg-riverton-ironwood-1.json").read_text(encoding="utf-8"))
    assert "libellen" in [b["name"] for b in kanalweg["belebung"]]
    assert "libellen" not in [b["name"] for b in J.fuer_jahreszeit(kanalweg, "winter")["belebung"]]


def test_feste_winterszenen_ohne_blumen_pfuetzen_und_sommertiere():
    """Dauertest: Szenen mit fester Jahreszeit (Eigenschaft ``jahreszeit``) tragen nichts, was nicht in
    den Winter gehört (winter.winterbefunde: Blumen, Pilze, Pfützen im Schnee, ruhende Tiere)."""
    from pipeline.abenteuer.winter import winterbefunde

    befunde = [f"{n}: {b}" for n, s in J.lade_szenen().items() for b in winterbefunde(s)]
    assert befunde == []


def test_wetterwoerter():
    """Wetterwörter der Dialoge an Orten mit wechselndem Wetter haben eine Fassung je Wetter."""
    from pipeline.abenteuer import jahreszeit_wetter as W

    assert W.pruefe() == []
    assert W.wetter_je_ort()["riverton"] == {"regen", "schnee"}


def test_schnee_wo_nie_schnee_liegt(tmp_path):
    """Raststätte vor Silicon Bay (Probelauf Akt 2, 23.12.2026): „Schnee auf der Düne“ über Sand."""
    from pipeline.abenteuer import jahreszeit_wetter as W

    pfad = tmp_path / "ambrose-blick.ink"
    pfad.write_text(
        "=== sueden ===\nSchnee auf der Düne. #sprecher:ambrose\n=== norden ===\nSchnee auf dem Dach.\n",
        encoding="utf-8",
    )
    wetter = {"sueden": {"trocken"}, "norden": {"schnee", "trocken"}}
    befunde = W._schneezeilen(pfad, wetter.get)
    assert len(befunde) == 1 and "(sueden)" in befunde[0]
    assert W.SOMMERWORT.search("Die grünen Kronen der Ahorne")


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_jede_fassung_hat_in_ihrer_jahreszeit_ein_bild():
    assert J.fehlende_bilder(Path(os.environ["SVGA_PRIVAT"])) == []


def test_fehlendes_jahreszeitbild_wird_gemeldet(tmp_path):
    # Leeres Paket: Der Winterhintergrund von Riverton fehlt, mit dem Stand, der ihn braucht.
    befunde = J.fehlende_bilder(tmp_path)
    assert "riverton.aussen-tische-kaputt.winter.png fehlt: Wintereinbruch und Akt 3" in befunde
