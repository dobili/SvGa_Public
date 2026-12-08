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
# Spieltest P6 Akt 2 (8.12.2026): Der Montag im Pavillon ist ein Eingangsdialog
# (riverton-pavillon.montag); nach einer Revanche öffnet die App ihn wieder, und die Weiche
# {rivertonMontagErlebt: -> slick} führt zu Slicks Knoten. Die Prüfung setzt den Helden dabei an den
# Eingang; tatsächlich steht er bei Slick, mit dem er eben gespielt hat.
NACH_PARTIE_MONTAG = (
    "Läuft über den Eingang nur nach einer Revanche ({rivertonMontagErlebt: -> slick}); der Held "
    "steht dann bei Slick in der Mitte des Pavillons"
)
GEPRUEFT: dict[str, str] = {
    "naehe:nova:capital-arena-halle.runde3_vorher@capitalArena.halle": (
        "Handschlag über Tisch eins: Held 7,10, Nova sitzt 10,10; der Abstand ist die Tischbreite."
    ),
    "naehe:kade:capital-arena-halle.halbfinale_vorher@capitalArena.halle": (
        "Handschlag über Tisch fünf: Held 15,16, Kade sitzt 12,16; der Abstand ist die Tischbreite."
    ),
    "ausser_sicht_quer:nova:capital-arena-aussen.arena_ankunft@capitalArena.halle": (
        "Wie ausser_sicht: Nova sieht über die ganze Halle, die Kamera bleibt beim Helden"
    ),
    "ausser_sicht:nova:capital-arena-aussen.arena_ankunft@capitalArena.halle": (
        "Nova sieht „über die ganze Halle hinweg“; der Blick geht von ihr zum Helden, die Kamera bleibt "
        "bewusst bei ihm (schwenkstellen_geprueft, EINZELN)"
    ),
    "naehe:slick:riverton-pavillon.slick_nach_sieg@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_erstes_treffen@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_reihe_offen@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_clubkampf@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_nach_niederlage@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_nach_sieg@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_alltag@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_nach_revanche@riverton.pavillon": NACH_PARTIE_MONTAG,
    "ausser_sicht_quer:slick:riverton-pavillon.slick_unterwegs@riverton.pavillon": NACH_PARTIE_MONTAG,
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
    "ausser_sicht:mutter:ironwood-aussen.ankunft_zu_fuss@ironwood.aussen": (
        "Mama spricht am Telefon („Dein Handy klingelt. Mama.“); sie ist nicht in Ironwood"
    ),
    "ausser_sicht_quer:mutter:ironwood-aussen.ankunft_zu_fuss@ironwood.aussen": (
        "Wie ausser_sicht: Mama spricht am Telefon"
    ),
}

# Seit 28.11.2026 sind die 15 Kartenbefunde (Bell, Sol, Silas, Earl, Pops, Delphine) auf den Karten
# behoben. Seit 6.12.2026 sitzt auch der Kapuzenspieler ({rivale}) im U-Bahnhof am Klapptisch neben
# dem Ereignisplatz der Kreidenacht (Feld 16,12 statt 9,12, Empfehlung aus N2849 umgesetzt).
GEMELDET: dict[str, str] = {}
