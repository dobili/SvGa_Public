# Schlussrunde: Logik, Lage, Text in Akt 1, Akt 2 und Nachspiel (8.12.2026)

Helfer der Schlussrunde, Zweig `schluss/logik-akt12`. Quellen: Spieltest P6 Akt 2 (Bündel und fünf
Kinderberichte im privaten Paket, Szenen 098 bis 229), Zwischenbericht r155c (Abschnitt „Offen“),
offene Spielpunkte in `docs/AUFGABEN_AUTOR.md`. Jeder Fund wurde zuerst am Stand 0.3.159 geprüft;
vieles war in 0.3.153 bis 0.3.158 schon behoben (Uhr, Winter, Feldbelegung, Ansagen, Nachsätze,
Juno als Begleiterin, Victor steigt in den Bus, Figurenbeschreibungen nach den Bildern).

Bildwünsche (fehlendes Objekt ohne Bild) gehören dem Bild-Helfer und stehen hier nur als Liste.

## Erledigt

| Fund (Szene) | Ursache | Behebung |
| --- | --- | --- |
| Montag im Pavillon zeigt die Steintische (109) | Fassung mit Bildschirmtischen erst ab `slickAbschiedGesehen`, die Karte wechselt nie mitten im Gespräch | Montag ist ein Schnitt: Slick erzählt den Montag (`#uhr:15+1`), `reise` lädt den Pavillon neu, neue Fassung `montag` (Bildschirmtische, Slick in der Mitte) ab `rivertonMontagGesehen`, Eingangsdialog `riverton-pavillon.montag` erzählt den Rest |
| Steintische ohne Spieler, Slick „ein Bein über der Bank“ (100) | Text größer als die Karte | Drei Statisten spielen an den Steintischen (Wettender bekommt einen Gegner); Text: „An zweien schlagen Leute auf die Uhren“, Slick spielt im Stehen |
| Zuschauer „unter Schirmen in drei Reihen“, Kuriertasche abgelegt (106) | Figurenbild trägt die Tasche, Zuschauer nicht auf der Karte | Wer keinen Platz findet, steht draußen am Geländer; die Tasche hängt noch über der Schulter |
| „Er sagt es freundlich“ nach Ambroses Zeile (104) | Bezug unklar | „Ambrose sagt es freundlich.“ |
| Wohnwagen: Slick „setzt sich aufs Bett“, „Absperrbock, hat Slick gesagt“ (110) | Figur steht; Slick sagt es in keiner Zeile | Er sieht hinauf zu den Dosen; Slick sagt den Satz vom Absperrbock selbst |
| Dieselbe Meldung zweimal hintereinander (111, 120, 135) | Ein Ereignis kam aus Knoten und Dialogende | Meldungsstau nimmt eine gleichlautende Meldung, die schon steht oder wartet, nicht noch einmal (Test) |
| Big Joe „sitzt … steht auf“, steht aber (118) | Text gegen Karte | „steht … über ein Schachbrett aus Stahl gebeugt“, „richtet sich auf“ |
| Hank „am Ende des Tischs“ (125) | Hank steht zwischen den Tischen | Text „zwischen den Tischen“ |
| „Auf dem Weg hinaus“ nach dem Clubkampf, alle noch am Tisch (133) | Text | „Im Lärm sagt Ambrose etwas.“ |
| Victor „an der alten Stahlbrücke“ steht auf der Wiese (135) | Victor stand neben der Brücke | Victor steht auf der Stahlbrücke der Schnellstraße bei der Haltestelle (alle drei Fassungen von Ironwood außen), Text nennt Brücke über den Kanal und Haltestelle |
| Nova „steht auf dem Podium … setzt sich“, sitzt aber immer (137, 146) | Text gegen Karte | Sie sitzt auf der Kante, bleibt sitzen |
| Mrs. Albescu „fegt Laub“, „stützt sich auf den Besen“ (145) | Sie sitzt auf einem Hocker | Sitzt, den Besen an die Knie gelehnt |
| Straßenmusiker spricht, ist nicht da (141) | Keine Figur am Brückenkopf | Läufer liegt auf einer Kiste, daneben sein Zettel |
| „Der Anleger ist leer“, dort liegt ein Boot (143) | Text | „Am Anleger liegt ein Boot, aber niemand ist an Bord.“ |
| Frau Albrecht schwärmt nach der Verpachtung vom Pavillon (158) | Kein Bezug auf den Montag | Nach dem Montag: „Er war so hübsch, der Pavillon. Jetzt leuchtet er nur noch.“ |
| Slick nach dem Nadelkampf: „Blitz gibt's später“ (173) | ohne Ort | Nach dem Montag nennt er die Treppe unter der Steinbrücke |
| Jakob „zählt am Obststand Äpfel“ (163) | steht abseits vom Stand | kommt vom Obststand, die Tüte in der Hand |
| Rätseltafel „an einer Bushaltestelle“, „unter dem Fahrplan“ (176, 177) | Bild zeigt ein Wartehäuschen aus Holz | Text nennt das Wartehäuschen und die Tafel |
| Yusuf „wirft Kiesel in den Kanal“ (186) | steht auf der Wiese | wiegt die Kiesel und sieht zum Kanal |
| Holger „Die Kühe sind versorgt“ (194) | keine Kühe | „Die Arbeit in der Scheune ist gemacht.“ |
| Brücke „aus schwarzem Eisen über das Tal“, Kanal „tief unten wie ein Strich“ (198, 200) | Bild: rostrote Brücke flach über breitem Wasser | Text nach dem Bild (auch Rückblick in Akt 3) |
| Dime erzählt drei Klapptische und „Setz dich“ in der Fassung ohne Tische (203) | Fassung `ohne-tische` ab `nadelIronwood ≥ 1` | Text nach Fassung; Drohne dreht sich „zu euch“, nicht zum Tisch |
| „Der Bus nach Silicon Bay hat den Motor an“, kein Bus (227) | Bild | Man hört den Bus schon auf der Schnellstraße |
| Zug mit dem Rad nach Riverton endet auf dem Ausgang zum Treidelpfad (225) | `reise` auf den Übergang `kanalweg` | Der Zug kommt am Bahnhof an |

