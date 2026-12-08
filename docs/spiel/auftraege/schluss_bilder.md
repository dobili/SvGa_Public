# Schlussrunde „Text gegen Bild“: laufende Liste (8.12.2026)

Auftrag: alle offenen Bildwünsche „Text gegen Bild“ der Akte 1 bis 4 und des Nachspiels, die die
Vorrunde (Bericht `arbeit/spieltest-0812/r155c-bericht.md` im privaten Paket) nicht geschafft hat,
dazu die GEMELDET-Einträge mit Bildwunsch in `pipeline/abenteuer/lageangabe_geprueft.py`,
`anwesenheit_geprueft.py` und `sprecherort_geprueft.py`. Figurenbilder (PixelLab) gehören nicht
dazu: Seit 0.3.157 folgen die Texte den Figurenbildern.

Werkzeuge (privates Paket): `werkzeuge/gemini_schluss_0812.py` (Gemini-Bilder, Aufträge in
`ki-roh/gemini-api_08-12_schluss/auftraege_s.py`; Gemini zeichnet nur, Regel 7a) und
`werkzeuge/schluss_flach_0812.py` (flache, selbst gezeichnete Bilder und Nacharbeiten).

## Erledigt

| Akt, Szene | Fund | Lösung |
| --- | --- | --- |
| 4, 172 | Wegweiser in Crossroads ohne Schild „Capital Arena“ | neues Blechschild „CAPITAL / ARENA“ oben am Städtewegweiser (`wegweiser_staedte_arena.png`, 32 × 80, flach), Wegweiser eine Kachel höher gesetzt, Fuß bleibt |
| 4, 158 | Werksbus blau, ohne Rost und Aufschrift | grauer LimeZu-Bus mit Rostflecken und „IRONWOOD“ auf dem Dach (`werksbus_rost.png`, `cr12WerksbusRost`), Schwenk im Dialog auf den neuen Bus; der Parkplatz ist inzwischen voll |
| 4, 174 | „Die Rinder machen widerwillig Platz“: in der Fassung „Gatter offen“ keine Rinder | Rinderschar `rinderRand` am Straßenrand hinter dem offenen Gatter; in der Grundfassung stehen Gatter und Rinder (Schar) schon |
| 4, 161 | Variantentisch: drei gleiche Bretter | kleines Brett mittig, Mini-Reisebrett (flach), Kiste mit Märchenfiguren, Holzente, Glasdrache (Gemini) |
| 4, 164 | „An der Wand hängen Postkarten aus allen Städten“ | Holztafel voller Postkarten an der Wand zwischen den Fenstern (Gemini, `cr12Postkartenwand`) |
| 4, 096 bis 107 | Drachenfest: keine zwanzig Bretter auf Bierbänken | am Festabend (`wardBleibGesehen und nicht drachenfestVorbei`) vier Biertische rund um den Brunnen, die zwei Garnituren vom Aufbau dazu, je drei Bretter (18 + 2 Drachenbretter = 20); Bierbank mit Katalogangabe `platte` |
| 4, 157 | „Am Ortsausgang steht Mama mit dem Auto“ | blaues Auto am Weg zum Ortsausgang, solange die Abfahrt bevorsteht (`nadelSummitCity und nicht abschiedSummitGesehen`) |
| 4, 175 | Überlandbus fehlt | blauer Überlandbus an der Haltestelle am Ende der Hauptstraße von Ghost Town bis zur Grabszene; Zeile 21 bleibt frei zum Ausgang |
| 4, 177 | „Mr. Pruitt hat eine Laterne auf die Theke gestellt“ | Laterne auf der Theke des Saloons (Theke mit Platte in `platten.json`) |
| 4, 228 und 240 | Linse steht draußen im Gras, Text sagt „im Wärterhaus“; kein Logbuch | Linse und Auslöser `fundLinse` ins Wärterhaus, Abe kommt dort durch die Tür (`wegGhostCapital.abeWaerterhaus`, `auftritt.wartet`), offenes Logbuch auf der Truhe |
| 4, 217 und 222 | Weltschachtag: keine Tafel, kein Publikum im Bild | die fünf Klapptische mit Brettern als lange Tafel direkt vor der Bühne, Abe auf der Bühnentreppe, Auslöser daneben; fünf Spieler an den Brettern, vier Zuschauer |
| 3, 128 | Fischhalle ohne Netze, Tor, Aufschrift | alte Fischhalle (Gemini, gleicher Umriss wie der Fischladen) mit Holztor, Netzen an der Fassade und Schild „FRESH FISH / DAILY“ |
| 3, 294 und 296 | Kein Schwimmbecken, kein Liegestuhl, kein Tisch mit Brief | leeres Motelbecken mit Kakteen (vorhandenes Bild) am Parkplatz im Bildausschnitt des Motel-Auslösers, Liegestuhl, Beistelltisch mit Fernschachbrief (flach) |
| 4, 202 bis 207 | Hotel und Post in Ghost Town innen gleich (gleiche Theke mit Kasse und Kerze) | Post: Postfächer mit Briefen (Gemini) statt Archivregalen, Postschalter mit Messinggitter (flach); Hotel: Schlüsselbrett hinter der Rezeption (flach), Gästebuch statt Kasse |
| 3, 195 | „Am Kai liegt ein Boot kieloben auf zwei Böcken“, „Auf einem Eimer steht ein Brett“ | Boot kieloben auf Böcken (Gemini, schmal, Kai bleibt begehbar), Brett auf dem Eimer, Batiste schaut zum Brett |
| 4, 188 | Amboss mit Hufeisen nicht zu sehen | Amboss auf Holzklotz mit Hufeisen im Sand vor der Schmiede (Gemini) |
| 2, 176 | Bushaltestelle: Holzhäuschen statt Blechtafel, kein Haltestellenschild | Haltestellenschild und Rätseltafel aus Blech (Gemini) statt des Holzhäuschens, beide Fassungen |
| 3, 284 und 330 | „Hinter der Motel-Theke hängt eine Weltkarte voller Nadeln“, „Dot legt ein kleines Steckbrett auf die Theke“: Garage ohne Theke und Karte | in der Garage eine kleine Theke mit Steckbrett (Gemini), dahinter an der Wand die Weltkarte voller Nadeln (Gemini); Dot steht daneben |
| 2, 135 | „An der alten Stahlbrücke“: Brücke aus Stein | Straßenbrücke von Ironwood mit grün gestrichenem, genietetem Stahlgeländer (flach), alle drei Fassungen |
| 2, 135 und 227 | „Er steigt in den Bus an der Schnellstraße“, „Der Bus nach Silicon Bay hat den Motor an“: kein Bus | blauer Linienbus an der Haltestelle, solange beide Szenen bevorstehen (`nadelIronwood > 0 und nicht abfahrtSiliconGesehen`) |
| 4, 243 | „Abe legt das Netz weg und stellt ein Brett auf die Kiste“ | Netzgestell neben Abe, Kiste mit Brett |
| 4, 115 | Sol: „Vor ihr ein Brett und eine Uhr“ | Brett und Schachuhr vor Sol am Boden |
| 4, 248 | „Auf dem Platz stehen Busse“: grauer Bus mit Rostflecken, Kleinbus „RIVERTON“ aus Klebeband, türkiser Lastwagen, Pick-up | Werksbus (wie in Crossroads), Kleinbus mit Klebebandschrift (flach), türkiser Foodtruck und Pick-up auf dem Platz vor der Arena |
| 4, 225 | „Auf der Bank am Weg sitzt ein Mann mit gelbem Rucksack“ | Bank unter dem Wanderer am Seeufer |
| 3, 135 und 136 | Eisenwarenladen: Held steht draußen, Text erzählt Öl, Holz, Theke und alten Mann | neuer Innenraum `siliconBay.eisenwaren` (10 × 10, passt in die Fassade „HARDWARE“) mit Lochwand, Regal, Werkzeugschrank, Theke mit Kasse und Schraubengläsern (flach), alter Mann dahinter (Statist); Tür an der Fassade, Dialog `eisenwaren` und Quest-Ziel der Batterie nach drinnen verlegt |
| 2, 137 | Nova „lächelt in die Kameras“: keine Kameras | zwei Fernsehkameras auf Stativ vor dem Podium (Gemini), bis `novaGesehen` („Die Kameras sind weg“) |
| 2, 143 | Anleger und Ashford Belle | Lastkahn Ashford Belle (Gemini) am Anleger, wenn `lastkahnFrei`, in allen Fassungen von Riverton; sonst ist der Anleger leer. Kapitän Ruben fehlt weiter (Figurenbild, GEMELDET angepasst) |
| 3, 175 | „Im Sand am Deich liegt eine Muschel“: Wiese, kein Sand | Sandstelle am Ende des Wegs, Muschel (Gemini) bis `muschelGefunden` |
| 4, 249 | Halle: „Scheinwerfer“, „An den Wänden laufen Partien“ | zwei Bühnenscheinwerfer neben der Bühne, drei Wandbildschirme mit laufender Partie (Gemini); Tribünen mit Publikum gab es schon |
| 4, 271 | „Kinder aus acht Städten rennen zwischen den Fahnenmasten“ | gab es schon (kindA, kindB) |
| GEMELDET | `bank:ward:summit-city-huette.ward_lektion` | Fehlalarm: „Parkbank“ steht nur im Zweig außerhalb der Hütte, Ward sitzt dann laut Tagesablauf auf der Parkbank am Marktplatz; nach GEPRUEFT verschoben |

