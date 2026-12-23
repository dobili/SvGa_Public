"""Geprüfte Funde der Prüfung ereignisfolge.py: passt so, mit Grund.

Schlüssel „Prüfung:Variable:Datei.Knoten@Karte“. Einträge je Akt in eigenen Abschnitten (S1 Akt 1–2,
S2 Akt 3–4), damit die Zweige leicht zusammengehen.

Abhängigkeiten: keine.
"""

# Akt 3–4 (S2): Nur eine Figur schaltet, die App führt sie sichtbar herein oder hinaus.
_AUFTRITT = (
    "Nur eine Figur schaltet; die App lässt sie sichtbar durch den nächsten Übergang kommen oder gehen"
    " (regeln/auftritt.ts)."
)

# Odette (23.12.2026): Ihre Bedingungen am Flohmarkt und am See schließen sich aus (odette.test.ts).
ODETTE = (
    "Odette bleibt stehen: odetteGetroffen und odetteAmSee ändern zusammen nichts daran, wo sie steht "
    "(orte.json, app/src/abenteuer/regeln/odette.test.ts)."
)
# Zeitsprung am Beginn eines Gesprächs (bild_nach_ansprechen, 23.12.2026).
KEIN_SPRUNG = "Das Bild zeigt, was der Held gerade sieht; es vergeht keine Zeit."
EINGANG = (
    "Läuft als Eingang oder Zeitbrücke, bevor jemand spricht; über die Figur beginnt es nur, wer die "
    "Szene vorher abgebrochen hat."
)
GEWOLLT = (
    "Der Held kommt mit dieser Absicht zur Figur (vorher verabredet oder angekündigt) und kennt den Ort; "
    "die Stunden bis dahin vergehen, dann beginnt die Szene."
)
ALTER_STAND = (
    "Nur für alte Spielstände, die an dieser Stelle vorbei sind (schon im Clubraum, Weihnachten schon "
    "erlebt); sonst läuft das Bild vorher, an der Schultür oder vor Heiligabend."
)
GEMELDET = (
    "Dem Hauptchat gemeldet (23.12.2026): Wer die Figur anspricht, erlebt erst einen Zeitsprung. Der Held "
    "kennt den Ort schon, die Szene ist verständlich; Vorschlag: erst ein Satz der Figur, dann das Bild."
)