Gegenprobe: eigener Spieler-Durchlauf Akt 2 (Hauptquest, Stand 0.3.159 mit den Änderungen oben),
29 Szenenkarten, von einem Helfer mit frischem Blick gelesen (28 Funde). Daraus behoben:

| Fund (Szene im Durchlauf) | Ursache | Behebung |
| --- | --- | --- |
| Juno steht auf Big Joes Feld und kommt nicht weg (026) | Der Begleiter darf nicht näher an den Helden; schon der schräge Schritt zum freien Feld kam ihm kurz näher | Gesperrt ist nur ein Weg mitten durch den Helden (Strecke näher als 6 px), Test `gefolgedraengt` |
| Mamas Spieß-Moment erzählt „ihre Dame, weit vorn“, Mama hat keine Dame mehr (025) | Der Moment kommt nach Zug 28 in jeder Stellung | Erzählt das Bild von 2001, nicht das Brett |
| Big Joe umarmt Mama, bevor sie nach 26 Feldern da ist (023) | Zu wenige Zeilen für den Weg | Eine Zeile mehr (ihre Schritte), Big Joe „richtet sich auf“ statt „steht auf“ |
| „Es riecht nach Kaffee …“ dreimal nach der Nadel (028) | Der Brief an Ruben kam vor der Nadel dazwischen | Nach dem Sieg erst die Nadel, dann der Brief |
| Mama „setzt sich“, steht mitten im Raum (022) | Text | Sie sucht Halt, der Stuhl ist zu weit |
| Mama nimmt Hank den Kugelschreiber, Hank 15 Felder weg (026) | Text | Big Joes Kugelschreiber |
| Priya stellt sich vor, nachdem Big Joe sie mit Namen angesprochen hat (027) | Text | „Ich bin Priya, die mit der Statik.“ |
| „Slick und Ray spielen gleich Blitz“, es folgt eine Aufgabenrunde (007) | Text | Tamsin hat die Blitzpartie mitgeschrieben |
| Ray legt die Hand auf den Stein, kein Tisch in Reichweite (008) | Ray steht zwei Felder vom Tisch | Ray geht an den Steintisch (`#gehe:ray>18,9`) |
| Slick hat „den Tisch mit der Mulde“ freigeräumt, die Mulde ist an Rays Tisch (009) | Text | „den Steintisch neben sich“ |

