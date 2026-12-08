"""Angesehene Schwenkstellen ohne Schwenk (pipeline/abenteuer/schwenkstellen.py), jede mit Grund.

Warum: Das Werkzeug schlägt für jede Erzählzeile mit einem Stichwort für Sichtbares einen Schwenk
vor. Viele Zeilen brauchen keinen: Die Figur steht schon im Bild, „Turm“ ist eine Schachfigur, die
Uhr ist nur zu hören. Schlüssel: „Datei:Zeilenanfang“ (mindestens 10 Zeichen, ohne Sammlerstrich),
Wert: Grund. Der Dauertest zählt diese Zeilen nicht als offen; jeder Schlüssel muss eine Zeile treffen.

Inventur 3.12.2026 (Rang 4): Die Stellen der Gruppe „im Bild“ sind nachgerechnet wie
sichtbarkeit.py (Ausschnitt im Hochformat in jeder Lage); die übrigen Gruppen von Hand angesehen.
Neue Stellen erst mit ``#schwenk:ZIEL`` versuchen, sonst hier mit Grund eintragen.
"""

# Einzeln begründet (seit 26.11.2026). Die Hotelzeile in capital-arena-aussen fiel am 3.12.2026
# heraus: Sie trägt seit dem 30.11.2026 ein Szenenbild und zählt nicht mehr.
EINZELN: dict[str, str] = {
    "silicon-bay-lobby:Am nächsten Morgen wartet {rivale} draußen am Brunnen": "Der Brunnen steht "
    "draußen auf siliconBay.aussen, wo {rivale} wartet (Spieltest Akt 3, 098); in der Lobby gibt es "
    "keinen.",
    "capital-arena-aussen:Am Pressetisch sitzt Dr. Lin mit einer Mappe": "Spielt in der Halle (halleTuer "
    "mit nachher); Lin und Nova stehen dort, der Vorschlag halleTuer gilt der Außenkarte.",
    "port-delacroix-aussen:Sie geht hinüber zum Zelt.": "Mama verabschiedet sich als Begleiterin zum "
    "Notzelt; die Kamera bleibt beim Helden, der zum Turnier geht (Spieltest Akt 3, 188).",
    "capital-arena-aussen:Nova dreht sich um. Sie sieht dich über die ganze Halle": "Spielt seit dem "
    "28.11.2026 in der Halle (halleTuer mit nachher); der Blick geht von Nova zu dir, die Kamera "
    "bleibt beim Helden.",
    "capital-arena-aussen:Du gehst durch die Glastür in die Halle": "Kurzer Satz nach dem Betreten "
    "(halleTuer mit nachher); der Held steht an der Glastür, die Kamera ist schon dort.",
    "port-delacroix-aussen:„Dach haben wir, Wände nicht": "Text der Postkarte aus Riverton; der "
    "Pavillon ist dort, nicht hier.",
    "cedar-creek-aussen:{not schildCedarGesehen: Zwischen den Bäumen schlägt eine Uhr": "Nur zu hören "
    "(Klang turmuhr4), zu sehen ist die Uhr nicht.",
    "ironwood-aussen:Der Abhang von der Brücke führt hinunter nach Ironwood": "Kurzfassung beim "
    "zweiten Mal; beschreibt den Weg, den der Held gerade gekommen ist.",
    "ironwood-aussen:Über den Hallen leuchtet der Himmel orange auf": "Die Hallen des Werks liegen "
    "außerhalb der Karte; das Leuchten zeigt die Tönung (#licht:ironwood).",
    "maple-falls-wohnzimmer:Mama fragt nicht, wie es dir geht": "Die Kamera steht seit zwei Zeilen bei Mama.",
    "cedar-creek-aussen:Der Flussweg endet an der Bushaltestelle von Cedar Creek": "Kurze Zeile vor "
    "dem Wechsel; die Ankunft selbst läuft als Eingang von Cedar Creek (mittel-4, 25.11.2026).",
    "maple-falls-wohnzimmer:{hectorGetroffen:Hector ruft es in die Küche": "Die Kamera steht seit "
    "der Zeile davor bei Hector.",
    "maple-falls-wohnzimmer:Hector hält das Set ins Licht": "Die Kamera steht bei Hector.",
    "maple-falls-wohnzimmer:Die Pommes kommen. Hector bleibt am Tisch stehen": "Hector steht am "
    "Tisch des Helden; die Kamera ist dort.",
    "desert-springs-aussen:Die Straße flimmert. Nach einer Stunde": "Steht unter dem Szenenbild "
    "wuestenhighway (ab „Ambrose ist leichter seit dem Canyon“ bis zum Knotenende); die Karte ist nicht "
    "zu sehen, das Werkzeug wertet nur die Zeile mit der Marke als Bild.",
}