GEPRUEFT: dict[str, str] = {
    # 13.12.2026 (S1, Befund des Autors Erinnerung London): Kieseritzky läuft mit #gehe zur Südtür.
    "vor_dem_sprung_figur:londonTelegrafGesehen:erinnerung-london.rueckkehr_telegraf@erinnerungLondon.kaffeehaus": (  # noqa: E501
        "Kieseritzky geht in derselben Zeile mit #gehe in den Übergang tuer und blendet dort aus; die "
        "Variable steht erst am Ende des Knotens (regeln/auftritt.ts)"
    ),
    # Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): {rivale} an der Talstation.
    "unter_den_fuessen_figur:ankunftSummitGesehen:summit-city-aussen.ankunft_summit@summitCity.aussen": (
        "victorAnkunft geht im Gespräch mit #gehe in den Übergang seilbahnTal und blendet dort aus, bevor "
        "die Bedingung nach dem Gespräch umschlägt"
    ),
    "unter_den_fuessen_figur:teamAngekommen:cedar-creek-aussen.team_kommt@cedarCreek.aussen": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde); die Kartenfassung gilt erst beim "
        "nächsten Betreten (fassung_beim_betreten)"
    ),
    "unter_den_fuessen_figur:kaufGesehen:ironwood-aussen.kauf@ironwood.aussen": (
        "Figur kommt oder geht sichtbar: Die App lässt Figuren, deren Bedingung nach dem "
        "Gespräch umschlägt, durch den nächsten Übergang herein- oder hinausgehen "
        "(regeln/auftritt.ts, Prüfung auftritt 0 Befunde); die Kartenfassung gilt erst beim "
        "nächsten Betreten (fassung_beim_betreten)"
    ),
    "vor_dem_sprung_figur:endeAkt1Gesehen:cedar-creek-aussen.ende_akt1@cedarCreek.aussen": (
        "Die App baut Figuren erst am Ende des Gesprächs um (useDialogende.ts); dieses endet mit "
        "Szenenbild und Reise (Busfahrt nach Maple Falls)"
    ),
    "unter_den_fuessen_figur:clubkampfRivertonBesprochen:riverton-pavillon.slick_nach_sieg@riverton.pavillon": (  # noqa: E501
        "Die Zuschauer (Pops, Harlan, Mrs. Albescu) gehen nach Applaus und Nadel nach Hause; die App "
        "lässt sie sichtbar durch den Ausgang gehen (regeln/auftritt.ts, Prüfung auftritt 0 Befunde)"
    ),
    # ---- Akt 3–4 (S2, 8.12.2026)
    "unter_den_fuessen_figur:arenaGesehen:capital-arena-aussen.arena_ankunft@capitalArena.halle": (_AUFTRITT),
    "vor_dem_sprung_figur:abschiedGesehen:capital-arena-aussen.abschied_ende@capitalArena.aussen": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:finaleBesprochen:capital-arena-halle.nach_dem_finale@capitalArena.halle": (
        _AUFTRITT
    ),
    # Seit dem Szenenbild siegerehrung (9.12.2026) zählt das Werkzeug die Siegerehrung als Sprung;
    # die Figuren gehen weiter sichtbar über den allgemeinen Auftritt.
    "vor_dem_sprung_figur:finaleBesprochen:capital-arena-halle.nach_dem_finale@capitalArena.halle": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:slickCrossroadsGetroffen:crossroads-aussen.slick@crossroads.aussen": (_AUFTRITT),
    "unter_den_fuessen:briefGelesen:desert-springs-antiquariat.okoro_brief@desertSprings.antiquariat": (
        "Die Leihgabe-Fassung braucht zusätzlich abschiedGesehen (Ende Akt 4); der Brief gehört zur "
        "Siegel-Quest in Akt 3, hier schaltet nichts."
    ),
    "unter_den_fuessen_figur:kisteSiebenFertig:desert-springs-antiquariat.kiste_ende@desertSprings.antiquariat": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:abendMotelGesehen:desert-springs-aussen.abend_motel@desertSprings.aussen": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:endeAkt3Gesehen:desert-springs-aussen.bahnhof_ende@desertSprings.aussen": (
        "Mama wechselt die Rolle: aus der Figur am Bahnsteig wird die Begleiterin neben dem Helden, zu "
        "dem sie schon gegangen ist (#gehe:mamaZug>held)."
    ),
    "vor_dem_sprung:highwayAufbruchGesehen:desert-springs-aussen.highway_aufbruch@desertSprings.aussen": (
        "Die Variable schaltet unter dem Szenenbild wuestenhighway um; es bleibt stehen, bis das "
        "Szenenbild wuestenhighwayDiner es ablöst (9.12.2026), die Karte ist die ganze Zeit verdeckt"
    ),
    "unter_den_fuessen:highwayAufbruchGesehen:desert-springs-aussen.highway_aufbruch@desertSprings.aussen": (
        "Gesetzt unter dem Szenenbild der Fahrt; der Dialog ist ein Übergang zum Diner, die Karte "
        "wechselt gleich danach."
    ),
    "unter_den_fuessen_figur:kerzeGesehen:erinnerung-siedlung.letzter_brief@erinnerungSiedlung.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:grabGesehen:ghost-town-aussen.grab_erstes@ghostTown.aussen": (_AUFTRITT),
    "unter_den_fuessen_figur:steinSchildGesehen:ghost-town-aussen.stein_schild@ghostTown.aussen": (_AUFTRITT),
    "unter_den_fuessen:goldmineOffen:goldmine.eingang_offen@ghostTown.aussen": (
        "Der Held schiebt die Bretter in dieser Zeile selbst zur Seite; danach zeigt die Fassung den "
        "offenen Stollen."
    ),
    "unter_den_fuessen_figur:diplomFertig:hochebene.diplom_ende@hochebene.schule": (_AUFTRITT),
    # 13.12.2026 (S1): Wren und Tess stehen erst nach der Versöhnung am Felsbogen (wenn in orte.json).
    "unter_den_fuessen_figur:versoehnungGesehen:weg-delacroix-desert.versoehnung_abend@wegDelacroixDesert.felsbogen": (  # noqa: E501
        "Die Seilschaft kommt nach dem Gespräch sichtbar durch den nächsten Übergang an den Bogen "
        "(regeln/auftritt.ts); ihr Ereignis beginnt erst, wenn der Held sie anspricht"
    ),
    "unter_den_fuessen_figur:diplomtagAufgebaut:hochebene.diplomtag_aufgebaut@hochebene.schule": (_AUFTRITT),
    "vor_dem_sprung_figur:abschiedPortDelacroixGesehen:port-delacroix-aussen.abschied_mama@portDelacroix.aussen": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:vorwurfStufenGesehen:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:notizbuchseiteFotografiert:silicon-bay-lobby.vitrine_foto@siliconBay.lobby": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:solKarteGegeben:summit-city-aussen.sol_nach_sieg@summitCity.aussen": (_AUFTRITT),
    "unter_den_fuessen_figur:victorKriseGesehen:summit-city-huette.victor_krise@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lernkarteEndspielkompass:summit-city-huette.kit_karte@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lernkarteTurmregel:summit-city-huette.haraldsen_karte@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lebendschachBelohnt:weg-crossroads-pinewood.lebendschach_ende@wegCrossroadsPinewood.riesenbaeume": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:miraSteinGesehen:weg-delacroix-desert.mira_stein@wegDelacroixDesert.canyonpfad": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen:neonRepariert:weg-desert-summit.earl_k@wegDesertSummit.diner": (
        "Earl repariert das Schild vor den Augen des Helden („Ein Klicken, ein Summen“); danach leuchtet "
        "es auch auf der Karte."
    ),
    "unter_den_fuessen_figur:linseGefunden:weg-ghost-capital.fund_linse@wegGhostCapital.waerterhaus": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:weltschachtagErledigt:weg-ghost-capital.weltschachtag_abschluss@wegGhostCapital.seeufer": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    # ---- aus dem anderen Zweig zusammengeführt (8.12.2026 abends)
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
    "vor_dem_sprung_figur:clubBeigetreten:maple-falls-clubraum.coach_erstes_treffen@mapleFalls.clubraum": (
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
    "unter_den_fuessen_figur:odetteGetroffen:weg-ghost-capital.odette_erstes"
    "@wegGhostCapital.leuchtturm": ODETTE,
    "unter_den_fuessen_figur:odetteAmSee:weg-ghost-capital.odette_erstes@wegGhostCapital.leuchtturm": ODETTE,
    "unter_den_fuessen_figur:odetteGetroffen:weg-maple-cedar.ereignis_flohmarkt@wegMapleCedar.landstrasse": (
        ODETTE
    ),
    "unter_den_fuessen_figur:flohmarktKarteErhalten:weg-maple-cedar.flohmarkt_karte"
    "@wegMapleCedar.landstrasse": (
        "In Akt 1 bleibt sie; danach geht sie nach der Übergabe sichtbar durch den nächsten Übergang "
        "hinaus (regeln/auftritt.ts), weiter zum Seeufer"
    ),
}