Gegenprobe Akt 1: eigener Spieler-Durchlauf (Hauptquest, frischer Start bis Akt 2), 45
Szenenkarten, von einem Helfer gelesen (41 Funde). Viele Uhrfunde dort sind ein Lesefehler: Der Kopf
der Szenenkarte nennt die Stunde am Anfang der Szene, die Zeilen selbst tragen die richtige Zeit
(etwa „Das Wasser ist rot von der Sonne“ um 19 Uhr, Licht Abend); uhrfolge-lauf meldet 0 Funde.
Daraus behoben:

| Fund (Szene im Durchlauf) | Ursache | Behebung |
| --- | --- | --- |
| Questschritt „Mit Juno zu Fuß nach Cedar Creek gehen“ erledigt sich an der Bushaltestelle im Park; danach ist bis Cedar Creek keine Quest offen (016 bis 027) | Ereignis des Schritts war die Haltestelle | Der Schritt erledigt sich bei der Ankunft in Cedar Creek |
| Juno spricht im Oktober in Cedar Creek, ist aber nicht da (043) | Am Ende von Akt 1 endet die Begleitung; Cedar Creek hatte keine Regel für Juno | Juno begleitet in Cedar Creek nach Akt 1 wie auf dem Zedernwaldweg |
| „Juno geht neben dir her … Zwei Stunden“ bei jedem Gang über die Landstraße, auch zurück (022, 024, 027); „Juno wartet an der Landstraße“, obwohl sie schon mitgeht (016) | Übergangsdialog ohne Gedächtnis | Einmal (Variable `landstrasseMitJuno`); an der Haltestelle „Juno ist schon bei dir“ |
| Held antwortet Ambrose laut, Juno und der Coach stehen daneben (013, 030) | Antworten als gesprochene Sätze | Im Archiv und im Clubraum als Gedanken (`#gedanke`) |
| Karte zeigt die alte Fassung, bis man den Raum verlässt (Archiv geordnet, Kauf des Werks mit Schnee, Musikhaus, Schuppen, Neonschild) | Fassung und Jahreszeit wurden nur beim Laden gewählt | Nach einem Gespräch, das Fassung oder Jahreszeit der aktuellen Karte umschaltet, stellt sie sich neu auf (`fassungswechsel.ts`, Test) |
| Haltungen im Text, die das Bild nicht zeigt: Mama im Auto und auf dem Boden, Okafor auf der Leiter und mit den Händen im Schoß, Dex sitzt, Sam am Fenster, Team „sitzt“ mit Coach und Pfeife, „Als der Raum leer ist“, Tische „anders“ beim Clubkampf | Text gegen Karte | Texte nach dem Bild (DE und EN; im Englischen hatte der Coach „his whistle“) |

Gegenprobe Nachspiel: Spieler-Durchlauf ab dem Epilog (Stand der Gesamtsimulation), Poststapel,
Abenteuer 1 „Was hängt?“, Wanderung über Cedar Creek nach Riverton; 97 Szenenkarten von einem
Helfer gelesen (26 Funde). Ambrose schweigt im ganzen Nachspiel, niemand tut so, als stünde das
Finale bevor, Juno und Mama stehen an ihren Plätzen. Daraus behoben:

| Fund | Ursache | Behebung |
| --- | --- | --- |
| „Am Samstag“ bei Lily, die Uhr bleibt auf 8 Uhr | ohne `#uhr` | Der Samstag stellt die Uhr einmal auf den nächsten Tag (`samstagLilyGesehen`, nach „Gleich“ kein zweiter Sprung) |
| „Sie drückt dir ein Stück Kreide in die Hand“ unter Lilys Namen | Erzählzeile als Lilys Zeile | geteilt: Erzählung, dann Lily |
| „Abendlicht“, „Abendsonne“ in Cedar Creek um 9 Uhr | feste Tageszeit im Text | Bus nach `tageszeit`; Steg ohne Tageszeit |
| „Die Treppe ist leer“, die Zwillinge stehen daneben | Text gegen Karte | Sie flüstern und winken dich weiter |
| Zitate am Bahndamm ohne Sprecher, niemand im Bild | Stimme aus dem Off | Zettel in Rosalinds Schrift am Signal |
| Kapitän Ruben „winkt vom Deck“, nicht zu sehen | Figur fehlt auf der Karte | Er ruft aus der Kajüte |
| Carla „vor ihr zwei Kinder“, der Stuhl ist leer | Text gegen Karte | Sie baut eine Stellung für die Kinder auf, die gleich kommen |

Kein Spielfehler: Neun Nebengegner begannen mit einem Nachsatz auf „Nicht jetzt“. Der Stand der
Gesamtsimulation hatte bei ihnen `spieltBot… = true` und Ausgang „abgebrochen“ (die Simulation bricht
Partien ab, ohne den Dialog wieder zu öffnen). Im Spiel öffnet die App den Dialog nach jedem
Ergebnis, auch nach Neuladen (`rueckmeldungOffen`); dort ist der Satz die richtige Reaktion.

Nachtrag: Im Akt-2-Durchlauf lief nach „Am Montag …“ der Eingangsdialog nicht, weil eine `reise`
auf dieselbe Karte den Helden nur versetzt. Jetzt baut sich die Karte dabei neu auf, wenn das
Gespräch ihre Fassung umgeschaltet hat (kern.ts); im Browser geprüft: Pavillon in der Fassung
„montag“ mit Slick in der Mitte, Eingangsdialog läuft. Mama: Antwort „Das hat mir Oma Ruth gegeben.“
statt „Ich hab das gefunden.“ (Oma Ruth hatte das Foto mitgegeben).

## Offen, mit Grund

| Fund | Grund |
| --- | --- |
| Mama ist nach „Nachtschicht“ beim nächsten Betreten derselben Nacht wieder da (111) | Sie geht sichtbar hinaus (`#gehe`); ihr Tagesablauf hält sie als Questfigur zu Hause (Regel 1 der Tagesabläufe). Eine Nachtschicht im Tagesablauf würde Questschritte am Abend sperren; Empfehlung: erst nach dem Spieltest entscheiden |
| Juno einmal auf dem Feld des Helden nach dem Morgen der Feier (029) | Nicht nachgestellt; der Fehler beim Wegtreten (oben) war eine Ursache, eine zweite ist nicht belegt |
| Weißer Rand rechts und unten im ersten Bild der Kantine (Bündel I) | Nur im ersten Foto nach dem Kartenwechsel (1 von 97), danach nie; flüchtig beim Aufbau, keine Ursache im Kamerarand gefunden |
| Ambrose-Porträt wechselt im Gespräch (Bündel H) | Porträts je Stimmung; gehört zu den Bildern |
| Caleb in „Was hängt?“ spricht und spielt nur in Erzählzeilen | So entschieden (keine Figur auf der Karte, Porträt nur in der Partie); Bildwunsch: Figur Caleb |
| Ambrose „im Bett“ (r155c) | Stelle nicht gefunden; Akt nicht genannt |
| Plattformtür, Glasbrücke, Diner-Anreise, Bläserin (r155c) | Akt 3 und 4, nicht in diesem Auftrag |

## Nachtrag 8.12.2026 abends (Bündel Akt 1 B bis M, Akt 2 A bis H, Bildhelfer)

Erledigt:

- **Ansprechvorrang (Akt 1 K):** Steht eine Figur vor dem Helden und unter ihm nur ein Auslöser ohne
  Durchgang (Plakat vor Coach Cedar), spricht der Knopf die Figur an. Allgemein gelöst in
  `ausloeserebene.ts` (Figur vor Statist vor Auslöser je Feld), mit Test. Türen und Durchgänge
  unter dem Helden behalten Vorrang.
- **Uhr bei Dunkelheit (Akt 1 C, Akt 2 C):** `#uhr:abend` oder `#uhr:nacht` springt nicht mehr auf den
  nächsten Abend, wenn es schon dunkel ist (bis 5 Uhr früh, `DUNKEL_BIS`), in App und Simulation.
  Springt die Uhr in einem Gespräch, folgt jetzt auch das Licht (`useBuehne.ts`).
- **Niederlage nach Länge (Akt 1 M):** Coach Cedar, Ambrose und Okafor reagieren nach weniger als 15
  Zügen anders („Das ging schnell“) als nach einer langen Partie.
- **Wiederholte Sätze (Akt 2 G):** Vier weitere leichte Fassungen von Ambrose nach Herausforderer-
  Partien (alle elf Dateien, DE und EN); Clara, Wolff, Jo mit neuen Sätzen.
- **Sommerwörter im Schnee (Akt 2 A, Szenen 138 und 145):** `jahreszeit_wetter` prüft jetzt auch
  Libellen, Grillen, Blüten, Baden und Laub an Orten mit Schnee; Libellen, Dales Beet und Albescus
  Laub haben eine Fassung je Wetter. 0 Befunde.
- **Priyas Spieß (Akt 2 F):** Erklärung neu (der wertvollere Stein steht vorn und muss weichen).
- **Calloway auf der Parkbank (Akt 1):** allein, ohne Owen.
- **Laden in Riverton doppelt (Bildhelfer):** Der Auslöser am Handyladen nennt nur noch das
  Schaufenster; Ambroses Blickpunkt behauptet keine Leute davor mehr.
- **Dimes Mütze (Bildhelfer):** Er trägt sie im Text auf dem Kopf, wie im Bild.
- **Zebrastreifen (Szene 030):** Ambrose spricht nicht mehr von haltenden Wagen (es fährt keiner).
- **Epilog blieb offen (Nachspiel S5, Vorrang):** Nach dem Abspann stand Lily schon auf dem Dachboden
  (`abschiedGesehen und nicht epilogGesehen`); ihr Gespräch spielte `epilog_lily` ohne die
  Herbst-Montage, und `mapleFalls.epilog` wartete für immer auf den Knoten `epilog`. Lily steht
  jetzt erst nach der Montage oben (`epilogHinauf und nicht epilogGesehen`). Dazu allgemein: Ein
  Dialogschritt in quests.json kann eine `variable` nennen, die ihn auch erfüllt (Schema, App,
  Simulation, Test); der Epilogschritt nennt `epilogGesehen`, so holen auch alte Stände ihn nach.
- **Nachspiel (Bündel B, C, E):** Nach dem Abspann kommt der Held im Zimmer an (nicht mehr auf dem
  Dachboden); die Montage stellt die Uhr auf den Nachmittag des nächsten Tages (`#uhr:15+1`).
  Auslöser bekommen `tageszeit` nach der Uhr jetzt statt nach dem Aufbau der Karte
  (`useAusloeser.ts`; Bus „golden vom Abendlicht“ um 22 Uhr). Carla räumt nachts im Clubraum
  auf, statt für Kinder aufzubauen, „die gleich kommen“. Mama sagt nach dem Epilog nicht mehr, dass
  Lily dringend geklingelt hat. Hector ruft niemanden an, der nicht kommt; „doppelt gezahlt“
  widerspricht dem Zettel nicht mehr; „Die Bank ist leer“ neben Abernathy ist weg. Delgado sagt im
  Diner etwas anderes als im Park; Wolff erinnert sich nach dem Abschied an die Meisterschaft, und
  das Koffer-Brett kommt nicht ein zweites Mal.