## Offen mit Grund

| Fund | Grund |
| --- | --- |
| GEMELDET `bild:tamsin:riverton-pavillon.tamsin_erstes_treffen` | Text sagt „Schachuhr unter dem Arm“, Tamsin sitzt am Boden: braucht ein Sitzbild mit Uhr (PixelLab, nicht in diesem Auftrag) |
| GEMELDET Kletterinnen, Kapitän Ruben, Henrik (anwesenheit) | brauchen Figurenbilder (PixelLab) |
| 4, 271 „Auf der Stufe liegt ein Brett“ | der Held legt es mitten im Gespräch hin; Möbel mit `wenn` wechseln nur beim Betreten der Karte |
| 3, 080 Glasbrücke, 4, Diner-Anreise | Lage von Auslöser und Anreise (Logik, nicht Bild), siehe r155c |
| 3, 154 „Im Salon der Fähre“ | braucht einen Innenraum der Fähre; offen |
| 3, 283 Tomás unter dem Auto, 287 Keller, 2, 120 Dachzimmer | Figurenhaltung oder neue Innenräume; offen |

## Runde 2 (8.12.2026, nach 0.3.160)

Bildfunde B6, B9, B13, X2 der Bündel; Text folgt dem Bild, wo nur der Text abweicht (Logik-Helfer).

