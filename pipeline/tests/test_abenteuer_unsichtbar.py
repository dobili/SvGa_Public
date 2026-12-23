"""Dauertest: Einträge, die im Spiel nie zu sehen sind (``pipeline/abenteuer/unsichtbar.py``).

Warum: Die Zettel am Brett der Fähre und das Funkgerät im Fenster des Diners lagen unsichtbar unter
Kajüte und Speisewagen, obwohl der Text sie nennt (Auftrag des Hauptchats, 23.12.2026).
"""

import json
import os
from pathlib import Path

import pytest

pytest.importorskip("PIL.Image")
if not os.environ.get("SVGA_PRIVAT"):
    pytest.skip("braucht das private Paket (SVGA_PRIVAT)", allow_module_level=True)

from pipeline.abenteuer.annaeherung import SZENEN, Bilder  # noqa: E402
from pipeline.abenteuer.moebelliste import lade_moebel  # noqa: E402
from pipeline.abenteuer.unsichtbar import pruefe, pruefe_szene  # noqa: E402
from pipeline.abenteuer.unsichtbar_geprueft import OFFEN  # noqa: E402

PRIVAT = Path(os.environ.get("SVGA_PRIVAT", "."))
OFFEN_HOECHSTENS = 5  # darf nur sinken


def test_keine_unsichtbaren_gegenstaende():
    assert [b.text() for b in pruefe(PRIVAT)] == []


def test_offene_liste_waechst_nicht():
    assert len(OFFEN) <= OFFEN_HOECHSTENS


def test_findet_die_zettel_unter_der_kajuete():
    # Der alte Stand der Fähre: Ebene 12 lag unter der Sortierlinie der Kajüte.
    name = "weg-silicon-delacroix-faehre"
    szene = json.loads((SZENEN / f"{name}.json").read_text(encoding="utf-8"))
    tafel = next(o for o in szene["objekte"] if o["moebel"] == "sd12BrettGerahmt")
    tafel["ebene"] = 12
    katalog = lade_moebel()
    befunde = pruefe_szene(name, szene, katalog, Bilder(PRIVAT, katalog))
    assert [(b.bild, b.decker) for b in befunde] == [("sd12BrettGerahmt", "sd12Kajuete")]
