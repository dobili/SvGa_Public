"""Zeilen unter einem Szenenbild (pipeline/abenteuer/szenenbild.py, Befund des Autors 29.11.2026).

Geprüft: Die Regel wie in der App (Marke bis ``aus`` oder Knotenende), die Kennungen, und dass jede
Szenenbild-Marke der deutschen Dialoge ihr Bild im privaten Paket hat (nur mit ``SVGA_PRIVAT``).
"""

import os
from pathlib import Path

import pytest

from pipeline.abenteuer.bildpruefung import dateiname
from pipeline.abenteuer.szenenbild import kennungen, zeilennummern

HAUPT = Path(__file__).resolve().parents[2]
DIALOGE = HAUPT / "inhalte" / "abenteuer" / "dialoge" / "de"

BEISPIEL = """=== bus ===
Hinter euch hupt der Bus. #sprecher:erzaehler
Die Witwe. #sprecher:kettering #szenenbild:busfahrt
Sam schläft ein. #sprecher:erzaehler
* [Aus dem Fenster sehen]
    Die Zedern bleiben zurück. #sprecher:erzaehler
- Maple Falls. #sprecher:erzaehler #szenenbild:aus
Zu Hause. #sprecher:erzaehler
// #szenenbild:kommentar zählt nicht
=== nacht ===
#szenenbild:hotelzimmerNacht
Du wachst auf. #sprecher:erzaehler
=== morgen ===
Am Morgen. #sprecher:erzaehler
"""


def test_marke_bis_aus_und_bis_zum_knotenende() -> None:
    assert sorted(zeilennummern(BEISPIEL)) == [3, 4, 5, 6, 11, 12]


def test_kennungen_ohne_aus_und_kommentar() -> None:
    assert kennungen(BEISPIEL) == ["busfahrt", "hotelzimmerNacht"]


def test_busfahrt_am_ende_von_akt_1() -> None:
    """Der Befund selbst: Die Fahrt steht unter dem Bild, die Haltestelle davor nicht."""
    quelle = (DIALOGE / "cedar-creek-aussen.ink").read_text(encoding="utf-8")
    zeilen = quelle.splitlines()
    unter = zeilennummern(quelle)
    nummer = next(i for i, z in enumerate(zeilen, 1) if z.startswith("Sam schläft nach der dritten Kurve"))
    hupt = next(i for i, z in enumerate(zeilen, 1) if z.startswith("Hinter euch hupt der Bus"))
    assert nummer in unter
    assert hupt not in unter


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_jedes_szenenbild_liegt_im_paket() -> None:
    bilder = Path(os.environ["SVGA_PRIVAT"]) / "spiel" / "bilder"
    fehlend = sorted(
        {
            f"{ink.name}: {k}"
            for ink in DIALOGE.glob("*.ink")
            for k in kennungen(ink.read_text(encoding="utf-8"))
            if not (bilder / f"{dateiname(k)}.webp").is_file()
        }
    )
    assert fehlend == []