| Akt, Szene | Fund | Lösung |
| --- | --- | --- |
| 4, 083 bis 090 | Wards Hütte: Thermometer am Auslöser „leerer Haken“, keine Teekanne, Holz nur halb hoch | Auslöser `pokal` (Thermometer) und `foto` (leerer Haken) getauscht, leerer Haken mit hellem Fleck an der Wand (flach), hohe Holzstapel bis unter die Mauerkrone (zwei LimeZu-Stapel, flach), Teekanne (Gemini) auf der Kommode; auf Wards rundem Tisch ist neben dem Brett kein Platz (Regel 10.81), die drei Tassen bleiben offen |
| 4, 137 | Bergladen: keine Gipfelkarten | drei gerahmte Gipfelkarten über der Theke (Gemini); Seile im Regal gab es schon |
| 3, 087 | Akademie: Ringlicht ohne Kamera | Fernsehkamera auf Stativ neben dem Ringlicht |
| 3, 253 und 257 | Henris Werkstatt: Foto rechteckig statt oval | ovales Foto: junger Mann mit hohem Kragen vor einem Brett (Gemini) |
| 3, 326 und 327 | Buck: roter Pkw, kein Brett auf der Haube | rostiger Pick-up mit Brett auf der Motorhaube, beide Fassungen |
| 3, 392 | Tankstelle: Tür ohne Schild | Lagertür mit Blechschild „LAGER“ und Ölfleck am Griff (flach) |
| 3, 188 | Musikhaus-Ruine: Schild leer und gerade | Schild „MAISON DE / MUSIQUE“ hängt schief an einer Schraube (flach, neue Fassung des Ruinenbilds) |
| 3, 333 | Bodenluke mit Teppich und Ring | war schon da (Luke der Vorrunde mit Teppichecke und Eisenring) |
| 2, 207 bis 213 | Drohne über dem Kanal | war schon da (fliegt über dem Kanal) |
| 4, 182 und 183 | Nachtszene hell | trägt inzwischen `#licht:nacht` (anderer Helfer) |
| 4, 102 | Felsplateau: kein Tal, keine Gondel | Großbild „Tal mit Gondel“ (Gemini) zur Zeile am Fernrohr, nur am Tag und Morgen (`tageszeit`) |
| 4, 142 und 143 | Bergstation: Wolkenmeer ohne Gipfel und Gondel | Szenenbild „Wolkenmeer“ (Gemini) für die zwei Zeilen am Geländer, außer nachts |
| 2, 138 | Bildschirmtische ohne Glasdach | kleines Glasdach auf vier Stahlstützen über jedem Tisch, alle vier Kartenfassungen (flach) |
| 2, 145 | Albescus Werkstatt ohne Rollladen und Schild, kein Besen | Rollladen vor dem Schaufenster, abblätterndes Schild „ALBESCU BIKES“ (flach), Besen mit Kehrblech am Hocker |
| 3, 101 | Dash ohne Lieferrad | Fahrrad mit grüner Lieferkiste neben der Bank (flach) |
| 3, 259 | Musikhaus-Ruine: drinnen kein Regen | Regenfäden durch das Dachloch in die Pfütze (flach) |
| 3, 394 bis 396 | Diner: blauer Laster fehlt | blauer Lastwagen des Testteams über ihrem Tisch, solange es dort steht; Diner, Leuchtschild und Tankstelle standen schon auf der Karte |

