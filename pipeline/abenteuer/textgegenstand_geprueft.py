"""Geprüfte Funde der Prüfung textgegenstand.py: passt so, mit Grund.

Schlüssel „Prüfung:Was:Datei.Knoten@Karte“ (für buehne_kollision „buehne_kollision:NAME:karte.KARTE@KARTE“).
Neue Einträge nur mit Grund; was ein Bild oder eine Korrektur braucht, bleibt offen und zählt gegen die
Obergrenze im Dauertest (pipeline/tests/test_abenteuer_textgegenstand.py). Einträge je Akt in eigenen
Abschnitten, damit die Zweige der Helfer (S1 Akt 1/2, S2 Akt 2/3, Spieltest Akt 4) leicht zusammengehen.

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
    # ---- Akt 4 (Spieltest-Helfer, 8.12.2026 abends; jeder Fall am Ink gelesen)
    "handlung_ort:turnierleiterin:buehne:capital-arena-halle.turnierleiterin@capitalArena.halle": (
        "Ankündigung („Das Finale spielst du auf der Bühne“), keine Lage der Turnierleiterin"
    ),
    "fehlt_im_bild:kiste:crossroads-raststaette.darlene_lieferung@crossroads.raststaette": (
        "Darlene bringt die Kiste in diesem Satz, sie liegt vorher nirgends"
    ),
    "fehlt_auf_karte:laterne:goldmine.eingang_offen@ghostTown.aussen": (
        "Pruitts Laterne ist der Lichtkreis der Tönung „dunkel“ (toenung.ts), kein Möbel"
    ),
    "fehlt_auf_karte:schild:herausforderer-9.nora_gaestebuch_ende@ghostTown.hotel": (
        "„Das reicht für ein Schild“: das Schild entsteht erst am Grab (ghost-town-aussen, grab)"
    ),
    "handlung_ort:kira:tisch:hochebene.kira_vorfuehren@hochebene.felsentuerme": (
        "Kira zeigt eine kurze Partie im Gespräch (Brettbeispiel), kein Tisch nötig"
    ),
    "handlung_ort:kira:tisch:hochebene.kira_geschenk@hochebene.felsentuerme": (
        "„Aber er zieht trotzdem“ erzählt von einem Schüler, nicht von Kiras Platz"
    ),
    "fehlt_auf_karte:fernrohr:pinewood-camp-aussen.ankunft_camp@pinewoodCamp.aussen": (
        "Mae hat ihr Teleskop dabei (Gepäck), es steht erst am Abend am Steg"
    ),
    "buehne_kollision:ca7Buehne:karte.capitalArena.halle@capitalArena.halle": (
        "Szene übersteuert mit begehbar_grund: mit Sperre kommt niemand von der Bühne (gehweg, 10 Wege); "
        "erst Treppe frei räumen"
    ),
    "fehlt_auf_karte:leiter:weg-desert-summit.earl_k@wegDesertSummit.diner": (
        "Earl holt die Leiter in diesem Satz aus dem Lastwagen"
    ),
}
