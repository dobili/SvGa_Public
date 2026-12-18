"""Geprüfte Funde der Prüfung textgegenstand.py: passt so, mit Grund.

Schlüssel „Prüfung:Was:Datei.Knoten@Karte“ (für buehne_kollision „buehne_kollision:NAME:karte.KARTE@KARTE“).
Neue Einträge nur mit Grund; was ein Bild oder eine Korrektur braucht, bleibt offen und zählt gegen die
Obergrenze im Dauertest (pipeline/tests/test_abenteuer_textgegenstand.py). Einträge je Akt in eigenen
Abschnitten, damit die Zweige der Helfer (S1 Akt 1/2, S2 Akt 2/3, Spieltest Akt 4) leicht zusammengehen.

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
    "fehlt_auf_karte:bus:ghost-town-aussen.grab_erstes@ghostTown.aussen": (
        "Befund B3 des Autors (18.12.2026): Der stehende große Bus ist gelöscht; der Überlandbus fährt "
        "in derselben Zeile als Verkehr herein (#fahrzeug:ueberlandbus>ankunft), ist also zu sehen"
    ),
    "menge:Plakat an Laterne:riverton-aussen.ankunft@riverton.aussen": (
        "Akt 2 (S1, 11.12.2026): In allen Fassungen bis zum Ende tragen alle 12 Laternen ein Plakat "
        "(rv12LaternePlakat). Nur die Nachspiel-Fassung (nach dem Finale) hat schlichte Laternen, weil "
        "Perfect Move fort ist; die Ankunft läuft nur beim ersten Kommen (ankunftRivertonGesehen)"
    ),
    "fehlt_auf_karte:fernrohr:weg-ghost-capital.abe@wegGhostCapital.leuchtturm": (
        "Abes Figurenbild hält das Fernrohr vor das Auge (Spieltest 9.12.2026, streng-0175-akt4 Nr. 12: "
        "der Text folgt jetzt dem Bild statt „flickt ein Netz“); kein eigenes Kartenteil nötig"
    ),
    "fehlt_auf_karte:fernrohr:weg-ghost-capital.abe@wegGhostCapital.waerterhaus": (
        "Abes Figurenbild hält das Fernrohr vor das Auge (Spieltest 9.12.2026, streng-0175-akt4 Nr. 12: "
        "der Text folgt jetzt dem Bild statt „flickt ein Netz“); kein eigenes Kartenteil nötig"
    ),
    "fehlt_auf_karte:fernrohr:weg-ghost-capital.abe_angebot@wegGhostCapital.leuchtturm": (
        "Abes Figurenbild hält das Fernrohr vor das Auge (Spieltest 9.12.2026, streng-0175-akt4 Nr. 12: "
        "der Text folgt jetzt dem Bild statt „flickt ein Netz“); kein eigenes Kartenteil nötig"
    ),
    "fehlt_auf_karte:fernrohr:weg-ghost-capital.abe_angebot@wegGhostCapital.waerterhaus": (
        "Abes Figurenbild hält das Fernrohr vor das Auge (Spieltest 9.12.2026, streng-0175-akt4 Nr. 12: "
        "der Text folgt jetzt dem Bild statt „flickt ein Netz“); kein eigenes Kartenteil nötig"
    ),
    "fehlt_im_bild:bus:cedar-creek-aussen.ende_akt1_bus@cedarCreek.aussen": (
        "Story-Fahrt (12.12.2026): #fahrzeug:bus>ankunft in derselben Zeile fährt den Bus der Route "
        "„bus“ bis an den Halt ins Bild; die Prüfung kennt nur feste Kartenbilder"
    ),
    "fehlt_im_bild:bus:cedar-creek-aussen.zedernwald@cedarCreek.aussen": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Rat („nimm lieber den Bus“), seit dem Umbau kein "
        "wartender Bus mehr behauptet"
    ),
    "fehlt_auf_karte:bus:maple-falls-aussen.juno_frueh@mapleFalls.aussen": (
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
    "fehlt_auf_karte:schild:ansehen-tueren.tankstelle_lagertuer@desertSprings.tankstelle": (
        "Das Schild „LAGER“ ist Teil des Türbilds (ds12TuerLager), direkt über der Tür am Auslöser"
    ),
    "fehlt_im_bild:tafel:weg-maple-cedar.gatter_s1@wegMapleCedar.landstrasse": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Die Tafel steht am Ortsausgang von Maple Falls "
        "(anderer Ort); der Zettel verweist nur darauf"
    ),
    "fehlt_im_bild:schild:maple-falls-park.landstrasse@mapleFalls.park": (
        "Akt 1 (Logik Akt 1/2, 8.12.2026): Erzählt den Übergang: Juno wartet am Ortsschild der "
        "Landstraße, auf die der Auslöser führt"
    ),
    # Akt 2/3 (S2)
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
    "fehlt_auf_karte:leiter:weg-desert-summit.earl_k@wegDesertSummit.diner": (
        "Earl holt die Leiter in diesem Satz aus dem Lastwagen"
    ),
    # ---- Bilder-Helfer (9.12.2026; jeder Fall am Ink und an der Karte gelesen)
    "fehlt_im_bild:schild:ironwood-aussen.kauf@ironwood.aussen": (
        "#bild:schild_werkstor zeigt das neue Schild in dieser Zeile; auf der Karte hängt es "
        "(sb5SchildPerfectMove) in der Fassung „vermietet“ an der Kantine"
    ),
    "fehlt_im_bild:schild:ironwood-museum.teague@ironwood.museum": (
        "Das Schild hängt außen über dem Eingang (iw18BahnhofMuseum mit „MUSEUM“ über der Tür); "
        "die Zeile läuft beim Eintreten, innen zeigt die Ansicht die Südwand nur als Streifen"
    ),
    "fehlt_auf_karte:schild:weg-riverton-ironwood.waerterhaus@wegRivertonIronwood.bruecke": (
        "Das Schild ist ins Bild des Wärterhauses gemalt (waerterhaus_vernagelt.png, "
        "werkzeuge/riverton_schilder_0812.py), rechts neben der vernagelten Tür"
    ),
    "fehlt_im_bild:schild:desert-springs-aussen.ankunft_zu_fuss@desertSprings.aussen": (
        "„Das Schild sagt alles“ greift die vorige Zeile auf, die das Ortsschild mit #bild und "
        "#schwenk:ds13Ortsschild zeigt"
    ),
    "fehlt_im_bild:schild:ironwood-aussen.eisenwarenfenster@ironwood.aussen": (
        "Ein handgeschriebenes Schild im Schaufenster zwischen Schrauben und Laternen, Teil der "
        "Ladenfassade und für ein eigenes Kartenobjekt zu klein"
    ),
    "fehlt_im_bild:tafel:weg-cedar-riverton.zugpartie_geloest@wegCedarRiverton.bahndamm": (
        "Die Tafel hält eine Hand aus dem Führerhaus des vorbeifahrenden Güterzugs, kein Kartenobjekt"
    ),
    "fehlt_im_bild:schild:pinewood-camp-aussen.ankunft_camp@pinewoodCamp.aussen": (
        "#bild:schild_camp zeigt das Schild aus dem halben Baumstamm in dieser Zeile"
    ),
    "fehlt_im_bild:schild:weg-maple-cedar.finch_bauer_a@wegMapleCedar.flussweg": (
        "Das Blechschild mit dem Finken steht am Pfosten neben der Bank (mf8Finkenzeichen, 55,20); "
        "der Name enthält kein „Schild“"
    ),
    "fehlt_im_bild:schild:ghost-town-aussen.grab@ghostTown.aussen": (
        "Der Zweig steinSchildGesehen setzt grabGesehen voraus und läuft darum nie über "
        "ghostTown.victorBus (nur vor grabGesehen); vom Auslöser grab (50,34) ist gtSteinSchild "
        "(50,31) im Bild"
    ),
    "fehlt_im_bild:tafel:weg-desert-summit.testteam_gitter_fehlversuch@wegDesertSummit.diner": (
        "Rat nach der Niederlage: weist auf die Tafel im Diner hin, die Szene spielt draußen beim Testteam"
    ),
    "fehlt_auf_karte:tafel:weg-silicon-delacroix.tafel@wegSiliconDelacroix.faehre": (
        "Die Tafel ist ins Bild des Salons gemalt (grünes Diagramm an der Wand neben der Tür) und "
        "steht direkt am Auslöser tafel"
    ),
    "fehlt_auf_karte:schild:weg-riverton-ironwood.waerterhaus_zettel@wegRivertonIronwood.bruecke": (
        "Das alte Schild ist ins Bild des Wärterhauses gemalt (wie waerterhaus); der Zettel darunter "
        "ist für ein eigenes Kartenobjekt zu klein"
    ),
    "fehlt_auf_karte:buehne:silicon-bay-akademie.nova_erstes_treffen@siliconBay.akademie": (
        "„Das Lächeln vom Podium in Riverton“: Erinnerung, kein Podium in der Akademie"
    ),
    "fehlt_im_bild:buehne:herausforderer-spass.bot_bodo_erst@jahrmarkt.festplatz": (
        "Bodo pfeift die Musik mit, die von der Bühne kommt; er steht nicht dort, die Bühne steht "
        "am Festplatz (n9BuehneBegehbar)"
    ),
    "fehlt_auf_karte:zelt:port-delacroix-aussen.bretter_turnhalle@portDelacroix.turnhalle": (
        "Zeitsprung zum Abend am Schlafplatz im Zelt (Wahl „Zum Zelt gehen“); die Zelte stehen auf "
        "port-delacroix-aussen (pd6Zelt), nicht in der Turnhalle"
    ),
    "fehlt_auf_karte:uhr:ironwood-aussen.graham_hale_unterwegs@ironwood.aussen": (
        "Erzählt, wo Graham Hale gerade ist (in der Kantine, Fassung abseits); die Uhr hängt dort, "
        "nicht auf der Außenkarte"
    ),
    "fehlt_im_bild:auto:ironwood-kantine.pokalregal@ironwood.kantine": (
        "„Die Pokale sind in Big Joes Lieferwagen“: der Wagen steht draußen, die Zeile erklärt das "
        "leere Regal"
    ),
    "fehlt_im_bild:bus:weg-ironwood-silicon.zurueck_ironwood@wegIronwoodSilicon.raststaette": (
        "Aufbruchzeile vor dem Kartenwechsel (schwenkstellen_geprueft: aufbruch); der Bus steht an "
        "der Einfahrt der Raststätte (fz11BusAuf)"
    ),
    "fehlt_im_bild:auto:ironwood-aussen.kauf@ironwood.aussen": (
        "Mama und Big Joe handeln in der Zeile und bleiben im Bild; der Lieferwagen steht links am "
        "Platz (56,16) zwei Felder außerhalb, ein Schwenk nähme die beiden heraus (9.12.2026)"
    ),
    "fehlt_im_bild:auto:ironwood-aussen.kauf_danach@ironwood.aussen": (
        "Big Joe, Hank und Priya tragen die Kisten (sie handeln in der Zeile und bleiben im Bild); der "
        "Lieferwagen steht links am Platz (56,16) zwei Felder außerhalb, ein Schwenk nähme die Träger "
        "heraus"
    ),
    "fehlt_im_bild:fass:desert-springs-garage.mira_nach_erinnerung@desertSprings.garage": (
        "Die Ölfässer stehen in der kleinen Garage (ds27Oelfaesser, 4,7), ein Feld neben dem Rand des "
        "Ausschnitts; Ambrose setzt sich als Geist dazu"
    ),
}
