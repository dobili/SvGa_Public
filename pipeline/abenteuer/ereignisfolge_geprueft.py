"""Geprüfte Funde der Prüfung ereignisfolge.py: passt so, mit Grund.

Schlüssel „Prüfung:Variable:Datei.Knoten@Karte“. Einträge je Akt in eigenen Abschnitten (S1 Akt 1–2,
S2 Akt 3–4), damit die Zweige leicht zusammengehen.

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
    # ---- Akt 1–2 (S1, Logik Akt 1/2, 8.12.2026 abends; jeder Fall am Ink gelesen)
    "unter_den_fuessen_figur:clubkampfRivertonBesprochen:riverton-pavillon.slick_nach_sieg@riverton.pavillon": (  # noqa: E501
        "Die Zuschauer (Pops, Harlan, Mrs. Albescu) gehen nach Applaus und Nadel nach Hause; die App "
        "lässt sie sichtbar durch den Ausgang gehen (regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen:archivGeordnet:cedar-creek-archiv.ordnen_fertig@cedarCreek.archiv": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene (die Kartons sind "
        "eben geordnet)"
    ),
    "vor_dem_sprung_figur:sternennachtGesehen:cedar-creek-aussen.sterne_ende@cedarCreek.aussen": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen"
    ),
    "vor_dem_sprung_figur:nachtImLesesaal:cedar-creek-aussen.sterne_ende@cedarCreek.aussen": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen"
    ),
    "vor_dem_sprung:endeAkt1Gesehen:cedar-creek-aussen.ende_akt1@cedarCreek.aussen": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen "
        "(Busfahrt nach Maple Falls)"
    ),
    "vor_dem_sprung_figur:abfahrtSiliconGesehen:ironwood-aussen.bus_silicon_bay_abfahrt@ironwood.aussen": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen"
    ),
    "unter_den_fuessen_figur:einladungGesehen:ironwood-aussen.einladung@ironwood.aussen": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen_figur:feierGesehen:ironwood-kantine.feier@ironwood.kantine": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen_figur:mamaSpielt:ironwood-kantine.mama_nach_partie@ironwood.kantine": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen_figur:lernkarteFaktorenwaage:ironwood-kantine.mama_karte@ironwood.kantine": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen:lockportSteg:lockport-aussen.tafel_geloest@lockport.aussen": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene (Imogen gibt den "
        "Steg frei, du gehst gleich hinüber)"
    ),
    "unter_den_fuessen:lockportSteg:lockport-aussen.steg_s3@lockport.aussen": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene (Imogen nimmt "
        "dich am Arm über den Steg)"
    ),
    "unter_den_fuessen:taueErledigt:lockport-aussen.taue_geloest@lockport.aussen": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene (die Taue sind "
        "gelöst, das Boot gleitet die Slipanlage hinauf)"
    ),
    "unter_den_fuessen_figur:clubBeigetreten:maple-falls-clubraum.coach_erstes_treffen@mapleFalls.clubraum": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen_figur:heimwegNadelGesehen:maple-falls-clubraum.pratt_und_heimweg@mapleFalls.clubraum": (  # noqa: E501
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen_figur:kenntHale:maple-falls-clubraum.victor_ambrose@mapleFalls.clubraum": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen:ersterAbendGesehen:maple-falls-wohnzimmer.erster_abend@mapleFalls.wohnzimmer": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene: Mama schraubt in "
        "der Szene am Tisch, danach steht er (Fassung tisch)"
    ),
    "vor_dem_sprung_figur:dinerAbendGesehen:maple-falls-wohnzimmer.diner_einladung@mapleFalls.wohnzimmer": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen"
    ),
    "unter_den_fuessen_figur:schuppenOffen:riverton-aussen.albescu_schluessel@riverton.aussen": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    "unter_den_fuessen:fahrradErhalten:riverton-schuppen.fahrrad@riverton.schuppen": (
        "Unmittelbare, sichtbare Folge der Handlung des Helden in dieser Szene (du nimmst das "
        "Rad mit, die Stelle ist leer)"
    ),
    "vor_dem_sprung_figur:slickAbschiedGesehen:riverton-wohnwagen.slick_abschied@riverton.wohnwagen": (
        "Die App baut Karte und Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses "
        "endet mit Szenenbild oder reise, der Wechsel ist auf dieser Karte nie zu sehen "
        "(Nachtzug)"
    ),
}