# Gründe der Gruppen der Inventur vom 3.12.2026.
GRUENDE: dict[str, str] = {
    "im Bild": (
        "Das Beschriebene steht schon im Ausschnitt: nachgerechnet wie sichtbarkeit.py (Hochformat, jede "
        "Lage des Helden und der Figur), meist die Figur, mit der der Held gerade spricht."
    ),
    "gespraech": (
        "Figurendialog: Die genannte Figur spricht mit dem Helden oder sitzt mit ihm am Brett (Partie, "
        "Runde, Simultan); die Kamera steht bei ihr, ein Schwenk zeigte nichts Neues."
    ),
    "am ausloeser": (
        "Dialog eines Auslösers oder Gegenstands: Der Held steht an dem Ort, den die Zeile beschreibt "
        "(Treppe, Steg, Basar, Haltestelle, Tafel); das vorgeschlagene Ziel trifft nur ein Wort."
    ),
    "schachbegriff": (
        "Schachbegriff, kein Kartenobjekt: Turm als Figur, Uhr als Schachuhr am Brett, Brücke als Motiv "
        "der Stellung."
    ),
    "nur zu hoeren": (
        "Nur zu hören (Turmuhr, Wasserfall, Gong, Radio); zu sehen ist nichts, die Kamera bleibt."
    ),
    "anderer ort": (
        "Erinnerung, Gedanke, Postkarte oder Name eines anderen Orts; das Beschriebene liegt nicht auf "
        "dieser Karte."
    ),
    "raum": (
        "Die Zeile meint den Raum, in dem der Held steht (Halle, Werkstatt, Pavillon, Bibliothek, Hütte); "
        "der Vorschlag wäre nur der Ausgang."
    ),
    "erzaehlt": (
        "Erzählter Weg oder Zeitsprung (hinausgehen, Bus, Monate später); der Ort ist nicht auf der Karte "
        "oder die Szene wechselt gleich."
    ),
    "wort": (
        "Das Stichwort meint keinen Ort (Beruf, Notizbuch, Bootsbatterie, ein gesuchter Laden); die Figur "
        "steht vor dem Helden."
    ),
    "letzte zeile": ("Letzte Zeile vor Partie, Simultan oder Dialogende; ein Schwenk käme nicht mehr an."),
    "auftritt": (
        "Der Wagen hält draußen vor der Schule (nicht auf der Karte); zu sehen ist der Auftritt in der "
        "nächsten Zeile (#gehe, begleitende Kamera)."
    ),
    "tagesablauf": (
        "Ein Schwenk zur Figur folgte ihrem Tagesablauf (ortstreue.py, Prüfung schwenk) und fände sie "
        "nicht immer am erzählten Platz (Bank, Feuer); die Zeile bleibt ohne Schwenk."
    ),
    "kurz": (
        "Kurze Regung neben dem Gespräch; Slick spricht gleich weiter, ein Schwenk hin und zurück störte."
    ),
    # Stellen „verlegen“ (Übergangsdialog vor dem Wechsel), angesehen am 4.12.2026: Verlegt sind die
    # Glasbrücke und der Weg zur Hochebene (`nachher` in orte.json); die übrigen bleiben vor dem Wechsel.
    "aufbruch": (
        "Kurze Zeile beim Aufbruch, bevor die Karte wechselt: nennt den Weg und sein Ziel, beschreibt "
        "nichts, was auf der Zielkarte zu zeigen wäre; den Ort zeigt dort die Ankunft."
    ),
    "gesperrt": (
        "Der Übergang ist zu (Tür, Gitter, Schloss, Stamm, Wegsperre): Die Zeile sagt, warum es nicht "
        "weitergeht. Die Karte wechselt nicht, der Held steht vor dem, was die Zeile beschreibt."
    ),
}