# Szenenbild und Knoten → Grund (Schlüssel ohne „bild_nach_ansprechen:“).
BILDER: dict[str, str] = {
    "sammlungWanderer:capital-arena-aussen.wanderer_buch@capitalArena.aussen": KEIN_SPRUNG,
    "brueckeNovaHotel:capital-arena-halle.finale_angebot@capitalArena.halle": GEMELDET,
    "brueckeBachSteine:cedar-creek-aussen.ende_akt1@cedarCreek.aussen": GEWOLLT,
    "zugWueste:desert-springs-aussen.bahnhof_ende@desertSprings.aussen": EINGANG,
    "brueckeGarageReifen:desert-springs-garage.mira_weil_ich_kann@desertSprings.garage": GEMELDET,
    "brueckeGhostMorgen:ghost-town-saloon.victor_aufstellen@ghostTown.saloon": GEMELDET,
    "brueckeDezemberTreppe:ironwood-aussen.dezember_treppe@ironwood.aussen": ALTER_STAND,
    "autofahrtIronwood:ironwood-kantine.mama_ankunft@ironwood.kantine": EINGANG,
    "brueckeKreideSamstag:maple-falls-aussen.lily_samstag@mapleFalls.aussen": GEWOLLT,
    "brueckeSchulVormittag:maple-falls-clubraum.coach_erstes_treffen@mapleFalls.clubraum": ALTER_STAND,
    "epilogHerbst:maple-falls-dachboden.epilog@mapleFalls.zimmer": GEWOLLT,
    "brueckePlakateMaple:maple-falls-diner.pacht_abend_angebot@mapleFalls.diner": GEWOLLT,
    "dinerWeg:maple-falls-wohnzimmer.diner_los@mapleFalls.wohnzimmer": GEWOLLT,
    "brueckeNotzeltDecken:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": EINGANG,
    "brueckeNotzeltNacht:port-delacroix-turnhalle.odile_bretter@portDelacroix.musikhaus": GEMELDET,
    "brueckeNotzeltNacht:port-delacroix-turnhalle.odile_bretter@portDelacroix.turnhalle": GEMELDET,
    "brueckeGlasbrueckeNebel:silicon-bay-lobby.victor_falsch@siliconBay.aussen": GEMELDET,
    "wolkenmeer:summit-city-bergstation.victor_bergstation@summitCity.bergstation": KEIN_SPRUNG,
    "brueckeHuetteMorgen:summit-city-huette.ward_laurie@summitCity.huette": GEMELDET,
    "brueckeHuetteMorgen:summit-city-huette.victor_krise@summitCity.huette": GEWOLLT,
}
GEPRUEFT |= {f"bild_nach_ansprechen:{stelle}": grund for stelle, grund in BILDER.items()}