- **Nachspiel, zweite Runde (Hauptchat 8.12.2026):** `epilogHerbst` wird am Anfang der Montage gesetzt
  (für die Jahreszeit „herbst“ von S3); Kamera schwenkt auf Calloway, wenn sie spricht (017), und
  auf Carla nachts; Mama verspricht nicht mehr, beim Schachabend mitzuspielen (Spätschicht). Owen
  auf der Parkbank war schon behoben (Calloway sitzt allein).
- **Nachprüfung 0.3.165 (Hauptchat):** Flussweg: Die Gegnerin sitzt abends auf dem Feld von `rast`;
  der Ansprechvorrang nimmt sie (Testfall in ausloeserebene.test.ts). Delgado und Lily im Park nicht
  mehr übereinander (Lily auf 15,26 der unteren Bank, stationslage 0). Siegerehrung: Die
  Turnierleiterin nennt Liga und Punkte (capital-arena-halle.ink, ligapunkte()).
- **Text gegen Bild, Akt 1 (textgegenstand, 20 Funde):** 4 Texte geändert (Bus wartet nicht mehr in
  Cedar Creek und bei Juno früh, Lily „rutscht nach vorn“ statt sich zu setzen), 10 Fehlalarme mit Grund
  in textgegenstand_geprueft.py (Rückblick, Gehörtes, Rat, anderer Ort, Teleskop-Anstecker), Obergrenze
  auf 84. Offen als Bildwunsch: Schild „Bitte flüstern“, Schild „Lager“ (Tankstelle), Schild „Nur für
  Lieferungen“, Kiste unter Maries Brett, Kiste am Flussufer, Blechschild mit Finken, Schild am Steg.
  Juno im Zedernwald (begleiter_fort): im Spiel über die Begleiterregel cedarCreek dabei; das Werkzeug
  kennt `begleiter` aus orte.json nicht und sein Test hält den Fund als Beispiel des Autors offen.
- **Montag im Pavillon erst nach dem Verlassen (Befund des Autors, 8.12.2026 abends):** Nach dem
  Sieg gegen Slick sprang das nächste Gespräch sofort zum Montag („fahrt ihr noch einmal hin“), der
  Held stand noch im Pavillon. Grundsatz des Autors: Eine Karte wechselt ihre Fassung nicht, solange
  der Held auf ihr steht. Jetzt sagt Slick nach dem Clubkampf nur „Komm am Montag wieder“
  (slick_bis_montag); der Schnitt mit `#uhr:15+1` und der Reise in die Montagsfassung kommt als
  Eingang beim nächsten Betreten (eingang_pavillon, orte.json). Der Questschritt „Montag“ wartet auf
  den Knoten `montag` und zeigt auf den Pavilloneingang in Riverton.
- **Keine Karte wechselt unter den Füßen (ereignisfolge, Akt 1–2):** Pavillon-Schnitt setzt die
  Variable direkt vor die Reise; die ausgepackte Wohnzimmerfassung gilt erst ab `nachtImLesesaal`
  (der Held ist in Cedar Creek), nicht schon beim Gespräch über den Aufbruch. 20 Fälle mit Grund in
  ereignisfolge_geprueft.py (Figuren kommen und gehen sichtbar über die Auftrittsregel; Dialoge,
  die mit Szenenbild oder Reise enden, weil die App erst am Dialogende umbaut; unmittelbare Folgen
  einer Handlung: Kartons, Steg, Taue, Fahrrad, Tisch). Obergrenze 52 → 30.
- **Kartenfassung erst beim nächsten Betreten (fassung_beim_betreten von S2):** Cedar Creek „samstag“
  (den Bus hört man in der Szene nur), Clubraum „bildschirm“ (Hale lässt in der Szene einen Prospekt
  da, der Bildschirm steht beim nächsten Besuch), Ironwood „vermietet“ (das Schild zeigt die Szene als
  Bild, der Schnee beginnt im Text). ereignisfolge 0 offen, Obergrenze 0.
