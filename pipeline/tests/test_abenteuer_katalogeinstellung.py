"""Tests für pipeline/abenteuer/katalogeinstellung.py: Jedes neue oder Gemini-Bild im Katalog hat
Kollision und Tiefe eingestellt (Wunsch des Autors, 2.12.2026). Kleine Kunstdaten für die Regeln,
dazu der Dauertest „0 Befunde“ über den ganzen Katalog (ohne private Bilder)."""

from pipeline.abenteuer.katalogeinstellung import AUSNAHMEN, befunde_eines, pruefe
from pipeline.abenteuer.moebelliste import lade_moebel

BAUM = {"breite": 32, "hoehe": 64, "kollision": True, "art": "baum"}
FEIN = ["........"] * 14 + ["..###...", "..###..."]


def test_baum_ohne_sperre_und_linie_hat_zwei_befunde():
    assert befunde_eines(BAUM, ["feld"]) == ["Sperre fehlt", "Sortierlinie fehlt"]


def test_baum_mit_sperre_und_linie_ist_eingestellt():
    assert befunde_eines({**BAUM, "maske_fein": FEIN, "sortierlinie": 58}, ["feld"]) == []


def test_leere_sperre_braucht_einen_grund():
    leer = {**BAUM, "maske_fein": ["........"] * 16, "sortierlinie": 58}
    assert befunde_eines(leer, ["feld"]) == ["Sperre leer"]
    assert befunde_eines({**leer, "maske_fein_von_hand": "Grund"}, ["feld"]) == []


def test_flaches_bild_braucht_die_bodenebene():
    pfuetze = {"breite": 32, "hoehe": 32, "kollision": False, "art": "deko"}
    assert befunde_eines(pfuetze, ["feld"]) == ["Ebene fehlt"]
    assert befunde_eines({**pfuetze, "ebene": "boden"}, ["feld"]) == []
    # An der Wand oder auf einer Unterlage liegt es nicht am Boden.
    assert befunde_eines(pfuetze, ["wand", "auf"]) == []
    # Noch in keiner Karte: trotzdem einstellen.
    assert befunde_eines(pfuetze, []) == ["Ebene fehlt"]
    # Begehbar mit Grund (Campingstuhl mit Sitzendem) und Bodenkacheln sind bewusst flach.
    assert befunde_eines({**pfuetze, "begehbar": True, "begehbar_grund": "Figur sitzt"}, ["feld"]) == []
    assert befunde_eines({**pfuetze, "art": "boden_teil"}, []) == []


def test_bild_nur_auf_unterlagen_braucht_keine_sperre():
    assert befunde_eines(BAUM, ["auf", "auf"]) == []


def test_ausnahmen_haben_einen_grund():
    assert all(len(grund) > 20 for grund in AUSNAHMEN.values())


def test_alle_neuen_und_gemini_eintraege_sind_eingestellt():
    assert pruefe() == {}


def test_teilbereiche_liegen_im_bild():
    # Grüne Blockhütte (2.1.2027): Der Katalog sagte 80 hoch, das Bild war 93. Die App schneidet ein Bild
    # mit Teilbereichen nach dem Katalogmaß zu, deshalb fehlte überall der Holzstapel vor der Wand.
    draussen = [
        f"{name}: {bereich['rechteck']}"
        for name, e in lade_moebel().items()
        for bereich in e.get("teilbereiche", [])
        if bereich["rechteck"][2] > e["breite"] or bereich["rechteck"][3] > e["hoehe"]
    ]
    assert draussen == []
