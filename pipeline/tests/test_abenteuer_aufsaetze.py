"""Tests der Aufsätze flacher Bilder (pipeline/abenteuer/aufsaetze.py, KARTENREGELN 10.95).

Fall aus dem Spiel (Befund des Autors, 2.12.2026, Foto): Der Held stand im Park von Maple Falls auf
Mast und Brett des Basketballkorbs und wurde darüber gezeichnet; die Körbe gehören zum flachen Bild
des Spielfelds (mf6Basketballplatz). Seitdem liegen sie als eigene Bilder darüber.
"""

import json

from pipeline.abenteuer.aufsaetze import fehlende
from pipeline.abenteuer.deckrahmen import lade as lade_rahmen
from pipeline.abenteuer.kartenbau import INHALTE, platziere
from pipeline.abenteuer.konturkollision_tiefe import pruefe_szene
from pipeline.abenteuer.moebelliste import lade_moebel

PLATZ = "mf6Basketballplatz"


def _szene(name: str) -> dict:
    return json.loads((INHALTE / "szenen" / f"{name}.json").read_text(encoding="utf-8"))


def test_koerbe_stehen_auf_ihren_pixeln_ueber_dem_platz():
    """Beide Körbe liegen genau auf Platz plus Versatz; ohne einen meldet die Prüfung ihn."""
    moebel = lade_moebel()
    szene = _szene("maple-falls-park")
    assert fehlende(platziere(szene, moebel)[0], moebel) == []
    ohne = {**szene, "objekte": [e for e in szene["objekte"] if e["moebel"] != "mf6BasketballkorbRechts"]}
    assert fehlende(platziere(ohne, moebel)[0], moebel) == [(PLATZ, "mf6BasketballkorbRechts", (12, 22))]


def test_verrutschter_korb_ist_ein_befund_der_z_pruefung():
    """Ein Pixel daneben gilt als fehlend: Der Korb deckte sonst den gemalten Korb nicht genau."""
    moebel = lade_moebel()
    szene = _szene("maple-falls-park")
    objekte = [
        {**e, "versatz": [1, 8]} if e["moebel"] == "mf6BasketballkorbLinks" else e for e in szene["objekte"]
    ]
    befunde = pruefe_szene("maple-falls-park", {**szene, "objekte": objekte}, moebel, lade_rahmen())
    assert [(b.name, b.art) for b in befunde] == [(f"{PLATZ} (mf6BasketballkorbLinks)", "aufsatz")]


def test_ohne_aufsaetze_findet_die_z_pruefung_den_korb():
    """Schärfung (2.12.2026): Das Spielfeld war als „am Boden“ ausgenommen und verbarg den Korb.
    Ohne Aufsätze im Katalog und ohne die Körbe liegt das aufrechte Bild (Art sport) wieder flach
    unter dem Helden, der dahinter steht: Befund „dahinter“."""
    moebel = lade_moebel()
    moebel[PLATZ] = {k: v for k, v in moebel[PLATZ].items() if k != "aufsaetze"}
    szene = _szene("maple-falls-park")
    szene["objekte"] = [e for e in szene["objekte"] if not e["moebel"].startswith("mf6Basketballkorb")]
    befunde = pruefe_szene("maple-falls-park", szene, moebel, lade_rahmen())
    assert (PLATZ, "dahinter") in [(b.name, b.art) for b in befunde]