Offen für die Logik-Helfer (Text gegen Bild, nicht meins):

- Akt 3, 188 gegen 259: Außen hängt das Schild „an einer einzigen Schraube“ über dem Eingang (so jetzt auch das
  Bild), innen „lehnt das Schild vom Eingang an der Wand“, beides im Ruinenzustand.
- Akt 3, 259 gegen 261: Erst fällt Regen durch das Dach, dann um 19 Uhr ein Lichtstreifen in die Pfütze.
- Akt 3, 101: Der Mann im Anzug, der aufsteht und geht, ist eine Figurenhandlung.

## Runde 3 (8.12.2026 nachmittags, Bündel D der Abendläufe)

| Akt, Szene | Fund | Lösung |
| --- | --- | --- |
| 2, 139 und 140 (abends 032) | Laden „STORE“ ohne Logo, Tablets, Leute | Tafel mit dem Springer-Logo von Perfect Move, acht Tablets und Werbestreifen im Schaufenster (flach), zwei Schaulustige tagsüber |
| 2 abends, 028 | Ironwood beim Verkauf: kein schwarzer Wagen, kein Lieferwagen | Graham Hales schwarzer Wagen (LimeZu-Auto schwarz lackiert) und Big Joes Lieferwagen auf dem Platz, solange die Kaufszene ansteht |
| 2 abends, 055 | Johanna ohne Skateboard | Skateboard neben ihr (flach) |
| 2 abends, 062 | Kein Zahnrad, keine Krähen am Zaun | rostiges Zahnrad am Zaun bis zum Fund (flach), die drei Krähen sitzen jetzt am Zaun; Fabrikruine mit Baum und Meilenstein standen schon |
| 2 abends, 064 | Keine Konservendose am Rastanleger | treibende Dose neben dem Steg bis zum Fund (flach) |
| 2 abends, 072 | Keine Taube bei Dime | eine Taube läuft vor Dime herum |
| 3 abends, D | Glasbrücke, Felsbogen, Eisenbrücke, Glashäuser, Weltkarte, Seilbahn | stehen auf den Karten (zum Teil nach dem Lauf gebaut); Glashäuser und Summit City haben inzwischen einen Schwenk |

Offen für die Logik-Helfer (Bild steht, Text spielt woanders):

- Glasbrücke: Der Dialog läuft bei der Ankunft am Ostrand, das Glasdeck beginnt etwa 50 Felder weiter
  westlich (x 42 bis 90). Schwenk auf das Deck oder Text an einen Auslöser auf der Brücke.
- Felsbogen: Der Bogen ist am Aussichtspunkt zu sehen, die Brücke von 1879 steht 42 Felder weiter westlich;
  „bleibt ihr an der Brücke stehen“ und „Er legt die Hand auf das Eisen“ laufen am Aussichtspunkt.
- Desert Springs: Pool (Held „am Rand des Schwimmbeckens“) und Bahnhof mit Veranda brauchen `#stelle` oder
  `#schwenk`; die Akademie hat Tischreihen statt „dreißig Plätze im Halbkreis“.
- Riverton: Zwei Beschreibungen desselben Ladens direkt hintereinander (Ambrose-Blickpunkt und Auslöser).
- Ironwood: Hank und Priya tragen das Stahlbrett (Figurenhandlung); Dime hält die Mütze nicht in der Hand.

## Runde 4 (8.12.2026, Durchsicht Akt 4 und Nachspiel gegen den Text)

