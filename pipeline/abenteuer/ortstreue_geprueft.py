"""Angesehene Funde des Werkzeugs pipeline/abenteuer/ortstreue.py, jeder mit Grund.

Schlüssel: „Prüfung:Person:Datei.Knoten“ (Prüfungen ort, zeit, schwenk). Ein Eintrag sagt, warum die
Stelle passt, obwohl das Werkzeug sie meldet (anderer Ort gemeint, Rückblick, Questschritt hält die
Figur nach Regel 1 am Platz). Neue Funde erst beheben (Fassung mit ``amplatz``, ``ablauf``,
``tageszeit`` in Ink, ``fest_wenn`` im Ablauf), sonst hier mit Grund eintragen.
"""

GEPRUEFT: dict[str, str] = {
    # Varianten-Gegner 13.12.2026 (S1): Joss sitzt abends am Steintisch; S2 schreibt die Fassung
    # {not amplatz: -> joss_abend} in hochebene.joss und streicht dann diesen Eintrag.
    "einstieg:joss:hochebene.joss": "Fassung am Steintisch folgt mit S2 (Varianten-Gegner, 13.12.2026).",
    "schwenk:turnierleiterin:capital-arena-aussen.arena_ankunft": (
        "Die Ankunft in der Halle liegt am Morgen nach der Hotelnacht (#uhr:morgen in ankunft_zu_fuss); "
        "die Turnierleiterin ist laut Tagesablauf von 6 bis 18 Uhr in der Halle (Spieltest 9.12.2026, "
        "streng-0175-akt4 Nr. 23)."
    ),
    "schwenk:kade:capital-arena-halle.vorrunde_geschafft": (
        "Die Vorrunde endet nach der Mittagspause (#uhr:mittag) und vor dem Halbfinale (#uhr:15); "
        "Kade sitzt laut Tagesablauf von 6 bis 18 Uhr an seinem Tisch in der Halle (Spieltest "
        "9.12.2026, streng-0175-akt4 Nr. 33)."
    ),
    "schwenk:harlan:riverton-pavillon.slick_clubkampf": (
        "Der Schwenk gilt harlanPavillon, dem Zuschauer am Geländer (eigene Figur mit Bedingung, ohne "
        "Tagesablauf), nicht Harlan in der Bahnhofshalle."
    ),
    "schwenk:okoro:desert-springs-antiquariat.kiste_keller": (
        "Mr. Okoro steht rund um die Uhr hinter dem Tresen des Antiquariats (Tagesablauf 0 bis 0,"
        " Dienst ohne Schlaf); Kiste sieben kommt aus dem Keller desselben Ladens (8.12.2026)."
    ),
    "schwenk:darlene:crossroads-raststaette.eingang": (
        "Darlene steht rund um die Uhr am Platz hinter der Theke (Tagesablauf 0 bis 0, Dienst ohne Schlaf)."
    ),
    "schwenk:hector:maple-falls-diner.hector_sets_danach": (
        "Nach Hectors Tischset-Runde (Auftrag F, 5.12.2026): Der Knoten läuft direkt nach der Runde,"
        " die Hector im Diner stellt; sein Tagesablauf hält ihn ganztags im Diner (ein Block, Dienst)."
    ),
    "schwenk:hector:maple-falls-diner.pacht_sets_danach": (
        "Nach der Runde „Die Pacht“ (Tischsets fürs Plakat, 5.12.2026): Der Knoten läuft direkt nach"
        " der Runde, die Hector im Diner stellt; sein Tagesablauf hält ihn ganztags im Diner."
    ),
    "schwenk:hector:maple-falls-diner.pacht_sets_geloest": (
        "Folgt auf pacht_sets_danach (Die Pacht, 5.12.2026), gleiche Lage: Hector im Diner, ein Block Dienst."
    ),
}