- **Strenge Akt-1-Funde, Rest nach Absprache mit S5:** Ein Auslöser, der den Dialog einer Figur
  öffnet (Steg → Pratt, Karton → Okafor, 18 Stellen), nimmt jetzt deren Ortsvariablen (`amplatz`,
  `ablauf`; regeln/ortstreue.ts ausloeserfigur, Test). Texte gegen Bild: Lucas Eröffnungsbuch,
  Erikas Rad, Jo auf dem Skateboard (ambrose-blick), Schild „am Tresen“, Wasserfleck „an der Wand“,
  Kellertür mit Riegel und Zettel. Uhr 22 → 19 bei „Es wird dunkel“ war schon mit DUNKEL_BIS
  behoben, Juno beim Aufbruch mit der Begleiterregel cedarCreek.
- **Nachzügler Akt 1 (S3 und S5):** Mr. Pratt steht im Clubraum an der Doppeltür (12,13, Blick zu
  den Pokalen), der Schwenk geht auf ihn; der Bus in der Grundfassung von Cedar Creek steht erst ab
  `endeAkt1Gesehen` (in Akt 1 fährt Mr. Kettering nur samstags, der Samstag hat seine eigene
  Fassung). Nebel „am Morgen“ nur bei `tageszeit == "morgen"`; Wolff grüßt nach der Tageszeit
  (`VAR tageszeit` in herausforderer-2).
- **Logikreste von S3 (Akt 1):** Odette sitzt beim offenen Flohmarkt als Figur auf einem Campingstuhl
  vor dem Wohnmobil (87,21; orte.json wegMapleCedar.odette, Dialog des Flohmarkts); Ivy (Figur
  zwillinge) hat einen Tagesablauf, abends auf der Bank am Bach neben Jonah; Silas steht am Ufer statt
  auf einem Klappstuhl zu sitzen; Tom ohne Klappbrett; {rivale} in Ironwood ohne Tablet. Kettering mit
  Zeitung, Victoria mit Tablet in Cedar Creek und im Clubraum sowie Mae und die Decke bleiben bis zur
  Meldung von S5 liegen (Dateien bei S5).
- **Ansprechfeld vor Sitzbänken (Runde 9.12.2026):** Steht der Held beim Ansprechen auf einer
  Sitzfläche, tritt er wie vom Feld einer Figur auf das nächste freie Feld daneben (heldplatz.ts,
  sitzflaeche.ts mit Test). Neue Prüfung ansprechfeld.py: jede sitzende Figur hat ein begehbares
  Nachbarfeld, das keine Sitzfläche und nicht belegt ist (Statisten ausgenommen, sie antworten mit
  einer Sprechblase); 0 Befunde, Obergrenze 0.
- **Wolff dreht sich doch (Ansprechprobe, 9.12.2026):** Die Probe auf mapleFalls.aussen zeigt die
  Zuwendung `botHerrWolff=oben`: Er dreht sich zum Helden, der über ihm stand, also sieht man seinen
  Rücken. Das Spielprotokoll las nur die Blickrichtung beim Aufstellen; jetzt schreibt es die
  Zuwendung (zuwendungsschicht.ts ZUGEWANDT, protokollhaken.ts). Die Ansprechprobe meldet die
  Zuwendung je Figur.
- **Vor das Gesicht der Figur (Empfehlung, gleich umgesetzt 9.12.2026):** Vor dem Ansprechen stellt
  sich der Held auf das Feld vor dem Gesicht der Figur (Stehende: unten; Sitzende und hinter einem
  Tresen: ihre Blickrichtung), wenn es frei, nicht belegt, keine Sitzfläche und höchstens vier
  Schritte entfernt ist (gesichtsfeld.ts mit Test, heldplatz.ts stelleVorsGesicht). Vier statt der
  genannten „etwa 2“: Sonst käme er von über einer Figur nicht herum (Fall Wolff). Ansprechprobe:
  Wolff dreht sich jetzt nach unten zum Helden.