| Ort | Fund | Lösung |
| --- | --- | --- |
| Capital Arena, Vorplatz | Arena als gelber Palast mit Säulen; Text, Roman und Szenenbild „hotel-arena“: „rund und weiß, mit einem Dach wie eine Muschel“ | neue Arena (Gemini S31): rund und weiß, Muscheldach mit Rippen, Fensterband, Glastüren über der breiten Treppe; Fußabdruck, Tür und Treppe an derselben Stelle, Maske nach dem runden Umriss neu |
| Capital Arena, Vorplatz | Banner „STATE CHAMPIONSHIP“ statt „Band mit acht Gesichtern“ | Band mit acht Porträts über der Tür, das vierte mit Ketchup am Kinn (flach); das Banner bleibt in der Halle und in Desert Springs |
| Capital Arena, Vorplatz | rote Wimpel; Text: „Auf jeder ein König, schwarz auf weiß“ | Fahnen mit weißem Tuch und schwarzem König (flach) |
| Maple Falls, Wohnzimmer nach dem Epilog | kein Poststapel | ein Jahr Post mit Gummiband auf dem Esstisch, bis Mama sie übergeben hat (flach) |
| Maple Falls, Dachboden, Diner, Halle | rundes Fenster, Schaukelstuhl, Tisch mit Brett; Tischset-Rahmen; Tribünen, Scheinwerfer, Bildschirme | passen schon |

## Runde 5 (8.12.2026 abends, neue Bündel Akt 3 gründlich und Akt 4)

| Akt, Szene | Fund | Lösung |
| --- | --- | --- |
| 4, 005 | Plakat an der Seilbahn ohne „acht Gesichter“ | Meisterschaftsplakat mit acht kleinen Gesichtern (zweites Nova, viertes der Rivale in Weiß, achtes der Held mit Ketchup); dieselbe Reihenfolge auf dem Band über der Arena (Held jetzt das achte) |
| 4, 001 | Juno „sitzt schon hinten in Dots Auto“, kein Auto | Dots blaues Auto am Ortsausgang von Desert Springs bis zum Aufbruch (wie im Bild vom Wüstenhighway) |
| 4, 026 | Saloon: keine Sonnensäule durch das Dachloch | Lichtkegel schräg auf den Spieltisch (Art „licht“, verblasst nachts); die Laterne auf der Theke stand schon |
| 3 gründlich, 022 | Serverraum ohne „lange Reihen“ | achter Schrank in der vorderen Reihe (der Raum hatte inzwischen sieben) |
| 3 gründlich, 050 | Gerahmtes Brett in der Kajüte nicht erkennbar | größeres gerahmtes Brett mit drei Zetteln an der Kajütenwand (flach) |
| 3 gründlich, 057 | Mappe im Gras fehlt | blaue Mappe neben dem Messwagen bis zum Fund (flach) |
| 4, 017, 032/034; 3, 056 | Werksbus, Weltschachtag-Aufsteller, Muschel | standen schon (Werksbus mit Schwenk, Aufsteller am Leuchtturm, Bühne am Seeufer, Muschel im Sand) |

Offen für die Logik-Helfer: Gang hinter der Halle mit Neonlicht und Getränkeautomat (eigene Karte oder Text in die
Halle), Bühne mit Lichtkreis beim Händedruck (`#gehe`), Brett auf der Stufe beim Abschied, Delfin außer Bild
(`#schwenk`), Lobby, Rosie in der Klappe, Nova am Ringlicht, Mama setzt sich in der Kombüse.

## Runde 6 (8.12.2026 abends, Nachspiel-Bündel D)

| Szene | Fund | Lösung |
| --- | --- | --- |
| 011 | Dachboden im Epilog (Fassung ohne-brett) ohne Brett und Geigenkasten | Brett mit Figuren auf dem Tisch unter dem runden Fenster und Geigenkasten am Boden, ab `abschiedGesehen`; der Schaukelstuhl stand schon (bei [11,7]) |
| 026/027 | Kein Bus an der Haltestelle im Park | blauer Bus vor dem Wartehäuschen ab `ankunftCedarCreekGesehen` (beide Fassungen) |
| 044 | Schachabend im Diner ohne Bretter | fünf Bretter auf fünf Tischen, solange der Schachabend ansteht; die Teller weichen dafür (Prüfung 10.81 kennt jetzt Bedingungen der Form „nicht (…)“) |
| 053 | Carla ohne die zwei Kinder | zwei Sechstklässler an Carlas Tisch im Clubraum (einer sitzt, eine steht) |

Für S1 und den Hauptchat: Owen Fisk auf der Bank (Figur), Coach und Lily übereinander, Calloway spricht außer Bild,
Wasserfall vom Steg (Schwenk), Diner-Gäste (Figuren nach Hectors Liste), Ankunftsfeld im Diner nachts,
Held Gesicht an Gesicht mit Hector. Herbst im Epilog: Es gibt keine Jahreszeit „herbst“ (nur winter und winter_mild).

