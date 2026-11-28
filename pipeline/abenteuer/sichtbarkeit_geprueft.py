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
GEYSIR = "weg-summit-crossroads"
BECKEN = "@wegSummitCrossroads.geysirbecken"
# Rangerin Bell steht am Rangerhäuschen (17,14), der Geysir mit der Plattform und das Infobrett
# liegen 46 bis 48 Felder südlich.
BELL_GEYSIR = (
    "Kartenbefund: Bell steht 46 bis 48 Felder von Plattform und Infobrett; Vorschlag: zweite "
    "Stelle für Bell am Geysir (Fassung mit Bedingung geysirblitzGesehen) oder Auslöser näher legen"
)

GEPRUEFT: dict[str, str] = {
    "ausser_sicht:mutter:ironwood-kantine.mama_nach_partie@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.heft_satz@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "naehe:mutter:ironwood-kantine.mama_karte@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:mutter:ironwood-kantine.mama_alltag@ironwood.kantine": NACH_PARTIE_KANTINE,
    "ausser_sicht:victor:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "victor_trifft läuft nur vom Coach aus (Held beim Coach, {rivale} kommt auf 13,6, im Bild); "
        "vom Dialog Hales aus ist der Knoten vor victorGesehen nicht erreichbar"
    ),
    "ausser_sicht:coachDelgado:maple-falls-clubraum.victor_trifft@mapleFalls.clubraum": (
        "victor_trifft läuft nur vom Coach aus: Hale und {rivale} warten bis victorGesehen unsichtbar "
        "in der Tür (auftritt.wartet), ihr eigener Dialog ist vorher nicht erreichbar"
    ),
    "ausser_sicht:victor:maple-falls-clubraum.victor_weg@mapleFalls.clubraum": (
        "Die Zeile erzählt, dass {rivale} gegangen ist (kenntHale, victorClub steht nicht mehr da)"
    ),
    "ausser_sicht:juno:maple-falls-park.bushaltestelle@mapleFalls.park": (
        "Hinweis, wo Juno wartet (an der Landstraße, dort steht junoLandstrasse); sie handelt hier nicht"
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
}

GEMELDET: dict[str, str] = {
    "ausser_sicht:delphine:pelikaninsel.leuchtfeuer_auftrag@pelikaninsel.dorf": (
        "Kartenbefund: Delphine spricht am Leuchtfeuer, steht aber 27 Felder weit im Dorf; "
        "Vorschlag: Satz als Erzählung oder Delphine mit Bedingung ans Leuchtfeuer stellen"
    ),
    "ausser_sicht:pops:riverton-bahnhofshalle.fund_zeitungsausschnitt@riverton.bahnhofshalle": (
        "Kartenbefund: Der Fund hinter dem Zeitungsständer liegt 16 Felder von Pops; Vorschlag: "
        "Auslöser fundZeitungsausschnitt an den Zeitungsstand legen"
    ),
    "ausser_sicht:pops:riverton-bahnhofshalle.odum_aufgabe@riverton.bahnhofshalle": (
        "Kartenbefund wie fund_zeitungsausschnitt (Pops 16 Felder vom Auslöser)"
    ),
    "ausser_sicht:sol:summit-city-aussen.drachenfest_angebot@summitCity.aussen": (
        "Kartenbefund: „Am Nachbartisch sitzt Sol“, Sol steht aber 26 Felder von den Drachentischen; "
        "Vorschlag: Sol mit Bedingung an einen Tisch des Drachenfests stellen"
    ),
    "ausser_sicht:earl:weg-desert-summit.fund_neon@wegDesertSummit.diner": (
        "Kartenbefund: Earl sieht „aus der Hintertür“, steht aber 21 Felder vom Fund hinter dem Diner"
    ),
    "ausser_sicht:earl:weg-desert-summit.funkschach_start@wegDesertSummit.diner": (
        "Kartenbefund: Earl steht 13 Felder vom Funkgerät im Fenster; Vorschlag: Earl oder den "
        "Auslöser ereignisFunkschach an dieselbe Stelle"
    ),
    "ausser_sicht:silas:weg-maple-cedar.faehrstein@wegMapleCedar.flussweg": (
        "Kartenbefund: Der Auslöser rast (86,13) spielt den Fährstein-Dialog, Stein und Silas stehen "
        "30 Felder weiter (56 bis 58, 21 bis 24); Vorschlag: rast entfernen oder an den Stein legen"
    ),
    "ausser_sicht:silas:weg-maple-cedar.faehrstein_spaeter@wegMapleCedar.flussweg": (
        "Kartenbefund wie faehrstein (Auslöser rast 30 Felder vom Stein)"
    ),
    f"ausser_sicht:bell:{GEYSIR}.ereignis_geysirblitz{BECKEN}": BELL_GEYSIR,
    f"ausser_sicht:bell:{GEYSIR}.geysirblitz_angebot{BECKEN}": BELL_GEYSIR,
    f"ausser_sicht:bell:{GEYSIR}.geysirblitz_ende{BECKEN}": BELL_GEYSIR,
    f"naehe:bell:{GEYSIR}.geysirblitz_ende{BECKEN}": BELL_GEYSIR,
    f"ausser_sicht:bell:{GEYSIR}.geysirblitz_danach{BECKEN}": BELL_GEYSIR,
    f"ausser_sicht:bell:{GEYSIR}.spur_pm5{BECKEN}": BELL_GEYSIR,
}