- **Mama und die Frühschicht (Akt 2 C):** `#uhr:15+1` mit „Am nächsten Nachmittag“, statt eines
  stillen Tagessprungs.

Offen, mit Grund:

| Fund | Grund |
| --- | --- |
| Hank und Priya tragen das Stahlbrett (Bildhelfer) | Figurenhandlung steht schon (`#gehe` beider in der Kaufszene); ein getragenes Brett ist ein Bildwunsch |
| Wiederholte Sätze ab dem dritten Sieg (Akt 2 G, zweiter Teil) | Mehr Fassungen geschrieben; eine Sperre gegen Wiederholung über Partien hinweg bräuchte eine neue Variable je Gegner, nach dem Spieltest |
| Herbst nach „Ein Jahr später“ (Bündel B) | Es gibt keine Jahreszeit „herbst“ (nur winter, winter_mild); neue Hintergründe für Maple Falls sind Bildarbeit, an S3 |
| Text gegen Bild im Nachspiel (Bündel D) | Liste an S3 (Dachboden mit Brett, Schaukelstuhl, Geigenkasten; Bus; Owen und Calloway; volles Diner; Kinder bei Carla; Wasserfall vom Steg) |
| Held Gesicht an Gesicht mit Hector (041 bis 049) | Hector steht auf 6,3 hinter der Theke; das Feld davor ist Theke, also kommt man nur seitlich auf 7,3 an ihn heran. Empfehlung: Ansprechen über einen Tresen (Treffer zwei Felder weit, wenn das Feld davor Tresen ist), eigene Regel in ausloeserebene.ts mit Kollisionswissen; nicht in dieser Runde |
| Held auf der Tischplatte im Diner (051) | Kein Ankunftsfeld (die Ankunft liegt in beiden Fassungen auf 5,11, freier Boden); er stand zum Ansprechen von Delgado in der Nische auf 13,4, also eine Kollisionslücke am Nischentisch, an S3 (Bauteile) |
| Wasserfall vom Steg nicht zu sehen (029) | Das Schwenkziel `mf12WasserfallBand` liegt am oberen Kartenrand (30,1), das Bild ragt fast ganz hinaus; Kartenbild, an S3 |
| Offene Treppe neben der verschlossenen Treppenhaustür (Bibliothek) | Karte oder Bauteile (S3) |
| Flussweg-Gegnerin ohne Aktion | Kein Auslöser in der Nähe, also nicht der Ansprechvorrang; Ursache noch nicht gefunden |

## Bildwünsche (an den Bild-Helfer)

- Drohne über dem Kanal an der Brücke (203 bis 213).
- Bus an der Haltestelle der Schnellstraße in Ironwood (227).
- Werkstatt Albescu mit heruntergelassenem Rollladen und Schrift (145; Bild zeigt einen Kiosk).
- Kameras am Podium im Park von Riverton (137).
- Ironwood „grau“, Reihenhäuser mit Eisengeländern (116, 119).
- Aus den Durchläufen Akt 1 (8.12.2026): Holzkiste „Whitlock – nicht wegwerfen“; halb aufgebauter
  Tisch mit Pizzakarton; Brett auf einem Tisch zwischen Held und Gegnerin bei den Partien im
  Clubraum; Roboter, Kabel und Zange bei Dex; Decke und Thermoskanne am Steg; Matten und
  Schlafsäcke im Lesesaal mit Schlafbild für Juno und den Helden; Sitzbild des Helden am Steg;
  Wendeltreppe im Archiv.
- Aus dem Durchlauf Akt 2: Sonntagspublikum mit Schirmen am Geländer des Pavillons; Kinder an den
  Kreidebrettern in Ironwood (Juno zählt elf); Lücke im Pokalregal mit Schild „2001“; Poster,
  gehäkelte Decke und Foto im Zimmer bei Oma Ruth; neues Schild am Werkstor, schwarzer Wagen,
  Lieferwagen, Karton mit Pokalen beim Kauf.