## Herbst im Epilog (8.12.2026 abends, Auftrag des Hauptchats)

Neue Jahreszeit `herbst` für die Außenkarten von Maple Falls ab `epilogHerbst` (S1 setzt sie zu Beginn der
Herbst-Montage): `orte.json` `jahreszeit_zustaende` für `mapleFalls.aussen` und `mapleFalls.park`.

- Pipeline (`winter.py`): `herbstgras` (Grün 30 % zum Stroh), `herbstlaub` (grünes Laub nach Helligkeit
  dunkelrot, orange, gelb; dunkler Rand tiefes Rotbraun; in der Krone auch Blaugrün), `herbstbaum` (nur die
  Krone nach `kahlbaum`, Schatten gilbt wie Gras), `herbstbusch` (halb). Nadelbäume, Häuser, Blumen, Wasser
  bleiben. `kartenbild` zeichnet `mapleFalls.aussen.herbst.png` und `mapleFalls.park-steg-neu.herbst.png`.
- App (`jahreszeitfarben.ts`, `kartenjahreszeit.ts`, `kahlbaum.ts`): dieselben Regeln, Prüfsummen gleich
  (`jahreszeitfarben.test.ts`, `test_abenteuer_winter.py`); im Herbst bleiben Blumen und Pfützen.
- `jahreszeit.py`: Herbst nur in Maple Falls, Schnee neben Herbst ist ein Sprung, Stand „Epilog im Herbst“;
  0 Befunde. `jahreszeit_wetter.py` braucht nichts (Herbst ändert das Wetter nicht).

## Runde 7: Bündel Akt 2 bis 4 auf Bildfunde (8.12.2026 abends, Auftrag des Hauptchats)

Durchgesehen: `akt2-` bis `akt4-buendel.md` mit den Einzelfunden (Kennung B7 Verdeckung, X2 Text gegen Bild).
Ein Bündel für Akt 1 und das Nachspiel liegt nicht vor; aus den Akt-1-Fotos kam der Fund im Gras.

| Szene | Fund | Lösung |
| --- | --- | --- |
| Akt 1, Landstraße | Fund „Formular“ unter dem Flohmarktschild, Held steht im Schild (Text: „im Gras unter einem Busch“) | Auslöser von [97,13] nach [99,13] in allen vier Fassungen |
| Akt 3, 200–204, 305–308, 355 | Pelikan sitzt vor Elias (55,17) am Kai von Port Delacroix | Sitzplatz der Pelikane drei Felder weiter südlich (55,22 bis 55,24), beide Fassungen |
| Akt 3, 313, 366 | Held steht im Fachwerk der Canyonbrücke | Fund „Nieten“ vom Brückenträger [52,19] an den Fuß des Pfeilers mit der Platte 1879 [52,21]; der Text nennt die Platte am Pfeiler |
| Akt 3, 189 | Held hinter dem Gebäckwagen, nur die Haare sichtbar | Sperre des Wagens deckt den ganzen Kasten (zwei Reihen mehr); hinter den Wagen kommt man nicht mehr |
| Akt 3, 283, 296, 347 | Held hinter dem geparkten Auto vor dem Motel, Liegestuhl und Tisch fehlen (Text) | Fassung „meisterschaft“: Auto drei Felder nach rechts, Liegestuhl und Tisch wie in der Grundfassung, Katze daneben |
| Akt 4, 174 | Held am Viehgatter hinter der Straßenlaterne | Laterne drei Felder nach links (53,23), beide Fassungen |

Schon behoben (kein Handgriff nötig): Wegweiser „Capital Arena“ (Runde 6), Bus in Ghost Town steht an der
Haltestelle, Erik steht in Cedar Creek nicht mehr unter einer Laterne, Drachenfest hat 18 Bretter auf sechs
Bierbänken und zwei Drachenbretter (ab `wardBleibGesehen`).

Für den Hauptchat (Logik, Ansprechen, Text): Held und Begleiter hinter der Theke bei Mr. Okoro (287, 335),
bei Darlene (170) und am Ticketschalter (370–375): Die App sucht für das Ansprechen ein Nachbarfeld der
Figur und findet es auf der Verkäuferseite. Abhilfe in der Ansprechlogik (über die Theke ansprechen) oder ein
Auslöser vor der Theke. Linse am Leuchtturm (228): Draußen steht ein Rettungsring, die Linse liegt im
Wärterhaus; Abes Zeile draußen erzählt das Wärterhaus. Feldbelegung (Juno, Mama, Pruitt, Abe, Ward, Dash,
Rosie) gehört zu `feldbelegung.py`, ebenso Mama im Busch am Fernrohr (Akt 4, 116–119, Begleiterplatz 12,8).

