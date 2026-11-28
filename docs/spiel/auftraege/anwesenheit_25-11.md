# Anwesenheit in Dialogen (25.11.2026, mittel-4)

Befund des Autors nach einer halben Stunde Spiel auf dem iPhone: Dialoge passen „ganz häufig“ nicht
zu Ort und Anwesenden. Regel des Autors: Wer spricht oder im Text vorkommt, ist anwesend. Er steht
auf der Karte oder kommt sichtbar herein; erzählt der Text einen anderen Ort, geht die Szene dorthin
(Kartenwechsel mit `reise` und Eingang der Zielkarte), oder der Text wird umgeschrieben.

Werkzeug: `python -m pipeline.abenteuer.anwesenheit [--alle] [--bericht DATEI]`, Dauertest
`pipeline/tests/test_abenteuer_anwesenheit.py` (Obergrenze der offenen Funde, darf nur sinken; Akt 1
vollständig angesehen). Drei Prüfungen: Sprecher nicht auf der Karte, Erzählzeile beginnt mit dem
Namen einer abwesenden Figur, Schauplatz im Text passt nicht zur Karte.

## Stand

- Erster Lauf: 234 Funde. Nach Statisten, die eine Figur zeigen (Juno am Bahndamm, Mama im Clubraum,
  Silas als Angler, Odette am Flohmarkt), und Tessa als „Joggerin“: 199.
- Nach den Behebungen in Akt 1 und Juno als Begleiterin bis Cedar Creek: 151 Funde, 147 offen.
- 26.11.2026, nach Juno als Begleiterin ab Akt 2 und Mama in Akt 3 und 4: 92 Funde, 3 geprüft
  (passt, mit Grund), 89 offen. Die Obergrenze im Dauertest steht auf 89.
- 28.11.2026, Akt 2 bis 4 angesehen (Abschnitt am Ende): 32 Funde, 20 geprüft, 12 gemeldet,
  0 offen. Die Obergrenze steht auf 0.

## Behoben in Akt 1

- Diner-Abend: spielte im Wohnzimmer (Hector redete dort, „Gibt es hier Ketchup?“). Jetzt lädt
  Mama im Wohnzimmer ein, ihr geht ins Diner (Kartenwechsel), der Eingang des Diners spielt den
  Abend; Mama steht an der Theke (mapleFalls.mutterDiner), danach geht es nach Hause.
- Erste Nacht: Mama sprach am Morgen im Zimmer des Helden. Jetzt klappern dort nur unten die
  Schlüssel; wer hinuntergeht, trifft Mama im Wohnzimmer an der Haustür, mit ihren beiden Sätzen im
  alten Wortlaut (maple-falls-wohnzimmer.morgen_mama, Eingang der Karte).
- Clubraum, Victor und Graham Hale: Sie kamen nur im Text mit dem Wagen, im Bild stand niemand, und
  dann spielte man gegen Victor oder Victoria. Jetzt stehen beide nach der ersten Nadel im Clubraum
  (mapleFalls.victorClub, haleClub) und gehen am Ende sichtbar zur Tür.
- Mr. Pratt stand im Clubraum nur im Text an der Tür: Jetzt steht er nach der ersten Nadel dort
  (mapleFalls.prattClub), sagt seinen Satz über die Pokale von 1994 und geht hinaus.
- Aufbruch nach Ironwood: Juno sprach im Wohnzimmer, stand aber vor der Tür. Jetzt klingelt sie,
  der Held geht hinaus, und das Gespräch mit dem Rad führt sie vor dem Haus.
- Ankunft in Cedar Creek: lief am Ende des Flusswegs und erzählte schon die Zwillinge. Jetzt spielt
  sie beim Betreten von Cedar Creek, wo die Zwillinge stehen.
- Sternennacht: Mae, Dex und Mrs. Okafor stehen am Steg, solange sie aussteht.
- Team kommt: Coach und Sam stehen an der Haltestelle und gehen am Ende zur Bibliothek; beim
  Clubkampf stehen sie im Lesesaal (zwei kurze Sätze, wenn man sie anspricht).
