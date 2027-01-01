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
NACH_FINALE = (
    "Nach dem Finale gilt vorDemFinaleGesehen: {rivale} sitzt als victor auf der Bühne, "
    "victorFanshop gibt es nicht mehr"
)
SLICK_EINGANG = (
    "Über den Eingang führt der Dialog nur am Montag zu Slick, und dann steht der Held schon bei ihm; "
    "sonst beginnt das Gespräch neben ihm."
)

GEPRUEFT: dict[str, str] = {
    "ausser_sicht:victor:capital-arena-halle.finale_lauf@capitalArena.halle": NACH_FINALE,
    "ausser_sicht_quer:victor:capital-arena-halle.finale_lauf@capitalArena.halle": NACH_FINALE,
    "zuruf:mutter:ironwood-aussen.ankunft_zu_fuss@ironwood.aussen": (
        "Mama ist am Telefon („Dein Handy klingelt“)."
    ),
    "zuruf_held_unsichtbar:carla:maple-falls-aussen.carla_c@mapleFalls.aussen": (
        "Dieser Knoten läuft nur bei carlaSchule am Fenster (nach Akt 1), dort steht der Held neben ihr."
    ),
    "zuruf_held_unsichtbar:carla:maple-falls-aussen.carla_a@mapleFalls.aussen": (
        "Dieser Knoten läuft nur bei carla am Haus (vor endeAkt1Gesehen), dort steht der Held neben ihr."
    ),
    "zuruf:odile:port-delacroix-turnhalle.simultan_runde@portDelacroix.turnhalle": (
        "„Gleich.“ gilt den Kindern an den Brettern, vor denen der Held steht."
    ),
    "zuruf_held_unsichtbar:ferris:weg-delacroix-desert.seilschaft_nochmal@wegDelacroixDesert.felsbogen": (
        "Zuruf die Wand hinauf: Ferris hängt oben am Seil, das ist die Szene."
    ),
    "zuruf:slick:riverton-pavillon.slick_einladung@riverton.pavillon": SLICK_EINGANG,
    "zuruf_held_unsichtbar:slick:riverton-pavillon.slick_einladung@riverton.pavillon": SLICK_EINGANG,
    "zuruf:slick:riverton-pavillon.slick_erstes_treffen@riverton.pavillon": SLICK_EINGANG,
    "zuruf:slick:riverton-pavillon.slick_clubkampf@riverton.pavillon": SLICK_EINGANG,
    "zuruf:slick:riverton-pavillon.slick_nach_niederlage@riverton.pavillon": SLICK_EINGANG,
    "zuruf:slick:riverton-pavillon.slick_nach_revanche@riverton.pavillon": SLICK_EINGANG,
    "zuruf_held_unsichtbar:slick:riverton-pavillon.slick_erstes_treffen@riverton.pavillon": SLICK_EINGANG,
    # Aus jeder Lage des Helden im Bild (23.12.2026, sichtbarkeit_anteil.py).
    "teils_ausser_sicht:bigJoe:ironwood-kantine.mama@ironwood.kantine": (
        "Beschreibt den freien Platz und eine Gewohnheit von Big Joe; er tut gerade nichts."
    ),
    "teils_ausser_sicht:mutter:maple-falls-aussen.einleitung@mapleFalls.aussen": (
        "Beginn des Spiels: Der Held steht am festen Startfeld neben Mama, nicht an einem Übergang."
    ),
    "teils_ausser_sicht:victor:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "{rivale} wartet bis dahin unsichtbar in der Tür, ansprechen kann man nur den Coach; neben "
        "ihm (15,4) ist das Ziel (13,6) im Bild. Die Prüfung setzt den Helden auch neben {rivale}."
    ),
    # Seit 23.12.2026 liest die Prüfung auch spätere Sätze und Aufzählungen (sichtbarkeit_namen.py).
    "ausser_sicht:dex:pinewood-camp-aussen.tandem_angebot@pinewoodCamp.aussen": (
        "Nur nachts: Dex und Mae schlafen im Zelt und sind nicht am Feuer (Tagesablauf)."
    ),
    "ausser_sicht_quer:dex:pinewood-camp-aussen.tandem_angebot@pinewoodCamp.aussen": (
        "Nur nachts: Dex und Mae schlafen im Zelt und sind nicht am Feuer (Tagesablauf)."
    ),
    "ausser_sicht:lou:port-delacroix-turnhalle.simultan_runde@portDelacroix.turnhalle": (
        "Lou sitzt seit simultan_aufbau am linken Tisch (#stelle:lou>3,10); die Kamera zeigt diesen Tisch."
    ),
    "ausser_sicht_quer:lou:port-delacroix-turnhalle.simultan_runde@portDelacroix.turnhalle": (
        "Lou sitzt seit simultan_aufbau am linken Tisch (#stelle:lou>3,10); die Kamera zeigt diesen Tisch."
    ),
    "ausser_sicht_quer:lou:port-delacroix-turnhalle.simultan_runde@portDelacroix.musikhaus": (
        "Lou sitzt seit simultan_aufbau am linken Tisch; das Simultan läuft nur in der Turnhalle."
    ),
    "ausser_sicht:bigJoe:ironwood-kantine.mama@ironwood.kantine": (
        "Eine Gewohnheit von Big Joe, keine Handlung im Bild."
    ),
    "ausser_sicht_quer:bigJoe:ironwood-kantine.mama@ironwood.kantine": (
        "Eine Gewohnheit von Big Joe, keine Handlung im Bild."
    ),
    "ausser_sicht:hank:ironwood-kantine.stahlbrett@ironwood.kantine": (
        "Rückblick: Hank und Priya haben das Brett schon hinausgetragen."
    ),
    "ausser_sicht_quer:hank:ironwood-kantine.stahlbrett@ironwood.kantine": (
        "Rückblick: Hank und Priya haben das Brett schon hinausgetragen."
    ),
    "ausser_sicht:priya:ironwood-kantine.stahlbrett@ironwood.kantine": (
        "Rückblick: Hank und Priya haben das Brett schon hinausgetragen."
    ),
    "ausser_sicht_quer:priya:ironwood-kantine.stahlbrett@ironwood.kantine": (
        "Rückblick: Hank und Priya haben das Brett schon hinausgetragen."
    ),
    "ausser_sicht_quer:priya:ironwood-kantine.mama_ankunft@ironwood.kantine": (
        "Die Kamera steht bei Hank; hoch ist Priya mit im Bild, quer steht sie knapp darüber."
    ),
    "ausser_sicht:abernathy:maple-falls-park.parkbank@mapleFalls.park": (
        "Sagt, warum die Bank leer ist; Mr. Abernathy sitzt woanders."
    ),
    "ausser_sicht_quer:abernathy:maple-falls-park.parkbank@mapleFalls.park": (
        "Sagt, warum die Bank leer ist; Mr. Abernathy sitzt woanders."
    ),
    "ausser_sicht_quer:lou:pinewood-camp-aussen.ankunft_camp@pinewoodCamp.aussen": (
        "Die Kamera steht bei Mae; hoch ist Lou mit im Bild, quer steht Lou daneben außerhalb."
    ),
    # Tagesabläufe (16.12.2026): kettering_unterwegs läuft nur, wenn Mr. Kettering nicht an der
    # Haltestelle steht (amplatz falsch). Über den Bus (Wahl „Mit dem Busfahrer reden“) ist amplatz
    # wahr (Auslöser ohne Figur, regeln/ortstreue.ts ortsvariablen), die Fassung wird dort nie gesagt;
    # angesprochen steht er neben der Bank am Platz oder im Lesesaal, direkt vor dem Helden.
    "ausser_sicht:kettering:cedar-creek-aussen.kettering_unterwegs@cedarCreek.aussen": (
        "Nur abseits der Haltestelle; über den Bus ist amplatz wahr, angesprochen steht er vor dem Helden."
    ),
    "ausser_sicht_quer:kettering:cedar-creek-aussen.kettering_unterwegs@cedarCreek.aussen": (
        "Wie ausser_sicht: über den Bus ist amplatz wahr, angesprochen steht er vor dem Helden."
    ),
    "naehe:nova:capital-arena-halle.runde3_vorher@capitalArena.halle": (
        "Handschlag über Tisch eins: Held 7,10, Nova sitzt 10,10; der Abstand ist die Tischbreite."
    ),
    "naehe:kade:capital-arena-halle.halbfinale_vorher@capitalArena.halle": (
        "Handschlag über Tisch zwei: Held 15,16, Kade sitzt 12,16; der Abstand ist die Tischbreite."
    ),
    "ausser_sicht:coachDelgado:maple-falls-clubraum.coach_nach_niederlage@mapleFalls.clubraum": (
        "der Weg über victor_wartet führt nicht hierher: Der Tunnel besprechung_ankuendigen kehrt zum "
        "Aufrufer zurück, die Prüfung folgt jeder Rückkehr; beim Coach steht der Held neben ihr"
    ),
    "ausser_sicht_quer:coachDelgado:maple-falls-clubraum.coach_nach_niederlage@mapleFalls.clubraum": (
        "Wie ausser_sicht: Der Weg über victor_wartet führt nicht hierher."
    ),
    "ausser_sicht:lily:maple-falls-dachboden.epilog_lily@mapleFalls.dachboden": (
        "epilog_lily läuft nur nach epilog_oben, das {held} an den Tisch stellt (#gehe:held>8,7); Lily "
        "steht dann bei 10,6, zwei Felder weiter. Die Prüfung setzt den Helden an den Eingang (Spieltest "
        "9.12.2026, streng-0175-akt4 Nr. 64 und 65)."
    ),
    "ausser_sicht_quer:lily:maple-falls-dachboden.epilog_lily@mapleFalls.dachboden": (
        "Wie ausser_sicht: {held} steht nach epilog_oben am Tisch (8,7), Lily bei 10,6."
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
    "ausser_sicht:mutter:ironwood-kantine.mama_nach_partie@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "naehe:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_alltag@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht_quer:mutter:ironwood-kantine.mama_nach_partie@ironwood.kantine": NACH_PARTIE_KANTINE,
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