## Knie an der Sitzkante (8.12.2026 abends, Befund des Autors über den Hauptchat)

Befund: Fast jede Sitzende saß zu weit hinten, wie auf der Lehne; auf den Hockern im Turnier standen
Unterschenkel und Schuhe auf dem Hocker. Regel des Autors: Das Knie liegt an der vorderen Sitzkante, die
Unterschenkel hängen davor.

- Gemessen: Knie der PixelLab-Sitzbilder („sitzstuhl“, Süd) etwa 8 Figurenpixel über der Fußsohle, auf der
  Karte (Maßstab 2/3) 5 Kartenpixel (`KNIE_UEBER_FUSS`).
- Katalogfeld `sitzkante` (Anteil der sichtbaren Höhe ab Oberkante, von Claude am Bild abgelesen) für alle 21
  Sitzmöbel, auf denen in den Szenen jemand nach vorn sitzt (Hocker 0,5, Klapphocker 0,31, Schulstuhl 0,82,
  Parkbank 0,69, Wartebänke 0,88 …); ohne Angabe gilt 0,7.
- Regel (App `oberwelt/sitzkante.ts`, Pipeline `sitzplatz.fusslinie_vorn`): Blick zum Betrachter → Füße =
  Sitzkante + 5, höchstens 2 Pixel unter der Unterkante des Möbels. Ersetzt `EINZELSITZ_FREI` (ein Drittel
  des Hockers frei unter den Füßen, Sichtprüfung 30.11.2026), das genau das Sitzen auf der Lehne erzwang.
  Zeichentiefe unverändert knapp über dem Möbel: Die Unterschenkel liegen vor ihm.
- Dauertest `test_abenteuer_sitzvorn.py` „Knie an der Sitzkante“ (jede nach vorn Sitzende der Szenen, Möbel
  mit Katalogangabe); `stationslage.py` erlaubt die Füße bis 2 Pixel unter dem Möbel.
- Beleg: `arbeit/sitzkante/vorher_nachher.png` im privaten Repository (acht Sitzmöbel, je vorher und nachher).
- Offen: Seitlich und von hinten Sitzende bleiben, wie sie waren (Stühle einer Kachel stehen schon mittig mit
  dem Knie an der Vorderkante; seitliche Bänke ohne Lehne). Fotos im Spiel (Turnierhalle, Parkbank, Diner,
  Bus) habe ich nicht gemacht.

Nachtrag (8.12.2026 abends):
- Turnierhocker: Die Turnierfotos des Autors (graue Tischreihe, helle Dielen, Topfpflanze) sind der Pavillon
  in Riverton; die Spieler sitzen auf `rv5StuhlVorn` (Sitzkante 0,82, schon eingetragen).
- 19 weitere Sitzmöbel mit `sitzkante` (Bahnsteigbänke, Holzbänke, Stammbänke, Bierkastenhocker, Diner-Stuhl,
  Klavier- und Holzhocker …). `stationslage_sitze.py` reichte das Feld nicht weiter (Tagesabläufe rechneten
  mit der Vorgabe); behoben. Dauertest `test_stationen_mit_sitzkante`: Auch Sitzstationen der Tagesabläufe und
  aus Ink mit Blick zum Betrachter stehen auf Möbeln mit Katalogangabe.
- Fotos aus dem Spiel (verdeckungsfoto, Stand Akt 2, sechs Stellen: Park lange Bank und Parkbank, Diner,
  Pavillon, Bahnhofshalle, Klapphocker vor Albescu Bikes) privat in `arbeit/sitzkante/spiel/`.

## Riverton: Blechschild am Anleger und Plakate an den Laternen (8.12.2026 abends)

- `rv12BlechschildAnleger` (16 × 32, flach gezeichnet, `werkzeuge/riverton_schilder_0812.py`): verzinktes
  Blechschild mit Nieten an einem Holzpfahl, bei [58,45] neben dem Auslöser `anlegerSchild` (Text „Am Anleger
  hängt ein Blechschild …“), in allen Fassungen von riverton.aussen außer dem Nachspiel.
- `rv12LaternePlakat`: die Straßenlaterne mit kleinem Plakat „Perfect Move Park“ am Mast (weiß, blauer Kopf,
  Springer), gleiche Sperre wie `mf4Laterne`; alle zwölf Laternen in denselben Fassungen. Der Kameraschwenk der
  Ankunft zeigt jetzt auf `rv12LaternePlakat` (de und en). Im Nachspiel bleiben die Laternen ohne Plakat.
