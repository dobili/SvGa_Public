"""Geprüfte Funde der Prüfung textgegenstand.py: passt so, mit Grund.

Schlüssel „Prüfung:Was:Datei.Knoten@Karte“ (für buehne_kollision „buehne_kollision:NAME:karte.KARTE@KARTE“).
Neue Einträge nur mit Grund; was ein Bild oder eine Korrektur braucht, bleibt offen und zählt gegen die
Obergrenze im Dauertest (pipeline/tests/test_abenteuer_textgegenstand.py).

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
    "fehlt_im_bild:bus:cedar-creek-aussen.zedernwald@cedarCreek.aussen": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Rat („nimm lieber den Bus“), seit dem Umbau kein "
        "wartender Bus mehr behauptet"
    ),
    "fehlt_im_bild:bus:maple-falls-aussen.juno_frueh@mapleFalls.aussen": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Juno läuft zum Bus („sie muss los, zum Bus“), der Bus "
        "selbst steht nicht im Text"
    ),
    "fehlt_im_bild:bus:cedar-creek-aussen.zedernpfad_zu@cedarCreek.aussen": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Rat („Mit dem Bus geht es schneller“), behauptet "
        "keinen Bus im Bild"
    ),
    "fehlt_im_bild:bus:maple-falls-park.bushaltestelle@mapleFalls.park": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): „Hier hält der Bus“ beschreibt die Haltestelle "
        "allgemein, kein Bus im Bild behauptet"
    ),
    "fehlt_auf_karte:auto:maple-falls-aussen.einleitung@mapleFalls.aussen": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Rückblick auf die Anreise („ein langer Tag im Auto“), "
        "nicht auf der Karte"
    ),
    "fehlt_auf_karte:auto:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Der Wagen hält vor der Schule, außerhalb des "
        "Clubraums; erzählt, was man durchs Fenster sieht"
    ),
    "fehlt_auf_karte:auto:maple-falls-wohnzimmer.nicht_ironwood@mapleFalls.wohnzimmer": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Mama fährt draußen weg, nach dem Schließen der Tür; "
        "man hört den Wagen, sieht ihn nicht"
    ),
    "fehlt_auf_karte:fernrohr:cedar-creek-bibliothek.mae_erstes_treffen@cedarCreek.bibliothek": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): „Teleskop-Anstecker“ ist ein Anstecker am Pullover, kein Fernrohr"
    ),
    "fehlt_im_bild:tafel:weg-maple-cedar.gatter_s1@wegMapleCedar.landstrasse": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Die Tafel steht am Ortsausgang von Maple Falls "
        "(anderer Ort); der Zettel verweist nur darauf"
    ),
    "fehlt_im_bild:schild:maple-falls-park.landstrasse@mapleFalls.park": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Erzählt den Übergang: Juno wartet am Ortsschild der "
        "Landstraße, auf die der Auslöser führt"
    ),
}