- Archiv: Mrs. Okafor wartet unten an der Treppe, kommt herüber (#gehe), bis es geordnet ist, und
  geht danach hinauf. Die beiden Zeilen vom Weg hinunter (Wendeltreppe, Lampe) spielen beim ersten
  Betreten des Archivs.
- Marian Shaw (Zugpartie am Bahndamm): sitzt jetzt als Statistin vor dem Stellwerk.
- Epilog: begann auch am Brett im Zimmer und erzählte dort Dachboden und Lily. Jetzt geht der Held
  hinauf; Lily steht an der Treppe des Dachbodens und geht zum Schaukelstuhl.

## Begleiter auf Wegen (Teil C und D, umgesetzt)

Befund des Autors: Laut Tagebuch geht der Held mit Juno zu Fuß nach Cedar Creek, aber Juno wartete
nur im Text am Ortsschild, und am Obststand legte sie einen Dollar in die Dose, ohne da zu sein.

- Mechanismus: Dialogvariable `begleiter` (Kurznamen wie in `#sprecher`, mehrere mit Komma), im
  Spielstand gemerkt (app/src/abenteuer/regeln/gefolge.ts). Wer begleitet, folgt dem Helden ein
  Feld hinter ihm auf seiner Spur, ohne Kollision (oberwelt/gefolgeschicht.ts), kommt beim
  Kartenwechsel mit und erscheint neben ihm. An seinem Platz auf der Karte steht er solange nicht
  (oberwelt/gefolgedaten.ts). Ändert ein Gespräch die Begleiter, stellt sich die Karte neu auf.
  Ohne eigenen Bogen im Paket zeigt er die Platzhalterfigur.
- Dazu Begleiter je Ort (26.11.2026): orte.json, Feld `begleiter` mit Name und Bedingung. So folgt
  die Figur auf jedem Weg in diesen Ort, auch nach Bus, Zug oder Fähre, ohne dass jede Reise in Ink
  gesetzt werden muss.
- Juno in Akt 1: Sie steht nach dem Aufbruch am Ortsschild im Park (mapleFalls.junoLandstrasse).
  Wer sie anspricht oder die Landstraße betritt, nimmt sie mit; sie geht über Landstraße und
  Flussweg bis Cedar Creek und bleibt dort beim Helden, bis der Bus nach Hause fährt.
- Juno ab Akt 2 (nach dem Ende von Akt 1, bis zum Abschied): auf allen Reiseorten von Weg Cedar
  Creek–Riverton bis Weg Ghost Town–Hauptstadt, in der Hauptstadt bis zur Ankunft in der Arena;
  dort steht sie danach an ihrem Platz.
- Mama in Akt 3 und 4: auf der Fähre von Silicon Bay bis zur Ankunft in Port Delacroix (dort geht
  sie ins Notzelt) und ab dem Ende von Akt 3 von Desert Springs bis Weg Ghost Town–Hauptstadt.
- Prüfung: Begleiter zählen als anwesend (BEGLEITUNG in anwesenheit.py und das Feld `begleiter` in
  orte.json). Die Prüfung „tagebuch“ meldet einen Questschritt „Mit Juno … gehen“, wenn die Figur
  nirgends Begleiter ist; zurzeit kein Treffer.
- Damals offen, seit dem 28.11.2026 behoben (Abschnitt am Ende): Mama in Ironwood (Akt 2: Umzug, Big Joe, Nachtbus nach Silicon Bay), Mama auf den Stufen
  der Turnhalle in Port Delacroix (sie kommt aus dem Notzelt; Vorschlag: Kartenwechsel nach außen
  mit Eingang dort) und der Saloon in Ghost Town (siehe Liste unten).

## Gestrichene und geänderte Zeilen seit dem 24.11.2026 (Stand 35cd9c72)

Wunsch des Autors (26.11.2026): Keine Dialogzeile wird gestrichen. Sie spielt dort, wo die Figuren
sind, oder eine Sequenz bringt den Helden zu ihnen. Seit dem 26.11. fehlt keine Zeile mehr; der
Dauertest `pipeline/tests/test_abenteuer_dialogzeilen.py` hält die Zahl der Zeilen je Ink-Datei
fest (Grundstand `pipeline/abenteuer/dialogzeilen_stand.json`, 6457 Zeilen in 72 Dateien) und
schlägt an, wenn eine Datei Zeilen verliert, ohne dass ein Eintrag mit Grund in `GESENKT` steht.

Wiederhergestellt (vorher gestrichen, jetzt am richtigen Ort):

- Archiv Cedar Creek: „Eine Wendeltreppe hinunter …“ und „Eine einzige Lampe hängt am Kabel …“,
  jetzt beim ersten Betreten des Archivs (cedar-creek-archiv.eingang). Neu davor im Gespräch:
  „Mrs. Okafor kommt von der Treppe herüber.“
- Clubraum Maple Falls: Pratts „An der Tür steht der Hausmeister …“ und „Die haben auch gezählt.
  Bevor sie geschlagen haben.“, jetzt mit Pratt an der Tür; „Dann geht er wieder.“ mit #gehe.
- Clubraum: „Ein schwarzer Wagen hält vor der Schule …“ wieder da; Hale und {rivale} kommen
  danach herein („Dann steht er in der Tür und kommt herein …“, neu, mit #gehe).
- Erster Morgen: „Am Morgen steht Mama schon in der Tür …“ und „Die Schule ist die Straße runter
  …“ unverändert, jetzt im Wohnzimmer (morgen_mama); im Zimmer bleibt „Am Morgen klappern unten
  Schlüssel.“ (einzige Datei mit weniger Zeilen, Grund in GESENKT).
- Park: „Juno wartet am Ortsschild. Zwei Stunden, am Fluss entlang.“ wieder im Wortlaut, wenn sie
  noch nicht mitgeht; neu „Da bist du ja! Ich hab Kekse dabei.“
- Aufbruch nach Ironwood: „Am Samstag steht das grüne Fahrrad vor der Tür …“, „Ich frag gar nicht
  …“, „Bis Riverton nimmt uns der Zug mit …“ und „Ich warte. Das Rad auch.“ im Wortlaut, jetzt vor
  dem Haus (maple-falls-aussen.juno_fahrrad); im Wohnzimmer klingelt es nur.
- Cedar Creek: „Über dem Ort schlägt die Uhr acht. Auf der Straße klappert ein Bus.“ wieder da;
  „Der Flussweg endet an der Bushaltestelle von Cedar Creek.“ bleibt.

Umformuliert, Inhalt und Stimmung erhalten (der alte Satz wäre im Bild falsch gewesen):

- Steg Cedar Creek: „sitzen … auf einer Decke“ → „breiten … eine Decke aus“ (sie stehen).
- Haltestelle Cedar Creek: „sitzt jemand … das Tablet auf den Knien“ → „steht jemand … das Tablet
  in beiden Händen“.
- Sitzen zu Stehen, weil die Figur auf der Karte steht: Bayou (Hausboot), Ironwood (Verkaufsfenster),
  Pelikaninsel (Netzgestell), Pinewood (Rangerin), Weg Maple–Cedar (Wanderer), Weg Riverton–Ironwood
  („lehnt am Zaun“ → „steht am Gemüsebeet“), Waschsalon („Hinter dem Tresen“ → „Am Ladentisch“).
- Figur spricht den Helden an (`{angesprochen: … | alter Satz}`, der alte Satz bleibt als zweite
  Fassung): Arena-Halle, Garage Desert Springs, Turnhalle Port Delacroix (2×), Pavillon Riverton
  (2×), Hütte Summit City.
- Jo im Park: „Noch eine?“ → „Noch eine? Aber diesmal von vorn, mit allen Figuren.“; nach dem ersten
  Sieg „Jo wischt die Stellung vom Brett …“ (Wunsch des Autors, neu von vorn).
- Diner-Abend: „- -> diner_abend“ ist jetzt ein Weg ins Diner („Mama nimmt die Jacke vom Haken …“)
  mit dem ganzen Abend dort; danach „Mama zahlt. Ihr geht zusammen nach Hause …“.
- Hochebene: Kiras Angebot ist in einen eigenen Knoten gezogen, Wortlaut gleich.

## Akt 2 bis 4 angesehen (28.11.2026)

Vorher 92 Funde, 89 offen; danach 32 Funde, 0 offen (20 geprüft, 12 gemeldet). Die Obergrenze im
Dauertest steht auf 0. Regel wie bisher: keine Zeile gestrichen, nur verlegt, ergänzt oder
umformuliert.

Werkzeug:

- Übergänge mit `nachher` (orte.json) spielen ihren Dialog auf der Zielkarte; die Prüfung sah sie am
  Übergang (Ankunft in Silicon Bay, Pinewood, Hauptstadt). Wie schwenkstellen.py.
- Die Joggerin auf der Glasbrücke ist die Joggerin selbst, nicht Tessa (beides zählt).
- „Steg“ passt auch auf die Außenkarten mit Steg: Lockport, Pinewood Camp, Seeufer, Geysirbecken.
- Mr. Pike am Hafen von Silicon Bay ist der Fährmann (Ortsblatt), der Blitzspieler mit Kapuze im
  U-Bahnhof ist {rivale} (STATIST_ALS_FIGUR).

Behoben, je Ort:

- Riverton: Slick wartet nach dem Montag in seinem Wohnwagen (riverton.slickWohnwagen).
  Mrs. Albescu geht nach dem Schlüssel voraus in den Schuppen und wartet dort am Rad
  (riverton.albescuSchuppen), draußen steht sie erst danach wieder.
- Ironwood: Der Verkauf spielt vor der Kantine hinter dem Werkstor; Big Joe, Hank, Priya und (wenn
  sie mitspielt) Mama kommen sichtbar aus der Tür (auftritt.wartet). Mama steht an der Haltestelle,
  wenn der Bus nach Silicon Bay fährt (ironwood.mamaBus).
- Silicon Bay: Nova tritt in den Serverraum (siliconBay.novaServer), {rivale} kommt an die Vitrine
  in der Lobby (siliconBay.victorVitrine).
- Port Delacroix: Nach dem Vorwurf geht der Held hinaus; Mama wartet auf den Stufen der Turnhalle
  (Eingang der Außenkarte, portDelacroix.mamaStufen). Am Wüstenzug steht Mama jetzt selbst
  (portDelacroix.mamaBahnhof); vorher zielte `#stelle:mutter` auf die Statistin mit dem
  Thermosbecher (jetzt mutterThermos). Das Ende des Brettersammelns spielt in der Turnhalle bei
  Odile und Remy (Eingang der Turnhalle). Der Clubkampf sagt „Das Musikhaus ist voll“, wenn er dort
  spielt.
- Canyon: Mira sitzt auf ihrem Stein, bis sie davonläuft (wegDelacroixDesert.miraStein).
- Hochebene: Kira steht beim Diplom an der Schule (hochebene.kiraSchule).
- Summit City: {rivale} kommt zur Partie gegen Ward in die Hütte und rennt am Ende hinaus.
- Crossroads: Tamsin steht bei Slick am Speisewagen.
- Pinewood Camp: Sam ist mit im Camp und steht am Feuer (pinewoodCamp.sam).
- Ghost Town: Mr. Pruitt ist bis zum Grab draußen und kommt zwischen den Kreuzen heran; {rivale}
  kommt mit dem Bus, geht sichtbar in den Saloon und steht dort (vorher stand {rivale} draußen und
  sein Saloon-Dialog spielte auf der Straße). Der Abend unter den Sternen spielt draußen: Juno
  klebt auf den Stufen, aus dem Saloon riecht es nach Bohnen.
- Seeufer und Riesenbäume: Abe steht am Weltschachtag als Schiedsrichter an der Bühne, Ezra beim
  Lebendschach auf dem Weg.
- Hauptstadt: Mama kommt mit bis in die Halle wie Juno; die acht Clubs stehen vor der Treppe der
  Arena, bis der Held hineingeht (capitalArena.<name>Treppe). Die Ankunft in der Halle („Drinnen
  ist es kühl“) spielt drinnen (halleTuer mit `nachher`).

Gemeldet (wartet auf ein Bild oder eine Karte), Vorschlag in anwesenheit_geprueft.GEMELDET:

- Seilschaft am Felsbogen: Wren Okoro und Tess Ferris gibt es nur in Ink; zwei Figuren mit
  Kletterbild nach der Versöhnung.
- Kapitän Ruben am Anleger in Riverton und Ironwood: Kahn als Möbel und Ruben als Figur, sobald es
  ein Bild für Ruben gibt.
- Henrik in Lockport kommt aus dem Gasthaus gelaufen: Figur mit Bild am Kai.
- Big Joes Garage nach dem Verkauf hat keine Karte (Feier und Revanche erzählen sie).
- Sichtbarkeit: Der Kapuzenspieler im U-Bahnhof sitzt neun Felder vom Ereignisplatz.