# Stellen je Grund: „Datei:Zeilenanfang“ (eng gesetzt, sonst würde die Datei zu lang).
# fmt: off
STELLEN: dict[str, tuple[str, ...]] = {
    "im Bild": (
        "capital-arena-halle:Nova gibt dir noch einmal die", "capital-arena-halle:Nova sitzt noch an Tisch",
        "capital-arena-halle:Nova gibt dir die Hand. Ihre",
        "capital-arena-halle:Die Turnierleiterin ruft eine", "capital-arena-halle:{angesprochen:Die",
        "capital-arena-halle:Am Pressetisch sitzt Dr. Lin",
        "capital-arena-halle:Dr. Lin legt die Mappe auf",
        "capital-arena-halle:Auf der Bühne steht ein",
        "capital-arena-halle:Nova sieht auf die Stellung,", "capital-arena-halle:Kade sitzt bei Nova. Sie",
        "capital-arena-halle:Kade Sterling sieht auf einen",
        "capital-arena-halle:Du legst Dr. Lin deine eigene", "cedar-creek-aussen:Ein großes, glänzendes",
        "cedar-creek-aussen:Das Wort liegt zwischen euch", "cedar-creek-aussen:{gefundenSchluessel:Die Frau",
        "cedar-creek-aussen:Rosa legt die Angel quer über", "cedar-creek-aussen:Das Plakat hängt über",
        "cedar-creek-aussen:Die Haltestelle von Cedar", "cedar-creek-aussen:Mr. Kettering sieht hinüber",
        "cedar-creek-bibliothek:Mrs. Okafor sieht das",
        "cedar-creek-bibliothek:Jonah sitzt im Club am Brett,",
        "cedar-creek-drechslerei:Mr. Dunmore sieht den kleinen",
        "cedar-creek-waschsalon:Mr. Boateng nickt, zieht das",
        "cedar-creek-waschsalon:Du zeigst Mr. Boateng das", "crossroads-aussen:Slick dreht ihn in den",
        "crossroads-aussen:Mira sitzt im Schneidersitz", "crossroads-aussen:Big Joe braucht eine Weile,",
        "crossroads-aussen:Neben dem Speisewagen dampft", "crossroads-aussen:An der Haltestelle hängt ein",
        "crossroads-raststaette:Die Frau hinter der Theke", "crossroads-raststaette:Hinter der Theke steht",
        "crossroads-raststaette:Darlene stellt eine Kiste auf",
        "crossroads-raststaette:In der hintersten Ecke, an", "crossroads-raststaette:Am Fenster steht Theo,",
        "desert-springs-antiquariat:Du legst den Umschlag aus",
        "desert-springs-antiquariat:Mr. Okoro sieht dein Gesicht",
        "desert-springs-aussen:Buck starrt auf das Brett,",
        "desert-springs-aussen:{~Am Motel „Zur Quelle“ summt",
        "desert-springs-aussen:Am alten Bahnhof hält einmal",
        "desert-springs-garage:Als es dunkel wird, kommt", "desert-springs-garage:Draußen reden sie noch.",
        "desert-springs-garage:Durch das offene Tor hört",
        "desert-springs-garage:Mira setzt sich. Ihre Füße",
        "desert-springs-garage:Mira wirft dir die bessere", "desert-springs-garage:Mira hockt auf einem",
        "desert-springs-garage:Mira ist vom Reifenstapel", "desert-springs-garage:Mira sieht herüber, ob ihr",
        "desert-springs-garage:Dot ist siebzig und trägt Lockenwickler",
        "desert-springs-garage:Dot sieht dich an.",
        "desert-springs-garage:Dot zieht ein kleines", "desert-springs-garage:Dot nimmt die Lesebrille ab.",
        "ghost-town-saloon:Am Morgen fegt Mr. Pruitt den", "ghost-town-saloon:In der Tür nimmt Mr. Pruitt",
        "ironwood-aussen:Jetzt ist Januar. An der", "ironwood-aussen:Graham Hale telefoniert am",
        "ironwood-aussen:Graham Hale dreht sich zu", "ironwood-kantine:{~Der Ofen in der Ecke",
        "ironwood-kantine:Er stellt sich als Big Joe", "ironwood-kantine:Big Joe hat Ringe unter den",
        "ironwood-kantine:Big Joe steckt dir die", "ironwood-kantine:Big Joe sitzt auf einem Stuhl",
        "ironwood-kantine:Big Joe zieht einen", "ironwood-kantine:{kaufGesehen:Big Joe holt",
        "ironwood-museum:Über der Tür ein handgemaltes", "ironwood-museum:Mr. Teague ist da. Achtzig,",
        "ironwood-museum:Die Postsäcke liegen in der",
        "ironwood-museum:Mr. Teague sieht dich über", "lockport-aussen:Ein Tau nach dem anderen, und",
        "lockport-aussen:Henriks Boot liegt kieloben", "maple-falls-aussen:Juno sitzt schon auf dem",
        "maple-falls-aussen:Lily sieht dich an, als", "maple-falls-aussen:Auf dem zweiten Stuhl sitzt",
        "maple-falls-aussen:Owen dreht die Karten um.", "maple-falls-aussen:Mrs. Calloway runzelt die",
        "maple-falls-clubraum:Coach Delgado sieht von Sams",
        "maple-falls-clubraum:Sam liegt mit dem Kopf auf", "maple-falls-clubraum:Sam schiebt dir eine Karte",
        "maple-falls-clubraum:Coach Delgado schaltet ihn", "maple-falls-diner:{dinerAbendGesehen:Hector",
        "maple-falls-diner:Ein Gast kommt herein. Hector", "maple-falls-diner:Hector wischt die Theke. Er",
        "maple-falls-park:Auf der Kante der Halfpipe", "maple-falls-park:Rot-weißes Absperrband vor",
        "maple-falls-wohnzimmer:Du stellst dich mit dem Brett",
        "maple-falls-wohnzimmer:Mama lacht. Für einen Moment",
        "maple-falls-wohnzimmer:Mama ist eben von der Frühschicht",
        "maple-falls-wohnzimmer:Du legst das blaue Heft neben",
        "maple-falls-wohnzimmer:Mama liest ihn im Stehen, den",
        "pinewood-camp-aussen:Ezra hat eine Gitarre, auf",
        "pinewood-camp-aussen:Am Abend brennt das Feuer. Du",
        "pinewood-camp-aussen:Sam stellt eine Dame mitten",
        "pinewood-camp-aussen:Dann Räuberschach gegen Lou.",
        "pinewood-camp-aussen:Lou gewinnt. Sie hatte einen",
        "pinewood-camp-aussen:Als die Kleinen in den Zelten",
        "pinewood-camp-aussen:Über euch fällt ein Stern.",
        "pinewood-camp-aussen:Ezra pfeift. Was du schlägst,",
        "pinewood-camp-aussen:Am Kiosk des Camps hängen",
        "pinewood-camp-aussen:Der Steg ragt in den See. Das",
        "port-delacroix-turnhalle:Die erste Runde gewinnst du,",
        "port-delacroix-turnhalle:Die ganze Halle sieht dich",
        "port-delacroix-turnhalle:Er sieht nicht Remy an und",
        "port-delacroix-turnhalle:Die Halle hört es. Sie",
        "port-delacroix-turnhalle:Die Frau mit dem weißen Haar",
        "port-delacroix-turnhalle:Miss Odile stellt die Figuren",
        "port-delacroix-turnhalle:Miss Odile setzt sich dir",
        "port-delacroix-turnhalle:Miss Odile sieht es an. Sie",
        "port-delacroix-turnhalle:Miss Odile legt ihren König",
        "port-delacroix-turnhalle:Miss Odile hat gewonnen. Sie",
        "port-delacroix-turnhalle:Aber als sie steht, steht die",
        "port-delacroix-turnhalle:Remy sieht dich lange an.",
        "port-delacroix-turnhalle:Die ganze Halle klatscht im",
        "port-delacroix-turnhalle:Remy poliert seine Trompete",
        "port-delacroix-turnhalle:Remy zeigt mit dem Kinn zum",
        "port-delacroix-turnhalle:Ein handgemaltes Plakat an",
        "port-delacroix-werkstatt:Céleste hat den Hocker schon",
        "port-delacroix-werkstatt:Einmal, ganz zufällig, stellt",
        "port-delacroix-werkstatt:{~Céleste ist skaten. Auf", "riverton-aussen:Hinter dem Park eine",
        "riverton-aussen:Über der Werkstatt hängt ein", "riverton-aussen:Mrs. Albescu winkt mit einem",
        "riverton-aussen:Vor der Werkstatt steht ein", "riverton-aussen:Nova sitzt auf der Kante des",
        "riverton-aussen:Ein Laden voller Tablets mit",
        "riverton-bahnhofshalle:Mr. Harlan hört die Schachuhr",
        "riverton-bahnhofshalle:Neben der großen Uhr hängt",
        "riverton-bahnhofshalle:Mr. Harlan sieht von seinem",
        "riverton-bahnhofshalle:Auf der Bank unter der Uhr",
        "riverton-bahnhofshalle:Unter der großen Uhr sitzt",
        "riverton-bahnhofshalle:Mr. Harlan hebt den Kopf,",
        "riverton-bahnhofshalle:Er sieht hinauf zur großen",
        "riverton-bahnhofshalle:Die große Uhr tickt. {not",
        "riverton-bahnhofshalle:Eine Uhr, so groß wie ein", "riverton-bahnhofshalle:Er sieht nicht zu den",
        "riverton-bahnhofshalle:Die Uhr schlägt, schwer",
        "riverton-bahnhofshalle:Juno schläft noch auf der",
        "riverton-bahnhofshalle:Du sitzt wieder auf der Bank",
        "riverton-bahnhofshalle:Auf Mr. Harlans Bank liegen", "riverton-bahnhofshalle:Auf der Bank neben",
        "riverton-pavillon:{~Regen trommelt aufs", "riverton-pavillon:Slick hat den Tisch mit der",
        "riverton-pavillon:Slick grinst, schief, mit", "riverton-pavillon:Er beugt sich vor, und einen",
        "riverton-pavillon:Slick legt seinen König nicht", "riverton-pavillon:Slick spielt unten auf der",
        "riverton-pavillon:Slick hat die Steinplatte mit", "riverton-pavillon:Slick kniet in der Mitte und",
        "riverton-pavillon:{angesprochen:Ein Mädchen mit", "riverton-wohnwagen:Draußen läuft der Fluss",
        "silicon-bay-akademie:{linGetroffen:{~Auf den", "silicon-bay-akademie:Dr. Lin sitzt lange still.",
        "silicon-bay-akademie:{theoGetroffen:{~Theo tippt", "silicon-bay-akademie:Er heißt Theo. Er meint es",
        "silicon-bay-akademie:Theo sieht dich an, als", "silicon-bay-akademie:{angesprochen:Vom Ringlicht",
        "silicon-bay-akademie:Nova sieht dich an und dann", "silicon-bay-aussen:Dash kauft dir den Burrito",
        "silicon-bay-aussen:{rivale} sieht zurück zur", "summit-city-aussen:Ein Brunnen mit einem",
        "summit-city-aussen:Das Mädchen vom Brunnen", "summit-city-aussen:{~Am Drachenbrunnen liegt",
        "summit-city-aussen:Ein Plakat am Platz:", "summit-city-huette:{rivale} wärmt sich am Kamin,",
        "summit-city-huette:Sie und Ward sehen einander", "summit-city-huette:In die Hütte lässt Ward ihn",
    ),
    "gespraech": (
        "silicon-bay-akademie:Am Abend ist die Akademie fast", "silicon-bay-lobby:{rivale} wartet draußen am",
        "cedar-creek-waschsalon:Maschinen brummen, warme",
        # Nach dem Abspann (5.12.2026): Okoro, Lily und Mama sprechen mit dem Helden.
        "desert-springs-antiquariat:Mr. Okoro sieht von",
        # Abenteuer 4 und 5 (5.12.2026): Teague, Mrs. Calloway und Hector sprechen mit dem Helden.
        "ironwood-museum:Mr. Teague zieht gerade", "ironwood-museum:Das Wachs hält noch.",
        "ironwood-museum:Mr. Teague löst das Wachs", "ironwood-museum:Mr. Teague hört zu, als",
        "maple-falls-aussen:Du gibst Mrs. Calloway", "maple-falls-aussen:{amplatz:Mrs. Calloway sieht",
        "maple-falls-diner:Hector wischt die Theke. Neben", "maple-falls-diner:Hector nimmt das Bild mit",
        "desert-springs-antiquariat:Mr. Okoro legt den",
        "desert-springs-antiquariat:Mr. Okoro hat die ganze",
        "desert-springs-antiquariat:Mr. Okoro hat das Heft",
        "maple-falls-aussen:Lily steht vor ihrem", "maple-falls-aussen:Lily hat das Kreidebrett",
        "maple-falls-aussen:Lily kaut auf ihrer", "maple-falls-aussen:Lily sagt es vor sich",
        "maple-falls-aussen:Lily zieht Caleb am", "maple-falls-aussen:Caleb starrt auf das",
        "maple-falls-aussen:Caleb grinst. „Siehst", "maple-falls-aussen:Lily setzt sich ans",
        "maple-falls-aussen:Im zwölften Zug zieht", "maple-falls-wohnzimmer:Mama hat einen Stapel",
        "maple-falls-wohnzimmer:Mama dreht die Karte",
        "desert-springs-aussen:An der Tankstelle steht ein",
        "desert-springs-garage:In der Garage ist es still.",
        "desert-springs-garage:Mira zieht die Hand zurück", "ironwood-kantine:Am Tisch am Fenster ist ein",
        "ironwood-kantine:Big Joe hat die Augen", "ironwood-kantine:{feierGesehen:Big Joe reibt",
        "ironwood-kantine:Mama schlägt das blaue Heft", "maple-falls-aussen:Auf dem zweiten Stuhl liegt",
        "maple-falls-aussen:Das Fahrrad steht fertig am", "maple-falls-aussen:Carla sitzt am Brett mit dem",
        "maple-falls-aussen:Lily schiebt das Plastikpferd", "maple-falls-clubraum:Coach Delgado hat die",
        "pinewood-camp-aussen:Er drückt dir einen", "pinewood-camp-aussen:Sam springt auf und reißt die",
        "pinewood-camp-aussen:Dex und Mae klatschen sich", "pinewood-camp-aussen:Ezra reißt ein Blatt von",
        "port-delacroix-aussen:Am Kai liegt ein Boot", "port-delacroix-turnhalle:Remy legt die Trompete weg.",
        "port-delacroix-werkstatt:Céleste sieht auf den Hocker.", "riverton-aussen:{rivale} steht unter dem",
        "riverton-aussen:Eli spielt heute unter der", "riverton-aussen:Eli sitzt am Rand unter der",
        "riverton-bahnhofshalle:Pops bündelt Zeitungen. Er", "summit-city-aussen:Sol lacht und schiebt dir",
        "summit-city-aussen:Sol schiebt den Drachen neben",
    ),
    "am ausloeser": (
        "riverton-aussen:Die Tür des Wohnwagens steht",
        # Abenteuer 7 (6.12.2026): Ladentür am Hafen, der Held steht davor (Satz vor dem Wechsel).
        "silicon-bay-kellerclub:Die Tür des leeren Ladens", "silicon-bay-kellerclub:Die Ladentür ist offen",
        "capital-arena-aussen:Die breite Treppe vor der", "capital-arena-aussen:Auf der Treppe vor der Arena",
        "cedar-creek-aussen:Der Bücherbasar der", "cedar-creek-aussen:Auf einem Tisch neben der",
        "cedar-creek-aussen:Im Schilf am Steg glänzt", "cedar-creek-aussen:Der Steg liegt still in der",
        "cedar-creek-aussen:Der Bach glitzert unter dem", "cedar-creek-aussen:Der Bus fährt um sieben. Am",
        "crossroads-aussen:Ganz oben, neu angeschraubt:", "ironwood-aussen:Der Bus nach Riverton fährt",
        "ironwood-kantine:Wo das Stahlbrett stand, ist", "lockport-aussen:Ein Tau rutscht, das Boot",
        "maple-falls-park:Die Bank ist leer. Mr.", "maple-falls-park:Juno wartet an der",
        "pinewood-camp-aussen:Der Kiosk des Camps. Ezra hat", "riverton-aussen:Unter der Brücke spielt der",
        "riverton-aussen:Unter der Brücke spielt ein", "riverton-pavillon:Am Geländer zum Fluss steht",
        "riverton-pavillon:Auf dem Geländer stehen", "silicon-bay-aussen:{~Die Infosäule zeigt einen",
        "summit-city-aussen:Über dem Marktplatz hängen", "summit-city-aussen:Am Abend leuchten die",
    ),
    "schachbegriff": (
        "maple-falls-aussen:Du stellst ihr eine", "maple-falls-aussen:Dann nimmt sie den Turm",
        "capital-arena-halle:Er spielt, als würde das Haus", "capital-arena-halle:Neben der Uhr liegt etwas",
        "capital-arena-halle:Ambrose steht an der Bande", "capital-arena-halle:Einen Turm, und ein Feld",
        "capital-arena-halle:{zugerratenTurm:Ambrose sieht", "ironwood-museum:Ins Wachs ist ein Turm",
        'capital-arena-ubahnhof:"remis": {rv_Er} hält dir die',
        "cedar-creek-aussen:Die Zwillinge sitzen noch auf",
        "cedar-creek-bibliothek:Stille. Die Uhr tickt.", "desert-springs-garage:Gegen einen Läufer und einen",
        "ghost-town-saloon:Ein Turm gegen zwei Springer.", "ghost-town-saloon:{rv_Sein}e Springer decken",
        "ironwood-aussen:Am Güterbahnhof sitzt ein", "ironwood-aussen:Das Kreidebrett ist halb",
        "ironwood-kantine:Die Nadel liegt auf dem", "ironwood-kantine:Dahinter, auf derselben",
        "ironwood-kantine:Mamas Hand schwebt schon über", "ironwood-museum:Du siehst noch einmal durch",
        "ironwood-museum:Ein Turm, zum Schlagen", "ironwood-umkleide:Du hältst die Laterne in das",
        "maple-falls-dachboden:Die Figuren stehen mitten in",
        "port-delacroix-turnhalle:Sechs Züge später steht dein",
        "port-delacroix-werkstatt:Das größte ist der König. Das",
        "port-delacroix-werkstatt:„Zeig es noch mal. Das mit",
        "riverton-pavillon:Steintische mit eingelassenen", "riverton-pavillon:Er schlägt auf die Uhr. Dann",
        "riverton-pavillon:Er steckt dir die Nadel an,", "silicon-bay-akademie:Eine andere Partie. Ein Opfer",
        "silicon-bay-aussen:Der Mann im Anzug gegenüber", "silicon-bay-aussen:Seine Uhr lief. Er hat",
        "summit-city-aussen:Auf dem Gipfelfelsen steht", "summit-city-huette:Ein Turm, der hängt und hängt",
        "summit-city-huette:Nach dreißig Zügen hat", "summit-city-huette:{rivale} zieht den Turm.",
        "summit-city-huette:Ward zieht ihren König ein", "summit-city-huette:Er stellt die polierte",
        "summit-city-huette:{angesprochen:Ein alter Mann",
        # Abenteuer 7 (6.12.2026): „Keine Uhr“ meint die Schachuhr, die im Kellerclub fehlt.
        "silicon-bay-kellerclub:An vier runden Tischen", "silicon-bay-kellerclub:Vor Nova steht ein",
    ),
    "nur zu hoeren": (
        "capital-arena-halle:Aus der Halle kommt ein Gong.", "cedar-creek-archiv:Über dir schlägt die Uhr.",
        "cedar-creek-bibliothek:Die Uhr im Türmchen tickt.",
        "cedar-creek-bibliothek:Über euch schlägt die Uhr,",
        "cedar-creek-bibliothek:Über euch tickt die Uhr im",
        "desert-springs-garage:Abend in der Garage. Grillen,",
        "maple-falls-dachboden:Es ist still im Zimmer.", "maple-falls-dachboden:Unten summt der Kühlschrank.",
        "maple-falls-dachboden:Lange kommt keine Antwort.",
        "maple-falls-dachboden:Du hörst den Wasserfall noch",
    ),
    "anderer ort": (
        "weg-ironwood-silicon:Du denkst an eine andere Brücke",
        "desert-springs-antiquariat:Obenauf liegt ein Heft",
        # Abenteuer 4 und 5 (5.12.2026): Postkarte von Teague, Tischset von Hector im Poststapel.
        "maple-falls-wohnzimmer:Eine Postkarte mit einem", "maple-falls-wohnzimmer:Eine Postkarte aus Iron",
        "maple-falls-wohnzimmer:Ganz unten ein Tischset",
        # Abenteuer 6 und 7 (6.12.2026): Karte von Tamsin, Postkarte von Theo im Poststapel.
        "maple-falls-wohnzimmer:„Eli aus dem Park wohnt", "maple-falls-wohnzimmer:Eine Postkarte aus Silicon",
        "maple-falls-wohnzimmer:„Acht Kinder, ein Heizlüfter",
        # Spieltest X3 (7.12.2026): Slick erzählt vom Absperrbock am Pavillon; der liegt auf riverton.aussen.
        "riverton-wohnwagen:Vor dem Pavillon steht schon ein",
        "capital-arena-aussen:Dann lacht er, laut, von ganz", "cedar-creek-aussen:Unten im Archiv der",
        "crossroads-raststaette:König der Hügel, von Abe am",
        "crossroads-raststaette:Königsrennen, von Earl am",
        "crossroads-raststaette:Räuberschach, vom Lagerfeuer",
        "crossroads-raststaette:Tandem, vom Lagerfeuer im",
        "crossroads-raststaette:Blindschach, von Greta an der",
        "crossroads-raststaette:Neben den Regalen steht ein",
        "desert-springs-garage:Es ist wie ein Sturm. Aber du",
        "desert-springs-garage:Er beginnt zu lachen. Das",
        "desert-springs-garage:Du denkst an einen Wohnwagen", "desert-springs-garage:Oben ein Wasserfall.",
        "ghost-town-saloon:Durch die Schwingtür siehst", "ironwood-aussen:Der Fernbus nach Silicon Bay",
        "maple-falls-wohnzimmer:Du sagst alles in einem",
        "port-delacroix-werkstatt:Claire hat aufgepasst. Das",
        "riverton-bahnhofshalle:Mit jedem Schlag wird die", "riverton-pavillon:Am Montag, nach der Schule,",
        "summit-city-bergladen:Auf der Theke steht ein",
    ),
    "raum": (
        "port-delacroix-turnhalle:Am nächsten Morgen ist die Halle",
        "weg-silicon-delacroix:Die Fähre legt ab. Mama",
        "maple-falls-diner:„Schachabend im Diner. Wer", "maple-falls-diner:Am Abend ist das Diner voll",
        "weg-ironwood-silicon:Glas unter den Schuhen. Zwölf", "weg-ironwood-silicon:Die Brücke ist aus Glas.",
        "capital-arena-halle:In der Halle hält jemand die", "capital-arena-halle:Ein Raunen geht durch die",
        "capital-arena-halle:{rivale} legt {rv_sein}en", "cedar-creek-bibliothek:In der Bibliothek flüstert",
        "cedar-creek-bibliothek:Coach Delgado pfeift. In der",
        "port-delacroix-turnhalle:Das Turnier ist in der", "port-delacroix-werkstatt:{abschiedGesehen:Die",
        "port-delacroix-werkstatt:Die Werkstatt wird wieder",
        "port-delacroix-werkstatt:Das Gold verblasst. Du stehst",
        "riverton-pavillon:Der Regen trommelt noch immer", "riverton-pavillon:Vom Fluss weht ein kühler",
        "riverton-pavillon:Ambrose steht nicht neben", "riverton-pavillon:Im Pavillon stehen",
        "summit-city-huette:{rivale} klatscht, allein,",
    ),
    "erzaehlt": (
        "desert-springs-garage:{not abendMotelGesehen: Draußen ist es",
        "cedar-creek-aussen:Es ist Oktober geworden. Ihr", "maple-falls-park:Juno geht neben dir her, den",
        "maple-falls-park:Juno wartet am Ortsschild. Zwei",
        "capital-arena-halle:Hinten in der Halle, beim", "capital-arena-halle:Als die Halle leer wird,",
        "cedar-creek-aussen:Erst auf dem Weg zum Steg,", "ghost-town-saloon:In der Nacht schlaft ihr im",
        "ironwood-aussen:Im Dezember, auf der Treppe", "maple-falls-park:Ihr geht ein Stück am Teich",
    ),
    "wort": (
        "ironwood-kantine:Kranführer, dreißig Jahre,", "ironwood-kantine:Eine junge Frau mit Bauhelm",
        "riverton-aussen:Juno fragt nach dem Weg zu", "silicon-bay-aussen:Er zieht unter der Theke eine",
    ),
    "letzte zeile": (
        "port-delacroix-turnhalle:Drei Tische, drei Kinder. Am",
        "port-delacroix-werkstatt:Das Gold verblasst. Henri",
    ),
    "auftritt": (
        "maple-falls-clubraum:Ein schwarzer Wagen hält vor",
    ),
    "tagesablauf": (
        "maple-falls-park:Mr. Abernathy wartet oben auf", "pinewood-camp-aussen:Ezra, der Betreuer von der",
        "pinewood-camp-aussen:Ein junger Mann mit Gitarre",
    ),
    "kurz": (
        "riverton-pavillon:Ein Murmeln geht durch die",
    ),
    "aufbruch": (
        "capital-arena-aussen:Der Weg führt zurück zum", "port-delacroix-aussen:Zurück auf den Deichweg",
        "port-delacroix-aussen:Am Bahnhof wartet der Wüstenzug", "silicon-bay-aussen:Die Glasbrücke führt",
        "weg-ironwood-silicon:An der Raststätte wartet",
        "weg-silicon-delacroix:Die Fähre legt bald wieder", "weg-summit-crossroads:Der Steg führt zurück,",
    ),
    "gesperrt": (
        "capital-arena-innenstadt:Das Rollgitter ist zu", "lockport-aussen:Das Geländer des Stegs liegt",
        "maple-falls-park:Hinter der Brücke liegt eine", "port-delacroix-aussen:Am Bahnhof steht ein Zug",
        "riverton-aussen:Ein Wohnwagen am Fluss, ein", "riverton-aussen:Slick ist noch drüben im",
        "riverton-aussen:Ein Holzschuppen hinter der", "silicon-bay-aussen:Am Kai liegt eine Fähre nach",
        "weg-desert-summit:Eine schmale Tür an der Seite", "weg-desert-summit:Hinter der Tankstelle liegt",
    ),
}
# fmt: on

GEPRUEFT: dict[str, str] = EINZELN | {s: GRUENDE[grund] for grund, liste in STELLEN.items() for s in liste}
