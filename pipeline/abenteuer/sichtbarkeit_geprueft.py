"""Geprüfte und gemeldete Funde der Sichtbarkeitsprüfung (pipeline/abenteuer/sichtbarkeit.py).

Schlüssel: „Prüfung:Figur:Datei.Knoten@Karte“ (Prüfung ausser_sicht, ausser_sicht_quer, naehe).
GEPRUEFT: Die Stelle passt, mit Grund (etwa: der Text sagt, dass die Figur woanders wartet, oder die
Prüfung kennt den Weg nicht, auf dem die Stelle erreicht wird).
GEMELDET: Die Stelle passt nicht, die Abhilfe ist ein Kartenbefund (Figur oder Auslöser steht weit
weg von dem Ort, den der Text erzählt) und wartet auf eine Entscheidung; der Grund nennt sie.
Ein Weg von mehr als zwölf Feldern im Gespräch (``#gehe``) wäre zu lang, deshalb dort keine
Behebung im Ink (Auftrag 28.11.2026).
"""

# Nach der Partie gegen Mama öffnet die App den Eingangsdialog der Kantine wieder (Kommentar in
# mama_ankunft); der Held steht dann am Stahlbrett bei Big Joe (#gehe:held>bigJoe vor der Partie),
# Mama drei Felder daneben. Die Prüfung setzt den Helden beim Eingang an die Tür.
NACH_PARTIE_KANTINE = (
    "Läuft nur nach der Partie (Eingang wieder geöffnet, {mamaInKantine: -> mama}); der Held steht "
    "dann am Stahlbrett bei Big Joe, Mama im Bild"
)
GEPRUEFT: dict[str, str] = {
    "ausser_sicht:pruitt:goldmine.eingang_offen@ghostTown.aussen": (
        "Erzählt, was Mr. Pruitt vorher getan hat (Bretter abgenommen); der Stollen ist erst nach "
        "grabGesehen offen, dann ist Pruitt im Saloon (ghostTown.pruittAussen nur bis zum Grab)"
    ),
    "ausser_sicht_quer:pruitt:goldmine.eingang_offen@ghostTown.aussen": (
        "Wie ausser_sicht: frühere Handlung, Pruitt ist dann nicht mehr draußen"
    ),
    "ausser_sicht:mutter:ironwood-kantine.mama_nach_partie@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.heft_satz@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "naehe:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_alltag@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht_quer:mutter:ironwood-kantine.mama_nach_partie@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht_quer:mutter:ironwood-kantine.heft_satz@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht_quer:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht_quer:mutter:ironwood-kantine.mama_alltag@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:victor:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "victor_trifft läuft nur vom Coach aus (Held beim Coach, {rivale} kommt auf 13,6, im Bild); "
        "vom Dialog Hales aus ist der Knoten vor victorGesehen nicht erreichbar"
    ),
    "ausser_sicht:coachDelgado:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "victor_trifft läuft nur vom Coach aus: Hale und {rivale} warten bis victorGesehen unsichtbar "
        "in der Tür (auftritt.wartet), ihr eigener Dialog ist vorher nicht erreichbar"
    ),
    "ausser_sicht_quer:coachDelgado:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "Wie ausser_sicht: victor_trifft läuft nur vom Coach aus, der Held steht dann beim Coach"
    ),
    "ausser_sicht:victor:maple-falls-clubraum.victor_weg@mapleFalls.clubraum": (
        "Die Zeile erzählt, dass {rivale} gegangen ist (kenntHale, victorClub steht nicht mehr da)"
    ),
    "ausser_sicht_quer:victor:maple-falls-clubraum.victor_weg@mapleFalls.clubraum": (
        "Wie ausser_sicht: Die Zeile erzählt, dass {rivale} gegangen ist"
    ),
    "ausser_sicht:juno:maple-falls-park.bushaltestelle@mapleFalls.park": (
        "Hinweis, wo Juno wartet (an der Landstraße, dort steht junoLandstrasse); sie handelt hier nicht"
    ),
    "ausser_sicht_quer:juno:maple-falls-park.bushaltestelle@mapleFalls.park": (
        "Wie ausser_sicht: Hinweis, wo Juno wartet; sie handelt hier nicht"
    ),
    "ausser_sicht:ezra:pinewood-camp-aussen.lagerfeuer_abend@pinewoodCamp.aussen": (
        "Ezra steht vier Felder neben dem Feuer am Bildrand (halb im Bild) und ruft über das Feuer"
    ),
    "ausser_sicht:ezra:pinewood-camp-aussen.tandem_angebot@pinewoodCamp.aussen": (
        "Ezra steht vier Felder neben dem Feuer am Bildrand (halb im Bild); er pfeift nur"
    ),
    "ausser_sicht:harlan:riverton-bahnhofshalle.harlan_erstes_treffen@riverton.bahnhofshalle": (
        "„Der Mann vom Zeitungsstand“ ist Pops, nicht Harlan; die Kamera schwenkt zu Pops"
    ),
    "ausser_sicht_quer:harlan:riverton-bahnhofshalle.harlan_erstes_treffen@riverton.bahnhofshalle": (
        "Wie ausser_sicht: „Der Mann vom Zeitungsstand“ ist Pops, die Kamera schwenkt zu Pops"
    ),
}

# Seit 28.11.2026 sind die 15 Kartenbefunde (Bell, Sol, Silas, Earl, Pops, Delphine) auf den Karten
# behoben; offen ist nur der Kapuzenspieler im U-Bahnhof (Anwesenheit 28.11.2026).
GEMELDET: dict[str, str] = {
    # Anwesenheit (28.11.2026): Der Blitzspieler mit Kapuze (Statist „zuschauer“) ist {rivale}.
    "ausser_sicht:victor:capital-arena-ubahnhof.mo_victor@capitalArena.ubahnhof": (
        "Kartenbefund: Der Kapuzenspieler sitzt am Klapptisch (9,12), neun Felder vom Ereignisplatz "
        "(18,14); Vorschlag: ereignisKreidenacht an seinen Tisch legen oder ihn an den Tisch neben dem "
        "Helden setzen (Statisten lassen sich nicht mit #gehe führen)"
    ),
    "ausser_sicht_quer:victor:capital-arena-ubahnhof.mo_victor@capitalArena.ubahnhof": (
        "Wie ausser_sicht: Kapuzenspieler neun Felder vom Ereignisplatz"
    ),
}
