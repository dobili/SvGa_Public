"""Geprüfte Funde der Prüfung textgegenstand.py: passt so, mit Grund.

Schlüssel „Prüfung:Was:Datei.Knoten@Karte“ (für buehne_kollision „buehne_kollision:NAME:karte.KARTE@KARTE“).
Neue Einträge nur mit Grund; was ein Bild oder eine Korrektur braucht, bleibt offen und zählt gegen die
Obergrenze im Dauertest (pipeline/tests/test_abenteuer_textgegenstand.py).

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
    "fehlt_im_bild:laterne:ironwood-aussen.steinbruch_sperre@ironwood.aussen": (
        "Die Laterne des Helden (hatLaterne, Fund aus Ironwood): Er trägt sie, sie ist kein Kartenobjekt."
    ),
    "fehlt_auf_karte:laterne:ironwood-umkleide.schliessfach@ironwood.umkleide": (
        "Die Laterne des Helden (hatLaterne, Fund aus Ironwood): Er trägt sie, sie ist kein Kartenobjekt."
    ),
    "fehlt_im_bild:laterne:weg-cedar-riverton.durchlass@wegCedarRiverton.bahndamm": (
        "Die Laterne des Helden (hatLaterne, Fund aus Ironwood): Er trägt sie, sie ist kein Kartenobjekt."
    ),
    "fehlt_auf_karte:laterne:weg-delacroix-desert.sternwarte_abzweig@wegDelacroixDesert.canyonpfad": (
        "Die Laterne des Helden (hatLaterne, Fund aus Ironwood): Er trägt sie, sie ist kein Kartenobjekt."
    ),
    "fehlt_im_bild:bus:riverton-aussen.ankunft@riverton.aussen": (
        "Der Bus ist nur zu hören („Ein Bus hupt“), er fährt durch die Straße."
    ),
    "fehlt_auf_karte:auto:weg-cedar-riverton.gueterzug@wegCedarRiverton.bahndamm": (
        "Der Güterzug rattert vorbei (Ereignis mit Klang), er hält nicht; kein Kartenobjekt."
    ),
    "fehlt_im_bild:boot:lockport-aussen.glocke@lockport.aussen": (
        "Allgemeine Aussage über Imogens Gewohnheit („für jeden Kahn, der kommt“), kein Kahn in der Szene."
    ),
    "fehlt_im_bild:boot:weg-riverton-ironwood.waerterhaus_klopfen@wegRivertonIronwood.bruecke": (
        "Erinnerung an früher („Jeder Kahn, der … durchfuhr“), keine Szene auf der Karte."
    ),
    "fehlt_im_bild:kiste:desert-springs-antiquariat.kiste_keller@desertSprings.antiquariat": (
        "Mr. Okoro holt die Kiste eben aus dem Keller herauf (Handlung im Text, Schwenk auf ihn); "
        "sie ist kein Kartenobjekt."
    ),
    "fehlt_im_bild:kiste:desert-springs-antiquariat.okoro_kiste@desertSprings.antiquariat": (
        "Mr. Okoro holt die Kiste aus dem Keller (Handlung im Text); sie ist kein Kartenobjekt."
    ),
}
