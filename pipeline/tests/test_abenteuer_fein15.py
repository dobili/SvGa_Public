"""Dauertest fein 1,5: Gemini-Teile des Katalogs in 1,5-facher Auflösung.

Warum: Entscheidung des Autors 10.12.2026 abends: Alle Gemini-Teile bekommen eine feine Fassung
(`quelle_fein`, `fein: 1.5`), damit sie neben den Figuren nicht grob wirken. `quelle` bleibt das
1×-Bild für Prüfungen, Editor und Vorschau; `breite` und `hoehe` bleiben Spielpixel.

Die Umstellung läuft in Teilschritten (Rohbild-Fälle, Grenzfälle, Schilder, Flutfassungen,
Neubestellungen nach der Entscheidung des Autors). Deshalb zählt der Test die Katalogeinträge mit
Gemini-Bild ohne feine Fassung; seit 12.12.2026 steht jeder mit Grund in
inhalte/abenteuer/katalog_korrekturen/ohne_feinfassung.json (vorher nur eine Obergrenze).
Handzeichnungen in der Gemini-Liste (Wert „von Hand gezeichnet“) zählen nicht.

Mit SVGA_PRIVAT prüft der zweite Test die Bildmaße: Die feine Fassung misst 1,5 × die Spielmaße,
bei ungeraden Maßen 1,5 × (Maß + 1), damit die Kanten Vielfache von 3 bleiben (Hinweis S4).

Farbe (Befund des Autors 11.12.2026: „Häufig sind die Farben bei der 1,5-Fassung viel blasser, weniger
knallig, passt nicht zu unserem Stil“): Mit SVGA_PRIVAT weichen mittlere HSV-Sättigung und -Helligkeit
der deckenden Pixel jeder feinen Fassung (alle `quelle_fein`, auch fein 2) höchstens FARBE_TOLERANZ
von der Spielfassung ab (privat werkzeuge/fein15_farben.py gleicht an). Ausreißer höchstens
FARBE_OBERGRENZE, sinkt nur; Ausnahmen mit Grund in FARBE_AUSNAHMEN.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path

import pytest

from pipeline.abenteuer.moebelliste import lade_moebel

WURZEL = Path(__file__).resolve().parents[2]
GEMINI = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "gemini_bilder.json"
FEIN = 1.5
# Gemini-Einträge ohne feine Fassung, je mit Grund (Auftrag „alles Offene beheben“, 12.12.2026).
OHNE_FEIN = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "ohne_feinfassung.json"
# Wahl des Autors 11.12.2026 (Mappe 2): diese Teile bleiben 1× (Bildname ohne Endung).
# Kaffeekiosk, Lattentor offen und Waschanlage: Gemini-Neuzeichnung auf der Prüfseite „heute lassen“.
WAHL_ALT = {
    "acker_11x18",
    "acker_gemini",
    "altstadt_gelato",
    "by9HuetteKrebs",
    "faehrhaus_see",
    "fahrkartenschalter_fenster",
    "fassade_schmiede",
    "felsbogen_rot",
    "gluecksrad_bude",
    "kaffeekiosk_holz",
    "kantine_breit",
    "kasse_apfelstand",
    "lattentor_offen",
    "luke_zu",
    "motel_lodge",
    "pd18MusikhausRuine",
    "rampe_bergstrasse",
    "schleusentor_offen_breit",
    "schleusentor_zu_breit",
    "tankstelle_waschanlage_tuer",
    "wohnhaus_giebel_gruen",
}
WAHL_GRUND = "Wahl des Autors 11.12."
DECKUNG_MIN = 0.9
DECKUNG_FUSS = 4
DECKUNG_ALPHA = 128
DECKUNG_OBERGRENZE = 0
# Bewusst anderes Motiv; Kollision passt trotzdem (ohne Kollision oder Fuß deckungsgleich), 11.12.2026
DECKUNG_AUSNAHMEN = {
    "spiel/eigene/f15/gartentor_eisen_zu.png": "Freigabe des Autors (anderes Tor), Kollision nur am Fuß",
    "spiel/eigene/f15/kreidezeichnung_platz.png": "neu gezeichnet (Wahl Gemini), Bodenbild ohne Kollision",
    "spiel/eigene/f15/instrumentenwand.png": "neu gezeichnet (Wahl Gemini), Wandbild ohne Kollision",
}
# Nur gleiches Asset (Vorgabe des Autors 11.12.2026): feine Fassungen mit anderem Aussehen nur mit
# ausdrücklicher Freigabe, hier mit Fundstelle. Sichtprobe aller Paare: privat arbeit/fein15/gleichheit.md.
MOTIV_FREIGABEN = {
    "spiel/eigene/f15/altstadt_tackle.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/dach_solarfeld.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/fassade_mietstall.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/garage_rolltor.png": "Befund 3 (10.12.) und Mappe 2",
    "spiel/eigene/f15/gartentor_eisen_zu.png": "Autor 11.12.2026, Mappe 2 (anderes Tor gewollt)",
    "spiel/eigene/f15/gipfelkarten.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/instrumentenwand.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/kreidezeichnung_platz.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/oelfaesser.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/saloon_fassade_abgesackt.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/seefaehre_gemini.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
    "spiel/eigene/f15/turniertafel_gross.png": "Mappe 2, Wahl „gemini“ (11.12.2026)",
}
FARBE_TOLERANZ = 0.03
FARBE_OBERGRENZE = 0
# Feine Fassungen, deren Mittelwerte aus Formgründen abweichen (Sichtprüfung 11.12.2026):
DUENN = "dünner Rahmen statt schwarzer 1×-Kontur: heller, nicht blasser"
FARBE_AUSNAHMEN = {
    "spiel/eigene/fahrrad_juno_fein.png": DUENN,
    "spiel/eigene/fahrrad_kopfueber_fein.png": DUENN,
    "spiel/eigene/fahrrad_steht_fein.png": DUENN,
    "spiel/eigene/lieferrad_fein.png": DUENN,
    "spiel/eigene/faehre_feuerloescher_f15.png": "Sättigung +0,031: kräftiger, nicht blasser; kleine Palette",
    "spiel/eigene/heizluefter_keller_fein.png": "glühende Heizspirale; angeglichen würde sie grau",
}


def gemini_bilder() -> set[str]:
    """Bildpfade der Gemini-Liste, die ein Werkzeug erzeugt (ohne Handzeichnungen)."""
    liste = json.loads(GEMINI.read_text(encoding="utf-8"))
    return {pfad for pfad, herkunft in liste.items() if herkunft != "von Hand gezeichnet"}


def ohne_feine_fassung() -> list[str]:
    """Katalogeinträge mit Gemini-Bild als `quelle` und ohne `fein`."""
    bilder = gemini_bilder()
    return sorted(
        n
        for n, e in lade_moebel().items()
        if e.get("quelle") in bilder and "fein" not in e and Path(e["quelle"]).stem not in WAHL_ALT
    )


# Wahl des Autors 12.12.2026 (Mappe 3): Gemini bis 1,5-fach; Ausnahmen 2× und 2,5× nur nach der Liste der
# Mappe (privat arbeit/fein2/wahl_mappe3.json). Die Zahl der Einträge mit feinerer Fassung steht hier fest,
# damit keine Ausnahme ohne Wahl hinzukommt.
# Dazu die Gemini-Neuzeichnungen der selbstgezeichneten Bilder (Wahl des Autors 14.12.2026, privat
# arbeit/gemini-neu-1412-einbau.json): 64 aus Runde 1 mit fein 2, 96 aus Runde 2 mit fein 2,5, dazu vier
# Bretter, die dieselbe Datei teilen (alle Bretter neu, Wunsch des Autors 14.12.2026). Dazu der Stein ohne
# Namen in Ghost Town mit fein 2,5 (Wahl des Autors 16.12.2026, Variante B der Mappe privat
# arbeit/grabstein-1512). Dazu der Kioskwagen im Park mit fein 2 (Befund B15 des Autors 18.12.2026:
# halb so groß, das 64-px-Bild ist jetzt die feine Fassung). Dazu die drei Tribünenblöcke ca28 fürs Finale
# mit fein 2,5 (Befund B13, Bildwunsch S2 18.12.2026). Dazu nach der Wahl des Autors (Mappe B21/B11/B23,
# 18.12.2026) die beiden Prellböcke und der U-Bahn-Eingang mit fein 2,5. Dazu nach der Wahl des Autors
# (Mappe Marktstände, 18.12.2026 abends) die beiden Marktstände und der Obstkarren mit fein 2,5. Dazu der
# Schaukasten im Museum Ironwood ohne den Glasfunken (23.12.2026): dasselbe gewählte Bild, nur der Funke
# fehlt, also keine neue Bildwahl (Hauptchat, 23.12.2026). Dazu der Klapptisch des Testteams mit fein 2
# (Befund des Autors 23.12.2026: „Der Tisch ist zu pixelig“, Tausch über den Hauptchat freigegeben). Dazu mit
# fein 2,5 die drei Dosenpokale und die zwei Kartons in Slicks Wohnwagen (Befunde des Autors 23.12.2026).
# Dazu mit fein 2,5 die drei Räder von Carla und Juno auf der Birch Lane, bisher fein 2: dasselbe Bild, so
# klein wie das gefahrene Rad (Freigabe des Autors 23.12.2026); Räder von Erwachsenen bleiben größer.
# Dazu mit fein 2 Bühne im Finale, Gedenktafel Odum, Festbühne im Aufbau und Kiste mit Märchenfiguren: Die
# feine Fassung derselben Bilder hat der Autor auf den Blättern grobe Bilder freigegeben (23.12.2026).
# Dazu mit fein 2,5 die neu gezeichneten Kakteen (drei Bilder, acht Einträge) und die Innentür aus Holz
# (zu, Durchgang, offen), dazu die Holztür in der Südwand (acht Einträge) und die gläserne Schiebetür (zu,
# zwei Zwischenbilder, offen): Paket B der groben Bilder, Freigabe des Autors 23.12.2026. Der blühende
# Kaktus in Ghost Town (bisher fein 2) zeigt seither dasselbe Bild (Hauptchat, 23.12.2026).
# Dazu mit fein 2,5 die übrigen groben Bilder aus Paket B (Glastüren und helle Türen nach Süden, Nischenbank,
# Durchreiche, Theken, Loren, Granitquader, Abhangtreppe, Gondel, Lieferroboter, Münzfernglas, Zuschauerbank,
# Leiterwagen) und mit fein 2 der Schachautomat (Freigabe des Autors 23.12.2026, Südtüren 24.12.2026).
# Seit 26.12.2026 ohne Absperrbock mit gemaltem Schnee und ohne die zweite Weizenart, dazu das breite
# Turmschild in Silicon Bay (dieselbe Zeichnung wie das schmale).
AUSNAHMEN_FEINER = {2.0: 108, 2.5: 183}
# Einträge mit fein 1.5 (Gebäude, Teile der Wahl „heute“ mit 1,5-Fassung; dazu die vier Hütten Summit
# City, 12.12.2026 abends; dazu die zwei kahlen Birken am Bahndamm, 22.12.2026, und vier kahle
# Bäume für die Schneekarten, 23.12.2026); steht fest wie oben.
# Ein Eintrag mit 1,5 hat seit dem 14.12.2026 eine Neuzeichnung mit 2,5; dazu kam am 23.12.2026 das
# Wärterhaus im Epilog (wr12WaerterhausOffen, gleiche Dichte wie das vernagelte). Am 25.12.2026
# kamen die größere Fabrikruine und der neue Kutter am Kanalweg dazu (Befunde des Autors: Maßstab zu klein,
# zu grob verpixelt), dazu die neue Dorflinde von Lockport (Befund: wirkt wie ein Abziehbild).
# Durchsicht Akt 1 (25.12.2026): zwei Häuschen und zwei Teppiche in Maple Falls, Bootsschuppen in Cedar
# Creek (2 Einträge), zwei Brüstungen der Steinbrücke im Park. Durchsicht Akt 2 (25.12.2026): Granitstapel,
# vier Pfützen, Kreidebrett Ironwood. Raststätte (Befund 25.12.2026): Schild, Schranke, Markierung.
# Kartenblick (26.12.2026): derselbe Deckeleimer wie in Ironwood auch in der Halle der Capital Arena;
# grünes Haus (Port Delacroix) und Blockhütte (Summit City) neu gezeichnet statt auf das 1,5-Fache vergrößert.
ANDERTHALB = 265


def test_ausnahmen_feiner_nur_nach_mappe3():
    """Einträge mit fein 2 oder 2,5: genau die gewählten (neue Ausnahmen brauchen die Wahl des Autors)."""
    zahlen = {f: sum(1 for e in lade_moebel().values() if e.get("fein") == f) for f in AUSNAHMEN_FEINER}
    assert zahlen == AUSNAHMEN_FEINER
    assert sum(1 for e in lade_moebel().values() if e.get("fein") == FEIN) == ANDERTHALB


def test_gemini_teile_mit_feiner_fassung():
    """Jeder Gemini-Eintrag ohne feine Fassung steht mit Grund in OHNE_FEIN, und nur solche stehen dort."""
    daten = json.loads(OHNE_FEIN.read_text(encoding="utf-8"))
    gelistet = {n for namen in daten["eintraege"].values() for n in namen}
    assert set(daten["eintraege"]) <= set(daten["gruende"]), "Gruppe ohne Grund"
    offen = set(ohne_feine_fassung())
    assert offen - gelistet == set(), f"ohne feine Fassung und ohne Grund: {sorted(offen - gelistet)}"
    assert gelistet - offen == set(), f"haben jetzt eine feine Fassung, streichen: {sorted(gelistet - offen)}"


def test_wahl_alt_bleibt_einfach():
    # WAHL_GRUND: diese Teile behalten nur ihr 1×-Bild.
    fein = sorted(n for n, e in lade_moebel().items() if "fein" in e and Path(e["quelle"]).stem in WAHL_ALT)
    assert not fein, f"{WAHL_GRUND}: ohne feine Fassung, aber {fein}"


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_masse_der_feinen_fassung():
    """Exakt aufgerundet fein × 1×-Bildmaß (die App zeichnet mit Maßstab 1/fein ab der linken oberen Ecke)."""
    from PIL import Image

    privat = Path(os.environ["SVGA_PRIVAT"])
    falsch = []
    for quelle, fein, faktor in sorted(_paare()):
        with Image.open(privat / quelle) as heute, Image.open(privat / fein) as bild:
            soll = (math.ceil(heute.width * faktor), math.ceil(heute.height * faktor))
            if bild.size != soll:
                falsch.append(f"{fein}: {bild.width}×{bild.height} statt {soll[0]}×{soll[1]}")
    assert not falsch, "\n".join(falsch)


def _paare() -> set[tuple[str, str, float]]:
    return {
        (e["quelle"], e["quelle_fein"], float(e["fein"]))
        for e in lade_moebel().values()
        if e.get("quelle_fein")
    }


def _deckung(heute, bild) -> tuple[float, float, int]:
    """IoU der Deckung, IoU der Fußspalten (unterste DECKUNG_FUSS Spielpixelreihen) und Versatz der
    Unterkante, in feiner Auflösung gegen den vergrößerten 1×-Umriss (nächster Nachbar)."""
    import numpy as np
    from PIL import Image

    alt = np.array(heute.convert("RGBA").resize(bild.size, Image.Resampling.NEAREST))[..., 3] > 0
    neu = np.array(bild.convert("RGBA"))[..., 3] > DECKUNG_ALPHA
    iou = (neu & alt).sum() / max(1, (neu | alt).sum())
    za, zn = np.nonzero(alt.any(1))[0], np.nonzero(neu.any(1))[0]
    unten = int(za.max()) if len(za) else 0
    versatz = abs(unten - int(zn.max())) if len(zn) else unten
    band = slice(max(0, unten - math.ceil(DECKUNG_FUSS * bild.height / heute.height) + 1), unten + 1)
    fa, fn = alt[band].any(0), neu[band].any(0)
    return float(iou), float((fa & fn).sum() / max(1, (fa | fn).sum())), versatz


# Hülle (Wahl des Autors 12.12.2026, alle Gemini-Teile 2-fach): Dünne Formen (kahle Zweige, Stative,
# Pfosten) bedecken in feiner Fassung weniger Fläche als die groben 1×-Klötzchen, obwohl Umriss und Fuß
# gleich sind; die Deckung fiel bis 0,45. Darum gilt auch: Beide Umrisse um einen Spielpixel geweitet
# decken den jeweils anderen zu HUELLE_MIN, die Fußspalten (geweitet) überlappen zu HUELLE_FUSS, die
# Unterkante liegt gleich. Kollision und Sortierlinie stehen in Spielpixeln und bleiben gültig.
HUELLE_MIN = 0.9
HUELLE_FUSS = 0.7


def _huelle(heute, bild) -> tuple[float, float, int]:
    """Kleinere Abdeckung der geweiteten Umrisse, Überlappung der geweiteten Fußspalten, Versatz unten."""
    import numpy as np
    from PIL import Image
    from scipy.ndimage import binary_dilation

    f = max(1, round(bild.width / heute.width))
    alt = np.array(heute.convert("RGBA").resize(bild.size, Image.Resampling.NEAREST))[..., 3] > 0
    neu = np.array(bild.convert("RGBA"))[..., 3] > 0
    kern = np.ones((2 * f + 1, 2 * f + 1), bool)
    weit_a, weit_n = binary_dilation(alt, kern), binary_dilation(neu, kern)
    decken = min((alt & weit_n).sum() / max(1, alt.sum()), (neu & weit_a).sum() / max(1, neu.sum()))
    za, zn = np.nonzero(alt.any(1))[0], np.nonzero(neu.any(1))[0]
    unten = int(za.max()) if len(za) else 0
    versatz = abs(unten - int(zn.max())) if len(zn) else unten
    band = slice(max(0, unten - DECKUNG_FUSS * f + 1), unten + 1)
    reihe = np.ones(2 * f + 1, bool)
    fa, fn = binary_dilation(alt[band].any(0), reihe), binary_dilation(neu[band].any(0), reihe)
    return float(decken), float((fa & fn).sum() / max(1, (fa | fn).sum())), versatz


def deckung_bestanden(heute, bild) -> tuple[bool, str]:
    """Deckung (streng) oder Hülle bestanden? Mit Text der Werte (auch für privat werkzeuge/fein2.py)."""
    iou, fuss, versatz = _deckung(heute, bild)
    if iou >= DECKUNG_MIN and fuss >= DECKUNG_MIN and not versatz:
        return True, ""
    decken, hfuss, versatz = _huelle(heute, bild)
    gut = decken >= HUELLE_MIN and hfuss >= HUELLE_FUSS and not versatz
    return gut, f"Deckung {iou:.2f}, Fuß {fuss:.2f}, Hülle {decken:.2f}, Fuß geweitet {hfuss:.2f}, ±{versatz}"


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_deckungsgleich():
    """Vorgabe des Autors 11.12.2026: Kollision, Sortierlinie, Teilbereiche usw. passen unverändert,
    also gleiche Form, gleicher Fuß, gleiche Lage wie die 1×-Fassung (privat: fein15_deckung.py)."""
    from PIL import Image

    privat = Path(os.environ["SVGA_PRIVAT"])
    abweichend = []
    for quelle, fein, _ in sorted(_paare()):
        if fein in DECKUNG_AUSNAHMEN:
            continue
        with Image.open(privat / quelle) as heute, Image.open(privat / fein) as bild:
            gut, text = deckung_bestanden(heute, bild)
        if not gut:
            abweichend.append(f"{fein}: {text}")
    assert len(abweichend) <= DECKUNG_OBERGRENZE, "\n".join(abweichend)


def _sat_hell(bild) -> tuple[float, float]:
    """Mittlere HSV-Sättigung und -Helligkeit der deckenden Pixel (0 bis 1)."""
    import numpy as np

    feld = np.array(bild.convert("RGBA"))
    hsv = np.array(bild.convert("RGB").convert("HSV")).astype(float) / 255
    deckt = feld[..., 3] > 0
    return float(hsv[..., 1][deckt].mean()), float(hsv[..., 2][deckt].mean())


@pytest.mark.skipif(not os.environ.get("SVGA_PRIVAT"), reason="braucht das private Paket (SVGA_PRIVAT)")
def test_farben_wie_spielfassung():
    from PIL import Image

    privat = Path(os.environ["SVGA_PRIVAT"])
    paare = {(e["quelle"], e["quelle_fein"]) for e in lade_moebel().values() if e.get("quelle_fein")}
    abweichend = []
    for quelle, fein in sorted(paare):
        if fein in FARBE_AUSNAHMEN:
            continue
        with Image.open(privat / quelle) as heute, Image.open(privat / fein) as neu:
            (s1, v1), (s2, v2) = _sat_hell(heute), _sat_hell(neu)
        if abs(s2 - s1) > FARBE_TOLERANZ or abs(v2 - v1) > FARBE_TOLERANZ:
            abweichend.append(f"{fein}: Sättigung {s2 - s1:+.3f}, Helligkeit {v2 - v1:+.3f}")
    assert len(abweichend) <= FARBE_OBERGRENZE, "\n".join(abweichend)


def test_motiv_freigaben_im_katalog():
    """Jede Freigabe gehört zu einer feinen Fassung im Katalog; Deckungsausnahmen nur mit Freigabe
    oder ohne Kollision (Lattentor, Kreidezeichnung, Instrumentenwand sind Neuzeichnungen der Wahl)."""
    feine = {e["quelle_fein"] for e in lade_moebel().values() if e.get("quelle_fein")}
    assert set(MOTIV_FREIGABEN) <= feine, sorted(set(MOTIV_FREIGABEN) - feine)
    assert set(DECKUNG_AUSNAHMEN) <= set(MOTIV_FREIGABEN), sorted(
        set(DECKUNG_AUSNAHMEN) - set(MOTIV_FREIGABEN)
    )