- Nachtrag Schilder (textgegenstand): `cc12SchildFluestern` (14 × 9, flach gezeichnet) hängt schief an der
  Wand neben dem Fenster der Bibliothek Cedar Creek (alle drei Fassungen), für „Das Schild „Bitte flüstern“
  hängt schief“. Offen für später: Werkstatt-Schild Riverton („Reparatur am selben Tag“), Trainingszentrum
  Ironwood, Musikhaus Port Delacroix, Heimatmuseum (über der Tür; im Innenraum liegt die Tür in der
  Südwand), Whitlock-Duval in der Werkstatt Port Delacroix.

## Bahnhof Riverton: Tür statt Fenster (8.12.2026 abends, Befund des Autors)

- Der Auslöser `bahnhofTuer` (35/36, 18) lag richtig unter dem Bogen des Uhrturms, das Bild `rv8Bahnhof`
  (`spiel/eigene/riverton_bahnhof.png`) zeigte dort aber ein Sprossenfenster mit grüner Brüstung. Jetzt
  steht unter dem Oberlicht eine zweiflügelige Holztür mit Glasfeldern, Messinggriffen und Schwelle
  (privat `werkzeuge/bahnhof_tuer_0812.py`, Bild x 160 bis 191, y 186 bis 223). Gilt für alle fünf
  Fassungen (gleiches Bild); Karten neu gezeichnet. tuerschwelle und durchgangsmitte 0 Befunde;
  uebergangsbilder meldet nur den Absperrbock vor dem Pavillon (Fassungen tische-kaputt, trainingszentrum,
  unterschriften, Ankunftsfeld 40,54), der schon vorher dort stand.
- Neue Prüfung `pipeline/abenteuer/tuerbild.py`: Glasanteil und Brüstung über jedem Türauslöser in einen
  Innenraum (147 Stellen). Verdacht ab Glas 0,25 und Brüstung 22 px; der Bahnhof vorher lag bei 0,31 und
  28 px, Glastüren bis 18 px. Die heutigen Verdachtsfälle (Halle Capital Arena, Diner Desert–Summit,
  Plattenladen Silicon Bay, Raststätte Crossroads) sind echte Türen mit Oberlicht oder Stufen, in
  GEPRUEFT mit Grund. Weitere Fenster statt Türen gibt es nicht; auch die Glastüren mit dem höchsten
  Glasanteil (Polizei, Post, Feuerwache, Lobby, Waschsalon, Diner Maple Falls) habe ich am Bild geprüft.
  Dauertest `test_abenteuer_tuerbild.py` mit SVGA_PRIVAT (15 Sekunden).

## Bildwünsche aus der strengen Nachprüfung Akt 1 und 2 (8.12.2026 nachts)

- Ankünfte am Kartenrand: Ironwood (Abhang von der Brücke) bekommt am oberen Ende der Gasse eine Steintreppe
  `iw12AbhangTreppe` (flach gezeichnet), Riverton am Treidelpfad einen Pfeilwegweiser `wc5Wegweiser` (alle Fassungen).
- Pavillon Riverton: Die Spielerpaare sitzen sich am Steintisch gegenüber, zu jeder Zeit (vorher nebeneinander, nur am Tag).
- Kantine Ironwood: zwölf Festgäste abends (16 bis 24 Uhr) an den langen Tischen, einander gegenüber.
- Wohnwagen Slick: drei Dosenpokale (rot, blau, grün) auf dem Brett über dem Bett, neu gezeichnet.
- Brückenwärterhaus: Schild „Brückenwärter. Bitte klopfen.“ neben der vernagelten Tür (im Bild).
- Busfahrt nach Silicon Bay: Zeile geteilt, erst Bus im Schnee, dann neues Szenenbild an der Küste (Gemini S32,
  `fernbusKueste`).
- Imani: Klapptisch mit deutlichem Tablet, Imani schaut zum Tisch.
- Blechschild am Anleger: steht neben dem Auslöser, im Ausschnitt der Szene.
- Akt 1: Busse in Cedar Creek und im Park gelb wie im Szenenbild der Fahrt; Geländer an der Nordkante des Stegs in
  Cedar Creek. Offen: Treppe im Dachboden (Vorgabe des Autors RO32: Treppe im Loch mit 25 % Deckkraft, deshalb
  wirkt es schwarz; Rückfrage), Clubraumtür (die Tür ist da, der Ausschnitt der Ankunft zeigt sie nicht, Kamera).
