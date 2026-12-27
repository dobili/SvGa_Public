Stand: 27.12.2026 morgens (Haupt-Chat): **0.4.34 ist auf main** (27.12. nachts, 74d9846c3, CI ganz grün). **0.4.36 auf beta**
(6f7996385). 0.4.35: neue Startseiten (s4/startseiten-0435: Spielseite mit Kopfbild und sechs Blöcken, Buchseite mit kurzem
Buchblock zuerst), Ambroses Fragen mit falschen Antworten (s2/ambrosefragen-0435), Antworten quer, schmale Handys (360 px),
Hinweis am Meldeformular, Nachtlicht in allen Orten (s3/nachtlicht-0435), feinere Porträts von Held und Heldin in Figurenwahl,
Hauptmenü und Profil (nur Bilder im Paket). 0.4.36: Duellbild vor jeder Partie aus der Grundstellung (s4/duellbild-0436,
anbindung/Duellbild.tsx; beide Porträts gleich fein, sonst keine Karte; der Gegner zieht erst danach). Geprüft: voller Lauf,
drei Simulationen, Kartenwächter 0 nicht gewollt, Abenteuer-Oberfläche mit Bildpaket, Spieler-Durchlauf 25 Minuten.
Bekannt: Der Tempotest abenteuer-zeitlupe schwankt lokal unter Last (86 bis 101 %), in der CI grün; „Zwei Tabs mit demselben
Spielstand“ lief in der CI einmal in die Zeitgrenze und bestand in der Wiederholung, Ursache offen.
Nächster Schritt: Prüfplan Schritt 3 (Akte 2 bis 4) fortsetzen; nächster regulärer Schub auf main frühestens 29.12.

Stand: 26.12.2026 morgens (Haupt-Chat): **0.4.33 für beta** = 0.4.32 + s4/stand-0433 (Querformat im Gespräch N83, N85, N87 bis N89; Testkorrekturen für WebKit, Bodentest mit Warten). WebKit in der CI auf 14bb66c47 ganz grün.

Stand: 26.12.2026 nachts (Haupt-Chat): **0.4.31 ist auf main** (25.12. abends, Notbehebung N78: Gespräch in der Halle der
Capital Arena blieb stehen, Akt 4 nicht beendbar; s4/n78-0430). **0.4.32 für beta.** Darin alles, was unten für 0.4.31 und
0.4.32 genannt ist, dazu: Gesprächslauf als Pflichtlauf vor main (s4/gespraechslauf-0430), Neuigkeitenfenster auf allen fünf
Reitern, Kürbishof im Winter mit Texten, Sprechblase quer (quer-zusammen), Kartenboden-Behebung N86 (s4/kartenboden-0432).
Urteile alle „besser“, Gesamtblick Verifizierer 2 frei. Gewollte Kartenänderungen: privat arbeit/version-0432/gewollt.json.
Nächste Runde: s4/quer-dialog-0433 (N83, N85, N87), N88, Nebengespräche im Gesprächslauf, weite Einträge der Gewollt-Liste
enger fassen. main regulär frühestens 27.12.

Stand: 25.12.2026 abends (Haupt-Chat): **0.4.30 ist auf main** (seit 25.12.; main höchstens alle zwei Tage).
**0.4.31 für beta.** Darin: Spielkarten nach der Stellungnahme des App-Chats (s4/karten1 bis karten4, schluss/kartentexte),
Warten um 1 oder 2 Stunden, Nachtpfeil, Pelikane, Stärkesatz (S4); Eingänge lösen beim Hineingehen aus, Akt-1- und
Akt-2-Feinschliff, Kreidespringer (S2); Schnellstraße, Bürostühle, Nacharbeit, Winter ohne Schnee im Süden, Felsrand,
Ambrose-Porträt, Busse (S3); App-Werkzeuge Abzählen (App-Chat). Urteile alle „besser“. Gewollte Kartenänderungen: privat
arbeit/version-0431/gewollt.json. Folgt in 0.4.32: schluss/werkbank-0430 (Simultan-Umweg, Werkbank, Aushang, Wüstenzug),
schluss/reisezeichen-0430, Benefiz-Simultan mit Uhren, Startwertung für starke Spieler (s4/startwertung-0430),
s3/ausdruck-0430 (nach Nachbesserung „bitter“), s3/sammel-0430, Gehbild-Probe.

Stand: 25.12.2026 vormittags (Haupt-Chat): **0.4.29 für beta** (main bleibt 0.4.8). Darin: Englisch-Durchgang mit
Heldin und Victoria (S2, schluss/englisch-0428 557bab7a1), kleine App-Punkte für schmale Bildschirme und Kursstand in der
Datensicherung (S4, s4/main-klein 6c48b2805); Urteile „besser“ (Verifizierer 2). Gewollte Kartenänderungen: privat
arbeit/version-0429/gewollt.json. Folgt in 0.4.30: Aktseite (s4/aktseite-0429 0193d1f26) und Querformat/verlorene
Partien (s4/quer-verloren-0429) nach dem Urteil, Baum und Schleusentor (s3/befunde2-2512), schluss/quer-0430.
Dem Autor liegt eine Auswahlmappe vor (privat arbeit/auswahl-2512): Umschlag, Figurenentwürfe, Nova, Victoria, Wohnwagen.

Stand: 25.12.2026 morgens (Haupt-Chat): **0.4.28 für beta** (main bleibt 0.4.8). Darin: Fundlisten 3 und 4 und
„Ambrose schweigt“ (S2, schluss/funde4-0428 enthält funde3, ambrose-stille und S4s Sitzplatzprüfer), Slick doppelt (S4).
Urteile alle „besser“ (Verifizierer 2). Gewollte Kartenänderungen: privat arbeit/version-0428/gewollt.json.
Folgt in 0.4.29: s4/main-klein (Stand 6c48b2805, Urteil besser), Aktseite (s4/aktseite-0429), Englisch und Heldin
(schluss/englisch-0428). Offen beim Autor wie unten.

Stand: 25.12.2026 früh (Haupt-Chat): **0.4.27 für beta** (main bleibt 0.4.8). Darin: Befunde des Autors vom 25.12.
(Sitzende, Kinder, Fabrikruine, Kutter, Henrik Dahl, Bäckerei, Gleisbrücke, Marktstand, Umkleide; S3), Kartenblick 1
und 2, Schultür, Felsrand Ghost Town, Meister, Zugerraten, Aufholen mit Nachlass 200 (S3); ein-ort, zwei Fundlisten,
Lektorat, Trost, Rückblick, Sichtbarkeit Fahrzeug (S2); Scheinwerfer, Fahrradlampe, Verkehr wartet, Glasbrücke, eilige
Finger und Querformat, Prüfer-Grundlage (S4); Teilen-Knopf nach Clubsieg; App-Zweig c0821ffb8. Gewollte Kartenänderungen:
privat arbeit/version-0427/gewollt.json. Offen beim Autor: Figurenentwürfe (privat s3/figurportraet-0428), Umschlag Hale
(s3/umschlag-0428), Nova und Victoria, Wohnwagen Desert Springs, Fotos 06 und 08 vom 25.12. ohne Befundtext.
Folgt in 0.4.28: s4/main-klein, s4/sitzplatz-pruefer, schluss/funde3-0428 (Funde gruendlich-12 und -34),
schluss/ambrose-stille. Für main: s4/paketfassung (Urteil besser), Changelog, Freigabe des Autors.

Stand: 25.12.2026 nachts (Haupt-Chat): **0.4.26 auf beta** (main bleibt 0.4.8). Zusätzlich zu unten: Neuladen mitten
im Gespräch ohne Verlust und Lebendschach nach dem Neuladen (S2), Drehen gleich nach dem Start (S4), Ghost Town bei
Nacht und Crossroads bis zum Kaffeehaus (S3, S2), Pflichtrunden mit halbem Punkt für Hilfe und Notausgang ab dem
vierten Versuch, Schachfunde der Prüfrunde in der App, Einstieg freundlicher (Einzelaufgabe, Stärke, Deckhinweis, Dex),
Nia aus der Fahrspur, Fahrzeugbögen laden nicht mehr in eine beendete Szene. Schlusslauf: Abenteuer-e2e Chromium,
6181 App-Tests, 3410 Pipeline-Tests, Simulation 1 bis 3 und Nacht. Entscheidungen der Weihnachtstage: ENTSCHEIDUNGEN.md.
Nächster Schritt: **0.4.27** liegt lokal als entwurf-0427 (ein-ort, funde, meister, zugerraten, aufholen, kartenblick 1
und 2, schultuer, scheinwerfer mit verkehr-warten, eilig, Teilen-Knopf, App-Zweig c0821ffb8); es fehlen die Urteile zu
lektorat, trost, rueckblick, sichtbarkeit-fahrzeug, funde2 (S2), felsrand-ghost (S3), pruefer-grundlage und
paketfassung (S4); danach voller Lauf, Kartenwächter, privat die gleichnamigen Zweige, Version 0.4.27.

Stand: 24.12.2026 mittags (Haupt-Chat): **0.4.26 für beta** (main bleibt 0.4.8). Darin: Eli als Figur, Straßenbahn
Silicon Bay mit Schienen im Asphalt und Rampe (Wunsch des Autors), sieben Faktenfehler, „Mom“ im Englischen, Sätze
nach dem Finale, Hinweis am Leuchtturm, Pfeil zu Mae in Cedar Creek (S3); Mitspieler in Turnhalle und Arena, Kira kommt
sichtbar, Finalgespräch übersteht das Neuladen (S2); Glasbrücke, Selbsthilfe beim Start, fehlende App-Teile werden frisch
geholt, Verkehr wartet nicht mehr auf ferne Stehende (S4). Urteile „besser“: Teile 137 bis 149 und folgende. Gewollte
Kartenänderungen: privat arbeit/version-0426/gewollt.json. Der Durchgang nur mit der Hauptquest (A10) läuft im Browser.
Folgt in 0.4.27: Neuladen mitten im Gespräch ohne Verlust (S2, schluss/neuladen-0427, eine Stelle in der App),
Scheinwerfer der Fahrzeuge bei Nacht (S4, Wunsch des Autors), Personen an zwei fernen Orten (S2, Vorschlag). Danach
Prüfer zusammenlegen (S4, Messung zuerst).

Stand: 24.12.2026 morgens (Haupt-Chat): **0.4.25 für beta** (main bleibt 0.4.8). Darin: Rad des Helden im
Figurstil, stehende Räder kleiner; Güterzug am Bahndamm (Zeile wartet auf die Lok), Lagerfeuer mit Flammen und
Nachtglut, Tonwächter ohne unnötigen Neuanlauf (S4); feinere Tiere (Pferd, Pony, Kuh, Hirsch), 86 grobe Bilder neu
gezeichnet, feine Fassungen für Bühne und Gedenktafel, falsch benannte Bilder berichtigt, Slick nach dem Abschied am
Brunnen, sieben Texte ohne Gegenstück auf der Karte, Annek am richtigen Platz (S3); Auswärtsspiel Cedar Creek an
drei Brettern, Nachtleben Akte 3 und 4, Karten nach einer Nachtankunft nicht mehr leer (Feld `aufstellung` in
orte.json, Prüfung `uhrsprung-lauf.cjs`) (S2). Urteile „besser“: Teile 122 bis 136. Gewollte Kartenänderungen:
privat arbeit/version-0425/gewollt.json. Geprüft: pytest 3383, vitest 6117, Abenteuer-e2e 264 (Chromium), fünf
Durchläufe (zwei nachts) bis zum Abspann. Bekannt in 0.4.24: Nach der Nacht im Lesesaal fehlt Mrs. Okafor bis zum
nächsten Kartenwechsel, harmlos.
Folgt in 0.4.26: Eli als Figur (S3), Glasbrücke (S4), Mitspieler bei Turnieren (S2), „Mom“ im Englischen (S3), leere
Seite nach Neuladen, Selbsthilfe beim Start (S4), sieben Faktenfehler (S3). Vorschau für den Autor: Gleis von Silicon
Bay in der Altstadt weiterführen (S3). Danach A6 bis A10,
Prüfer zusammenlegen.

Stand: 23.12.2026 nachts (Haupt-Chat): **0.4.24 für beta** (main bleibt 0.4.8). Darin: Musik (S4, ton-kopfhoerer:
durchlaufend im Rätsel, Neuversuch nach gescheitertem Laden, Wächter, Tonprotokoll auf der Aufgabenseite,
Dauertest `abenteuer-musikdauer`), 18 Schachbilder mit richtigen Stellungen, Ivys Oberteil, Klapptisch fein, Nova im
Pullover (portraetsaetze.json), Slicks Wohnwagen mit Karton und Dosenpokalen, Marktstände Entwurf A (S3),
Schulbeginn an der Schultür, Zurufe erst in der Nähe (Prüfung „Zuruf“), Beschreibungen nach den Bildern (S2),
Geprüft: pytest 3362, vitest 6087, fünf Durchläufe (zwei nachts), Urteile „besser“ (Teile 104 bis 119).
Der erste Lauf auf beta war in der Pipeline rot (Ausnahme unter Novas altem Bildnamen), behoben.
Bekannt: Nach „neuer Tonerzeuger“ legt der Wächter einmal zu viel neu an, 1,4 s Stille (S4, 0.4.25).
Wartende treten nicht mehr auf der Stelle. Gewollte Kartenänderungen: privat arbeit/version-0424/gewollt.json.
Folgt in 0.4.25: Rad des Helden im Figurstil (S3, freigegeben), Güterzug am Bahndamm und Lagerfeuer (S4), falsch
benannte Katalogbilder und ihre Einsätze (S3), Nachtleben Akte 3 und 4, Auswärtsspiel Cedar Creek an drei
Brettern (S2). Danach A5 Paket 3 bis A10, Prüfer zusammenlegen.

Stand: 23.12.2026 abends (Haupt-Chat): **0.4.23 auf beta** (main 0.4.8), geprüft: pytest 3348, vitest 6051, fünf Durchläufe (zwei nachts).
Darin: Nachtruhe Akt 2, Dinge, die eine abwesende Person brauchen (Feld `braucht`, Prüfung `anwesenheit_dinge`),
Rivale wartet an der Stahlbrücke bis 23 Uhr (S2); Paketladen mit Zeitgrenze, „Erneut versuchen“, „Mit der vorhandenen
Fassung weiterspielen“, erster Besuch danach offline, Wolkenmeer nachts dunkel (S4); Zettel auf der Fähre,
Funkgerät am Diner, Klapphocker 0,40, Campingstuhl 0,55, Prüfungen `unsichtbar` und Jahreszeitbilder (S3).
WebKit-Befund geklärt (Testwerkzeug, kein App-Fehler). Ton (Befund des Autors 23.12.): `halteTonWach` weckt den
angehaltenen Tonerzeuger auch im Abenteuer (bisher nur bei eingeschaltetem Ton der App), Reisebrett und Finale
behalten den Ton der Karte. Offen: Musik weg mit Bluetooth-Kopfhörern am iPhone (S4, Zweig ton-kopfhoerer),
Schulvormittagsbild an die Schultür statt ins Gespräch mit dem Coach (S2, schluss/schulbeginn-0424).
Folgt in 0.4.24: aussehen-0424 (S2), ausnahmen-2-0424, Auslöser Musikhaus/Raststätte/Kantine (S3), Nova im Pullover
(Bilder S3, portraetsatz S4; Probe vom Autor freigegeben), Nachtleben Akte 3
und 4. Vom Autor freigegeben: Imogen, Ada, Marian Shaw umfärben, neues Porträt für Onkel Otto (S3).

Stand: 23.12.2026 nachmittags (Haupt-Chat): **0.4.22 für beta** (main bleibt 0.4.8). Darin: Kamera begleitet
ankommende Fahrzeuge und kürzere Ankünfte (S4: fahrzeugkamera mit ankunft-dauer, „Abbrechen“ in Crossroads
repariert), Fensterlicht in Ironwood und Lockport, dunkle Scheiben innen bei Nacht (fenster-haeuser-2,
fenster-innen-2), Nachtleben Akt 1 (S2: nachtleben-probe mit textreste-0422 und naehe-0422), Wärterhaus im Epilog
und mitgenommene Dinge verschwinden (S3: veraenderungen-0422). Privat: entwurf-0422, auf main.
Volle Prüfung grün, Simulation Startwerte 1 bis 3 ohne Meldung, alle Urteile „besser“ (Teile 74 und 78 bis 84).
Folgt in 0.4.23: nachtleben-akt2, textreste-0423 (S2), Paketladen mit Zeitgrenze und „Erneut versuchen“ (S4), Fähre
sd12BrettGerahmt (S3). Danach Nachtleben Akte 3 und 4, A5 Paket 3 bis A10, Prüfer zusammenlegen.

Stand: 23.12.2026 mittags (Haupt-Chat): **0.4.21 für beta** (main bleibt 0.4.8). Darin: Heldenbilder (54
Szenenbilder je als Held und als Heldin, 11 mit berichtigten Nebenfiguren) und eigene Bildmitte im Hochformat
für 59 Bilder (S3), schluss/bildsaetze und schluss/akt4-funde (S2: Akte 2 bis 4, zwölf Zeitsprungbilder,
Sichtprüfung `teils_ausser_sicht`), Lücken und Sperren hinter Möbeln (s3/mauerluecken), Tiere sperren
(tiere-sperre), „Was ist neu“ (App-Nebenchat, neuigkeiten). Privat: entwurf-0421, auf main.
Volle Prüfung grün, Simulation Startwerte 1 bis 3 ohne Meldung, alle Urteile „besser“ (Teile 70 bis 77).
Folgt in 0.4.22: ankunft-dauer, Kamera begleitet ankommende Fahrzeuge (Wunsch des Autors 23.12.),
fenster-haeuser-2, fenster-innen-2 (S4), Nachtleben Akt 1 (S2). Danach Nachtleben Akte 2 bis 4 und A5 bis A10.

Stand: 23.12.2026 (App-Nebenchat, Zweig `neuigkeiten`): **„Was ist neu“ nach jedem Update auf main** (Wunsch
des Autors, 23.12.2026). Texte in `app/src/neuigkeiten.json` (Schema `schemas/neuigkeiten.schema.json`): je
Version Datum und höchstens acht Sätze auf Deutsch und Englisch, getrennt für App und Spiel. Wer die App schon
benutzt hat, sieht den neuesten Text einmal, auf der Startseite oder im Titelbereich des Spiels; neue Geräte
sehen nichts. Zum Nachlesen: „Über die App“, Knopf „Was ist neu“. Gemerkt wird im Merker
`svga.neuigkeiten.gesehen`, Lernstand und Spielstand bleiben unberührt.
Vor jeder Veröffentlichung auf main: den Block `entwurf` mit `version` und `datum` an den Anfang von
`versionen` schieben und `entwurf` auf `null` setzen; sonst bricht `npm run build` auf main ab
(`app/skripte/pruefe-neuigkeiten.mjs`, Probe mit `--main`). Danach auf der Beta einen neuen Entwurf beginnen.
Entwurf für die nächste Version auf main (alles seit 0.4.8), zum Lesen für den Autor:

1. Wer Schach noch gar nicht kann, lernt es jetzt im neuen Kurs „Erste Schritte“ direkt am Brett.
2. Jede Abbildung des Buches findest du jetzt über ein Wort aus ihrer Bildunterschrift.
3. Die Aufgabe des Tages lässt sich mit Freunden teilen, und auf Wunsch erinnert dich dein Kalender
   daran.
4. Profil, Training und Spielen haben wir aufgeräumt, damit du schneller findest, was du suchst.
5. Im Schach-Abenteuer reisen deine Begleiter jetzt sichtbar mit dir.
6. Winter, Nacht und Licht sehen an vielen Orten schöner aus.
7. Viele Figuren haben ein eigenes Aussehen bekommen und verhalten sich natürlicher.
8. Auf den Szenenbildern siehst du jetzt deine eigene Spielfigur, und wir haben viele kleine Fehler
   behoben.

Stand: 23.12.2026 morgens (Haupt-Chat): **0.4.20 für beta** (main bleibt 0.4.8; der Autor hat die Beta
dauerhaft freigegeben). Volle Prüfung grün, Simulation Startwerte 1 bis 3 bis zum Abspann, 34 von 34 Orten,
nachdem die Reisemerker nicht mehr als Fortschritt zählen (Kreislauf in Desert Springs, kein Spielfehler). Darin: s3/paket-0420 (Figuren, Winter, Ufer, Felskanten), s3/winterbaeume-0421,
schluss/laufplatz, zane-0420, reisen-worte (Reisen zu dritt, Bus Ironwood, rotes Dach), innenfenster-0420,
fenster-haeuser-1 und tipp-einmal (S4), kahnfahrt-wahl (S2; der Fehler steckt auch in 0.4.8 auf main).
Privat: entwurf-0420, auf main.
Folgt: schluss/akt2-funde mit den zwölf Zeitsprungbildern (privat s3/szenenbilder-2312), nachtleben-probe,
tiere-sperre (nur „gleich“, wird nachgebessert), s3/ausnahmen-karten (Lücken hinter
Möbeln, durchlaufbare Dinge, unsichtbare Wände), schluss/akt3-funde, schluss/bildsaetze, Heldenbilder
(s3/heldenbilder, privat s3/heldenbilder-einbau), Funde aus Akt 4 (S2: schluss/akt4-funde; S4: Überlandbus).
Alle vier Akte sind einmal im Probelauf durchgespielt; dann A5 bis A10 des Prüfplans.

Stand: 22.12.2026 nachts (Haupt-Chat): **0.4.19 für beta** (main bleibt 0.4.8): Akt 1 (S2:
schluss/akt1-fertig, schluss/akt1-nachtrag: niemand doppelt, Kinder nachts zu Hause, drei Zeitsprungbilder,
Blickpunkte, kurze Fassungen beim zweiten Ansprechen), Licht nach der Uhr und leuchtende Fenster als Probe
(S4: dunst-nur-tag, pavillon-licht, dachboden-nacht, fenster-maple), braune Kiefern und Pavillonwasser (S3),
neue Webseite und Kurs (App-Nebenchat: app-store, webseite-kursbild). Dazu schluss/eilig-0419 (Mama an der
Haustür, Juno im Clubraum, Zwillinge und Kettering kurz, Sam und Carla nachts zu Hause) und
fenster-hinweis-0419 (S4). Zwei Hänger des Simulationsspielers behoben (Port Delacroix, Gulf Star), kein
Spielfehler; Startwerte 1 bis 3 ohne Uhr bis zum Abspann ohne offene Quest.
Hinweis: Der Cloudflare-Bau „schach-von-grund-auf“ brach auf 92d3b1e15 nach 20 Sekunden ab, „chessfare“ lief
auf demselben Stand durch. Nur ein neuer Push stößt ihn von hier aus neu an (Neustart über GitHub gesperrt).
Folgt: Winter (S3: dachrand-weich, laubbaum-kahl, riverton-winter), eigene Figuren für Zane, Rae, Kip und
Ruben (S3), Herden (S4: tiere-sperre), Züge nur an Gleisen und Hinweis auf Juno nach „Nicht Ironwood“ (S2),
Nachtleben der Figuren (S2), übrige Reisen (S2: schluss/reisen-zu-dritt), Pendelschutz im
Spieler-Durchlauf (S4: durchlauf-pendel; der Hänger an der Kantine war der Testspieler), Ufer, Felsrand und
London (S3), Passantenwege (S2: schluss/laufplatz).

Stand: 22.12.2026 abends (Haupt-Chat): **0.4.18 für beta** (main bleibt 0.4.8): Einsteigen mit
Zählsperre für „Weiter“ (S4, buehnensperre.ts), Juno bis Riverton und die vier Begleitlücken (S2),
Guckloch als Probe an zwei Häusern (guckloch.ts), Furt und vier Hintergründe, kartenbildstand.py,
große Tiere in echter Größe (S3), hängende Briefaufgaben nach dem Epilog (S2, schluss/briefe-haengen).
Folgt: Winter (S3: s3/winter-ufer-2212, s3/schnee-fassaden-2212, s3/riesenbaeume-ufer-2212), Akt-1-Texte
und doppelte Figuren (S2: schluss/akt1-funde, schluss/doppelt), Herden sperren und Dunst, Pavillon,
Durchblick (S4),
Glasbrücke (S4, zurück wegen Tiefe neben der Brücke), schluss/nachts-heim (S2, wartet auf S3s
Nachstellung: die Nachtfotos stammten vom Beginn von Akt 3). Probelauf Akt 1: zuerst Fundlisten.

Stand: 22.12.2026 nachmittags (Haupt-Chat): **0.4.17 für beta**: App-Umbau A bis J (App-Nebenchat, Zweig
app-umbau, neues Feld fortschritt.taktikwertung ohne neue Formatnummer), Waldwege, sieben Funde aus
Akt 1 (S3). Folgt: Bus und Juno (S2, schluss/begleitung, danach schluss/begleitung-luecken), Kühe und
große Tiere (S3, Crossroads fehlt), Dunst nur am Tag, Herden sperren (S4). Offen: Halbfinale in der
Gesamtsimulation (S2).

Stand: 22.12.2026 mittags (Haupt-Chat): **0.4.16 für beta**: Zeichentiefe der Fahrzeuge (S4),
Schleusentore, Stehlampe, Bagger, Geländer der Bergstation, Dauerprüfungen annaeherung und anschluss
(S3). In Arbeit: Juno und Einsteigen (S2, S4, Zweig schluss/begleitung), Funde Akt 1 (S3). Frage beim
Autor: 26 Stellen, an denen Juno oder Mama ohne Erklärung verschwinden.

Stand: 22.12.2026 (Haupt-Chat): **0.4.15 für beta** (main bleibt 0.4.8): App-Prüfung (N3526),
Kartenwächter (kartenwaechter.py), vier Karten neu gebaut, Python-Prüfungen in 13 statt 56 Minuten.
Prüfplan des Autors läuft, Bedingung „nichts verschlimmern“, Vergleichsstand ef220b82b (privat
6f824ac64). Schritt 1: Schleuse und Stehlampe (S3), Juno ab Maple Falls und Einsteigen mit
sichtbarem Fahrzeug (S2), Zeichentiefe der Fahrzeuge (S4, Zweig fahrzeugtiefe, wartet auf Radprobe
und Verifizierer). Schritt 2: Probelauf Akt 1, zuerst Fundlisten. Schritt 3: Akte 2 bis 4, die
Ausnahmen, danach Prüfer mit gemeinsamer Grundlage zusammenlegen.

Stand: 21.12.2026 abends (Haupt-Chat): **0.4.13 nur auf beta** (main bleibt 0.4.8): Porträts
für zehn Statistentypen (0.4.10), Befunde des Autors 21.12. (Seil, Graffiti, Fink, Tunnel,
Gleisbrücke, Hängeteile über allem, 0.4.11), Fahrzeugkollision aus jeder Richtung mit
Bodengrundriss, Warten am Endpunkt bis außer Sicht, Figuren mit Standplatz vom Fahrweg, Nia
tritt nach dem Gespräch an den Rand (0.4.12/0.4.13). Offen: Tests N3521 bis N3525 des Autors,
Bank an der Landstraße steht im Fahrweg (Kartenbefund), Q-EB1.

Stand: 21.12.2026 nachts (Haupt-Chat): **0.4.9 nur auf beta** (main bleibt 0.4.8): Fahrrad im
Maßstab des stehenden Helden (S3, radhoehen.py), Zeitereignisse nur an passenden Orten (S2,
zeitereignis.py), Laufwege-Prüfung kennt Mehrpunktwege (S4, behebt den roten Zeitlupe-Test auf
main 0.4.8; kommt mit dem nächsten Stand nach main). Offen: Porträtwahl des Autors (Mappe
E5UJ6uVkCzusAuFbnAHYXQ), Rückfrage Q-RAD1 (Fahrbilder im Chibi-Stil).

Stand: 20.12.2026 abends (Haupt-Chat): **0.4.8** auf beta und main (Freigabe des Autors): alles seit
0.4.4 (Wiki-Umbau, Aufgabentext bei Buchübungen, Karteneditor im Dashboard Stufen 1 bis 3,
Pavillon Riverton, Statistenwege über mehrere Punkte). E-Book-Kauf weiter nur auf beta (Q-EB1). Service-Token der Chats wirkt.

Stand: 20.12.2026 nachmittags (Haupt-Chat): **0.4.7** für beta: Karteneditor im Dashboard, Stufen 1
bis 3 (S4: Reiter „Karten“, Einsenden, Prüfampel, Probelauf, Zeit/Stand, Pins, Laufwege, Verlauf,
„Was ist das?“, Handy), Ankunft Pavillon Riverton (41,54) und Dauertests für Ankunftsfelder (S2,
Urteil Verifizierer). Offen beim Autor: Q-TOK1 (Service-Token), N3517 bis N3519. main bleibt 0.4.4.

Stand: 20.12.2026 mittags (Haupt-Chat): **0.4.6** für beta: Wiki-Umbau (Lesepfad, Rezepte, Baum,
Inhaltsverzeichnis, Diagramme, Verlauf; App-Nebenchat), Aufgabentext bei Buchübungen der App,
E-Book-Knopf in der Kaufkarte (nur Beta). In Arbeit: Karteneditor im Dashboard, Stufen 1 bis 3 (S4,
Zweig editor-dashboard). main bleibt 0.4.4.

Stand: 20.12.2026 kurz nach Mitternacht (Haupt-Chat): **0.4.4 auf main** (Freigabe des Autors,
b33e4a260: neue Fahrzeuge, Diner, Zugtüren, Buchseiten aus 0.4.2), **0.4.5** für beta: E-Book mit
persönlichem Vermerk (nur Beta, App-Nebenchat, docs/EBOOK_VERKAUF.md), „Weiter“ nach Neustart wartet
auf den Spielstand (S4). Testpunkte N3515, N3516; Q-EB1 ergänzt.

Stand: 19.12.2026 nachts (Haupt-Chat): **0.4.4** für beta: Schulbus b2 (sechs Farben), Fernbus E,
Lastwagen C (Wahl des Autors, Endabnahme in Mappe RzxUYKQhDLf93rXqV1jbN1), Verklemmung am Diner (S17)
behoben, Aussteigen auf der begehbaren Seite. main bleibt 0.4.0 bis zur Freigabe. Offen: Bild vom
Bahnsteig Port Delacroix für den Autor (S4), Entscheidung Bahnsteigfeld. Testpunkt N3513.

Stand: 19.12.2026 abends (Haupt-Chat): **0.4.3** für beta: fahrende Autos in echter Größe (S4),
Busankunft Cedar Creek mit Fahrzeug statt Möbel, feste Busse und Züge entfernt, Werkzeug
festesverkehrsmittel (S2). main bleibt 0.4.0 bis zur Freigabe. Offen: Lkw Variante C fertig
(S3, danach Spurregel S4), neue Varianten Schulbus und Fernbus mit Dach von schräg oben (Mappe).
Testpunkte N3511, N3512.

Stand: 19.12.2026 nachmittags (Haupt-Chat): **0.4.2** auf beta; main bleibt 0.4.0, bis der Autor
freigibt („Warte noch mit Main“). Paket Buchseiten: 13 lose Seiten mit je einer Stellung als ausgerissene Buchseite
(A4, unleserliche Zeilen, Bleistiftvermerk), Kommentar des Wanderers, Lederbuch-Vitrine in der Lobby
von Silicon Bay, Szenenbild „Sammlung des Wanderers“ (Fassung k2, Cover deutsch und englisch,
Sprachwahl der Szenenbilder). Testpunkte N3507 bis N3510.

Stand: 19.12.2026 mittags (Haupt-Chat): **0.4.1** auf beta (main bleibt 0.4.0 bis zum Paket Buchseiten, Wunsch des Autors), Arbeit des App-Hauptchats:
englische App „Chess from the Ground Up“ ohne Sprachfrage auf der englischen Domain, Impressum
und Datenschutz auf Englisch, kein Browser-Zoom im Vollbild des Spiels, Auslöser rückt beim
Versetzen einer Figur mit (Juno im Clubraum). Testpunkte N3504 bis N3506.

Stand: 19.12.2026 (Haupt-Chat): **0.4.0** auf main und beta, Go des Autors. Ganzer Stand von
beta 0.3.227 mit dem Schach-Abenteuer. Spiel auf main mit Reiter „Abenteuer“ sichtbar
(Entscheidung des Autors), Lizenzangaben geprüft und nachgezogen. Live auf
schach-von-grund-auf.com mit echter Grafik (3318 Dateien). Offen beim Autor: Q-REL1 (Update am
Handy).

Stand: 18.12.2026 nachts, später (Haupt-Chat): **0.3.227** auf beta, alle Prüfungen lokal grün
(pytest 3140, vitest 5677). Marktstände neu nach Wahl des Autors (Jahrmarkt und Pinewood-Kiosk C,
Riverton B, Obstkarren E), 2,2-mal Figurhöhe statt bis 3,5, Ware nicht auf der Markise (Körbe in
Riverton auf der Theke), Kollision vom Verifizierer bestätigt. Prüfpunkt N3503. Main bleibt bei 0.3.59.

Stand: 18.12.2026 nachts (Haupt-Chat): **0.3.226** auf beta, alle Prüfungen lokal grün (pytest
3140, vitest 5677) und in Actions wieder ganz grün (seit 14.12. rot: Akkordeontest ohne scipy,
Hängeteile lasen app/public, acht Abenteuer-Oberflächentests kannten neue Abläufe nicht). Alle 183
offenen Prüfpunkte von den Helfern auf 0.3.225 geprüft: 107 erledigt und gelöscht, die übrigen
mit „Vorgeprüft am 18.12.“. Behoben: Ortsmusik Finalhalle, Auto vor dem Motel, Uhrsprung Saloon,
Finale wartet auf das Sommercamp (N3030), Freischalt-Satz der Varianten. Neu: Wertung in den ersten
zehn Partien (App-Hauptchat, N3502), Mamas Jacke Kamel dunkel (Wahl B). Offen: Marktstände nach
Wahl des Autors (Jahrmarkt C, Riverton B, Obstkarren E) baut S3 ein. Main bleibt bei 0.3.59.

Stand: 18.12.2026 abends (Haupt-Chat): **0.3.225** auf beta, alle Prüfungen lokal grün (pytest
3139, vitest 5671). Alle Befunde des Autors vom 18.12. (B1 bis B26) umgesetzt: Testknöpfe nur mit
Schalter auf der Aufgabenseite, Fenster „Frühe Beta“ und „Problem melden“, Summit City im Winter,
Tribünen der Finalhalle mit Kollision (Verifizierer ok), Prellbock, Stegkante und U-Bahn nach Wahl,
Pelikane als Tiere, Partien mit Vorspiel, dazu Varianten in der Tour und Freischaltung im Lernpfad
(App-Hauptchat). Prüfpunkte N3484 bis N3501. Main bleibt bei 0.3.59 bis zum Go des Autors.

Stand: 16.12.2026 mittags (Haupt-Chat): **0.3.224** auf beta, alle Prüfungen lokal grün (pytest
3108, vitest 5648). Tagesablauf mit Leben vollständig: Akt 4 (S2: Summit City, Hochebene,
Crossroads, Jahrmarkt, Pinewood, Ghost Town, Hauptstadt, Bayou, Wege); Dienstfiguren schlafen,
Herausforderer pendeln zwischen Zuhause, Ort und Club. tagesvielfalt 0 Befunde in beiden Staffeln,
Ausnahmen mit Grund (Kapitän, Empfangsroboter, Gäste ihrer Stunde, Seilschaft). Prüfpunkt N3495.

Stand: 16.12.2026 vormittags (Haupt-Chat): **0.3.223** auf beta, alle Prüfungen lokal grün (pytest
3108, vitest 5648). Regelerklärung bei Ambrose (S1, Wunsch des Autors): erste Frage „Kennst du die
Regeln?“, bei Nein oder „ein bisschen“ Menü mit Gangarten, Ziel (Schach, Matt, Patt), Rochade, en
passant an 13 animierten Brettbeispielen, Startstärke 400/500 (schaetzeEinsteiger), später jederzeit
„Erklär mir die Regeln noch mal“. Tagesabläufe Akt 3 vollständig (S2: Desert Springs, Pelikaninsel,
Wege, Sternwarte). Als Nächstes Akt 4 (S2).

Stand: 16.12.2026 morgens (Haupt-Chat): **0.3.222** auf beta, alle Prüfungen lokal grün (pytest
3107, vitest 5609). Grabstein ohne Namen neu (Variante B des Autors, 40 % kleiner, 8×8-Brett, Maske
vom Verifizierer). Tagesablauf mit Leben (Auftrag des Autors 16.12.): Akt 1 und 2 vollständig (S1,
tagesvielfalt Staffel 1 auf 0), Akt 3 Silicon Bay und Port Delacroix (S2), Dialoge mit Fassungen je
Platz und Tageszeit; Werkzeug tagesvielfalt. Brettbeispiele animiert (S4: Züge gleiten, Zielpunkte,
Matt rot), Einsteiger-Startstärke 400/500 (schaetzeEinsteiger) vorbereitet; die Regelerklärung bei
Ambrose schreibt S1. Tageslicht-Test zählt Teilzeit-Enden nicht als Feierabend.

Stand: 15.12.2026 abends (Haupt-Chat): **0.3.221** auf beta, alle Prüfungen lokal grün (pytest
3104). Hotfix Ghost Town (S2): Die Grabsequenz startete endlos neu, weil der Dialog beim
Überlandbus „Abbrechen“ an der Stelle von „Weiter“ zeigte; {rivale} am Zaun hat jetzt einen eigenen
Abschluss, neue Prüfung selbstauftritt. „Abbrechen“ nur noch bei selbst gewählten Fahrten
(`>abbrechbar`, eigener Knopf, S4). Jede Karte klingt (S4): Ghost Town ohne Musik, aber mit Wind,
23 stille Karten mit Musik oder Geräusch, Dauertest test_abenteuer_kartenton. Grabstein-Mappe beim
Autor (S3, vier Fassungen).

Stand: 15.12.2026 nachmittags (Haupt-Chat): **0.3.220** auf beta, alle Prüfungen lokal grün (pytest
3097). Neue Musik für Akt 3 (16 Stücke: Silicon Bay im 5/4, Port Delacroix als Second Line, Desert
Springs als Western-Lope, Fähre, Bus, Wüstenzug) und Akt 4 samt Rest (15 Stücke: Summit City als
Minimal Music, Hochebene im 7/8, Pinewood, Staubstraße, Seeufer, Arena, Crossroads, Lagerfeuer,
Herbst als gewollter Rückblick). Ohne Hörprobe nach Freigabe des Autors eingebaut, Prüfpunkte N3480
und N3481. A0.15 prüft jetzt 1/2, 2/3, 3/4, 1/3, 1/4; jede Schleife trägt eine Stimmung.

Stand: 15.12.2026 mittags (Haupt-Chat): **0.3.219** auf beta, alle Prüfungen lokal grün (pytest
3081). Neue Musik für Akt 2 (S4): 13 Stücke für Riverton, Ironwood und die Wege, deutlich anders als
Akt 1 (Akkordeon, gedämpfte Trompete, Saxophon, Xylophon, Streichertremolo; Train-Beat, Polka,
Tango, Marsch, Musette, Swing, Habanera, Ragtime); der Autor hat alle gewählt. Neue Regel Klangplan
A0.15 mit Dauertest test_abenteuer_aktabstand (Nachbarakte unterscheiden sich). Der Autor gibt den
Rest ohne Hörprobe frei: Akt 3 ist geliefert, Akt 4 und übrige Stücke folgen (S4), Prüfpunkte in
AUFGABEN_AUTOR.

Stand: 15.12.2026 morgens (Haupt-Chat): **0.3.218** auf beta, alle Prüfungen lokal grün (pytest
3066). Neue Musik für Akt 1 (S4, Weg 1 gegen die Gleichförmigkeit): 17 Stücke mit eigenen
Tonarten, Takten (6/8, 3/4, Shuffle, Reel), Harmonik und Besetzung je Ort; der Autor hat alle
gewählt. Stimmungsregel des Autors (Klangplan A0.13, Dauertest test_abenteuer_stimmung): lange
Aufenthalte nur freundliche Stimmung, Negatives nur kurz auf Wegen (höchstens etwa 10 Minuten).
Als Nächstes Hörprobe Akt 2, deutlich anders als Akt 1.

Stand: 14.12.2026 abends (Haupt-Chat): **0.3.217** auf beta, alle Prüfungen lokal grün (pytest
3062). 164 selbstgezeichnete Bilder durch Gemini-Neuzeichnungen ersetzt, nach Wahl des Autors in
drei Mappen (Vergleich Runde 1 zweifach, Spielvorschau, Runde 2 zweieinhalbfach mit Perspektive der
Nachbarn); alle Schachbretter neu, Porträts Kellner und Postreiter. Gleiche Spielgröße über
quelle_fein und fein, Fuß und Sortierlinie unverändert; Kollision vom Verifizierer geprüft (19 ok,
3 angepasst: Umkleidebank, Teleskop, Verkaufsschild). Einbauliste privat in
arbeit/gemini-neu-1412-einbau.json. Gemini-Kosten zusammen etwa 10,40 €.

Stand: 14.12.2026 nachmittags (Haupt-Chat): **0.3.216** auf beta, alle Prüfungen lokal grün (pytest
3062). Gemini-Szenenbilder Hütte (Victor-Partie, Summit City) und Saloon (Fernpartie, Ghost Town),
Porträts von Pip, Wendell, Marisol und Elias (S3, S2). Daneben: Mappe aller selbstgezeichneten
Bilder für den Autor (728), seine Gemini-Auswahl (213 plus 10 Empfehlungen) entsteht bei S3 als
Vergleichsmappe alt gegen neu; eingebaut wird erst nach seiner Wahl. Main bleibt bei 0.3.59, bis der
Autor das Spiel einmal durchgespielt hat.

Stand: 14.12.2026 mittags (Haupt-Chat): **0.3.215** auf beta, alle Prüfungen lokal grün (pytest
3062). Befunde des Autors vom 14.12.: abgeschnittene Köpfe (Figurenrand), Statistenbild je Karte
höchstens einmal und zehn neue Statisten, Zuschauerbänke zur Bühne, Spüle und Wandkarte in der
Raststätte, neue Truhe, Jahrmarkttexte, kleinere Glücksradbude, Mammutbaum, Kanu- und
Lagerfeuer-Ereignis mit Szenenbildern (S1, S2, S3). Fernbus mit Abbrechen. Lebendschach an der
Lichtung (Lasker gegen Thomas 1912, der Held ist der schwarze König, Kinder als Figuren). Gretas
Blindschach-Abend an jedem zweiten Spieltag mit fünf Gegnern, Wahl ganz blind oder mit Damesteinen.
Chessfare ohne Buchverweise, eigenes Impressum und eigener Datenschutz (S4). Varianten in der App,
freigeschaltet durch einen Sieg im Spiel oder ein App-Ziel (App-Hauptchat). Wendell am
Variantentisch auf 17,8 (kopfkachel). Porträts der vier Blindschach-Gegner und Bilder Hütte und
Saloon warten auf Gemini.

Stand: 14.12.2026 vormittags (Haupt-Chat): **0.3.214** auf beta. Mehr Clubpartien (Wunsch des
Autors 14.12.): Akt 1–2 je Club eine Zusatzpartie gegen einen Rätselsteller (Sam, Dex, Ray, Hank;
Sieg oder Remis, S1), ab Akt 3 müssen beide Rätselsteller nach ihren Rätseln geschlagen werden
(Theo, Nova, Remy, Lou, Tomás, Dot, Kit, Haraldsen; nur Sieg, S2), zusammen 29 volle Partien auf dem
Hauptweg. Bullies als Cliquen zu dritt: Zane mit Dante und Jojo, Rae mit Mika und Brick, Kip mit
Trey und Sloane (Figuren und Porträts S3), Mitläufer freiwillig spielbar mit eigener Masche, Rae und
Kip stehen jetzt auf dem Hauptweg und blicken in den Weg; Münzen je Clique einmal 40. Zugansagen im
Blind- und Funkschach (S4). Bibliotheksgang frei (S1), e2e-Probe der Türen (S4).

Stand: 13.12.2026 abends (Haupt-Chat): **0.3.213** auf beta, alle Prüfungen lokal grün. 0.3.212 war
aus veralteten Zweigständen gebaut (Mischskript holte die Zweige nicht neu; behoben), deshalb kommt
erst hier alles vom 13.12.: Jahrmarkt neu gezeichnet, Windrad, Rays Übungsbrett, Bisons, Geysirdampf,
Fahrkartenschalter (S3); Masken Teil 3 bis 7 (Prüfer, Verifizierer) mit den Szenen von S1 (Türen
Turnhalle/Stadel, Zeitungsregal, Museum, Nischen, Holzstapel, Bühnenkante, Diner, Blockhütte,
Zaun am Farmhaus, Statistenwege, Zauntor, Felskanten bis aufs Plateau); Vorführungsknöpfe und
Türen, die sich öffnen (S4, Türbilder im Paket über mitTuerbildern); Werkstatt, Bergstation, Annek,
Prüfung „taetigkeit“ (S2). Offen: e2e-Probe der Türen mit echten Bildern (S4).

Stand: 13.12.2026 abends (Haupt-Chat): **0.3.212** auf beta, alle Prüfungen lokal grün.
Jahrmarkt in unserer Perspektive neu gezeichnet, Windrad, Rays Übungsbrett (S3); Masken Teil 3 bis 6
(Silo, Riesenrad, Torbogen, Glücksradbude, 12 zurückgestellte Masken, Türunterkanten, Stellwerk;
Prüfer und Verifizierer) mit Szenen von S1 (Türen Turnhalle/Stadel, Zeitungsregal, Museum, Nischen,
Holzstapel, Bühnenkante, Diner-Jukebox, Blockhütte Summit City); Felskanten bis aufs Plateau (S1);
Vorführungsknöpfe (S4); Werkstatt Hochebene, Bergstation, Annek, Prüfung „taetigkeit“ (S2); Türen,
die sich öffnen (App, S4). Offen für 0.3.213: Bisons, Geysirdampf, Fahrkartenschalter und Türbilder
(S3, Teil 7 vom Verifizierer bestätigt).

Stand: 13.12.2026 nachmittags (Haupt-Chat): **0.3.211** auf beta, alle Prüfungen lokal grün.
Varianten-Gegner mit Porträts (S1/S2/S3), Stärke der Märchenvarianten (App-Chat), Annek-Szene nach
Seirawan-Regeln (S2), Uhr Riverton und Rückweg aus der Erinnerung London mit Kieseritzky (S1),
Kollisionsprüfung des Katalogs Teil 1 und 2 (323 Masken, Prüfer und Verifizierer). Offen für
0.3.212: Jahrmarkt neu gezeichnet und Windrad (S3), Masken Teil 3 bis 6 (Prüfer), Bühnenkante und
Glücksradnische (S1), Vorführungsknöpfe (S4), Werkstatt, Bergstation und Annek, Prüfung
„taetigkeit“ in ortstreue (S2), Carlas Fahrrad (S1).

Stand: 13.12.2026 mittags (Haupt-Chat): **0.3.210** auf beta, alle Prüfungen lokal grün.
Kopfneubau: 48 Figuren nach Wahl des Autors neu (PixelLab, großer Kopf), 19 bleiben alt; Delphine
und Frau Schulz gehen ohne Korb bzw. Tasche (S3). Nebel, Ente und Tandem zeigten nach dem Ende die
Startstellung, jetzt die Endstellung (S4, Variantenprobe tests/durchlauf/variantenprobe.spec.ts).
Texte Räuberschach und Siegsatz (S2), Dunmore und Ivy (S1). Offen für 0.3.211: Varianten-Gegner
(S1/S2/S3), Stärke der Märchenvarianten (Zweig varianten-staerke, App-Chat), Annek-Szene nach
Seirawan-Regeln (S2), Uhr Riverton und Rückweg aus der Erinnerung London (S1), Kollisionsprüfung
des Katalogs (Prüfer und Verifizierer, Zweig kollision-katalog-1312).

Stand: 13.12.2026 vormittags (Haupt-Chat): **0.3.209** auf beta. Märchenfiguren (Falke, Bison,
Drache) standen nach dem Einsetzen unsichtbar auf dem Brett, weil Figur.tsx den Pfad im Buchsatz
vor dem Brettstil prüfte (Befund des Autors, Drachenfest); jetzt zeichnet der Stil zuerst, Test
src/ui/brett/Figur.test.tsx. S4 prüft alle Extravarianten mit Fotos (arbeit/variantenprobe/),
S3 baut die 68 Figuren mit großem Kopf neu und liefert eine Vorschaumappe (Freigabe 13.12.2026).

Stand: 13.12.2026 früh (Haupt-Chat): **0.3.208** auf beta, alle Prüfungen lokal grün (3054
pytest). Gesamtsimulation läuft wieder bis zum Abspann: Kreidenacht startete nie, weil Mo nur
abends da ist (`#uhr:abend` wartet jetzt, Belohnung 10 statt 30 Münzen, S2); Wren und Tess am
Felsbogen, Slick sitzt vor dem Speisewagen, Ansehen-Auslöser in Riverton und im Musikhaus (S1);
namenzeit, uhrfolge und wirtschaft grün; doppelte Einträge in kopfanteil_gemessen.py entfernt.
Offen: Kopfneubau der übrigen 68 Figuren wartet auf die Freigabe des Autors (privat
arbeit/kopfneubau/plan_1212.md); S1 prüft X1 (Dunmore nennt Slick zu früh) und g8 (Ivy).

Stand: 13.12.2026 nachts (Haupt-Chat): **0.3.207** auf beta, alle Prüfungen lokal grün (3053
pytest). Wartende Figuren kamen nie herein, wenn ihre Bedingung vor dem holenden `#gehe` umschlug
(Rivalin in der Hütte Summit City und 6 weitere Stellen), neue Prüfung fruehabgang.py (S2);
Pflaster nur graue Varianten, Stichweg Holzfällerhütte gerade, Holzstapel liegend, Ruben, Henrik,
Tamsin auf ihren Karten (S1); Diner-Auto wartet bei belegter Einfahrt, Actions-Abenteuertests
repariert (S4). Nächste Version: S1 9b7a8dba6 (Wren und Tess am Felsbogen, Slick vor dem
Speisewagen), Gesamtsimulation von S2, Wiki.

Stand: 12.12.2026 nachts (Haupt-Chat): **0.3.206** auf beta. Fahrzeuge passen in ihre Spur
(S4 fahrzeugpassung.ts und Prüfung verkehrsbreite, S3 Bögen mit Dichte 1,5, Lastwagen-Bogen);
vier Hütten in Summit City/Lockport im LimeZu-Stil neu (S3); Kopfprobe Okoro und Big Joe
(Bestand 68, Neubau der übrigen wartet auf die Freigabe des Autors, etwa 1054 Generierungen);
neue Figuren Henrik, Wren, Tess Ferris, Slick, Tamsin; Kartenbau ohne Befund, 83 Dinge zum
Ansehen (ansehdinge.py), Tunnelportal Silicon Bay weg, Obergrenzen bildqualitaet, fein15,
aufzaehlung, lageangabe GEMELDET auf 0 (S1, S2, S3); Musikhaus offen mit Klavier-Auslöser.
Nächste Version: S2 faf7975b7 (Rivalin in der Hütte, fruehabgang.py, 6 weitere Fälle), S1
ab725b64f (Pflaster nur grau, Stichweg, Holzstapel, Ruben/Henrik/Tamsin), danach Wiki.

Stand: 12.12.2026 abends (Haupt-Chat): **0.3.205** auf beta. Diner-Gastraum: Durchgang hinter
die Theke (durchlass war auf 0.3.204 rot, S1). Weiter offen: Playwright Abenteuer (Chromium 2/2,
WebKit) in Actions rot, Kartenbau-Hinweise Port Delacroix/Maple-Falls-Park, Obergrenzen > 0.

Stand: 12.12.2026 abends (Haupt-Chat): **0.3.204** auf beta. Mappe 3 Pixeldichte nach Wahl des
Autors (Empfehlung übernommen): 40 Gemini-Bilder feiner (30 × fein 2, 10 × fein 2,5) mit
Farbangleich, 5 bleiben mit Grund (S3); App zeichnet fein 2 und 2,5, Umriss und Sitzplatz feiner
Bilder in Spielpixeln (Fehler bei 11 Sitzmöbeln mit fein 1,5 behoben, S4). Ungleiche Spalten bei
Zoom 3 sind laut Autor in Ordnung („passt so“). Build-Filter bei Cloudflare wirkt (0.3.203 gebaut).

Stand: 12.12.2026 mittags (Haupt-Chat): **0.3.203** auf beta (0.3.202 wurde nicht gebaut, weil
„Builds for Preview branches“ aus war; jetzt an mit Zweigfilter im Build-Befehl, siehe
docs/spiel/BETA_ANLEITUNG.md). Befunde des Autors vom 12.12.: Tunnelwände bündig, Brücke J. H. 1879
(Tiefe, Kollision, offene Schlucht), Kiste aus der Wand, Fels unter der Brücke weg, Weidetor statt
Viehgitter (Bergstraße), Diner mit breitem Gastraum und Nebenzimmer rechts, Seitentüren im
LimeZu-Stil (S1, S3); Sitzende unter Vorbeigehenden, Rad gesperrt mit Begleitung ohne Rad, Vögel
fliegen auf, Huftiere liegen, Tagebuch „Schachvarianten“ mit Hinweis beim Lernen, `fest_auf` (S4);
frühe Varianten: Königsrennen (Jo, Akt 1), Räuberschach (Priya, Akt 2), Atomschach (Theo) und
Königsrennen (Dot) in Akt 3, Nebelschach und Schach 960 früher genannt (S1, S2); Saal-Szene mit
Leiter und Schild sichtbar, Prüfung unbestimmt (S2); Porträt Hale (S3). Offen: Mappe Pixeldichte
(Wahl des Autors), Windbäume, Gemini-Truck und -Windrad, Schachbrett auf dem Schirm, Pfütze.

Stand: 12.12.2026 vormittags (Haupt-Chat): **0.3.202** auf beta. Verkehr auf weiteren Karten
(Bergstraße, Landstraße, Flussweg, Capital Arena, Silicon Bay Altstadt, Hochebene, Riverton; S1),
stehende Autos ohne Wackeln und Notbremse vor Figuren, Statisten und Tieren (S4), neue
Landfahrzeuge Pickup, Wohnmobil, Lastwagen (S3), Reisestellen sichtbar: Fahrplantafeln an Bahn
und Bus, Boot und Fahrplan an der Inselfähre, Planke auf der Pelikaninsel, Prüfung reisestelle
(S1), Fahrplan-Zeilen in Akt 3/4 (S2). Offen an die Helfer verteilt: 16 Befunde des Autors vom
12.12. (Tunnelwände, Brücke J. H. 1879, Pfütze, Schachbrett auf Schirm, Diner-Innenraum,
Windbäume, Sitzende verdecken Vorbeigehende, Rad mit Mama gesperrt, Tierhaltungen, Pelikane
fliegen, Porträt Hale, Odile-Szene mit Leiter sichtbar). Vollprüfung vor dem Einmischen grün
(pytest 3027, App, Ink, ruff).

Stand: 12.12.2026 morgens (Haupt-Chat): **0.3.201** auf beta (0.3.200 wurde nicht ausgeliefert:
der Cloudflare-Build brach sofort ab, vermutlich weil zugleich Builds anderer Zweige liefen).
Gemalte Fahrzeuge am Halt blenden aus, solange das Story-Fahrzeug ihrer Route da ist (S4);
Fernbus Crossroads hält vor dem Wartehäuschen (S1). App 5456, Verkehr und Karten 752 grün.

Stand: 12.12.2026 früh (Haupt-Chat): **0.3.200** auf beta. Verkehr im Spiel (S4): fahrende
Autos, Busse und Züge auf 21 Außenkarten, Spurlage gemessen (hintere Spur Räder knapp über dem
Mittelstrich, vordere knapp über dem Bordstein), Halt vor Figuren und anderen Fahrzeugen, Routen
4 Felder jenseits des Rands, Fahrzeuge unter Brücken unter dem Deck; Story-Fahrten mit
`#fahrzeug:ROUTE>ankunft|abfahrt`, Aus- und Einsteigen von Held und Begleitern (S4, Tags S2).
Highway Glasbrücke und Raststätte: stehende Autos durch Routen ersetzt, Randfelder für Fahrzeuge
offen, für den Helden gesperrt (S1). Straßenecke Tankstelle Desert Springs rechtwinklig, Werkzeug
strassenecke (S1). Wüstenzug nur auf dem oberen geraden Gleis, Schulbus Maple Falls vorerst ohne
Route (Wendeplatz zu eng). Zugbögen in 2-facher Pixeldichte und 10 % kleiner, 15 Figuren mit neuem
Kopfanteil (S3, Entscheidungen des Autors). Hauptchat: Simulation überspringt die Ebene verkehr,
Tags auf umbenannte Routen. pytest 3027, App 5454 grün.

Stand: 11.12.2026 spätnachts (Haupt-Chat): **0.3.199** auf beta. Plausibilität Akt 1/2 (S1, 30 Funde, de und en; Rückfrage N3452 Dunmore und Odum), Plausibilität Nebenquests Akt 3/4 (S2, 33 Punkte inklusive Ezra an einem Ort, Kapuzenspieler kommt aus der Arena, leere Bänke am Geysir), Schildsprache kennt HTTP-Methoden (S3), textgegenstand 0 offen. Prüfungen: pytest 3009, App 5413, ruff und ink grün. Noch nicht auf beta: Verkehr (S4, Fotos beim Autor), Kopfneubau der 15 Figuren (Vergleichsmappe beim Autor, privat arbeit/kopfneubau/vergleichsmappe.html), Bartregel kopfanteil_gemessen (S3, schluss/bilder).

Stand: 11.12.2026 nachts (Haupt-Chat): **0.3.198** auf beta. Wüstenstrecke vom Autor freigegeben
(S1): Tunnelportale in der Felswand, Kletterhaken an der Wand, Brücke 1879 mit hinteren Streben und
hohen Pfeilern, Stellwerk am Gleis, Containerhaus (Desert Springs 12 Gebäude). Dots Auto (S3/S2).
Plausibilität Akt 3/4 (21 Stellen) und eindeutige Hinweise Akt 3 (S2). Verkehr: Prüfung
verkehrsweg und Routen in den Szenen (S1), App-Seite noch nicht dabei (wartet auf die Fahrzeugbögen
von S3). PixelLab-Werkzeug pixellabapi (S3), Konto umbenannt. Affentest mit Frist nach Fortschritt
(S4). pytest 3008, App 5413 grün.

Stand: 11.12.2026 abends (Haupt-Chat): **0.3.197** auf beta. Hauptweg ohne Pfeil (Grundsatz des
Autors, R43): Prüfung hauptweg (S1), Akt 1 bis 4 je 0 offen, jeder neue Hinweis mit Anlass aus der
Geschichte (S1 Akt 1/2, S2 Akt 3/4); Zielflächen mindestens 3 Felder, Auslösefläche `bereich` (S4,
Bahnsteig Desert Springs ganz). Fähre und Fernbus nach Fahrplan (Hochwasserhilfe zuerst), Mama am
Bahnhof mit Grund fürs Bleiben (S2). feldbelegung mit stabilem Schlüssel. Läufer DURCHLAUF_OHNE_PFEIL
(S4). Wüstenstrecke mit Tunnelportalen und Gebäuden Desert Springs (S1 c13d616a1) wartet auf den
Autor (Vorschau geschickt). pytest 2986, App 5413 grün.

Stand: 11.12.2026 abends (Haupt-Chat): **0.3.196** auf beta. Übergang Akt 3 → 4 (S2): Zeitbrücken
B5 bis B7, Questschritt 8 zum Highway, Mama nennt den Weg (Fernbus, Dots Auto), Prüfungen zeitbruecken
Punkt 6 und test_abenteuer_aktende. Fahrten (S4): Held kommt nach Zug, Bus, Fähre und Schnellreise zu
Fuß an (`fahrzeug`, fahrt.ts), Läufer-Ortssperre DURCHLAUF_NUR_ORT. Katalog: Tunnelportal Sandstein
(S3, noch ohne Einsatz). Nicht dabei: Tunnelportale der Wüste (wartet auf Freigabe der Vorschau),
Fähre nach Fahrplan, bereich-Flächen, hauptweg (nächste Version). pytest 2976, App 5402 grün.

Stand: 11.12.2026 nachmittags (Haupt-Chat): **0.3.195** auf beta. Durchgehende Wüstenstrecke (S1):
Port Delacroix → Durchgangsbahnhof Canyonpfad → Tunnel → Felsbogen mit Brücke → Bahnhof Desert
Springs (Prellbock); Containerhaus und Bretterhütte am Ostrand von Desert Springs weichen der Trasse;
neue Prüfung gleisnaht (Gleis setzt sich an der Kartengrenze fort). Alle Prüfungen grün (pytest 2971,
App 5398). Nächster Schritt: 15 Gleisnaht-Befunde anderer Orte (S1), Lauf Desert Springs (S4).

Stand: 11.12.2026 nachmittags (Haupt-Chat): **0.3.194** auf beta. Canyon: Gleis im Felsbogen auf
einer Höhe, Bohlendeck unter der Brücke, Felsbogen mit Kollision, Prüfung gleishoehe (S1);
Limonadenglas im Pavillon erreichbar; Märchenpartie nach dem Neuladen läuft weiter (S4, vorher
Absturz „Märchenregeln nicht geladen“); Ankunft in Port Delacroix nach der Tageszeit der Abfahrt (S2);
Kaffeekiosk, Lattentor offen, Waschanlage zurück auf 1× (Wahl des Autors, S3); Antwortzug gleitet in
allen Trainern (App-Chat). Alle Prüfungen grün (pytest 2965, App 5398). Nächster Schritt:
durchgehende Wüstenstrecke Canyonpfad–Felsbogen–Desert Springs (S1), Lauf Desert Springs (S4).

Stand: 11.12.2026 mittags (Haupt-Chat): **0.3.193** auf beta. Finale Capital Arena: Die Ansage
„Tisch eins“ schickt Held und Turnierleiterin schon los, gehdauer prüft den Rückweg nach Partien (S2).
Spieler-Durchlauf spielt nach dem Abspann weiter und wartet die Tagebuchseite ab (S4). Alle Prüfungen
grün (pytest 2961). Nächster Schritt: Gleishöhen, Brückendeck und Felsbogen im Canyon (S1, kommt in
0.3.194), Prüfseite der 14 Gemini-Teile beim Autor, Reisen im Durchlauf-Planer (S4).

Stand: 11.12.2026 vormittags (Haupt-Chat): **0.3.192** auf beta. Wahl des Autors aus Mappe fein 1,5
umgesetzt (S3: 57 fein, 18 bleiben 1×, 14 neu mit Gemini gezeichnet, Gartentor bewusst neues Motiv).
Alle feinen Fassungen deckungsgleich mit der 1×-Fassung (exakte Größe, Umriss, Fuß; Kollision und
Ebenen gelten unverändert), gleiches Motiv nach Sichtprobe aller 246 Paare (Freigaben im Dauertest),
Farbtest für alle. Alle Prüfungen grün (pytest 2959). Nächster Schritt: Prüfseite der 14 Gemini-Teile
beim Autor, Gleishöhen/Brückendeck/Felsbogen im Canyon (S1), Durchlauf Spielende (S4).

Stand: 11.12.2026 vormittags (Haupt-Chat): **0.3.191** auf beta. Weitere feine Bilder (S3: 39 Teile
umgestellt, darunter 10 mit berichtigtem Rohbild; Farbtest für alle feinen Fassungen), Pops im
Pavillon Riverton am Geländer, Juno bleibt bei der Einladung an der Stahlbrücke zurück (S1),
Testspieler pendelt nicht mehr (S4). Alle Prüfungen grün (pytest 2956). Nächster Schritt: Wahl des
Autors aus Mappe fein 1,5 (S3: 57 fein, 18 alt, 14 neu mit Gemini) in 0.3.192, Prüfseite der 14
Gemini-Teile beim Autor, Gleishöhen und Brückendeck im Canyon (S1), Durchlauf Spielende (S4).

Stand: 11.12.2026 morgens (Haupt-Chat): **0.3.190** auf beta. Farben der feinen Bilder an die
Spielfassung angeglichen (Befund des Autors: 1,5-Fassungen blasser; S3, Dauertest Farbe), Ambrose
nach Célestes Partie sichtbar (S4), Gus und Lob bei fehlerfreien Runden in Akt 1–2 (S1), Mama an der
Haltestelle und Victor am Brückengeländer Ironwood (S2), Testspieler (S4: Sitzende, Pendeln, Theke,
Revanchen). Berichtigung zu 0.3.189: drei Planer-Verbesserungen waren schon dort. Mappe fein 1,5 mit
Knöpfen je Teil beim Autor. Alle Prüfungen grün (pytest 2956). Nächster Schritt: Gleishöhen im Canyon,
Brückendeck, Felsbogen-Kollision (S1), weitere feine Bilder (S3).

Stand: 11.12.2026 früh (Haupt-Chat): **0.3.189** auf beta. Funde aus den Spieler-Durchläufen
Akt 1–4 (S1, S4): Angel-Brücke ohne Umweg über Ironwood, Rückmeldungen nach Runden nur bei
fehlerfreier Runde mit vollem Lob (neue Dialogvariable `<name>Fehlerfrei`, S4; Texte S1, S2),
Zeitangaben in Akt 1–2, Steuerhinweis nur einmal, Schwenktest unter WebKit robust, Bully-Münzen-
Test überspringt ohne inkjs (Actions). Alle Prüfungen grün (pytest 2955). Nächster Schritt:
Planer-Verbesserungen und Ambrose-Sichtbarkeit nach Célestes Partie (S4) in 0.3.190, Durchlauf Akt 2.

Stand: 11.12.2026 nachts (Haupt-Chat): **0.3.188** auf beta. Befunde 10.12. abends umgesetzt:
Canyon (S1: Gleis, Brückenpfeiler, Brücke über die Schlucht, Felsbogen, Kletterhaken, Randkacheln,
Felskanten, neue Prüfung felskante 0 offen), Dialoge (S2: Zettel von Miss Odile am Bauzaun statt im
Schuppen, echtes Simultan gegen drei Kinder in der Turnhalle, Skaterin fährt los, alter Mann öffnet
und reicht das Brett heraus), Pfeil der Versöhnung in Desert Springs mit Umweg zu Holloway (Fund 1
aus S4s Durchlauf Akt 3). Fein 1,5 für weitere Teile (S3, Obergrenze 162). Alle Prüfungen grün
(pytest 2955). Nächster Schritt: Durchläufe Akt 1–2 (S1) und Akt 4/eilig (S4), Mappe beim Autor.

Stand: 10.12.2026 nachts (Haupt-Chat): **0.3.187** auf beta. Gemini-Teile in fein 1,5 (Entscheidung
des Autors): App zeichnet jede `fein` mit gerundetem Zuschnitt (S4 feinbild.ts), Winterfärbung in
Spielpixeln (S4), rund 160 Katalogeinträge aus den Rohbildern umgerechnet (S3: Fähre, Hafen,
Geisterstadtfassaden, Kreolhäuser mit Flutstrich, Natur mit Farbangleich, Schilder in doppelter
Schrift), Mappe der Neubestell-Kandidaten wartet auf den Autor. Befunde 10.12.: Übergänge
erkennbar (Fähre über Kapitän und Reling, Gangway, Wege bis zum Rand; Pfeilgraph kennt die
Überfahrt), Glasbrücke, Vorstellungen nur einmal, Pelikane fliehen, Dialogfenster ohne seitliches
Scrollen, Antiquariat-Vitrine, Hutschachtel, alter Mann an der Tür, Céleste geht hinaus (S2/S3/S4),
Kartenerklärung (App-Chat). Offen für 0.3.188: Canyon (S1), Zettel am Bauzaun (Szene tauschen),
Simultan in der Turnhalle (S2).

Stand: 10.12.2026 abends (Haupt-Chat): **0.3.186** auf beta. Fähre Gulf Star zweiter Schritt (S2
0a106841b): feste Deckbänke, Rettungsinseln, Pilzlüfter, Westenkiste, Klampen, Rauchverbot, Decktisch
aus S3s Gemini-Teilen. Davor 0.3.185: Zeitwertung nach spiel/ (Startpfad der Buch-Fassung ohne
Spielcode), ruff format. Lauf-Skript prüft jetzt auch ruff format und pruefen:startpfad.

Stand: 10.12.2026 abends (Haupt-Chat): **0.3.184** auf beta. Zusammengeführt: Bullies (Zane, Rae,
Kip; Quest bullyClique S1, Orte S2), Kartenlegenden und Doppelstrukturen (App-Chat), Kampfmusik
mit Überblendung, Rätselgedächtnis, Farbausgleich und Spiegeln wiederholter Duelle (S4), Befunde
34 bis 43 (S1 bis S4, Ruben und Imogen eigene Figuren), Begleiter meiden Sitzmöbel und
Feuerstellen, stabile e2e-Abenteuertests (S4), Garage Desert Springs (Tomás), Pinewood-Pfeil auf
die Kanus (S2), Fähre Gulf Star erster Schritt (Landmöbel raus, Deckplan nach echten Golffähren)
und 11 Gemini-Deckteile im Katalog (S3, als Patch übernommen), Kopfanteil-Regel für neue Figuren
(Autor: Bestand bleibt im Original). Behoben beim Zusammenbau: endlose Bully-Revanche und
besiegtZahl (S1, Gesamtsimulation hing in Akt 3). Volle Prüfung grün (pytest 2935, App), danach
gezielt 293 Pipeline-Tests, App-Abenteuer 2323, Gesamtsimulation 34/34, pfeilziel 0.
**Nächster Schritt:** Fähre zweiter Schritt (S2 stellt die Deckteile auf), S3-Pushrecht auf
schluss/bilder klären (Autor), Köpfe-Archiv privat unter arbeit/koepfe/.

Stand: 10.12.2026 mittags (Haupt-Chat): **0.3.183** auf beta. Alle schluss-Zweige zusammengeführt
(S1 c904eb2d0, S2 823b9859e, S3 00b9f08c1 mit breiterem Bahnsteig Ironwood, S4 5dc53bc2d, S5
radmessung neben S4s radprobe), OBERGRENZE auftragsherkunft 0, Silicon Bay heller (Wunsch des
Autors), Pipeline-CI mit Pillow und NumPy. Volle Prüfung grün (App 5286, pytest).
**Nächster Schritt:** 0.3.184 mit bullies, doppelstrukturen, kartenlegenden (App-Chat, Konflikt
useVorauszug.ts: Fassung aus bullies nehmen, Probe abenteuer-vorauszug), S4 cd388f676
(Kampfmusik, Überblendung), S1 Lockport/Imogen, S2 Bully-Orte; CI-e2e Dachboden, ohne IndexedDB,
Diner-Abend klären.

Stand: 10.12.2026 morgens (Haupt-Chat): **0.3.182** auf beta. Alle schluss-Zweige und der
Kartenfächer-Nebenchat zusammengeführt (Zeitbrücken S1/S4, Wandobjekte und Randkacheln S3,
Schulstuhl, Spüle, Stuhlblick S2, Schrittschutz und „Was droht?“ S4, Auftragsherkunft S5, Felder,
Schilder, Räder, Kartenfächer). Beim Zusammenbau behoben: Kohlbeet Ironwood gegen Gus' Kabeltrommel
(Zeichentiefe, ackerlage), Zielpfeil-Test spricht über die Theke an (Okoro).
**Nächster Schritt:** 0.3.183 aus den neuen Ständen (S1 46e9b5ea, S2 823b9859e, S3 872d67c1e und
privat bilder-s3-0912, S4 83e9728ad, S5 radmessung); beim Zusammenbau Hintergründe von
weg-riverton-ironwood-2 und Staubstraße neu zeichnen (S3), Ironwood-Kohl erneut prüfen (S2 ändert
ironwood-aussen), OBERGRENZE auftragsherkunft auf 0. Danach S3: Bahnsteig vor dem Museum breiter.
Bullies: Engine-Teil baut der Hauptchat der Schach-App (Zweig von ihm), Aufträge an S1/S2/S3
erst, wenn sein Datenvertrag steht.

Stand: 9.12.2026 abends (Nebenchat, Zweig `claude/card-fan-positioning-elements-gvmsei` auf
`beta` 0.3.181, Version setzt der Hauptchat): Fotos des Autors vom 9.12. bearbeitet (N3440 bis
N3443, docs/spiel/ENTSCHEIDUNGEN.md letzter Abschnitt): Gartenhaus und Felder am Kanalweg, Kohl in
Ironwood, Schilder in allen Kartenfassungen (Nachspiel Riverton, Crossroads, Hochebene), Fahrrad
rot/grün mit Junos Rad vor dem Haus, Kartenfächer ohne Pergament. Neue Dauertests
`ackerlage.py` und `fassungsding.py`. Im privaten Repository auf demselben Zweig: zwei
Färbewerkzeuge und die Bilder fahrrad_plane.png (rot) und fahrrad_juno_klein/fein.png (neu).
**Nächster Schritt für den Hauptchat:** beide Zweige übernehmen, Version erhöhen.

Stand: 9.12.2026 mittags (Haupt-Chat): **0.3.181** (Fahrradsymbol in der Leiste, Rad schneller als
Rennen, Joystick ohne Hänger, Abstand vor „Weiter“); **0.3.180** (echte Radbilder für Held,
Heldin, Juno; Logik S1/S2, Bilder S3, Gangart S4). Kontingent wieder voll; neue Runde verteilt:
S1 Punkte 2, 4, 5 (Begleiter-#gehe, Sätze zurück, Licht), S2 Punkt 1 und 6 (Sitzen), S3 Punkt 3
(restliche Bilder, Gemini), S4 Punkt 9 und Radreste (CI, Auf/Ab speichern, Paketskript unter 400
Zeilen, Browserprobe), S5 Punkt 7 (Spieler-Durchlauf, Funde nur melden). Die Liste unten ist der
Stand vor dieser Runde; Erledigtes melden die Helfer.

Stand: 9.12.2026 morgens (Haupt-Chat): **0.3.179** (dazu: Abendrot am Felsbogen, Glut in Pinewood, Hotelzimmer mit Ambrose); **0.3.178** (Rennbilder, Ansprechen vor dem Gesicht, strenge
Prüfung Akt 3/4/Nachspiel, Begleiter gehen und Figuren sitzen im Gespräch, Bilder von S3). Kontingent
fast leer; die nächste Sitzung macht genau hier weiter.

**Nächster Schritt: offene Punkte aus der strengen Prüfung (gesammelt von S2, S3, S5), wichtigste zuerst.**
Ausführlich privat: schluss/spieltest `arbeit/spieltest-0812-abends/offene-funde-akt3-4-nachspiel.md`.

1. Sitzen zurück mit `#stelle:wer>x,y>sitzt[:blick]` (stellschicht.ts), wo ein Stuhlbild da ist; je
   Feld mit stationslage prüfen: summit-city-huette victor_krise (~421/437), ghost-town-saloon
   victor_aufstellen (72–108, gt10TischDunkel 6,8/11,8), ghost-town-aussen nacht_ambrose (~190/202),
   capital-arena-halle (Held an den Turniertischen), erinnerung-siedlung (Gideon am Bett),
   maple-falls-dachboden (Lily, mf12SchaukelstuhlVorn 11,7), port-delacroix-turnhalle 98/117/248/339
   (Remy, Odile, dazu #klang:stuhl_faellt), weg-delacroix-desert 165/226 (Ambrose auf dem Fels, Wahl
   „Setz dich.“; Mira auf dem Stein), desert-springs-garage, silicon-bay-akademie (Lin).
2. Begleiter mit `#gehe` statt Text (begleiterweg.ts): ghost-town-aussen ~160 (Blume) und ~189
   (Saloon), silicon-bay-aussen:333 (Juno zur Brücke), port-delacroix-aussen:97 (Mama zum Zelt),
   summit-city-aussen weg_crossroads (Juno voraus: Ausgang am Kartenrand 5–6,59, besser „Juno
   wartet schon am Schild“ oder #gehe:juno>7,58), pinewood-camp-aussen (Gruppe auf den Steg).
3. Fertige Bilder von S3 einsetzen (privat fertig): Wüstenzug am Bahnsteig Port Delacroix
   (wuestenzug_oben.png, feld [1,12], beide Fassungen), Brückenkopf Glasbrücke silicon-bay-aussen
   (glasbruecke_deck.png [69,31], glasgelaender.png [69,30]/[69,33]), Schneekuppe Summit City
   (schneekuppe_summit.png, [0,0], Boden), Küste vor der Fähre (kueste_faehre.png, wenn
   kuesteInSicht), stehende Tribüne ca27TribuenePublikumSteht ab aussageGesehen, Flutstrich an
   pd6HausGruen, pd10WerkGrau, ca8Laden8, by9HuetteKrebs (eigene …Flut-Einträge).
4. Sätze zurück, weil das Bild jetzt da ist: musikhaus.ink:47 (Ruine ohne Schild), Saloonbalkon,
   Gipfel im Wolkenmeer, Flutstrich, `#teilchen:vogel` weg-delacroix-desert:98; Szenenbildmarken
   hotelzimmerNacht → hotelzimmerNachtAmbrose (silicon-bay-aussen:262/282), zimmerOben →
   zimmerObenMondAmbrose (erinnerung-siedlung:151), dazu schild_darlene_speisewagen
   (crossroads-aussen:56), ortsschild_211_abend, wuestenhighwayDiner, siegerehrung,
   epilogKellerLehrerin, Dex' Maschine (30,17, „zeigt auf“).
5. Licht: weg-delacroix-desert:168 und versoehnung_abend `#licht:abendrot` statt abend; Bergstation
   victor_seite „alles wird rot“ mit abendrot. Feuerstelle Pinewood (pw7Feuerstelle 25,15): Fassung
   nach `tageszeit` mit Bild kalte Asche, bis dahin Text „Glut vom Vorabend“.
6. Turnhalle: Odile laut Protokoll auf 16,5 statt 17,4 verdrängt (Feld oder Stuhlmaske).
7. Im nächsten Spieler-Durchlauf bestätigen: Begleiter nie auf einem Feld (42,14; 0,21; Mama auf
   Abes 68,15; Zoe und Juno 2,16), Ambrose bei #bild im Antiquariat, Rennbilder nach Dialogen
   (Rennprobe, Kopf von tests/durchlauf/rennprobe.spec.ts). Akt 3 mit dem neuen Fotoprotokoll neu.
8. PixelLab beim Autor (N3421, N3423); bis dahin erzählt der Text das Stehen.
9. CI-Oberfläche: nach 0.3.177 prüfen, ob Chromium/WebKit grün sind (S4 hat vier Tests repariert;
   flaky: abenteuer-kartenhand:121, abenteuer-affentest:151).

Stand: 7.12.2026 (Haupt-Chat): **0.3.151: neue Karten werden einmal eingeblendet, mit Ambroses Erklärung; 0.3.150: Gehwege im Gespräch ohne Hängen, Zappeln und Möbel (Spieltest P7); 0.3.149: Cedar Creek und Ironwood dorisch und schneller, Kampfmusik in jeder Partie; 0.3.148: erste Funde des Spieltests behoben.** Spieltest läuft (docs/spiel/auftraege/spieltest_07-12.md): P2a, P2b (fertig, Zweig spieltest-p2b), App-Chat P1, P3 bis P5.

- Profil-Aussehen (Zweige `profil-aussehen`, `profil-bilder` des Schach-App-Chats): Porträt,
  Rahmen, Anstecker, Titel, Hintergründe, Freischaltungen aus dem Spiel, 24 Gemini-Bilder.
- Spiel: Abstand oben für iOS 26 (`--abenteuer-oben`), 54 Engstellennischen gesperrt,
  Dialogpolitur, Bildqualität 52 → 19.
- Erledigt bis 0.3.104 (abends): Querformat-Schwenks (21 → 0), Erzählzeilen vor Kartenwechseln
  (28 → 0), Vorrunde nach Abbruch (Simulation, Laufmarke), 9 Sackgassen-Wege, Herausforderer
  leeren den Ausgang beim Partiebeginn, Gemini-Neuerzeugung (Bildqualität 52 → 9), Abstand oben
  für iOS 26 in App und Spiel, Zweige app-dezember-2 und tour-profil des Schach-App-Chats.
  Spieler-Durchlauf Akt 1 und Akt 3 bis Abspann ohne echten Befund.
- 0.3.105: Blickrichtung (18 Personen gedreht, Dauertest 0 offen, angegebener Blick gilt als
  bewusst, damit auch Oma Ruth erledigt), `konturkollision --schreiben` stabil (Teilbereiche und
  Stühle der Hütte bleiben), Test Wiederaufnahme Spielpaket.
- 0.3.106: Laufhilfe rückt nie mehr in Sperren (Befund des Autors: durch den Zaun gelaufen),
  „Zum Kartenanfang (Test)“ im Spielmenü der Beta (N2963).
- 0.3.107: Farbknöpfe deutlicher, dieselbe Karte mehrfach im Deck (N2964).
- 0.3.108: Juno und Victor schauen wieder zum Weg. 0.3.109: Verscheuchen wirkt (Tier dreht
  sich zum Ziel, ohne Platz lässt es den Helden durch, N2965). Pushes nur noch auf `beta`
  (Cloudflare meldete den doppelten Build als Fehler; Vorschau-Builds bei chessfare aus).
- 0.3.110: Zweig app-dezember-4 des Schach-App-Chats (Speicher löscht nie bei Fehlern oder
  anderem Tab, Bot-Bedenkzeit, Wiederholung ab 0:00, Analyse: Umwandlung, e.p.-Abzug; N2966, N2967).
- 0.3.111: „Feststecken? Zum Kartenanfang“ im Spielmenü auch für Leser (Entscheidung des Autors).
- 0.3.112: Zweig app-dezember-5 (Auswertung und PGN, Barrierefreiheit, Englisch, PWA-Nachladen;
  N2968 bis N2971). Kartenmappe für den Autor als privates Artifact (40 Karten, Wirkdauer).
- 0.3.113: Deckwahl-Hinweis gekürzt, Kartenreihe quer wieder ganz im Bild (CI-Test Deckwahl).
- 0.3.114: „Im Buch nachlesen“ aus Brettbeispielen (Blatt über dem Spiel, nicht in Chessfare
  allein, N2973).
- 0.3.115: Gegner des Tages nach dem Abspann (N2974).
- 0.3.116: Hectors Tischsets mit fälligen Buchrätseln (F, N2975; nicht in Chessfare allein).
- 0.3.117: Abstand oben auf ganze Pixel gerundet (Befund des Autors: Bild wackelte beim Laufen um
  einen Pixel, N2976).
- 0.3.118: Zweige A bis E des Schach-App-Chats: Wochenrückblick „Schwächen“, Eröffnungs-
  abweichungen als Wiederholungskarten (Speicherformat 12), Druckansicht, Trainer Blindschach,
  Partien von Lichess und Chess.com holen (N2977 bis N2981).
- 0.3.119: Nach dem Abspann: Poststapel bei Mama und Abenteuer 1 bis 3 (Lily und Caleb, Name
  für den Stein, Kiste sieben; N2982). Nächster Schritt: Abenteuer 4 und 5 (Teague mit der
  Sanduhr, Hectors Pacht), danach 6 und 7 (Docs 34).
- 0.3.120: CI wieder lauffähig: Der Kalender des Gegners des Tages liegt in
  regeln/tageskalender.ts, damit Zielsuche und Tagebuch nicht Engine und Sprachdateien in die
  Oberflächentests ziehen (dort fehlte der JSON-Importzusatz, alle Abenteuer-Prüfungen brachen ab).
- 0.3.121: Zweig app-format-teilen (Speicherformat geteilt, Hinweis auf die Grenze von 50 Partien,
  Mattbild in der Druckansicht; N2983). In Arbeit: Nachspiel 4 und 5 (Helfer), App-Chat dünnt
  die App-Teile der Aufgabenliste aus und macht wacklige Abenteuer-Tests robust.
- 0.3.122: Englische Fassung des Spiels (Erweiterung I): Spieltexte `texte/en.json` (3936
  Schlüssel), 81 englische Dialoge in `dialoge/en/` (Diner, Wohnzimmer, Museum folgen mit
  Nachspiel 4 und 5, bis dahin deutsch), Rivale und Rivalin mit englischen Pronomen. Die Sprache
  folgt der Sprache der App. Dauertest `test_abenteuer_englisch.py`: gleiche Knoten, Sprünge,
  Variablen und Tags wie deutsch. Varianten heißen „Losing Chess“ und „Fog Chess“.
- Aufgabenliste 427 → 190 Punkte (App-Chat App-Teile, Helfer Spielteile). Abends: Autor nickt I bis M
  ab und wünscht Selbstprüfung seiner Punkte. Laufend: Übersetzung Englisch (5 Helfer, Ausgabe
  im Arbeitsordner, Dialoge in 4 Gruppen ohne Diner, Wohnzimmer, Museum), Selbstprüfung der
  Spielpunkte (Ergebnisliste, Haupt-Chat trägt ein), Nachspiel 4 und 5. Danach J, K, L, M.
- 0.3.123: Selbstprüfung der Spielpunkte (192 → 183 Punkte, 73 „Vorgeprüft“, Logo „fare“ im
  Dunkeln und Jos Einstieg behoben). Nach dem Abspann, Abenteuer 4 und 5 (N2985), englisch übersetzt: „Die übrigen Säcke“
  (Teague, Siegelrunde, drei Briefe von 1866, Sanduhr) und „Die Pacht“ (Hector, Tischsets,
  Schachabend als Simultan). Nächster Schritt: Abenteuer 6 und 7 (Docs 34).
- 0.3.124: Zweig app-selbst-geprueft des Schach-App-Chats (37 App-Punkte selbst geprüft und
  gestrichen, 61 vorgeprüft, kleine Befunde behoben); Aufgabenliste jetzt 146 Punkte. In Arbeit:
  Erweiterung K (Sammelziele) und L (neues Spiel nach dem Abspann) durch Helfer.
- 0.3.125: Erweiterung K, Sammlung im Tagebuch (neues Lesezeichen „Sammlung“: Fundstücke je Ort
  ohne Spoiler, Nadeln, Gegner, Varianten, Karten, Rätselrunden, Orte, Aufgaben; N2987).
- 0.3.126: Erweiterung L, „Neues Spiel+“ nach dem Abspann (neuer Speicherplatz, Durchlauf 2 mit
  +300 auf alle Gegner und Aufgabenrunden; Funde, Karten, Wertung bleiben, Münzen und
  Gegenstände beginnen neu; doppelte dauerhafte Karten werden 25 Münzen; N2986).
- 6.12.: J gab es schon (beliebig viele Speicherplätze seit 27.11.). M gemessen: auch bei 10×
  gedrosselter CPU volles Lauftempo, nach dem Kartenwechsel 1,4 bis 2,4 s bis flüssig (ENTSCHEIDUNGEN).
  Damit sind I bis M fertig. Nächster Schritt: Nachspiel 6 und 7 (Dokument 34).
- 0.3.127 (6.12.2026): Nachspiel-Abenteuer 6 „Bitte klopfen“ (Wärterhaus, Fensterpartie mit Eli) und 7
  „Unter dem Heizlüfter“ (Dr. Lins Kellerclub, neuer Raum, drei Fallen, Partie gegen Nova), deutsch und
  englisch; Münzgrenze der Wirtschaftsprüfung 600. Offen: Bildwünsche Eli, Kreide, Turnierplakat,
  Heizlüfter, Kellerclub-Brett.
- 0.3.128 (6.12.2026): Spielmenü mit Uhrzeit als eigener Zeile, „Spiel geladen“ unter der Knopfreihe;
  englische Fachbegriffe des Buches (Schach-App-Chat); Gemini für Bilder generell erlaubt, Helfer
  erzeugt die offenen Bildwünsche.
- 0.3.129 (6.12.2026): Spielmenü mit „Weiterspielen“ oben, „Zurück zur App“ unten; englische
  Brettbeispiele mit eigenem Glossarbegriff (konzeptEn). In Arbeit: Spielstil der Unterseiten in
  Chessfare allein (Helfer), Gemini-Bilder (Helfer).
- 0.3.132 (6.12.2026): Deck bis 5 Karten (dieselbe bis 3-mal), neue Karte Refresh (250 Münzen, Antiquariat Desert Springs und Raststätte Crossroads), Kartentasche fällt weg (450 Münzen zurück), Wiedereinstieg zählt Kopie für Kopie (N2992). Kartenfächer im Hoch- und Querformat ab 5 Karten, Ambroses Kartenlehre beim ersten Spielen mit Beispielbrettern aus Buch und Werkzeugseiten, Langdruck erklärt erneut (N2993). Messlauf kartenwert.messung.ts: Elo-Steigerung bleibt.
- 0.3.133 (6.12.2026): Die acht Kartenfunde des Autors behoben (Wasserfall, Brett auf der Banklehne, Uferecke, Zaunecken in 15 Läufen, Finkenschild als kleine Plakette, Bootsschuppen statt Hütte mit Wasser vor der Tür, Türschwelle über feine Masken mit Dauertest tuerschwelle, Schaukelstuhl neu gezeichnet; N2994). Werkzeug grosskacheln (Karten in Handyausschnitten, docs/spiel/GROSSKACHELN.md), Probelauf Maple Falls; Vorschau zeichnet Auflagen in App-Tiefe. Bots der App mit Pixelporträt, 52 von 84 (App-Chat, N2995). Nächster Schritt: Durchsicht aller übrigen Orte in 11 Paketen (6 App-Chat, 5 eigene Sitzungen), Zweige durchsicht-<paket>, Auftrag gleich für alle.
- 0.3.151 (7.12.2026, spät): Kartenvorstellung (Wunsch des Autors): jede neue Kartensorte einmal
  groß mit „Erklären“ (Kartenlehre), regeln/kartenvorstellung.ts, oberwelt/useKartenvorstellung.tsx.
- 0.3.150 (7.12.2026, spät): Spieltest P7 zusammengeführt: gehweg.py und gehweg.karten.test.ts
  (209 #gehe-Momente, 85 Befunde auf 0), ruhigere Wege, Warten vor Figuren, Begleiter voraus.
  Offen: Lily auf dem Schaukelstuhl (Nische nicht betretbar), Juno und Held 9 px an der Busstelle.
- 0.3.149 (7.12.2026, spät): Musik nach Wunsch des Autors: Cedar Creek (9 Karten) und Ironwood
  (8 Karten) dorisch und schneller, Kampfthema in jeder Partie (ton/kampfmusik.ts).
- 0.3.148 (7.12.2026, abends): Spieltest ohne den Autor, erste Funde: Mama (Ironwood), Pruitt
  (Ghost Town), Coach (Crossroads) in fehlenden Kartenfassungen ergänzt, Mama zur Feier, Odiles
  Zettel, Laterne und Reisebrett im Laden gestrichen; neue Prüfung fassungsfiguren.py (N3021).
- 0.3.147 (7.12.2026, abends): Zweig `profil-einklappen` des App-Chats: jede Profilkarte mit
  kleinem Pfeil zum Zuklappen, das Gerät merkt sich die Wahl (N3020).
- 0.3.146 (7.12.2026, abends): Notiz des Autors: Karten mit Anzeige über mehrere Züge (Abzählen,
  Fingerzeig, Gefahrenradar, Röntgenblick, Warnsignale) schaltet ein Tipp an und aus; Maes Zeile
  nach dem Clubkampf in Cedar Creek nur, wenn das Team da ist (N3019).
- 0.3.145 (7.12.2026, nachmittags): Notiz des Autors zu den neuen Bildern: Leiterwagen und
  Viehgatter von Hand neu, Mietstall in unserer Perspektive, Kesselhaus statt freistehender
  Schornsteine in Ironwood, Bildqualität der Bilder vom 7.12. (Test bildqualitaet wieder grün).
- 0.3.144 (7.12.2026, mittags): Karten mit Wirkdauer und Einsätzen (Wunsch des Autors, Nebenchat
  `karten-wirkung`), Endspielfibel, Bauernkompass mit Schwachen Feldern, Gefahrenradar nur noch
  ungedeckte eigene Figuren; dazu Wiki beider Teile auf Stand 0.3.143 und eigenes Profilbild
  (App-Chat, N3017).
- 0.3.143 (7.12.2026): Kartenbefunde des Autors vom 7.12. (19 Punkte) und PixelLab Mappe 20. Karte: Weg
  bis zur Straße, Parkstreifen statt Bordsteinresten (Crossroads), Bahndamm um die Kurve, Gleis
  über die Felsbogenbrücke in einer Spurweite, Ironwood-Gleis von Rand zu Rand mit Brücke und
  Bahnübergang (Entscheidung des Autors), Schornsteine auf Sockel, Fährdeck nach echtem Deckplan.
  Neue Gemini-Bilder: Gatter, Turnhalle frontal, Rampen Steinbruch und Bergstraße, Bühne,
  Felsbogen, Leiterwagen, Werkhalle, kahle Bäume (158 Stellen), zwölf Ghost-Town-Häuser.
  PixelLab: Westen-Kinder beim Lebendschach, Fernrohr-Kind, neuer Reiher (watend bis zur Mitte
  der Unterschenkel).
- 0.3.142 (6.12.2026, nachts): Durchsicht aller Spielmenüs, 13 Befunde behoben (Neues Spiel+, Lizenztext im Spielfenster, Startkarte und Wahlknöpfe im Spielstil, Querformat, Abspann), Rückfrage beim Löschen des Spielpakets.
- 0.3.141 (6.12.2026, nachts): Wackeln beim Laufen behoben (Befund des Autors mit Video, iPhone 17 Pro): Bei ungerader Bildhöhe (753 px) lag der Hintergrund auf einem halben Pixel, beim Vorauseilen der Kamera sprangen Teile um einen Pixel. Der Folgeversatz liegt jetzt ab dem Ursprung der Kamera auf ganzen Bildpixeln (kamera.ts versatzImBildraster). Vom Autor am iPhone bestätigt (7.12.2026).
- 0.3.140 (6.12.2026, spätabends): Ambroses Stimme auf Wunsch des Autors ganz zurückgebaut (Kinder sollen sich seine Stimme selbst vorstellen); 0.3.139 hatte die Stimmenwahl im Menü noch in den Rahmen gebracht.
- 0.3.138 (6.12.2026, abends): Zweig des App-Chats übernommen (Bot-Album, Monatsturnier, Kapiteltest je Kapitel, Erinnerung an die Datensicherung, 17 Befunde der Selbstprüfung). Spiel-Testpunkte von drei Helfern selbst geprüft: 60 gestrichen, 30 gekürzt auf Gerät oder Geschmack; behoben: Figurenwahl bei Neues Spiel+ lesbar (N3000), gedämpfte Karten im Fächer deckend (N2993), Wanderer kommentiert zurückgebrachte Seiten (Q22-1), U-Bahnhof Capital Arena sichtbar (N2849). Aufgabenliste von 174 auf 67 Punkte. Offen: Saison fehlt in der Gesamtsimulation, Rosa nach Niederlage, Held im Christbaumfuß Silicon Bay, Porträts Victoria/Ada/Greta für die PixelLab-Mappe. Nächster Schritt: PixelLab-Mappe und die offenen Kleinigkeiten.
- 0.3.137 (6.12.2026, abends): Tagesrätsel von Mr. Abernathy im Tagebuch (Serie, 10 Münzen, jeder 7. Tag 20 dazu, ein Versuch je Tag, N2998) und Saisonturniere nach Gerätedatum: Schneeturnier an der Bergstation Summit City (1.12. bis Ende Februar), Strandturnier in Pinewood Camp (21.6. bis 31.8.), Preis einmal je Saison (N2999). Nächster Schritt: Spiel-Testpunkte selbst prüfen (Absprache mit dem App-Chat).
- 0.3.136 (6.12.2026, abends): Erweiterungen des Autors, erster Teil: Ambroses Stimme (Sprachausgabe des Geräts, N3003), Neues Spiel+ mit Wahl von Held, Rivale und Kartenregel (N3000), 39 Erfolge über alle Spielstände (N3001), Gegnergalerie mit Bilanz und Revanche ohne Folgen für die Geschichte (N3002). Nächster Schritt: Tagesrätsel und Saisonturniere (N2998, N2999) zusammenführen, dann die Spiel-Testpunkte selbst prüfen (Absprache mit dem App-Chat).
- 0.3.135 (6.12.2026): Bot-Porträts als Belohnung in der Porträtwahl (Zweig bots-als-belohnung aus dem Schach-App-Chat, N2997).
- 0.3.134 (6.12.2026): Große Kartendurchsicht in 11 Paketen zusammengeführt (p01 bis p11), alle Empfehlungen des Autors umgesetzt (N2996): Bilder von Hand (Gemini am Monatslimit), Karten und Texte, Zeichenwerkzeuge (Fransen, Winterdächer, Böschungsstufen, seitenkante.py, Tiergrößen); alle Kartenbilder neu gezeichnet; Bildmappe mit 234 Ausschnitten für den Autor (nur lokal, buch/arbeit/bildmappe_0612.html). Porträtsammlung (120 Bilder) und alle 84 Bot-Porträts in Dreiviertelansicht (N2995). Nächster Schritt: PixelLab-Mappe (Lebendschach-Kinder mit Westen, Kind mit Fernrohr, Reiher-Tierbogen).
- Offen: 9 Gemini-Bilder ohne brauchbare Neufassung (Fichte, Jungtanne, Sämling, zwei Tore,
  Taschenlampe, Schaukelstuhl, kurzes Geländer, Fahrrad klein).

Stand: 4.12.2026, morgens (Haupt-Chat): **0.3.100: Schach-App-Zweig Dezember, Zurückstellen der App-Partie, Partienliste, Auswertung nur nach normalen Regeln.**

- 0.3.87 bis 0.3.89: Knopfschrift, Spülenschrank, Tuch, Fahrrad (Gemini, doppelte Auflösung über
  `quelle_fein`/`fein`), Chalet-Veranda Summit City, Deckwahl quer mit Knöpfen rechts.
- 0.3.90: Zweig `pruefung-schachapp` des Schach-App-Chats (Sitzung session_016FuzDrkBYXaBu8bDMDppH2,
  Austausch direkt per send_message), Bericht docs/PRUEFUNG_SCHACHAPP_2026-12-04.md.
- 0.3.91: Offene App-Partie wird vor einer Begegnung zurückgestellt (speicher/zurueckstellen.ts),
  mit allen Punkten aus der Durchsicht des Schach-App-Chats (Schutz bei belegtem Platz, höchstens
  eine offene App-Partie, Speicherplatzwechsel, Hinweis auf der Karte „Partie läuft“, Tests).
- 0.3.92: Partienliste kürzt Abenteuerpartien zuerst; Auswertung der App nur für besprechbare Partien.
- 0.3.93: Märchenpartien enden remis durch Wiederholung und 50 Züge.
- 0.3.94: Variantenengine startet nach Absturz oder Frist neu.
- 0.3.95: Rückfrage beim Einspielen warnt, wenn der Sicherung das Abenteuer fehlt.
- 0.3.96: Nebelschach setzt den vermuteten König nie auf ein angegriffenes Feld.
- 0.3.97: Variantenbots unter 600 Elo mit negativen Skill-Stufen (Staffel noch messen).
- 0.3.98: ffish nicht mehr im Kern-Precache, sondern mit dem Abenteuer-Paket.
- 0.3.99: Rückfrage „Partie ersetzen?“ nennt die wartende Partie (Hinweis des Schach-App-Chats).
- 0.3.100: Zweig `schachapp-dezember` des Schach-App-Chats zusammengeführt (Nochmal versuchen, Phasenkarten, Abbildung mit Ziel, neue Fallen, Maia-Messung ohne Änderung; Testpunkte N2910 bis N2940).
- **Nächster Schritt:** Riesenbäume-Halte (Spieler-Durchlauf). Maia-Eichung vor Halbzug 10: gemessen, passt
  (docs/MESSUNG_MAIA_FRUEH.md). Vorschlag des Schach-App-Chats zur Kopplung: Prüfung,
  dass der Startpfad der Buch-Fassung keinen Code aus abenteuer/ statisch lädt (die Fassung wird zur
  Laufzeit gewählt, Bündel gleich; also Abhängigkeitsgraph der Startbausteine im Bau prüfen).

Stand: 3.12.2026, abends (Haupt-Chat): **Autorenliste aufgeräumt, GitHub-Prüfungen grün.**

- Autorenliste aufgeräumt: 426 → 404 offene Punkte, 22 zusammengelegt, 120 vorgeprüft nach unten,
  15 wichtigste nach oben (ENTSCHEIDUNGEN „Aufräumen der Autorenliste“).
- Held verlässt in der ersten Nacht wieder das Bett (wegZu), Pipeline-Tests ohne Pillow in Actions.
- Android-Fassung vorbereitet (docs/ANDROID.md, android/, Workflow „Android bauen“, N2895);
  offen: erster Bau in Actions, Schritte des Autors, Fingerabdrücke, Satz im Datenschutz.
- Laufen: Spieler-Durchlauf 0.3.84, Nischen/Tierwege, Heldtiefe,
  Schwenkstellen, Vor-main-Checkliste.

Stand: 3.12.2026, abends (Haupt-Chat): **0.3.83: Figuren auf Stegen zwischen den Geländern.**

- Statisten, Kartenfiguren, Begleiter und Wartende stehen und gehen auf Stegen am Standpunkt
  (standlage.ts, gefolgebahn.ts, stegfiguren.test.ts); Juno nimmt die andere Bahn.
- 0.3.84: Laufhilfe zieht den Helden zum Standpunkt statt zur Kachelmitte (Eisenbrücke untere
  Bahn beim Gehen sichtbar, laufhilfe.ts); begleitende Kamera im Spiel geprüft (Kantine,
  Clubraum: weich hin, begleitet, weich zurück); Ink-Leser trennt else-Zweige (inkfluss.py).

Stand: 3.12.2026, nachmittags (Haupt-Chat): **0.3.82: Stege, begleitende Kamera, Gehdauer.**

- Held auf der unteren Stegbahn sichtbar (Geländer sperren bis knapp unter die Oberkante, Prüfung
  „deckt“); offener Punkt „Teilbereiche an flachen Bildern“ damit erledigt.
- Begleitende Kamera bei wartenden Wegen (Vorschlag des Autors), Werkzeug gehdauer.py, N2894.
- Offen: Figuren auf Stegen in der Kachelmitte statt am Standpunkt (standlage.ts).

Stand: 3.12.2026, nachmittags (Helfer, nicht committet): **Gehdauer im Gespräch, begleitende Kamera.**

- Vorschlag des Autors: Wartet „Weiter“ auf eine gehende Figur, begleitet die Kamera sie und kehrt
  danach zum Helden zurück (begleitkamera.ts); `#schwenk` der Zeile hat Vorrang, auch mit `#gehe`.
- Werkzeug `gehdauer.py` (Befund ab 12 s, Hinweis ab 8 s): alle Stellen über 8 s behoben (Victor
  Silicon Bay, Mama und Held Kantine Ironwood, Bus und Team Cedar Creek, Pruitt, Marian Shaw).
- Laterne 24,16 in Cedar Creek an den Bordstein, Gehweg frei.

Stand: 3.12.2026, mittags (Haupt-Chat): **0.3.81: Engstellen, Pfahlhaus, Waschhalle, Plattenregal.**

- Engstellen des Durchlaufs (Canyonpfad, Kantine, Cedar Creek, Pavillon) behoben; drei
  Bildwünsche mit Gemini gebaut (N2893).
- Nachläufe auf 0.3.80 ohne Fehler: Sternennacht im Spiel bestätigt, alle 84 Bots erreichbar,
  herausforderbar und verlassbar, schwacher Spieler Akt 2 und Querformat Akt 3 je 45 min ohne Fund.
  Prüfwerkzeug: `hauptaktion` übergeht Ausruhen (laufen.ts), Botprobe prüft das Verlassen der Partie.
  Hinweis: Silicon Bay `dash_victor`, „Weiter“ 9 s gesperrt (Victor läuft 30 Felder), bleibt.

Stand: 3.12.2026, morgens (Haupt-Chat): **0.3.80: Befunde des Spieler-Durchlaufs.**

- Durchlauf von Akt 1 bis zum Abspann; Pavillon Riverton und Sternennacht-Hänger behoben (N2892).
- Zwei Container-Neustarts brachen Läufe ab; offen: Querformat Akt 3, schwacher Spieler Akt 2,
  Bot-Probe (`werkzeug/botprobe.sh` im Ergebnisordner des Helfers), Revisionsseite.

Stand: 2.12.2026, abends (Haupt-Chat): **0.3.79: alle 84 Bots, Stege, Restbefunde 2.**

- Bot-Wellen 2 bis 9: 60 Bots, 37 neue Innenräume (N2891, Dokument 33).
- Geländer der Stege über Standkacheln (N2890), Restbefunde der Karten Runde 2 (N2889).
- Alle Karten neu gebaut, alle Hintergründe neu gezeichnet, Editor neu gebaut.
- Offen: Spieler-Durchlauf aller Akte (Helfer läuft), Revisionsseite mit Vorher-Nachher,
  Teilbereiche an flachen Bildern (Held auf der unteren Stegbahn fast verdeckt).

**Nächster Schritt:** Bericht des Spieler-Durchlaufs einarbeiten, Revisionsseite bauen.

Stand: 2.12.2026, morgens (Haupt-Chat): **0.3.71 bis 0.3.72.**

- 0.3.71: Die erste Nacht beginnt auch im Bett (regeln/bettszene.ts, N2878).
- Prüfung auf GitHub wieder grün (Königsrennen-Test vor Earl, Zeilenlängen).
- 0.3.72: Zeichenreihenfolge (Statisten wie der Held, Basketballkörbe als Aufsätze, N2879) und
  Natur (Nadelbäume, Graskreis, Nadelstreu, Felskanten, N2880).
- Offen: Teilbereiche an flachen Bildern wirken nicht (Geländer von Brücken, Stegen, Bühnen);
  Ergänzung Mappe 19b vom Autor; Gemini-Porträts der Bots; Bot-Welle 2.

Stand: 1.12.2026, abends (Haupt-Chat): **Bots der Schach-App in der Welt (0.3.70), Mappe 19 eingebaut.**

- Abendlicht (0.3.68), Lampenschein endet an Innenwänden (0.3.69), Karteneditor auf 0.3.68.
- Erste Bot-Welle: 24 Bots der Gruppen 1 bis 3 draußen (docs/spiel/33_Botbegegnungen.md,
  N2875, N2876); Ratschläge und Erzählungen der Bots ohne Brett mit Grund in
  brettbeispiel_ohne.py.
- PixelLab Mappe 19: 89 von 90 Figuren eingebaut (N2877), Statistenrollen bademeister, holz,
  rad. Ergänzungsmappe 19b beim Autor (Yusuf, Luis, drei Gehrichtungen).

**Nächster Schritt:** Ergänzung 19b einbauen (werkzeuge/pixellab_lieferung_0112.py um die neue
ZIP erweitern, pixellabimport --nur bot-yusuf bot-luis bot-frau-wagner bot-herr-kuehn bot-bodo,
pixellabhoehen), dann Gemini-Porträts der 84 Bots und 6 Statisten; danach Bot-Welle 2.

Stand: 30.11.2026, nachts (Haupt-Chat): **Drei Befunde des Autors vom 29.11. umgesetzt.**

- Szenenbild (`#szenenbild:kennung` … `#szenenbild:aus`): Fahrten und Nachtszenen überdecken die
  stehende Karte; sieben Gemini-Bilder im Paket (Bus, Wüstenzug, Hotel nachts/abends, Autofahrt
  Ironwood, Highway, Hotel Arena). Grenzfälle (einzeilige Fahrten, Epilog) als Frage N2859.
- Kollision verkleinerter Möbel nach der Kontur (Parkbänke): 171 → 3 Stellen, Dauertest
  test_abenteuer_skalierte_kontur.py (N2860).
- Karteneditor 2.0: Heldenprobe (J), Tiefe sichtbar und änderbar (T), Teilbereiche, „nur hier“ in
  der Szene (App: oberwelt/objekttiefe.ts) oder im Katalog (`tiefe_von_hand`); gleiche Regeln wie
  die App (Bündel apptiefe.js, Kartenvergleich über alle Szenen); Editortest ganz grün (N2861).
  Wer die Tiefenregel der App ändert: `cd app && node skripte/editortiefe.mjs`.
- Pruitt am Grab eilt (Wartezeit halbiert). Durchläufe Akt 3 (hoch) und Akt 4 (quer) ohne
  weitere Funde.

- 30.11. tagsüber: Szenenbilder für alle erzählten Fahrten (kurze und stumme, 16 neue Bilder),
  Tageslicht gleitend und Sonnenstand oben links (N2862), Cedar Creek: Gedankenantwort,
  sichtbarer Gang in den Lesesaal, Steg löst im Vorbeigehen aus (Auslöser `vorbei`, N2863),
  verwaiste Karte weg-maple-cedar-3 entfernt, Durchlauf spielt Räuberschach, Simulation setzt
  Ortsvariablen wie die App (pfeilziel, lesefassung wieder grün).

**Nächster Schritt:** Antworten des Autors zu N2859 bis N2863 einarbeiten.

Stand: 29.11.2026, spät (Haupt-Chat): **Prüfwerkzeug geschärft, zwei Fehler in Varianten behoben.**

- Affentest findet aus dem Hauptmenü zurück; Figurenblick (`__abenteuerFiguren`): Durchlauf sucht
  versetzte Figuren dort, wo sie stehen.
- Durchlauf spielt Drache und Tandem (ffish); dabei behoben: Tandem stürzte nach der ersten
  Umwandlung ab („Q~“ im Brett), Kipppunkt der Drachenpartie ging an den normalen Stockfish
  (jetzt Variantenengine, Schutz `stockfishKannLesen`).
- Tiere am Boden: alle Wege frei, Dauertest Obergrenze 0.
- Durchläufe: schwach (Akt 1 bis 2) und quer (Akt 2 bis 3) ohne Hänger; Platte war voll
  (Abstürze), aufgeräumt.

- Zeichentiefe „Grund 2“ ist erledigt (Halbkachel der Bauteile, 0.3.57): Muster „gleicher Fuß“
  275 → 27, Rest sind 5 Einzelfälle (Bänke absichtlich, Bahndamm-Gleise, Treppenwangen
  rv8MietshausB); Diner-Obergrenzen auf 0. Blockhütten ld14: Angabe 80 × 80, Rahmen, Teilbereich
  und Sortierlinie decken die 13 px darunter; bleibt so.

- Eiliger Spieler (doppelt tippen, erste Antwort, Abbrüche): Akt 1 bis in Akt 2 in 40 Minuten,
  0 Funde.

**Nächster Schritt:** Frage an den Autor: Wartezeit bei Pruitt und Mama (je 8 s, sprechen danach).

Stand: 29.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Befunde des Autors behoben, Spieler-Durchlauf bis zum Abspann.**

- Tagebuch als Buch (Lesezeichen, Maserung, Ringbindung Stufe 9), Heldenporträts im Hauptmenü.
- Befunde mit Bildern: Gartentore (aus dem Zaun gebaut), Weidetiere im Gatter (scharwahl.ts,
  tierweg sperrt, Dauertest weidetiere), Enten nicht über Boote (schwimmweg), Vorführungsknöpfe,
  „Ansehen“ an Dingen (`aktion` im Schema), Lodz, Calloways Veranda am Haus, Ambrose-Satz (N2858).
- Dauertest „nichts von fremden Websites“ (selbstgehostet.test.ts).
- Spieler-Durchlauf Akt 1 bis Abspann in Etappen: Kellertreppe Bibliothek, Slick (Uhr hält Ziele
  des nächsten Schritts), Wartezeiten mit `>nebenbei` (Kantine, Ghost Town, Gang vor dem Finale).
  Durchlauf-Werkzeug: Tagesablauf-Abwesende, Varianten mit Taschen und stehende Partien aufgeben.

**Nächster Schritt:** Lücke im Durchlauf: Figuren, die ein Dialog mit `#gehe` versetzt (Abe, Victor,
Odile), sucht er am Szenenplatz; Pruitt-Auftritt in Ghost Town (8 s, gewollt?). Nichts nach `main`.

Stand: 29.11.2026, vormittags (Haupt-Chat, Schach-Abenteuer): **Tagebuch als Buch mit Lesezeichen, Hänger aus dem Spieler-Durchlauf behoben (0.3.58).**

- Tagebuch: Ledereinband, Papierseite mit Maserung, acht Lesezeichen mit Symbol
  (Tagebuch.tsx, Tagebuchreiter.tsx, TagebuchSeiten.tsx, tagebuchseiten.ts, tagebuch.css);
  Fotoprobe tests/durchlauf/tagebuchfoto.spec.ts (N2856).
- Bibliothek Cedar Creek: schmales Regal an der Kellertreppe, man kam vom Archiv nicht weg (N2855);
  kartenregeln beachtet „spiegeln“.
- Uhr hält auch die Ziele des nächsten Schritts laufender Hauptquests fest (Slick im Pavillon).
- Browsertests Haustür, Varianten, Nebel-Engine, Aufgabenseite angepasst; Porträt „kellner“.

**Nächster Schritt:** Spieler-Durchlauf ab Akt 2 weiter (Stand aktstand.cjs --akt 2), Funde
auswerten; offen: Wirt-Weg in der Kantine Ironwood (Weiter 8 s gesperrt), ld14-Blockhütten 80 × 93,
„Grund 2“ der Zeichentiefe. Nichts nach `main`.

Stand: 29.11.2026 (Haupt-Chat, Schach-Abenteuer): **Ortstreue, Porträts für alle, Kollision aus Bauteilen in allen Akten, Tessa und Juno (0.3.57).**

- Ortstreue (regeln/ortstreue.ts, Werkzeug ortstreue.py, Dauertest 0 offen): 54 Fassungen
  `…_unterwegs` in 36 Dialogen, Victor an der Haltestelle Cedar Creek, Juno an der Haltestelle
  Maple Falls; lageangabe kennt benannte Orte (N2851, N2852).
- Porträts: 67 Sprecher und 26 Statistentypen (privat spiel/portraets/blatt und gross/statist.*),
  Sprechblase sucht das Porträt über den Statistentyp (belebung.statistenportraet; N2850).
- Kollision aus den Bauteilen für alle Akte (Akt 2+4: 183 Einträge, 8 Bauteillisten berichtigt);
  Sortierlinie eine halbe Kachel über dem Fuß wie der Kartenbau (bauteiltiefe.HALBE_KACHEL),
  Obergrenzen heldtiefe neu (N2854).
- Auftritte: Tessa läuft vorbei (`auftritt.vorbei`, `#gehe:…>nebenbei`), Juno nicht mehr doppelt
  beim Kartenwechsel (N2853).

**Nächster Schritt:** Offene Kleinigkeiten: Ersatzpfad statist.kind-a gegen kindA, Statistentypen
ohne Porträt (kellner, postreiter, schaffner, wanderer), ld14Blockhütten 80 × 93 im Katalog,
„Grund 2“ der Zeichentiefe neben kleinen Nachbarbildern zentral lösen, Haustür-e2e (Mrs. Calloway
hält den Rückweg auf), Atomschach/Königsrennen-e2e; danach Spieler-Durchlauf. Nichts nach `main`.

Stand: 28.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Chessfare, Kontur-Kollision, Clubraum-Fehler, Sichtprüfung auf beta (d86497f2).**

- Name Chessfare mit Schriftzug, Startbild aus Ahorn und Nussbaum, Titelmusik, Musik von Anfang an;
  App-Icon: Vorlage a mit Holzfeldern (privat ki-roh/appicon_28-11/final/, Wahl des Autors).
- Brettstile: Ahorn & Nussbaum als Vorgabe, sieben neue Stile für Nebenorte, Kaminholz bei Ward.
- Selbst speichern und laden (Sicherungen), Rivale per Zufall, Name nur beim Start.
- Kontur-Kollision (Regel 10.95) für alle Orte: Sitzflächen, Tische, Laternensockel, Bäume,
  Gebäude mit Vortreppen und Veranden, Teilbereiche, Z-Prüfung 0 Befunde; Bauteillisten aller 598
  zusammengesetzten Bilder von Claude bestimmt (Regel 7a: Gemini nur für Bilderzeugung).
- Clubraum: Welt lädt erst nach dem Partieergebnis (Hale, Rivale, Pratt kommen herein),
  Aufstellungsstunde bleibt auf derselben Karte, Sichtsperre (Figuren im Bild verschwinden nicht).
- Partieansicht: Sätze im Kopf neben dem Porträt. Sichtprüfung im Gespräch (sichtbarkeit.py).

**Nächster Schritt:** Lieferungen zusammenführen: Bauteilregeln vervollständigen (neue Typen,
Grundsatz „was begehbar aussieht, ist begehbar“, Prüfung „unsichtbare Wand“), dann Kollision aus
den Bauteilen für alle Gebäude einsetzen (Kartenbau, Dauertests, Fotos); Q27-3/Q27-5 und
Garage-Fehler; ferne Figuren (15 Kartenbefunde der Sichtprüfung); Autorenliste aufräumen.
Nichts nach `main`.

Stand: 27.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Hauptmenü, Reiter, Phaser-Umbau auf beta (aae82299, Gate n87); Qualitätsrunde des Nachmittags in Gate n89.**

- Auf beta: ein Phaser-Spiel für die ganze Oberwelt (Kartenwechsel 1 bis 3 ms statt 200 bis 350 ms),
  Reiter „Abenteuer“ in der Leiste, Hauptmenü mit beliebig vielen Spielständen, Startbild der Reise.
- Startbild nach drei Wünschen des Autors: gut 9 s, Schachfiguren auf dem Weg, stehendes Ende mit
  blinkendem „Weiter“ (startbild.css, startbild-weg.css).
- Lektorat des ganzen Spieltexts (35 Ink-Dateien), Fragen Q27-2 bis Q27-4.
- Grafik aller vier Akte nach dem Kartenblick (erster Eindruck; Gemini C1–C5, D1–D9, E1–E18,
  F1–F16; Katalogeinträge …27), Testpunkte N2770 bis N2821.
- Spieler-Durchläufe aller Akte: vier Fehler um Spielstände und „Weiter“ behoben (N2750 bis N2753).
- Balance: Mira nach „Atme“ (Fehler), Ausweg bei Odile, Nachspielregel der Vorrunde (N2780 bis
  N2782), Wirtschaft je Akt (gesamtsimulation-aktkasse.cjs), Frage Q27-5 (Münzen in Akt 1 und 2).
- Name des Spiels: Recherche, Empfehlung „Gambit Road“, Frage Q27-1 (nicht umgesetzt).

**Nächster Schritt:** Gate n89 grün → beta; Lieferung Zurück-Taste Ladeliste und Garagentür Desert
Springs zusammenführen (N2754); Antworten des Autors zu Q27 und den Testpunkten. Nichts nach `main`.

Stand: 26.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Auftritte, Gemini-Schnittstelle, Lieferung 26.11. auf beta (0cd5f676, Gate n84 grün).**

- Figuren kommen sichtbar herein und gehen sichtbar hinaus (regeln/auftritt.ts, orte.json
  `auftritt.wartet`, Werkzeug auftritt.py, 11 Befunde behoben; N2738). Clubraum: Victor-Szene direkt
  nach dem Sieg, Ausgang nach der Partie frei (Hotfix beb4b09a).
- Gemini über die Schnittstelle (pipeline/abenteuer/geminibilder.py, Nano Banana 2.1, 1K; Schlüssel
  als Network Secret der Umgebung, Kopf x-goog-api-key): alle 36 Aufträge der Mappe 18 erzeugt,
  8 Porträtblätter, Großbild Nova, 3 Fundbilder und Kartenteile eingebaut (N2739). B22/K17
  zurückgezogen (winter_mild).
- PixelLab P9 (Theo flacher Laptop, Tamsin am Boden mit Schachuhr) eingebaut, privat 3f1c9cba.
  Keine offenen Bildaufträge beim Autor.

**Nächster Schritt:** zweite Gemini-Fassungen K14, K20, K21, K23 (privat ki-roh/gemini-api_26-11b)
einbauen, K15 Stadthäuser neu; Bildschirmtisch, Fährhaus, Kellertreppe, Wüstensteine einsetzen;
Simulation rot unter ABENTEUER_SIMULATION (test_wirtschaft_ziele Startwert 1, ambrose_danach eilig);
Karteneditor neu bauen; Antworten des Autors zu N2666 bis N2739. Nichts nach `main`.

Stand: 25.11.2026, spät abends (Haupt-Chat, Schach-Abenteuer): **Varianten, Ansprechen, Tiere, Porträts auf beta (5a2ec6ea, Gate n75 grün).**

- Alle Schachvarianten spielbar: Fairy-Stockfish einkernig (WASM, selbst gebaut), Hülle und
  Varianten-Tisch (mittel-3), Falke+Bison und Drache mit Kartenbildern (mittel-2), Nebel, Ente,
  Tandem (mittel-4); Testpunkt N2715. Besprechung nur für klassische Partien.
- Partiebesprechung: Auswertung im Hintergrund und Nachlauf, „Zeig es mir“, genauere Sätze,
  Rückbezüge (mittel-1, N2709 bis N2712).
- Hauptfiguren sprechen den Helden an (mittel-1, N2713, Werkzeuge ansprechziel, ansprechzeile).
- Zeichentiefe neben festen Möbeln und Tiere mit Kollision und „Verscheuchen“ (mittel-3, N2714).
- PixelLab: alle Sitzbilder, Dime, Gideon, London 1851, neutrale Statisten, Heldin Rennen Ost,
  Schiffskoch mit eigener Leinwand 32 × 48 (nur er, Faktor 1).
- Gemini: 13 Porträtblätter (Victoria, Dime, Hector neu, Marian Shaw, Ruben, Henrik, Imogen, Noor,
  Mama Bear, Tess, Zoe, Imani, Benji), Fund Bauer e, Kartenbilder M1 bis M4 und K1 bis K8.
- Kellner in London spricht als kellnerLondon (eigene Figur, Porträt beauftragt, B3c).
- Mappe 18 für den Autor (scratchpad fuer_autor/18_Bildauftraege_offen_26-11.html, Vorlagen als
  ZIP): 30 Gemini, 5 PixelLab offen (P5 Kaffeehaus, P6 Testteam).

**Nächster Schritt:** Lieferung von mittel-2 (Belohnung Dokument 10, Varianten-Tabelle Kira und
Sol) abnehmen; Testteam-Figuren P6 und Porträts B3b, B3c einbauen, sobald der Autor liefert;
Antworten zu N2706 bis N2715. Nichts nach `main`.

Stand: 25.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Kartenwahl, Geschlecht, Partiebesprechung, Schilder auf beta (b3c258ac).**

- Kartenwahl: nur die Erklärung der zuletzt angetippten Karte, Fächer bleibt sichtbar (N2706).
- Held/Heldin und Rivale/Rivalin nur noch auf dem Startbildschirm, im Menü nur Anzeige (N2707).
- Partiebesprechung mit Ambrose im Tagebuch („Besprechen“), drei Stufen nach der Geschichte,
  Ankündigung nach der ersten Clubpartie (docs/spiel/auftraege/partiebesprechung_25-11.md, N2708).
  Offen: Analyse im Hintergrund, bessere Fortsetzung auf dem Brett vorspielen, englische Texte,
  Lesefassung und Simulation kennen die Besprechung nicht.
- Schilder nach RO53.6 (Namen englisch, Hinweise deutsch), Dauerprüfung schildsprache; privat
  52 Bilder neu, alle Hintergründe neu gezeichnet. Fehlen noch: Dialogbilder ortsschild_211,
  schild_camp, schild_werkstor, schild_darlene.
- Blickprobe: alle 126 Blickpunkte lösen aus (hoch und quer), Begleiterfelder und Haltepause
  korrigiert; Lucia und Ngata sitzen auf der zweiten Bank der Felsnase. Gate n70 grün.

**Nächster Schritt:** Antworten des Autors zu Mappe 17 und Tests N2666 bis N2708 einarbeiten,
Bilder aus Mappe 15/16b einbauen, offene Punkte der Besprechung. Nichts nach `main`.

Stand: 24.11.2026, abends (Haupt-Chat, Schach-Abenteuer): **Welle 3, Ambrose und mittel-4 auf beta (743f6545).**

- Welle 3 (mittel-2): Jahreszeit je Außenkarte (Süden winter_mild ohne Schnee, auch Port Delacroix;
  Schnee nur Norden und Berge), Wasserton je Karte; Dauerprüfung jahreszeit.
- Ambrose als Begleiter: erscheint halb durchsichtig neben dem Helden, 126 Blickpunkte
  (ambrose_blickpunkte.json, ambrose-blick.ink, Dauerprüfung blickpunkte), Flüstern in Dialogen
  (#fluestern) und Antwort in Gedanken (#gedanke).
- mittel-4: Rückbau RO51 (Figuren sitzen abends wieder), Werkzeug figurenzustaende mit
  Sitzauftrag, Ansprechprobe; Boateng an der Bank [17,5], Ersatzfelder neu erzeugt.
- Gate n69 grün bis auf die veralteten Ersatzfelder (behoben). Alle Querschnitt-Obergrenzen 0.
- Mappe 17 für den Autor (scratchpad fuer_autor/17_Mappe_fuer_morgen_25-11.html).

**Nächster Schritt:** Antworten des Autors zu Mappe 17 einarbeiten (RO50, RO52 bis RO55, Tests
N2666 bis N2705), Bilder aus Mappe 15/16b einbauen. mittel-1 geht die 126 Blickpunkte im Spiel ab
(Bericht und Patch offen). Offen: Schilder EN/DE nach RO53.6, Lucia und Ngata sitzen (zweite Bank
auf der Felsnase), etwa 900 mittlere Kartenblick-Funde (neuer Blick nach dem Spielen des Autors).
Nichts nach `main`.

Stand: 24.11.2026, 17 Uhr (Haupt-Chat, Schach-Abenteuer): **Kartenblick Welle 1 und 2 auf beta.**

- Kartenblick: alle 128 Karten aus menschlicher Sicht begutachtet (7 Gutachter, ~1050 Funde,
  Gesamtauswertung lokal buch/arbeit/kartenblick/gesamt.md, Seite 16 an den Autor).
- Welle 1 (Zeichner): Boden ohne Raster (Bretterverband, Streuung, Variation an), Ufer nach
  Nachbarboden und weiche Ränder, Klippen als Gelände (Seitenwand, Fuß, Böschung, Stützmauer),
  Statisten nach Rolle (statistenrollen.json). Dauerprüfungen bodenflaeche, uferart, treppenrand,
  klippenband, statistenrolle, tunplatz; dazu AP8a (mittel-2) kronenhoehe, waldrand, wiederholung,
  untergrund, zusammenhang_enden, proportionen. Alle auf 0, tunplatz 10.
- Welle 2 (Szenen): Westen, Städte, Sonderorte, Wegkarten; Hintergründe im privaten Paket neu.
- Dazu: Rennen am Bildschirmrand (Schwelle rückt nach innen), Ward an der Parkbank ansprechbar
  und mit passendem Text (hierKarte für Dialoge), Sprechblase lässt „Weiter“ frei.
- Rückfragen RO53 (acht Entscheidungen, umgesetzt) und RO54 (Mappe 16b, 32 Bildaufträge).

**Nächster Schritt:** Gate n66 (mittel-2 Wegkarten-Rest, Kürbishof, Durchlauf-Fix mittel-1), beta.
mittel-1 Querformat-Lauf Akt 4 schwach bis 19 Uhr. Offen: tunplatz 10, Welle 3 (Jahreszeit,
Wasserton, Schilder nach RO53), Einbau der Bilder aus Mappe 15/16b. mittel-4 wartet auf die
Freigabe des Autors. Nichts nach `main`.

Stand: 24.11.2026, Mittag (Haupt-Chat, Schach-Abenteuer): **Nachtrunde fertig, beta f2985f1c.**

- Laufbahnen: Statisten auf schmalen Pfaden an den Rand (laufbahn.py, Dauertest über alle Szenen),
  Landvermesser am Kanalweg versetzt; Diner-Tür über ein höheres Fassadenbild (privat 7c810644).
- Fortgeschickte Figuren kommen nicht mehr über die Uhr zurück (fortgeschickte()); Juno folgt der
  Geschichte (folgt_geschichte); Joggerin wieder Tessa.
- Kartenwahl quer: Doppeltipp trifft „Zurück“ nicht mehr (useKurzsperre); Mamas Partie in der Kantine
  und Odettes Flohmarkt mit Rückmeldung statt Neustart (Ankunftsruhe nur bei Übergängen).
- Eilige und schwache Durchläufe Akt 1 bis 4 ohne weiteren Befund.
- RO51 (Stehen statt Sitzen) vom Autor abgelehnt: Die Figuren sollen wieder sitzen; Sitzbilder
  (etwa 54) in Bildauftragsmappe 15 (scratchpad, an den Autor geschickt), Rückfrage RO52.

**Nächster Schritt:** mittel-4 hat drei fertige Commits (a4fb9b6e Rückbau RO51, 69718037
`figurenzustaende --sitzauftrag`, ff5de63f Ansprechprüfung aller Karten), darf aber erst pushen,
wenn der Autor es in dessen Chat erlaubt. Danach mischen, Gate, beta. Warten auf Bilder aus Mappe 15
und Tests N2666 bis N2704. Nichts nach `main`.

Stand: 24.11.2026, 2 Uhr (Haupt-Chat, Schach-Abenteuer): **Nachtrunde Teil 1 auf beta (76e9b9de).**

- Kartenänderungen des Autors vom 20.11. übernommen (Dreiwege, 20 von 24 Szenen ganz, Rest
  begehbar gehalten); Fußmatten direkt hinter der Tür (fussmatte.py, 118 Matten).
- Stehen statt Sitzen für 54 Routine-Sitzende ohne Sitzbild (RO51, stehplatz.py); offen nur noch die
  Liegebilder von Lucia und Oma Ruth (N2697).
- Tiere: Mindesthöhe 8 px, kein Rutschen, Vögel über allem; Spieluhr übersteht das Neuladen.
- Heldin/Victoria mit sauberem Ersatz, eiliger Durchlauf Akt 1 ohne Befund (Treppe Whitlock,
  „Aufgeben“ 600 ms gesperrt). Testpunkte bis N2703, Rückfragen RO50, RO51.

**Nächster Schritt:** mittel-1 Fotos der Stehplätze und Fußmatten, mittel-4 zu kleine Türen
(Kartenbau-Hinweise, Regel 10.92), mittel-2 eiliger Durchlauf Akt 2. Lieferungen mischen, Gate,
beta. Nichts nach `main`.

Stand: 23.11.2026, 21 Uhr (Haupt-Chat, Schach-Abenteuer): **PixelLab-Figuren und -Tiere, Verdeckung, Editor 1.9 auf beta.**

- PixelLab-Figuren (136 + 40 Statistenbögen) und -Tiere (61 Arten) des Autors eingebaut, Nachlieferung
  (Owen, Bauer, Drohne, Saugroboter, Waschbär); weitere Standbilder je Figur.
- Verdeckung beim Sitzen und Liegen (vordergrund.ts, je Blickrichtung), Prüfung verdeckung;
  Sitzbilder für alle Sitzenden geprüft (figurenzustaende, ohnesitzbild.json, 56 fehlende Zustände
  als Seite privat zustaende/fehlende.html).
- Karteneditor 1.9: Zustand je Figur und Tier, Knöpfe Figuren und Markierungen getrennt.
- Ladefehler zeigt die Fehlerkarte statt zu hängen (ladehilfen.ts).
- Testpunkte bis N2700.

**Nächster Schritt (Nacht 23./24.11., Autor schläft):** mittel-4 Kartenänderungen des Autors vom 20.11.
(Dreiwege, editor/rueck), mittel-1 Sichtprüfung Sitzen/Liegen mit Fotos und Bettdecke im Editor,
mittel-2 Tiere im Spiel mit Fotos. Lieferungen mischen, Gate, beta. Nichts nach `main`.

Stand: 22.11.2026, 20 Uhr (Haupt-Chat, Schach-Abenteuer): **Musik, Uhr, Abläufe, Heldin/Rivalin auf beta.**

- Musik nach Klangplan A0 vollständig: einprägsame Ortsthemen aller Akte in drei Spuren mit Tag-
  und Nachtfassung, Kampfthemen mit Steigerung, Szenenstücke; gleichmäßige Lautheit (lautheit.py,
  329 Messungen ohne Verstoß). Wiedergabe in Spuren (mittel-3). Hörseiten privat hoerprobe/akt1–4.
- Räumliche Geräusche (Quellen nach Abstand, Ankunftsbogen). Spieluhr mit Warten, Tönung nach Uhr,
  Tagesabläufe der Figuren (Geschichte geht vor).
- Heldin und Rivalin Victoria wählbar (Bilder folgen vom Autor), Prüfungen heldneutral, rivalneutral.
- Brettbeispiele in Erklärungen (15, Buchstellungen wo möglich), Prüfung brettbeispiel.
- Figurengröße innen ×4/3, Figurenstil nach Coach (Autor erstellt alle Figuren neu in PixelLab),
  Tiergrößen, Tierplan für PixelLab, Rennen, geführte Wege, Zuwendung, Editor 1.8.
- Testpunkte bis N2692, Rückfragen bis RO49.

**Nächster Schritt:** PixelLab-Figuren des Autors einbauen (Bögen bauen, Leinwand prüfen, Zustände),
Rückmeldungen zu Hörseiten und Tests einarbeiten. Nichts nach `main` vor dem Durchspielen des Autors.

Stand: 21.11.2026, 3 Uhr (Haupt-Chat, Schach-Abenteuer): **Abendwünsche vom 20.11. auf beta, Gate grün.**

- Figurengröße nach Wahl des Autors: innen alle PixelLab-Figuren ×4/3, außen Möbel im Maß der Figur
  (125 Stellen, 39 Karten); Regel 10.93, `proportionen` mit Dauertest (mittel-1).
- Geführte Wege aus Ink (`#gehe`, `#stelle`): erste Nacht aus dem Bett, Einleitung mit Mama, fünf
  weitere Stellen; Prüfung `sprecherort`, elf sitzende Figuren, Möbelwagen (mittel-4).
- Steuerkreuz beim Wischen, Symbolknöpfe unter dem Kreuz, Hinweise fern vom Helden (mittel-1).
- Tiefenordnung vor Gebäuden (`tiefenordnung`), Zauntore (`zauntor`), drei genannte Gegenstände
  ergänzt (mittel-2); Hauptpfeil mit `umwege` und Prüfung `pfeilziel`, Statist bleibt beim Ansprechen
  stehen, Eiliger Spieler Akt 3–4 (mittel-3); Quests verfehlen: 0 Befunde.
- Testpunkte N2666–N2675, Rückfragen RO43–RO45 (kleine Innentüren, Bildwünsche, Mira/Big Joe).
- Editorpaket im privaten Repo nach jeder Szenenänderung neu gebaut.

**Nächster Schritt:** Rückmeldungen des Autors einarbeiten; Bilder aus RO44 einbauen, wenn sie kommen.
Nichts nach `main`, bis der Autor durchgespielt hat.

Stand: 20.11.2026, 15 Uhr (Haupt-Chat, Schach-Abenteuer): **Nachtrunde und Vormittag auf beta.**

- Nacht 19./20.11.: Pinewood und Epilog im Browser, Querformat Akt 2–4, schwacher Spieler mit
  Niederlagen und Neuladen (Abschied, offene Rückmeldung, Revanche, Remis in kurzen Formen behoben),
  Ausdauer (Ton-Speicher bis 160 MB statt 4 GB, Phaser-Hörer), Start 95 s → 11 s (Maia im
  Hintergrund), Zugänglichkeit (Leertaste, Umwandlungsfokus), offline, iPhone-Fallen, Zielpfeil
  über mehrere Orte, Kartenbelegung (`figurenort`), Lektorat in drei Durchgängen, zwei Sätze je
  Zeile, Stimmen der Hauptfiguren, Roman angeglichen, Codepflege mit Dauerprüfung.
- Testpunkte N2638–N2647, Rückfrage RO41 (iOS-Version für Opus, Hörprobe im privaten Repo).
- Gate prüft pytest jetzt auch ohne Pillow (wie Actions).

**Offen / läuft:** WebKit „Context is stopped“ beim Neuladen (mittel-2 sucht die Quelle);
Münzanzeige nur bei Änderung und leere Knöpfe im Dunkelmodus (mittel-2); Textfenster und Zoom
im Querformat (mittel-3); Schwierigkeitskurve (mittel-4); Erstspieler-Durchgang der ersten
45 Minuten (mittel-1).

Stand: 19.11.2026, 16:30 Uhr (Haupt-Chat, Schach-Abenteuer): **Beta mit allen Wünschen vom 19.11., CI grün.**

- Langes Drücken ohne Textauswahl, Sprechblasen nie auf dem Brett (`anbindung/brettfrei.ts`),
  Wegweiser in Dialogen (`naechsterschritt`), Einleitung mit Mama (E1–E4 bei Gemini offen),
  Reaktion nach jeder Partie und jedem Rätsel (`rueckmeldung.cjs`), Zielpfeil nur auf Wunsch im
  Tagebuch, Erzählungen zur richtigen Zeit (`erzaehlzeit`), Kamera ohne Ruckeln, Zeitwertung im
  Spiel mit halber Blitzwertung und Ambroses Zeithinweisen (App nur Vorschlag:
  `docs/spiel/auftraege/rueckmeldung/zeitwertung_app_vorschlag.md`), Sternennacht nicht mehr zu
  verpassen, Zufall der Simulation exakt. Fables Spielerdurchlauf bis zum Abspann (12–17 h).
- Testpunkte N2638–N2644.

**Nächster Schritt (Nacht 19./20.11., Autor 14 h weg):** mittel-1 Pinewood Camp und Epilog im
Browser, mittel-2 Querformat Akt 2–4, mittel-3 Niederlagen und Notausgänge im Browser, Henris
Werkstatt, Musikhaus; mittel-4 Haustür Maple Falls, Wackler unter Last. Lieferungen mischen, Gate,
Beta.

Stand: 18.11.2026, 23 Uhr (Haupt-Chat, Schach-Abenteuer): **CI grün in 13 Minuten, Nachtrunde läuft.**

- Abend: Roman angeglichen (Kap. 33, Boateng, Victor), Maia ohne Netz kein Hindernis, Spiel über das
  Adminmenü (drei Sekunden auf „Profil“), Spielhilfe N2637, 49 Fundbilder B33–B100 (Gemini 18.11.),
  neue Gemini-Auftragsdatei `docs/spiel/auftraege/gemini_offen_20-11.html` (G1–G37), Seitentreppe im
  Saloon Ghost Town, Lesefassung 18.11., Wirtschaft und Chaos ohne Befund, Sternennacht nicht mehr
  offen, kurze Partien gemessen (Gus, Joggerin, Hollis 7 statt 10 Züge).
- CI: sechs Jobs, Browser- und Paket-Cache, ~13 Minuten; Speicher über mehrere Tabs ohne
  Datenverlust (Notstand je Seite, Schreibmarke), alle bekannten Wackler behoben.

**Nächster Schritt:** Fables Spielerdurchlauf (nur Eingaben eines Spielers, Spielzeit je Akt)
einmischen; Antworten des Autors zu N2637 und RO34–RO39; Drachenschuppen-Frage (zweites grünes Bild).

Stand: 18.11.2026, 17 Uhr (Haupt-Chat, Schach-Abenteuer): **CI ganz grün (Chromium und WebKit).**

- Maia ist Pflicht im Spiel (`anbindung/maiapflicht.ts`), Stellungsvorrat aus Partien der App-Bots.
- Wegsperren: alle drei im Browser geprüft, Partien gespielt, Stärke gemessen; S17 öffnet nur mit
  Sieg. Maia schwieg in Partien aus Buchstellungen die ersten Züge (Halbzug aus FEN-Zugnummer),
  behoben. Statisten sind echte Hindernisse, Übergänge nach Partien reagieren sofort.
- CI: onnxruntime-node ohne CUDA-Nachladen (404 seit 18.11.), Kapitelseite in Safari bei 150 %
  Schrift (N2446, contain-intrinsic-size), langer Test als langsam markiert. Oberfläche dauert in
  Actions etwa 45 bis 60 Minuten.

**Nächster Schritt:** Antworten zu RO34 bis RO39; Bildwünsche RO37/RO39; gelegentlich wackelnd in
WebKit: abenteuer-randfaelle „Partie: neu laden“ („Load failed“), autoraufgaben Startanimation.

Stand: 17.11.2026 nachts, 0:30 Uhr (Haupt-Chat, Schach-Abenteuer): **Wegsperren, kurze Partien, Spieltest 2.**

- Wegsperren S15 bis S17 (Fable, `32_Wegsperren.md`): Testteam von Perfect Move, Notausgang nach
  drei Niederlagen, Bogen bis Akt 4, Nebenquest. Rückfragen RO39.
- Kurze Partieformen (`endspiel`, `vorteil`, `eroeffnung`, erzählter Einstieg) und Stellungsvorrat
  Bot gegen Bot (160 Stellungen, `stellungsvorrat`, `kurzformate`).
- Spieltest 2 behoben (mittel-2, mittel-4): Haustür Maple Falls, Pavillon-Zugang, Kantinenlogo,
  Ironwood-Aufbruch, Earl draußen; Prüfung „Richtung“ in `uebergaenge`.
- Spiel-Wiki (`wiki_spiel.py`, Umschalter im Dashboard); sichtbar erst nach Push auf main.
- CI übersetzt jetzt alle Ink-Dialoge.

- 18.11. früh: Sperre S15 im Browser geprüft (e2e `abenteuer-wegsperre`); dabei Kollision auf
  Fußkachel, Dialograhmen beim ersten Laden, Z der Pixelschrift, Meldungsstau nach Dialogen behoben;
  Prüfung `kopfkachel`.

**Nächster Schritt:** Antworten zu RO34 bis RO39 einarbeiten; S16 und S17 im Browser spielen,
sitzende Figuren nach der Kollisionsänderung ansehen (Carla, Dash, Akademie, Slick); Bildwünsche
RO37/RO39 einbauen, sobald geliefert.

Stand: 17.11.2026 früh, 5 Uhr (Haupt-Chat, Schach-Abenteuer): **Nachtrunde mit vier Nebenchats abgeschlossen.**

- App: Variante B (Kamera-Zoom 3, PixelLab-Figuren 2/3), Zeichentiefe nach Maske, Sitzplatz-Regel
  (`sitzplatz.ts`/`.py`), Kameraränder und vorausschauende Kamera (`kameravoraus.ts`), Blickrichtung
  `blick` für Stehende, Leinwand beim Kartenwechsel sofort entfernt, Tonbefehle ohne unbehandelte
  Ausnahme (WebKit). Leistung gemessen (`leistung_17-11.md`): keine Grafikstufe nötig.
- Karten: Weltpuzzle ohne Randbruch, Abziehbilder innen und außen ersetzt, Raumgrößen (R065),
  Türen in Figurgröße (10.92, nur Diner Maple Falls offen, RO33), Pavillon, Museum, Turnhalle,
  Kantine passend, Lockport-Stege (R133), Texte gegen Karten innen und außen.
- Pipeline: `raumgroesse`, `blickrichtung`, `tuermessung`, `tuergroesse --innen`, `objektmassstab`
  (Kollision und Türen mit Maßstab), `vitrinenbild`, `schildbild`; Kartenzeichner ohne schwarze
  Klippenkacheln, Ufer am Rand. Karteneditor 1.7.1 (Blick, Maßstab).
- Rückmeldungssammlung gepflegt: 145 von 149 erledigt; offen R005 (RO33), R020 (Sitzbilder).
- Für den Autor: RO33 bis RO37 (Revision der Entscheidungen, Pavillonform, Bildwünsche).

**Nächster Schritt:** Antworten des Autors zu RO33 bis RO37 einarbeiten; Bilder aus RO37 einbauen,
sobald geliefert; CI-Lauf nach jedem Sammelpush abwarten (Lauf dauert 30–45 Minuten, Zwischenstände
auf dem lokalen Zweig „zwischen“ sammeln und nur auf beta sichern).

Stand: 17.11.2026 · **Version 0.3.55** (main): Das Buch ist erschienen – Startseite mit Links zu Thalia und Amazon und ISBN 978-3-9824715-8-7 (N2607). Arbeitszweig `uebernahme-welle2` (App weitergeben, aufgeräumte Testliste) wird damit 0.3.56 und wartet weiter auf die Antworten der Entscheidungsseite (https://claude.ai/artifact/CgWka8t1tVwXLbTioXTfrK).

Stand: 16.11.2026 nachts, 23 Uhr (Haupt-Chat, Schach-Abenteuer): **Variante B, Kartendurchsicht Akt 2–4, Runde mit Nebenchats.**

- Variante B (7d63cd28): Kamera zoomt 3 auf volles Bild, PixelLab-Figuren 2/3 in der Welt
  (`weltmassstab.ts`); Zeichentiefe nach Maske (`zeichentiefe.ts`, Held vor der Veranda sichtbar).
- Kartendurchsicht Akt 2–4 (d5a6fab3), Treppe zum Betrachter im Zimmer; Fragen mit Entscheidungen RO34.
- Bestand der Rückmeldungen (2cb81f18): 130 erledigt, 14 teilweise, 3 offen, 2 überholt.
- Laufend: Fable-Chat `uebergabe/weltkarte` (21 Randbrüche, R033, R049, R050, Gleise Desert Springs),
  Mittel-2 `uebergabe/innenraeume` (RO34-Innenräume, R055, Lockport R140–R142, R010, R066, R068, R102),
  Mittel-4 `uebergabe/pruefwerkzeuge` (R065 Raumgröße, R008 Blickrichtung), Helfer Spieltest
  Variante B (Bericht in scratchpad/spieltest_b).

**Nächster Schritt:** Übergabezweige zusammenführen (Prüfungen, Kartenbilder und Editorpaket im
privaten Repo neu bauen), Spieltest auswerten; Villen/Diner/Waschsalon mit Maßstab 1,2 erst nach
„ok“ des Autors (RO33).

Stand: 16.11.2026 spät (Haupt-Chat, Schach-Abenteuer): **Editor 1.1 bis 1.6, Editoränderungen des Autors, RO32.**

- Karteneditor bis 1.6 (Kollision je Stelle, Pinsel, fein in 4-px-Zellen, Übergänge, Zuschnitt,
  Deckkraft, Änderungen laden); Rücklauf der Autordatei vom 16.11. 19:30 eingearbeitet.
- Regeln 10.88 (Kollision nach Standfläche, 1130 Möbel mit `maske_fein`), 10.89 Treppenloch aus
  Bildern, 10.90 Kollision ohne Pinsel-Notlösung, 10.91 Gedeck mit Gast, 10.92 Türgröße.
- Wasserfall im Stadtpark in grauer Felswand (`fels: grau`), Gemini-Lieferung bis A32 eingebaut,
  Treppe zum Betrachter (vom Autor gebaut) in der Bibliothek.
- Figurengröße: Entscheidung Variante B (Welt 150 %, Kamera 2, Figuren unverkleinert); die
  80-%-Zwischenlösung wird zurückgebaut.

**Nächster Schritt:** Helfer „Variante B“ (App) und „Kartengutachten Akt 2–4“ abnehmen; danach
Spieltest mit echter Grafik und Bildschirmfotos aller Übergänge.

Stand: 16.11.2026 nachts (Haupt-Chat, Schach-Abenteuer): **Notizen, Gemini-Bilder, Karteneditor.**

- Lage am Tisch (Regel 10.79) und Anordnung (10.80 bis 10.87, `pipeline.abenteuer.anordnung`): alle
  31 Kartennotizen zu Maple Falls und Cedar Creek eingearbeitet (RO28).
- 24 Gemini-Bilder des Autors zugeschnitten (Skripte im privaten Repo unter `werkzeuge/gemini_*`) und
  gesetzt; Saum „fransen“ für Bodenübergänge, Regen in Port Delacroix (N2636, RO27).
- Karteneditor (`werkzeuge/karteneditor/`, Paket im privaten Repo unter `editor/`, Anleitung
  `docs/spiel/KARTENEDITOR.md`); Kartenbau und App verstehen `drehung`, `spiegeln`, `massstab`,
  `ebene` (N2635).

- Anordnung in allen Orten erfüllt (Befund im Kartenbau), Bergstation mit Plattform (RO29).

**Nächster Schritt:** Rückmeldungen des Autors zu N2635/N2636, RO27 bis RO29 einarbeiten. Wenn der Autor eine Datei in
`editor/rueck/` hochlädt: `pipeline.abenteuer.editorrueck`, Bericht auswerten, Regeln ableiten.
Offen: Formfelder in ausrichtung/tischlage/anordnung/fahrzeuge berücksichtigen; Motelzeile (RO27),
Fundbilder B1/B2.

Stand: 15.11.2026 nachmittags (Haupt-Chat, Schach-Abenteuer): **Runde „vorarbeiten“ abgeschlossen.**

- Funktionstests vom Hauptchat (20 bestanden, 3 Fehler behoben), Prüfmappe für das Tablet (offline,
  Karten, Roman, Entscheiden) im Scratchpad tag/mappe (bau.py).
- Neue Prüfungen: Ausrichtung (10.78), Sprache (`pipeline.abenteuer.sprache`), Stimmung je
  Redezeile, Ambroses Namensregel, Reiseankünfte, jede Karte mit Weg ins Spiel, axe.
- RO11 (Lernkarten aus Lektionen), RO21 (kein Schnee an der Küste), RO15 (größere Karten, sieben
  fehlende Motive), Capital/Ghost-Town-Laden/Ironwood-Gleise, Ring im Süden aufgelöst.
- Balance (Bericht im Scratchpad vor/balance): Vorrunde Schwelle 2 mit Pause, Wards Ablenkung,
  Gegner rechnen mit max(E, A − 200), R40 neu; Leistung (Speicherleck, WebP, Kartenwechsel 0,2 s);
  Einstieg für Kinder (Zielhinweis, Tippschritt, leichte erste Lektion, Aufgaben ohne Fachzahlen).
- Veröffentlichung: docs/spiel/31_Veroeffentlichung.md; Fragen RO24. Zur Revision: RO23, RO25, RO26.

**Nächster Schritt:** Notizen des Autors aus der Prüfmappe einarbeiten (Text im Chat); Gerätetests
(RO24 Punkt 7); Bildwünsche nach seiner Wahl einbauen; Leistung: Musik erst beim Abspielen laden,
Möbel als Atlas je Ort; Untertitel für Töne.

Stand: 15.11.2026 früh (Haupt-Chat, Schach-Abenteuer): **Nachtlauf mit Helfern abgeschlossen.**

- Bedienung und Farben nach `docs/spiel/30_Bedienung_und_Brettstile.md`: Daumenzonen, Steuerkreuz
  links/rechts, Querformat, Farbsystem des Spiels, Pixelknöpfe, Rätsel ohne Trainerkarte,
  Meldungsleiste. Zwölf Brettstile mit Pixelfiguren (RhosGFX, CC0); Gemini-Bretter und -Figuren
  mit `pipeline.abenteuer.brettbilder` einbaubar (Prompts: RO19).
- Neue Prüfung Übergangsbilder (Regel 10.77, `pipeline.abenteuer.uebergangsbilder`), Teil von
  `uebergaenge`: keine Befunde mehr.
- Karten aller Akte nachgearbeitet (Gutachten der Nacht: `docs/spiel/pruefberichte/2026-11-14_karten_akt1_maple_cedar.md`,
  `docs/spiel/auftraege/gutachten/nacht-k2-akt2.md`, `akt4-teil1-nacht.md`; Akt 3 und 4b in den
  Commits), Brüche über Kartengrenzen in Akt 2 und 3 behoben, Markierung bis zum Kartenrand.
- Chaos-Simulation (`--chaos`): acht Sackgassen behoben; Dialogmerker werden jetzt bei jedem Knoten
  gesichert (Neuladen mitten im Dialog). Wirtschaft geeicht (späte Läden mit Lernkarten).
- Porträts Akt 1 bis Nr. 26 (dazu Kettering neutral), Freesound-Geräusche eingebaut.
- Offen beim Autor: RO18 (Porträts 27–34, Hector neutral), RO19 (Gemini-Bretter), RO21 (Schnee in
  Silicon Bay/Port Delacroix), RO22 (19 Bildwünsche), RO23 (Entscheidungen der Nacht), N2632–N2634.

**Nächster Schritt:** Rückmeldungen des Autors einarbeiten; Ironwood ↔ Steinbruch: Gleise enden
am Ostrand an Felskante (Empfehlung Prellbock in Ironwood); Ghost Town: Erinnerung über die Treppe
im Laden (Innenkarte fehlt); Capital außen, Innenstadt und U-Bahnhof noch ohne Gutachten.

Stand: 14.11.2026 abends (Haupt-Chat, Schach-Abenteuer): **Ton, Karten, Porträts, Tischgespräch.**

- Musik: 152 Stücke (dazu `held.vollstaendig`, `nova.vollstaendig`), Hörseite
  https://claude.ai/artifact/PHtbCVXtbiuBgxQDSd9PuN. Geräusche: 159 von 163 aus Sonniss-GDC
  (archive.org), OpenGameArt und selbst erzeugt, privat `spiel/klang/`, Hörseite
  https://claude.ai/artifact/JAPtu6n6XZ6V74CwM6jAfA; Fehlliste RO17 (Freesound sperrt die Cloud).
  Private Tondateien und Großbilder liegen unter `spiel/` (dort liest der Paketbau).
- Tischgespräch (`docs/spiel/29_Tischgespraech.md`): Sprechblasen oben und unten am Brett,
  Temperamente, Karten sprechen; Kartenfächer mit 42 Gemini-Motiven (`spiel/karten/`).
- Porträts: Arbeitsweise in zwei Schritten mit Stilvorlage (`24_Figuren_und_Portraets.md`),
  fertig sind Ambrose (mit jung, alt, gebannt, Lachen), Mama, Juno, Victor, Graham Hale, Delgado,
  Sam, Jo, Lily, Abernathy, Calloway, Hector (neutral fehlt); weiter ab Carla.
- Vorschau der Schachoberfläche: https://claude.ai/artifact/4ujZp8ypAAjS7HP2GGfEWt (Anmerkungen des
  Autors abwarten, dann Rätsel und Partie im Stil des Spiels umbauen).
- Regel: Helfer liefern, der Hauptchat führt zusammen und pusht (CLAUDE.md, Arbeitsablauf 6).

**Nächster Schritt:** Lieferung des Helfers zu einmaligen Stücken, Schleifen und Pegeln einbauen;
Porträts ab Carla zuordnen, sobald sie in ki-roh liegen; Anmerkungen zur Vorschau umsetzen.

Stand: 14.11.2026 (Haupt-Chat, Schach-Abenteuer): **Musik fertig gesetzt.** Alle 150 Stücke der
Gesamtübersicht des Klangplans sind als Satzpläne in `pipeline/abenteuer/ton/stuecke/` gesetzt und
gerendert (privat `musik/`, Akt 2 bis 4 in `musik/aktN`), Bau mit
`python -m pipeline.abenteuer.ton.musikbau ../schach-abenteuer-inhalte` (Proben und Klangfonts mit
`--laden`, braucht fluidsynth und 7z). Hörseite für den Autor:
https://claude.ai/artifact/PHtbCVXtbiuBgxQDSd9PuN (Generator nur im Scratchpad, bei Bedarf neu
schreiben). Karten von Akt 2 bis 4 verweisen in `orte.json` auf ihre Ortsmusik.

**Nächster Schritt:** Rückmeldungen des Autors zur Musik (RO13, Nummern M1.01 …) einarbeiten;
Geräusche aus freien Sammlungen; offene Kennungen des Klangplans (siehe ENTSCHEIDUNGEN, 14.11.).

Stand: 10.11.2026, 13:20 UTC (Haupt-Chat, Schach-Abenteuer): **Runde 8 läuft.**

- Die Notizen des Autors zur Revision 2 (`docs/spiel/auftraege/revision2_notizen.md`) sind in die
  gewählten Karten eingearbeitet, von niedrig-1, mittel-1, mittel-3 und mittel-4 gemeldet und
  zusammengeführt (c30126a9, auf beta).
- **Prüfregelwerk:** `docs/spiel/KARTENPRUEFUNG.md`.
- **Unabhängiger Gutachter:** eigener Chat „Schach-Abenteuer Fable-Mittel“, Warteschlange in
  `auftraege/gutachten/WARTESCHLANGE.md`, danach die Variantenwahl für 48 Karten in
  `auftraege/variantenwahl.md`.
- **Vorbilder** der LimeZu-Pakete: `docs/spiel/vorbilder/`, Bilder privat unter `vorbilder/`.
- **mittel-2** baut die Technik der Zustände, danach Winter und Bodenvariation.

**Nächster Schritt:**

1. Gutachten an die Helfer verteilen, Nachbesserung.
2. Zustandsszenen, sobald die Technik da ist.
3. Neue Seite für den Autor mit den überarbeiteten Karten und allen Zuständen (neues Artefakt, nicht
   die Revisionsseite).

Stand: 10.11.2026, 10:15 UTC (Haupt-Chat, Schach-Abenteuer): **Runde 6** aller fünf Helfer zusammengeführt (dfd78f10, auf beta, alle Prüfungen grün). **Neue Regel 10.55**: Statisten und Tiere nicht im Wasser oder in Bäumen; Prüfung im Kartenbauer, Befunde je Helfer in `docs/spiel/auftraege/nacharbeit_10_55.md`. Der Autor wählt auf der Revisionsseite (Sammlung `varianten2`). Akt 1 bleibt A; seine Notizen sind an niedrig-1 verteilt, die Antworten stehen in `docs/spiel/ENTSCHEIDUNGEN.md`. **Nächster Schritt:** Meldungen der Helfer zusammenführen und weitere Wahlen des Autors (Akt 2 bis 4) einarbeiten. Die gewählte Variante wird A, die alte A wird `-a`.

Stand: 10.11.2026, vormittags (Haupt-Chat, Schach-Abenteuer): Runde 7 ist abgeschlossen. Städte haben genug Gebäude (Regel 10.51), Silicon Bay und Capital je ein zweites Viertel, jede Route einen Ereignisort (Dokument 15), alle Karten Statisten und Tiere mit Sätzen und Vorführungen (Dokumente 16, 16a, `vorfuehrungen.json`). Die App zeichnet Statisten und Tiere und spielt Vorführungen vor; Türen eigener Gebäude sind auf volle Kacheln korrigiert (Regel 10.54); die Mehrsprachigkeit ist vorbereitet (Dokument 17, Englisch erst nach der fertigen deutschen Fassung). Revisionsseite der Karten: https://claude.ai/artifact/XBUfFuwYQgovXvu7HWt5k1 (der Autor wählt dort). **Nächster Schritt:** Runde 6 nach `docs/spiel/auftraege/runde6_dialoge_ereignisse.md` (Auslöser, Dialoge, Quests, Sperren, Sammelstränge, neue Partieformen); danach die Wahl des Autors einarbeiten (Varianten zu Szenen machen wie am 9.11.).

Stand: 8.11.2026 · **Version 0.3.56** (Zweig `claude/friendly-shannon-y8bf90`, auch auf `beta`, noch nicht auf main): Schach-Abenteuer, Schritte 3 bis 5 und 8 des Projektplans (`docs/spiel/`): Architektur und Verträge, Datenformate mit Schemas, technischer Prototyp (Zusatzpaket, Oberwelt mit Phaser, Ink-Dialog, Partie der App mit Rückweg, Format 11), Vollbild und Beta-Zweig, Figuren und Raumwechsel, Quest-Auswertung und Tagebuch, Karten in der Partie mit Deckwahl und Clubnadel, Kipppunkt mit Wiedereinstieg, Rückwege je Karte, Busfahrt (`reise`), Aufgabenrunden im Trainer der App mit Rückweg (8f, `runden.json`), Namenswahl und Spielmenü (8g), Dialogvariablen aus Ergebnissen, Abenteuerwertung A mit Überheblichkeit und Post-Game-Aufschlag (8h, Vertragsvorschläge V1, V2, V7, V8, V9 des Regelwerks). Inhalte der Helfer: Akt 1 und Akt 2 vollständig (Maple Falls, Cedar Creek, Riverton, Ironwood, drei Wege) in Story-Bibel, Daten, Karten und Dialogen; Kartenprüfung in der Pipeline. Testpunkte N2605–N2627; vor der Veröffentlichung des Spiels nötig: Sensibilitätslesung der Hochebene (Q21-1); Einstieg über die Seite „Spielen“. **Nächster Schritt:** Schritt 8 ist fertig (Oberflächentests für Partie und Aufgabenrunde). Schritt 9: Akt 1 vollständig durchspielen (Maple Falls und Cedar Creek mit den Dialogen der Helfer), Befunde sammeln, Grafik (LimeZu-Kacheln, Entscheidung A10, Rückfrage Q17), auf main. Weltbeschreibung `docs/spiel/09_Weltbeschreibung.md` ist die Grundlage aller Karten. Danach nach `docs/spiel/08_Wege_und_Entdeckungen.md` (Wünsche des Autors vom 8.11.): Schritt 10 Wege zwischen den Städten (Grundlage gebaut: Wege als Orte, Gegenstände, Fahrrad, besuchte Orte; Karten und Dialoge der Route 1 kommen von den Helfern), 11 Entdeckungen und Extras (Funde gebaut, Extras offen), 12 Münzen und Läden (gebaut, Kiosk in Maple Falls), 13 Zeitklassen und Sprüche (gebaut 8.11.: Bedenkzeitwahl, Kühler Kopf, Grübelfalle, Großes Maul mit gefühlter Zeitnot, Immunität, Antworten; Stellungsduelle aus Abbildungen starten wieder, N2619), 14 Flashbacks (gebaut 8.11.: Zugerraten in den drei Erinnerungen, Ort-Art `erinnerung` mit Sepia; London begehbar kommt von niedrig-1 und mittel-1). Weitere Karten gebaut (8.11., 16 Karten, Lernkarten aus dem Buch, Kartentasche; N2620); offen aus `docs/spiel/11_Karten_und_Gegenstaende.md`: Schutzengel, Spickzettel, Pokerface, Limo, Lupe, Reisebrett, Notizbuch, Monatskarte.

Stand: 7.11.2026 · **Version 0.3.52** (auf main seit 7.11.2026 nachts, CI grün mit Chromium und WebKit): Linienknöpfe in der Zugfolgenleiste (eine Zeile, immer da, Vorspielen per Tipp), Knöpfe unter dem Brett entfallen, nichts springt beim Durchgehen (N2599).

Stand: 6.11.2026 · **Version 0.3.51** (auf main seit 6.11.2026 abends, CI grün mit Chromium und WebKit): Meldungen des Autors vom 6.11.2026 (Trefferfläche, Röntgen-Begründung, Auswertungstempo, Zeitleiste, Kapitelringe, Kurzplan und Startweg in den Vorschlägen; N2585 ff., Q15). **In Arbeit (Teilaufträge):** besserer Zug in der Auswertung als echte Variante, Warum-Fragen und Lernziele als Stationsbedingungen der Karte, Taktiktrainer mit mehreren Motiven. **Danach:** Phasenkarten Mittel-/Endspiel (Q15-1), Ziele nach Spielstärke (Q15-3), Schwächen je Phase (Q15-5), Plan mit Dauer nach Antwort auf Q15-2.

Stand: 1.11.2026 · **Version 0.3.50**: Marken ohne Nummer je Marke und je Farbe (Format 9, N2582–N2584). **Auf main und live seit 2.11.2026 nachts, mit 0.3.49 (CI grün mit Chromium und WebKit).** **Nächster Schritt:** Rückmeldungen des Autors zu N2370–N2584 und Q11–Q14 einarbeiten.

Stand: 1.11.2026 · **Version 0.3.49**: In Varianten goldener Pfeil zum besseren Zug wie in der Partieauswertung, grüner Pfeil entfällt (N2581). **Nächster Schritt:** Rückmeldungen des Autors zu N2370–N2581 und Q11–Q14 einarbeiten.

Stand: 1.11.2026 · **Version 0.3.48**: Bearbeiten und Löschen auffindbar (Stift und Papierkorb in der Liste „Varianten“, Stift am Titel, Touren nennen Löschen, Engine-Folgen vorab an und auch für den Gegner, Engine-Folgen nach der Analyse einer Variante, Endstellungen und Balken in Karte und Baum; N2574–N2580). **Auf main und live seit 1.11.2026 spätabends (CI grün mit Chromium und WebKit).** **Nächster Schritt:** Rückmeldungen des Autors zu N2370–N2580 und Q11–Q14 einarbeiten.

Stand: 1.11.2026 · **Version 0.3.47**: Meisterpartien statt Studien im Blatt „Neue Variante“ (Buch Kapitel 11, Klassiker, Turniere), Varianten aus ausgewerteten Partien übernehmen die gespeicherten Engine-Werte, Speichern nur per Abfrage, Bretter mit blauen Pfeilen an den Abzweigen der Karte (N2570–N2573). **Auf main und live seit 1.11.2026 abends (CI grün mit Chromium und WebKit).** **Nächster Schritt:** Rückmeldungen des Autors zu N2370–N2573 und Q11–Q14 einarbeiten.

Stand: 1.11.2026 · **Version 0.3.46** (Arbeitszweig; nach Wunsch des Autors erst nach Fertigstellung von allem nach main): 0.3.45 plus Variationsbrowser Stufe 1–4, Zurück-Taste, Größenbudget 35 MB. **Auf main und live seit 1.11.2026 (CI grün mit Chromium 1248 und WebKit).** Dabei gefunden und behoben: Effekte mit Ausdruck als Körper stürzten in neuem Chrome ab (scrollTo gibt ein Promise zurück), Wächtertest effektkoerper.test.ts. **Nächster Schritt:** Rückmeldungen des Autors zu N2370–N2569 und Q11–Q14 einarbeiten. Gespeicherte Werte einer ausgewerteten Partie: in 0.3.47 erledigt.

Stand: 1.11.2026 · **Version 0.3.45** (Arbeitszweig, nach Prüfung nach main): Q12 umgesetzt, Zeitleiste waagerecht, Repertoire mit Gambits und Praxis, Lernsammlung/Fehlerdatenbank bearbeitbar, „Zur Stellung“ am Fehler, Fehlertest Teil 3 (11 Fehler). **In Arbeit:** Variationsbrowser Stufe 1 (`varianten-stufe1`, Format 8), verlängerte Lichess-Varianten (`repertoire-verlaengern`). **Danach:** Blätter als natives dialog (Zurück-Taste), Hinweis bei kaputten Links, Offline-Tests härten, 30-Minuten-Plan mit useOeffne.

Stand: 1.11.2026 · **Version 0.3.44** (Arbeitszweig, nach Prüfung nach main): Nachtaufträge – Lizenzen vollständig mit Test, Wiki auf Stand 0.3.43, großer Fehlertest (16 Fehler behoben, Karte „Heute“ an 16 Lernständen geprüft). Testpunkte N2420–N2467, Rückfragen Q12. **Nächster Schritt:** Rückmeldungen des Autors einarbeiten; offen aus dem Fehlertest (nicht geprüft): Teilen-Links, Monatsrückblick, Rivalen, Offline, Zurück-Taste in der Partie, voller Speicher; Lernsammlung/sammlungpgn mit Datum nach UTC; veraltete Dateinamen in Kommentaren (codefuehrer/8-verbesserungen.md).

Stand: 31.10.2026 · **Version 0.3.43** (Arbeitszweig, nach Prüfung nach main): Testpunkte vorgeprüft (349 → 118 offen), Startwahl der ersten Tour (Buch/Spielen/Umsehen, ?start=buch), Kennzahlen im Profil, Karte „Heute“ stimmig, Infofenster für Orden, Nebenaufgaben auf dem Lernpfad. **Nächster Schritt:** nach main, dann Nachtaufträge des Autors: Lizenzen prüfen, Wiki aktualisieren, ausgiebiger Fehlertest mit Grenzfällen (Notizen der Prüfer: Brett im Zähltrainer bei 360 px angeschnitten?, „Schwarz am Zug“ im Zähltrainer, „Besser war“ gleich dem gespielten Zug, „Deine Züge“ auf der Seite des Bots, leere Fläche bei „Eigene Bots“, Werkzeugfotos neu erzeugen (N1036)).

Stand: 31.10.2026 · **Version 0.3.42** (Arbeitszweig, nach Prüfung nach main): Weniger Text (Werkzeuge und Trainer N2340–N2349, Seiten N2350–N2359), ein Erklärzeichen „i“ überall, Gesamtprüfung von Tour und Erklärungen (N2360–N2363), Lernpfad ohne Überstand.

Stand: 31.10.2026 · **Version 0.3.41** (Arbeitszweig): Einstellungen neu (K2, Brettvorschau oben, drei Reiter, Seiten Bots und Wertung / Deine Daten / Über die App; N2300–N2309); „Jetzt sichern“ öffnet direkt „Deine Daten“. Damit sind alle Gestaltungs-Chats übernommen. **Nächster Schritt:** CI abwarten, nach main, Live-Version prüfen.

Stand: 31.10.2026 · **Version 0.3.40** (Arbeitszweig): eigene Engine für die Auswertung (zweiter Kern, N2317). **Nächster Schritt:** Bericht Einstellungen (K2) übernehmen, dann alles nach main (Cloudflare prüfen).

Stand: 31.10.2026 · **Version 0.3.39** (Arbeitszweig): Maia rechnet in einem eigenen Worker (N2316). **Nächster Schritt:** Bericht Einstellungen (K2) übernehmen; prüfen, welche weiteren Rechnungen auf andere Kerne gehören (Zugwahl des Bots, Werkzeuge, Auswertung); danach alles nach main, sobald Cloudflare baut.

Stand: 31.10.2026 · **Version 0.3.38** (nur Arbeitszweig, nicht auf main, bis Cloudflare wieder baut, Q9-1): Buchseite „Heute“ und Lernpfad „Fünf Landschaften“ (N2250–N2259), Auswertung „Zeitleiste der Partie“ mit Originalgrafik der Zugarten und Zoom (N2320–N2329), Spielen „Schnell eine Partie“ mit Unterseiten (N2330–N2339; Unterseite übersteht Neuladen). Offen: Bericht Einstellungen (K2); danach Maia-Worker und Multicore.

Stand: 31.10.2026 · **Version 0.3.37**: Trainer-Startseiten neu (G1, Startkarte mit Beispielbrett, N2280–N2289); Startanimation entscheidet je Seitenaufruf nur einmal über den neuen Orden (Ursache des WebKit-Wacklers in ordenkunst.spec.ts, CI auf main für 0.3.32 deshalb rot).

Stand: 31.10.2026 · **Version 0.3.36**: Steckbriefe als Eröffnungsbaum (H2), Glossar als Lexikonseite (I3), N2290–N2299. Befund „untere Leiste 10 px zu breit“ nachgemessen: Leiste und Seite bei 360 px genau 360 px breit (Chromium), nicht nachvollziehbar.

Stand: 31.10.2026 · **Version 0.3.35**: Bot rechnet erst nach der Zuganimation (Befund des Autors, N2315). **Danach (Wunsch des Autors):** Maia in einen eigenen Worker; allgemein prüfen, welche Rechnungen auf weitere Kerne gehören (Multicore). Vorher übrige Berichte übernehmen (Buchseite/Lernpfad, Nachschlagen, Trainerstart, Einstellungen, Auswertung, Spielen).

Stand: 31.10.2026 · **Version 0.3.34**: Profil – Zurückgeholt (Verlauf je Phase, Schätzung aus Zügen, Stand in den Regalen; N2310–N2314). 0.3.32 auf main. **Nächster Schritt:** Hängen der Zuganimation gegen die Engine auf schwachen Handys (Befund des Autors); übrige Berichte übernehmen.

Stand: 31.10.2026 · **Version 0.3.33**: Training und Checkliste neu (C2, D1; N2260–N2269) übernommen. Neue Arbeitschats: Gestaltung Auswertung (F2, Zugarten-Grafik und Zoom bleiben) und Gestaltung Spielen (J3, Einstellen der eigenen Stufe im alten Design). **Nächster Schritt:** übrige Berichte übernehmen.

Stand: 31.10.2026 · **Version 0.3.32**: Deine Extras neu (E1 „Ankleide“, N2270–N2279) übernommen. Laufend: Gestaltungs-Chats Buch/Lernpfad, Training/Checkliste, Trainerstart, Nachschlagen, Einstellungen; Profil neu 2. Beim Autor: Wahl Auswertung (F1–F3) und Spielen (J1–J3). **Nächster Schritt:** übrige Berichte übernehmen, „alt → neu“ gegen Funktionsverlust prüfen.

Stand: 31.10.2026 · **Version 0.3.31**: Profil neu übernommen (N2240–N2249). Gestaltungsrunde 2 auf der Auswahlseite (Buchkarten, Lernpfad, Training, Checkliste, Extras, sechs Funde der Durchsicht).

Stand: 31.10.2026 · **Version 0.3.30** (Zweig `uebernahme-welle2`): 0.3.29 auf main. Fällige Wiederholungen in Karte und Training gleich gezählt. Gestaltungsrunde 2 (Buchkarten, Lernpfad, Training, Checkliste, Durchsicht) in Arbeit; Arbeitschat „Profil neu“ läuft.

Stand: 31.10.2026 · **Version 0.3.29** (Zweig `uebernahme-welle2`): P3 Meisterschaft übernommen (N2180–N2189), Welle 2 vollständig; Orden-Wackler im Test behoben. **Nächster Schritt:** nach grüner CI 0.3.27 bis 0.3.29 auf main; Bericht „Profil neu“ prüfen und übernehmen; Arbeitsliste aus den Entscheidungen 0.3.24 bis 0.3.29.

Stand: 31.10.2026 · **Version 0.3.28**: dazu P6 Wochenaufträge (N2190–N2199). Welle 2 offen: nur P3 Meisterschaft. Arbeitschat „Profil neu“ (Zweig `profil-neu`) baut die Wahl des Autors: Orden C mit flacherem Glanzstück, Wertung W3 mit Klassisch als Schätzung, Rekorde R1.

Stand: 31.10.2026 · **Version 0.3.27**: dazu P12 Monatsrückblick (N2210–N2219, Startkarte Rang 15, Motivnamen in den Themen). Offen in Welle 2: P3 Meisterschaft, P6 Wochenaufträge.

Stand: 31.10.2026 · **Version 0.3.26** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): 0.3.24 auf main. Welle 2 übernommen: Serienmodus (0.3.25), eigene Ziele P13 und Rivalen P8 (0.3.26; N2200–N2209, N2230–N2239). Offen in Welle 2: P3 Meisterschaft, P6 Wochenaufträge, P12 Monatsrückblick. Entscheidungen des Autors über die Auswahlseite https://claude.ai/artifact/9PHmhvxbwmBpbwRPda1tXc (Orden, Wertung, Klassisch, Rekorde; Wahl im Speicher „wahl“ der Seite). **Nächster Schritt:** Wahl auslesen und umsetzen; übrige Welle-2-Berichte übernehmen; Wackler `ordenkunst.spec.ts` (inzwischen auch in Chromium) klären.

Stand: 31.10.2026 · **Version 0.3.25** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): Welle 2: Serienmodus im Taktiktrainer übernommen (N2220–N2229), mit Motivwahl beim Öffnen und Stufen-Erklärung. Entwürfe beim Autor: Orden und Abzeichen (A Vitrine, B Album, C Glanzstück; Empfehlung C), Wertung (W1 eine Zahl, W2 Leiter, W3 Kacheln; Empfehlung W2 mit Umschalter aus W1, dazu Klassisch als Schätzung aus Schnellschach), Rekorde (R1 Erreichtes und Herausforderung, R2 Kacheln, R3 Zeitstrahl; Empfehlung R1). **Nächster Schritt:** Wahl des Autors umsetzen; Berichte der übrigen Welle-2-Chats (P3, P6, P8, P12, P13) prüfen und übernehmen.

Stand: 31.10.2026 · **Version 0.3.24** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): 0.3.23 ist auf main. Nebenchat „Trainer-Feinschliff 2“ übernommen (Eignungsprüfung je Trainer, Engine-Einschätzung nach Bilanzaufgaben, Stufen, Wiederholung für Zählen/Röntgen/LAP, Motiv Abzug, Zahlenleiste, Sprachangebot; N2015–N2023) und nach unabhängiger Prüfung an acht Stellen nachgebessert (ENTSCHEIDUNGEN). Welle 2 läuft in sechs Arbeitschats (P3 `gami-p3-meisterschaft`, P6 `gami-p6-wochenauftraege`, P8 `gami-p8-rivalen`, P12 `gami-p12-rueckblick`, Serienmodus `gami-p5-serie`, P13 `gami-p13-ziele`; Aufträge auf `auftraege-welle2`). Neu gewünscht: drei Varianten für die Darstellung von Orden und Abzeichen im Profil mit Vorschaubild. **Nächster Schritt:** 0.3.24 nach grüner CI auf main; Varianten Orden-Darstellung; Berichte der Welle 2 prüfen und übernehmen.

Stand: 31.10.2026 · **Version 0.3.23** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): Gamifizierung Welle 1 vollständig übernommen (P1, P2, P4+P11, P5, P7, P9, P10), dazu der Einstieg „Partie gegen diesen Bot“ (`spielstart/vorbelegung.ts`) für P8 und P13. Offen: Feld `extras` im Speicher (Rahmen, Konfetti) mit der nächsten Formatversion; WebKit-Wackler `ordenkunst.spec.ts`. **Nächster Schritt:** Welle 2 an neue Arbeitschats (H P3 Meisterschaft, I P6 Wochenaufträge, J P8 Rivalen, K P12 Monatsrückblick, L P5 Serienmodus, M P13 Eigene Ziele), Aufträge in `docs/nebenchat/gamifizierung.md` Abschnitt 0 und 7.

Stand: 31.10.2026 · **Version 0.3.22** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): Gamifizierung Welle 1: übernommen P1 „Dein nächster Schritt“ (Startkarte Rang 10, Liste VORSCHLAGSARTEN, Ansicht „naechster“, N2110–N2117) nach P2 (0.3.19), P4+P11, P9 (0.3.20), P10, P5 (0.3.21). Laufend: P7 Extras. **Nächster Schritt:** P7 prüfen und übernehmen; danach Welle 2 (H P3, I P6, J P8, K P12, L Serienmodus, M P13) an neue Arbeitschats.

Stand: 31.10.2026 · **Version 0.3.21** (Zweig `uebernahme-welle1`, Koordinierungs-Chat Opus): Gamifizierung Welle 1: übernommen P2 Lernpfad (0.3.19), P4+P11 Wochenziel und Übungsplan, P9 Teilen (0.3.20), P10 Kombo und Fundstücke, P5 Rekordtafel mit Liste NACH_AUSWERTUNG und Abzeichen „Drei Rekorde“ (0.3.21). Laufend: P1, P7 (Arbeitschats „Arbeitschat Gami …“). **Nächster Schritt:** Berichte prüfen und je Paket übernehmen; danach Welle 2.

Stand: 31.10.2026 · **Version 0.3.18** (Zweig `gami-welle0`, Koordinierungs-Chat Opus): Gamifizierung Welle 0 fertig (Format 7 mit Umwandlung, Antwortprotokoll je Thema, Tagesprotokoll, Rekorde aus Merkern, Abzeichen und Bilder aus Teillisten, Erfahrungsquellen, Karten- und Rundenplätze, Ansicht „zusatz“, Sprünge, Schalter Feiereffekte); Testpunkte N2100–N2102, Rückfrage Q8 (E2–E11). **Nächster Schritt:** Welle 1 an die sieben Arbeitschats (Vorlage `docs/nebenchat/gamifizierung.md` Abschnitt 7, Abschnitt 0 zuerst): A P1, B P2, C P4+P11, D P5, E P9, F P10, G P7; Zweige `gami-<pn>-<name>`, Testpunkte nach Abschnitt 5. Danach Welle 2 (H P3, I P6, J P8, K P12, L Serienmodus, M P13).

Stand: 31.10.2026 · **Version 0.3.17** (Zweig `uebernahme-orden`, Koordinierungs-Chat Opus): Nebenchat „Orden“ übernommen (eigene Bilder für 18 Orden und 18 Abzeichen, Abzeichen im Profil zu viert, Startanimation mit neu verdientem Stück oder Stück des Tages, goldener Punkt an „Profil“); Patch der gesperrten Dateien eingespielt; nach der Prüfung vier Punkte nachgebessert (bekannte Stücke vereinigt, Stück des Tages je Tag, tote CSS-Regeln, doppelter Name für Bildschirmleser); Testpunkte N2015 bis N2019 (umnummeriert), N1041 gestrichen. **Nächster Schritt:** Rückmeldung des Autors; danach Arbeitsliste aus 0.3.16 (Eintrag darunter).

Stand: 31.10.2026 · **Version 0.3.16** (Zweig `uebernahme-feinschliff`, Koordinierungs-Chat Opus): Nebenchat „Trainer-Feinschliff“ übernommen (Zähltrainer mit Stufen, Motiven und Fesselung, Röntgen-Trainer mit Stufen, Strukturerkenner gegen das Buch geprüft, LAP-Übung, Fortsetzung mit Bewertungsbalken in Falle oder Köder und Denkroutine, Abweichungsmodus mit Gambits, Notationstastatur, fällige Wiederholungen); acht abgelöste Texte gelöscht; Zählfehler bei Batterien hinter gefesselten Figuren behoben; Testpunkte N2001 bis N2014. **Arbeitsliste aus dem Nebenchat (offen, nicht gebaut):** (1) Begründungen bei Fehlern in Endspiel, Studien, Zielbilanz, Faktorenbilanz, Planfragen, Gangarten, dazu Taktik, Zug erraten, Kurzplan; (2) Bewertungsbalken bei der Auflösung in Zielbilanz, Planbilanz, Faktorenbilanz; (3) Motiv „Abzug“ im Zähltrainer; (4) Strukturerkenner einseitig (47 von 107 Aufgaben Doppelbauern), mehr Aufgaben anderer Strukturen; (5) Wiederholungskarten aussortierter Strukturaufgaben bleiben im Speicher (werden nicht gezählt; bei Gelegenheit beim Laden aufräumen); (6) Abweichungsmodus bis zu etwa 3 Sekunden langsamer. Dazu aus der Prüfung beim Übernehmen: (7) Funktionen über 40 Zeilen teilen (`Fallenaufgabe` 74, `FaelligeWiederholungen` 63, `Zaehlaufgabe` 63, `Roentgentrainer` 64, `Lapaufgabe` 53, `Haengeaufgabe` 52, `Notieraufgabe` 49); (8) `pipeline/trainer/struktur.py` (548 Zeilen) teilen, das `type: ignore` auflösen; (9) Gambit-Auswahl im Abweichungsmodus hängt am Titel „Damengambit“ und an den Abschnitten 3.4 bis 3.10, besser an einer Kennzeichnung in den Daten; (10) sieben Strukturaufgaben mit geändertem Plan unter alter Kennung (`struktur-b-2.89`, `-3.30`, `-3.31`, `-3.32`, `-3.51`, `-3.52`, `-11.19`): ihre Karten beim Laden zurücksetzen oder neue Kennungen. **Nächster Schritt:** Rückmeldung des Autors; danach Arbeitsliste ab (1).

Stand: 30.10.2026 nachts · **Version 0.3.15** (Zweig `phasen`, Koordinierungs-Chat Opus): Entscheidungen 11 bis 13 fertig: Phasenregel für eigene Partien (Glossar plus Lichess-Gründe, Endspiel nur mit wenig Material), Eichung neu (Menschenprofil, Elo-Modell mit `SCHMAL` 460, Wahlmodell mit und ohne Maia), Bot-Stichprobe ohne messbaren Unterschied (78 Paarungen, +0,2 ± 1,1 Prozentpunkte), daher keine Neumessung. Testpunkte N1044 bis N1048, Buchbefund Q7. Damit sind alle 13 Entscheidungen vom 30.10. umgesetzt. **Nächster Schritt:** Rückmeldung des Autors zu N1041 bis N1095, Q6 und Q7; offen bleibt Q5-1 (weitere Trainingsformen, noch nicht beschlossen).

Stand: 30.10.2026 nachts · Zweig `phasen` (Opus, auf 0.3.14 aufgebaut, noch nicht auf main): Phasenregel (11, 12) und Eichung (13) vollständig: Menschenprofil, Elo-Modell, Wahlmodell mit und ohne Maia neu aus umetikettierten Daten. **Läuft:** Bot-Stichprobe in zwei Messchats, gleiche Paarungen und Saaten (`messplan-nach/ohne/teil-1.txt`, 24 Partien): alt auf c02badf → Zweig `messung-phasenprobe-alt-ohne-1`, neu auf a58bb60 → `messung-phasenprobe-neu-ohne-1`. **Nächster Schritt:** beide Zweige vergleichen (Punkte je Paarung, Mittel und Streuung); liegt der Unterschied in der Messgenauigkeit, Version 0.3.15 nach main; sonst Neumessung nach `skripte/messe-nach.sh` und neue Zahlensätze.

Stand: 30.10.2026 spätabends · Zweig `phasen` (Koordinierungs-Chat Opus, noch nicht auf main): Phasenregel für eigene Partien (Entscheidungen 11, 12: Glossar plus Lichess-Gründe, Endspiel nur mit wenig Material) und Eichung 13 teilweise fertig: Menschenprofil-Phasenfaktoren und Elo-Modell neu (aus umetikettierten Daten in `buch/arbeit`, ohne neue Engine-Läufe), `SCHMAL` 460; Testpunkte N1044–N1048, Buchbefund Q7. Arbeitschats 5–10 sind fertig (Zweige paket-webverweise, paket-meisterpartien, paket-zusatzaufgaben, paket-boteroeffnungen, paket-abzeichen), Prüfung läuft. **Nächster Schritt:** Wahlmodell neu (läuft lokal: `buch/arbeit/zugwahl/wahlmodell.py` mit ELO2=1 PHASE=1 und `/home/user/maia/fit_c1.py` je Zeitklasse; danach `wahlmodell-daten.ts` mit `buch/arbeit/zugwahl/schreibe_ts.py JSON ZIELDATEI` und Prettier und `wahlmodell-maia-daten.ts` mit `/home/user/maia/schreibe_ts.py`), dann Bot-Stichprobe; parallel die fünf Zweige nacheinander nach main übernehmen, danach `phasen`.

Stand: 30.10.2026 spätabends · **Version 0.3.14** (Zweig `zusammenfuehrung`, Koordinierungs-Chat Opus): Pakete 5 bis 10 der Arbeitschats geprüft, zusammengeführt und nachgebessert (Webverweise, Meisterpartien und Turnierpartien für „Zug erraten“, Lichess-Zusatzaufgaben, feste Eröffnungen eigener Bots, Erfahrungspunkte und Abzeichen); Testpunkte N1050 bis N1095, Rückfragen Q6. **Nächster Schritt:** Phasenzweig `phasen` (Entscheidungen 11 bis 13) auf diesen Stand bringen, Wahlmodell neu einspielen (siehe Eintrag darunter auf dem Zweig `phasen`), Bot-Stichprobe, dann 0.3.15.

Stand: 30.10.2026 abends · **Version 0.3.13** (Zweig `kleinpakete`, Koordinierungs-Chat Opus): Entscheidungen 1 bis 13 des Autors angenommen. Selbst gebaut: 1 Orden verstreut, 3 Pfeile in den Werkzeugbildern, 4 Tagesserie ohne Verfall; Prüfstand eingearbeitet (315 Punkte erledigt). **Arbeitschats laufen** (je eigener Zweig, nie nach main): paket-webverweise (5, N1050–1059), paket-meisterpartien (6+7, N1060–1069), paket-zusatzaufgaben (8, N1070–1079), paket-boteroeffnungen (9, N1080–1089), paket-abzeichen (10, N1090–1099). **Nächster Schritt:** Zweige nach Fertigmeldung prüfen und übernehmen; danach Phasenregel (11, 12) in `schach/phase.ts` nur für eigene Partien, Messskript `spiel/phasenvergleich.messung.ts` als Grundlage; Eichung neu (13) aus `buch/arbeit/menschenprofil2`, `tiefe18`, `appmodell` (nur lokal); Bot-Stichprobe über zwei Arbeitschats.

Stand: 30.10.2026 · Zweig `recherche` (Opus, ohne neue App-Version): Recherche Lichess, chess.com, Chessly abgeschlossen, Empfehlungen als Q5 beim Autor (Lichess-Puzzles CC0 als Zusatzaufgaben, „Nochmal versuchen“ in der Auswertung, Serie ohne Uhr, Ziel-Ausspielen; Gamifizierung als Lernwoche ohne Verfall, wartet wegen neuer Speicherfelder). Damit sind alle Pakete der Übergabe bearbeitet. **Nächster Schritt:** Antworten des Autors zu Q3-2, Q4, Q5 einarbeiten; ohne Widerspruch zuerst Q5-1 (2), Lichess-Zusatzaufgaben je Buchthema.

Stand: 30.10.2026 · **Version 0.3.12** (Zweig `wiki`, Opus): Paket D, Wiki im Dashboard (pipeline/wiki.py, worker/wiki.ts, src/admin/Wiki.tsx, Schritt im Lauf „Wartung“). Paket H erledigt (Test, dass der Porträt-Baukasten alle fertigen Porträts abdeckt). Paket G wartet auf Q4 (Lizenz CC BY-SA der Lichess-Übertragungen). **Nächster Schritt:** Recherche zu Lichess, chess.com und Chessly (Bericht), danach Gamifizierung; Rest des Eröffnungspakets nach Q3-2.

Stand: 30.10.2026 · **Version 0.3.11** (Zweig `eroeffnungsbaum`, Opus): Eröffnungspaket Stufe 3, Variantenbaum je Eröffnung und Gambit-Liste in „Eröffnungen nach Spielstärke“. **Nächster Schritt:** Rest des Eröffnungspakets wartet auf Q3-2 (Schnellwahl für den Repertoire-Trainer, feste Eröffnungen eigener Bots, Fallen mit Definition); bis dahin G (Meisterpartien, Lizenz zuerst), H (Porträt: Nase und Körper gegen den Baukasten), D (Wiki), Recherche, Gamifizierung.

Stand: 30.10.2026 · **Version 0.3.10** (Zweig `eroeffnungspaket`, Opus): Eröffnungspaket Stufe 2, Klappe „Eröffnungen nach Spielstärke“ in der Eröffnungswahl (Bänder von … bis …, je Band drei neue, Buch- und Gambitmarke, Häufigkeit). 0.3.9 ist auf main. **Nächster Schritt:** Stufe 3, Variantenbaum je Eröffnung (Varianten stehen schon in `eroeffnungsbaender.json`) und Gambit-Liste; danach G (Meisterpartien, Lizenz zuerst), H (Porträt), D (Wiki), Recherche, Gamifizierung.

Stand: 30.10.2026 · Zweig `eroeffnungspaket` (Opus, ohne neue App-Version): Eröffnungspaket Stufe 1 fertig, Datenfrage beantwortet (Lichess-Monat, CC0), `pipeline/praxisbuch/baender.py` baut `app/public/daten/eroeffnungsbaender.json` (Familien je Elo-Band, Varianten, Gambits, Buchmarke). **Nächster Schritt:** Stufe 2, Auswahl „Eröffnungen nach Spielstärke“ in der Eröffnungswahl (Bänder anhaken, je Band drei, Bucheröffnungen markiert), dann Variantenbaum und Gambits; danach G, H, D, Recherche.

Stand: 30.10.2026 · **Version 0.3.9** (Zweig `nachschlagen-bilder`, Opus): Paket F, Steckbriefe mit Diagramm der Schlussstellung, Fallenchecks mit Stopp-Moment als Brett, Werkzeugverzeichnis mit automatisch erzeugten Bildschirmfotos (`npm run bilder:werkzeuge`). 0.3.7 (Orden) und 0.3.8 (Beschreibung eigener Bots, Paket E) sind auf main. **Nächster Schritt:** Eröffnungspaket Stufe 1 (nur die Datenfrage: Quelle, Lizenz, Häufigkeiten je Elo-Band), danach G (Meisterpartien, Lizenz zuerst), H (Porträt), D (Wiki), Recherche und Gamifizierung.

Stand: 30.10.2026 · **Version 0.3.7** (Zweig `orden`, Opus): Paket A, Orden für volle Ringe mit neuen Ringen (Übungen, Teile, Bot-Bündel), Gratulation mit Orden, Testwerkzeug auf der Aufgabenseite, Orden in der Startanimation. **Nächster Schritt:** Paket D, E, F, G, H aus der Übergabe (Wiki im Dashboard, Beschreibung eigener Bots, Bilder im Nachschlagen, Meisterpartien, Porträt-Editor), dann Eröffnungspaket und Recherche.

Stand: 30.10.2026 · **Version 0.3.6** (Zweig `ein-knopf`, Opus): Paket B, ein Knopf „Merken“ im Rückblick mit Vorschlägen und Aufleuchten. **Nächster Schritt:** Paket A (Admin-Testwerkzeug, Ringe, Orden, Startanimation) – zuerst prüfen, was an Ringen und Feiern schon da ist; Datenformat der Fortschritte nur mit Rückfrage ändern.

Stand: 30.10.2026 · **Version 0.3.5** (Zweig `falschzug`, Opus): Vergleich nach falschem Zug in Taktiktrainer und Buchübungen (`ui/trainer/useFalschzug.ts`, `Falschzugmeldung.tsx`). **Nächster Schritt:** Paket B (ein Knopf für Lernsammlung und Fehlerdatenbank im Rückblick, Vorschläge, Aufleuchten), dann A (Orden).

Stand: 30.10.2026 · **Version 0.3.4** (Zweig `wertung-bereich`, Opus, Übergabe aus der Ideensammlung): Paket C fertig, Wertung auf chess.com und FIDE als Bereich für jede Zeitart (`spiel/umrechnung.ts`, `ui/komponenten/fortschritt/wertungsmassstab.ts`). **Nächster Schritt:** Paket „Pfeile und Stellungsverlust nach falschem Zug in allen Trainern“, dann B (ein Knopf Lernsammlung/Fehlerdatenbank), dann A (Orden).

Stand: 26.10.2026 · **Version 0.3.3** (Zweig `claude/schach-app-ideas-ewtmcn`, Sonnet): Trainer „Kurzpläne“ (5 Minuten Wiederholungen, 15 Minuten Kurzplan, Taktik auf Zeit, Tagesaufgabe mit Serie; `training/kurzplaene.ts`, `ui/trainer/KurzplanBereich.tsx`, `ZeitrundeBereich.tsx`, `useFreieRunde.ts`) und Anzeige „Keine Fehlerneigung“ (`engine/eigenstufen.ts`); Testpunkte N1021 bis N1025. Der Ring „Trainer“ hat nun 18 statt 17. **Nächster Schritt:** Opus-Chats nach der Tabelle im Chat (A Ringe und Orden, B Lernsammlung und Fehlerdatenbank mit einem Knopf, E Wertungsumrechnung, F Wiki).

Stand: 26.10.2026 · **Version 0.3.2** (Zweig `claude/schach-app-ideas-ewtmcn`, Sonnet, Ideensammlung des Autors): Paket 0 (Nachsicht im Code, Antworten Q1-1 bis Q1-7 in `docs/AUFGABEN_AUTOR.md` Teil 2) und Paket 1 (kleine Korrekturen) fertig: doppelte Beschriftung „Eröffnung“ weg, Variantenknöpfe in einer Zeile mit Rückknopf, Zügeraten ohne Pfeile bei richtigem Zug, Reiter „Blinde Flecken“, Stift statt Knopf im Profil, Einstellungsreiter „Training“ samt „Erst selbst denken“-Schaltern und Selbstdenken-Karte entfernt (Format der Speicherdaten bleibt unverändert), Sicherheitsblick ohne Zug prüft den besten Kandidaten; Paket 2 (Oberfläche) fertig: Gegner und Farbe mit Zeichen, Bedenkzeit nach Zeitart in Zeilen, Motiv benennen als Auswahlliste; Testpunkte N1011 bis N1020. Paket 8 (Recherche, Ergebnis Q2-1 bis Q2-7) fertig. **Nächster Schritt (für spätere Sitzungen, Opus):** die in `docs/ENTSCHEIDUNGEN.md` unter „Beschlossen in der Ideensammlung“ festgehaltenen Punkte (Anzeige „Keine Fehlerneigung“, ein Knopf für Lernsammlung und Fehlerdatenbank, vier neue Trainingspläne), parallel in getrennten Chats. Offener Rest aus 0.3.2: `analyse/einschaetzung.ts` und `notiereEinschaetzung` sind ohne Aufrufer in der Oberfläche, `strenge` und `vorWerkzeugen` stehen nur noch im Datenformat.

Stand: 26.10.2026 · **Version 0.3.1** (Zweig `codepflege`, Bot-Chat, Opus): Codepflege nach `docs/codefuehrer/8-verbesserungen.md` abgeschlossen: ui/komponenten in 19 Themenordner, Messcode in engine/messung und spiel/messung, alle gegenseitigen Importe gelöst, rund 400 Dateiköpfe ohne Versionsgeschichte, alle Exporte kommentiert, 65 ungenutzte Texte gelöscht mit Test dagegen, zwei Prüfmessungen (beide ohne Änderungsbedarf). **Nächster Schritt:** Rückmeldung des Autors zu N1005 bis N1010; Restpunkte in 8-verbesserungen.md (Kommentare in erzeugten Tabellen) bei Gelegenheit.

Stand: 26.10.2026 nachts · **Version 0.2.145** (Zweig `menschliche-bots`, Bot-Chat, Opus): Blitz mit Maia mit nachgeprüfter Korrektur (Stufe 3 bis 7: −180, −175, −110, −125, −240; `engine/wahlkorrektur.ts`, KORREKTUR_MAIA), Klassisch mit und ohne Maia im Rauschen, keine Änderung; Testpunkt N1004. **Nächster Schritt:** Rückmeldung des Autors zum Nachtbericht und zu N990 bis N1004.

Stand: 26.10.2026 nachts · **Version 0.2.144** (Zweig `menschliche-bots`, Bot-Chat, Opus): Nachtarbeit nach Auftrag des Autors. Nachmessung (36 Partien je Bot), feste Gruppen zu je acht Bots nach der Zahl, Gruppen mit und ohne Maia neu gemessen, Zeitklassen geprüft (Blitz ohne Maia passt, Blitz mit Maia mit eigener Korrektur `KORREKTUR_MAIA`), Gruppenbild als Kreis, Feuerwerk bei Freischaltung und vollem Ring, Sieges- und Niederlagenanimation, Maia-Hinweis beim ersten Bot, 32 einfachere Texte, Tour repariert, Befunde der Vorprüfung behoben; Testpunkte N990 bis N999, Nachtbericht oben in `docs/AUFGABEN_AUTOR.md`. **Nächster Schritt:** Nachprüfung `pruefung-blitz-{4,5,7}-maia2` auswerten; Klassisch (Zweige `pruefung-klassisch-N-{planc,maia}`) auswerten und bei Bedarf die Reihe `classical` in `engine/wahlkorrektur.ts` anpassen (0.2.145); Bericht der Vorprüfung N777 bis N989 einarbeiten.

Stand: 25.10.2026 nachts · **Version 0.2.143** (Zweig `menschliche-bots`, Bot-Chat, Opus): Maia-2 als Zusatzpaket (Einstellungen › Bots, etwa 96 MB, offline, ausschaltbar), Wahlmodell C, Plan C (ungenau, gezielte Prüfkandidaten, Patt, Charaktere neu), Neumessung in zwei Durchgängen mit zwei Zahlensätzen (`engine/zahlensatz.ts`), Neuling mit acht Bots (Frau Schulz, Lotte), Persönlichkeit mit fester Wertung; Testpunkte N983 bis N989. **Nächster Schritt:** Nachtarbeit nach Wunsch des Autors (Zeitklassen mit Maia, Nachmessung der Gruppen und Neulinge, Testliste vorprüfen, Teil 2 prüfen, Buchbefund-Texte), Bericht oben in `docs/AUFGABEN_AUTOR.md`.

Stand: 25.10.2026 abends · **Version 0.2.142** (auf main, Design-Chat, Opus): Partienliste neu (Seitenmarken mit König, Stern am Porträt, Löschen per Auswahl), „Deine Spielstärke“ mit drei Zeitarten, „Deine Wertung“ mit Erklärungen hinter dem Fragezeichen, doppelt so viele Porträt-Formen; Testpunkte N976 bis N982. **Nächster Schritt:** Rückmeldung des Autors; offen: CSP „Weg 1“, Antwort des Kalibrierungs-Chats.

Stand: 25.10.2026 abends · **Version 0.2.141** (Zweig `baukasten-mehr`, Design-Chat, Opus): Partienliste repariert (Gegnerporträts wieder klein), Porträt-Baukasten mit Vorschaubildern statt Ausklappmenüs und mehr Farben; Testpunkte N973 bis N975. **Nächster Schritt:** Rückmeldung des Autors; offen: CSP „Weg 1“, Antwort des Kalibrierungs-Chats.

Stand: 25.10.2026 abends · **Version 0.2.140** (Zweig `profilbild`, Design-Chat, Opus): Spielerprofil mit Namen und Porträt (Auswahl oder Baukasten aus DiceBear „Personas“), sichtbar in Profil, Partie, Partienliste und PGN; derselbe Baukasten für eigene Bots; Testpunkte N968 bis N972. **Nächster Schritt:** Rückmeldung des Autors; offen: CSP „Weg 1“, Antwort des Kalibrierungs-Chats.

Stand: 25.10.2026 abends · **Version 0.2.139** (Zweig `menschliche-bots`, Bot-Chat, Opus): Wünsche des Autors: „Deine Spielstärke“ wieder unter Spielen über dem Gegner (`ui/bildschirme/Spielen.tsx`), dritter Ring „Trainings erstmalig absolviert“ (`speicher/fortschritt.ts` `erstmalsTrainiert`, `Fortschrittsuebersicht.tsx`), Vorlagen für Fehler und Flecken als Auswahlliste wie beim Stil (`Vorlagenreihe` in `Fehlerprofil.tsx`). Maia-Vergleich läuft lokal (`/home/user/maia`, Ergebnis folgt in ENTSCHEIDUNGEN „Maia“); ONNX-Messung auf Zweig `maia-onnx`. **Nächster Schritt:** Maia-Ergebnis auswerten und dem Autor empfehlen, danach Plan C.

Stand: 25.10.2026 abends · **Version 0.2.138** (Zweig `spielen-aufgeraeumt`, Opus mit zwei Hilfsagenten): Ergänzungen des Autors: Stärke über den Reitern, Karte „Partie“, Kasten statt Sprechblase, Erklärtexte hinter Fragezeichen, Karten auf Kapitel- und Profilseite, Bot-Siege je Zeitart (Fortschritt, Porträt, Partienliste), Spielstärke in der Startleiste, goldener Punktrahmen; Testpunkte N955 bis N964. **Nächster Schritt:** Rückmeldung des Autors; offen: CSP „Weg 1“, Antwort des Kalibrierungs-Chats.

Stand: 25.10.2026 nachmittags · **Version 0.2.137** (Zweig `menschliche-bots`, Bot-Chat, Opus): Jeder Bot ist ein Mensch mit drei Wertungen. Blitz und Klassisch sind aus der Schnellschach-Zahl umgerechnet (`engine/zeitklassenabstand.ts`, Tabelle aus 871 364 Lichess-Profilen, `buch/arbeit/wertungsvergleich/`), und der Bot übergibt die umgerechnete Zahl an Wahlmodell (mit Korrektur je Stufe, `engine/wahlkorrektur.ts`), Zeitnot, Bedenkzeit und Praxisbuch. Gemessene Blitz/Klassisch-Tabellen aus 0.2.130 entfallen. Messfehler gefunden und behoben: Die Messspieler gaben dem Wahlmodell die Zeitklasse nicht mit (`engine/messspieler.testhilfe.ts`); Prüfmessung deshalb ab Runde 4 gültig (Rohdaten `buch/arbeit/zeitklassen/pruefung-0.2.131-r4`, `-r5`). **Nächster Schritt:** Maia-Vergleich an den Lichess-Stellungen (ENTSCHEIDUNGEN „Maia“), danach Plan C (Charaktere auf das vereinfachte Fehlerprofil aus 0.2.136, „ungenau“, gezielte Suche, eine Neumessung mit 10 bis 20 Chats).

Stand: 25.10.2026 spät · **Version 0.2.136** (Zweig `fehlerprofil-netz`, Opus): Fehlerprofil vereinfacht (Variante A) mit Spinnennetz für Fehler und Flecken (E1 bis E4), Feinregler, ein Höchstverlust für alle, Speicherweg für gestrichene Arten, hatZusatzfehler korrigiert; Testpunkte N950 bis N954. **Nächster Schritt:** Rückmeldung des Autors zu N940 bis N954; offen: CSP „Weg 1“, Antwort des Kalibrierungs-Chats.

Stand: 25.10.2026 spät · **Version 0.2.135** (Zweig `theoriezug`, Opus mit einem Hilfsagenten): Theoriezug statt Buchzug (Lichess-Liste mit Zugfolgen, Schema 2; Rückblick „Teil einer Eröffnung/eines Gambits“ mit aufklappbaren Namen; üblicher Anteil nachgemessen); Testpunkte N946 bis N949. **Nächster Schritt:** Variante A mit Spinnennetz (Zweig `fehlerprofil-netz`, E1 bis E4 freigegeben), dann 0.2.136.

Stand: 25.10.2026 spät · **Version 0.2.134** (Zweig `nutzung-nachtrag`, Opus): Profil statt Zahnrad in der Leiste (Wertung, Fortschritt, Partienliste aus „Spielen“), Einstellungen als eigene Seite unter Profil, Reiter neu: Brett, Bedienung, Anzeige, Training, Hilfe; Testpunkte N940 bis N945. Theoriezug statt Buchzug läuft als Hilfsagent (Zweig `theoriezug`). **Nächster Schritt:** Theoriezug zusammenführen und freigeben, dann Variante A mit Spinnennetz (E1 bis E4 freigegeben).

Stand: 25.10.2026 spät · **Version 0.2.133** (Zweig `nutzung-nachtrag`, Opus): Korrekturen des Autors (Porträt in der Partie statt in der Sprechblase, Zugmarke 10 % kleiner, PGN oben in der Auswertung, Spinnennetz im Dunkeln kräftiger); Testpunkte N936 bis N939. Vorschau „Fehler und Flecken als Spinnennetz“ (https://claude.ai/artifact/6SyUnKzB45ZCtFDgGtFHwV) wartet auf Freigabe E1 bis E4, Umsetzung zusammen mit Variante A. **Nächster Schritt:** Theoriezug statt Buchzug, Ordnung der Einstellungen, Profilseite (Wünsche des Autors vom 25.10.2026 spät).

# Fortschritt – Wiederaufsetzpunkt

Stand: 25.10.2026 spät · **Version 0.2.132** (Zweig `nutzungspruefung`, Opus mit zwei Hilfsagenten): Nutzungsprüfung nach Design, Bedienung, Verlässlichkeit und Tempo, Vertrauen und Recht (Artifact „Nutzungsprüfung“ https://claude.ai/artifact/SkEbgyv893PKa1vHt5PV2u). Freigegeben und umgesetzt: DS46 bis DS57, V1 bis V9, T1 bis T4 (T5 verworfen), dazu die Ergänzungen des Autors: Marken der Zugklassen in Zugliste und Brett, „Deine Züge“ nach Urteil gefärbt, größeres Porträt in der Sprechblase, Fehlerprofil als Säulen. Testpunkte N911 bis N935. 0.2.132: Startproblem-Knopf ohne onclick (GitHub-Lauf meldete einen CSP-Verstoß). **Offen:** Content Security Policy ist nur Report-Only; frühestens am 1.11.2026 scharf schalten, wenn kein Fehler gemeldet ist (`sicherheitsregelDatei` in vite.config.ts). **Nächster Schritt:** Rückmeldung des Autors zu N911 bis N935 (und weiter N900 bis N910) einarbeiten. Barrierefreiheit (Gruppe 3, etwa Tastaturbedienung des Brettes) und Lernen (Gruppe 4) aus der Prüfung sind zurückgestellt, bis der Autor sie anstößt.
Stand: 25.10.2026 nachts · **Version 0.2.130** (Zweig `menschliche-bots`, Bot-Chat, Opus): Kalibrierung Blitz und Klassisch abgeschlossen (R51). Zahlen je Zeitklasse in `engine/botstaerke-daten-blitz.ts` und `-klassisch.ts`, eingebunden in `engine/botstaerke-zeitklassen.ts`; Anzeige und Wertung nach der Uhr, Untergrenze 400. Sammeln mit `app/skripte/sammle-zeitklasse.sh`, Rohdaten lokal in `buch/arbeit/zeitklassen/`. Offen (würde das Spiel der vorgefertigten Bots ändern, also neu messen): Fehlerart „eingesperrte Figur“, Maia-Test gegen das Praxisbuch. **Nächster Schritt:** Rückmeldung des Autors zu N805 und N806.

Stand: 25.10.2026 · **Version 0.2.129** (Zweig `spielen-neu`, Design-Chat, Opus): Vorschläge DS38 bis DS45 nach Freigabe des Autors, angepasst an 0.2.128: Fehlerprofil mit Stufenschaltern, Vorlagen und Flecken-Kacheln (`ui/komponenten/fehlerprofil.ts`, `Fehlerprofil.tsx`, `Fleckenkacheln.tsx`), vier Reiter für eigene Stufe und eigene Bots (`GegnerReiter.tsx`), feste Startleiste (`Startleiste.tsx`), Bedenkzeit als Kacheln (`ZeitWahl.tsx`), Partieuhr mit Gegner, Farben für Stufe 9 und 10, Seitentitel der Einstellungen. Testpunkte N900 bis N910. **Nächster Schritt:** Rückmeldung des Autors zu N900 bis N910 einarbeiten.

Stand: 25.10.2026 nachts · **Version 0.2.128** (Zweig `menschliche-bots`, Bot-Chat, Opus, Auftrag des Autors für die Nacht): Praxisbuch (Bots eröffnen wie Menschen ihrer Stärke, `engine/praxisbuch.ts`, Daten `public/daten/praxisbuch.json` aus einem ganzen Lichess-Monat, Zähler lokal `buch/arbeit/praxisbuch/`), Stil-Mischung mit 50 bis 125 % im Spinnennetz (`engine/stile.ts`, `ui/komponenten/Stilnetz.tsx`), Fix in `skripte/gruppen-bots.mjs`. Prüfmessung mit und ohne Buch: +10 ± 12 Elo, Zahlen bleiben (ENTSCHEIDUNGEN „Prüfmessung Praxisbuch“). **Nächster Schritt:** Der Autor startet die zehn Kalibrier-Chats (Prompt in `docs/MESSUNG_ZEITKLASSEN.md`); danach Auswertung hier.

Stand: 24.10.2026 spätabends · **Version 0.2.126** (Zweig `menschliche-bots`, Bot-Chat, Opus): Startbild aus dem Cover, Stil eigener Gegner als Spinnennetz, Regler auf menschlichen Quantilen mit Menschlichkeitsanzeige, Gruppenmodus gemessen (`engine/gruppenstaerke-daten.ts`). Offen: Kalibrierung Blitz und Klassisch (zehn Chats), danach 0.2.127. **Nächster Schritt:** Abschnitt „Endgültiger Bot-Satz“, Zeile „Nächster Schritt (Koordinierungschat)“.

Stand: 24.10.2026 abends · **Version 0.2.125** (Zweig `menschliche-bots`, Fable, Bot-Chat): endgültiger Bot-Satz mit 78 Bots in zehn Gruppen (`engine/gegnerliste1.ts`, `gegnerliste2.ts`, Archiv, Messnamen, neue Charaktersätze), Gruppenmodus je Stufe (`engine/gruppe.ts`, `gruppenwahl.ts`, Mehrheit, Los bei Gleichstand), Wertung je Zeitklasse mit „vorläufig“ und Phasenkurve (`spiel/wertung.ts`), Schriftgröße in den Einstellungen, Website an den Buchstand angeglichen, Zeitklassen wie bei Lichess (30+20 ist Klassisch), Messwerkzeuge je Zeitklasse (`skripte/messe-zeitklasse.sh`, `docs/MESSUNG_ZEITKLASSEN.md`). Offen: Kalibrierung Blitz und Klassisch in zehn Chats, Messung der Gruppen. **Nächster Schritt:** siehe Abschnitt „Endgültiger Bot-Satz“ (Zeile „Nächster Schritt (Koordinierungschat)“).

Stand: 24.10.2026 nachts · **Version 0.2.127** (P1, Opus, eigenständig nach dem Wunsch des Autors): main 0.2.126 eingemischt; P8 Teil B (Touren Spielen und Partie mit Auswertung, `tour/touren.ts`, Testpunkt N769); P6 abgeschlossen (R25: Trainer und Lichess-Eröffnungsliste englisch, N747); R26 Abschluss (AUFGABEN_AUTOR bereinigt). Damit ist die Arbeitsliste R1 bis R57 abgearbeitet. **Nächster Schritt:** Rückmeldungen des Autors zu den Testpunkten und Rückfragen einarbeiten; Ergänzungen zum Dashboard nach Wunsch (PLAN_DASHBOARD.md). Davor: Stand: 24.10.2026 mittags · **Version 0.2.124, R57 Dashboard** (P1, Opus, auf Wunsch des Autors vor dem Bot-Chat nach main; der Bot-Chat nimmt 0.2.125): Worker `app/worker/` (Meldungen `/api/melden` mit Drossel, Prüfberichte `/api/bericht`, Dashboard-Schnittstellen `/api/admin/*` mit eigener Prüfung des Access-Zeichens, D1 `svga-admin`, täglich aufräumen, Wochenmail), Seite `/admin/` (`app/admin/`, `src/admin/`), Wartungslauf `.github/workflows/wartung.yml` mit `pipeline/wartung`, `version.json`, „Fehler melden“ als Formular, „Fehler im Buch melden“ an jeder Abbildung, Absturzbericht in der Fehlergrenze, Datenschutzerklärung ergänzt, Werkzeug-Links unter den Übungen der Trainingsseiten (`inhalte/de/werkzeuglinks.json`, `src/startseite/werkzeuglinks.ts`). Offen: Turnstile nur bei Spam (DB2). **Nächster Schritt:** ersten Lauf „Wartung“ auswerten (DB1 erledigt); R26 Abschluss nach 0.2.126 (Bot-Chat); P8 Teil B erst, wenn das Fenster „Eigene Bots“ fertig ist. Davor: 24.10.2026 nachts · **Version 0.2.123** (P1, Opus): Bereich Spielen ohne Kalibrierung fertig: R54 Partienliste mit „Filter“ und „Sortieren“ (Variante A), R28 Bot mit Porträt als Titel, R27 „Art des Gegners“ direkt über „Partie beginnen“, R51 Anzeigeteil (Zeitklasse aus der Bedenkzeit in Liste und Filter, gewertet nur mit Uhr, 60 + 0; `spiel/zeitklasse.ts`), R24 Bot bleibt nach dem Buch in der Familie der Lichess-Liste (`schach/eroeffnungsfamilie.ts`). Offen: R26 Abschluss, P8 Teil B (Touren für Spielen, im Chat P8). Davor 0.2.122: neue Auswertung R55/R56 (Umschalter Weiß/Schwarz, Fehler und Patzer eingeklappt, Ring und Balken, Zugklassen als Bullet-Diagramm mit vorläufiger Vergleichstabelle `spiel/zugklassenvergleich.ts`, Zoom und Fingerfahren der Kurve). Davor 0.2.121: P8 App-Tour Teil A eingemischt (Toursymbol, Rundgang, 32 Touren), Aufgabenseite erkennt Paketrückfragen wie P8-1. Davor 0.2.120: Startanimation 2,5 s bei jedem Start, abschaltbar (Wunsch des Autors, P2-A); R32 Spielstärke nur aus gewerteten Partien, Haken bleibt; Werkzeug-Befunde aus P4 behoben. R51 macht der Bot-Chat (Teil F seines Restplans), R24, R27, R28, P8 und R26 nach der Kalibrierung. Davor 0.2.119: P2 fertig eingemischt (R39 Startanimation, R40 zwei Spalten ab 5 : 4, R53), dazu P4 Trainerinhalte (R50 Falle oder Köder, R48 Planbilanz, R47 Endspieltrainer, R49 Strukturerkenner; Fable) und die letzten P6-Anpassungen. Davor 0.2.118: R15 bis R23 und R33 dazu P2 (R35–R38, R29), P3 (R41–R44), P5 (R30, R31, R45, R46) und P6 (R25, englische Buchdaten in der App eingeschaltet) eingemischt; nach main gebracht, obwohl die Bot-Kalibrierung noch läuft (Wunsch des Autors, sie dauert noch Stunden). Davor: Zweig `weiter-ohne-autor`: R15 bis R23 fertig (Aufklapplisten, Zahleneingabe, Ortsmarken der Trainingsseiten, Urteil der Engine nach der Einschätzung, Denkroutine am Brett, Faktorenbilanz mit Waagen, Musterlösungen geprüft, Partienliste mit Symbolfiltern, PGN-Import); main 0.2.117 (zehn Stufen, Format 6) am 23.10.2026 eingemischt. **Nächster Schritt:** Arbeitsplan der Pakete P1 ff. unten („Arbeitsplan ab 23.10.2026“). Davor: 22.10.2026 · **Version 0.2.117** (Zweig `menschliche-bots`, nach main übernommen): menschliche Zusatzfehler der Bots (Lichess-Daten, `engine/menschenwahl.ts`, `pipeline/menschenprofil/`), Bedenkzeit, sichtbare Wartezeit ±10 %, Notmodus mit Vorzügen (`spiel/notmodus.ts`, `ui/komponenten/botzug.ts`), 3+2 und 3+0, **zehn Stufen** (Grundschicht `engine/grundschicht.ts`, geeicht: 250, 400, 715, 1050, 1350, 1700, 2140, 2440, 2700, 2970), Speicherformat 6 (`speicher/stufenskala.ts`), 64 Bots in Gruppen 1–10 nach gemessener Zahl (5 bis 8 je Gruppe, `engine/botgruppe.ts`), Spaß-Bots 430–1180, Abzug der Zusatzfehler je Stufe und Uhrabzug (3+0 −265, 10+0 −100, mit Zuschlag 0) in `engine/botstaerke-daten.ts` (Messung `buch/arbeit/botelo3`, nur lokal; Auswertung mit `BOTELO_ORDNER=../buch/arbeit/botelo3 npx vitest run --config vitest.messung.config.ts src/engine/botstaerke.messung.ts`). Testpunkte N620–N627 in AUFGABEN_AUTOR. Bekannt: Der Oberflächentest „Alle Daten löschen“ ist in der Cloud-Umgebung unzuverlässig (auch auf main 2 von 5 Läufen rot), in GitHub Actions grün. **Nächster Schritt:** Rückmeldung des Autors zu N620–N627 abwarten; offene Arbeitsliste R15 ff. (siehe unten). Davor: 19.10.2026 · **Version 0.2.116**, Arbeitsliste R1 bis R26 begonnen (Opus: R1 Aufgabenliste geleert, CLAUDE.md V2; R2 „KI“ statt „Claude“; R3 bis R8 Texte, Reiter Training, Leiste nur Symbole, Bots nach Stärke, Stufennamen; R9 bis R11 Aufklapper mit Erklärung, Zeichen der Zielbilanz; R12 Klappen Spielhilfen und Eröffnung; R13 Buchzitate englisch, Englisch in 1.0; R14 Aufgabe wiederholen; Nächstes: R15); davor 0.2.115, Buchbefunde ins Buch übernommen (Opus: B6, B7, B8, ZF4, D2 im Buch-Repository auf Zweig `claude/funny-bardeen-e7wpzs`, Daten von Kapitel 3, 8 und 12 neu gebaut, Werkzeugkasten-Seite angepasst, D1 erledigt; Nächstes: Autor übernimmt den Buchzweig nach `main`); davor 0.2.114, Buchbefunde nachgeprüft und Links in Kapitel 12 getestet (Opus, nur Aufgabenliste: B6 neu bewertet, B7 ergänzt, neuer Befund B8 schachtraining.de, ZF4 nachgeprüft; Formulierungsvorschläge an den Autor im Chat); davor 0.2.113, Lektorat, Einzahl und Mehrzahl, Lizenzseite, Vorprüfung der Testliste (Opus, Zweig `weiter-ohne-autor`: `tZahl()` für 1 und 0, Texte in de und en lektoriert, Fehler N402 „Du übersieht“ behoben, Erklärung der Wertung berichtigt, Lizenztexte der npm-Pakete aus dem Build, Quellcode als Link, 26 Testpunkte gestrichen und zehn gekürzt, Buchbefund B7 Lichess-Adresse; Nächstes: Antworten des Autors); davor 0.2.112, Hinweise je Gerät und Kleinkram ohne Autor (Hinweis für zu alte Geräte, Sieben-Tage-Hinweis in Safari, Test „jede Abbildungsnummer öffnet“, robots.txt und sitemap.xml, Sicherheits-Kopfzeilen, Spielen.tsx unter 400 Zeilen, CLAUDE.md zu Cloudflare); davor 0.2.111, Datenschutz und Impressum ergänzt (Lücken aus einem e-recht24-Scan), Cloudflare Web Analytics im Dashboard abgeschaltet, Test gegen fremde Adressen (Opus, Zweig `datenschutz-luecken`); davor 0.2.110 App-Symbol knackiger (Opus, Zweig `symbol-knackig`: mehr Kontrast, etwas Sättigung und Schärfe, dunklerer Rand, 180 und 192 Pixel in voller Farbtiefe; Nächstes: N490); davor 0.2.109, Bot-Gruppen ohne Überschneidung (Opus, Zweig `bot-gruppen`: acht Bots tauschen paarweise die Gruppe der Gegnerwahl, `engine/botgruppe.ts`, ohne neue Messung; Nächstes: N585); davor 0.2.108, Version 1.0 vorbereitet, nicht veröffentlicht (Opus, Zweig `ap17-vorbereitung`: Abnahmeliste `docs/ABNAHME_1.0.md`, Bau `npm run build:veroeffentlichung` ohne Aufgabenseite und englische Vorschau, Datenprüfung `--veroeffentlichung` gegen Entwürfe, Rückfragen V1 bis V6; Nächstes: Antworten des Autors, endgültiges Buch); davor 0.2.107, Testpunkte 0.2.98 bis 0.2.101 vorgeprüft (Opus, Zweig `testpunkte-vorpruefen`: 27 Punkte mit der gebauten App geprüft und gestrichen, N460 überholt, sieben gekürzt geblieben; „1 Zug“ in der Partienliste; Nächstes: Version 1.0 vorbereiten); davor 0.2.106, Farbabstimmung DS30 bis DS37 (Opus, Zweig `farbabstimmung`: Porträts ohne eingebauten Hintergrund, helles Navy im hellen Modus; Haken und Regler in App-Farben; Zahlkreise und Stufenmarken im Dunkeln mit Rand; Rahmen der Bedienelemente 3:1; App-Symbol aus dem goldenen Springer des Covers; vom Autor freigegeben; Nächstes: N483 bis N489); davor 0.2.105, kurze Partien zählen für die Wertung (Opus, Zweig `wertung-kurze-partien`: Die Elo-Wertung verlangt keine Schätzung des Gegners mehr, dessen Zahl seit 0.2.85 fest ist; seit 0.2.103 fielen schnelle Siege gegen Spaß-Bots sonst heraus; Nächstes: N584); davor 0.2.104, englische Fassung als Vorschau (Opus, Zweig `englisch`: en.json mit allen Texten außer 27 Buchzitaten, englische Notation überall, Zahlen und Daten nach der Sprache, Kürzel am Brett in der Sprachdatei, Buchdaten weiter deutsch; Nächstes: N409, Rückfragen EN1 bis EN3); davor 0.2.103, Spielstärke nur bis zur Entscheidung der Partie (Opus, Zweig `genauigkeit-bis-entscheidung`, Wunsch des Autors: Züge nach dem Punkt, ab dem eine Seite dauerhaft mindestens 90 % Gewinnchance hat, zählen nicht mehr für Spielstärke und Urteilswort; Kurven Genauigkeit → Spielstärke an 600 neu gesammelten Partien neu geeicht, Bot-Zahlen über die Anker um 212 tiefer, Bots selbst unverändert; Nächstes: N580 bis N583; GE1 vom Autor mit „so lassen“ entschieden); davor 0.2.102, Uhr beim Verlassen sofort gesichert (Opus, Zweig `uhr-sichern`, N180: angehaltener Uhrstand zusätzlich synchron im Gerätespeicher, weil ein Neuladen das Schreiben in IndexedDB abbricht; Nächstes: englische Fassung, Zweig `englisch`); davor 0.2.101, Symbolsprache DS19 bis DS29 (Opus, Zweig `symbolsprache`: Stufenmarken in Gürtelfarben, ein Aufklappzeichen, Pfeil für Weiter, Zeichen an Knöpfen und Überschriften, Ergebnismarke, Phasenzeichen, Fortschritt an der Kapitelnummer, Werkzeugzeichen, Glossar nach Buchstaben; vom Autor freigegeben; Nächstes: N475 bis N482); davor 0.2.100, Porträtwahl mit Vorschaubildern (Opus, Zweig `portraet-bildauswahl`: Aufklappmenü mit allen 30 Porträts nach Altersgruppen statt Auswahlmenü ohne Bilder; Nächstes: N469); davor 0.2.99, Wünsche des Autors vom 19.10.2026 morgens (Opus, Zweig `spielen-sammlung-nachschlagen`: Spielhilfen über „Partie beginnen“, Porträts für eigene Bots, Stern für besiegte Bots, Partienliste mit Porträt, Filter und Löschen, Zeichen für Warum-Fragen in der Kapitelübersicht mit Fortschritt, Nachschlagen mit Steckbriefen und Werkzeugen; Nächstes: N468 bis N474); davor 0.2.98, Design-Überprüfung (Opus, Zweig `design-ueberarbeitung`: alle 18 Vorschläge DS1 bis DS18 vom Autor angenommen, Schrift folgt dem Gerät, Querformat und Tablet mit Brett links, beschriftete Brettsymbole, Tippflächen 44 px; Nächstes: N450 bis N467); davor 0.2.97, Datenlauf mit dem Buchstand vom 17.10.2026 (`schachbuch-quellen` 931597a; Opus, Zweig `buchstand-neu`: an allen 765 Abbildungen Stellung, Pfeile, Felder, Unterschrift und Nummern unverändert; geändert nur die Literaturnummern in vier Glossareinträgen ([12]→[14], [10]→[11], [13]→[15], [14]→[16]), Zeilenangaben der Fundstellen und die Prüfsummen, die seit dem Nachtrag der Klartextzüge (0.2.94) nicht neu gerechnet waren; Nächstes: Rückmeldung des Autors); davor 0.2.96, konstruierte Zugfolgen und Tablebase (Opus, Zweig `zugfolgen-konstruiert`: 29 Partien ab der Grundstellung zu Abbildungen ohne Zugfolge, Status „konstruiert“ mit Hinweis in der App, Einordnung aller 67 in `inhalte/de/konstruktion.json`, Tablebase-Prüfung der Endspiele; Nächstes: Rückfragen ZF1 bis ZF4, Abb. 7.24 offen); davor 0.2.95, Befunde aus dem Durchprüfen der Aufgabenliste behoben: „Zurück zu den Aufgaben“ führt wieder zum Punkt, Pfeil und Figur bei Hinweis 2 und 3 im Endspieltrainer, „..“ nach „Warum?“, Uhranzeige nach dem Hintergrund, Einzahl, Abbildung beim Zug ausführen, kein Satz über Enginefehler bei Partien zu zweit (Opus, Zweig `aufgaben-zurueck`; Aufgabenliste entlastet auf Zweig `claude/aufgabenliste-entlasten-6y3tgp`); davor 0.2.94 Technik für die englische Fassung (Chat E, Opus, Zweig `sprache-technik`: Sprachwahl nach Gerät, `<html lang>`, Buchdaten je Sprache, Lizenztexte in de.json, Klartextzüge der Unterschriften in der Pipeline); davor 0.2.93 Lernsammlung (Chat E, Opus, Zweig `lernsammlung`: eigene Stellungen mit Plan und Notiz aus Abbildung, Partie und Trainer, nach Eröffnung geordnet, Abfrage, PGN für Lichess-Studien, Nutzerdaten Format 5); davor 0.2.92 Ziehen per Wischen (Chat E, Opus, Zweig `ziehen-wischen`: Figuren mit Finger oder Maus ziehen, nur auf ziehbaren Figuren, abschaltbar in den Einstellungen); davor 0.2.91 Endspiel-Kurzübungen (Quadrat, Opposition, Schlüsselfelder, Erkennungsbild-Quiz; `training/endspieldrills.ts`, `ui/trainer/Drillaufgabe.tsx`), Referenzergebnisse aller Werkzeuge (`src/analyse/__referenz__/werkzeuge.txt`), `speicher/partienLesen.ts` abgetrennt (Opus, Chat A, Zweig `nacht-stabilitaet`; Nächstes: Rückmeldung des Autors zu N400 bis N408 und NA1); davor 0.2.90 Nachtarbeit Chat A (Opus, Zweig `nacht-stabilitaet`: Engine-Tests mit fester Tiefe 16, axe auf Spielen/Partie/Auswertung/Trainern/Dunkelmodus, 360 px, `/training/*` ohne Zwischenspeicher; Uhr 10+0 im 30-Minuten-Plan; Gewinnchance im Zugurteil und in der Falle; Gabel mit Figurennamen; Sicherung teilen; Kontrast am Bewertungsbalken; „Erst selbst denken“ auch vor Werkzeugen (Einstellung, Voreinstellung aus, NA1); Wiederholung für Struktur und Endspiel; Trefferzahl bei Zug erraten und Planstand in den Nutzerdaten); davor 0.2.89 gleich große Kacheln in der Gegnerwahl (Opus, Zweig `kacheln-gleich`: Spalten minmax(0, 1fr), Namen brechen um; Nächstes wie bei 0.2.88); davor 0.2.88 Spaß-Bots und Zahlen über 2200 (Opus, Zweig `spass-bots`: Gruppe „Zum Spaß“ mit Fritzi, Onkel Willi, Tante Trude, Bruno, etwa 600 bis 1100, Zufallszüge 60/38/25/15 %; Stufe 5 bis 8 mit der Zahl der Elo-Leiter statt „über 2200“; Nächstes: N335 des Autors, dann S24 Namen der Stufen); davor 0.2.87 Rückmeldung zu 0.2.86 (Opus, Zweig `rueckmeldung-0.2.86`: „Genauigkeit wie“ nur in der Auswertung als Segmentleiste mit Fragezeichen, „App“ statt „Mittelweg“, Tabellen ohne Überlauf, Trainer-Knopf als Symbol, Holz und Material eine Gruppe; Nächstes: Rückmeldung zu N336 bis N346); davor 0.2.86, Auswertung, Werkzeuge und Training übersichtlicher (Opus, Zweig `auswertung-ausbau`: Gewinnchance statt Bauern im Rückblick, „schlägt nicht zurück“, Nebenzweige „Besser war“ und „So wird der Fehler bestraft“, Engine-Wachhund gegen hängende Auswertung, Symbole und Genauigkeitsschalter in der Auswertung, Werkzeugkarten ohne „Mehr“, Werkzeugleiste scrollbar mit Symbolen, Partie-beginnen oben, Bot-Stufen aufklappbar, Trainingsseite mit Symbolen; Nächstes: Rückmeldung des Autors zu N336 bis N343); davor 0.2.85, Elo-Zahl der Bots (Opus, Zweig `bot-elo`, S23: Elo-Leiter aus 806 Partien, verankert an Stufe 1 bis 3 gegen sich selbst über „Deine Spielstärke“, Anker ab 83 % Genauigkeit gesättigt; Bereich je Stufe, Zahl je Bot, „über 2200“ als Grenze, feste Gegnerwertung in der Elo-Wertung; Stufe 3 schwächer, weil sie Stufe 4 ebenbürtig war; Nächstes: Test N335 des Autors abwarten, dann S24 Stufen 1 bis 4 schwächer und alle Bots neu messen); davor 0.2.84 neue Bretter nach der Auswahl des Autors (Opus, Zweig `bretter`: Farben Braun, Blau, Sand, Koralle, Lavendel, Nacht; „Holz“ heißt jetzt „Ahorn & Nussbaum“; Materialbretter Intarsie, Holz klassisch, Marmor grün von Lichess unter AGPL; goldener Rahmen der gewählten Kachel im Dunkelmodus; Nächstes: S23 Elo je Bot-Stufe nach Rücksprache mit dem anderen Chat); davor 0.2.83 Genauigkeit und Spielstärke neu geeicht und eingebaut (Opus, Zweig `eichung`: je 300 Partien von chess.com und Lichess mit Tiefe 18 nachgerechnet; Schalter „Genauigkeit wie“ Lichess/Mittelweg/nahe chess.com, Spielstärke als Mitte zweier Kurven mit Spanne, Karte „Deine Spielstärke“ über zehn Partien, Auswertung mit Tiefe 18; Nächstes: S23 Elo je Bot-Stufe, sobald die Bot-Messung Züge speichert); davor 0.2.82 Rückmeldung zu 0.2.80 (blinde Flecken bei eigener Stufe, Abschnitte eingeklappt mit Pfeil, Reiter nur waagerecht, Engine als Symbol am Brett) und neun neue Figurensätze aus der Auswahl des Autors (Opus, Zweig `layout-nachtrag`; Nächstes: Eichung Punkt 6, Bericht zu Schritt c an den Autor); davor 0.2.81 alle 64 Bots mit korrigiertem Stil gemessen und eingestellt (Opus, Zweig `werkzeuge-textarbeit`: Regeln gegen endloses Nachjustieren, zwei Stichproben je Grenzfall, höchstens eine Anpassung je Bot, ab Stufe 5 Vergleich mit der Stufe darunter; elf Bots gegenüber 0.2.67 geändert, Ergebnis in ENTSCHEIDUNGEN „Messung aller 64 Bots“; Saat-Verschiebung `MESSUNG_SAAT_AB` für zweite Stichproben); davor 0.2.80 Layout nach dem Wunsch des Autors: Einstellungen mit Reitern, Vorschau, Ringen und Erklärungen hinter Fragezeichen; Kapitelseiten mit „Training und Übungen“ in einer Karte, Abhaken über der Galerie und aufklappbaren Abschnitten; Spielen mit drei Gegnerkategorien und Engine-Knopf in der Partie statt der Hinweise; absichtliche Fehler nur für die eigene Stufe (S22) (Opus, Zweig `layout-einstellungen`; Nächstes: Eichung Punkt 6 weiter); davor 0.2.79 Plan „Genauigkeit und Spielstärke neu eichen“ festgehalten (Opus, Nächster Schritt Punkt 6); davor 0.2.78 Stil-Fehler behoben: Der Stil wählte nahe am besten Zug der Engine statt am Zug der Stufe, Bots mit Stil waren dadurch in den Stufen 1 bis 4 fast so stark wie die Engine; jetzt Bezug auf den Zug der Stufe, Anpassungen gegen „zu stark“ aus 0.2.74 bis 0.2.76 zurückgenommen (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: 53 Bots mit korrigiertem Stil neu messen, Liste in `buch/arbeit` bzw. ENTSCHEIDUNGEN „Messung aller 64 Bots“, Ausreißer anpassen); davor 0.2.77 Messfehler behoben: Paarungen wurden am ersten Bindestrich getrennt, 25 Bots mit Bindestrich waren falsch gemessen; Frau Berger und Frau Ortega zurückgenommen, Yara mit Fleck „ruhig“ (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: die 25 Bots neu messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.76 Bot-Messung Stufen 1 bis 6: Greta, Paul, Hanna und Elif nachgebessert, Leon, Ayşe und Sophie bleiben als Stärkste ihrer Stufe (verlieren gegen die nächsthöhere; benachbarte reine Stufen trennen 10 : 0) (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: Matteo, Ben und die Stufen 7 und 8 messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.75 Aufgabenseite in der App (Opus, Zweig `autor-aufgaben`: `docs/AUFGABEN_AUTOR.md` als Seite nach drei Sekunden Druck aufs Zahnrad, Links, Haken, Notizen, Text für den Chat); davor 0.2.74 Messung aller 64 Bots, Stufen 1 bis 5 vollständig: zwölf zu starke und vier zu schwache Bots über Phasenstufe und teure Fehlerart angepasst (Fable, Zweig `werkzeuge-textarbeit`; Stufen 6 bis 8 laufen noch, Nächstes: deren Ergebnis auswerten und in ENTSCHEIDUNGEN nachtragen); davor 0.2.73 Lichess-Aufgaben im Training geprüft (angeschlossen), Lizenzen ergänzt, X5 nach Regel 9 (Opus, Zweig `lichess-lizenzen`); davor 0.2.72 Spielbewertung an sieben chess.com-Partien des Autors geeicht (Fable, Zweig `werkzeuge-textarbeit`: neue Stützstellen Genauigkeit → Spielstärke, etwa 500 Punkte tiefer, Abweichung zu chess.com im Mittel 0; Urteilswort je Phase als farbige Marke; Mittelspiel nach Taktik und Strategie getrennt, Regel des Sicherheitsblicks; Messlauf `messen:vergleich`); davor 0.2.71 30-Minuten-Plan (Opus, Zweig `dreissig-minuten`, AP 13 Stufe 3: geführte Einheit mit Uhr, Tag A und B im Wechsel, Bereiche des Studientags; damit alle Trainer spielbar); davor 0.2.70 Abweichungsmodus (Opus, Zweig `abweichung`, AP 13 Stufe 3: die Engine verlässt das Buch, der Leser antwortet, Bewertung und Einschätzung); davor 0.2.69 Planbilanz-Übung (Opus, Zweig `planbilanz`, AP 13 Stufe 3: Planfragen mit Antwortauswahl, LAP, Wettrennen); davor 0.2.68 Werkzeugabweichungen aus der Textarbeit geprüft (Fable, Zweig `werkzeuge-textarbeit`: neun von zwölf Gruppen waren erledigt, Isolani-Besitzer in der Richtung und Sonderfall 6. Reihe aus Verteidigersicht umgesetzt, Zeit-Zählhilfe als Buchbefund B6); davor 0.2.67 64 Gegner mit Porträts (Fable, Zweig `bots-galerie`: acht Bots je Stufe mit Stil, Fehlerliste und blinden Flecken, Porträts aus DiceBear „Personas“, Gegnerwahl als Porträtgitter mit Sprechblase, Messung je Bot); davor 0.2.66 Denkroutine-Trainer (Opus, Zweig `denkroutine`, AP 13 Stufe 3: eine Minute, zwei Kandidaten mit stärkster Antwort, Vergleich mit der Engine); davor 0.2.65 Fehlerdatenbank (Opus, Zweig `fehlerdatenbank`, AP 13 Stufe 3: Einträge mit Stellung, Satz und Fehlerart der Gesamt-Checkliste, Auswertung je Woche, Trainer-Vorschlag, Knopf im Rückblick; Nutzerdaten Format 4); davor 0.2.64 Leerfälle der Werkzeugkarten (Opus, Zweig `leerfaelle`, U12: ein Satz statt leerer Befunde, kein doppelter Satz; Schicht `ui/werkzeuge/leerfall.ts`); davor 0.2.63 Datenschutz: E-Mail-Weiterleitung an goneo (Opus); davor 0.2.62 Impressum und Datenschutz mit den Angaben des Autors (E1, E2 erledigt); davor 0.2.61 Rückmeldung des Autors zu 0.2.56 (Opus, Zweig `rueckmeldung-0.2.56`: S9 gewertete Partie ohne Rücknahme und Spielhilfen, S12 nur Stellungen mit möglichen Umwandlungen (Stockfish beendet sich sonst), S13 Stil-Toleranz 0,3 mit Hinweis, S17 Phase der Buchstellungen nach dem Glossar mit „rochiert haben“ aus den Buchzügen, U5 Sonderzüge an Abb. 0.12 bis 0.19, W5 Strukturerkenner mit starken Feldern zuerst, W9 Urteil der Faktorenbilanz des Buches, W10 Warum-Fragen im Repertoire-Trainer, W12 Engine-Vergleich beim Zugerraten; X, S, R, W und U bis auf X5 und U12 erledigt; Befund D2 Glossar gegen Steckbriefe); davor 0.2.60 Abhakliste der Fehlerarten (Fable, Zweig `fehlerarten-abhakliste`, Rest aus S7: Karte „Absichtliche Fehler der Engine“ in den Einstellungen, Vorliebe `erlaubteFehlerarten`, Schnitt mit der Liste der vorgefertigten Gegner beim Anlegen einer Partie); davor 0.2.59 Brillant zweiter Schritt (Fable, Zweig `brillant-annehmbar`: Opfer nur, wenn der Gegner die Figur legal nehmen kann; gezogene Figur zählt auch schon angegriffen; Opfererkennung in `engine/opfer.ts`; Prüfstand 59 von 100 bei 19 Fehlalarmen); davor 0.2.58 Anmerkungen des Autors vom Abend (Fable, Zweig `oberflaeche-toene`: Töne für Schach, Matt, Remis und Warnung; roter Hinweis und Satz bei gesperrter Figur; Schlagring statt Punkt; Figurensatz „Holz“ jetzt Merida; Stern für gewertete Partien); davor 0.2.57 blinde Flecken vollständig (Fable, Zweig `blinde-flecken-2`: Röntgen, Zwischenzug, Grundreihe; Blindheit auch gegenüber gegnerischen Zügen dieser Art; Messung mit allen Flecken); davor 0.2.56 Engine-Variante im Rückblick (Fable, Zweig `rueckblick-variante`, Empfehlung R5: Hauptvariante je Stellung gespeichert, Rückblickkarte „Danach etwa …“); davor 0.2.55 Nachlesen im Buch zu allen Rückfragen (Opus: X1 9.23/9.41, X2 9.42, X4, C1, C2, C5, T1, U6, W6/T5, W11, E3 umgesetzt; S17, C3, W5, U5, D1 beim Autor); davor 0.2.54 Brillant am Prüfstand von chess.com (Fable, Zweig `opfer-pruefstand`: Opfer ab Netto 1, nur die gezogene Figur darf vorher schon angegriffen sein, brillant nur bei gutem Stand danach, nicht aus dem Schach, zweitbester nicht ohnehin gewinnend; 100 Brillant-Züge aus chess.com-Partien als lokaler Prüfstand); davor 0.2.53 Studien lösen und Zug erraten (Opus, AP 13 Stufe 3: Zugfolgen aus Kapitel 10 und 11, Rückfragen W11, W12); davor 0.2.52 Stufen 1 bis 3 menschlicher (Fable, Zweig `stufen-menschlich`, Empfehlung R4: Tiefengrenze statt Skill Level 0, gewichtete Zugwahl mit Temperatur, Fehlerneigung nach Lage, Strähne und Tagesform; Stufen neu gemessen); davor 0.2.51 Vergleich mit chess.com an drei Partien (Fable: Abtausch ist kein Opfer mehr, „stark“ nur vor klarem Gewinn, S18 Spielstärke aus der Genauigkeit, T4 Fallen aus Kapitel 2 und 3, in entschiedener Stellung „?!“ erst ab drei Bauern und kein „!“, 2 s Rechenzeit während der Partie; neue Regel 9 in CLAUDE.md: Empfehlungen gleich umsetzen); davor 0.2.50 Genauigkeit wie bei chess.com (Fable, Zweig `auswertung-chesscom`: Genauigkeit wie bei Lichess aus gewichtetem und harmonischem Mittel, „verpasst“ vor „patzer“, „bester“ nur der Zug der Engine, Platzhalter in der Zeile „Zeichen“ behoben; Rechentiefe war nicht die Ursache); davor 0.2.49 Endspieltrainer (Fable, Zweig `endspieltrainer`: 78 Buchstellungen aus Kapitel 8 und 9 mit Stockfish geprüft, gegen die Engine gewinnen oder Remis halten, Kippen erkannt, gestufte Hilfen); davor 0.2.48 Zielbilanz-Übung, Faktorenbilanz- und Repertoire-Trainer (Opus, AP 13, Buchstellungen und Zugfolgen der Kapitel 2 und 3, Lösung aus den Werkzeugen und dem Buch); davor 0.2.47 Empfehlungen vorab umgesetzt (Opus: S9 Rücknahme ungewertet, K5 kein „??“ bei klarem Gewinn, R3 „Geschätzte Spielstärke“, C8 kein Minderheitsangriff gegen vorgerückten Kandidaten, T1 gleich gute Engine-Züge in vier Übungen, U9 Wiederholung für Taktik und Falle; Widerspruch des Autors genügt); davor 0.2.46 Bots mit Persönlichkeit (Fable: blinde Flecken als Zugarten, die ein Gegner nicht sieht; 18 vorgefertigte Gegner mit eigener Fehlerliste und blinden Flecken; Stufen je Phase verborgen; blinde Flecken auch für eigene Gegner); davor 0.2.45 AP 13 Teil 3 (Opus): Taktiktrainer, „Falle oder Köder“ und Strukturerkenner auf Fables Trainerdaten, Hinweis „Nur dieser Zug“ bei Übungen, Empfehlungen zu allen offenen Rückfragen in `docs/AUFGABEN_AUTOR.md`; davor Lesart der Phase: Mittelspiel, sobald eine Seite entwickelt ist oder das Material ungleich ist; „Bauern entscheiden“ nur bei Freibauer oder wenig Material; Erklärung am Phasenwechsel im Rückblick (Befund S17: Abb. 11.4); davor 0.2.43 „M“ und „E“ in der Zugliste, Zusatzregel „Zug 15“ gestrichen; davor 0.2.42 Ergänzungen des Autors vom Abend (Fable: Wertung nur aus der Grundstellung, Wertung zurücksetzen, eigene Gegner mit Fehlerarten und Spielstil, Wertungskurve je Phase); davor 0.2.41 Spielen nach den Wünschen des Autors vom Nachmittag (Fable: zwölf vorgefertigte Gegner, Mensch gegen Mensch, Spielhilfen zuschaltbar, Partienkachel mit Ergebnis und Stärke beider Seiten, Wertung nach Elo mit Kurve in den Einstellungen, Zusatzregeln für die Phase, Stellungseditor); davor 0.2.40 Spielen nach den Ideen des Autors (Fable: Zugklassen wie bei chess.com, Phasen in Kurve und Spielstärke, Auswertung im Hintergrund, Stufe je Phase, Fehlerprofile je Phase); davor 0.2.39 Rückmeldung zum Nachtest bis N174 (Fable, Zweig `rueckmeldung-0.2.39`: Figurensätze, Nummernsprung, Werkzeugtexte, Rückblick-Karte mit Erklärung, „!“, Spielstärke, Eröffnung wählen) und die Trainerdaten (Fable, Zweig `trainerdaten`, zusammengeführt); davor 0.2.38 H Rückblick nach der Partie (Zweig `rueckblick`); 0.2.37 AP 13 Teil 1 und 2: Übungen des Buches lösen, Wiederholung, erste Trainer (Opus, Zweig `nacht-ap13`; davor 0.2.36 AP 11 Kalibrierung (Fable), 0.2.35 neuer Buchstand, 0.2.34 erster Stand im öffentlichen Repository `dobili/SvGa_Public`) · Nächstes: Nachtest N182 bis N200, Rückfragen U1 bis U11 in `docs/AUFGABEN_AUTOR.md`; Trainerdaten von Fable zusammenführen · Die ganze ältere Arbeitsgeschichte (Prüfhilfen, Berichte, Archiv) liegt im früheren privaten Repository des Autors
Stand: 24.10.2026 nachts · **Version 0.2.123** (P1, Opus): Bereich Spielen ohne Kalibrierung fertig: R54 Partienliste mit „Filter“ und „Sortieren“ (Variante A), R28 Bot mit Porträt als Titel, R27 „Art des Gegners“ direkt über „Partie beginnen“, R51 Anzeigeteil (Zeitklasse aus der Bedenkzeit in Liste und Filter, gewertet nur mit Uhr, 60 + 0; `spiel/zeitklasse.ts`), R24 Bot bleibt nach dem Buch in der Familie der Lichess-Liste (`schach/eroeffnungsfamilie.ts`). Offen: R26 Abschluss, P8 Teil B (Touren für Spielen, im Chat P8). Davor 0.2.122: neue Auswertung R55/R56 (Umschalter Weiß/Schwarz, Fehler und Patzer eingeklappt, Ring und Balken, Zugklassen als Bullet-Diagramm mit vorläufiger Vergleichstabelle `spiel/zugklassenvergleich.ts`, Zoom und Fingerfahren der Kurve). Davor 0.2.124: P8 App-Tour Teil A eingemischt (Toursymbol, Rundgang, 32 Touren), Aufgabenseite erkennt Paketrückfragen wie P8-1. Davor 0.2.120: Startanimation 2,5 s bei jedem Start, abschaltbar (Wunsch des Autors, P2-A); R32 Spielstärke nur aus gewerteten Partien, Haken bleibt; Werkzeug-Befunde aus P4 behoben. R51 macht der Bot-Chat (Teil F seines Restplans), R24, R27, R28, P8 und R26 nach der Kalibrierung. Davor 0.2.119: P2 fertig eingemischt (R39 Startanimation, R40 zwei Spalten ab 5 : 4, R53), dazu P4 Trainerinhalte (R50 Falle oder Köder, R48 Planbilanz, R47 Endspieltrainer, R49 Strukturerkenner; Fable) und die letzten P6-Anpassungen. Davor 0.2.118: R15 bis R23 und R33 dazu P2 (R35–R38, R29), P3 (R41–R44), P5 (R30, R31, R45, R46) und P6 (R25, englische Buchdaten in der App eingeschaltet) eingemischt; nach main gebracht, obwohl die Bot-Kalibrierung noch läuft (Wunsch des Autors, sie dauert noch Stunden). Davor: Zweig `weiter-ohne-autor`: R15 bis R23 fertig (Aufklapplisten, Zahleneingabe, Ortsmarken der Trainingsseiten, Urteil der Engine nach der Einschätzung, Denkroutine am Brett, Faktorenbilanz mit Waagen, Musterlösungen geprüft, Partienliste mit Symbolfiltern, PGN-Import); main 0.2.117 (zehn Stufen, Format 6) am 23.10.2026 eingemischt. **Nächster Schritt:** Arbeitsplan der Pakete P1 ff. unten („Arbeitsplan ab 23.10.2026“). Davor: 22.10.2026 · **Version 0.2.117** (Zweig `menschliche-bots`, nach main übernommen): menschliche Zusatzfehler der Bots (Lichess-Daten, `engine/menschenwahl.ts`, `pipeline/menschenprofil/`), Bedenkzeit, sichtbare Wartezeit ±10 %, Notmodus mit Vorzügen (`spiel/notmodus.ts`, `ui/komponenten/botzug.ts`), 3+2 und 3+0, **zehn Stufen** (Grundschicht `engine/grundschicht.ts`, geeicht: 250, 400, 715, 1050, 1350, 1700, 2140, 2440, 2700, 2970), Speicherformat 6 (`speicher/stufenskala.ts`), 64 Bots in Gruppen 1–10 nach gemessener Zahl (5 bis 8 je Gruppe, `engine/botgruppe.ts`), Spaß-Bots 430–1180, Abzug der Zusatzfehler je Stufe und Uhrabzug (3+0 −265, 10+0 −100, mit Zuschlag 0) in `engine/botstaerke-daten.ts` (Messung `buch/arbeit/botelo3`, nur lokal; Auswertung mit `BOTELO_ORDNER=../buch/arbeit/botelo3 npx vitest run --config vitest.messung.config.ts src/engine/botstaerke.messung.ts`). Testpunkte N620–N627 in AUFGABEN_AUTOR. Bekannt: Der Oberflächentest „Alle Daten löschen“ ist in der Cloud-Umgebung unzuverlässig (auch auf main 2 von 5 Läufen rot), in GitHub Actions grün. **Nächster Schritt:** Rückmeldung des Autors zu N620–N627 abwarten; offene Arbeitsliste R15 ff. (siehe unten). Davor: 19.10.2026 · **Version 0.2.116**, Arbeitsliste R1 bis R26 begonnen (Opus: R1 Aufgabenliste geleert, CLAUDE.md V2; R2 „KI“ statt „Claude“; R3 bis R8 Texte, Reiter Training, Leiste nur Symbole, Bots nach Stärke, Stufennamen; R9 bis R11 Aufklapper mit Erklärung, Zeichen der Zielbilanz; R12 Klappen Spielhilfen und Eröffnung; R13 Buchzitate englisch, Englisch in 1.0; R14 Aufgabe wiederholen; Nächstes: R15); davor 0.2.115, Buchbefunde ins Buch übernommen (Opus: B6, B7, B8, ZF4, D2 im Buch-Repository auf Zweig `claude/funny-bardeen-e7wpzs`, Daten von Kapitel 3, 8 und 12 neu gebaut, Werkzeugkasten-Seite angepasst, D1 erledigt; Nächstes: Autor übernimmt den Buchzweig nach `main`); davor 0.2.114, Buchbefunde nachgeprüft und Links in Kapitel 12 getestet (Opus, nur Aufgabenliste: B6 neu bewertet, B7 ergänzt, neuer Befund B8 schachtraining.de, ZF4 nachgeprüft; Formulierungsvorschläge an den Autor im Chat); davor 0.2.113, Lektorat, Einzahl und Mehrzahl, Lizenzseite, Vorprüfung der Testliste (Opus, Zweig `weiter-ohne-autor`: `tZahl()` für 1 und 0, Texte in de und en lektoriert, Fehler N402 „Du übersieht“ behoben, Erklärung der Wertung berichtigt, Lizenztexte der npm-Pakete aus dem Build, Quellcode als Link, 26 Testpunkte gestrichen und zehn gekürzt, Buchbefund B7 Lichess-Adresse; Nächstes: Antworten des Autors); davor 0.2.112, Hinweise je Gerät und Kleinkram ohne Autor (Hinweis für zu alte Geräte, Sieben-Tage-Hinweis in Safari, Test „jede Abbildungsnummer öffnet“, robots.txt und sitemap.xml, Sicherheits-Kopfzeilen, Spielen.tsx unter 400 Zeilen, CLAUDE.md zu Cloudflare); davor 0.2.111, Datenschutz und Impressum ergänzt (Lücken aus einem e-recht24-Scan), Cloudflare Web Analytics im Dashboard abgeschaltet, Test gegen fremde Adressen (Opus, Zweig `datenschutz-luecken`); davor 0.2.110 App-Symbol knackiger (Opus, Zweig `symbol-knackig`: mehr Kontrast, etwas Sättigung und Schärfe, dunklerer Rand, 180 und 192 Pixel in voller Farbtiefe; Nächstes: N490); davor 0.2.109, Bot-Gruppen ohne Überschneidung (Opus, Zweig `bot-gruppen`: acht Bots tauschen paarweise die Gruppe der Gegnerwahl, `engine/botgruppe.ts`, ohne neue Messung; Nächstes: N585); davor 0.2.108, Version 1.0 vorbereitet, nicht veröffentlicht (Opus, Zweig `ap17-vorbereitung`: Abnahmeliste `docs/ABNAHME_1.0.md`, Bau `npm run build:veroeffentlichung` ohne Aufgabenseite und englische Vorschau, Datenprüfung `--veroeffentlichung` gegen Entwürfe, Rückfragen V1 bis V6; Nächstes: Antworten des Autors, endgültiges Buch); davor 0.2.107, Testpunkte 0.2.98 bis 0.2.101 vorgeprüft (Opus, Zweig `testpunkte-vorpruefen`: 27 Punkte mit der gebauten App geprüft und gestrichen, N460 überholt, sieben gekürzt geblieben; „1 Zug“ in der Partienliste; Nächstes: Version 1.0 vorbereiten); davor 0.2.106, Farbabstimmung DS30 bis DS37 (Opus, Zweig `farbabstimmung`: Porträts ohne eingebauten Hintergrund, helles Navy im hellen Modus; Haken und Regler in App-Farben; Zahlkreise und Stufenmarken im Dunkeln mit Rand; Rahmen der Bedienelemente 3:1; App-Symbol aus dem goldenen Springer des Covers; vom Autor freigegeben; Nächstes: N483 bis N489); davor 0.2.105, kurze Partien zählen für die Wertung (Opus, Zweig `wertung-kurze-partien`: Die Elo-Wertung verlangt keine Schätzung des Gegners mehr, dessen Zahl seit 0.2.85 fest ist; seit 0.2.103 fielen schnelle Siege gegen Spaß-Bots sonst heraus; Nächstes: N584); davor 0.2.104, englische Fassung als Vorschau (Opus, Zweig `englisch`: en.json mit allen Texten außer 27 Buchzitaten, englische Notation überall, Zahlen und Daten nach der Sprache, Kürzel am Brett in der Sprachdatei, Buchdaten weiter deutsch; Nächstes: N409, Rückfragen EN1 bis EN3); davor 0.2.103, Spielstärke nur bis zur Entscheidung der Partie (Opus, Zweig `genauigkeit-bis-entscheidung`, Wunsch des Autors: Züge nach dem Punkt, ab dem eine Seite dauerhaft mindestens 90 % Gewinnchance hat, zählen nicht mehr für Spielstärke und Urteilswort; Kurven Genauigkeit → Spielstärke an 600 neu gesammelten Partien neu geeicht, Bot-Zahlen über die Anker um 212 tiefer, Bots selbst unverändert; Nächstes: N580 bis N583; GE1 vom Autor mit „so lassen“ entschieden); davor 0.2.102, Uhr beim Verlassen sofort gesichert (Opus, Zweig `uhr-sichern`, N180: angehaltener Uhrstand zusätzlich synchron im Gerätespeicher, weil ein Neuladen das Schreiben in IndexedDB abbricht; Nächstes: englische Fassung, Zweig `englisch`); davor 0.2.101, Symbolsprache DS19 bis DS29 (Opus, Zweig `symbolsprache`: Stufenmarken in Gürtelfarben, ein Aufklappzeichen, Pfeil für Weiter, Zeichen an Knöpfen und Überschriften, Ergebnismarke, Phasenzeichen, Fortschritt an der Kapitelnummer, Werkzeugzeichen, Glossar nach Buchstaben; vom Autor freigegeben; Nächstes: N475 bis N482); davor 0.2.100, Porträtwahl mit Vorschaubildern (Opus, Zweig `portraet-bildauswahl`: Aufklappmenü mit allen 30 Porträts nach Altersgruppen statt Auswahlmenü ohne Bilder; Nächstes: N469); davor 0.2.99, Wünsche des Autors vom 19.10.2026 morgens (Opus, Zweig `spielen-sammlung-nachschlagen`: Spielhilfen über „Partie beginnen“, Porträts für eigene Bots, Stern für besiegte Bots, Partienliste mit Porträt, Filter und Löschen, Zeichen für Warum-Fragen in der Kapitelübersicht mit Fortschritt, Nachschlagen mit Steckbriefen und Werkzeugen; Nächstes: N468 bis N474); davor 0.2.98, Design-Überprüfung (Opus, Zweig `design-ueberarbeitung`: alle 18 Vorschläge DS1 bis DS18 vom Autor angenommen, Schrift folgt dem Gerät, Querformat und Tablet mit Brett links, beschriftete Brettsymbole, Tippflächen 44 px; Nächstes: N450 bis N467); davor 0.2.97, Datenlauf mit dem Buchstand vom 17.10.2026 (`schachbuch-quellen` 931597a; Opus, Zweig `buchstand-neu`: an allen 765 Abbildungen Stellung, Pfeile, Felder, Unterschrift und Nummern unverändert; geändert nur die Literaturnummern in vier Glossareinträgen ([12]→[14], [10]→[11], [13]→[15], [14]→[16]), Zeilenangaben der Fundstellen und die Prüfsummen, die seit dem Nachtrag der Klartextzüge (0.2.94) nicht neu gerechnet waren; Nächstes: Rückmeldung des Autors); davor 0.2.96, konstruierte Zugfolgen und Tablebase (Opus, Zweig `zugfolgen-konstruiert`: 29 Partien ab der Grundstellung zu Abbildungen ohne Zugfolge, Status „konstruiert“ mit Hinweis in der App, Einordnung aller 67 in `inhalte/de/konstruktion.json`, Tablebase-Prüfung der Endspiele; Nächstes: Rückfragen ZF1 bis ZF4, Abb. 7.24 offen); davor 0.2.95, Befunde aus dem Durchprüfen der Aufgabenliste behoben: „Zurück zu den Aufgaben“ führt wieder zum Punkt, Pfeil und Figur bei Hinweis 2 und 3 im Endspieltrainer, „..“ nach „Warum?“, Uhranzeige nach dem Hintergrund, Einzahl, Abbildung beim Zug ausführen, kein Satz über Enginefehler bei Partien zu zweit (Opus, Zweig `aufgaben-zurueck`; Aufgabenliste entlastet auf Zweig `claude/aufgabenliste-entlasten-6y3tgp`); davor 0.2.94 Technik für die englische Fassung (Chat E, Opus, Zweig `sprache-technik`: Sprachwahl nach Gerät, `<html lang>`, Buchdaten je Sprache, Lizenztexte in de.json, Klartextzüge der Unterschriften in der Pipeline); davor 0.2.93 Lernsammlung (Chat E, Opus, Zweig `lernsammlung`: eigene Stellungen mit Plan und Notiz aus Abbildung, Partie und Trainer, nach Eröffnung geordnet, Abfrage, PGN für Lichess-Studien, Nutzerdaten Format 5); davor 0.2.92 Ziehen per Wischen (Chat E, Opus, Zweig `ziehen-wischen`: Figuren mit Finger oder Maus ziehen, nur auf ziehbaren Figuren, abschaltbar in den Einstellungen); davor 0.2.91 Endspiel-Kurzübungen (Quadrat, Opposition, Schlüsselfelder, Erkennungsbild-Quiz; `training/endspieldrills.ts`, `ui/trainer/Drillaufgabe.tsx`), Referenzergebnisse aller Werkzeuge (`src/analyse/__referenz__/werkzeuge.txt`), `speicher/partienLesen.ts` abgetrennt (Opus, Chat A, Zweig `nacht-stabilitaet`; Nächstes: Rückmeldung des Autors zu N400 bis N408 und NA1); davor 0.2.90 Nachtarbeit Chat A (Opus, Zweig `nacht-stabilitaet`: Engine-Tests mit fester Tiefe 16, axe auf Spielen/Partie/Auswertung/Trainern/Dunkelmodus, 360 px, `/training/*` ohne Zwischenspeicher; Uhr 10+0 im 30-Minuten-Plan; Gewinnchance im Zugurteil und in der Falle; Gabel mit Figurennamen; Sicherung teilen; Kontrast am Bewertungsbalken; „Erst selbst denken“ auch vor Werkzeugen (Einstellung, Voreinstellung aus, NA1); Wiederholung für Struktur und Endspiel; Trefferzahl bei Zug erraten und Planstand in den Nutzerdaten); davor 0.2.89 gleich große Kacheln in der Gegnerwahl (Opus, Zweig `kacheln-gleich`: Spalten minmax(0, 1fr), Namen brechen um; Nächstes wie bei 0.2.88); davor 0.2.88 Spaß-Bots und Zahlen über 2200 (Opus, Zweig `spass-bots`: Gruppe „Zum Spaß“ mit Fritzi, Onkel Willi, Tante Trude, Bruno, etwa 600 bis 1100, Zufallszüge 60/38/25/15 %; Stufe 5 bis 8 mit der Zahl der Elo-Leiter statt „über 2200“; Nächstes: N335 des Autors, dann S24 Namen der Stufen); davor 0.2.87 Rückmeldung zu 0.2.86 (Opus, Zweig `rueckmeldung-0.2.86`: „Genauigkeit wie“ nur in der Auswertung als Segmentleiste mit Fragezeichen, „App“ statt „Mittelweg“, Tabellen ohne Überlauf, Trainer-Knopf als Symbol, Holz und Material eine Gruppe; Nächstes: Rückmeldung zu N336 bis N346); davor 0.2.86, Auswertung, Werkzeuge und Training übersichtlicher (Opus, Zweig `auswertung-ausbau`: Gewinnchance statt Bauern im Rückblick, „schlägt nicht zurück“, Nebenzweige „Besser war“ und „So wird der Fehler bestraft“, Engine-Wachhund gegen hängende Auswertung, Symbole und Genauigkeitsschalter in der Auswertung, Werkzeugkarten ohne „Mehr“, Werkzeugleiste scrollbar mit Symbolen, Partie-beginnen oben, Bot-Stufen aufklappbar, Trainingsseite mit Symbolen; Nächstes: Rückmeldung des Autors zu N336 bis N343); davor 0.2.85, Elo-Zahl der Bots (Opus, Zweig `bot-elo`, S23: Elo-Leiter aus 806 Partien, verankert an Stufe 1 bis 3 gegen sich selbst über „Deine Spielstärke“, Anker ab 83 % Genauigkeit gesättigt; Bereich je Stufe, Zahl je Bot, „über 2200“ als Grenze, feste Gegnerwertung in der Elo-Wertung; Stufe 3 schwächer, weil sie Stufe 4 ebenbürtig war; Nächstes: Test N335 des Autors abwarten, dann S24 Stufen 1 bis 4 schwächer und alle Bots neu messen); davor 0.2.84 neue Bretter nach der Auswahl des Autors (Opus, Zweig `bretter`: Farben Braun, Blau, Sand, Koralle, Lavendel, Nacht; „Holz“ heißt jetzt „Ahorn & Nussbaum“; Materialbretter Intarsie, Holz klassisch, Marmor grün von Lichess unter AGPL; goldener Rahmen der gewählten Kachel im Dunkelmodus; Nächstes: S23 Elo je Bot-Stufe nach Rücksprache mit dem anderen Chat); davor 0.2.83 Genauigkeit und Spielstärke neu geeicht und eingebaut (Opus, Zweig `eichung`: je 300 Partien von chess.com und Lichess mit Tiefe 18 nachgerechnet; Schalter „Genauigkeit wie“ Lichess/Mittelweg/nahe chess.com, Spielstärke als Mitte zweier Kurven mit Spanne, Karte „Deine Spielstärke“ über zehn Partien, Auswertung mit Tiefe 18; Nächstes: S23 Elo je Bot-Stufe, sobald die Bot-Messung Züge speichert); davor 0.2.82 Rückmeldung zu 0.2.80 (blinde Flecken bei eigener Stufe, Abschnitte eingeklappt mit Pfeil, Reiter nur waagerecht, Engine als Symbol am Brett) und neun neue Figurensätze aus der Auswahl des Autors (Opus, Zweig `layout-nachtrag`; Nächstes: Eichung Punkt 6, Bericht zu Schritt c an den Autor); davor 0.2.81 alle 64 Bots mit korrigiertem Stil gemessen und eingestellt (Opus, Zweig `werkzeuge-textarbeit`: Regeln gegen endloses Nachjustieren, zwei Stichproben je Grenzfall, höchstens eine Anpassung je Bot, ab Stufe 5 Vergleich mit der Stufe darunter; elf Bots gegenüber 0.2.67 geändert, Ergebnis in ENTSCHEIDUNGEN „Messung aller 64 Bots“; Saat-Verschiebung `MESSUNG_SAAT_AB` für zweite Stichproben); davor 0.2.80 Layout nach dem Wunsch des Autors: Einstellungen mit Reitern, Vorschau, Ringen und Erklärungen hinter Fragezeichen; Kapitelseiten mit „Training und Übungen“ in einer Karte, Abhaken über der Galerie und aufklappbaren Abschnitten; Spielen mit drei Gegnerkategorien und Engine-Knopf in der Partie statt der Hinweise; absichtliche Fehler nur für die eigene Stufe (S22) (Opus, Zweig `layout-einstellungen`; Nächstes: Eichung Punkt 6 weiter); davor 0.2.79 Plan „Genauigkeit und Spielstärke neu eichen“ festgehalten (Opus, Nächster Schritt Punkt 6); davor 0.2.78 Stil-Fehler behoben: Der Stil wählte nahe am besten Zug der Engine statt am Zug der Stufe, Bots mit Stil waren dadurch in den Stufen 1 bis 4 fast so stark wie die Engine; jetzt Bezug auf den Zug der Stufe, Anpassungen gegen „zu stark“ aus 0.2.74 bis 0.2.76 zurückgenommen (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: 53 Bots mit korrigiertem Stil neu messen, Liste in `buch/arbeit` bzw. ENTSCHEIDUNGEN „Messung aller 64 Bots“, Ausreißer anpassen); davor 0.2.77 Messfehler behoben: Paarungen wurden am ersten Bindestrich getrennt, 25 Bots mit Bindestrich waren falsch gemessen; Frau Berger und Frau Ortega zurückgenommen, Yara mit Fleck „ruhig“ (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: die 25 Bots neu messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.76 Bot-Messung Stufen 1 bis 6: Greta, Paul, Hanna und Elif nachgebessert, Leon, Ayşe und Sophie bleiben als Stärkste ihrer Stufe (verlieren gegen die nächsthöhere; benachbarte reine Stufen trennen 10 : 0) (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: Matteo, Ben und die Stufen 7 und 8 messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.75 Aufgabenseite in der App (Opus, Zweig `autor-aufgaben`: `docs/AUFGABEN_AUTOR.md` als Seite nach drei Sekunden Druck aufs Zahnrad, Links, Haken, Notizen, Text für den Chat); davor 0.2.74 Messung aller 64 Bots, Stufen 1 bis 5 vollständig: zwölf zu starke und vier zu schwache Bots über Phasenstufe und teure Fehlerart angepasst (Fable, Zweig `werkzeuge-textarbeit`; Stufen 6 bis 8 laufen noch, Nächstes: deren Ergebnis auswerten und in ENTSCHEIDUNGEN nachtragen); davor 0.2.73 Lichess-Aufgaben im Training geprüft (angeschlossen), Lizenzen ergänzt, X5 nach Regel 9 (Opus, Zweig `lichess-lizenzen`); davor 0.2.72 Spielbewertung an sieben chess.com-Partien des Autors geeicht (Fable, Zweig `werkzeuge-textarbeit`: neue Stützstellen Genauigkeit → Spielstärke, etwa 500 Punkte tiefer, Abweichung zu chess.com im Mittel 0; Urteilswort je Phase als farbige Marke; Mittelspiel nach Taktik und Strategie getrennt, Regel des Sicherheitsblicks; Messlauf `messen:vergleich`); davor 0.2.71 30-Minuten-Plan (Opus, Zweig `dreissig-minuten`, AP 13 Stufe 3: geführte Einheit mit Uhr, Tag A und B im Wechsel, Bereiche des Studientags; damit alle Trainer spielbar); davor 0.2.70 Abweichungsmodus (Opus, Zweig `abweichung`, AP 13 Stufe 3: die Engine verlässt das Buch, der Leser antwortet, Bewertung und Einschätzung); davor 0.2.69 Planbilanz-Übung (Opus, Zweig `planbilanz`, AP 13 Stufe 3: Planfragen mit Antwortauswahl, LAP, Wettrennen); davor 0.2.68 Werkzeugabweichungen aus der Textarbeit geprüft (Fable, Zweig `werkzeuge-textarbeit`: neun von zwölf Gruppen waren erledigt, Isolani-Besitzer in der Richtung und Sonderfall 6. Reihe aus Verteidigersicht umgesetzt, Zeit-Zählhilfe als Buchbefund B6); davor 0.2.67 64 Gegner mit Porträts (Fable, Zweig `bots-galerie`: acht Bots je Stufe mit Stil, Fehlerliste und blinden Flecken, Porträts aus DiceBear „Personas“, Gegnerwahl als Porträtgitter mit Sprechblase, Messung je Bot); davor 0.2.66 Denkroutine-Trainer (Opus, Zweig `denkroutine`, AP 13 Stufe 3: eine Minute, zwei Kandidaten mit stärkster Antwort, Vergleich mit der Engine); davor 0.2.65 Fehlerdatenbank (Opus, Zweig `fehlerdatenbank`, AP 13 Stufe 3: Einträge mit Stellung, Satz und Fehlerart der Gesamt-Checkliste, Auswertung je Woche, Trainer-Vorschlag, Knopf im Rückblick; Nutzerdaten Format 4); davor 0.2.64 Leerfälle der Werkzeugkarten (Opus, Zweig `leerfaelle`, U12: ein Satz statt leerer Befunde, kein doppelter Satz; Schicht `ui/werkzeuge/leerfall.ts`); davor 0.2.63 Datenschutz: E-Mail-Weiterleitung an goneo (Opus); davor 0.2.62 Impressum und Datenschutz mit den Angaben des Autors (E1, E2 erledigt); davor 0.2.61 Rückmeldung des Autors zu 0.2.56 (Opus, Zweig `rueckmeldung-0.2.56`: S9 gewertete Partie ohne Rücknahme und Spielhilfen, S12 nur Stellungen mit möglichen Umwandlungen (Stockfish beendet sich sonst), S13 Stil-Toleranz 0,3 mit Hinweis, S17 Phase der Buchstellungen nach dem Glossar mit „rochiert haben“ aus den Buchzügen, U5 Sonderzüge an Abb. 0.12 bis 0.19, W5 Strukturerkenner mit starken Feldern zuerst, W9 Urteil der Faktorenbilanz des Buches, W10 Warum-Fragen im Repertoire-Trainer, W12 Engine-Vergleich beim Zugerraten; X, S, R, W und U bis auf X5 und U12 erledigt; Befund D2 Glossar gegen Steckbriefe); davor 0.2.60 Abhakliste der Fehlerarten (Fable, Zweig `fehlerarten-abhakliste`, Rest aus S7: Karte „Absichtliche Fehler der Engine“ in den Einstellungen, Vorliebe `erlaubteFehlerarten`, Schnitt mit der Liste der vorgefertigten Gegner beim Anlegen einer Partie); davor 0.2.59 Brillant zweiter Schritt (Fable, Zweig `brillant-annehmbar`: Opfer nur, wenn der Gegner die Figur legal nehmen kann; gezogene Figur zählt auch schon angegriffen; Opfererkennung in `engine/opfer.ts`; Prüfstand 59 von 100 bei 19 Fehlalarmen); davor 0.2.58 Anmerkungen des Autors vom Abend (Fable, Zweig `oberflaeche-toene`: Töne für Schach, Matt, Remis und Warnung; roter Hinweis und Satz bei gesperrter Figur; Schlagring statt Punkt; Figurensatz „Holz“ jetzt Merida; Stern für gewertete Partien); davor 0.2.57 blinde Flecken vollständig (Fable, Zweig `blinde-flecken-2`: Röntgen, Zwischenzug, Grundreihe; Blindheit auch gegenüber gegnerischen Zügen dieser Art; Messung mit allen Flecken); davor 0.2.56 Engine-Variante im Rückblick (Fable, Zweig `rueckblick-variante`, Empfehlung R5: Hauptvariante je Stellung gespeichert, Rückblickkarte „Danach etwa …“); davor 0.2.55 Nachlesen im Buch zu allen Rückfragen (Opus: X1 9.23/9.41, X2 9.42, X4, C1, C2, C5, T1, U6, W6/T5, W11, E3 umgesetzt; S17, C3, W5, U5, D1 beim Autor); davor 0.2.54 Brillant am Prüfstand von chess.com (Fable, Zweig `opfer-pruefstand`: Opfer ab Netto 1, nur die gezogene Figur darf vorher schon angegriffen sein, brillant nur bei gutem Stand danach, nicht aus dem Schach, zweitbester nicht ohnehin gewinnend; 100 Brillant-Züge aus chess.com-Partien als lokaler Prüfstand); davor 0.2.53 Studien lösen und Zug erraten (Opus, AP 13 Stufe 3: Zugfolgen aus Kapitel 10 und 11, Rückfragen W11, W12); davor 0.2.52 Stufen 1 bis 3 menschlicher (Fable, Zweig `stufen-menschlich`, Empfehlung R4: Tiefengrenze statt Skill Level 0, gewichtete Zugwahl mit Temperatur, Fehlerneigung nach Lage, Strähne und Tagesform; Stufen neu gemessen); davor 0.2.51 Vergleich mit chess.com an drei Partien (Fable: Abtausch ist kein Opfer mehr, „stark“ nur vor klarem Gewinn, S18 Spielstärke aus der Genauigkeit, T4 Fallen aus Kapitel 2 und 3, in entschiedener Stellung „?!“ erst ab drei Bauern und kein „!“, 2 s Rechenzeit während der Partie; neue Regel 9 in CLAUDE.md: Empfehlungen gleich umsetzen); davor 0.2.50 Genauigkeit wie bei chess.com (Fable, Zweig `auswertung-chesscom`: Genauigkeit wie bei Lichess aus gewichtetem und harmonischem Mittel, „verpasst“ vor „patzer“, „bester“ nur der Zug der Engine, Platzhalter in der Zeile „Zeichen“ behoben; Rechentiefe war nicht die Ursache); davor 0.2.49 Endspieltrainer (Fable, Zweig `endspieltrainer`: 78 Buchstellungen aus Kapitel 8 und 9 mit Stockfish geprüft, gegen die Engine gewinnen oder Remis halten, Kippen erkannt, gestufte Hilfen); davor 0.2.48 Zielbilanz-Übung, Faktorenbilanz- und Repertoire-Trainer (Opus, AP 13, Buchstellungen und Zugfolgen der Kapitel 2 und 3, Lösung aus den Werkzeugen und dem Buch); davor 0.2.47 Empfehlungen vorab umgesetzt (Opus: S9 Rücknahme ungewertet, K5 kein „??“ bei klarem Gewinn, R3 „Geschätzte Spielstärke“, C8 kein Minderheitsangriff gegen vorgerückten Kandidaten, T1 gleich gute Engine-Züge in vier Übungen, U9 Wiederholung für Taktik und Falle; Widerspruch des Autors genügt); davor 0.2.46 Bots mit Persönlichkeit (Fable: blinde Flecken als Zugarten, die ein Gegner nicht sieht; 18 vorgefertigte Gegner mit eigener Fehlerliste und blinden Flecken; Stufen je Phase verborgen; blinde Flecken auch für eigene Gegner); davor 0.2.45 AP 13 Teil 3 (Opus): Taktiktrainer, „Falle oder Köder“ und Strukturerkenner auf Fables Trainerdaten, Hinweis „Nur dieser Zug“ bei Übungen, Empfehlungen zu allen offenen Rückfragen in `docs/AUFGABEN_AUTOR.md`; davor Lesart der Phase: Mittelspiel, sobald eine Seite entwickelt ist oder das Material ungleich ist; „Bauern entscheiden“ nur bei Freibauer oder wenig Material; Erklärung am Phasenwechsel im Rückblick (Befund S17: Abb. 11.4); davor 0.2.43 „M“ und „E“ in der Zugliste, Zusatzregel „Zug 15“ gestrichen; davor 0.2.42 Ergänzungen des Autors vom Abend (Fable: Wertung nur aus der Grundstellung, Wertung zurücksetzen, eigene Gegner mit Fehlerarten und Spielstil, Wertungskurve je Phase); davor 0.2.41 Spielen nach den Wünschen des Autors vom Nachmittag (Fable: zwölf vorgefertigte Gegner, Mensch gegen Mensch, Spielhilfen zuschaltbar, Partienkachel mit Ergebnis und Stärke beider Seiten, Wertung nach Elo mit Kurve in den Einstellungen, Zusatzregeln für die Phase, Stellungseditor); davor 0.2.40 Spielen nach den Ideen des Autors (Fable: Zugklassen wie bei chess.com, Phasen in Kurve und Spielstärke, Auswertung im Hintergrund, Stufe je Phase, Fehlerprofile je Phase); davor 0.2.39 Rückmeldung zum Nachtest bis N174 (Fable, Zweig `rueckmeldung-0.2.39`: Figurensätze, Nummernsprung, Werkzeugtexte, Rückblick-Karte mit Erklärung, „!“, Spielstärke, Eröffnung wählen) und die Trainerdaten (Fable, Zweig `trainerdaten`, zusammengeführt); davor 0.2.38 H Rückblick nach der Partie (Zweig `rueckblick`); 0.2.37 AP 13 Teil 1 und 2: Übungen des Buches lösen, Wiederholung, erste Trainer (Opus, Zweig `nacht-ap13`; davor 0.2.36 AP 11 Kalibrierung (Fable), 0.2.35 neuer Buchstand, 0.2.34 erster Stand im öffentlichen Repository `dobili/SvGa_Public`) · Nächstes: Nachtest N182 bis N200, Rückfragen U1 bis U11 in `docs/AUFGABEN_AUTOR.md`; Trainerdaten von Fable zusammenführen · Die ganze ältere Arbeitsgeschichte (Prüfhilfen, Berichte, Archiv) liegt im früheren privaten Repository des Autors

Stand: 22.10.2026 · **Version 0.2.117** (Zweig `menschliche-bots`, nach main übernommen): menschliche Zusatzfehler der Bots (Lichess-Daten, `engine/menschenwahl.ts`, `pipeline/menschenprofil/`), Bedenkzeit, sichtbare Wartezeit ±10 %, Notmodus mit Vorzügen (`spiel/notmodus.ts`, `ui/komponenten/botzug.ts`), 3+2 und 3+0, **zehn Stufen** (Grundschicht `engine/grundschicht.ts`, geeicht: 250, 400, 715, 1050, 1350, 1700, 2140, 2440, 2700, 2970), Speicherformat 6 (`speicher/stufenskala.ts`), 64 Bots in Gruppen 1–10 nach gemessener Zahl (5 bis 8 je Gruppe, `engine/botgruppe.ts`), Spaß-Bots 430–1180, Abzug der Zusatzfehler je Stufe und Uhrabzug (3+0 −265, 10+0 −100, mit Zuschlag 0) in `engine/botstaerke-daten.ts` (Messung `buch/arbeit/botelo3`, nur lokal; Auswertung mit `BOTELO_ORDNER=../buch/arbeit/botelo3 npx vitest run --config vitest.messung.config.ts src/engine/botstaerke.messung.ts`). Testpunkte N620–N627 in AUFGABEN_AUTOR. Bekannt: Der Oberflächentest „Alle Daten löschen“ ist in der Cloud-Umgebung unzuverlässig (auch auf main 2 von 5 Läufen rot), in GitHub Actions grün. **Nächster Schritt (Plan „Bots, zweite Runde“, vom Autor am 22.10.2026 ganz freigegeben, inkl. Speicherumstellungen):** A Fehlerarten und blinde Flecken zu einer Liste zusammenführen (Engine, UI, Speicher); Erkennung nur, wenn das Motiv in der Widerlegung der Engine vorkommt und dem Gegner messbar gewinnt (Beispiele des Autors: 9… Df6 „Gabel Sd5“, 4. c4 „Gabel e5“ waren Fehlalarme), Stichprobe von 300 Fehlern prüfen. B/C Partien: `buch/arbeit/menschenprofil2` (Lichess 2026-09, Bullet/Blitz/Rapid/Classical, 120 je Band und Klasse, Namen und Engine-Fortsetzung je Kandidat), Analyse läuft (`analyse.sh`, `nachlauf.sh`); Spielervergleich Blitz/Schnellschach in `buch/arbeit/spielervergleich/spieler.json` (Lichess 2026-08, nur Kopfzeilen). Danach je Kategorie (ab 400, 800, 1200, 1600, 2000, 2200, 2400, 2600) × Phase × Zeitklasse: Fehlerraten, Raten je Art, Genauigkeit, Bedenkzeit; neue Fehlerarten aus ungeklärten Fehlern; Plausibilität (Vertrauensintervalle, Modell Elo × Phase × Zeitklasse, kleine Zellen zum Modell hin). D Spielstile (positionell, taktisch, universell, aggressiv, ggf. solide u. a.; ab welchem Band unterscheidbar), jeder Bot ein Stil. E Neueichung Schnellschach: Kategorien Spaß (4, extrem schwankend) und 8 Kategorien zu je 8 Bots, 4-fach Kandidaten (256 + 16), Stufen je Phase aus den Genauigkeitswerten. F Blitz (Ziel-Elo-Verlust aus dem Spielervergleich, erst Blitz-Fehlerraten, dann Stufen nachstellen) und 60 Minuten (Lichess-Klassisch, sonst Annahme); „ohne Uhr“ entfällt für gewertete Partien (Empfehlung: ungewertete Partien ab Abbildung dürfen ohne Uhr bleiben, Autor hat freigegeben), drei Einstellungssätze und Zahlen je Bot, Gruppen je Zeitklasse, „besiegt“-Symbol je Zeitklasse, Zeit in der Partienliste. Bullet nur auswerten. Aufteilung: Chat 1 A (Opus hoch), 2 B+C (Fable hoch), 3 D (Opus mittel), 4 E (Fable hoch), 5 F (Opus mittel bis hoch). Stand 22.10. abends: Analyse fertig (2612 Partien, Tabellen `buch/arbeit/menschenprofil2/tabellen.py` → tabellen.txt: Fehlerraten ≥0,5/1/3, Genauigkeit, Bedenkzeit je Kategorie × Phase × Zeitklasse, geglättet mit logistischem Modell). Spielervergleich (Lichess 2026-08, 36 Mio. Partien, Median Blitz − Schnellschach derselben Spieler je Schnellschach-Kategorie): 400 −11, 800 −121, 1200 −183, 1600 −161, 2000 −124, 2200 −100, 2400 −43; Klassisch − Schnellschach 400 +337 … 1600 +21 … 2400 −139 (Skalen der Zeitklassen sind verschoben: bei gleicher Zahl ist ein Rapid-Spieler unten schwächer als ein Blitz-Spieler). Fehlerarten werden erst nach Teil A (neue Erkennung, Fortsetzung ist gespeichert) ausgezählt. Bis der Autor wieder Opus hat (24.10.), nur Rechenarbeit in diesem Chat. Davor: 19.10.2026 · **Version 0.2.116**, Arbeitsliste R1 bis R26 begonnen (Opus: R1 Aufgabenliste geleert, CLAUDE.md V2; R2 „KI“ statt „Claude“; R3 bis R8 Texte, Reiter Training, Leiste nur Symbole, Bots nach Stärke, Stufennamen; R9 bis R11 Aufklapper mit Erklärung, Zeichen der Zielbilanz; R12 Klappen Spielhilfen und Eröffnung; R13 Buchzitate englisch, Englisch in 1.0; R14 Aufgabe wiederholen; Nächstes: R15); davor 0.2.115, Buchbefunde ins Buch übernommen (Opus: B6, B7, B8, ZF4, D2 im Buch-Repository auf Zweig `claude/funny-bardeen-e7wpzs`, Daten von Kapitel 3, 8 und 12 neu gebaut, Werkzeugkasten-Seite angepasst, D1 erledigt; Nächstes: Autor übernimmt den Buchzweig nach `main`); davor 0.2.114, Buchbefunde nachgeprüft und Links in Kapitel 12 getestet (Opus, nur Aufgabenliste: B6 neu bewertet, B7 ergänzt, neuer Befund B8 schachtraining.de, ZF4 nachgeprüft; Formulierungsvorschläge an den Autor im Chat); davor 0.2.113, Lektorat, Einzahl und Mehrzahl, Lizenzseite, Vorprüfung der Testliste (Opus, Zweig `weiter-ohne-autor`: `tZahl()` für 1 und 0, Texte in de und en lektoriert, Fehler N402 „Du übersieht“ behoben, Erklärung der Wertung berichtigt, Lizenztexte der npm-Pakete aus dem Build, Quellcode als Link, 26 Testpunkte gestrichen und zehn gekürzt, Buchbefund B7 Lichess-Adresse; Nächstes: Antworten des Autors); davor 0.2.112, Hinweise je Gerät und Kleinkram ohne Autor (Hinweis für zu alte Geräte, Sieben-Tage-Hinweis in Safari, Test „jede Abbildungsnummer öffnet“, robots.txt und sitemap.xml, Sicherheits-Kopfzeilen, Spielen.tsx unter 400 Zeilen, CLAUDE.md zu Cloudflare); davor 0.2.111, Datenschutz und Impressum ergänzt (Lücken aus einem e-recht24-Scan), Cloudflare Web Analytics im Dashboard abgeschaltet, Test gegen fremde Adressen (Opus, Zweig `datenschutz-luecken`); davor 0.2.110 App-Symbol knackiger (Opus, Zweig `symbol-knackig`: mehr Kontrast, etwas Sättigung und Schärfe, dunklerer Rand, 180 und 192 Pixel in voller Farbtiefe; Nächstes: N490); davor 0.2.109, Bot-Gruppen ohne Überschneidung (Opus, Zweig `bot-gruppen`: acht Bots tauschen paarweise die Gruppe der Gegnerwahl, `engine/botgruppe.ts`, ohne neue Messung; Nächstes: N585); davor 0.2.108, Version 1.0 vorbereitet, nicht veröffentlicht (Opus, Zweig `ap17-vorbereitung`: Abnahmeliste `docs/ABNAHME_1.0.md`, Bau `npm run build:veroeffentlichung` ohne Aufgabenseite und englische Vorschau, Datenprüfung `--veroeffentlichung` gegen Entwürfe, Rückfragen V1 bis V6; Nächstes: Antworten des Autors, endgültiges Buch); davor 0.2.107, Testpunkte 0.2.98 bis 0.2.101 vorgeprüft (Opus, Zweig `testpunkte-vorpruefen`: 27 Punkte mit der gebauten App geprüft und gestrichen, N460 überholt, sieben gekürzt geblieben; „1 Zug“ in der Partienliste; Nächstes: Version 1.0 vorbereiten); davor 0.2.106, Farbabstimmung DS30 bis DS37 (Opus, Zweig `farbabstimmung`: Porträts ohne eingebauten Hintergrund, helles Navy im hellen Modus; Haken und Regler in App-Farben; Zahlkreise und Stufenmarken im Dunkeln mit Rand; Rahmen der Bedienelemente 3:1; App-Symbol aus dem goldenen Springer des Covers; vom Autor freigegeben; Nächstes: N483 bis N489); davor 0.2.105, kurze Partien zählen für die Wertung (Opus, Zweig `wertung-kurze-partien`: Die Elo-Wertung verlangt keine Schätzung des Gegners mehr, dessen Zahl seit 0.2.85 fest ist; seit 0.2.103 fielen schnelle Siege gegen Spaß-Bots sonst heraus; Nächstes: N584); davor 0.2.104, englische Fassung als Vorschau (Opus, Zweig `englisch`: en.json mit allen Texten außer 27 Buchzitaten, englische Notation überall, Zahlen und Daten nach der Sprache, Kürzel am Brett in der Sprachdatei, Buchdaten weiter deutsch; Nächstes: N409, Rückfragen EN1 bis EN3); davor 0.2.103, Spielstärke nur bis zur Entscheidung der Partie (Opus, Zweig `genauigkeit-bis-entscheidung`, Wunsch des Autors: Züge nach dem Punkt, ab dem eine Seite dauerhaft mindestens 90 % Gewinnchance hat, zählen nicht mehr für Spielstärke und Urteilswort; Kurven Genauigkeit → Spielstärke an 600 neu gesammelten Partien neu geeicht, Bot-Zahlen über die Anker um 212 tiefer, Bots selbst unverändert; Nächstes: N580 bis N583; GE1 vom Autor mit „so lassen“ entschieden); davor 0.2.102, Uhr beim Verlassen sofort gesichert (Opus, Zweig `uhr-sichern`, N180: angehaltener Uhrstand zusätzlich synchron im Gerätespeicher, weil ein Neuladen das Schreiben in IndexedDB abbricht; Nächstes: englische Fassung, Zweig `englisch`); davor 0.2.101, Symbolsprache DS19 bis DS29 (Opus, Zweig `symbolsprache`: Stufenmarken in Gürtelfarben, ein Aufklappzeichen, Pfeil für Weiter, Zeichen an Knöpfen und Überschriften, Ergebnismarke, Phasenzeichen, Fortschritt an der Kapitelnummer, Werkzeugzeichen, Glossar nach Buchstaben; vom Autor freigegeben; Nächstes: N475 bis N482); davor 0.2.100, Porträtwahl mit Vorschaubildern (Opus, Zweig `portraet-bildauswahl`: Aufklappmenü mit allen 30 Porträts nach Altersgruppen statt Auswahlmenü ohne Bilder; Nächstes: N469); davor 0.2.99, Wünsche des Autors vom 19.10.2026 morgens (Opus, Zweig `spielen-sammlung-nachschlagen`: Spielhilfen über „Partie beginnen“, Porträts für eigene Bots, Stern für besiegte Bots, Partienliste mit Porträt, Filter und Löschen, Zeichen für Warum-Fragen in der Kapitelübersicht mit Fortschritt, Nachschlagen mit Steckbriefen und Werkzeugen; Nächstes: N468 bis N474); davor 0.2.98, Design-Überprüfung (Opus, Zweig `design-ueberarbeitung`: alle 18 Vorschläge DS1 bis DS18 vom Autor angenommen, Schrift folgt dem Gerät, Querformat und Tablet mit Brett links, beschriftete Brettsymbole, Tippflächen 44 px; Nächstes: N450 bis N467); davor 0.2.97, Datenlauf mit dem Buchstand vom 17.10.2026 (`schachbuch-quellen` 931597a; Opus, Zweig `buchstand-neu`: an allen 765 Abbildungen Stellung, Pfeile, Felder, Unterschrift und Nummern unverändert; geändert nur die Literaturnummern in vier Glossareinträgen ([12]→[14], [10]→[11], [13]→[15], [14]→[16]), Zeilenangaben der Fundstellen und die Prüfsummen, die seit dem Nachtrag der Klartextzüge (0.2.94) nicht neu gerechnet waren; Nächstes: Rückmeldung des Autors); davor 0.2.96, konstruierte Zugfolgen und Tablebase (Opus, Zweig `zugfolgen-konstruiert`: 29 Partien ab der Grundstellung zu Abbildungen ohne Zugfolge, Status „konstruiert“ mit Hinweis in der App, Einordnung aller 67 in `inhalte/de/konstruktion.json`, Tablebase-Prüfung der Endspiele; Nächstes: Rückfragen ZF1 bis ZF4, Abb. 7.24 offen); davor 0.2.95, Befunde aus dem Durchprüfen der Aufgabenliste behoben: „Zurück zu den Aufgaben“ führt wieder zum Punkt, Pfeil und Figur bei Hinweis 2 und 3 im Endspieltrainer, „..“ nach „Warum?“, Uhranzeige nach dem Hintergrund, Einzahl, Abbildung beim Zug ausführen, kein Satz über Enginefehler bei Partien zu zweit (Opus, Zweig `aufgaben-zurueck`; Aufgabenliste entlastet auf Zweig `claude/aufgabenliste-entlasten-6y3tgp`); davor 0.2.94 Technik für die englische Fassung (Chat E, Opus, Zweig `sprache-technik`: Sprachwahl nach Gerät, `<html lang>`, Buchdaten je Sprache, Lizenztexte in de.json, Klartextzüge der Unterschriften in der Pipeline); davor 0.2.93 Lernsammlung (Chat E, Opus, Zweig `lernsammlung`: eigene Stellungen mit Plan und Notiz aus Abbildung, Partie und Trainer, nach Eröffnung geordnet, Abfrage, PGN für Lichess-Studien, Nutzerdaten Format 5); davor 0.2.92 Ziehen per Wischen (Chat E, Opus, Zweig `ziehen-wischen`: Figuren mit Finger oder Maus ziehen, nur auf ziehbaren Figuren, abschaltbar in den Einstellungen); davor 0.2.91 Endspiel-Kurzübungen (Quadrat, Opposition, Schlüsselfelder, Erkennungsbild-Quiz; `training/endspieldrills.ts`, `ui/trainer/Drillaufgabe.tsx`), Referenzergebnisse aller Werkzeuge (`src/analyse/__referenz__/werkzeuge.txt`), `speicher/partienLesen.ts` abgetrennt (Opus, Chat A, Zweig `nacht-stabilitaet`; Nächstes: Rückmeldung des Autors zu N400 bis N408 und NA1); davor 0.2.90 Nachtarbeit Chat A (Opus, Zweig `nacht-stabilitaet`: Engine-Tests mit fester Tiefe 16, axe auf Spielen/Partie/Auswertung/Trainern/Dunkelmodus, 360 px, `/training/*` ohne Zwischenspeicher; Uhr 10+0 im 30-Minuten-Plan; Gewinnchance im Zugurteil und in der Falle; Gabel mit Figurennamen; Sicherung teilen; Kontrast am Bewertungsbalken; „Erst selbst denken“ auch vor Werkzeugen (Einstellung, Voreinstellung aus, NA1); Wiederholung für Struktur und Endspiel; Trefferzahl bei Zug erraten und Planstand in den Nutzerdaten); davor 0.2.89 gleich große Kacheln in der Gegnerwahl (Opus, Zweig `kacheln-gleich`: Spalten minmax(0, 1fr), Namen brechen um; Nächstes wie bei 0.2.88); davor 0.2.88 Spaß-Bots und Zahlen über 2200 (Opus, Zweig `spass-bots`: Gruppe „Zum Spaß“ mit Fritzi, Onkel Willi, Tante Trude, Bruno, etwa 600 bis 1100, Zufallszüge 60/38/25/15 %; Stufe 5 bis 8 mit der Zahl der Elo-Leiter statt „über 2200“; Nächstes: N335 des Autors, dann S24 Namen der Stufen); davor 0.2.87 Rückmeldung zu 0.2.86 (Opus, Zweig `rueckmeldung-0.2.86`: „Genauigkeit wie“ nur in der Auswertung als Segmentleiste mit Fragezeichen, „App“ statt „Mittelweg“, Tabellen ohne Überlauf, Trainer-Knopf als Symbol, Holz und Material eine Gruppe; Nächstes: Rückmeldung zu N336 bis N346); davor 0.2.86, Auswertung, Werkzeuge und Training übersichtlicher (Opus, Zweig `auswertung-ausbau`: Gewinnchance statt Bauern im Rückblick, „schlägt nicht zurück“, Nebenzweige „Besser war“ und „So wird der Fehler bestraft“, Engine-Wachhund gegen hängende Auswertung, Symbole und Genauigkeitsschalter in der Auswertung, Werkzeugkarten ohne „Mehr“, Werkzeugleiste scrollbar mit Symbolen, Partie-beginnen oben, Bot-Stufen aufklappbar, Trainingsseite mit Symbolen; Nächstes: Rückmeldung des Autors zu N336 bis N343); davor 0.2.85, Elo-Zahl der Bots (Opus, Zweig `bot-elo`, S23: Elo-Leiter aus 806 Partien, verankert an Stufe 1 bis 3 gegen sich selbst über „Deine Spielstärke“, Anker ab 83 % Genauigkeit gesättigt; Bereich je Stufe, Zahl je Bot, „über 2200“ als Grenze, feste Gegnerwertung in der Elo-Wertung; Stufe 3 schwächer, weil sie Stufe 4 ebenbürtig war; Nächstes: Test N335 des Autors abwarten, dann S24 Stufen 1 bis 4 schwächer und alle Bots neu messen); davor 0.2.84 neue Bretter nach der Auswahl des Autors (Opus, Zweig `bretter`: Farben Braun, Blau, Sand, Koralle, Lavendel, Nacht; „Holz“ heißt jetzt „Ahorn & Nussbaum“; Materialbretter Intarsie, Holz klassisch, Marmor grün von Lichess unter AGPL; goldener Rahmen der gewählten Kachel im Dunkelmodus; Nächstes: S23 Elo je Bot-Stufe nach Rücksprache mit dem anderen Chat); davor 0.2.83 Genauigkeit und Spielstärke neu geeicht und eingebaut (Opus, Zweig `eichung`: je 300 Partien von chess.com und Lichess mit Tiefe 18 nachgerechnet; Schalter „Genauigkeit wie“ Lichess/Mittelweg/nahe chess.com, Spielstärke als Mitte zweier Kurven mit Spanne, Karte „Deine Spielstärke“ über zehn Partien, Auswertung mit Tiefe 18; Nächstes: S23 Elo je Bot-Stufe, sobald die Bot-Messung Züge speichert); davor 0.2.82 Rückmeldung zu 0.2.80 (blinde Flecken bei eigener Stufe, Abschnitte eingeklappt mit Pfeil, Reiter nur waagerecht, Engine als Symbol am Brett) und neun neue Figurensätze aus der Auswahl des Autors (Opus, Zweig `layout-nachtrag`; Nächstes: Eichung Punkt 6, Bericht zu Schritt c an den Autor); davor 0.2.81 alle 64 Bots mit korrigiertem Stil gemessen und eingestellt (Opus, Zweig `werkzeuge-textarbeit`: Regeln gegen endloses Nachjustieren, zwei Stichproben je Grenzfall, höchstens eine Anpassung je Bot, ab Stufe 5 Vergleich mit der Stufe darunter; elf Bots gegenüber 0.2.67 geändert, Ergebnis in ENTSCHEIDUNGEN „Messung aller 64 Bots“; Saat-Verschiebung `MESSUNG_SAAT_AB` für zweite Stichproben); davor 0.2.80 Layout nach dem Wunsch des Autors: Einstellungen mit Reitern, Vorschau, Ringen und Erklärungen hinter Fragezeichen; Kapitelseiten mit „Training und Übungen“ in einer Karte, Abhaken über der Galerie und aufklappbaren Abschnitten; Spielen mit drei Gegnerkategorien und Engine-Knopf in der Partie statt der Hinweise; absichtliche Fehler nur für die eigene Stufe (S22) (Opus, Zweig `layout-einstellungen`; Nächstes: Eichung Punkt 6 weiter); davor 0.2.79 Plan „Genauigkeit und Spielstärke neu eichen“ festgehalten (Opus, Nächster Schritt Punkt 6); davor 0.2.78 Stil-Fehler behoben: Der Stil wählte nahe am besten Zug der Engine statt am Zug der Stufe, Bots mit Stil waren dadurch in den Stufen 1 bis 4 fast so stark wie die Engine; jetzt Bezug auf den Zug der Stufe, Anpassungen gegen „zu stark“ aus 0.2.74 bis 0.2.76 zurückgenommen (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: 53 Bots mit korrigiertem Stil neu messen, Liste in `buch/arbeit` bzw. ENTSCHEIDUNGEN „Messung aller 64 Bots“, Ausreißer anpassen); davor 0.2.77 Messfehler behoben: Paarungen wurden am ersten Bindestrich getrennt, 25 Bots mit Bindestrich waren falsch gemessen; Frau Berger und Frau Ortega zurückgenommen, Yara mit Fleck „ruhig“ (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: die 25 Bots neu messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.76 Bot-Messung Stufen 1 bis 6: Greta, Paul, Hanna und Elif nachgebessert, Leon, Ayşe und Sophie bleiben als Stärkste ihrer Stufe (verlieren gegen die nächsthöhere; benachbarte reine Stufen trennen 10 : 0) (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: Matteo, Ben und die Stufen 7 und 8 messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.75 Aufgabenseite in der App (Opus, Zweig `autor-aufgaben`: `docs/AUFGABEN_AUTOR.md` als Seite nach drei Sekunden Druck aufs Zahnrad, Links, Haken, Notizen, Text für den Chat); davor 0.2.74 Messung aller 64 Bots, Stufen 1 bis 5 vollständig: zwölf zu starke und vier zu schwache Bots über Phasenstufe und teure Fehlerart angepasst (Fable, Zweig `werkzeuge-textarbeit`; Stufen 6 bis 8 laufen noch, Nächstes: deren Ergebnis auswerten und in ENTSCHEIDUNGEN nachtragen); davor 0.2.73 Lichess-Aufgaben im Training geprüft (angeschlossen), Lizenzen ergänzt, X5 nach Regel 9 (Opus, Zweig `lichess-lizenzen`); davor 0.2.72 Spielbewertung an sieben chess.com-Partien des Autors geeicht (Fable, Zweig `werkzeuge-textarbeit`: neue Stützstellen Genauigkeit → Spielstärke, etwa 500 Punkte tiefer, Abweichung zu chess.com im Mittel 0; Urteilswort je Phase als farbige Marke; Mittelspiel nach Taktik und Strategie getrennt, Regel des Sicherheitsblicks; Messlauf `messen:vergleich`); davor 0.2.71 30-Minuten-Plan (Opus, Zweig `dreissig-minuten`, AP 13 Stufe 3: geführte Einheit mit Uhr, Tag A und B im Wechsel, Bereiche des Studientags; damit alle Trainer spielbar); davor 0.2.70 Abweichungsmodus (Opus, Zweig `abweichung`, AP 13 Stufe 3: die Engine verlässt das Buch, der Leser antwortet, Bewertung und Einschätzung); davor 0.2.69 Planbilanz-Übung (Opus, Zweig `planbilanz`, AP 13 Stufe 3: Planfragen mit Antwortauswahl, LAP, Wettrennen); davor 0.2.68 Werkzeugabweichungen aus der Textarbeit geprüft (Fable, Zweig `werkzeuge-textarbeit`: neun von zwölf Gruppen waren erledigt, Isolani-Besitzer in der Richtung und Sonderfall 6. Reihe aus Verteidigersicht umgesetzt, Zeit-Zählhilfe als Buchbefund B6); davor 0.2.67 64 Gegner mit Porträts (Fable, Zweig `bots-galerie`: acht Bots je Stufe mit Stil, Fehlerliste und blinden Flecken, Porträts aus DiceBear „Personas“, Gegnerwahl als Porträtgitter mit Sprechblase, Messung je Bot); davor 0.2.66 Denkroutine-Trainer (Opus, Zweig `denkroutine`, AP 13 Stufe 3: eine Minute, zwei Kandidaten mit stärkster Antwort, Vergleich mit der Engine); davor 0.2.65 Fehlerdatenbank (Opus, Zweig `fehlerdatenbank`, AP 13 Stufe 3: Einträge mit Stellung, Satz und Fehlerart der Gesamt-Checkliste, Auswertung je Woche, Trainer-Vorschlag, Knopf im Rückblick; Nutzerdaten Format 4); davor 0.2.64 Leerfälle der Werkzeugkarten (Opus, Zweig `leerfaelle`, U12: ein Satz statt leerer Befunde, kein doppelter Satz; Schicht `ui/werkzeuge/leerfall.ts`); davor 0.2.63 Datenschutz: E-Mail-Weiterleitung an goneo (Opus); davor 0.2.62 Impressum und Datenschutz mit den Angaben des Autors (E1, E2 erledigt); davor 0.2.61 Rückmeldung des Autors zu 0.2.56 (Opus, Zweig `rueckmeldung-0.2.56`: S9 gewertete Partie ohne Rücknahme und Spielhilfen, S12 nur Stellungen mit möglichen Umwandlungen (Stockfish beendet sich sonst), S13 Stil-Toleranz 0,3 mit Hinweis, S17 Phase der Buchstellungen nach dem Glossar mit „rochiert haben“ aus den Buchzügen, U5 Sonderzüge an Abb. 0.12 bis 0.19, W5 Strukturerkenner mit starken Feldern zuerst, W9 Urteil der Faktorenbilanz des Buches, W10 Warum-Fragen im Repertoire-Trainer, W12 Engine-Vergleich beim Zugerraten; X, S, R, W und U bis auf X5 und U12 erledigt; Befund D2 Glossar gegen Steckbriefe); davor 0.2.60 Abhakliste der Fehlerarten (Fable, Zweig `fehlerarten-abhakliste`, Rest aus S7: Karte „Absichtliche Fehler der Engine“ in den Einstellungen, Vorliebe `erlaubteFehlerarten`, Schnitt mit der Liste der vorgefertigten Gegner beim Anlegen einer Partie); davor 0.2.59 Brillant zweiter Schritt (Fable, Zweig `brillant-annehmbar`: Opfer nur, wenn der Gegner die Figur legal nehmen kann; gezogene Figur zählt auch schon angegriffen; Opfererkennung in `engine/opfer.ts`; Prüfstand 59 von 100 bei 19 Fehlalarmen); davor 0.2.58 Anmerkungen des Autors vom Abend (Fable, Zweig `oberflaeche-toene`: Töne für Schach, Matt, Remis und Warnung; roter Hinweis und Satz bei gesperrter Figur; Schlagring statt Punkt; Figurensatz „Holz“ jetzt Merida; Stern für gewertete Partien); davor 0.2.57 blinde Flecken vollständig (Fable, Zweig `blinde-flecken-2`: Röntgen, Zwischenzug, Grundreihe; Blindheit auch gegenüber gegnerischen Zügen dieser Art; Messung mit allen Flecken); davor 0.2.56 Engine-Variante im Rückblick (Fable, Zweig `rueckblick-variante`, Empfehlung R5: Hauptvariante je Stellung gespeichert, Rückblickkarte „Danach etwa …“); davor 0.2.55 Nachlesen im Buch zu allen Rückfragen (Opus: X1 9.23/9.41, X2 9.42, X4, C1, C2, C5, T1, U6, W6/T5, W11, E3 umgesetzt; S17, C3, W5, U5, D1 beim Autor); davor 0.2.54 Brillant am Prüfstand von chess.com (Fable, Zweig `opfer-pruefstand`: Opfer ab Netto 1, nur die gezogene Figur darf vorher schon angegriffen sein, brillant nur bei gutem Stand danach, nicht aus dem Schach, zweitbester nicht ohnehin gewinnend; 100 Brillant-Züge aus chess.com-Partien als lokaler Prüfstand); davor 0.2.53 Studien lösen und Zug erraten (Opus, AP 13 Stufe 3: Zugfolgen aus Kapitel 10 und 11, Rückfragen W11, W12); davor 0.2.52 Stufen 1 bis 3 menschlicher (Fable, Zweig `stufen-menschlich`, Empfehlung R4: Tiefengrenze statt Skill Level 0, gewichtete Zugwahl mit Temperatur, Fehlerneigung nach Lage, Strähne und Tagesform; Stufen neu gemessen); davor 0.2.51 Vergleich mit chess.com an drei Partien (Fable: Abtausch ist kein Opfer mehr, „stark“ nur vor klarem Gewinn, S18 Spielstärke aus der Genauigkeit, T4 Fallen aus Kapitel 2 und 3, in entschiedener Stellung „?!“ erst ab drei Bauern und kein „!“, 2 s Rechenzeit während der Partie; neue Regel 9 in CLAUDE.md: Empfehlungen gleich umsetzen); davor 0.2.50 Genauigkeit wie bei chess.com (Fable, Zweig `auswertung-chesscom`: Genauigkeit wie bei Lichess aus gewichtetem und harmonischem Mittel, „verpasst“ vor „patzer“, „bester“ nur der Zug der Engine, Platzhalter in der Zeile „Zeichen“ behoben; Rechentiefe war nicht die Ursache); davor 0.2.49 Endspieltrainer (Fable, Zweig `endspieltrainer`: 78 Buchstellungen aus Kapitel 8 und 9 mit Stockfish geprüft, gegen die Engine gewinnen oder Remis halten, Kippen erkannt, gestufte Hilfen); davor 0.2.48 Zielbilanz-Übung, Faktorenbilanz- und Repertoire-Trainer (Opus, AP 13, Buchstellungen und Zugfolgen der Kapitel 2 und 3, Lösung aus den Werkzeugen und dem Buch); davor 0.2.47 Empfehlungen vorab umgesetzt (Opus: S9 Rücknahme ungewertet, K5 kein „??“ bei klarem Gewinn, R3 „Geschätzte Spielstärke“, C8 kein Minderheitsangriff gegen vorgerückten Kandidaten, T1 gleich gute Engine-Züge in vier Übungen, U9 Wiederholung für Taktik und Falle; Widerspruch des Autors genügt); davor 0.2.46 Bots mit Persönlichkeit (Fable: blinde Flecken als Zugarten, die ein Gegner nicht sieht; 18 vorgefertigte Gegner mit eigener Fehlerliste und blinden Flecken; Stufen je Phase verborgen; blinde Flecken auch für eigene Gegner); davor 0.2.45 AP 13 Teil 3 (Opus): Taktiktrainer, „Falle oder Köder“ und Strukturerkenner auf Fables Trainerdaten, Hinweis „Nur dieser Zug“ bei Übungen, Empfehlungen zu allen offenen Rückfragen in `docs/AUFGABEN_AUTOR.md`; davor Lesart der Phase: Mittelspiel, sobald eine Seite entwickelt ist oder das Material ungleich ist; „Bauern entscheiden“ nur bei Freibauer oder wenig Material; Erklärung am Phasenwechsel im Rückblick (Befund S17: Abb. 11.4); davor 0.2.43 „M“ und „E“ in der Zugliste, Zusatzregel „Zug 15“ gestrichen; davor 0.2.42 Ergänzungen des Autors vom Abend (Fable: Wertung nur aus der Grundstellung, Wertung zurücksetzen, eigene Gegner mit Fehlerarten und Spielstil, Wertungskurve je Phase); davor 0.2.41 Spielen nach den Wünschen des Autors vom Nachmittag (Fable: zwölf vorgefertigte Gegner, Mensch gegen Mensch, Spielhilfen zuschaltbar, Partienkachel mit Ergebnis und Stärke beider Seiten, Wertung nach Elo mit Kurve in den Einstellungen, Zusatzregeln für die Phase, Stellungseditor); davor 0.2.40 Spielen nach den Ideen des Autors (Fable: Zugklassen wie bei chess.com, Phasen in Kurve und Spielstärke, Auswertung im Hintergrund, Stufe je Phase, Fehlerprofile je Phase); davor 0.2.39 Rückmeldung zum Nachtest bis N174 (Fable, Zweig `rueckmeldung-0.2.39`: Figurensätze, Nummernsprung, Werkzeugtexte, Rückblick-Karte mit Erklärung, „!“, Spielstärke, Eröffnung wählen) und die Trainerdaten (Fable, Zweig `trainerdaten`, zusammengeführt); davor 0.2.38 H Rückblick nach der Partie (Zweig `rueckblick`); 0.2.37 AP 13 Teil 1 und 2: Übungen des Buches lösen, Wiederholung, erste Trainer (Opus, Zweig `nacht-ap13`; davor 0.2.36 AP 11 Kalibrierung (Fable), 0.2.35 neuer Buchstand, 0.2.34 erster Stand im öffentlichen Repository `dobili/SvGa_Public`) · Nächstes: Nachtest N182 bis N200, Rückfragen U1 bis U11 in `docs/AUFGABEN_AUTOR.md`; Trainerdaten von Fable zusammenführen · Die ganze ältere Arbeitsgeschichte (Prüfhilfen, Berichte, Archiv) liegt im früheren privaten Repository des Autors

Stand: 23.10.2026 abends · **Version 0.2.120** (P1, Opus): Startanimation 2,5 s bei jedem Start, abschaltbar (Wunsch des Autors, P2-A); R32 Spielstärke nur aus gewerteten Partien, Haken bleibt; Werkzeug-Befunde aus P4 behoben. R51 macht der Bot-Chat (Teil F seines Restplans), R24, R27, R28, P8 und R26 nach der Kalibrierung. Davor 0.2.119: P2 fertig eingemischt (R39 Startanimation, R40 zwei Spalten ab 5 : 4, R53), dazu P4 Trainerinhalte (R50 Falle oder Köder, R48 Planbilanz, R47 Endspieltrainer, R49 Strukturerkenner; Fable) und die letzten P6-Anpassungen. Davor 0.2.118: R15 bis R23 und R33 dazu P2 (R35–R38, R29), P3 (R41–R44), P5 (R30, R31, R45, R46) und P6 (R25, englische Buchdaten in der App eingeschaltet) eingemischt; nach main gebracht, obwohl die Bot-Kalibrierung noch läuft (Wunsch des Autors, sie dauert noch Stunden). Davor: Zweig `weiter-ohne-autor`: R15 bis R23 fertig (Aufklapplisten, Zahleneingabe, Ortsmarken der Trainingsseiten, Urteil der Engine nach der Einschätzung, Denkroutine am Brett, Faktorenbilanz mit Waagen, Musterlösungen geprüft, Partienliste mit Symbolfiltern, PGN-Import); main 0.2.117 (zehn Stufen, Format 6) am 23.10.2026 eingemischt. **Nächster Schritt:** Arbeitsplan der Pakete P1 ff. unten („Arbeitsplan ab 23.10.2026“). Davor: 22.10.2026 · **Version 0.2.117** (Zweig `menschliche-bots`, nach main übernommen): menschliche Zusatzfehler der Bots (Lichess-Daten, `engine/menschenwahl.ts`, `pipeline/menschenprofil/`), Bedenkzeit, sichtbare Wartezeit ±10 %, Notmodus mit Vorzügen (`spiel/notmodus.ts`, `ui/komponenten/botzug.ts`), 3+2 und 3+0, **zehn Stufen** (Grundschicht `engine/grundschicht.ts`, geeicht: 250, 400, 715, 1050, 1350, 1700, 2140, 2440, 2700, 2970), Speicherformat 6 (`speicher/stufenskala.ts`), 64 Bots in Gruppen 1–10 nach gemessener Zahl (5 bis 8 je Gruppe, `engine/botgruppe.ts`), Spaß-Bots 430–1180, Abzug der Zusatzfehler je Stufe und Uhrabzug (3+0 −265, 10+0 −100, mit Zuschlag 0) in `engine/botstaerke-daten.ts` (Messung `buch/arbeit/botelo3`, nur lokal; Auswertung mit `BOTELO_ORDNER=../buch/arbeit/botelo3 npx vitest run --config vitest.messung.config.ts src/engine/botstaerke.messung.ts`). Testpunkte N620–N627 in AUFGABEN_AUTOR. Bekannt: Der Oberflächentest „Alle Daten löschen“ ist in der Cloud-Umgebung unzuverlässig (auch auf main 2 von 5 Läufen rot), in GitHub Actions grün. **Nächster Schritt:** Rückmeldung des Autors zu N620–N627 abwarten; offene Arbeitsliste R15 ff. (siehe unten). Davor: 19.10.2026 · **Version 0.2.116**, Arbeitsliste R1 bis R26 begonnen (Opus: R1 Aufgabenliste geleert, CLAUDE.md V2; R2 „KI“ statt „Claude“; R3 bis R8 Texte, Reiter Training, Leiste nur Symbole, Bots nach Stärke, Stufennamen; R9 bis R11 Aufklapper mit Erklärung, Zeichen der Zielbilanz; R12 Klappen Spielhilfen und Eröffnung; R13 Buchzitate englisch, Englisch in 1.0; R14 Aufgabe wiederholen; Nächstes: R15); davor 0.2.115, Buchbefunde ins Buch übernommen (Opus: B6, B7, B8, ZF4, D2 im Buch-Repository auf Zweig `claude/funny-bardeen-e7wpzs`, Daten von Kapitel 3, 8 und 12 neu gebaut, Werkzeugkasten-Seite angepasst, D1 erledigt; Nächstes: Autor übernimmt den Buchzweig nach `main`); davor 0.2.114, Buchbefunde nachgeprüft und Links in Kapitel 12 getestet (Opus, nur Aufgabenliste: B6 neu bewertet, B7 ergänzt, neuer Befund B8 schachtraining.de, ZF4 nachgeprüft; Formulierungsvorschläge an den Autor im Chat); davor 0.2.113, Lektorat, Einzahl und Mehrzahl, Lizenzseite, Vorprüfung der Testliste (Opus, Zweig `weiter-ohne-autor`: `tZahl()` für 1 und 0, Texte in de und en lektoriert, Fehler N402 „Du übersieht“ behoben, Erklärung der Wertung berichtigt, Lizenztexte der npm-Pakete aus dem Build, Quellcode als Link, 26 Testpunkte gestrichen und zehn gekürzt, Buchbefund B7 Lichess-Adresse; Nächstes: Antworten des Autors); davor 0.2.112, Hinweise je Gerät und Kleinkram ohne Autor (Hinweis für zu alte Geräte, Sieben-Tage-Hinweis in Safari, Test „jede Abbildungsnummer öffnet“, robots.txt und sitemap.xml, Sicherheits-Kopfzeilen, Spielen.tsx unter 400 Zeilen, CLAUDE.md zu Cloudflare); davor 0.2.111, Datenschutz und Impressum ergänzt (Lücken aus einem e-recht24-Scan), Cloudflare Web Analytics im Dashboard abgeschaltet, Test gegen fremde Adressen (Opus, Zweig `datenschutz-luecken`); davor 0.2.110 App-Symbol knackiger (Opus, Zweig `symbol-knackig`: mehr Kontrast, etwas Sättigung und Schärfe, dunklerer Rand, 180 und 192 Pixel in voller Farbtiefe; Nächstes: N490); davor 0.2.109, Bot-Gruppen ohne Überschneidung (Opus, Zweig `bot-gruppen`: acht Bots tauschen paarweise die Gruppe der Gegnerwahl, `engine/botgruppe.ts`, ohne neue Messung; Nächstes: N585); davor 0.2.108, Version 1.0 vorbereitet, nicht veröffentlicht (Opus, Zweig `ap17-vorbereitung`: Abnahmeliste `docs/ABNAHME_1.0.md`, Bau `npm run build:veroeffentlichung` ohne Aufgabenseite und englische Vorschau, Datenprüfung `--veroeffentlichung` gegen Entwürfe, Rückfragen V1 bis V6; Nächstes: Antworten des Autors, endgültiges Buch); davor 0.2.107, Testpunkte 0.2.98 bis 0.2.101 vorgeprüft (Opus, Zweig `testpunkte-vorpruefen`: 27 Punkte mit der gebauten App geprüft und gestrichen, N460 überholt, sieben gekürzt geblieben; „1 Zug“ in der Partienliste; Nächstes: Version 1.0 vorbereiten); davor 0.2.106, Farbabstimmung DS30 bis DS37 (Opus, Zweig `farbabstimmung`: Porträts ohne eingebauten Hintergrund, helles Navy im hellen Modus; Haken und Regler in App-Farben; Zahlkreise und Stufenmarken im Dunkeln mit Rand; Rahmen der Bedienelemente 3:1; App-Symbol aus dem goldenen Springer des Covers; vom Autor freigegeben; Nächstes: N483 bis N489); davor 0.2.105, kurze Partien zählen für die Wertung (Opus, Zweig `wertung-kurze-partien`: Die Elo-Wertung verlangt keine Schätzung des Gegners mehr, dessen Zahl seit 0.2.85 fest ist; seit 0.2.103 fielen schnelle Siege gegen Spaß-Bots sonst heraus; Nächstes: N584); davor 0.2.104, englische Fassung als Vorschau (Opus, Zweig `englisch`: en.json mit allen Texten außer 27 Buchzitaten, englische Notation überall, Zahlen und Daten nach der Sprache, Kürzel am Brett in der Sprachdatei, Buchdaten weiter deutsch; Nächstes: N409, Rückfragen EN1 bis EN3); davor 0.2.103, Spielstärke nur bis zur Entscheidung der Partie (Opus, Zweig `genauigkeit-bis-entscheidung`, Wunsch des Autors: Züge nach dem Punkt, ab dem eine Seite dauerhaft mindestens 90 % Gewinnchance hat, zählen nicht mehr für Spielstärke und Urteilswort; Kurven Genauigkeit → Spielstärke an 600 neu gesammelten Partien neu geeicht, Bot-Zahlen über die Anker um 212 tiefer, Bots selbst unverändert; Nächstes: N580 bis N583; GE1 vom Autor mit „so lassen“ entschieden); davor 0.2.102, Uhr beim Verlassen sofort gesichert (Opus, Zweig `uhr-sichern`, N180: angehaltener Uhrstand zusätzlich synchron im Gerätespeicher, weil ein Neuladen das Schreiben in IndexedDB abbricht; Nächstes: englische Fassung, Zweig `englisch`); davor 0.2.101, Symbolsprache DS19 bis DS29 (Opus, Zweig `symbolsprache`: Stufenmarken in Gürtelfarben, ein Aufklappzeichen, Pfeil für Weiter, Zeichen an Knöpfen und Überschriften, Ergebnismarke, Phasenzeichen, Fortschritt an der Kapitelnummer, Werkzeugzeichen, Glossar nach Buchstaben; vom Autor freigegeben; Nächstes: N475 bis N482); davor 0.2.100, Porträtwahl mit Vorschaubildern (Opus, Zweig `portraet-bildauswahl`: Aufklappmenü mit allen 30 Porträts nach Altersgruppen statt Auswahlmenü ohne Bilder; Nächstes: N469); davor 0.2.99, Wünsche des Autors vom 19.10.2026 morgens (Opus, Zweig `spielen-sammlung-nachschlagen`: Spielhilfen über „Partie beginnen“, Porträts für eigene Bots, Stern für besiegte Bots, Partienliste mit Porträt, Filter und Löschen, Zeichen für Warum-Fragen in der Kapitelübersicht mit Fortschritt, Nachschlagen mit Steckbriefen und Werkzeugen; Nächstes: N468 bis N474); davor 0.2.98, Design-Überprüfung (Opus, Zweig `design-ueberarbeitung`: alle 18 Vorschläge DS1 bis DS18 vom Autor angenommen, Schrift folgt dem Gerät, Querformat und Tablet mit Brett links, beschriftete Brettsymbole, Tippflächen 44 px; Nächstes: N450 bis N467); davor 0.2.97, Datenlauf mit dem Buchstand vom 17.10.2026 (`schachbuch-quellen` 931597a; Opus, Zweig `buchstand-neu`: an allen 765 Abbildungen Stellung, Pfeile, Felder, Unterschrift und Nummern unverändert; geändert nur die Literaturnummern in vier Glossareinträgen ([12]→[14], [10]→[11], [13]→[15], [14]→[16]), Zeilenangaben der Fundstellen und die Prüfsummen, die seit dem Nachtrag der Klartextzüge (0.2.94) nicht neu gerechnet waren; Nächstes: Rückmeldung des Autors); davor 0.2.96, konstruierte Zugfolgen und Tablebase (Opus, Zweig `zugfolgen-konstruiert`: 29 Partien ab der Grundstellung zu Abbildungen ohne Zugfolge, Status „konstruiert“ mit Hinweis in der App, Einordnung aller 67 in `inhalte/de/konstruktion.json`, Tablebase-Prüfung der Endspiele; Nächstes: Rückfragen ZF1 bis ZF4, Abb. 7.24 offen); davor 0.2.95, Befunde aus dem Durchprüfen der Aufgabenliste behoben: „Zurück zu den Aufgaben“ führt wieder zum Punkt, Pfeil und Figur bei Hinweis 2 und 3 im Endspieltrainer, „..“ nach „Warum?“, Uhranzeige nach dem Hintergrund, Einzahl, Abbildung beim Zug ausführen, kein Satz über Enginefehler bei Partien zu zweit (Opus, Zweig `aufgaben-zurueck`; Aufgabenliste entlastet auf Zweig `claude/aufgabenliste-entlasten-6y3tgp`); davor 0.2.94 Technik für die englische Fassung (Chat E, Opus, Zweig `sprache-technik`: Sprachwahl nach Gerät, `<html lang>`, Buchdaten je Sprache, Lizenztexte in de.json, Klartextzüge der Unterschriften in der Pipeline); davor 0.2.93 Lernsammlung (Chat E, Opus, Zweig `lernsammlung`: eigene Stellungen mit Plan und Notiz aus Abbildung, Partie und Trainer, nach Eröffnung geordnet, Abfrage, PGN für Lichess-Studien, Nutzerdaten Format 5); davor 0.2.92 Ziehen per Wischen (Chat E, Opus, Zweig `ziehen-wischen`: Figuren mit Finger oder Maus ziehen, nur auf ziehbaren Figuren, abschaltbar in den Einstellungen); davor 0.2.91 Endspiel-Kurzübungen (Quadrat, Opposition, Schlüsselfelder, Erkennungsbild-Quiz; `training/endspieldrills.ts`, `ui/trainer/Drillaufgabe.tsx`), Referenzergebnisse aller Werkzeuge (`src/analyse/__referenz__/werkzeuge.txt`), `speicher/partienLesen.ts` abgetrennt (Opus, Chat A, Zweig `nacht-stabilitaet`; Nächstes: Rückmeldung des Autors zu N400 bis N408 und NA1); davor 0.2.90 Nachtarbeit Chat A (Opus, Zweig `nacht-stabilitaet`: Engine-Tests mit fester Tiefe 16, axe auf Spielen/Partie/Auswertung/Trainern/Dunkelmodus, 360 px, `/training/*` ohne Zwischenspeicher; Uhr 10+0 im 30-Minuten-Plan; Gewinnchance im Zugurteil und in der Falle; Gabel mit Figurennamen; Sicherung teilen; Kontrast am Bewertungsbalken; „Erst selbst denken“ auch vor Werkzeugen (Einstellung, Voreinstellung aus, NA1); Wiederholung für Struktur und Endspiel; Trefferzahl bei Zug erraten und Planstand in den Nutzerdaten); davor 0.2.89 gleich große Kacheln in der Gegnerwahl (Opus, Zweig `kacheln-gleich`: Spalten minmax(0, 1fr), Namen brechen um; Nächstes wie bei 0.2.88); davor 0.2.88 Spaß-Bots und Zahlen über 2200 (Opus, Zweig `spass-bots`: Gruppe „Zum Spaß“ mit Fritzi, Onkel Willi, Tante Trude, Bruno, etwa 600 bis 1100, Zufallszüge 60/38/25/15 %; Stufe 5 bis 8 mit der Zahl der Elo-Leiter statt „über 2200“; Nächstes: N335 des Autors, dann S24 Namen der Stufen); davor 0.2.87 Rückmeldung zu 0.2.86 (Opus, Zweig `rueckmeldung-0.2.86`: „Genauigkeit wie“ nur in der Auswertung als Segmentleiste mit Fragezeichen, „App“ statt „Mittelweg“, Tabellen ohne Überlauf, Trainer-Knopf als Symbol, Holz und Material eine Gruppe; Nächstes: Rückmeldung zu N336 bis N346); davor 0.2.86, Auswertung, Werkzeuge und Training übersichtlicher (Opus, Zweig `auswertung-ausbau`: Gewinnchance statt Bauern im Rückblick, „schlägt nicht zurück“, Nebenzweige „Besser war“ und „So wird der Fehler bestraft“, Engine-Wachhund gegen hängende Auswertung, Symbole und Genauigkeitsschalter in der Auswertung, Werkzeugkarten ohne „Mehr“, Werkzeugleiste scrollbar mit Symbolen, Partie-beginnen oben, Bot-Stufen aufklappbar, Trainingsseite mit Symbolen; Nächstes: Rückmeldung des Autors zu N336 bis N343); davor 0.2.85, Elo-Zahl der Bots (Opus, Zweig `bot-elo`, S23: Elo-Leiter aus 806 Partien, verankert an Stufe 1 bis 3 gegen sich selbst über „Deine Spielstärke“, Anker ab 83 % Genauigkeit gesättigt; Bereich je Stufe, Zahl je Bot, „über 2200“ als Grenze, feste Gegnerwertung in der Elo-Wertung; Stufe 3 schwächer, weil sie Stufe 4 ebenbürtig war; Nächstes: Test N335 des Autors abwarten, dann S24 Stufen 1 bis 4 schwächer und alle Bots neu messen); davor 0.2.84 neue Bretter nach der Auswahl des Autors (Opus, Zweig `bretter`: Farben Braun, Blau, Sand, Koralle, Lavendel, Nacht; „Holz“ heißt jetzt „Ahorn & Nussbaum“; Materialbretter Intarsie, Holz klassisch, Marmor grün von Lichess unter AGPL; goldener Rahmen der gewählten Kachel im Dunkelmodus; Nächstes: S23 Elo je Bot-Stufe nach Rücksprache mit dem anderen Chat); davor 0.2.83 Genauigkeit und Spielstärke neu geeicht und eingebaut (Opus, Zweig `eichung`: je 300 Partien von chess.com und Lichess mit Tiefe 18 nachgerechnet; Schalter „Genauigkeit wie“ Lichess/Mittelweg/nahe chess.com, Spielstärke als Mitte zweier Kurven mit Spanne, Karte „Deine Spielstärke“ über zehn Partien, Auswertung mit Tiefe 18; Nächstes: S23 Elo je Bot-Stufe, sobald die Bot-Messung Züge speichert); davor 0.2.82 Rückmeldung zu 0.2.80 (blinde Flecken bei eigener Stufe, Abschnitte eingeklappt mit Pfeil, Reiter nur waagerecht, Engine als Symbol am Brett) und neun neue Figurensätze aus der Auswahl des Autors (Opus, Zweig `layout-nachtrag`; Nächstes: Eichung Punkt 6, Bericht zu Schritt c an den Autor); davor 0.2.81 alle 64 Bots mit korrigiertem Stil gemessen und eingestellt (Opus, Zweig `werkzeuge-textarbeit`: Regeln gegen endloses Nachjustieren, zwei Stichproben je Grenzfall, höchstens eine Anpassung je Bot, ab Stufe 5 Vergleich mit der Stufe darunter; elf Bots gegenüber 0.2.67 geändert, Ergebnis in ENTSCHEIDUNGEN „Messung aller 64 Bots“; Saat-Verschiebung `MESSUNG_SAAT_AB` für zweite Stichproben); davor 0.2.80 Layout nach dem Wunsch des Autors: Einstellungen mit Reitern, Vorschau, Ringen und Erklärungen hinter Fragezeichen; Kapitelseiten mit „Training und Übungen“ in einer Karte, Abhaken über der Galerie und aufklappbaren Abschnitten; Spielen mit drei Gegnerkategorien und Engine-Knopf in der Partie statt der Hinweise; absichtliche Fehler nur für die eigene Stufe (S22) (Opus, Zweig `layout-einstellungen`; Nächstes: Eichung Punkt 6 weiter); davor 0.2.79 Plan „Genauigkeit und Spielstärke neu eichen“ festgehalten (Opus, Nächster Schritt Punkt 6); davor 0.2.78 Stil-Fehler behoben: Der Stil wählte nahe am besten Zug der Engine statt am Zug der Stufe, Bots mit Stil waren dadurch in den Stufen 1 bis 4 fast so stark wie die Engine; jetzt Bezug auf den Zug der Stufe, Anpassungen gegen „zu stark“ aus 0.2.74 bis 0.2.76 zurückgenommen (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: 53 Bots mit korrigiertem Stil neu messen, Liste in `buch/arbeit` bzw. ENTSCHEIDUNGEN „Messung aller 64 Bots“, Ausreißer anpassen); davor 0.2.77 Messfehler behoben: Paarungen wurden am ersten Bindestrich getrennt, 25 Bots mit Bindestrich waren falsch gemessen; Frau Berger und Frau Ortega zurückgenommen, Yara mit Fleck „ruhig“ (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: die 25 Bots neu messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.76 Bot-Messung Stufen 1 bis 6: Greta, Paul, Hanna und Elif nachgebessert, Leon, Ayşe und Sophie bleiben als Stärkste ihrer Stufe (verlieren gegen die nächsthöhere; benachbarte reine Stufen trennen 10 : 0) (Opus, Zweig `werkzeuge-textarbeit`; Nächstes: Matteo, Ben und die Stufen 7 und 8 messen, Ergebnis in ENTSCHEIDUNGEN „Ergebnis der Messung aller 64 Bots“ nachtragen, Ausreißer anpassen); davor 0.2.75 Aufgabenseite in der App (Opus, Zweig `autor-aufgaben`: `docs/AUFGABEN_AUTOR.md` als Seite nach drei Sekunden Druck aufs Zahnrad, Links, Haken, Notizen, Text für den Chat); davor 0.2.74 Messung aller 64 Bots, Stufen 1 bis 5 vollständig: zwölf zu starke und vier zu schwache Bots über Phasenstufe und teure Fehlerart angepasst (Fable, Zweig `werkzeuge-textarbeit`; Stufen 6 bis 8 laufen noch, Nächstes: deren Ergebnis auswerten und in ENTSCHEIDUNGEN nachtragen); davor 0.2.73 Lichess-Aufgaben im Training geprüft (angeschlossen), Lizenzen ergänzt, X5 nach Regel 9 (Opus, Zweig `lichess-lizenzen`); davor 0.2.72 Spielbewertung an sieben chess.com-Partien des Autors geeicht (Fable, Zweig `werkzeuge-textarbeit`: neue Stützstellen Genauigkeit → Spielstärke, etwa 500 Punkte tiefer, Abweichung zu chess.com im Mittel 0; Urteilswort je Phase als farbige Marke; Mittelspiel nach Taktik und Strategie getrennt, Regel des Sicherheitsblicks; Messlauf `messen:vergleich`); davor 0.2.71 30-Minuten-Plan (Opus, Zweig `dreissig-minuten`, AP 13 Stufe 3: geführte Einheit mit Uhr, Tag A und B im Wechsel, Bereiche des Studientags; damit alle Trainer spielbar); davor 0.2.70 Abweichungsmodus (Opus, Zweig `abweichung`, AP 13 Stufe 3: die Engine verlässt das Buch, der Leser antwortet, Bewertung und Einschätzung); davor 0.2.69 Planbilanz-Übung (Opus, Zweig `planbilanz`, AP 13 Stufe 3: Planfragen mit Antwortauswahl, LAP, Wettrennen); davor 0.2.68 Werkzeugabweichungen aus der Textarbeit geprüft (Fable, Zweig `werkzeuge-textarbeit`: neun von zwölf Gruppen waren erledigt, Isolani-Besitzer in der Richtung und Sonderfall 6. Reihe aus Verteidigersicht umgesetzt, Zeit-Zählhilfe als Buchbefund B6); davor 0.2.67 64 Gegner mit Porträts (Fable, Zweig `bots-galerie`: acht Bots je Stufe mit Stil, Fehlerliste und blinden Flecken, Porträts aus DiceBear „Personas“, Gegnerwahl als Porträtgitter mit Sprechblase, Messung je Bot); davor 0.2.66 Denkroutine-Trainer (Opus, Zweig `denkroutine`, AP 13 Stufe 3: eine Minute, zwei Kandidaten mit stärkster Antwort, Vergleich mit der Engine); davor 0.2.65 Fehlerdatenbank (Opus, Zweig `fehlerdatenbank`, AP 13 Stufe 3: Einträge mit Stellung, Satz und Fehlerart der Gesamt-Checkliste, Auswertung je Woche, Trainer-Vorschlag, Knopf im Rückblick; Nutzerdaten Format 4); davor 0.2.64 Leerfälle der Werkzeugkarten (Opus, Zweig `leerfaelle`, U12: ein Satz statt leerer Befunde, kein doppelter Satz; Schicht `ui/werkzeuge/leerfall.ts`); davor 0.2.63 Datenschutz: E-Mail-Weiterleitung an goneo (Opus); davor 0.2.62 Impressum und Datenschutz mit den Angaben des Autors (E1, E2 erledigt); davor 0.2.61 Rückmeldung des Autors zu 0.2.56 (Opus, Zweig `rueckmeldung-0.2.56`: S9 gewertete Partie ohne Rücknahme und Spielhilfen, S12 nur Stellungen mit möglichen Umwandlungen (Stockfish beendet sich sonst), S13 Stil-Toleranz 0,3 mit Hinweis, S17 Phase der Buchstellungen nach dem Glossar mit „rochiert haben“ aus den Buchzügen, U5 Sonderzüge an Abb. 0.12 bis 0.19, W5 Strukturerkenner mit starken Feldern zuerst, W9 Urteil der Faktorenbilanz des Buches, W10 Warum-Fragen im Repertoire-Trainer, W12 Engine-Vergleich beim Zugerraten; X, S, R, W und U bis auf X5 und U12 erledigt; Befund D2 Glossar gegen Steckbriefe); davor 0.2.60 Abhakliste der Fehlerarten (Fable, Zweig `fehlerarten-abhakliste`, Rest aus S7: Karte „Absichtliche Fehler der Engine“ in den Einstellungen, Vorliebe `erlaubteFehlerarten`, Schnitt mit der Liste der vorgefertigten Gegner beim Anlegen einer Partie); davor 0.2.59 Brillant zweiter Schritt (Fable, Zweig `brillant-annehmbar`: Opfer nur, wenn der Gegner die Figur legal nehmen kann; gezogene Figur zählt auch schon angegriffen; Opfererkennung in `engine/opfer.ts`; Prüfstand 59 von 100 bei 19 Fehlalarmen); davor 0.2.58 Anmerkungen des Autors vom Abend (Fable, Zweig `oberflaeche-toene`: Töne für Schach, Matt, Remis und Warnung; roter Hinweis und Satz bei gesperrter Figur; Schlagring statt Punkt; Figurensatz „Holz“ jetzt Merida; Stern für gewertete Partien); davor 0.2.57 blinde Flecken vollständig (Fable, Zweig `blinde-flecken-2`: Röntgen, Zwischenzug, Grundreihe; Blindheit auch gegenüber gegnerischen Zügen dieser Art; Messung mit allen Flecken); davor 0.2.56 Engine-Variante im Rückblick (Fable, Zweig `rueckblick-variante`, Empfehlung R5: Hauptvariante je Stellung gespeichert, Rückblickkarte „Danach etwa …“); davor 0.2.55 Nachlesen im Buch zu allen Rückfragen (Opus: X1 9.23/9.41, X2 9.42, X4, C1, C2, C5, T1, U6, W6/T5, W11, E3 umgesetzt; S17, C3, W5, U5, D1 beim Autor); davor 0.2.54 Brillant am Prüfstand von chess.com (Fable, Zweig `opfer-pruefstand`: Opfer ab Netto 1, nur die gezogene Figur darf vorher schon angegriffen sein, brillant nur bei gutem Stand danach, nicht aus dem Schach, zweitbester nicht ohnehin gewinnend; 100 Brillant-Züge aus chess.com-Partien als lokaler Prüfstand); davor 0.2.53 Studien lösen und Zug erraten (Opus, AP 13 Stufe 3: Zugfolgen aus Kapitel 10 und 11, Rückfragen W11, W12); davor 0.2.52 Stufen 1 bis 3 menschlicher (Fable, Zweig `stufen-menschlich`, Empfehlung R4: Tiefengrenze statt Skill Level 0, gewichtete Zugwahl mit Temperatur, Fehlerneigung nach Lage, Strähne und Tagesform; Stufen neu gemessen); davor 0.2.51 Vergleich mit chess.com an drei Partien (Fable: Abtausch ist kein Opfer mehr, „stark“ nur vor klarem Gewinn, S18 Spielstärke aus der Genauigkeit, T4 Fallen aus Kapitel 2 und 3, in entschiedener Stellung „?!“ erst ab drei Bauern und kein „!“, 2 s Rechenzeit während der Partie; neue Regel 9 in CLAUDE.md: Empfehlungen gleich umsetzen); davor 0.2.50 Genauigkeit wie bei chess.com (Fable, Zweig `auswertung-chesscom`: Genauigkeit wie bei Lichess aus gewichtetem und harmonischem Mittel, „verpasst“ vor „patzer“, „bester“ nur der Zug der Engine, Platzhalter in der Zeile „Zeichen“ behoben; Rechentiefe war nicht die Ursache); davor 0.2.49 Endspieltrainer (Fable, Zweig `endspieltrainer`: 78 Buchstellungen aus Kapitel 8 und 9 mit Stockfish geprüft, gegen die Engine gewinnen oder Remis halten, Kippen erkannt, gestufte Hilfen); davor 0.2.48 Zielbilanz-Übung, Faktorenbilanz- und Repertoire-Trainer (Opus, AP 13, Buchstellungen und Zugfolgen der Kapitel 2 und 3, Lösung aus den Werkzeugen und dem Buch); davor 0.2.47 Empfehlungen vorab umgesetzt (Opus: S9 Rücknahme ungewertet, K5 kein „??“ bei klarem Gewinn, R3 „Geschätzte Spielstärke“, C8 kein Minderheitsangriff gegen vorgerückten Kandidaten, T1 gleich gute Engine-Züge in vier Übungen, U9 Wiederholung für Taktik und Falle; Widerspruch des Autors genügt); davor 0.2.46 Bots mit Persönlichkeit (Fable: blinde Flecken als Zugarten, die ein Gegner nicht sieht; 18 vorgefertigte Gegner mit eigener Fehlerliste und blinden Flecken; Stufen je Phase verborgen; blinde Flecken auch für eigene Gegner); davor 0.2.45 AP 13 Teil 3 (Opus): Taktiktrainer, „Falle oder Köder“ und Strukturerkenner auf Fables Trainerdaten, Hinweis „Nur dieser Zug“ bei Übungen, Empfehlungen zu allen offenen Rückfragen in `docs/AUFGABEN_AUTOR.md`; davor Lesart der Phase: Mittelspiel, sobald eine Seite entwickelt ist oder das Material ungleich ist; „Bauern entscheiden“ nur bei Freibauer oder wenig Material; Erklärung am Phasenwechsel im Rückblick (Befund S17: Abb. 11.4); davor 0.2.43 „M“ und „E“ in der Zugliste, Zusatzregel „Zug 15“ gestrichen; davor 0.2.42 Ergänzungen des Autors vom Abend (Fable: Wertung nur aus der Grundstellung, Wertung zurücksetzen, eigene Gegner mit Fehlerarten und Spielstil, Wertungskurve je Phase); davor 0.2.41 Spielen nach den Wünschen des Autors vom Nachmittag (Fable: zwölf vorgefertigte Gegner, Mensch gegen Mensch, Spielhilfen zuschaltbar, Partienkachel mit Ergebnis und Stärke beider Seiten, Wertung nach Elo mit Kurve in den Einstellungen, Zusatzregeln für die Phase, Stellungseditor); davor 0.2.40 Spielen nach den Ideen des Autors (Fable: Zugklassen wie bei chess.com, Phasen in Kurve und Spielstärke, Auswertung im Hintergrund, Stufe je Phase, Fehlerprofile je Phase); davor 0.2.39 Rückmeldung zum Nachtest bis N174 (Fable, Zweig `rueckmeldung-0.2.39`: Figurensätze, Nummernsprung, Werkzeugtexte, Rückblick-Karte mit Erklärung, „!“, Spielstärke, Eröffnung wählen) und die Trainerdaten (Fable, Zweig `trainerdaten`, zusammengeführt); davor 0.2.38 H Rückblick nach der Partie (Zweig `rueckblick`); 0.2.37 AP 13 Teil 1 und 2: Übungen des Buches lösen, Wiederholung, erste Trainer (Opus, Zweig `nacht-ap13`; davor 0.2.36 AP 11 Kalibrierung (Fable), 0.2.35 neuer Buchstand, 0.2.34 erster Stand im öffentlichen Repository `dobili/SvGa_Public`) · Nächstes: Nachtest N182 bis N200, Rückfragen U1 bis U11 in `docs/AUFGABEN_AUTOR.md`; Trainerdaten von Fable zusammenführen · Die ganze ältere Arbeitsgeschichte (Prüfhilfen, Berichte, Archiv) liegt im früheren privaten Repository des Autors

Jede neue Sitzung liest zuerst `CLAUDE.md`, dann diese Datei, und macht beim Abschnitt
„Nächster Schritt“ weiter.

## Freigaben des Autors

- 13.10.2026: Pflichtenheft, technisches Konzept und Bildschirmentwürfe angesehen und einverstanden.
- 13.10.2026: AP 0 (Gerüst) und AP 1 (Durchstich) freigegeben, dazu alles, was ohne seinen Eingriff
  geht (also auch AP 2 Datenpipeline). Er wünscht eine **Test-Checkliste** für den Handytest.
- 13.10.2026 abends: AP 2 vor seinem Handytest vorziehen, eigener Zweig `ap2-datenpipeline` erlaubt.
  `pruefe_buch.py` liegt in `dobili/schachbuch-quellen` unter `werkzeuge/`; seine Prüfungen sollen
  in die Pipeline.
- 14.10.2026: AP 3 ebenfalls vor dem Handytest (Pipeline-Arbeit). Modell gewechselt auf **Fable**.
- Der Autor möchte erinnert werden, wann ein Wechsel auf Fable sinnvoll ist (AP 3, 7, 9, 11).
- 17.10.2026 nachmittags: **Empfehlungen gleich umsetzen** (CLAUDE.md, Regel 9): Rückfrage mit
  Empfehlung dokumentieren, dann sofort umsetzen; Widerspruch genügt für den Rückbau. Warten nur,
  wenn Umsetzen und Rückbau verwickelte Probleme machen könnten. Gilt auch für Opus.
- 14.10.2026: Teil E (Zugfolgen) freigegeben, alle 251 Beispiele. Version 0.2.3 nach dem Nachtest
  vollständig getestet: **AP 5 freigegeben** (damit AP 2 bis AP 6). Der Autor erlaubt Pushes nach
  `main`, wenn sinnvoll. AP 7 startet in einer **neuen Sitzung mit Fable** (ein Modellwechsel im
  langen Verlauf würde den ganzen Chat neu einlesen).

## Konten und Umgebung

- GitHub: Konto `dobili`. Öffentliches Repository `dobili/SvGa_Public` (seit 16.10.2026, GPL),
  davor das private Repository des Autors (jetzt Archiv). Claude-GitHub-App für `dobili/SvGa_Public`
  und `dobili/schachbuch-quellen` (privat, Buchquellen).
- Cloudflare: Worker `schach-von-grund-auf`, seit 16.10.2026 mit `dobili/SvGa_Public` verbunden
  (Root directory `app`, Produktionszweig `main`, Vorschau-Builds an). Nach dem Verbinden baut
  Cloudflare erst beim nächsten Push, nicht sofort.
- **Domain:** Der Autor hat am 15.10.2026 `schach-von-grund-auf.com` bei Cloudflare registriert und
  mit dem Worker verbunden (App unter `https://schach-von-grund-auf.com/app/`, Startseite des
  Buches unter `/`, QR-Ziel `/installieren/`). Davor liefen die Tests über `*.workers.dev`.
- **E-Mail:** `kontakt@schach-von-grund-auf.com` (vom Autor eingerichtet, 15.10.2026). Gedacht für
  Impressum, Datenschutz, „Fehler melden“ und die Startseite; seit 0.2.62 mit den übrigen
  Impressumsangaben eingetragen.
- Netzzugang der Cloud-Umgebung: am 13.10.2026 um 22:04 vom Autor auf „Voll“ gestellt (beide
  Umgebungen „Default“). Gilt für Sitzungen, die danach starten. Die Sitzung davor hatte nur GitHub.
- Ein Testzweig `probe-ci` liegt noch im Repository (ließ sich über den Proxy nicht löschen).
- Sitzung vom 13.10.2026 abends: npm und PyPI erreichbar, normaler Ablauf (siehe `CLAUDE.md`).
  Die Sitzung arbeitete auf `ap0-geruest` und spiegelte jeden Stand nach
  `claude/funny-bardeen-e7wpzs` (Vorgabe der Sitzungsumgebung). Einen eigenen Zweig
  `ap1-durchstich` gibt es nicht: AP 1 liegt mit AP 0 zusammen auf `ap0-geruest`.

## Erledigt

### AP 0 Gerüst – fertig

- `LICENSE` (GPLv3), `README.md` mit Wegweiser, `CLAUDE.md`, `.gitignore` (Buchquellen ausgeschlossen)
- Figuren: `pipeline/figuren/erzeuge_figuren.py` → `app/src/ui/brett/figurenpfade.generiert.ts`
  (SkakNew, LPPL 1.2 oder neuer, Lizenztext 1.3c in `app/public/lizenzen/`)
- Schemas: `schemas/abbildung.schema.json`, `kapitel.schema.json`, `index.schema.json`
- App-Gerüst `app/`: Vite 8.3.4, React 19.3, TypeScript 6.0.3 (strikt), vite-plugin-pwa 2.0
  (eigener Service Worker `src/sw.ts`), chessops 0.15.1, Stockfish 19.0.1, ESLint 10, Prettier 3.9,
  Vitest 5, Playwright 1.64 mit axe-core. Versionen fest in `app/package.json`.
- Typen aus Schemas: `app/skripte/erzeuge-typen.mjs` → `src/daten/generiert/` vor jedem tsc/Build
- Engine-Kopie beim Build: `app/skripte/kopiere-engine.mjs` → `public/engine/`
- Größenbudget beim Build: `app/skripte/pruefe-groesse.mjs` (25 MB; aktuell 2,5 MB)
- App-Symbole: seit 0.2.106 `app/skripte/erzeuge-appsymbol.mjs` (goldener Springer aus dem Cover, Startbildschirm) und `app/skripte/erzeuge-symbole.mjs` (weißer Springer auf Navy, nur Browser-Tab `symbol.svg`) → `public/symbole/`
- Cover als WebP: `app/public/cover.webp` (aus `buch/a1/cover_a4.pdf`, 480 px breit)
- CI `.github/workflows/pruefen.yml`: Pipeline (ruff, pytest, Daten gegen Schemas ohne
  Buchquellen), App (Typen, ESLint, Prettier, Vitest, Build, Größenbudget,
  `wrangler deploy --dry-run`), Oberfläche (Playwright Chromium + WebKit in Handygröße).
  **Erster Lauf am 13.10.2026: alles grün, 16 von 16 Oberflächentests.**
- Cloudflare: `app/wrangler.jsonc` (Worker `schach-von-grund-auf`, statische Dateien aus `dist/`),
  `app/public/_headers`; Klickanleitung für den Autor `docs/archiv/stand-0.2.30/CLOUDFLARE.md`
- Doku: `docs/ARCHITEKTUR.md`, `docs/BEGRIFFE.md`, `docs/LIZENZEN.md`, README je Modulordner

### AP 1 Durchstich – fertig, wartet auf den Handytest des Autors

- Schachlogik: `schach/angreifer.ts` (mit Batterien), `schach/abtausch.ts` (billigste Figur zuerst,
  beide Seiten dürfen aufhören), `schach/notation.ts` (deutsche Notation)
- Werkzeug **k1-zaehlen** (`analyse/k1-zaehlen.ts`) mit gemeinsamer Werkzeug-Schnittstelle
  (`analyse/werkzeug.ts`, `register.ts`). Referenztests reproduzieren die Buchpfeile von
  Abb. 1.6, 1.26 und 1.28 exakt (aus `kap01.json`).
- Engine-Dienst (`engine/engineDienst.ts`): Stockfish 19 lite single im Web Worker, ein Auftrag zur
  Zeit, Abbruch, Messung von Start- und Rechenzeit; Vitest mit der echten Engine unter Node.
- Bildschirme: Installationsseite (Cover, „App installieren“, iPhone-/Mac-/andere Anleitung,
  Offline-Fortschritt in Prozent, „Erst im Browser ausprobieren“, Lizenzen), Buch (Nummernfeld mit
  Vorschlägen, „Zuletzt“, Kapitel mit Abbildungen), Abbildung (SVG-Brett nach den Buchmaßen,
  Feld antippen → Zählen, Engine-Karte, Blättern, Bildunterschrift mit Verweisen), Ich
  (App-Version, Datenstand, Offline bereit, Nach Update suchen, Fehler melden), Lizenzen,
  „Folgt mit einem Update“ für Training, Spielen, Nachschlagen.
- Update-Hinweis „Neue Version verfügbar – Jetzt aktualisieren“ (nur nach Tippen)
- Navigation als Stapel, Android-Zurück über einen Verlaufseintrag
- Dunkler Modus, Kontrast nach axe ohne schwere Verstöße
- Test-Checkliste für das Handy: `docs/TESTANLEITUNG.md` (iPhone und Android getrennt)
- **Änderung 15.10.2026 (Autor):** Die Installationsseite wird zur statischen Startseite des
  Buches unter `/` (Cover, Beschreibung, Shops, Installationsteil); die App zieht nach `/app/`, der
  QR-Code zeigt auf `/installieren/`. Entscheidung und Adressen: `docs/ENTSCHEIDUNGEN.md`,
  Abschnitt „Startseite des Buches vor der App“. Umgesetzt in Version 0.2.27.

### AP 2 Datenpipeline – Daten fertig (Zweig `ap2-datenpipeline`)

- **Prüfungen aus `pruefe_buch.py`** in `pipeline/pruefen/buch.py` (Nummern lückenlos und eindeutig,
  Verweise mit Ziel, Glossaranker, `\ref`/`\cite`, Regel R10.4, Stil R7.6/R7.8) und
  `pipeline/pruefen/abbildungen.py` (Lehrbilder ohne König erlaubt, Matt ohne Nennung, Zugseite nach
  erster Nennung). Ergebnis auf den Quellen vom 13.10.2026 wie beim alten Skript: 0 Fehler, 0 Hinweise.
- **Fehler im Leser behoben:** Satzende-Punkt hinter dem letzten Zug („5. Se5.“) ergab 22 falsche
  Zugseiten-Warnungen.
- **Datenlauf über alle Kapitel 0–12:** 765 Abbildungen, 86 Übungen (Übung 1–86 mit Lösung),
  255 Glossareinträge, 13 Steckbriefe, 17 Zielbilanzen, 18 Faktorenbilanzen; 0 Fehler, 0 Warnungen,
  11 Hinweise (10 Lehrbilder ohne König, Abb. 0.2 ist ein Bild). Bericht
  `docs/berichte/datenlauf-2026-10-13.md`. Daten 1,2 MB, App gesamt 3,6 MB.
- Neue Module: `lesen/quellen.py`, `lesen/verzeichnis.py` (Labels, Literatur, Glossaranker wie
  LaTeX), `lesen/uebungen.py`, `lesen/glossar.py`, `lesen/bilanzen.py`, `bauen/inhalte.py`;
  Textwandler mit Absätzen, Zustandszeichen, `\ref`, `\cite`, `\glseite`, Begriffsverweisen.
- Neue Schemas: `text`, `uebung`, `bilanz`, `glossar`; `kapitel` und `index` erweitert.
- App: alle Kapitel im Buch-Bildschirm, Lehrbilder ohne Engine-Knopf, Bildunterschrift zeigt auch
  Absätze und Zeichen. Tests: 32 Pipeline, 62 App (davon Daten-Zusammenhang und k1-zaehlen auf allen
  765 Abbildungen unter 50 ms), 10 Oberflächentests lokal (CI zusätzlich WebKit).

### AP 3 Zugfolgen-Verfahren – Pipeline fertig, Entwürfe warten auf Freigabe (Zweig `ap3-zugfolgen`)

- `lesen/zugfolgen.py`: alle 2738 `\zugfolge`-Stellen lesbar (deutsche Notation, Zugzeichen,
  Langnotation, „e.p.“, Doppelschach), 2347 Zugfolgen mit Zusammenhang (Fließtext, Unterschrift,
  Übung, Lösung), Verweise auf Abbildungen davor und danach; dazu die Züge aus „Nach …“-Unterschriften.
- `zugfolgen/nachspielen.py`: Variantenbäume je Beispiel, Anschlusssuche (Reihenfolge im Dateikopf),
  Schach-/Mattzeichen zählen mit, Nebenvarianten, ein Beispiel je Eröffnung, Abbildungen gehören
  zum Beispiel ihres Abschnitts, Fortsetzungen in späteren Kapiteln (Kapitel 5/6 → Kapitel 2).
- Ergebnis auf den Quellen vom 13.10.2026: **196 Beispiele, 3213 Züge, 436 Abzweigungen,
  640 von 765 Abbildungen erreicht** (Kapitel 1, 3, 4, 12 vollständig; Kapitel 0 und 5 enthalten
  viele Lehrbilder ohne Zugfolge). Befunde für den Autor im Bericht: 4 nicht spielbare Züge,
  3 Zugfolgen ohne Anschluss, 2 Unterschriften, deren Züge nicht zur Abbildung führen,
  Zugnummern und fehlende „+“ als Hinweise. **Korrektur (AP 4):** Diese Befunde waren nicht alle
  echt. Die Durchsicht in AP 4 ergab, dass 7 der 9 Warnungen Fehlgriffe der Pipeline waren (etwa
  Kapitel 7, Zeile 1005: die Lösung zu Abb. 7.56 zählt ab der Übung, die Pipeline hängte
  „2... Ke8 3. Td8#“ an einen fremden Baum).
- `zugfolgen/pgn.py`: PGN-Entwürfe in `inhalte/de/zugfolgen/kapNN/` (`[Status "entwurf"]`), nie
  überschriebene freigegebene Dateien, Einlesen und Abgleich freigegebener Beispiele in die
  Kapiteldaten (`beispiele`, `abbildung.beispiel`); Schema `schemas/beispiel.schema.json`.
  Anleitung zur Freigabe: `inhalte/de/README.md`.
- `zugfolgen/zugzeichen.py`: Engine-Prüfung der Zugzeichen (Stockfish 19 lite unter Node, Tiefe 14),
  Aufruf `--zugzeichen`, Hinweise im Bericht; Schwellen sind Startwerte.
- Tests: 39 Pipeline-Tests (eigenes Testkapitel `kap10_zugfolgen.tex`, Engine-Test wird ohne
  Engine übersprungen), App 66 Tests, 10 Oberflächentests.

### AP 4 Zugfolgen erfassen – vorbereitet (Zweig `ap4-freigabe`, Opus)

- **Prüfhilfe** `docs/freigabe/kapNN.md` und Übersicht `docs/freigabe/README.md`
  (`pipeline/zugfolgen/freigabe.py`, bei jedem Datenlauf neu): je Beispiel Start, Hauptlinie in
  deutscher Notation mit Abbildungen am Zug, Abzweigungen mit LaTeX-Zeile, Befunde mit
  Einschätzung, Hinweis auf Beispiele mit gleicher Startstellung. Status „verworfen“ für Entwürfe,
  die nicht in die App sollen; veraltete Entwürfe löscht die Pipeline.
- **Einschätzungen** `inhalte/de/einschaetzungen.json`: alle verbliebenen Befunde zu den Zugfolgen
  von Hand geprüft. Ergebnis: **ein echter Buchbefund** (Kapitel 6, Abb. 6.29: „22... Dg2“ ist
  Matt, im Buch fehlt „#“), 2 Warnungen ohne Buchfehler (Abb. 7.24 ohne Ausgangsstellung, Drohung
  in der Lösung zu Abb. 9.45), 4 Zugzeichen-Hinweise durch falsch angehängte Erwähnungen (mit
  Anweisung, welcher Zweig im Entwurf zu löschen ist), 2 Studien-/Aufgabenfälle, 7 Fälle
  „Ermessen des Autors“ (Engine weicht auch bei Tiefe 22 ab).
- **Zuordnung genauer** (`zugfolgen/anschluss.py`, aus `nachspielen.py` ausgelagert): Lösungen
  bleiben im Baum ihrer Übung und zählen auch ab der Übung; Übungen wandern nicht in fremde
  Übungsbäume; Unterschriften und Text vor seinen Diagrammen nur, wenn sie die Abbildung
  erreichen; erneute Erwähnungen ohne Kopie; „x“ und „+“ zählen. Ergebnis: **193 Beispiele,
  3191 Züge, 639 von 765 Abbildungen** (die fehlende, Abb. 8.50, war vorher falsch verknüpft),
  **2 Warnungen statt 9, keine Zugnummer-Hinweise mehr.**
- **Engine-Prüfung reproduzierbar** (neue Partie je Suche) und zweistufig (Tiefe 14, Bestätigung
  mit Tiefe 22): 13 statt 25 Zugzeichen-Hinweise. Lauf mit `--zugzeichen` etwa 4,5 Minuten.
- Tests: 43 Pipeline-Tests (Testkapitel um Übung mit relativer Zählung und kurze Unterschriften
  erweitert, Prüfhilfe, Status „verworfen“).

### AP 6 Lösungserklärungen – Entwürfe fertig (Zweig `ap4-freigabe`, Opus)

- **86 Entwürfe** in `inhalte/de/texte/loesungen-kap00.json` bis `kap12.json`: je Übung
  Lösungszüge, akzeptierte Alternativen, Motiv und zwei bis drei Sätze, verdichtet aus der
  Buchlösung. Lesefassung: `docs/freigabe/erklaerungen.md`.
- `pipeline/texte/loesungen.py`: Schema `schemas/loesungstexte.schema.json`, Prüfung gegen das Buch
  (Übung, Nummer, Züge spielbar, erster Zug in der Buchlösung), Engine-Prüfung mit `--zugzeichen`,
  freigegebene als `uebung.erklaerung` in `kapNN.json`. Alle 86 Entwürfe ohne Befund.
- Tests: 47 Pipeline-Tests (neu `test_loesungstexte.py`, prüft auch alle Entwürfe im Repository).

### AP 4 Empfehlungen zur Freigabe (Zweig `ap4-freigabe`, Opus)

- **Feinere Zuordnung:** Fortsetzungen aus früheren Kapiteln (Kopie des früheren Beispiels),
  Übungsdiagramme als eigene Abschnitte, Alternativen in Klammern ohne Einfluss auf die Hauptlinie,
  „nach N.“ mitten in Unterschriften ohne Befund. Ergebnis: **207 Beispiele, 662 von 765
  Abbildungen**, jede erreichte Abbildung steht in einem Entwurf.
- **`inhalte/de/empfehlungen.json`** (`pipeline/zugfolgen/empfehlungen.py`):
  - 15 Empfehlungen zu Beispielen mit gleicher Startstellung (zusammenführen, Vorlauf übernehmen,
    aufteilen, verwerfen) mit Begründung; Übungen automatisch „getrennt lassen“.
  - Alle 103 Abbildungen ohne Zugfolge eingeordnet (Lehrbild, Skelett, Mattbild,
    Endspiel-Lehrstellung, Übungsstellung, Partiestellung, gedachte Stellung). 27 als „Zugfolge
    möglich“ mit maschinell geprüftem Zug (etwa Abb. 0.12 → 0.13 mit O-O).
  - Die Prüfhilfe zeigt beides: Empfehlung unter dem Beispiel, Tabelle am Ende jeder Datei.
- Tests: 55 Pipeline-Tests (neu `test_empfehlungen.py`, prüft auch die Datei im Repository).

### Handytest AP 0 und AP 1 (14.10.2026)

- Getestet vom Autor: iPhone (Safari, installiert), MacBook Safari, MacBook Chrome. Punkte A bis G
  ohne Fehler, Update von 0.1.0 auf 0.1.1 klappte. Kein Android-Gerät zur Hand.
- Messzeile der Engine (Abb. 1.26, 2,5 s Rechenzeit, Start 0,1 s): iPhone Tiefe 23,
  1273 Tsd. Stellungen/s; MacBook Chrome Tiefe 19, 712 Tsd. Stellungen/s.
- Hauptadresse: https://schach-von-grund-auf.bilitewski-d.workers.dev
- Anregungen des Autors, umgesetzt in Version 0.1.2: Rahmen um die App auf breiten Bildschirmen;
  zweites Tippen auf das gewählte Werkzeug erklärt es; im Bereich Ich „Alle Daten dieser App
  löschen“ mit Anleitung zum Entfernen der App.
- Nachtest 0.1.2 bestanden; Gerät des Autors: iPhone 17 Pro, aktuelles iOS. **AP 0 und AP 1 am
  14.10.2026 freigegeben.** Zwei weitere Wünsche in Version 0.1.3: Die Erklärung eines Werkzeugs
  schließt sich bei jedem Tippen daneben (nicht beim Scrollen); übereinanderliegende Pfeile werden
  leicht versetzt gezeichnet (Abb. 1.26: b6–d4 neben c5–d4), nur Darstellung, Buchdaten unverändert.

### AP 5 Kernoberfläche – fertig, freigegeben 14.10.2026 (Zweig `ap5-oberflaeche`, Opus)

Inhalt laut Konzept 15.1: Navigation, Nummernfeld, Kapitel, Abbildung, Nachspielen, Weiterspielen,
Skelett-Ansicht, Glossar, Denkroutine, Checkliste, Einstellungen, Installationsseite, Impressum,
Updates, Trainingsmenü mit allen Trainernamen. Teilschritte:

1. **Nachspielen – fertig.** `schach/variantenbaum.ts` (Zeile, Stellung nach Pfad, Abzweigungen),
   `ui/komponenten/Zugleiste.tsx`, `useNachspielen.ts`. Pipeline `--mit-entwuerfen` (Entwürfe als
   „Entwurf“ in der App, Antwort des Autors steht aus). Datentest: alle 662 verknüpften
   Abbildungen stehen an ihrer Stellung.
2. **Weiterspielen und Brettknöpfe – fertig.** Werkzeug „Ziehen“ (Figur und Zielfeld antippen,
   Punkte für erlaubte Felder, Umwandlung mit Auswahl); eigene Züge erscheinen in der Zugleiste,
   ein Buchzug führt im Buch weiter, „Zurück zur Buchvariante“. Letzter Zug mit hellem Schimmer.
   Brett drehen, Koordinaten (gemerkt), Skelett-Ansicht. Eigene Züge bleiben bis AP 12 (Speicher)
   nur im Bildschirm; Ziehen per Wischen folgt.
3. **Kapitelübersicht – fertig.** Ein Tipp auf ein Kapitel im Buch öffnet die Übersicht: Abschnitte
   mit allen Abbildungen als kleine Bretter (Pfeile wie im Buch, Anfang der Unterschrift), ein Tipp
   öffnet die Abbildung. Kapitelbild folgt, wenn die Bilder des Buches final sind.
4. **Nachschlagen – fertig.** Glossar mit Suche (Begriff vor Text), Eintrag mit antippbaren
   Querverweisen und Stellen im Buch (öffnet die Abbildung). Denkroutine (zwei Karten, Phasen
   aufklappbar) und Gesamt-Checkliste (jede Zeile führt zum Kapitel) aus `nachschlagen.json`,
   das die Pipeline aus `anhang_kopiervorlage.tex` und Tabelle `tab:checkliste` liest
   (`pipeline/lesen/nachschlagen.py`, Schema `nachschlagen.schema.json`).
5. **Trainingsmenü und Einstellungen – fertig; Testanleitung AP 5 in `docs/TESTANLEITUNG.md`.** Training zeigt alle
   17 Trainer aus Pflichtenheft 7 je Kapitel mit Ablauf und „folgt mit einem Update“ (auch in der
   Kapitelübersicht); `training/trainer.ts`. Ich: Brettfarben (wie im Buch, Holz, Grün), Strenge
   „Erst selbst denken“ (locker, streng; wirkt ab den Trainern), Sprache, Figurensatz und Ton
   mit „folgt“; `app/einstellungen.ts`. Impressum bleibt Platzhalter bis zu den Angaben des
   Autors. Der Autor testet nach `docs/TESTANLEITUNG.md` (AP 5) auf der Testadresse von
   `ap5-oberflaeche`.

- Teil C, Nr. 5 (Heuäcker-Studie, 1. h7?) per Endspieldatenbank geklärt: „?“ bleibt.

6. **Teil E (Zugfolgen) – zweimal unabhängig geprüft, berichtigt und am 14.10.2026 freigegeben.** Der Autor hat A bis D
   freigegeben und für E die Empfehlungen angenommen, soweit sie das Buch nicht ändern. Fünf
   unabhängige Prüfungen (je Kapitelgruppe) fanden rund 90 Beispiele mit Mängeln (Hauptlinie war
   der Fehlversuch statt der Buchlösung, Streuerwähnungen aus Tabellen als Abzweigungen,
   Sammelbäume, fehlende Züge aus Unterschriften); keiner verlangt eine Buchänderung. Alle sind
   umgesetzt, alle nicht verworfenen PGN stehen auf dem neuen Status `geprueft` (die Pipeline
   überschreibt sie nicht; in der App mit `--mit-entwuerfen` als Entwurf).
   Werkzeuge: `pipeline/zugfolgen/bearbeiten.py` (pfropfen, abtrennen, Vorlauf, Hauptlinie …),
   `python -m pipeline.zugfolgen.pruefe_pgn 0 1 … 12` (lesbar, Abbildungen an ihrer Stellung,
   keine Abbildung doppelt): 0 Befunde. `inhalte/de/empfehlungen.json` enthält nur noch die
   Einordnung der Abbildungen ohne Zugfolge.
   Außerdem: Die Pipeline liest jetzt auch `\section[kurz]{lang}`; dadurch stimmen die
   Abschnittsnummern in Kap. 2, 4, 5, 6 … mit dem Buch überein.
   **Zweite unabhängige Prüfung (fünf neue Prüfer, nur lesend):** 250 Beispiele, alle Züge legal,
   alle Abbildungen an ihrer Stellung. Rund 35 kleinere Punkte, alle umgesetzt: im Buch genannte
   Schlusszüge ergänzt (etwa k07-a14 3. Sxd6, k08-a29 2. Kd7), zwei Hauptlinien auf die Buchlösung
   (k01-a13 3... g6!, k01-a26 7... Ld7!), k07-a53, k12-a5 und k12-a6 wie die Heuäcker-Studie
   (Lösungszug vorn, Fehlversuch als Abzweigung), k05-a7 geteilt (neu k05-a11), neue Beispiele
   k06-a19 und k08-a50, Streuerwähnungen entfernt (k02-a77, a119, a135), k11-a57 und k11-a32:
   „Schwarz gab auf“ am richtigen Zug, danach als Analyse gekennzeichnet. Die Pipeline hatte
   zwei Entwürfe neu erzeugt (k04-a35 doppelt, k04-z-e4-e5-sf3 ohne Abbildung): verworfen.
   Bewusst so gelassen: k01-a13 Abzweigung 3. Dxe5+?? (bezieht sich ausdrücklich auf Abb. 1.14),
   k06-a34 (die Übung fragt genau nach 10. Lxh7+), k11-a32 Abzweigung 10. O-O-O (führt zu Abb.
   11.32), Übungsstellungen 11.99 bis 11.101 (haben eigene Übungsbeispiele), Abb. 7.45 und
   gedachte Stellungen mit Weiß am Zug zu 8.50 und 8.53 (keine Verbindung zu einer Abbildung).
   Buchbefunde nur formal (Halbzugzähler in FEN 8.17, 8.18, 8.20–8.22, 9.4; Zugnummern 7.56).
   Gegenprüfung an der sprachlich überarbeiteten Buchfassung (Autor, 14.10.2026): Daten und alle
   Züge im Text gleich (Skript-Vergleich alt/neu), neu nur 22... Dg2# (Kap. 6) und 2. Dxf2+ (Kap. 9).
   Nach der Vorgabe des Autors damit freigegeben: 251 Beispiele `freigegeben`, 13 verworfen.

7. **Handytest 0.2.0 (14.10.2026) → Version 0.2.1.** Alles lief; umgesetzt: Schimmer des letzten
   Zuges hellblau statt weiß (war auf hellen Feldern unsichtbar), Buchmarkierungen beim Ziehen und
   in der Skelett-Ansicht ausgeblendet, Trainer-Überschriften linksbündig, Brettfarbe „Holz“ mit
   Maserung (`ui/brett/Holzmaserung.tsx`, SVG-Rauschen, nur auf großen Brettern). Nachtest N8–N12.
   **Wünsche des Autors für AP 11 (Spielen gegen die Engine, Pflichtenheft 5.2 und 9 „ab einer
   Buchstellung“):** aus jeder Stellung „gegen die Engine zu Ende spielen“; Knopf für eine ruhige
   Ansicht nur mit Brett, Zugnavigation und gespielten Zügen; Züge zurücknehmen; Stufe wählen;
   Tipps auf Grundlage der Engine-Bewertung (passend zu den gestuften Hinweisen, Pflichtenheft 6).
   **Gesamt-Checkliste:** derzeit Nachschlagekarte der Tabelle aus Kap. 12. Sie bekommt ihren Nutzen
   mit AP 12/13: Fehlerdatenbank (Spalte Fehlerart), Phasen-Werkzeug (schlägt das Werkzeug vor),
   Aufruf aus den Trainern. Autor fragen, ob zusätzlich Abhaken je Kapitel (Lernstand) gewünscht ist.

8. **Version 0.2.2 (14.10.2026):** Gesamt-Checkliste als Abhakliste. Die Pipeline liest am Ende
   jedes Kapitels „Bevor du … weiterliest, solltest du Folgendes können“ (Kap. 0 als Fließtext,
   Kap. 12 „Bevor du das Buch zuklappst“): 77 Punkte in 13 Kapiteln, `pipeline/lesen/lernziele.py`,
   `nachschlagen.json` Feld `lernziele`. Die App zeigt je Kapitel Kernfrage, Stand, Punkte zum
   Abhaken, Werkzeug, Fehlerart; Haken in `app/lernstand.ts` (Merker; mit AP 12 in den
   gemeinsamen Speicher). Holz nach dem Vorbild von Lichess neu (durchgehende weiche Faser,
   Schimmer gelbgrün), Werkzeugknöpfe über der Zugleiste. Nachtest N13–N16.

9. **Version 0.2.3 (14.10.2026):** Zugleiste über dem Brett, Werkzeuge und ihre Ergebnisse direkt
   darunter (Ergebnis erscheint dort, wo getippt wurde). Rochade wie bei Chess.com über das
   Zielfeld des Königs (`schach/weiterspielen.ts`, `rochadeziel`). Holz mit Fotos echten Holzes
   (ambientCG Wood095/Wood026, CC0, `app/public/holz/`, `ui/brett/Holzfelder.tsx`) statt
   gerechneter Maserung, Figuren auf Holz schwarz. Nachtest N17–N19.

10. **Version 0.2.4 (14.10.2026, mit AP 7):** Die vier Zugknöpfe (Anfang, zurück, vor, Ende)
    stehen ganz unten in der Zugleiste, direkt über dem Brett, damit sie ohne Scrollen erreichbar
    sind (Wunsch des Autors). Nachtest N20.

### AP 7 Analyse-Grundbausteine – fertig (Zweig `ap7-analyse`, Fable)

Konzept 7.2: „Für jede Stellung berechnet der Kern einmal ein Profil, das alle Werkzeuge teilen.“
Alle Bausteine sind reine Funktionen in `app/src/schach/`, zusammengefasst in
`app/src/analyse/stellungsprofil.ts` (`profil(stellung)`, je Stellung einmal, jeder Teil erst beim
ersten Zugriff). Jeder Baustein hat Referenztests an Buchabbildungen (über
`schach/buchabbildungen.testhilfe.ts` direkt aus den erzeugten Daten):

- **Angriffskarte** (`angriffskarte.ts`): Angreifer je Feld und Farbe mit und ohne Batterien,
  gemerkt; angegriffene, ungedeckte (W1 nach Pflichtenheft 6.6) und hängende Figuren.
  Tests: Abb. 7.30, 7.33 (Turm d1 als dritter Angreifer), 7.7 (Turm a1 ungedeckt), 1.34.
- **Abtauschrechnung** (`abtausch.ts`, erweitert): bei gleichem Wert schlägt der Springer vor dem
  Läufer (Abb. 7.30: 1. Sxd5). Tests: Abb. 7.30 (verliert trotz drei gegen drei), 7.33 (+1),
  7.33 mit Turm d7 (gedeckt). Fesselungen bleiben wie im Buch unberücksichtigt (Kapitel 7,
  „Nicht überschätzen“; Pflichtenheft 6.6: „ihre Wirkung prüft F3“).
- **Strahlen und Linienmotive** (`strahlen.ts`, `linienmotive.ts`): je Langschrittfigur die
  erste und zweite Figur auf jedem Strahl; daraus Fesselung (absolut/relativ), Spieß (mit
  Schach, hinten ungedeckt), Abzug (mit Schach), Batterie. Tests: Abb. 7.4, 7.5, 7.7, 7.8, 7.9.
- **Sichere Felder** (`sichereFelder.ts`): je Figur die Zielfelder, auf denen sie laut
  Abtauschrechnung nichts verliert (ein Schlag zählt seinen Gewinn mit); Zugziele auch für die
  Seite, die nicht am Zug ist, und für Lehrbilder ohne König. Tests: Abb. 1.32 (Lh5, Le6), 7.24
  (Läufer a2 eingesperrt).
- **Bauernprofil** (`bauernprofil.ts`, `bauernschwaechen.ts`): Bauern je Linie, Inseln, Ketten
  (nur blockierte Bauern, Basis, Spitze, Stützen von außen), Duos, offene und halboffene Linien,
  Löcher, starke Felder, Mehrheiten mit Kandidat; Deckungstest, Doppelbauern, Isolani,
  rückständige und hängende Bauern, Freibauern. Tests: Abb. 5.6, 5.8, 5.15, 5.17, 5.22, 5.25,
  5.29, 5.30, 5.31, 1.26.
- **Königsumgebung** (`koenigsumgebung.ts`): Nachbarfelder, Fluchtfelder (W3 nach Pflichtenheft
  6.6, der König wird weggedacht), eigene besetzte und angegriffene Nachbarfelder, Bauernschild,
  Linien zum König mit gegnerischen Schwerfiguren, „rochiert“. Tests: Abb. 1.35, 5.12, 5.13,
  7.35, 7.36.
- **Drohungen** (`drohungen.ts`): Schachs (mit Matt), Schläge mit Bilanz des konkreten Schlages,
  Drohungen nach Konzept 7.2 (Materialgewinn oder Matt in einem, als wäre die Seite am Zug;
  entfällt im Schach), drohende Züge (nur neue Drohungen), erzwingende Züge in der Reihenfolge
  des Buches. Vorprüfung, welche Züge Schach geben können (Test: auf allen 765 Abbildungen
  gleich dem vollen Lauf). Tests: Abb. 1.23, 1.24, 1.28, 1.30, 1.34, 7.8.
- **k1-zaehlen** nutzt jetzt das Profil (Angriffskarte und Abtausch), Ergebnis unverändert.
- Laufzeit (Node, alle 765 Abbildungen, alle Bausteine): im Mittel unter 4 ms je Stellung,
  teuerster Teil die erzwingenden Züge (Mittel 1,8 ms, höchstens 11 ms). Test: unter 50 ms.
- Tests: 155 App-Tests (vorher 66), Pipeline unverändert.

Für AP 8 noch offen (keine Bausteine, sondern Werkzeuge): Angriffssektor für die goldene
Angriffsregel, Gabelfelder (W6), Zentrumskontrolle durch Figuren, Eröffnungserkennung über den
Stellungsvergleich.

### AP 8 Werkzeuge Kapitel 1 bis 4 – fertig, Abnahme offen (Zweig `ap8-werkzeuge`, Opus)

Reihenfolge laut Autor: k1-roentgen, k4-warnsignale, k4-prueffragen, k2-zielbilanz,
k3-faktorenbilanz, k1-angriffsregel, k2-eroeffnung, k1-todsuenden, k4-falle. Nach jedem Werkzeug
eine kurze Meldung an den Autor (was es kann, welche Abbildungen es reproduziert, offene Befunde).

1. **k1-roentgen – fertig (Version 0.2.5).** `analyse/k1-roentgen.ts`: vier Fragen der
   Schach-Röntgen-Regel für beide Seiten. Eigene Schachs, Schläge (mit Bilanz; verlierende nur als
   Anzahl), drohende Züge (nach stärkster Drohung geordnet, höchstens sechs mit Namen); für den
   Gegner, als wäre er nochmals am Zug, seine Schachs, Schläge und Drohungen (entfällt im Schach,
   Konzept 7.2). Frage 4 „Optimierung“ als N mit Verweis auf „Engine“. Pfeile: Gold eigene
   Schachs und Gewinnschläge, Grau Abtausch (Sxc5 in Abb. 1.23 wie im Buch), Rot Schachs und
   Drohungen des Gegners; Pfeile für drohende Züge nur, wenn es kein Schach und keinen
   Gewinnschlag gibt (Übersicht). Profil erweitert um `schachsVon(farbe)`, `schlaegeVon(farbe)`.
   Tests: Abb. 1.23, 1.24, 1.30, 1.34, 7.8; alle 765 Abbildungen unter 50 ms.
   **Werkzeugleiste** nimmt jetzt die angemeldeten Werkzeuge: „Zählen“, Werkzeuge des Kapitels,
   „Ziehen“, „Engine“; frühere Kapitel hinter „Mehr …“ (Pflichtenheft 6.1). Neues Pflichtfeld
   `erklaerung` im Werkzeug (zweites Antippen).
   Offen (Entscheidung): gestufte Hinweise (Pflichtenheft 6.1: Liste, dann Markierungen, dann
   Auswertung) zeigt die Karte noch nicht; alle Werkzeuge zeigen sofort alles. Vorschlag: mit dem
   Modus „Erst selbst denken“ in den Trainern (AP 13) umsetzen.
2. **k4-warnsignale – fertig (Version 0.2.6).** `analyse/k4-warnsignale.ts`: W1 bis W5 nach
   Pflichtenheft 6.6 für beide Seiten. Eigene Seite rot („Gefahr“), Gegner gold („Ziele“), W5
   (Schläge mit Gewinn laut Abtauschrechnung) gold mit Pfeil. Jede betroffene Figur trägt am Brett
   ihre Kennung oben rechts im Feld (`ui/brett/Beschriftung.tsx`, Feldmarkierung mit `text`,
   mehrere als „W1·W2“). W2 mit Pfeil von der Langschrittfigur. W4 über das Wegdenken der Figur
   (`schach/aufgaben.ts`: was gewönne der Gegner ohne sie sofort; Matt vor Material, je Feld eine
   Aufgabe; Abschirmen des eigenen Königs zählt), Art N, im Text „(Einschätzung)“. Profil
   erweitert um `doppelteAufgaben(farbe)`. Präzisierung der App zu W2: Ein Bauer vor einer eigenen
   Langschrittfigur auf einer Linie zählt nur als Abzug, wenn er etwas schlagen kann (sonst kann
   er die Linie nicht verlassen; vorher meldete Abb. 4.2 „Dame d1 – Bauer d4 – Dame d8 (Abzug)“).
   Tests: Abb. 4.2, 4.11, 4.13, 4.21, 4.24, 4.38, 4.45, 4.51; alle Abbildungen unter 50 ms.
   Reproduziert: W1 4.2 (Ta8), 4.45 (Dg5), 4.51 (c7, Ta8); W2 4.11 (Df3–b7–Ta8), 4.13
   (Lg5–Sf6–Dd8); W3 4.11, 4.21, 4.24; W4 4.13 (Sf6 hält d5 und d8); W5 4.5, 4.11 (Lxf3 +6),
   4.24, 4.34, 4.38, 4.41, 4.45, 4.48.
   **Befunde und Entscheidungen (an den Autor gemeldet):**
   - Abb. 4.29: Das Buch nennt den Springer f3 als W4 (einziger Verteidiger von h2). Er hat nur
     diese eine Aufgabe; Pflichtenheft 6.6 verlangt zwei Ziele. Die App meldet dort kein W4.
     Entscheidung: Buchtext oder Regel anpassen (etwa „ein wichtiges Feld genügt, wenn dort Matt
     droht“).
   - Abb. 4.21: Das Buch sieht auf der e-Linie ein W2, zwischen Turm und König stehen aber zwei
     Figuren; die Regel verlangt „direkt dahinter“. Die App meldet dort stattdessen die Fesselung
     Lb4–Sd2–Ke1. Entscheidung: Regel erweitern (Linie mit zwei Figuren dazwischen) oder Buchtext.
   - Abb. 4.13: Das Buch nennt W5 auf d5 „scheinbar“ (Sxd5?? scheitert an der Fesselung). Die
     Abtauschrechnung kennt keine Fesselungen und zeigt dort keinen Gewinn, also kein W5. Das passt
     im Ergebnis, aber die App nennt das Scheingeschenk nicht. Vorschlag: k4-falle (Engine) zeigt
     solche Scheingeschenke.
   - W1 meldet unentwickelte Türme in den Ecken fast immer (regelgerecht, aber viel). Vorschlag:
     so lassen; sonst W1 nur für angegriffene oder entwickelte Figuren.
   - W2 nannte auch Linien mit ungedecktem Turm hinter einem Bauern (Abb. 4.2: Ta1–a7–Ta8),
     regelgerecht nach „wertvoller als die vordere“.
   - (In 0.2.7 erledigt: Ein Bauer auf einer Linie zählt bei W2 gar nicht mehr, wenn er nicht
     schlagen kann, auch nicht als Fesselung; damit entfällt Ta1–a7–Ta8 in Abb. 4.2.)
3. **k4-prueffragen – fertig (Version 0.2.7).** `analyse/k4-prueffragen.ts` und
   `schach/fesselungen.ts`. Geplanter Zug: in der Abbildung der nächste Zug der Zugleiste
   (`useNachspielen.naechsterZug`, nächster eigener Zug, sonst nächster Buchzug); neues
   Eingabefeld `zug` im Werkzeug, `braucht: ["stellung", "zug"]` (Zug freiwillig).
   F1 (V): geplanter Schlag oder Schläge mit Gewinn laut Abtausch, „Warum lässt … das zu?“.
   F2 (V): vorbereiteter Text mit Verweis auf „Engine“ (die zwei stärksten Antworten in
   Schritten zu vier Halbzügen kommen mit k4-falle, weil beide die Engine im Werkzeug brauchen).
   F3 (E): alle Fesselungen, absolut immer, relativ nur mit drohendem Materialverlust (hintere
   Figur wertvoller als die Langschrittfigur oder ungedeckt, und die gefesselte Figur kann die
   Linie verlassen; ein Bauer auf einer Linie nur mit Schlag). Dazu **verdeckte** Fesselungen
   gegen den König (Langschrittfigur – Figur – Figur – König). Zweiter Teil mit geplantem Zug:
   aufgehobene, neue und bleibende absolute Fesselungen gegen dich, dazu Antworten des Gegners,
   die eine neue Fesselung gegen den König aufbauen und sofort mindestens eine Leichtfigur
   gewinnen oder mattsetzen. Pfeile: grau Fesselungslinien, rot gegen dich nach dem Zug, gold
   der geplante Zug. Werkzeugleiste bricht jetzt um (drei Werkzeuge in Kapitel 4).
   **Kalibrierung an den F3-Zeilen der Fallenchecks:** „Keine Fesselung im Spiel“ in 4.2, 4.5,
   4.29, 4.34, 4.38 (App ebenso, auch nach dem Buchzug); relativ in 4.13 (Lg5–Sf6–Dd8) und 4.17
   (Lg4–Sf3–Dd1); zweite Fesselung in 4.21 (nach axb4: Lb4–Sd2–Ke1 aufgehoben, verdeckt
   De7–Se5–e2–Ke1 bleibt, Antwort Sd3#) und 4.24 (nach Sxe4: Antwort De2 baut De2–Se4–e7–Ke8
   auf). Tests: 13 Referenztests, alle Abbildungen mit nächstem Buchzug unter 50 ms.
   **Befunde und Entscheidungen:**
   - Abb. 4.45: Das Buch sagt „Keine Fesselung im Spiel“; der Läufer b2 fesselt aber den Bauern
     g7 an den ungedeckten Turm h8 (zieht g7, fällt h8). Die App nennt sie. Buchtext prüfen.
   - Abb. 4.41 (kein F3 im Buch): Nach 4. Sxe5 nennt die App die Antwort De7 (verdeckte
     Fesselung De7–Se5–e4–Ke1, der Springer hängt). Das Buch zeigt Dg5. Kein Fehler, nur eine
     zweite Widerlegung; zur Kenntnis.
   - Kalibrierung relativer Fesselungen (App-Regel, siehe oben) und Mindestgewinn einer
     aufbauenden Antwort (eine Leichtfigur, sonst meldet 4.2 Da4 gegen b5): bitte bestätigen.
   - F2 mit Engine folgt mit k4-falle (Entscheidung der Reihenfolge, nicht des Inhalts).
4. **k2-zielbilanz – fertig (Version 0.2.8).** `schach/zielbilanz.ts` und
   `analyse/k2-zielbilanz.ts`: die drei Prüfungen aus Kapitel 2 für beide Seiten, je ja, teils
   oder nein, als zwei Spalten wie die Tabelle im Buch. Zentrum: eigener Bauer auf d4, e4, d5,
   e5 (teils, wenn der Gegner am Zug ihn laut Abtausch mit Gewinn schlägt); ohne Bauern
   Figurenkontrolle nach Pflichtenheft 6.6 (seit 0.2.10): ja, wenn eigene Figuren mindestens zwei
   Zentrumsfelder mindestens so oft angreifen wie der Gegner, teils bei einem Feld (N). In 0.2.8
   galt versehentlich eine eigene Regel (drei kontrollierte Felder). Entwicklung: Leichtfiguren auf
   ihrem Startfeld; alle weg ja, zwei oder drei weg teils, sonst nein. König: rochiert (Grundreihe,
   Linie a, b, c, g, h) und mindestens zwei der drei Schildbauern auf Reihe 2/3 (7/6): ja;
   rochiert mit gelockertem Schild teils; sonst nein. Markierungen: rot offene Leichtfiguren und
   König in der Mitte, gold haltbare Zentrumsbauern und sicherer König, grau übrige Zentrumsfelder.
   **Kalibrierung:** alle 17 Bilanztabellen aus Kapitel 2 (51 Wertungen je Seite und Ziel),
   49 stimmen (96 Prozent); der Test vergleicht jede Wertung mit dem Buch
   (`k2-zielbilanz.test.ts`, Ausnahmen nur als benannte Befunde).
   Neue Testhilfe `bilanzfaelle(art)` (auch für k3-faktorenbilanz). Gemeinsame Textbausteine in
   `analyse/texte.ts` (Figurenname, Farbe, Aufzählung „d4, e4 und d5“).
   **Befunde und Entscheidungen:**
   - Abb. 2.71 (Angenommenes Damengambit, Tabelle in der Bilanz zu Abb. 2.76): Schwarz hat keinen
     Zentrumsbauern, seine Figuren beherrschen aber e4 und d5 mindestens so oft wie Weiß. Das Buch
     wertet „teils“, nach Pflichtenheft 6.6 ist es „ja“ (wie Abb. 2.142, Buch „ja“). Buchtext
     prüfen oder Regel verschärfen.
   - Abb. 2.128 (Zweispringerspiel): Weiß ohne Zentrumsbauern beherrscht nur d4 mindestens so oft
     wie Schwarz (e4 und e5 greift Schwarz öfter an). Das Buch wertet „ja“ („Springer d3 und
     Läufer b2 beherrschen e5 und d4“), nach Pflichtenheft 6.6 ist es „teils“. Buchtext prüfen.
   - Abb. 2.16 (Berliner Verteidigung): Das Buch nennt den König auf d8 ohne Damen „sicher“; die
     App sagt nach der Regel „nein“ (nicht rochiert). Das Buch nennt das selbst eine Ausnahme;
     zur Kenntnis.
5. **k3-faktorenbilanz – fertig (Version 0.2.9).** `schach/faktorenbilanz.ts` (Material, Zeit),
   `schach/faktoreinschaetzung.ts` (Königssicherheit, Aktivität), `analyse/k3-faktorenbilanz.ts`,
   `ui/komponenten/Waage.tsx`. Material und Zeit als Vergleich mit **Waage** (Grafik, neigt sich
   zur Seite, die vorn liegt; neues Feld `waage` im Befund). Zeit nach der Zählhilfe in Kapitel 3,
   Figuren in Buchreihenfolge („Lc4, Df3 und Tf1“), mit Abzug, wenn Schwarz am Zug ist.
   Königssicherheit und Aktivität je Seite gut, teils, schlecht (N), Haltbarkeit (V, eigene Worte
   nach der Tabelle „Wie lange hält welcher Faktor?“), Fazit „wer liegt wo vorn“ mit Hinweis auf
   die Engine. Gold: Figuren, die bei der Zeit zählen; Rot: gegnerische Türme und Damen auf
   offenen Linien am König.
   **Kalibrierung an allen 18 Faktorenbilanzen** (Kapitel 3, 6, 11): Material und Zeit 36 von 36
   wie die Waage im Buch, einschließlich des Vorsprungs. Königssicherheit 32 von 36, Aktivität
   29 von 36 (Konzept 13 nennt 90 Prozent; beide sind Einschätzungen, Abweichungen immer nur eine
   Stufe): Königssicherheit 3.8 Schwarz, 3.14 Weiß, 3.47 Schwarz, 11.25 Schwarz; Aktivität 3.34,
   3.43, 6.31, 11.26 Weiß (Buch gut, App teils), 3.65 Schwarz, 11.25 Weiß, 11.26 Schwarz (Buch
   teils, App gut). Das Buch urteilt hier mit konkreten Drohungen und Plänen, die keine einfache
   Zählregel trifft; die genaue Bewertung bleibt der Engine (AP 11) überlassen.
   **Pipeline:** Bilanzen gehören jetzt zur Abbildung, deren Unterschrift mit dem Zug aus dem
   Titel beginnt (`pipeline/lesen/bilanzen.py`, Test in `test_inhalte.py`). Dadurch hängt die
   Stafford-Bilanz („nach 6. Le2!“) an Abb. 3.65 statt 3.66; erst damit stimmen Material und Zeit.
   Beim Datenlauf sind die Prüfhilfen `docs/freigabe/` mit dem aktuellen Buchstand neu geschrieben
   worden (weniger Befunde als vorher; die Buchquellen hatten sich seit dem letzten Lauf geändert).
   **Entscheidung (wichtig): Regeln für Königssicherheit und Aktivität.** Pflichtenheft 6.6 legt
   beide fest; an den Buchbilanzen gemessen treffen sie aber deutlich seltener:
   - Königssicherheit nach 6.6 („gut: Königsprüfung bestanden und keine offene Linie mit
     Schwerfigur; teils: eine Bedingung verletzt oder Rochade im nächsten Zug möglich“): 22 von 36.
     Hauptgründe: Das Buch nennt einen König ohne gegnerische Dame auch in der Mitte sicher
     (3.24, 3.77), und die künstliche Rochade (3.53, König g2) besteht die Königsprüfung nicht.
   - Aktivität nach 6.6 (Durchschnitt sicherer Felder, jede W7-Figur eine Stufe tiefer): mit den
     besten Schwellen höchstens 10 von 36, weil unentwickelte Figuren in der Eröffnung fast immer
     höchstens zwei sichere Felder haben; ohne den W7-Abzug 26 von 36.
     Die App benutzt deshalb die oben beschriebenen, am Buch geeichten Regeln (32 und 29 von 36) und
     nennt sie unter „So prüft die App“. Vorschlag: Pflichtenheft 6.6 auf diese Regeln ändern.
     Alternative: 6.6 wörtlich umsetzen (schwächere Übereinstimmung) oder beide Faktoren in AP 11
     aus der Engine ableiten. Grundsatz für alle Werkzeuge: Die Regel aus 6.6 gilt, wenn sie das
     Kalibrierziel aus Konzept 13 (90 Prozent) erreicht; sonst gilt die geeichte Regel als
     Vorschlag, bis du entscheidest.
6. **k1-angriffsregel – fertig (Version 0.2.11).** `schach/angriffssektor.ts`,
   `analyse/k1-angriffsregel.ts`: goldene Angriffsregel für beide Seiten. Sektor: Linien des
   Flügels mit dem gegnerischen König (Pflichtenheft 6.6), in dessen Brett-Hälfte. Angreifer:
   eigene Figuren außer König und Bauer, die ein Sektorfeld angreifen; Langschrittfiguren auch
   durch eine eigene Figur (kein Bauer) hindurch, die wegziehen kann. Verteidiger: gegnerische
   Figuren außer König und Bauer, die im Sektor stehen. Absolut gefesselte Figuren beider Seiten
   und überlastete Verteidiger (W4) zählen nicht und werden genannt. Urteil: Übermacht (mindestens
   drei Angreifer und mehr als Verteidiger), Gleichstand oder zu wenig. Gold Angreifer, Rot
   Verteidiger, Grau die Grenze des Sektors. Tests: Abb. 1.36 (zu wenig), 1.37 (Sf3, Ld3 und Dd1
   gegen Tf8: Übermacht), 1.12 (Se4 gefesselt).
   **Befunde und Entscheidungen:**
   - Abweichung von Pflichtenheft 6.6: Dort zählen Angreifer, die ein Sektorfeld „angreifen oder
     mit einem Zug angreifen können“, und Verteidiger, die ein Sektorfeld „decken“. Wörtlich
     umgesetzt hätte Weiß in Abb. 1.36 schon vier Angreifer (Le2–d3, Dd1–b1 …) gegen fünf
     Verteidiger, und 1.36 und 1.37 bekämen dasselbe Urteil. Das Buch zählt in beiden Abbildungen
     präzise; die App folgt deshalb dem Buch (Pflichtenheft 6.6: „Wo das Buch präzise ist, gilt
     das Buch“). Bitte 6.6 entsprechend anpassen oder anders entscheiden.
   - Abb. 1.36: Das Buch zählt nur den Springer f3; die App zählt auch den Läufer e2, der durch
     den Springer nach h5 blickt (dieselbe Geometrie wie die Dame in 1.37). Das Urteil „zu wenig“
     stimmt; die Zahl weicht ab. Zur Kenntnis.
   - Abb. 1.12: Das Buch nennt den Springer e4 als gefesselten Verteidiger; in der App erscheint er
     beim schwarzen Angriff („Se4 zählt nicht: gefesselt“), weil er auf e4 nicht im Sektor um den
     schwarzen König steht.
7. **k2-eroeffnung – fertig (Version 0.2.12).** `schach/eroeffnungsindex.ts` (Index aller
   Stellungen aus den Zugfolgen von Kapitel 2 und 3, 673 Stellungen in 24 Eröffnungen; Schlüssel
   Figurenstellung, Zugrecht, Rochaderechte, damit auch nach Zugumstellung), `analyse/k2-eroeffnung.ts`,
   `ui/komponenten/useEroeffnungsindex.ts` (lädt Kapitel 2 und 3 ab Kapitel 2). Ergebnis: Name,
   Hauptvariante oder Abzweigung, Zugfolge im Buch, Steckbrief (Kapitel 2) und ein Knopf zur
   ersten Abbildung des Abschnitts (neues Feld `sprung` im Befund, in der Karte als Verweis).
   Gehört eine Stellung zu mehreren Eröffnungen, heißt es „noch offen“ mit allen Namen; Kapitel 2
   geht dabei vor den Gambits aus Kapitel 3 (Stafford ist eine Abzweigung der Russischen
   Verteidigung). Namen in Kapitel 3 aus dem Beispieltitel, bei „Weitere Varianten“ aus dem
   Abschnitt. Erkannt: 211 Abbildungen aus Kapitel 2 und 3, noch offen 17 (gemeinsame Stämme),
   keine Buchstellung 8 (Übungen, Zugumstellungs-Beispiele). Index in 54 ms gebaut.
   Offen (Vorschlag): Eine eigene Steckbrief-Ansicht im Buchbereich (heute zeigt nur das Werkzeug
   die Steckbriefe; der Sprung führt zur ersten Abbildung des Abschnitts).
8. **k1-todsuenden – fertig (Version 0.2.13).** `schach/todsuenden.ts`,
   `analyse/k1-todsuenden.ts`. Die Zugleiste liefert die Zugfolge bis zur gezeigten Stellung
   (`useNachspielen.verlauf`, neues Eingabefeld `verlauf`). Geprüft wird je Seite nur in der
   Eröffnungsphase (Pflichtenheft 6.6: bis die drei Ziele erfüllt sind). **Regeln der App** (das
   Buch nennt die vier Sünden ohne Zählregel):
   - verfrühte Dame: Damenzug vom Startfeld ohne Schlag, mindestens zwei Leichtfiguren zu Hause;
   - Materialgier: Schlag, nach dem die Seite im Material vorn liegt, König unrochiert, mindestens
     zwei Leichtfiguren zu Hause;
   - Passivität: a- oder h-Bauernzug ohne Schlag, der danach keine Figur angreift, solange noch
     mindestens drei Leichtfiguren zu Hause stehen;
   - König in der Mitte: nach dem zehnten Zug nicht rochiert.
     Züge aus den Eröffnungen der Kapitel 2 und 3 ohne Fragezeichen sind nie eine Sünde (der
     Eröffnungsindex merkt sich jetzt jeden Buchzug mit Zeichen). Tests: Abb. 1.8 (3... Df6), 1.13
     (2. Dh5), 1.12 (König e8 nach zehn Zügen), Spanische Hauptvariante 2.11 ohne Sünde, 4. Sxe5?
     im Blackburne-Shilling-Gambit, 2... h6. Über alle Abbildungen der Kapitel 1 bis 3: 10-mal
     verfrühte Dame, 7-mal Materialgier, 20-mal König in der Mitte, 1-mal Passivität (4. h4 in
     der Caro-Kann-Übung).
     **Bitte prüfen:** die vier Regeln oben (vor allem „zwei Leichtfiguren zu Hause“ und „zehn
     Züge“). Ohne die Ausnahme für Buchzüge meldete die App in den Eröffnungen aus Kapitel 2 über
     hundert Sünden (etwa 3... cxd4 in der Sizilianischen oder Damentausch in der Berliner
     Verteidigung).
9. **k4-falle und F2 mit Engine – fertig (Version 0.2.14).** Pipeline: Fallenchecks aus
   Kapitel 4 als App-Daten (`pipeline/lesen/fallenchecks.py`, Schema
   `bilanz.schema.json#/$defs/fallencheck`, `kapitel.fallenchecks`; 14 Fallenchecks, jeder mit
   Stopp-Moment). App: `analyse/k4-falle.ts` (Angebot: der geplante Schlag, sonst der größte
   Gewinn nach W5; dazu der Fallencheck des Buches an der Abbildung des Stopp-Moments, Art V),
   `engine/fallenurteil.ts` (Schlag mindestens eine Bauerneinheit schlechter als der beste andere
   Zug: Falle), `engine/fallenpruefung.ts` (MultiPV 4, sonst zweite Rechnung nach dem Schlag),
   `ui/komponenten/FalleKarte.tsx` (Urteil, Werte, Folge; Pfeile rot Fehlzug, gold Rettung) und
   `useFalle.ts`. F2 der Prüffragen: `ui/komponenten/AntwortenKarte.tsx` zeigt die zwei
   stärksten Antworten auf den geplanten Zug, je vier Halbzüge.
   Tests mit echtem Stockfish: die nächsten Buchzüge an den Stopp-Momenten 4.11 (Lxf3), 4.21
   (axb4), 4.24 (Sxe4) und 4.38 (fxe5) sind Fallen, eine ungedeckte Dame ist ein Geschenk.
   Oberflächentest: 4.21 „Falle: Nach axb4 folgt Matt. Besser ist Sxe5.“ und F2 mit Sd3#.
   Hinweis: Die Rettung der Engine kann vom Buch abweichen (4.21: Engine Sxe5, Buch 8. e3); beides
   steht in der Karte.

**AP 8 ist damit vollständig** (neun Werkzeuge, Version 0.2.14). Offene Entscheidungen des
Autors aus AP 8, gesammelt:

- Königssicherheit und Aktivität der Faktorenbilanz: Pflichtenheft 6.6 ändern oder wörtlich
  umsetzen (Punkt 5).
- Angriffssektor: Lesart des Buches statt 6.6 (Punkt 6).
- Regeln der Todsünden bestätigen (Punkt 8).
- Kalibrierung der Fesselungen in F3 und der Aufbau-Antworten (Punkt 3).
- Befunde im Buchtext: 2.71 und 2.128 (Zentrum), 4.29 (W4), 4.21 (W2 e-Linie), 4.45 (Fesselung
  Lb2–g7–Th8), 4.13 (W5 scheinbar).
- Gestufte Hinweise (Punkt 1): Vorschlag AP 13.

### AP 9 Werkzeuge Kapitel 5 bis 7 mit Kalibrierung – fertig, Abnahme offen (Zweig `ap9-werkzeuge`, Fable)

Reihenfolge laut Autor (14.10.2026): k5-vorher, k5-felder, k5-bauern, k5-richtung, k5-figuren;
k6-lap, k6-wo, k6-planbilanz, k6-gegner (Engine); k7-warnsignale (W1 bis W7), k7-erzwingend,
k7-motiv, k7-ruhe (Engine). Je Werkzeug eine Datei `analyse/kN-name.ts`, Eintrag in
`register.ts`, Texte in `i18n/de.json`, Referenztests mit Buchabbildungen, Kalibrierung an den
Bilanzen des Buches als Test. Abweichungen vom Buch nie still korrigieren, sondern hier als Befund.

1. **Pipeline: Skelett- und Planbilanzen – fertig.** `pipeline/lesen/bilanzen.py` liest neben
   Ziel- und Faktorenbilanzen jetzt `skelettbilanz` (mit `skelettfolgerung` als Urteil) und
   `planbilanz` (mit `planplan`), Schema `bilanz.schema.json` (Art `skelett`, `plan`). Die
   Abbildung kommt aus dem Titel (`\abb{…}`). Daten: 10 Skelettbilanzen (5.14, 5.17, 5.22, 5.26,
   5.32, 5.43, 5.44, 11.43, 11.57, 11.70), 2 Planbilanzen (6.20, 11.34). Tests in
   `pipeline/tests/test_inhalte.py` und `app/src/daten/buchdaten.test.ts`.
2. **k5-vorher, k5-felder, k5-bauern, k5-richtung, k5-figuren – fertig (Version 0.2.15).**
   Neue Bausteine in `schach/`: `bauernzug.ts` (was ein Bauernzug vorn gewinnt, hinten aufgibt,
   die vier Gründe), `skelettfelder.ts` (Löcher mit „nutzbar“, sichere Felder, Springerfelder,
   Königsflügel), `skelettrichtung.ts` (Kettenrichtung, Raum, Mehrheit und Minderheit je Flügel,
   Hebel in ein oder zwei Zügen, Spannung), `skelettfiguren.ts` (Stellungstyp, guter und
   schlechter Läufer, Zielfelder, schwache Bauern mit Art); `analyse/skelett.ts` bündelt sie über
   das Profil. `bauernprofil.ts`: `fluegelbauern` (verkeilte Zentrumsbauern und Freibauern zählen
   bei der Mehrheit nicht mit, Abb. 11.43 und 11.57), `vonHinten` (Reihenfolge wie im Buch:
   „c7 und c6“). `bauernschwaechen.ts`: hängende Bauern nur abseits des Rands und beide gezogen.
   - **k5-vorher** („Vorher“): prüft den geplanten Buchzug, wenn er ein Bauernzug ist, sonst den
     letzten Zug der Zugleiste. Gold die neu gedeckten Felder, rot die Felder, die der Bauer nie
     wieder deckt (wie Abb. 5.2), dazu neue Löcher; die vier Gründe (Felder, Bauernschwäche,
     Richtung, Figur) mit Fazit „erfüllt 2 von 4 Gründen“. Reproduziert: Grundstellung e4 wie
     Abb. 5.1 und 5.2 (d5, f5 gold; d3, f3 rot; öffnet Läufer f1 und Dame d1), Abb. 5.3 (3... c5
     Hebel gegen d4), 5.4 (4. c3 beseitigt die Basis d4 ohne Stütze), 5.13 (h3 Luftloch).
   - **k5-felder** („Felder“): eigene Löcher (rot, nur nutzbare), sichere Felder und
     Springerfelder (gold), Königsflügel (Haken, Löcher, Luftloch, Grundreihe), Löcher des
     Gegners. Reproduziert: Abb. 5.6 (h6 Loch, f6 nicht), 5.8 (d5 Vorposten für Sc3), 5.12 und
     5.13 (Grundreihe ohne und mit Luftloch), 5.32 (Springerfeld e5 bis ...f6), 11.34 (Haken g6).
   - **k5-bauern** („Bauern“): jeder schwache Bauer mit Art und Kürzel am Brett (D, R, I, H, B,
     U; eigene rot, gegnerische gold als Ziele wie bei den Warnsignalen), Bauerninseln,
     Freibauern, offene und halboffene Linien grau. Reproduziert: Abb. 5.15
     (Doppelbauern c7, c6), 5.17 (Isolani d4, 3 Inseln), 5.22 (hängende c5, d5; a7), 5.26 (Basis
     d4 ohne Stütze, Kürzel B), 5.34 (c6 rückständig, a7 isoliert).
   - **k5-richtung** („Richtung“): Ketten mit Basis, Stütze und Richtung (grau Basis → Spitze),
     Raum, Mehrheit und Minderheit je Flügel mit Kandidat, Zentrumsbauern, Hebel (gold; in zwei
     Zügen „b2–…–b5“; eigene Figur im Weg wie Sf6 in Abb. 6.20), Spannung, rot die gegnerische
     Basis ohne Stütze. Reproduziert: Abb. 5.24, 5.26, 5.28, 5.30, 5.32, 6.20.
   - **k5-figuren** („Figuren“): Stellungstyp (offen, geschlossen, beweglich, halboffen,
     gemischt), je Läufer gut/schlecht/neutral nach festgelegten eigenen Bauern auf seiner
     Feldfarbe, „passiv“ hinter der eigenen Kette, Zielfelder für Springer und Türme, Tauschfrage
     (wer die Schwäche hat, behält Figuren; wer mehr Raum hat, tauscht nicht). Reproduziert:
     Abb. 5.35 bis 5.38 (die vier Typen), 5.43, 5.24, 5.26, 5.8, 6.3.
   - **Kalibrierung** (`k5-kalibrierung.test.ts`): alle zehn Skelettbilanzen, jede Zeile und
     Seite mit den Feldern und Zahlen des Buches; 39 von 40 Zellen bestehen, eine Zelle (11.57
     Figuren, Aktivität) ist Sache von k6-lap. Oberflächentests: Bauern 5.17, Vorher 5.3,
     Richtung 5.32. Nachtests N44 bis N48.
     **Befunde (Buch) und Entscheidungen (an den Autor gemeldet):**
   - Abb. 5.43 (London): „Ein dauerhaftes Loch gibt es auf keiner Seite.“ Nach der Definition des
     Buches sind d3 (Weiß) und d6 (Schwarz) Löcher (kein c- oder e-Bauer kann sie mehr decken);
     die App zeigt sie nicht, weil keine gegnerische Figur sie erreicht und hält („nutzbar“).
     Vorschlag: Buchtext „kein nutzbares Loch“, oder so lassen.
   - Abb. 11.43: „Mehrheit am Damenflügel (a2 und b2 gegen a6)“ zählt den Isolani d5 nicht zum
     Damenflügel. Regel der App: Zentrumsbauern (d, e) zählen bei Mehrheiten nicht mit, wenn sie
     verkeilt sind oder Freibauern (11.57: „Mehrheit im Zentrum“ ist eine eigene Zeile). Passt zu
     allen zehn Bilanzen; bitte bestätigen.
   - Abb. 5.12 ist bereits das Matt (Weiß im Schach); der Test zum Luftloch h3 nutzt die
     Stellung vor dem Turmzug. Kein Fehler im Buch, nur ein Hinweis.
   - Stellungstyp „offen“ weicht von Pflichtenheft 6.6 ab („kein Bauer mehr auf der d- und
     e-Linie“): Das Buch nennt Abb. 6.3 und 11.43 (je ein Isolani) und 5.17 offen. Regel der App:
     offen, wenn auf keiner Zentrumslinie Bauern beider Seiten stehen. Alle Beispiele 5.35 bis
     5.38, 6.3, 11.43, 11.70 stimmen. Entscheidung: 6.6 entsprechend ändern.
   - Pflichtenheft 6.3 zu „Vorher“ sagt „Felder dahinter, die kein Bauer mehr kontrollieren
     kann“; das Buch (Abb. 5.2) markiert rot die Felder, die _dieser_ Bauer nie wieder deckt
     (d3, f3, obwohl c2 und g2 sie decken könnten). Die App folgt dem Buch und nennt neue Löcher
     als zweite Zeile. Entscheidung: 6.3 entsprechend präzisieren.
   - Präzisierungen der App ohne Buchstelle (bitte prüfen): Löcher gelten als nutzbar, wenn ein
     gegnerischer Bauer sie stützt oder eine gegnerische Figur sie mit einem Zug erreicht und
     keine eigene Figur sie angreift (sonst meldete 11.70 „Loch a6“ wegen Da6??); Königsflügel
     (Haken, Luftloch) erst nach der Rochade; Luftloch nur für den rochierten König; hängende
     Bauern nicht am Rand (a2–b2) und erst gezogen; Hebel auch in zwei Zügen, eigene Figuren im
     Weg zählen als „erst Platz machen“; hat ein Bauer mehrere Schwächen, zählt die genauere
     (Doppelbauer, Isolani, Kettenbasis, rückständig, hängend; 5.26: d4 ist Basis, obwohl auch
     rückständig); Tauschfrage nach Schwäche und Raum (Kapitel 5, Leitfrage 4).
3. **k6-wo, k6-gegner, k6-lap, k6-planbilanz – fertig (Version 0.2.16).** Neue Bausteine:
   `schach/aktivitaet.ts` (freie Zielfelder je Figur, LAP-Reihenfolge, aktivste Figur),
   `schach/figurenziel.ts` (Zielfeld und Weg: Springer auf Löcher, Springerfelder, sonst Wirkung;
   Türme auf Linien und die 7. Reihe; Läufer; eigene Figuren im Weg machen Platz),
   `schach/sturm.ts` (Bauernzüge bis zum ersten Hebel gegen den Schild, Ziele im Schild, die nur
   der König deckt), `analyse/planlage.ts` (die fünf Lagen der Tabelle in Kapitel 6 mit Antwort),
   `analyse/planfragen.ts` (gemeinsame Texte, Plan in einem Satz), `engine/gegnerplan.ts`
   (Nullzug und Bewertung), `ui/komponenten/GegnerKarte.tsx` mit `useEngineMarkierungen.ts`.
   Werkzeugeingabe um `bilanz` (Planbilanz des Buches zur Abbildung) erweitert.
   - **k6-wo** („Wo?“): Lage (Stellungstyp, verkeilte Paare, Könige), je zutreffender Lage ein
     Befund: Kette und Hebel gegen die Basis (geschlossen); Figurenspiel in der Mitte mit der
     Zählung auf dem Zielfeld des eigenen Hebels, als stünde der Bauer schon dort (offen);
     Bauernzüge bis zum ersten Hebel für beide Seiten und eigene Linien zum König (verschiedene
     Flügel); die drei Bedingungen als Checkliste (gleicher Flügel); fixierte Schwächen oder
     Minderheitsangriff. Gold eigener Sturm und Hebel, rot gegnerischer Sturm, grau Ziel im
     Schild, gold fixierte Schwäche. Reproduziert: Abb. 6.2 (Damen-/Königsflügel), 6.3 („drei
     gegen drei“ auf d5), 6.5 (zwei gegen zwei), 6.6 (Weiß 2 Züge, Schwarz 3, c-Linie), 6.7
     (alle drei Bedingungen, h7 deckt nur der König, Ld3 greift an), 6.8 (Minderheitsangriff),
     6.10 (c6 fixiert durch d4), 11.34 (h4–h5 in einem Zug gegen den Haken g6).
   - **k6-gegner** („Gegner?“): sein Plan (Hebel gegen die eigene Basis, Sturm, Gegenschlag),
     was er jetzt droht, was du sichern musst (Basis unter seinem Hebel, Schildbauer unter seinem
     Sturm, Felder, die nur der König deckt), Prophylaxe-Hinweis, die fünf Verteidigungsmittel
     mit Anhaltspunkten aus der Stellung („Der Angriff läuft“ ab drei Angreifern im Sektor).
     Rot sein Plan als Pfeil. Darunter die Engine-Karte „Wäre Schwarz am Zug“: Nullzug, drei
     beste Züge mit Wert und Folge, roter Pfeil; im Schach kein Nullzug. Reproduziert: 6.20
     (…f5 gegen e4, Weiß muss e4 sichern), 6.13 (Sichern e6 und h7; Dame d1 tauschen; Engine:
     Lxh7+), 6.12 (Gegenschlag d4–d5 drei gegen drei).
   - **k6-lap** („LAP“): Zählung je Figur, die am wenigsten aktive Figur (rot), Vorschlag mit Weg
     (gold) und Platzmachern (grau), Tauschfrage. Reproduziert: Abb. 6.16 (Springer d2 mit b1 und
     b3; Ziel g3 über f1, der Turm f1 macht Platz, wie im Buch), 6.20 (Läufer c1 zu Hause, nach
     e3 wie 13. Le3), 6.17 (Turm e8 auf die d-Linie).
   - **k6-planbilanz** („Planbilanz“): die drei Planfragen je Seite nebeneinander, der Plan in
     einem Satz, die Planbilanz des Buches (V) an Abb. 6.20 und 11.34. Kalibrierung
     (`k6-planbilanz.test.ts`): je Zeile und Seite; 6.20 vollständig, 11.34 in der Zeile „Wo“.
   - Oberflächentests: Wo? 6.6, LAP 6.20, Planbilanz 6.20, Gegner? 6.13 mit Engine. Nachtests
     N49 bis N52.
     **Befunde (Buch) und Entscheidungen (an den Autor gemeldet):**
   - Abb. 6.16: Nach der reinen Zählung hätte der Turm f1 (nur e1) weniger Felder als der
     Springer d2 (b1, b3). Das Buch nennt den Springer. Regel der App: Leichtfiguren zuerst, dann
     Türme, dann die Dame (Türme gehören auf Linien, nicht ins Gedränge). Bitte bestätigen oder
     im Buch „unter den Leichtfiguren“ ergänzen.
   - Abb. 11.34, Planbilanz: „Springer d4 … auf e2 deckt er c3“, „Läufer e3 nach h6“, „Dame d8
     nach a5, Turm f8 auf die c-Linie“ und „Schwarz will ...Txc3 opfern“ sind Planwissen, das die
     Zählung nicht liefert (die App nennt Sc3 nach d5 und den Läufer g7). Die Engine-Karte zeigt
     den Plan des Gegners. Kein Fehler im Buch; Grenze des Werkzeugs (Art N).
   - Abb. 6.20, Zeile „Welche Figur?“: „Der Springer f6 muss dem f-Bauern Platz machen“ steht in
     k5-richtung („erst Platz machen: Springer f6“), nicht in k6-lap (dort Läufer c8). Vorschlag:
     so lassen.
   - Abb. 6.6, Tauschfrage: Das Buch nennt den Läufer g7 als aktivste schwarze Figur; nach der
     Zählung ist es der Springer c6 (der Fianchetto-Läufer hat nur zwei Felder, seine Diagonale
     ist verstellt). Vorschlag: Tauschfrage bleibt Näherung (N).
   - Präzisierung der App: Hängende Bauern stehen nebeneinander auf derselben Reihe (sonst
     meldete Abb. 6.10 d5 als hängend statt c6 als rückständig). Fehler behoben: Das Feld vor
     einem Bauern (`feldVor`) rechnete falsch; betroffen war nur AP 9.
   - Lage „offen“ heißt in der App „keine verkeilten Bauern“ (Tabelle Kapitel 6), auch wenn der
     Stellungstyp aus Kapitel 5 „halboffen“ sagt (Abb. 6.6). Lage 5 (Schwäche) steht immer in der
     Karte, als Rückfall.
4. **k7-warnsignale, k7-erzwingend, k7-motiv, k7-ruhe – fertig (Version 0.2.17).** Neue
   Bausteine: `schach/gabeln.ts` (W6 Gabelfelder), `schach/taktikmotive.ts` (die zwölf
   Grundmotive an einer Lösungszugfolge), `schach/mattbilder.ts` (zehn Mattbilder),
   `engine/ruhe.ts` (Hauptvariante bis zur Ruhe, Bilanz), `ui/komponenten/RuheKarte.tsx`,
   `variantenbaum.hauptlinie` und die Eingaben `fortsetzung` und `uebung` für die Werkzeuge.
   - **k7-warnsignale** („W1–W7“): baut auf k4-warnsignale auf und ergänzt W6 Gabelgeometrie
     (Felder, von denen ein Springer oder Bauer nach einem Zug zwei Ziele trifft: König,
     wertvollere oder ungedeckte Figur, keine Bauern; gegen dich rot, für dich grau) und W7 Figur
     am Rand (höchstens zwei sichere Felder, Art N), dazu je Signal die Motive der Buchtabelle,
     „Freibauer auf der vorletzten Reihe“ (11) und „Du stehst auf Verlust“ (12). Kennungen am
     Brett verbinden sich („W1·W2“). Reproduziert: Abb. 7.11 (W6 Sf6 gegen h5 und e8), 7.18
     (W6 Se7), 7.20 (W4 Td8), 7.24 (W7 La2), 7.25 (W7 Lb3), 7.26 (Freibauer e7, Verlust).
   - **k7-erzwingend** („Kandidaten“): Schachs, Schläge (mit Bilanz), Drohungen der eigenen Seite,
     nummeriert in Rechenreihenfolge, Nummern und Pfeile gold am Brett (höchstens zwölf); im
     Schach die Abwehrfragen. Reproduziert: 7.11 (Sd6+, Sf6+ unter den Schachs), 7.14 (Te8+,
     Th8+, dann Sxf7 (−2)), 7.44 (Tg1+, Te7+).
   - **k7-motiv** („Motiv“): spielt die Lösung nach (nächster Buchzug mit Fortsetzung, sonst
     der letzte Zug) und benennt Motive und Mattbild; bei Übungen des Buches das Motiv laut Buch
     (V) daneben. Reproduziert an den Abbildungen der Motive: 7.6 Spieß, 7.8 Batterie, 7.9
     Abzug, 7.11 Doppelschach, 7.14 und 7.16 Hinlenkung mit Gabel, 7.17 Räumung, 7.18
     Beseitigung, 7.20 Überlastung, 7.21 Zwischenzug, 7.23 Desperado, 7.25 gefangene Figur,
     7.26 Umwandlung, 7.27 Dauerschach, 7.29 Patt, 7.37 Anastasia-Matt. Kalibrierung an den 18
     Übungen (`k7-motiv.test.ts`): 16 stimmen mit dem Motiv laut Buch überein (Mattbilder
     Grundreihe, Arabisch, Erstickung, Anastasia, Boden, Damiano, Lolli als Drohung).
   - **k7-ruhe** („Ruhe“): die vier Prüfpunkte mit Anhaltspunkten (Zwischenschachs des Gegners,
     seine Mattdrohungen, Bilanz) und zur stärksten gegnerischen Drohung die fünf Abwehrfragen
     (Schlagen, Wegziehen, Decken, Dazwischenstellen, Gegendrohung; eigene Schachs als Rettung).
     Engine-Karte: Hauptvariante bis zur Ruhe (nach dem letzten Schach oder Schlag) in Schritten
     zu vier Halbzügen, Ende (Matt, Ruhe, offen), Bilanz vorher und nachher, Wert der Engine;
     goldene Pfeile für den ersten Schritt. Test mit Stockfish an 7.14 (Th8+, Bilanz 0 → +4).
   - Oberflächentests: W1–W7 7.18, Kandidaten 7.14, Motiv 7.46, Ruhe 7.14 mit Engine. Nachtests
     N53 bis N56.
     **Befunde und Entscheidungen (an den Autor gemeldet):**
   - Übung an Abb. 7.53 („Überlastung“, 1. Dxc7!): W4 findet die zwei Aufgaben der Dame d8 (c7
     und e8) nicht, deshalb meldet k7-motiv dort kein Motiv. Grund: Die Aufgabenprüfung
     (`schach/aufgaben.ts`, AP 8) zählt nur Gewinne, die ohne die Figur _neu_ entstehen; Dxc7 ist
     schon jetzt ein Schlag. Vorschlag: in AP 8-Nacharbeit prüfen (Teilschritt des Autors).
   - Übung an Abb. 7.44 („Rasender Turm und Patt“): Die App nennt das Dauerschach; das Patt nach
     Txe7 erkennt sie nur, wenn der Köder sofort geschlagen wird (Te7+ Kxe7). Grenze (N).
   - Übung an Abb. 7.56 („Damenopfer und Doppelschach“): erstes Motiv Hinlenkung, Doppelschach
     als zweites (es fällt im zweiten Zug). So gelassen.
   - Präzisierungen der App ohne Buchstelle: W7 nur für angegriffene Figuren, Figuren auf der
     a- oder h-Linie oder in der gegnerischen Hälfte, nicht unangegriffen auf der Grundreihe
     (sonst meldete jede Eröffnung die Türme); W6 ohne Bauern als Ziel; „Lage offen“ vgl. AP 9,
     Punkt 3; Spieß nur, wenn die hintere Figur ungedeckt ist; Dauerschach nur ohne Schläge;
     Desperado nur für eine ohnehin verlorene Figur; Arabisches Matt nur in der Ecke, sonst
     Grundreihenmatt; „Dame neben dem König, gedeckt vom Springer“ auch seitlich (Abb. 7.17).

**AP 9 ist damit vollständig** (dreizehn Werkzeuge, Version 0.2.17). Offene Entscheidungen des
Autors aus AP 9, gesammelt: Stellungstyp „offen“ (6.6) und „Vorher“ (6.3) im Pflichtenheft
anpassen; Befunde 5.43 und 11.43; LAP-Reihenfolge (Abb. 6.16); Planwissen in 11.34 als Grenze;
W4 in Übung 7.53 (AP 8-Nacharbeit); die Präzisierungen der App in den Punkten 2 bis 4.

### AP 10 Werkzeuge Kapitel 8 bis 12 – fertig, Abnahme offen (Zweig `ap10-werkzeuge`, Fable)

Der Autor (14.10.2026, abwesend) hat erlaubt, nach AP 9 selbstständig mit AP 10 weiterzumachen,
obwohl es für Opus vorgesehen war. Reihenfolge nach Konzept 7.3: k8-regeln, k8-opposition,
k8-schluesselfelder, k8-quadrat, k8-elementarmatt; k9-turmbegriffe, k9-erkennungsbilder;
k10-pruefungen; k11-phase; k12-erfassen, k12-kandidaten, k12-sicherheitsblick. Vorgehen wie in
AP 9 (eine Datei je Werkzeug, Referenztests an Buchabbildungen, Kalibrierung an den Übungen).

1. **Kapitel 8 – fertig (Version 0.2.18).** Neue Bausteine in `schach/`: `koenigsweg.ts`
   (Königsabstand nach Abb. 8.37, kürzester sicherer Weg zu Zielfeldern, gerade vor Bogen),
   `opposition.ts` (direkt, fern mit drei oder fünf Feldern, diagonal mit einem oder drei; wer sie
   hat; Züge, die sie nehmen), `schluesselfelder.ts` (Tabelle des Buches, Stand der Könige,
   Sonderfall 6. Reihe), `quadrat.ts` (Zugrecht und Doppelschritt als Startreihe, Vorbehalte des
   Schachtipps), `elementarmatt.ts` (Kasten als Fläche jenseits der Sperrfigur, erreichbare
   Felder, Matt-, Patt-, Sperr-, Abwarte- und Treibezüge). Werkzeuge: **Sechs Regeln** (N, je
   Regel eine Zeile zur Stellung, goldene Pfeile für den Weg des Königs), **Opposition** (E, grau
   die Felder dazwischen, gold die Felder, die sie nehmen), **Schlüsselfelder** (E, gold eigene,
   rot gegnerische, Pfeil zum erreichbaren Feld), **Quadrat** (E, goldener Bauernweg, graue
   Seiten, König gold oder rot; angetippter Freibauer zuerst), **Elementarmatt** (E, grauer
   Kasten, Mattzüge gold, Pattzüge rot, Sperrzüge grau). Abbildungen wie im Buch: 8.19 bis 8.24,
   8.28 (Opposition), 8.21, 8.25 bis 8.31 (Schlüsselfelder), 8.35, 8.36, 8.38, 8.47
   (Quadrat), 8.4 bis 8.17 (Elementarmatt), 8.1, 8.2, 8.19, 8.47, 8.66 (Regeln). Kalibrierung an
   den Übungen 8.55 bis 8.66: 8.55/8.56 Pattfalle, 8.58/8.59 Kf6, 8.60 Kc3 (Weg c3–c4–c5),
   8.61 Kb6 (Weg b6–b7), 8.62 Regel 4, 8.63 a4 (Doppelschritt), 8.64 Bauernrennen, 8.66
   entfernter Freibauer. **Grenzen** (kein Werkzeug des Pflichtenhefts trifft den Lösungszug):
   8.57 (1. Tb6! gibt dem König ein Feld; die App warnt nur vor Kb6?? und Kc7??), 8.65
   (Freibauer bilden), 8.67 (Durchbruch mit Bauernopfer), 8.68 (Reserve-Tempo). Bauernrennen
   (vier Fragen), Triangulation und Reserve-Tempo sind keine Werkzeuge des Pflichtenhefts.
   **Präzisierungen der App:** Beim Turm sperrt die Figur nur dort, wo sie die Könige trennt,
   die Dame auch zur Seite des Königs hin (Abb. 8.4 „6. Reihe und c-Linie“); Abwartezüge halten
   die Figur außer Reichweite des Königs (Buchwort) und lassen die Fläche des Kastens gleich
   (Abb. 8.11: Ta7, Tf7, Tg7, Th7); Sperrzüge der Dame erst, wenn der eigene König höchstens
   zwei Felder entfernt steht (Pattgefahr, Abb. 8.4 gegen 8.5); Treibezüge sind Schachs, nach
   denen jede Königsantwort in einem kleineren Kasten oder näher am Rand steht (Abb. 8.5:
   Dc7+). Fernopposition mit fünf Feldern (Abb. 8.23: auch Kf1) steht nach der mit drei.
   Schlüsselfelder des Gegners in Rot (Pflichtenheft nennt nur Gold). Quadrat: „betreten“ heißt
   im Quadrat oder direkt daneben stehen, wenn der König am Zug ist. **Befund:** keiner; die
   Texte des Kapitels stimmen mit den Diagrammen überein.
2. **Kapitel 9 und 10 – fertig (Version 0.2.19).** Neue Bausteine: `schach/turmendspiel.ts`
   (Angreifer ist die Seite mit dem vordersten Freibauern; Abschneiden auf der Linie zwischen
   König und Bauer oder auf der Reihe zwischen König und Umwandlungsfeld, bei Turm gegen Bauer mit
   dem verteidigenden Turm gegen den König der Bauernseite, Abb. 9.18; Schachdistanz als Linien
   zwischen Turm und Bauer; kurze und lange Seite), `schach/erkennungsbilder.ts` (die elf Zeilen
   der Rückblick-Tabelle als Erkennung von oben nach unten), `schach/studienpruefung.ts`
   (Umwandlungen mit sofortiger Folge, Pattprüfung mit Reserve und Pattzügen, stille Züge mit
   den wenigsten Antworten, Idee des Gegners). Werkzeuge: **Drei Begriffe** (E; grau Sperrlinie
   und Schachdistanz, König und Turm des Verteidigers gold oder rot), **Erkennungsbild** (E bei
   Standardnähe, sonst N; Bild, Erkennungsfrage, Merkmale mit ✓, Plan der Tabelle als V),
   **Vier Prüfungen** (N; Gegner, Umwandlungen E, Patt E, stille Züge). Abbildungen wie im Buch:
   9.1, 9.2, 9.3, 9.5, 9.6, 9.8, 9.18 (Begriffe); 9.3, 9.4, 9.5, 9.6, 9.8, 9.15, 9.16, 9.18,
   9.22, 9.25, 9.28, 9.31, 9.32, 9.34, 9.35, 9.38, 9.41, 9.42, 9.43, 9.44 (Bilder); 10.6,
   10.19 (Prüfungen). Kalibrierung: Übungen 9.45 bis 9.53 treffen alle das Bild des Buches
   (9.45 Philidor noch nicht erreicht → Th6, 9.46 kurze Seite → Kg8, 9.47 Lucena, 9.48 Vancura
   → Ta6, 9.49 und 9.51 Turm gegen Bauern, 9.52 Randbauer, 9.53 falscher Läufer); Übungen
   10.23 (f8=S#), 10.24 (b8=D patt, b8=T), 10.25 (stiller Zug Tc1 mit einer Antwort), 10.28
   (Dxc7 patt, Pattreserve c7) treffen den Lösungszug; 10.19 nennt Sg5 als stillen Zug mit
   einer Antwort. **Grenzen:** 10.26 (Réti-Weg) und 10.27 (Wegversperrung Lb8) findet keine
   Prüfung; die Rechnung bleibt dem Leser, das Werkzeug stellt die Fragen. Übung 9.51 (b6 und
   c5) ist nicht „zwei verbundene Bauern auf der 6. Reihe“, die Tabelle greift erst nach …c4.
   **Präzisierungen der App:** Philidor gilt nur, solange der angreifende König nicht vor dem
   Bauern steht (Übung 9.46 ist dann „kurze Seite“); bei Turm und Bauer gegen Turm zählt das
   Abschneiden nur mit dem Turm des Angreifers; Randbauern haben keine kurze Seite (Hinweis auf
   Vancura); beim Erkennungsbild ist der Angreifer die Seite mit dem vordersten Freibauern, bei
   beiden die Seite am Zug. **Befund:** keiner.
3. **Kapitel 11 und 12 – fertig (Version 0.2.20).** Neuer Baustein `schach/phase.ts`: Endspiel,
   wenn mindestens drei der vier Prüffragen aus Kapitel 8 Ja ergeben (Damen vom Brett; Könige
   ohne Mattdrohung; sicherer Königsweg ins Zentrum; Freibauern, Mehrheiten oder wenig
   Figurenmaterial); Eröffnung, solange Entwicklung oder Königssicherheit der Zielbilanz „nein“
   sind („teils“ gilt als erfüllt: „die meisten Leichtfiguren sind entwickelt“, Abb. 12.1);
   sonst Mittelspiel. Werkzeuge: **Phase** (N; Phase mit Gründen, die Werkzeuge der Merkseite,
   bei den Beispielpartien aus Kapitel 11 die Zeile der Buchtabelle über den Abschnittsanker
   der Abbildung, neu in `Werkzeugeingabe.abschnitt`; gold der Königsweg ins Zentrum im
   Endspiel), **Erfassen** (E; letzter Zug aus dem Verlauf und die Drohungen des Gegners rot,
   Warnsignale W1–W7 beider Seiten mit Markierungen, Phase und Werkzeug für Schritt 2),
   **Denkroutine** (Schritte 2 bis 4; Sammeln E: je zwei Schachs, Schläge ohne Verlust, Züge mit neuer Drohung,
   dazu der Buchzug als ruhiger Kandidat; Antwort N: je Kandidat die stärkste Antwort in der
   Reihenfolge Matt, Schlag mit Gewinn, Schach, Drohung, ein Zug tief; Bewerten N: Material
   danach, bester Kandidat), **Sicherheitsblick** (E; die drei Fragen zum nächsten Buchzug oder
   zum eigenen Zug über Ziehen: Luft und Schachs, Schlag auf die gezogene Figur mit
   Abtauschbilanz, erlaubte Schachs und Matt). Abbildungen wie im Buch: 8.1, 8.2, 8.3, 12.1,
   1.26, 11.2 (Phase); 12.1, 12.2, 4.21 (Erfassen); 12.1, 7.14 (Kandidaten); 12.1 Lxh7+
   („gerade der Plan“), Übung 12.6 Txd5? erlaubt Lh2+, g3 (Sicherheitsblick). Übung 12.5: Der
   Buchzug Dc2 steht als ruhiger Kandidat, auf Lxh7+ nennt die Karte Kxh7. **Grenzen:** Die
   stärkste Antwort wird nur einen Zug tief gesucht (12.1: „Material danach −2“ nach Kxh7; die
   Rechnung bis zur Ruhe übernimmt das Werkzeug Ruhe); ein aus der Rochade gezogener König
   zählt für die Zielbilanz als unsicher, Abb. 12.2 heißt deshalb „Eröffnung“; der ruhige
   Kandidat 1. Tc1 aus Abb. 12.1 kommt nur aus dem Buchtext. **Präzisierungen der App:** Der
   Sicherheitsblick warnt zusätzlich vor einem Zug, der patt setzt (Kapitel 10, Prüfung 3;
   Abb. 8.6 Df7??); „Entwicklung teils“ zählt als erfüllt. **Befund:** keiner.

**AP 10 ist damit vollständig** (zwölf Werkzeuge, Versionen 0.2.18 bis 0.2.20, alle in `main`).
Offene Entscheidungen des Autors aus AP 10: die Präzisierungen in den Punkten 1 bis 3 (Turm
sperrt nur, wo er die Könige trennt; Fernopposition mit fünf Feldern; Schlüsselfelder des
Gegners rot; Philidor nur ohne angreifenden König vor dem Bauern; Pattwarnung im
Sicherheitsblick; „Entwicklung teils“ als erfüllt), die Grenzen der Übungen 8.57, 8.65, 8.67,
8.68, 10.26, 10.27 und die Phase in Abb. 12.2.

### AP 12 Speicher – fertig, Abnahme offen (Zweig `ap12-speicher`, Opus)

Auftrag des Autors (15.10.2026): Speicher auf IndexedDB, Fortschritt je Kapitel mit Anzeige,
Export und Import, Löschen erweitern, Tests; danach AP 14. Fragen sammeln statt nachfragen.

1. **Teil 1 Speicher-Modul – fertig.** `src/speicher/`: `format.ts` (Nutzerdaten Format 1 mit
   `schemaVersion`, Einstellungen, Lernstand, Fortschritt, Datum der letzten Sicherung; leere
   Daten; `wandleUm` für Format 0 = Merker von 0.2.x und Format 1, lehnt neuere Formate ab),
   `datenbank.ts` (IndexedDB „schach-von-grund-auf“, ein Eintrag „aktuell“, Unlesbares wird unter
   „defekt-<Zeitpunkt>“ aufgehoben), `speicher.ts` (`lade`, `speichere`, `aendere`,
   `bitteUmDauerhaftenSpeicher` beim ersten Start, `useSpeicher`). Einstellungen und Lernstand
   lesen und schreiben jetzt über den Speicher; die Merker „einstellungen“ und „lernstand“ werden
   beim ersten Laden übernommen und danach entfernt. Merker bleiben für „zuletzt“ und
   „koordinaten“. Fehler beim Laden oder Speichern zeigt ein Hinweis oben (`Speicherhinweis`).
   „Alle Daten löschen“ schließt vorher die eigene Verbindung, sonst blockierte sie das Löschen.
   Tests: `format.test.ts` (Umwandlung), `speicher.test.ts` (fake-indexeddb).
2. **Teil 2 Fortschritt – fertig (Version 0.2.21).** `speicher/fortschritt.ts` (rein:
   `markiereGesehen`, `notiereUebung`, `notiereDurchgang`, `kapitelfortschritt`). Angesehen zählt
   die geöffnete Abbildung und jede, die beim Nachspielen auf dem Brett steht
   (`ui/komponenten/useGesehen.ts`). **Anzeige (Vorschlag nach den Bildschirmentwürfen;** einen
   Entwurf für „Ich“ gibt es nicht, die Kapitelliste im Entwurf „Buch“ und der goldene Balken der
   Installationsseite sind die Vorlage): Buch – unter jedem Kapitel „x von y Abbildungen
   angesehen“ mit schmalem goldenem Balken, erst nach dem ersten Ansehen; Kapitelübersicht –
   Karte „Dein Fortschritt“ (Abbildungen, Lernziele mit Sprung zur Checkliste, Übungen, Trainer)
   und ein grüner Haken an angesehenen Abbildungen; Ich – Karte „Dein Fortschritt“ mit Summen und
   aufklappbar „Je Kapitel“. Übungen und Trainer zeigen Zahlen, sobald es die Trainer gibt
   (AP 13); bis dahin steht „N Übungen im Kapitel. Lösen in der App folgt mit den Trainern.“
   Playwright: `tests/e2e/speicher.spec.ts`.
3. **Teil 3 Datensicherung – fertig (Version 0.2.22).** `speicher/sicherung.ts`: `exportiere`
   (JSON mit Kennung „schach-von-grund-auf/nutzerdaten“, App-Version, Zeitpunkt, Nutzerdaten;
   merkt das Datum der Sicherung), `pruefeSicherung` (kein JSON, fremd, beschädigt, neuer;
   ältere Formate werden umgewandelt), `importiere`, `sicherungFaellig` (sanfter Hinweis nach
   28 Tagen ohne Sicherung, nur mit eigenen Daten). Oberfläche `ui/komponenten/Datensicherung.tsx`
   in der Karte „Daten auf diesem Gerät“ über „Alle Daten löschen“: Sichern, Einspielen mit
   Rückfrage samt Inhaltsangabe, letzte Sicherung, Zeile „Dauerhafter Speicher“. „Alle Daten
   löschen“ löscht die Datenbank mit (Playwright prüft `indexedDB.databases()`), der Text der
   Rückfrage warnt vor dem Verlust des Fortschritts. Tests: `sicherung.test.ts` (Rundreise auf
   ein zweites Gerät, Ablehnungen, Hinweis), Playwright mit zwei Browserkontexten. Nachtests
   N73 bis N77.

**Offene Fragen zu AP 12 (gesammelt, nicht nachgefragt):**

- Q1. Anzeige des Fortschritts: Ist der Vorschlag (Balken im Buch erst nach dem ersten Ansehen,
  Karte in der Kapitelübersicht, Haken an Kacheln, Summen in Ich) so recht? Sollen auch die
  Lernziele in der Buchliste erscheinen?
- Q2. Zählt eine Abbildung schon als angesehen, wenn sie beim Nachspielen nur auf dem Brett
  stand (so umgesetzt), oder nur beim Öffnen?
- Q3. iPhone: Klappt das Herunterladen der Sicherung in der installierten App (N73)? Falls
  nicht, wäre „Teilen“ (`navigator.share` mit Datei) der Ausweg.
- Q4. Soll der Hinweis „Zeit für eine Datensicherung“ zusätzlich oben in der App erscheinen
  (bisher nur im Bereich Ich, damit er sanft bleibt)?
- Q5. Eigene Züge beim Weiterspielen werden weiterhin nicht gespeichert. Gewünscht (dann als
  Teil der Lernsammlung oder der Partien, Format 2)?
- Q6. Übungen und Trainer: Die Zählung steht, gefüllt wird sie mit AP 13. Soll eine Übung als
  „gelöst“ gelten, wenn der Leser die Lösung selbst gefunden hat, oder auch nach „Lösung zeigen“?

**Test `stellungsprofil.test.ts` (erledigt):** Die Zeitgrenze von 50 ms je Abbildung riss
einmal lokal knapp (50,9 ms bei voller Last). Der Test misst jetzt jede Abbildung dreimal und
wertet die schnellste Messung; die Grenze selbst bleibt bei 50 ms.

### AP 14 Vorbereitete Texte – fertig, alle 253 Texte freigegeben (E1, 16.10.2026; Zweig `ap14-texte`, Opus)

Grundlagen: Pflichtenheft 3 („Für jede Buchstellung … Einschätzungen je Werkzeug, gestufte
Hinweise und Warum-Fragen mit Antwortauswahl … mit Claude erstellt, mit der Engine geprüft und vom
Autor freigegeben“), 6.1 (gestufte Hinweise, Art V), Konzept 4.5 und 7.4 (`einschaetzung`).

1. **Teil 1 Format und Pipeline – fertig.** `schemas/vorbereitet.schema.json`, Dateien
   `inhalte/de/texte/vorbereitet-kapNN.json` (Beschreibung in `inhalte/de/README.md`),
   `pipeline/texte/vorbereitet.py`: prüft Abbildung, Werkzeug (Kennungen aus `de.json` der App)
   und Freischaltung, Zug spielbar, richtige Antwort; mit `--zugzeichen` Engine-Prüfung der
   erfragten Züge; übernimmt Freigegebenes als `abbildung.vorbereitet`; Übersicht
   `docs/freigabe/vorbereitet.md`. Neuer Schalter `--text-entwuerfe`: nur die Text-Entwürfe in
   die App (gekennzeichnet), damit der Autor sie dort prüfen kann.
2. **Teil 2 Anzeige – fertig (Version 0.2.23).** `analyse/einschaetzung.ts`,
   `ui/komponenten/VorbereitetKarte.tsx` (Hinweis 1 bis 3, dann Einschätzung; Plakette
   „vorbereitet“ oder „Entwurf“) und `WarumFrage.tsx` (Antwortauswahl, Auswertung mit ✓ und ✗,
   Erklärung). Erscheinen, solange die Stellung der Abbildung auf dem Brett steht.
3. **Teil 3 Entwürfe – alle Kapitel fertig (Version 0.2.25).** Wunsch des Autors (15.10.2026):
   gleich alle Kapitel als Entwurf. 253 Abbildungen in Kapitel 1 bis 12: 18, 35, 30, 23, 20, 16,
   17, 23, 21, 13, 33, 4 (Kapitel 0 hat keine Werkzeuge). Auswahl etwa ein Drittel je Kapitel, die
   lehrreichsten Stellen, keine Übungsstellungen. Die Kapitel 2 bis 12 haben zehn Helfer nach
   einer gemeinsamen Anleitung geschrieben (Materialsammlung je Kapitel mit Unterschrift,
   Buchzügen und Werkzeugausgaben; konkrete Züge mit python-chess, Endspiele mit der
   Endspieldatenbank geprüft); ich habe jede Datei mit der Pipeline und alle erfragten Züge mit
   Stockfish geprüft (15.10.2026). Die richtige Antwort steht nicht mehr immer an erster Stelle
   (auch in Kapitel 1 korrigiert). Fragen nach einem Fehlzug des Buches stehen meist ohne `zug`.
   **Hinweise der Engine (alle gewollt):** 1.12 (11. Sxe4 gewinnt, 11. Sd5 stärker), 1.36
   (Fehlversuch 1. Sg5), 6.13 (1... f5, Engine bevorzugt f6 um 0,5), 10.4 (3. c8=D? ist der
   Fehler), 11.11 (12. Lxh7+, 0,3), 11.26 (17. Sf6+ von Anderssen, die Engine hält das Opfer für
   unkorrekt), 11.35 (16. Sde2, 0,5), 12.3 (3... f5 ist der Fehler).
   **Lesen:** `docs/freigabe/vorbereitet.md`; freigeben in `inhalte/de/texte/vorbereitet-kapNN.json`.

**Hinweise der Helfer zum Buch (bitte prüfen, nichts geändert):**

- 4.5: 7... dxc3 ohne Zugzeichen; die Engine hält 7... Sf6 für etwa 1,0 besser („?!“ oder „?“).
- 4.43/4.44: 7. Le2 läuft sofort ins Matt, 7. De2 hält länger („7. Le2??“).
- 2.128: Die Unterschrift sagt, beide Seiten hätten alle drei Ziele erreicht; die Zielbilanz gibt
  Weiß beim Zentrum nur „teils“ (Figuren kontrollieren nur d4).
- 12.4 trägt den Vermerk „erst nach der Übung ansehen“, ist aber keine Übungsabbildung; der
  Entwurf hat dort einen Text.

**Werkzeugausgaben, die vom Buch abweichen:** Die zwölf Gruppen der Helferliste (Stand 0.2.25)
sind in 0.2.68 geprüft und abgearbeitet; die Tabelle mit dem Stand je Gruppe steht in
`docs/ENTSCHEIDUNGEN.md`, Abschnitt „Werkzeugabweichungen aus der Textarbeit geprüft“. Offen ist
nur der Buchbefund B6 (Zeit-Zählhilfe) in `docs/AUFGABEN_AUTOR.md`.

**Version 0.2.24 (nur Test):** Die GitHub-Prüfung von 0.2.23 auf `main` war rot, weil der
Engine-Test der Fallenprüfung (Abb. 4.24) mit 500 ms Rechenzeit auf einem ausgelasteten Rechner
einmal „Geschenk“ statt „Falle“ ergab; derselbe Stand war auf den Zweigen grün. Der Test rechnet
jetzt 2 s je Rechnung. An der App ändert sich nichts.

**Offene Fragen zu AP 14:**

- T1. Passen Umfang und Ton der Entwürfe (ein bis zwei Sätze, drei Hinweise, drei Antworten)?
- T2. Sollen Text-Entwürfe bis zur Freigabe in den Testversionen sichtbar bleiben (so umgesetzt,
  Plakette „Entwurf“)?
- T3. Abb. 1.36: Das Werkzeug Angriffsregel zählt den Läufer e2 als Angreifer (durch den Springer
  f3 hindurch), das Buch nur den Springer. Die vorbereitete Einschätzung folgt dem Buch; das
  Ergebnis „zu wenig“ stimmt in beiden.
- T4. Für jede Buchstellung (Pflichtenheft) wären es über 750 Einträge; die Entwürfe decken etwa
  ein Drittel ab (253). Reicht das, oder sollen weitere folgen?

### AP 11 Spiel gegen die Engine – Handwerksteil fertig, Stufen und Fehlerprofile für Fable (Zweig `ap11-partie`, Opus)

Grundlagen: Pflichtenheft 5.2 und 5.3, Konzept 8.1 bis 8.3, Bildschirmentwurf „Partie“, Wünsche
des Autors (AP 5, Punkt 7): aus jeder Stellung gegen die Engine zu Ende spielen, ruhige Ansicht
(nur Brett, Zugnavigation, Züge), Züge zurücknehmen, Stufe wählen, Tipps aus der
Engine-Bewertung passend zu den gestuften Hinweisen. Aufteilung (Autor, 15.10.2026): Opus baut den
Handwerksteil; Stufen und Fehlerprofile bekommen eine abgegrenzte Schnittstelle mit einfacher
Übergangslösung, ausdrücklich als Platzhalter markiert; Fable kalibriert sie und prüft den Rest.

1. **Teil 1 Engine-Stärke und Schnittstelle – fertig.** `engine/engineDienst.ts`: Stärke je
   Auftrag (voll, Skill Level, Elo-Begrenzung; danach wieder voll). **Platzhalter:**
   `engine/stufen.ts` (acht Stufen, Startwerte aus Konzept 8.2), `engine/fehlerart.ts` (einfache
   Regeln), `engine/zugwahl.ts` (Buchzug, Fehlerzug, Stärkebegrenzung).
   `schach/eroeffnungsindex.ts`: `buchzuegeAb` für den Eröffnungsmodus.
2. **Teil 2 Partie – fertig.** Neuer Ordner `spiel/`: `partie.ts` (rein: Züge, Rücknahme,
   Aufgabe, Zeit, Spielziel), `ergebnis.ts` (Matt, Patt, 50 Züge, Wiederholung, Material,
   Zeit), `uhr.ts` (Fischer-Uhr ohne eigenen Takt), `ablauf.ts` (Zug mit Uhr, Pause), `pgn.ts`,
   `zuege.ts` (UCI ↔ SAN), `enginezug.ts`, `auswertung.ts`.
3. **Teil 3 Speicher Format 2 – fertig.** `speicher/partien.ts`: laufende Partie, bis zu 50
   beendete Partien mit Wert und bestem Zug je Stellung, Vorlieben (Stufe, Uhr, Rücknahme,
   ruhige Ansicht, Sicherheitsblick). Umwandlung 1 → 2, beschädigte Partien werden gekürzt.
4. **Teil 4 Oberfläche – fertig.** Bereich **Spielen** (statt „folgt“): Startstellung
   (Grundstellung, Abbildung, eigene FEN), Seite, Stufe, Spielziel (an Abbildungen aus Kapitel 8
   und 9 „Gewinnen“), Bedenkzeit (ohne, 30+20, 15+10, 5+3), Rücknahme, Sicherheitsblick; laufende
   Partie fortsetzen; letzte Partien. **Partie**: Uhren über und unter dem Brett, Brett bei
   Schwarz gedreht, Zugliste mit Navigation, Zurücknehmen (auch nach dem Ende), Aufgeben,
   ruhige Ansicht (Auge oben rechts), Hinweis in drei Stufen (Lage und Zugart, Figur, Zug der
   Engine), Sicherheitsblick vor dem Zug („Erlaubst du ein Matt?“ / „Verlierst du die Figur?“).
   An jeder Abbildung: **Gegen die Engine spielen** mit der gezeigten Stellung.
5. **Teil 5 Auswertung – fertig (Gerüst).** Nach dem Ende bewertet die Engine jede Stellung
   (0,5 s je Stellung, mit Fortschritt); Zugzeichen in der Zugliste (?! ab 0,5, ? ab 1,2, ?? ab
   3 Bauern), erste klare Abweichung mit „Zur Stellung“ (gold der bessere, rot der gespielte
   Zug), grobe Patzer (mehr als zwei Bauern), absichtliche Fehler der Engine („Mit 12... Sf6 hat
   die Engine eine Figur hängen lassen (W1). Hast du es gesehen?“), PGN kopieren oder als Datei.

**Kalibrierung und Gegenprüfung (Fable, 16.10.2026, Zweig `ap11-kalibrierung`, Version 0.2.36)**
– erledigt, Entscheidungen und Messergebnis in `docs/ENTSCHEIDUNGEN.md` („AP 11 Kalibrierung“):

- `engine/stufen.ts`: Jede Stufe hat Grundstärke (Skill Level, geräteunabhängig: Stockfish wählt
  den Zug an der Tiefe Level + 1), Fehlerquote und Höchstverlust. Stufe 1 bis 3 Skill 0 mit
  jedem dritten, vierten, achten Zug ein Fehler (Dame, Turm, Leichtfigur), Stufe 4 Skill 3 mit
  jedem sechzehnten Zug, Stufe 5 bis 7 Skill 6, 10, 15, Stufe 8 voll. Die Elo-Begrenzung nutzt
  keine Stufe mehr (sie wäre schwächer als Skill 8 gewesen).
- `engine/fehlerart.ts`: alle sechs Fehlerarten mit den Werkzeugen der Kapitel 1, 4 und 7
  (Abtauschrechnung, Drohungen, Gabelgeometrie W6, gefährliche Linie W2, Motive), geprüft an
  Buchstellungen (Abb. 1.8, 1.13, Zweispringerspiel).
- `engine/fehlersuche.ts` (neu) und `engine/zugwahl.ts`: typische Fehlerzüge aus allen legalen
  Zügen, bis zu sechs davon gezielt von der Engine bewertet (`searchmoves` im Engine-Dienst);
  Mindestverlust 0,5 und Buchtreue 0,85 bleiben; ab Stufe 2 nie ein Damenopfer (Abtauschrechnung,
  unabhängig von der Engine).
- Messung: `npm run messen:stufen` (`skripte/messe-stufen.mjs`, `src/engine/stufen.messung.ts`),
  Partien Stufe gegen Stufe mit der echten Engine; Ergebnisse nur lokal in
  `buch/arbeit/stufenmessung/`. Ergebnis (10 Partien je
  Paarung): Jede Stufe gewinnt die Mehrheit gegen die Stufe darunter (9:1, 9:1, 9:1, 10:0, 7:3,
  8:2, 9:1); gemessene Fehlerquoten Stufe 1 bis 4 etwa 36 %, 29 %, 13 %, 6 %; Höchstverluste
  eingehalten.
- Gegenprüfung: drei Befunde behoben (Uhr nach Engine-Zug im Hintergrund, laufende Uhr nach dem
  Laden, Auswertung nach unterbrochenem Auftrag); Rest geprüft und belassen.
- Nicht gebaut (später): Endspieldatenbank für KPK (Konzept 8.3, „exakte Endspielergebnisse“;
  `schach/kpk.ts` gibt es seit 0.2.33 für die Werkzeuge), Übernahme in die Fehlerdatenbank
  (AP 15), Hinweis mit den Werkzeugen des passenden Kapitels (Pflichtenheft 5.2; jetzt aus der
  Engine nach Wunsch des Autors).
- Rückfragen K1 bis K6 in `docs/AUFGABEN_AUTOR.md`; Nachtests N175 bis N181.

**Offene Fragen zu AP 11:**

- P1. Hinweis: drei Stufen aus der Engine (Lage und Zugart, Figur, Zug). Passt das, oder sollen
  zuerst die Werkzeuge des Kapitels sprechen (Pflichtenheft 5.2)?
- P2. Sicherheitsblick vor dem Zug ist standardmäßig an (abschaltbar im Spielen-Bildschirm). Er
  fragt auch bei gewollten Opfern (Abb. 12.1, 1. Lxh7+: „Verlierst du die Figur?“). So lassen?
- P3. Spielziel an Abbildungen aus Kapitel 8 und 9: voreingestellt „Gewinnen“. Für
  Remisstellungen (etwa Philidor) wäre „Remis halten“ richtig; das weiß die App erst mit
  Daten je Abbildung. Soll ich eine Liste anlegen?
- P4. Die Uhr hält an, wenn die App in den Hintergrund geht. Gewünscht?

### Rückmeldung zu 0.2.26 – Version 0.2.27 (Zweig `rueckmeldung-0.2.27`, Opus)

Grundlage: `docs/archiv/stand-0.2.30/VORSCHLAEGE_0.2.26.md` mit den Entscheidungen des Autors vom 15.10.2026 und
`docs/ENTSCHEIDUNGEN.md` („Rückmeldung zu 0.2.26“, „Startseite des Buches vor der App“). Umgesetzt
in acht Teilschritten (T1 bis T8), jeder mit Tests und eigenem Commit:

1. **T1 Entscheidungen und Testanleitung:** Entscheidungen festgehalten, N21, N31, N45, N55, N56,
   N67 berichtigt.
2. **T2 Regeln:** Ruhe endet nach zwei ruhigen Halbzügen nach dem letzten Schlag oder Schach
   (`engine/ruhe.ts`, Abb. 7.14: +5 nach 5 Halbzügen); Quadrat am Bauern gezeichnet, mit Zugrecht
   das geschrumpfte Quadrat (`schach/quadrat.ts`, 8.35, 8.63); ein Spieß zählt nur, wenn die
   vordere Figur den Angreifer nicht schlagen kann oder er gedeckt ist (7.14); Prüffragen ohne
   Material im Angebot nur der Hinweis, mit Fesselung F3 (4.17, 4.29); F2 „Kachel weiter unten“.
3. **T3 Sicht:** Schalter „Sicht: Weiß/Schwarz“ in der Werkzeugkarte (`useSicht.ts`), fällt nach
   jedem Zug und Abbildungswechsel zurück; Zielbilanz, Faktorenbilanz, Planbilanz mit Weiß zuerst.
4. **T4:** „Vier Prüfungen“ gestrichen (Werkzeug, Texte, neun Einschätzungen); Tipp auf die freie
   Fläche schaltet das Werkzeug ab (`useHintergrundTipp.ts`); Partie: Zugliste oben, Auge am Brett.
5. **T5 Angesehen:** erst nach 30 Sekunden am Stück (`useGesehen.ts`), Kästchen in jeder Kachel
   der Kapitelübersicht, „Alle abhaken“ und „Alle zurücksetzen“.
6. **T6 Buchtexte:** Falle? und Planbilanz verweisen aufs Buch; Eröffnung mit eigener Kurzfassung
   (13 Entwürfe); W1–W7 ohne Motivnummern; Erkennungsbild in eigenen Worten; Phase ohne die
   Lehre. Einschätzungen entfallen (Pipeline übergibt nur Warum-Fragen, Schema `fuerApp`);
   Warum-Fragen erst nach „angesehen“, zugeklappt, unter den Werkzeugkacheln; Hinweis „Die
   Werkzeuge … können sich irren. Maßgeblich ist das Buch.“ Prüfliste der eigenen Texte:
   `docs/freigabe/kurzfassungen.md`.
7. **T8 Startseite:** `/` statische Startseite des Buches (Cover, Beschreibung, Shops,
   Installationsteil), `/installieren/` als QR-Ziel ohne Shops, App unter `/app/`, Impressum und
   Datenschutz als Entwürfe; installierte App springt sofort nach `/app/`.
8. **T7:** Version 0.2.27, Nachtests N96 bis N113 in `docs/TESTANLEITUNG.md`, Wiedereinstieg
   und Aufgaben des Autors (Teile F und G) ergänzt.

Bewusst nicht in 0.2.27 (nach dem Bildschirmentwurf): Ordnung der Werkzeuge nach der Denkroutine
mit „◀ frühere“ und „spätere ▶“, Bündel, Leerfälle, gestufte Karten, Gegner?-Kachel in der Karte.

### Rückmeldung zu 0.2.27 – Version 0.2.28 (Zweig `rueckmeldung-0.2.28`, Opus)

Der Autor hat N96 bis N113 getestet und die Kurzfassungen abgenommen (Teil F stellt er zurück).
Umgesetzt (Einzelheiten in `docs/ENTSCHEIDUNGEN.md`, „Rückmeldung zu 0.2.27“): Link-Knopf in
Safari mittig; Prüffragen-Hinweis nur einmal; Sicht-Schalter oben rechts; zweites Tippen wählt
ab (außer Zählen und Ziehen), Erklärungen in „So prüft die App“ (`SoPrueft.tsx`); Hintergrund-Tipp
überall außer auf Inhalten; Faktorenbilanz und Zielbilanz markieren nur die Seite der Sicht; kein
Schalter bei Vorher und Erkennungsbild (Test `werkzeugergebnis.test.ts`); Rückfrage bei „Alle
abhaken“. Nachtests N114 bis N121.

### Rückmeldung zu 0.2.28 – Version 0.2.29 (Zweig `rueckmeldung-0.2.29`, Opus)

Kein Werkzeug als Ausgangszustand; mehr Markierungen in Zielbilanz und Faktorenbilanz
(`analyse/bilanzmarkierungen.ts`); Tipp auf den Hintergrund zählt überall außer auf
Bedienelementen, Brett, Leisten, Karten und Dialogen. Einzelheiten in `docs/ENTSCHEIDUNGEN.md`,
„Rückmeldung zu 0.2.28“. Nachtests N122 bis N125.

### Rückmeldung zu 0.2.29 und Werkzeug-Umbau – Version 0.2.30 (Zweig `rueckmeldung-0.2.30`, Opus)

Ohne Werkzeug tut ein Tipp aufs Feld nichts; Legende „Am Brett:“ in jeder Karte
(`legendeVon` in `analyse/register.ts`, Test `register.test.ts`); Werkzeug-Umbau mit Symbolen am
Brett, Bündeln, „◀ frühere“ und „spätere ▶“, Reitern und gestuften Karten (Tests
`werkzeugordnung.test.ts`, `stufen.test.ts`, Oberflächentest „Werkzeug-Umbau (0.2.30)“ in
`tests/e2e/bedienung.spec.ts`, Hilfe `waehleWerkzeug` in `tests/e2e/hilfen.ts`). Die zu lange
`durchstich.spec.ts` ist geteilt: dazu `werkzeuge-k1-k5.spec.ts`, `werkzeuge-k6-k12.spec.ts` und
`bedienung.spec.ts`, jede unter 400 Zeilen. Zählen zeigt schon auf Stufe 1 beide Seiten.
Einzelheiten in `docs/ENTSCHEIDUNGEN.md`, „Rückmeldung zu 0.2.29 und Werkzeug-Umbau“. Nachtests
N126 bis N135.

**Vorgemerkt (Autor, 15.10.2026):** Die Kästen „Training zu diesem Kapitel“ wandern auf Website und
in die App; umsetzen, sobald wir in der App „Training“ anfassen, vollständig samt Website (Vorschlag
in `docs/ENTSCHEIDUNGEN.md`, „Vormerkung: Kästen …“).

### Trainingsseiten der Website (Zweig `trainingskaesten`, 16.10.2026, Opus)

Wunsch des Autors (16.10.2026): Die 13 Kästen „Training zu diesem Kapitel“ bekommen je eine eigene
Seite auf der Website, mit allen Inhalten aus dem Buch; im Buch bleiben QR-Code und Link.

- **Quelle:** `inhalte/de/training/kap00.json` bis `kap12.json` und `werkzeugkasten.json`
  (Schema `schemas/training.schema.json`), einmalig aus dem LaTeX gelesen mit
  `python -m pipeline.training --buch buch/a1`. Ab der Buchumstellung sind die Dateien die Quelle
  und werden dort gepflegt; steht im Buch schon `\trainingsverweis`, bricht der Lauf ab.
- **Seiten:** `/training/` (Übersicht), `/training/kap00/` bis `/training/kap12/`,
  `/training/werkzeugkasten/`. Sie entstehen beim Bau (`app/vite.config.ts`,
  `app/src/startseite/trainingsseiten.ts` und `trainingsrahmen.ts`) nach `app/training/` (nicht im
  Repository) und sind über die PWA offline vorhanden. Abbildungsverweise öffnen die Abbildung in
  der App (`/app/#abb-6.20`), Lichess-Adressen sind Links, Tabellen am Handy als Kärtchen.
- **Verknüpfung:** Karte „Training“ auf der Startseite; in der App im Bereich Training oben ein
  Link zur Übersicht und bei jedem Kapitel „Training zu diesem Kapitel (Website)“. Seit diesem
  Stand stehen dort alle 13 Kapitel: Trainer für mehrere Kapitel (Endspieltrainer 8 und 9,
  Abweichungsmodus 2 und 3) erscheinen bei jedem davon; vorher fehlte Kapitel 9 ganz.
- **Buch (Vorschlag, Freigabe offen):** `docs/freigabe/trainingsverweise.tex` mit Präambel-Befehlen
  (`\qrzeile`, `\trainingsverweis`, `\werkzeugkastenverweis`, Paket `qrcode`), dem neuen Abschnitt
  „Die App zum Buch“ für Kapitel 0, je einer Zeile für die 13 Kästen, einem Hinweis im
  Werkzeugkasten und den Folgeänderungen; Erläuterung in `docs/freigabe/trainingsverweise.md`.
  Geprüft: Übersetzung mit den Kästen der Präambel, alle 15 QR-Codes maschinell gelesen (150 dpi,
  Graustufen), Pipeline über eine geänderte Kopie des Buches ohne neue Befunde.
- Prüfungen: pytest 90, Vitest 867, Playwright Chromium 77 (lokal; GitHub Actions nur von Hand).

### Buchstand 16.10.2026: Abbildungen in Kapitel 2 und 3 getauscht – Version 0.2.35 (Zweig `buch-abbildungen-kap2-kap3`, Opus)

Der Autor hat im Buch die Reihenfolge einiger Abbildungen getauscht und wollte **nur** diese
Änderungen in der App (16.10.2026):

- Kapitel 2: 2.29 = Greco-Variante nach 10... d5!, 2.30 = nach 10... Lxa1? 11. Lxf7+ Kf8 12. Lg5;
  dazu die Diagrammreihen 2.26/2.27 und 2.28/2.29, die Bilanz (jetzt an 2.29) und der Verweis in
  der Lösung der Übung „Italienisch: Bilanz“.
- Kapitel 3 (Milner-Barry): 3.31 = nach 12. Kh1, 3.32 = nach 13. f4 (mit der Bilanz),
  3.33 = nach 7... Sxd4??, 3.34 = nach 9. Lb5+!.
- Zugfolgen `k02-a18.pgn` und `k03-a28.pgn`, vorbereitete Texte (2.29, 3.33), Tests und Kommentare
  auf die neuen Nummern umgestellt. Jede der Abbildungen geprüft: Die Zugfolge aus dem Text,
  auch die Nebenvarianten, führt genau zur FEN der Abbildung.
- Tabelle 2.2 gestrichen: Die App nutzt keine Tabellennummern aus Kapitel 2; nichts zu ändern.
- Pipeline: `\vspace` und `\hspace` (auch mit Stern) werden übersprungen; der neue Buchstand
  enthält sie, vorher brach der Datenlauf ab.

**Danach vollständiger Datenlauf (Wunsch des Autors, 16.10.2026):** Der ganze neue Buchstand ist
übernommen. Neu nummeriert sind die Übungen in Kapitel 3 (14–18), Kapitel 4 (19–22) und Kapitel
12 (84–86); der Fortschritt hängt an der Kennung der Übung und bleibt erhalten, die Kopfzeilen von
fünf Zugfolgen (k03-a81, k03-a83, k04-a54, k04-a55, k12-a6) zeigen die neuen Nummern. Inhaltlich
neu: Abb. 0.6 (Unterschrift, Felder), Abb. 1.29 (Fließtext statt Vorsicht-Kasten), Diagrammreihen
in Kapitel 1, 2, 9 und 11, Unterabschnitte bei 2.41, 9.16 und 9.17, Bilanztitel Nimzo-Indisch,
Fallenchecks in Kapitel 4, Aufgaben der Übungen 73 bis 78, 13 Glossareinträge. Neue Zugfolge in
Kapitel 6 als Entwurf `k06-z-e4-e5-sf3.pgn` war keine neue Zugfolge, sondern ein Fehler der Pipeline (siehe unten). Die
Abbildungen selbst (FEN, Pfeile) sind außer 0.6 unverändert.

**Pipeline: Anschluss an frühere Kapitel (16.10.2026).** Im neuen Buchstand steht Abb. 6.20 erst
nach dem Satz „Zwischenstand nach 8. d5 Se7“. Ohne genanntes Ziel nahm die Pipeline die erste
frühere Linie, in der die Züge legal sind: das Lettische Gambit aus Kapitel 3 statt der
Königsindischen Hauptvariante aus Kapitel 2, und schrieb daraus einen falschen Entwurf. Jetzt
gewinnt unter mehreren Anschlüssen aus früheren Kapiteln der, der genau in einer Abbildung
endet (`zugfolgen/anschluss.py`, Test in `test_zugfolgen.py`). Der falsche Entwurf ist gelöscht;
die App-Daten ändern sich dadurch nicht.

### AP 13 Teil 1 und 2: Übungen und erste Trainer – Version 0.2.37 (Zweig `nacht-ap13`, Opus, Nacht zum 17.10.2026)

Vorher aufgeräumt: Zweig `pipeline-anschluss` (Anschluss an frühere Kapitel) ist zusammengeführt.

**Teil 1, Übungen des Buches** (Konzept 9.1 und 9.2):

- `training/uebungsaufgabe.ts`: Lösung aus der freigegebenen Erklärung (deutsche Notation) als
  Linien, dazu „akzeptiert“; Prüfung eines Zuges (weiter, gelöst, falsch). 63 Zugaufgaben,
  23 Denkaufgaben (Test an allen 86 Übungen).
- `training/wiederholung.ts`: fünf Kästen (1/3/7/16/35 Tage), Karten mit Verlauf, fällige Karten.
- `speicher/format.ts` Format 3 mit `karten`; `speicher/fortschritt.ts`,
  `notiereUebungsergebnis` (Q6: auch „Lösung zeigen“ zählt als gelöst, Karte in Kasten 1).
- Oberfläche: `ui/bildschirme/Uebung.tsx` mit `ui/komponenten/useUebung.ts` (Hinweise in drei
  Stufen, „Lösung zeigen“, „Erst selbst denken“ locker oder streng, Erklärung, „Nächste Übung“),
  `KapitelUebungen.tsx` (Liste im Kapitel), `FaelligeWiederholungen.tsx` (Training),
  „Erst selbst denken“ wieder in den Einstellungen. Stil `ui/stil/uebung.css`.

**Teil 2, erste Trainer** (ohne neue Daten, Aufgaben aus den Diagrammen des Buches):

- Logik in `training/`: `zufall.ts` (wiederholbar in Tests), `buchstellungen.ts` (alle
  regelgerechten Diagramme, je Stellung einmal), `zaehltrainer.ts`, `roentgentrainer.ts`,
  `koordinatentrainer.ts`; Tests `trainerrunden.test.ts`.
- Oberfläche: `ui/bildschirme/Trainer.tsx` (Übungsart wählen, Runde), `ui/trainer/`
  (`useRunde.ts` Ablauf und Speichern, `Rundenrahmen.tsx`, `Trainerbrett.tsx`, je Trainer eine
  Datei). `training/trainer.ts`: `zaehlen`, `roentgen`, `koordinaten` sind `fertig`; die
  Trainerkarte zeigt dann „Trainieren“.
- Oberflächentests `tests/e2e/uebungen.spec.ts` und `trainer.spec.ts`.

### H Rückblick nach der Partie – Version 0.2.38 (Zweig `rueckblick`, Opus, Nacht zum 17.10.2026)

- `spiel/rueckblick.ts` (Zeichen und besserer Zug als Markierungen, Balkenanteil und -text,
  Kurvenpunkte; Tests), `ui/komponenten/Bewertungsbalken.tsx`, `Verlaufskurve.tsx`,
  `Brettbereich.tsx` mit optionaler `seitenleiste`, eingebunden in `Partie.tsx` und
  `Auswertung.tsx`, Stil in `ui/stil/spiel.css`. Oberflächentest in `spielen.spec.ts` (2. g4??).
- Offen: „!“ für den einzigen guten Zug (Rückfrage U10).

### AP 13 Teil 3: Trainer auf Fables Daten – Version 0.2.45 (Zweig `ap13-trainer2`, Opus, 17.10.2026)

- Trainerdaten in die App: `skripte/kopiere-trainerdaten.mjs` kopiert `inhalte/de/trainer/*.json`
  bei jedem Build nach `public/daten/de/trainer/` (gitignored, eine Quelle);
  `daten/trainerdaten.ts` lädt sie.
- Taktiktrainer: `training/taktiktrainer.ts` (Thema, Stufe, Zugprüfung, Matt geht vor; Test spielt
  alle 674 Lösungen), `ui/trainer/TaktikBereich.tsx`, `Taktikaufgabe.tsx` (Hilfen Warnsignal,
  Motiv, Schlüsselfigur, Lösung; Motiv benennen).
- „Falle oder Köder“: `training/fallentrainer.ts` (Runden je zur Hälfte Fallen und Geschenke),
  `ui/trainer/FallenBereich.tsx`, `Fallenaufgabe.tsx` (Angebot grau, Warnsignale auf Wunsch).
- Strukturerkenner: `training/strukturtrainer.ts` (schwache Bauern, Planwahl ohne Pläne derselben
  Familie), `ui/trainer/StrukturBereich.tsx`, `Strukturaufgabe.tsx`; Plan-Sätze und
  Strukturnamen `struktur.plan.*`, `struktur.art.*` in `i18n/de.json`.
- Gemeinsam: `ui/trainer/Rundenablauf.tsx` (aus `Trainer.tsx` gelöst), `Stufenwahl.tsx`.
- Übungen: `ui/komponenten/EinzigerZug.tsx` aus `uebungen-engine.json`.
- `AUFGABEN_AUTOR.md`: jede offene Rückfrage hat jetzt eine begründete Empfehlung; neu N236 bis
  N239 und W1 bis W7.

### Design-Überprüfung – fertig, alle 18 Vorschläge angenommen, Version 0.2.98 (Zweig `design-ueberarbeitung`, Opus, 18./19.10.2026)

Auftrag des Autors vom 18.10.2026 (Nummernbereich N450–N499, Vorschläge DS1, DS2, …). Am
19.10.2026 alle angenommen („Alle, ja“), als 0.2.98 auf main; Testpunkte N450–N467.

- **Kriterien** (Websuche): Apple HIG (44 pt, Body 17 pt, Sidebar ab iPad), Material 3 (48 dp,
  Fensterklassen ab 600 dp, Navigation Rail, „supporting pane“), WCAG 2.2 (Kontrast, 1.4.4
  Textgröße 200 %, 1.4.10 Reflow, 2.5.5 Tippfläche 44 px, 2.3.3 Bewegung), Lern-Apps (eine
  Hauptaktion, schrittweise aufdecken, sofortige Rückmeldung), Lichess (Brett links im
  Querformat), chess.com, ChessKid. Systemschrift im Web: iOS über `font: -apple-system-body`
  (nur mit `-webkit-touch-callout`, sonst 13 px am Mac), Chrome Android über
  `<meta name="text-scale" content="scale">` (seit Chrome 146).
- **Bestandsaufnahme:** Playwright-Skript (nur im Scratchpad der Sitzung, nicht im Repository,
  weil die Bilder Buchinhalte zeigen): 62 Bildschirme × 6 Ansichten (hell/dunkel × 360/430,
  Tablet quer 1024), dazu Prüfung aller Tippflächen und ein Lauf mit 200 % Schrift.
- **Umgesetzt, je Vorschlag ein Commit** (Rückbau mit `git revert`, Folge-Commits mit gleicher
  Nummer im Betreff): DS1 Schriftstufen `--groesse-*` in rem, 1 rem = 17 px, folgt der
  Systemschrift, nichts unter 13 px, 200 % ohne Überlauf; DS2 `ui/stil/breit.css`: ab 600 px quer
  Schiene links, Brett links in voller Höhe (jeder Behälter mit `.brettbereich` als Kind wird
  zweispaltig), Lesespalte 760 px, Tablet hoch 720 px; DS3 runde Marke „am Zug“; DS4
  Trainerzeilen ohne Karte in der Karte; DS5 Wörter unter den Brettsymbolen (neue Schlüssel
  `*.kurz`); DS6 Trainerrunde ohne Beschreibung, mit Fortschrittsbalken, Auftrag linksbündig;
  DS7 Reiter mit Symbol über dem Wort; DS8 Chips und Aufklappzeilen 44 px; DS9 lange Titel der
  Kopfzeile; DS10 „Aufgeben“ klein rechts; DS11 Aufklappzeilen in Spielen mit Dreieck; DS12
  Werkzeugleiste blendet rechts aus; DS13 „Alle abhaken/zurücksetzen“ nebeneinander; DS14 „Über
  die App“ ans Ende der Einstellungen; DS15 „Bewegung reduzieren“ überall; DS16 Knöpfe unter
  den Trainingsseiten der Website; DS17 Spielstärke-Tabelle unter 480 px umgebaut; DS18
  Kapitelnummern im Training wie im Buch.
- Nicht angefasst: Gegnerwahl und Bot-Logik (gehören dem Bot-Chat), Seitentitel der
  Einstellungen (Wunsch des Autors 0.2.30: keiner sichtbar), Werkzeugleiste bleibt waagerecht
  scrollbar (Wunsch 0.2.86).
- **Nächster Schritt:** Rückmeldung des Autors zu N450–N467; Entscheidungen in
  `docs/ENTSCHEIDUNGEN.md`, Abschnitt „Design-Überprüfung“.

### Wünsche des Autors vom 19.10.2026 morgens – fertig, Version 0.2.99 (Zweig `spielen-sammlung-nachschlagen`, Opus)

Alles in `docs/ENTSCHEIDUNGEN.md`, Abschnitt „Wünsche des Autors vom 19.10.2026 morgens“;
Testpunkte N468 bis N474. Nächster Schritt: Rückmeldung des Autors.

## P4 Trainerinhalte (Zweig `p4-trainerinhalte`, Fable, 23.10.2026)

Basis `weiter-ohne-autor`; nicht auf main, keine neue Versionsnummer. Nicht angefasst:
`app/src/engine/*`, Werkzeuge in `app/src/analyse` (nur gelesen und aufgerufen; Befunde für P3
unten). Testpunkte N690–N701 und Rückfragen P4-1 bis P4-7 in `docs/AUFGABEN_AUTOR.md`.

- [x] **R50 Falle oder Köder** (`pipeline/trainer/falle.py`, `falle_buch.py`, Schema, Daten,
      `training/fallentrainer.ts`, `ui/trainer/Fallenaufgabe.tsx`): Falle = nach dem Nehmen
      mindestens 1,5 schlechter als vorher und mindestens 0,8 im Minus; Köder-Zug je Aufgabe
      (`fenVorher`, `vorzug`, roter Pfeil), Erklärsatz mit Widerlegung und Wirkung, Warnsignale
      erst nach der Antwort. 137 Aufgaben neu (17 Buch, 120 Lichess, je Stufe 12 Fallen und 12
      Geschenke). Lauf: `python -m pipeline.trainer.falle --lichess … --teil i/4` (vier Teile
      parallel, je Teil etwa 10 Minuten) und `--zusammen`.
- [x] **R48 Planbilanz-Übung** (`training/planablenker.ts` neu, `planbilanztrainer.ts`): Ablenker
      aus Sicht der Seite am Zug, Figuren mit „dein“, nur Mittelspiel (49 Stellungen),
      Hauptkette. Prüflauf `npx vitest run --config vitest.messung.config.ts
src/training/planbilanz.messung.ts` schreibt alle Aufgaben nach `buch/arbeit/planbilanz.txt`
      (durchgesehen: alle 49 Stellungen plausibel).
- [x] **R47 Endspieltrainer** (`training/endspieldrills.ts`, `endspielzugdrills.ts` neu,
      `ui/trainer/Drillaufgabe.tsx`, `pipeline/trainer/endspiel.py`, `endspiel_lichess.py` neu):
      drei neue Kurzübungen, Quadrat als Pfeile aus k8-quadrat, Abb. 8.31 raus, Plausibilität aller
      Buchstellungen über zwölf Züge geprüft (nur 8.31 trivial), 119 freie Lichess-Endspielaufgaben
      (Themen `bauernendspiel`, `damenendspiel` neu). Lauf: `python -m pipeline.trainer.endspiel
--lichess buch/arbeit/lichess/passende-endspiel.pkl --teil i/4` und `--zusammen`; die
      Stichprobe entsteht mit `lichess.lies_datenbank(pfad, endspiele=True)` (zwei Minuten).
- [x] **R49 Strukturerkenner** (`p3-werkzeuge` eingemischt; `training/strukturtrainer.ts`,
      `ui/trainer/Strukturaufgabe.tsx`, `pipeline/trainer/struktur.py`): echte Stellung mit Knopf
      „Nur das Skelett zeigen“; starke Felder (4. bis 6. Reihe) und schwache Bauern aus denselben
      Bausteinen wie die Werkzeuge nach den Festlegungen des Autors (P3); neuer Schritt
      „Welche Feldart ist das goldene Feld?“ mit Loch, schwachem Feld, starkem Feld, Vorposten,
      rückständigem Bauern; 28 Stellungen aus den Partien und Zugfolgen der Kapitel 2, 3, 6, 11
      und 12 dazu (162 Aufgaben). Lauf: `python -m pipeline.trainer.struktur` (ohne Engine).

**Befunde für P3 (Werkzeuge, nur gelesen):** `plan.wo.figuren` schreibt „(Ziel )“ mit leerem
Ziel, wenn `bedingungen.ziele` und `haken` leer sind (Abb. 11.14, 11.15, 11.67); `planlage.ts`
nimmt als `kette` die erste Kette mit Richtung statt der längsten/zentralsten (Abb. 11.78:
c3–b4 statt e4–d5); die Gliederfolge einer Kette mit zwei Basen liest sich „d6–f6–e5“ (Abb.
6.11). Der Trainer umgeht alle drei lokal (`planablenker.ts`).
**Erledigt (P1, 23.10.2026):** Alle drei im Werkzeug behoben: ohne Ziel und Haken heißt es nur
„alle drei Bedingungen erfüllt“ (`plan.wo.figurenOhneZiel`); die Hauptkette ist die längste mit
Richtung, bei Gleichstand die zentralste; verzweigte Ketten (zwei Basen oder zwei Spitzen) stehen
von Linie zu Linie („d6–e5–f6“). Tests in `planlage.test.ts` und `bauernprofil.test.ts`. Die
Umgehungen in `planablenker.ts` bleiben unschädlich stehen.

**Nächster Schritt:** Rückmeldung des Autors zu N690–N705 und P4-1 bis P4-9; danach den Zweig
nach `weiter-ohne-autor` (oder main) übernehmen.

## Wartet auf den Autor

**Alles Offene steht in `docs/AUFGABEN_AUTOR.md`** (seit 0.2.31 nur noch Offenes: Nachtest,
Entscheidungen mit Wortlaut der Fragen, Buchhinweise, Freigaben, Rechtliches). Erledigte Nachtests
(N1 bis N135), der Wiedereinstieg und die Vorschläge zu 0.2.26 liegen in
`docs/archiv/stand-0.2.30/`. Offen aus den angenommenen Vorschlägen (Archiv,
VORSCHLAEGE_0.2.26.md): D1 Leerfälle und H Rückblick im Spielen (D4 „Gegner?“ und G
Eröffnungsliste sind seit 0.2.32 umgesetzt).

## Nächster Schritt

### Arbeitsplan ab 23.10.2026 (Pakete, mehrere Chats)

Der Autor hat die Arbeitsliste am 23.10.2026 um R27 bis R53 erweitert und in Pakete aufgeteilt.
Jeder Chat arbeitet auf eigenem Zweig ab `weiter-ohne-autor`; nur P1 mischt ein, erhöht die
Version und pusht nach `main`. Den Code der Bots fasst niemand an, solange der Bot-Chat kalibriert.
Testpunkt-Nummern je Paket getrennt.

| Paket               | Zweig                    | Inhalt                              | Modell       | Testpunkte | Stand                                                                                                   |
| ------------------- | ------------------------ | ----------------------------------- | ------------ | ---------- | ------------------------------------------------------------------------------------------------------- |
| P1 Koordination     | `weiter-ohne-autor`      | R33, Einmischen, main, R26          | Opus mittel  | N630–N649  | läuft (R33 fertig, 0.2.118)                                                                             |
| P2 Brett            | `p2-brett`               | R35–R40, R29, R53                   | Opus mittel  | N650–N669  | fertig (0.2.119)                                                                                        |
| P3 Werkzeuge        | `p3-werkzeuge`           | R41–R44, Glossarvorschläge          | Fable hoch   | N670–N689  | fertig (0.2.118)                                                                                        |
| P4 Trainerinhalte   | `p4-trainerinhalte`      | R50, R48, R47 (mit R34), danach R49 | Fable hoch   | N690–N709  | fertig (0.2.119)                                                                                        |
| P5 Trainerbedienung | `p5-trainerbedienung`    | R30, R31, R46, R45                  | Opus mittel  | N710–N729  | fertig (0.2.118)                                                                                        |
| P6 Englisch         | `p6-englisch`            | R25                                 | Opus niedrig | N730–N739  | fertig (Buchdaten 0.2.118/0.2.119; Trainer und Eröffnungsliste von P1 abgeschlossen, 24.10.2026, N747)  |
| P7 Spielen          | `weiter-ohne-autor` (P1) | R51, R24, R27, R28, R32             | Opus mittel  | N632–N645  | in 0.2.120 bis 0.2.123 erledigt; R51 nur Anzeigeteil, Wertung und „besiegt“ je Zeitklasse beim Bot-Chat |
| P8 App-Tour         | `p8-tour`                | R52                                 | Opus mittel  | N760–N769  | fertig: Teil A in 0.2.121, Teil B (Spielen, Partie mit Auswertung) in 0.2.127 (N769)                    |

Kurzbeschreibung der neuen Punkte: R27 „Art des Gegners“ über „Partie beginnen“; R28 Bot-Name als
Partietitel mit Porträt; R29 Fortschrittsbalken der Auswertung; R30 Taktik ohne Motivfrage bei
einem Motiv; R31 „Nehmen: …“ ohne Zugzeichen; R32 Spielstärke-Karte nur gewertet, Haken nicht
automatisch; R33 Eröffnung ohne „zu wenige Züge“ (erledigt); R34 Quadrat im Endspieltrainer wie im
Buch; R35 Tippen großzügiger; R36 zusammenhängende Markierungen als ein Umriss; R37 Zuganimation;
R38 Partieende auf dem Brett; R39 Startanimation; R40 Quer-/Hochformat live; R41 Sichtwechsel in
Werkzeugen; R42 einspaltig, keine Dopplungen; R43 Denkroutine mit Engine-Bewertung; R44
Strukturbegriffe (rückständiger Bauer, Loch, schwaches/starkes Feld, Vorposten); R45 Zug erraten
ausbauen; R46 Studien mit Pfeilen und Engine; R47 Endspieltrainer prüfen und erweitern; R48
Planbilanz-Trainer neu erzeugen; R49 Strukturerkenner mit echten Stellungen; R50 Falle/Köder mit
echtem Verfahren; R51 Zeitklassen und Abzeichen; R52 App-Tour; R53 Nachtmodus der Seitensymbole.

### Rückmeldung des Autors vom 19.10.2026 abends: 30 Punkte (Arbeitsliste, in dieser Reihenfolge)

Der Autor hat alle Punkte freigegeben („Du darfst gerne alles machen. Nichts soll an einen anderen
Chat.“), auch Dateien des Bot-Chats. Offene Fragen: jeweils Claudes Empfehlung nehmen und am Ende
als Rückfrage in `docs/AUFGABEN_AUTOR.md` (Teil 2) stellen; neue Testpunkte in Teil 1. Nach
jedem Punkt committen und pushen (Nutzungslimit des Autors). Reihenfolge nach Aufwand:

- [x] R1 Aufräumen: alle „ok“-Punkte aus AUFGABEN_AUTOR nach ENTSCHEIDUNGEN; V5 „alle frei“
      (Entwurfs-Kennzeichen prüfen); V2: CLAUDE.md Arbeitsablauf (Autor testet auf main).
- [x] R2 N501: „von Claude konstruiert“ → „von einer KI konstruiert“ (de, en; sonst sichtbares
      „Claude“ suchen).
- [x] R3 N194: Text Schritt 3 Röntgen-Trainer (Schachs und Schläge ohne Verlust nach Abtausch;
      Drohungen nicht extra).
- [x] R4 Satz zur Bot-Stärke „benachbarte Stufen überschneiden sich etwas“ berichtigen.
- [x] R5 Einstellungen: Reiter „Training“ beim Öffnen gewählt.
- [x] R6 Hauptleiste ohne Beschriftung, Symbole größer (Name für Screenreader bleibt).
- [x] R7 Spielen: Bots innerhalb der Kategorie nach Spielstärke sortieren.
- [x] R8 S24 Namen der Stufen nach den heutigen Zahlen (Empfehlung: Einsteiger, Anfänger,
      Gelegenheitsspieler, Vereinsspieler, Starker Vereinsspieler, Experte, Meister, Großmeister;
      en entsprechend; Bot-Texte mit „Vereinsanfänger“).
- [x] R9 Sammeln unter dem Brett: Info-Symbol in der Kachel.
- [x] R10 Rückblick: Info-Symbole „In die Fehlerdatenbank“/„In die Lernsammlung“, Fenster wieder
      zuklappbar.
- [x] R11 Zielbilanz-Übung: Zeichen ja/nein/teils wie im Buch.
- [x] R12 Spielen: Spielhilfen (mit „Zug zurücknehmen“) und Eröffnung festlegen aufklappbar über
      „Partie beginnen“.
- [x] R13 EN2: 27 Buchzitate ins Englische (recherchiert); V1: Englisch auch in der
      Veröffentlichungsfassung.
- [x] R14 Trainer: Knopf „Übung wiederholen“ überall.
- [x] R15 Trainer: Auswahl aus vielen per Aufklappliste (Repertoire, Abweichung, Taktik, …).
- [x] R16 Zähltrainer und Co.: Zahleneingabe schöner als ein Knopf je Zahl, Zahlen mittig.
- [x] R17 Trainingsseiten der Website: klar, wann App und wann Website (Lichess) und was zu tun ist.
- [x] R18 NA1: nach der Einschätzung Urteil der Engine (ausgeglichen bis 0,5 Bauern), richtig
      eingeschätzte Abbildungen merken → Werkzeuge gleich da. Umgesetzt als zusätzliches Feld
      `fortschritt.eingeschaetzt` ohne neue Formatversion (wie `warum` seit 0.2.99); es steckt
      automatisch in der Sicherung.
- [x] R19 F2 Denkroutine-Trainer: Kandidaten und Antworten am Brett ziehen statt Text.
- [x] R20 Faktorenbilanz-Trainer: Eingabe mit Waagen wie im Buch.
- [x] R21 Musterlösungen der Zug-Trainer mit der Engine prüfen (katastrophal = mehr als etwa
      2 Bauern schlechter als der beste Zug), sonst neues Beispiel.
- [x] R22 Partienliste: Filter und Sortierung über Symbole, mehrere Filter zugleich.
- [x] R23 PGN-Import bei der Partienliste: auswerten, als nicht gewertete Partie speichern.
- [x] R57 Admin-Dashboard (Idee des Autors, 24.10.2026; 0.2.124, Wartung läuft grün; offen nur Ergänzungen aus PLAN_DASHBOARD.md wie „Was ist neu“). Stand 24.10.2026 vormittags: Stufe 1
      und 2 gebaut, Werkzeug-Links auf den Trainingsseiten (Zweig `weiter-ohne-autor`, Testpunkte
      N740 bis N746, Einrichtung DB1 bis DB4); offen: Ausrollen nach dem Bot-Chat. Ursprünglicher Plan: geschützte Seite
      `/admin/` (Cloudflare Access); wöchentliche Prüfung per GitHub Actions (Links in Kapitel 12,
      Trainingsseiten, Lizenzen; Lichess-Eröffnungsliste und Aufgaben; Live-Version gegen main; CI;
      Sicherheitswarnungen npm, Stockfish-Version; Buchstand neuer als App-Daten; Zertifikat,
      Domain) als Ampel; Bug-Reports über einen Cloudflare Worker gespeichert (D1/KV) und per
      Mail gemeldet; Knopf „Aufgabe für Claude“ fasst rote Punkte zu einem Prompt zusammen.
      Autor richtet Cloudflare ein (Anleitung von P1), Datenschutzerklärung ergänzen. Plan mit
      Funktionen und Einrichtung: `docs/PLAN_DASHBOARD.md`.
      Dazu (Wunsch des Autors): Auf den Trainingsseiten `/training/kapNN/` und im Trainingsteil
      der App direkte Links zu den externen Werkzeugen, die die Trainingskästen empfehlen
      (etwa Lichess-Aufgaben, Analysebrett, Eröffnungsexplorer, Koordinatentraining), als
      eigene Liste `inhalte/de/werkzeuglinks.json` mit Fundstelle im Buch; das Dashboard prüft
      sie mit.
- [x] R54 Partienliste (entschieden 23.10.2026, umgesetzt in 0.2.123): Variante A, zwei Knöpfe „Filter“ und
      „Sortieren“ mit aufklappender Liste in Worten, aktive Filter als Chips mit × (P7b).
- [x] R55 Auswertung: Liste der Fehler und Patzer immer eingeklappt, Anzahl als Badge (0.2.122).
- [x] R56 Auswertung (entschieden 23.10.2026, umgesetzt in 0.2.122; Vergleichswerte vorläufig): - Umschalter Weiß/Schwarz ganz oben, gilt für die ganze Seite (Satz, Fehlerliste,
      Auswertung); Voreinstellung eigene Seite, volle Breite. - Bewertungskurve bleibt die einzige Kurve (keine zweite für Genauigkeit je Zug, sie wäre
      doppelt). Zoom: Phase unter der Kurve antippen zieht sie auf volle Breite, „Ganze
      Partie“ zurück; Finger auf der Kurve fahren zeigt Zug für Zug „23. Sf5“, Loslassen springt
      dorthin; zusätzlich Aufziehen mit zwei Fingern. - Großer Ring mit der Gesamtgenauigkeit, daneben Urteil, Genauigkeit und geschätzte
      Spielstärke mit Spanne. - Darunter Balken (Skala 50–100 %) für Eröffnung, Mittelspiel, Endspiel, Strategie und
      Taktik, mit den Phasensymbolen der App, Prozent, Urteilswort und Elo; Phase mit zu
      wenigen Zügen grau, „–“. - Zugklassen einzig als Bullet-Diagramm mit Zonen: je Klasse Marke, Name, Badge mit
      Anzahl und „x % des Üblichen · Urteil“; eigene Skala 0 bis doppelt üblich; Strich =
      üblich bei der eigenen Stärke; Zonen schwach/normal/gut (bei schwachen Klassen
      umgekehrt); über der Skala „▸“. - Zonengrenzen aus der Streuung der Lichess-Daten des Bot-Chats; unter etwa 15 eigenen
      Zügen nur Badges. - Erklärtexte hinter dem Fragezeichen. - Vorschau: vorschau-auswertung.html (Chat P1).
- [x] R24 (0.2.123) Bot mit festgelegter Eröffnung: ohne Buchzug Zugfolgen derselben Eröffnung aus der
      Lichess-Liste.
- [x] R25 V1: restliche Buchdaten ins Englische (inhalte/en, kapitelweise); seit 24.10.2026 auch Trainerdaten (Fallennamen) und Lichess-Eröffnungsliste englisch.
- [x] R26 Abschluss (24.10.2026 nachts, 0.2.127): AUFGABEN_AUTOR von überholten Hinweisen befreit, P1-B gestrichen, Testpunkte bis N769 vollständig.

Stand 19.10.2026 (0.2.102). Der Nachtplan vom 18.10.2026 ist erledigt: Chat A (0.2.90, 0.2.91,
0.2.97), Chat B (Design 0.2.98, Symbolsprache 0.2.101), Chat C (Aufgabenliste entlastet, 0.2.95),
Chat D (konstruierte Zugfolgen und Tablebase, 0.2.96), Chat E (Wischen, Lernsammlung, Technik für
Englisch, 0.2.92 bis 0.2.94); dazu 0.2.99 und 0.2.100 (Wünsche des Autors, Porträtwahl). Die
Nummernbereiche der Chats bleiben gültig (A N400–N449, B N450–N499, D N500–N549, E N550–N599,
Bot-Chat N350–N399); der Bot-Chat behält seine Dateien.

1. **Autor:** alles in `docs/AUFGABEN_AUTOR.md` (Regel 8): Teil 1 Tests (neueste zuerst),
   Teil 2 „Nur bestätigen“ (NA1, ZF1 bis ZF3), S24 nach N335 (Buchbefunde sind seit 0.2.115
   erledigt; der Autor übernimmt den Buchzweig `claude/funny-bardeen-e7wpzs` nach `main`),
   S20, E4, Frage zu N326; offene Frage zu CLAUDE.md (Satz über `claude/App_Fortschritt.md`
   streichen?).
2. **Vom Autor am 19.10.2026 abgesegnet, in dieser Reihenfolge (Opus):**
   a. N180 Uhr sofort sichern: erledigt in 0.2.102.
   b. Englische Fassung der App: erledigt in 0.2.103 als Vorschau. Offen für AP 18: englische
   Buchquellen des Autors → Pipeline mit `--ziel app/public/daten/en/a1`, Trainerdaten nach
   `inhalte/en/trainer/`, dann „en“ in `DATENSPRACHEN` und `FERTIGE_SPRACHEN`
   (`i18n/sprache.ts`); die 27 Buchzitate (EN2) eintragen; Namen der Bots sind noch deutsch
   (`engine/gegnerliste*.ts`, Bot-Chat).
   c. Neue Testpunkte 0.2.98 bis 0.2.101 vorprüfen: erledigt in 0.2.107.
   d. Version 1.0 vorbereiten (AP 17): erledigt in 0.2.108 (`docs/ABNAHME_1.0.md`). Zum
   Veröffentlichen: endgültiger Buchstand, Datenlauf ohne Entwürfe und Prüfung mit
   `--veroeffentlichung`, Version 1.0.0, Bau mit `npm run build:veroeffentlichung`
   (Cloudflare, `docs/VEROEFFENTLICHUNG.md`), Antworten V1 bis V6.
3. **Vorgemerkt (Wunsch des Autors, 19.10.2026):** Die Erklärung zur Bot-Stärke
   (`botstaerke.erklaerung` in `de.json` und `en.json`) sagt noch „benachbarte Stufen
   überschneiden sich etwas“; seit 0.2.109 schließen die Bereiche aneinander an, ohne sich zu
   überschneiden. Den Satz entsprechend ändern. Der Text gehört zum Bereich des Bot-Chats, also
   mit ihm abstimmen oder dort erledigen lassen.

### P8 App-Tour (Zweig `p8-tour` von main 0.2.120, Opus, 23.10.2026) – Teil A fertig, Abnahme offen

R52: Toursymbol (Kompass) oben rechts, Frage nach dem Rundgang beim ersten Start, Schalter in den
Einstellungen › Anzeige, Haupttour und 31 Bildschirmtouren (alle außer Spielen). Technik in
`app/src/tour/` (README dort): Tourdaten `touren.ts` (eine Zeile je Schritt, Ziele über
`data-tour`), Ablauf `TourEbene.tsx`, Merker `tourMerker.ts` (nur Gerät), Test `touren.test.ts`
meldet Ziele, die es im Code nicht gibt; Oberflächentests `tests/e2e/tour.spec.ts`. Plan, Texte
und Rückfragen: `docs/AUFGABEN_AUTOR.md` P8-1 bis P8-44, Testpunkte N760–N768. Version nicht
erhöht (macht P1). **Nächster Schritt:** Teil B (Touren für Spielen, Partie, Auswertung,
Partienliste, P8-44), sobald der Autor meldet, dass die Kalibrierung auf main ist: dann main in
`p8-tour` mischen, `data-tour` an Spielen.tsx, GegnerWahl, Partie, Auswertung, Partienliste
setzen, Touren „spielen“ und „partie“ in `touren.ts` und `tourFuerAnsicht` ergänzen, Texte de/en.

### P5 Trainerbedienung (Zweig `p5-trainerbedienung` von `weiter-ohne-autor`, Opus, 23.10.2026)

Auftrag: Paket P5 „Trainer-Bedienung“ (R30, R31, R46, R45), nicht nach main, keine
Versionsnummer, Testpunkte N710–N729. Nicht angefasst: `app/src/engine/*` (Bots) und die
Trainerdaten in `inhalte/` (Paket P4).

- [x] R30 Taktiktrainer: Ist nur ein Motiv gewählt, entfällt „Welches Motiv war es?“
      (`TaktikBereich.tsx` gibt `motivAbfragen={false}` an `Taktikaufgabe`). N710.
- [x] R31 Falle oder Köder: Auftrag und Knopf „Nehmen: …“ ohne „+ # ! ?“
      (`ohneZugzeichen` in `schach/notation.ts`); die Auflösung zeigt den Zug vollständig. N711.
- [x] R46 Studien-Trainer: bei falschem Zug roter Pfeil (eigener Zug) und goldener Pfeil (Zug der
      Studie), Vergleich beider mit der Engine (`Repertoireaufgabe` mit `vergleichen`,
      gemeinsame Anzeige `Zugvergleich.tsx` und `vergleichspfeile.ts` für Studien und Zug
      erraten; `rateurteil` liefert beide Werte und die Variante nach dem eigenen Zug). N712.
- [x] R45 Zug erraten: Hinweis-Knopf (Figur; Treffer mit Hinweis zählt nicht), Pfeile für den
      letzten Zug, Bewertungsbalken live, Kommentar nach Motiven und Fehlerarten, Zugnavigation,
      Analysemodus. Dateien: `ui/trainer/Zugerratenaufgabe.tsx` (Brett und Ablauf),
      `useRatestand.ts` (Stand und Raten), `useZugerratenEngine.ts` (eine Engine nacheinander für
      Vergleich und Balken, mit Zwischenspeicher je Stellung), `Zugerratenleiste.tsx` (Blättern,
      Analyse), `Zugkommentare.tsx` und `training/zugkommentar.ts` (Motive aus Kapitel 7 nur bei
      Materialgewinn ab 2 oder Matt, Rückschläge ausgenommen; Fehlerart wie im Rückblick ab
      „?!“). Der Oberflächentest `feld()` in `trainer-kapitel2bis12.spec.ts` sucht nur noch auf
      dem Brett, weil die Zugleiste gleichnamige Knöpfe hat. N713–N718.

Prüfung: `npm run pruefen` (1251 Tests) und alle 142 Oberflächentests in Chromium grün.

**Nächster Schritt:** Paket P5 fertig. Rückmeldung des Autors zu N710–N718 abwarten; Zweig
`p5-trainerbedienung` danach mit `weiter-ohne-autor` zusammenführen (nicht nach main ohne
Auftrag).

### P3 Werkzeuge und Strukturbegriffe (Zweig `p3-werkzeuge`, Fable, 23.10.2026) – fertig, Abnahme offen

Basis `weiter-ohne-autor`; nicht auf `main`, keine Versionsnummer. Testpunkte N670 bis N679 und
Rückfragen B9 bis B14 (Buchvorschläge zu den Strukturbegriffen) in `docs/AUFGABEN_AUTOR.md`.

- [x] **R44 Bauernstruktur** nach den Festlegungen des Autors: `schach/bauernschwaechen.ts`
      (rückständig = Nachbarn vorn, kein eigener Bauer deckt mehr, gegnerischer Bauer hält das
      Feld davor, kein gegnerischer Bauer auf der Linie davor), `schach/bauernprofil.ts` (starke
      Felder 4. bis 6. Reihe), `schach/skelettfelder.ts` (`besetztVon` am starken Feld: Vorposten
      besetzt oder vorgesehen). Texte der Werkzeuge Felder, Bauern, LAP und des Plan-Satzes
      „Vorposten besetzen“ mit Bauernloch, schwachem Feld, starkem Feld, Vorposten (de, en).
      Folge: fünf Abbildungen mit anderem Läuferurteil (weniger Bauern gelten als festgelegt),
      Referenz `analyse/__referenz__/werkzeuge.txt` neu. Buchvorschläge B9 bis B14.
- [x] **R41 Sichtwechsel:** `wende` (analyse/register.ts) stempelt die Sicht ins Ergebnis
      (`Werkzeugergebnis.seite`), die Legende der Werkzeugkarte nennt die Farben über `{eigen}`
      und `{gegner}` in allen 22 Legenden mit Seitenbezug. Nur die gewählte Seite: k5-felder (ohne
      vierten Befund), k5-bauern (Gegner nur als „Ziele bei …“), k5-richtung, k5-figuren,
      k6-planbilanz. Beide Seiten mit Begründung in der Regel: Röntgen, Warnsignale, Erfassen,
      Zielbilanz, Faktorenbilanz.
- [x] **R42 Karten:** `.befunde` einspaltig (basis.css), zwei Spalten erst im Tablet-Hochformat
      ab 760 px und im Querformat ab 1340 px (breit.css). Phase aus `k12-erfassen` entfernt (nur
      im Fazit), Reiter „Phase“ bleibt die einzige Stelle.
- [x] **R43 Kandidaten:** `ui/komponenten/KandidatenKarte.tsx` (Engine-Abschnitt über
      `Werkzeugzusatz`, auch in der Partie), reine Teile in `kandidatenbewertung.ts` mit Test;
      `kandidatenliste()` und `istRuhig()` in `analyse/k12-kandidaten.ts`; Texte für ruhige
      Kandidaten ohne Materialstand (`kandidaten.antwortRuhig`, `besteRuhig`, `ruhigeUnten`).
      Oberflächentests angepasst (Planbilanz, Bauern, Kandidaten mit Engine, Legende der Sicht).

**Für P4 (Strukturerkenner):** Die neue Strukturerkennung liegt in `schach/bauernschwaechen.ts`
(`rueckstaendige` mit den vier Bedingungen), `schach/bauernprofil.ts` (`loecher`, `starkeFelder`
ab der eigenen 4. Reihe) und `schach/skelettfelder.ts` (`SicheresFeld.gestuetzt` = Vorposten,
`besetztVon`, `Springerfeld`). `training/strukturtrainer.ts` rechnet noch mit seiner eigenen
Zeile `STARKE_REIHEN = [4, 5]` (5. und 6. Reihe) und den Merkmalen aus den Trainerdaten
(`merkmale.rueckstaendige` von Fable, alte Definition); beides auf die neue Erkennung umstellen,
dazu die Texte `strukturtrainer.auftrag.felder` und `strukturtrainer.keine.felder` („5. und 6. Reihe“ → „4. bis 6. Reihe“). Nächster Schritt: Rückmeldung des Autors zu N670 bis N679 und
B9 bis B14; danach `p3-werkzeuge` in `weiter-ohne-autor` übernehmen.

## Offene Punkte

- Zugfolgen, die eine im Buch nicht gezeigte Ausgangsstellung brauchen („Stünde der Turm auf b8 …“,
  Kapitel 9), bleiben ohne Anschluss; falls gewünscht, als freigegebene PGN mit `[FEN]` anlegen.
- Abb. 7.24: ohne konstruierte Zugfolge (Chat D, siehe ZF in AUFGABEN_AUTOR).
- Gleiche Startstellungen: Nach der Regel des Autors (nur im selben Kapitel zusammenführen) sind
  die zwei Paare zusammengeführt (0.2.32); über Kapitelgrenzen bleibt alles getrennt.

### Teil A, Stand 22.10.2026 mittags (Fehlerarten und Raten je Art)

- Neue Fehlerarten (engine/fehlerart-neu.ts): bauerEingestellt, schlagVerpasst, bauernzugOhneNot,
  koenigszugOhneNot; „Figur hängen“ erkennt auch Figuren, die erst die Widerlegung schlägt.
- Fehlalarme behoben: Taktik zählt nur, wenn die Widerlegung das Motiv spielt und Material gewinnt;
  ein gleichwertiger Abtausch (Sxb3 axb3, Lxf4 Dxf4) ist nicht „Figur hängen“.
- Neueinordnung aller 181 000 gespeicherten Stellungen ohne Engine
  (engine/fehlerart.neuauswertung.messung.ts, gut 5 Minuten). Anteile an allen Fehlern ab 0,5:
  ungenau 36,6 %, drohungIgnoriert 15,8, bauernzugOhneNot 10,3, schlagreflex 9,3,
  taktikUebersehen 5,6 (vorher 24,7, meist Fehlalarme), schlagVerpasst 4,7, figurHaengen 3,7,
  koenigMitte 3,0, bauerEingestellt 2,4, bauernvorstoss 2,1, übrige je unter 1,5.
  Der Rest „ungenau“ sind fast nur ruhige Figurenzüge mit kleinem Verlust (Stellungsfehler).
- Stichprobe 319 Fehler: Materialarten ohne Materialverlust in sieben Halbzügen von Hand geprüft;
  echte Fehlalarme etwa 2 von 48 bei drohungIgnoriert, 0 bei figurHaengen; schlagreflex,
  bauernraub und falscherAbtausch sind absichtlich materialneutral (Stellungsfolgen).
- Raten je Fehlerart × Kategorie × Phase × Zeitklasse (geglättet, je 100 Züge) lokal in
  buch/arbeit/menschenprofil2/fehlerarten.json und .txt (Skript fehlerarten.py, stichprobe.py).
- Nächster Schritt: blinde Flecken in die Fehlerarten überführen (Engine, Oberfläche, Speicher mit
  Umwandlung), dann die Raten aus fehlerarten.json als Fehlerprofile der Stufen übernehmen.

### Teil A: blinde Flecken × Fehlerarten (22.10.2026, Hinweis des Autors)

- Blinde Flecken sind Ursachen, Fehlerarten Folgen; beide hängen am selben Zug. Für alle 181 000
  gespielten Züge bestimmt (engine/blindeFlecken.kopplung.messung.ts, ohne Engine): Flecken des
  besten Zuges (eigenen Zug übersehen) und der Widerlegung (Zug des Gegners übersehen). Auswertung
  lokal: buch/arbeit/menschenprofil2/flecken.py → flecken.txt, flecken.json (je Zeitklasse ×
  Kategorie × Phase).
- Eigene Flecken: Fehlerrate ×1,2 bis ×2,4 gegenüber Stellungen ohne Fleck; am stärksten
  Zwischenzug (×1,5–2,3), lange Damenzüge (×1,6–1,9), Abzug (bis ×2,4 bei 2400), Rückzug und
  Springer rückwärts (×1,4–1,8); stille Bauernzüge am schwächsten (×1,1–1,4).
- Gegnerflecken (Widerlegung): Abzug ×2,0–2,6, Zwischenzug ×2,3–3,4, Grundreihe ×1,3–3,8
  (sinkt mit der Wertung), lange Damenzüge ×1,8–2,9, Diagonale ×1,0–2,0; Rückzug, Ruhig und
  Bauer sind keine Gegnerflecken (unter 1).
- Kopplung: Gegner-Abzug → taktikUebersehen (Lift 4,4), Gegner-Diagonale → figurHaengen (2,6)
  und bauerEingestellt (2,2), Gegner-Dame → drohungIgnoriert, schlagreflex, taktik (1,7–1,9);
  eigene Diagonale und Dame → schlagVerpasst (Lift 3), eigener Bauernzug → bauernzugOhneNot,
  tempoverlust, verfrühte Dame (1,5–1,8).
- Folgerung für das Zusammenführen: Flecken bleiben Ursachen mit eigener Rate (Faktor auf die
  Fehlerrate je Kategorie), die Fehlerart des Zuges bestimmt weiter die Erkennung. „Ruhig“ und
  „Bauer“ als Gegnerflecken streichen.

### Teil A: Doppelprüfung mit der Engine (22.10.2026 nachmittags, Wunsch des Autors)

- Fleck-Regeln: zwei Fehler behoben (Rochaderecht galt als „Schlag möglich“, en passant als
  stiller Bauernzug). Zweitfassung der Regeln in python-chess (lokal flecken_unabhaengig.py)
  stimmt bei über 400 000 Zuordnungen überein (Rest: 269 doppelt gespeicherte Stellungen).
- Engine-Gegenprüfung (engine/fehlerpruefung.messung.ts, Tiefe 20 statt 12, 6235 Züge: je Art
  bis 300 Fehler, dazu 1500 Züge ohne Fehler; lokal pruefung.txt):
  bestätigt 89–96 % bei figurHaengen, schlagreflex, taktikUebersehen, bauerEingestellt,
  schlagVerpasst, bauernraub, drohungIgnoriert; 82–85 % bei bauernzugOhneNot, koenigMitte,
  koenigszugOhneNot, tempoverlust, verfruehteDame; schwächer koenigsschild 79, ungenau 76,
  bauernvorstoss 74, koenigPassiv 74, falscherAbtausch 60 (Rest meist Grenzfälle 0,3–0,5).
  Fehlerart in Tiefe 20 gleich: meist 82–100 %, falscherAbtausch 61 % (oft schlagreflex).
  Von den Zügen ohne Fehler sind in Tiefe 20 8 % doch Fehler (Tiefe 12 übersieht sie).
- Hochgerechnet gleichen sich Fehlalarme und übersehene Fehler fast aus (+3,5 %). Je Art ein
  Korrekturfaktor (0,80 koenigsschild bis 1,29 bauernvorstoss, lokal korrektur.json), in
  fehlerarten.json schon eingerechnet.
- Flecken: Bester Zug ist in Tiefe 20 nur zu 71 % derselbe; je Fleck weichen 3–30 % der
  Zuordnungen ab, aber in beide Richtungen etwa gleich oft. Raten und Kopplungen bleiben damit
  im Mittel richtig, einzelne Zuordnungen sind unsicher. Fleckraten nach der Korrektur fast
  unverändert (flecken.txt).
- Offen für die Erkennung: falscherAbtausch und koenigPassiv schärfen (Grenze zu schlagreflex
  und ungenau), sonst Zusammenführen von Flecken und Fehlerarten (Engine, Oberfläche, Speicher).

### Teil A: Schärfung und Vertrauensintervalle (22.10.2026 abends)

- Festlegungen mit dem Autor (umgesetzt, engine/fehlerart-schlag.ts, fehlerart-koenig.ts):
  - Schlagreflex: Schlag sieht nach Gewinn aus (Abtausch ≥ 1), jeder Gegnerzug der ersten vier
    Halbzüge der Widerlegung zwingt (Schlag, Schach, Angriff ab Leichtfigur), danach mindestens
    ein Bauer schlechter (Material oder Bewertung). Schlag mit Verlust laut Abtausch = Figur hängen.
  - Falscher Abtausch: zurück um ≥ 2, gleichwertiger Figurentausch, nicht beim Zurückschlagen.
  - König passiv: nur Endspiel, Kapitel 8 Regel 1 mit dem Königsweg von k8-regeln (keine
    gegnerische Dame, König nicht am Ziel, bester Zug bringt ihn näher oder Zug vom Ziel weg).
- Tiefe-20-Prüfung danach: Schlagreflex 96 % bestätigt (Art gleich 80 %), falscher Abtausch
  96 % (99 %), König passiv 75 % (85 %; Rest Bewertungsrauschen der Tiefe 12 im Endspiel).
- Vertrauensintervalle 90 % (lokal intervalle.py, .json, .txt): Bootstrap über Partien (300×),
  Korrekturfaktoren im selben Bootstrap. Fleckfaktoren je Kategorie und Kopplungen meist eng
  (±5–20 %); Raten je Zelle (Art × Zeitklasse × Kategorie × Phase) für häufige Arten ±14–32 %,
  für seltene ±35–70 %. Breite ∝ 1/√n.
- Deshalb läuft eine zweite Sammlung (sammeln --tempi blitz,rapid,classical --je-band 360, Ziel
  dreifache Datenmenge, Bullet bleibt bei der ersten Runde), danach dauerlauf.sh (Tiefe 12),
  Neueinordnung, Flecken, Intervalle neu. Erste Runde gesichert in partien-erste-runde.jsonl.

### Spielerprofile: 90-%-Bereich der Spieler (Freigabe des Autors, 22.10.2026 abends)

- Ziel: „90 % aller Spieler einer Zelle liegen bei dieser Fehlerart zwischen X und Y“ (und
  ebenso für die Kopplungen blinder Fleck × Fehlerart). Verfahren: Beta-Binomial-Modell je Zelle
  [Zeitklasse × Kategorie × Phase × Art] über Spieler, Quantile 5/95 % der Beta-Verteilung,
  Bootstrap über Spieler; Tagesform aus der Überstreuung auf Partie-Ebene; seltene Arten mit ρ
  gemeinsam über Phasen (eigenes μ je Phase), sonst über Kategorien.
- Lichess gibt Partien je Spieler nur angemeldet heraus (keine Zugangsdaten). Deshalb
  pipeline/menschenprofil/spieler.py: Auswahl der Aktivsten aus den ersten 15 Mio. Partien
  2026-09 (je Zelle 220 Kandidaten), dann Sammeln im selben Strom (Soll 25, klassisch 12).
- Auswertung app/src/engine/spielerprofil.messung.ts (nur Züge des Spielers, bester und
  gespielter Zug, Tiefe 12, etwa 28 Stellungen/s je Prozess); lokal buch/arbeit/spielerprofil/
  lauf.sh (Runden zu 60 min, vier Prozesse), Modell betabinom.py → betabinom.json.
- Bestand (menschenprofil2, 6147 Partien) liefert weiter Mittelwerte, Kopplungen, Partie-Streuung.
- Läufe (losgelöst gestartet): Sammler (sammeln.log), lauf.sh (lauf.log), dauerlauf.sh der
  zweiten Runde (menschenprofil2/dauerlauf.log). Nach einem Neustart des Containers: Sammler mit
  gleichem Aufruf neu starten (doppelte Partien überspringt die Auswertung nicht, also vorher
  spielerpartien.jsonl sichern oder Soll anpassen), lauf.sh und dauerlauf.sh einfach neu starten.
- Kennzahlen für die spätere Elo-Abbildung (Wunsch des Autors, 22.10.2026 abends), lokal
  buch/arbeit/spielerprofil/aufbereiten.py → zuege.jsonl (je Zug) und partien.jsonl (je Partie):
  Gewinnchance vor/nach (Lichess-Formel, Werte auf ±10 wie die App), Verlust, Zuggenauigkeit,
  Lichess-Fenstergewicht, „entschieden vorher“ (≥ 90 %/≤ 10 %), „bis Entscheidung“ (Regel von
  spiel/entscheidung.ts), Klasse (ungenau 0,5 / fehler 1,2 / patzer 3 / verpasst wie
  spiel/auswertung.ts, ohne Buch, brillant, stark), Fehlerart, Flecken, Bedenk- und Restzeit,
  Stellungstyp (taktisch: Schach, Schlag/Schach/Umwandlung als bester oder gespielter Zug,
  gegnerische Materialdrohung; sonst ruhig); je Partie Genauigkeit nach Lichess über alle Züge und
  bis zur Entscheidung, Elo, Gegner-Elo, Ergebnis, Klassenzahlen.
- betabinom.py liest zuege.jsonl, FILTER=offen|alle|bis_entscheidung, Zellen auch nach Phase
  „alle“ und Stellungstyp, zusätzlich Klassen als Raten und stetige Kennzahlen je Spieler
  (Verlust, Genauigkeit; Streuung der wahren Mittel = beobachtet minus Messrauschen).
- Achtung für die Elo-Abbildung: Die Eichung der App rechnet in Tiefe 18 (Stockfish 19 lite),
  die Spielerdaten in Tiefe 12 (Stockfish 17.1). Vor dem Einsatz eine Teilmenge in Tiefe 18
  nachrechnen und die Verschiebung bestimmen.

### Gegenprobe der schnellen Auswertung (23.10.2026, Wunsch des Autors)

- Dieselbe Stichprobe (6885 Züge) schnell (bester und gespielter Zug, Tiefe 12) gegen voll
  (MultiPV 6, Tiefe 12) und gegen Tiefe 20 (lokal menschenprofil2/schnell_vergleich.py):
  Fehler gegen Tiefe 20 richtig: voll 86,6 %, schnell 85,3 % (schnell weniger Fehlalarme, mehr
  übersehene). Fehlerart bei gemeinsamen Fehlern gleich: meist 91–100 %, Schlagreflex 82 %,
  Taktik 81 %, Bauer eingestellt 82 %, König passiv 74 %. Gegnerflecken 64–91 % gleich.
- Eigene Flecken nur 45–90 % gleich: Der beste Zug ist in Tiefe 12 oft einer von mehreren fast
  gleichwertigen (gleich in beiden Methoden 65 %). Mit Abstand zum zweitbesten ≥ 0,3 ist er zu
  91 % auch der beste in Tiefe 20 (44 % der Stellungen). Deshalb seit 23.10.2026 zwei Varianten
  in spielerprofil.messung.ts (b2, w2) und Neustart aller Spielerpartien (alte Ergebnisse in
  spielerprofil/alt-einevariante); der eigene Fleck zählt in der Kopplung nur bei Abstand ≥ 0,3.
- Korrekturfaktoren schnell → Tiefe 20 je Art (lokal korrektur_schnell.json, 0,85 bis 1,43;
  alle Fehler 0,96), im Modell eingerechnet.
- betabinom.py zusätzlich: Fehler je Partie (alle, ungenau, fehler, patzer, verpasst) und
  Verlust je Fehler, je Zelle mit 90-%-Bereich der Spieler (Wunsch des Autors, 23.10.2026).

### Restplan bis zum Abschluss aller Pläne (Freigabe des Autors, 23.10.2026 abends)

Eigenes Elo je Zeitklasse = Lichess-Entsprechung (geeicht an Lichess-Wertungen); dazu „entspricht
etwa“ chess.com und FIDE über veröffentlichte Umrechnungen.

**Stand nach der Nacht zum 24.10.2026 (Fable), Zweig `menschliche-bots`, Version 0.2.125, noch
nicht auf main:** fertig 1 (Filter „offen“ und „bis zur Entscheidung“; „alle“ abgebrochen), 2
(Geraden aus 781 Partien), 3, 4, 5, 7, 8b, Teil E
Kern (Wahlmodell in der App, Tagesform und Zeitnot als Temperatur), R51 (Teil F erster Teil).
Offen: 6 (eingesperrte Figur), 8 (Bots je Kategorie neu, Neumessung mit vierfachen Kandidaten,
Ergebnisleiter, Verankerung mit dem neuen Elo-Modell; vorher Gespräch mit dem Autor zum Bot-Satz),
Rest von 9 (Bot-Raten Blitz und 60 min, drei Einstellungssätze und Wertungen je Bot), 9b
**Gruppenmodus je Bot-Kategorie** (Wunsch des Autors, 24.10.2026 nachmittags, nach den regulären
Bots und vor dem gemeinsamen Push nach main; Einzelheiten in ENTSCHEIDUNGEN „Gruppenmodus“), 10
(nach main mit grüner CI, dann P1 informieren). Offene Punkte für den Autor: AUFGABEN_AUTOR
N770–N778 und E1–E4. **Nächster Schritt:** Restplan 8 (Messung läuft), dann 9 (Rest) und 10.

**Für das kommende Update 0.2.125 verschoben (Wunsch des Autors, 24.10.2026: festhalten, was
geschoben wird):**

- Oberfläche von Teil E: erledigt in 0.2.126 (Spinnennetz, Regler auf Quantilen,
  Menschlichkeitsanzeige). Eine gemessene Zahl je Reglerkombination eigener Bots bleibt offen.
- Restplan 6 „eingesperrte Figur“ als Fehlerart (erst mit der nächsten Eichung des Wahlmodells).
- Maia als Grundgewicht (Versuch nach Messung und Gruppenmodus; bei Erfolg als nachladbares
  Zusatzpaket mit Schalter oder eigener Kategorie, ENTSCHEIDUNGEN „Maia“) und das tiefere
  Eröffnungsbuch aus einem ganzen Lichess-Monat.
- Zugklassen „brillant“, „stark“ und „Buchzug“ im Bullet-Diagramm: weiter geschätzt (die
  Lichess-Auswertung unterscheidet sie nicht).
- Drei Wertungen je Bot (Blitz, Schnellschach, Klassisch): erst nach der Messung je Zeitklasse.
- Neue Charaktersätze der Bots (kreative Vignetten, de und en): nach der Auswahl des Bot-Satzes.
- Die App und die Startseite nennen sich seit 0.2.125 „Beta“ (Wunsch des Autors): laufende
  Updates sind angekündigt.

**Website an den Buchstand angeglichen (24.10.2026 nachmittags, Auftrag des Autors):** Werkzeugkasten-
Absätze, Trainings- und Startseitentexte (de und en), Installationstext (kostenlos, ohne Werbung,
ohne Anmeldung), Abbildungslinks 9.8, 9.15, 9.28, 10.9, 10.14 als Verweise mit zwei dauerhaften
Tests (Nummern ohne Verweis, Verweise ohne Abbildung), Impressum „(Texte und Abbildungen)“,
Semikolons aus den Rechtstexten. Testpunkte N784–N787. Einzelheiten in ENTSCHEIDUNGEN „Website an
das Buch angeglichen“.

**Wertung und Spielstärke angepasst (24.10.2026 nachmittags, Empfehlungen vom Autor angenommen):**
Wertung je Zeitklasse (eigene Elo-Kette, Reiter, ohne neues Speicherformat), „vorläufig“ in den ersten
zehn Partien, Phasenkurve aus der Schätzung über die letzten zehn Partien statt leerer Werte je
Partie, beide Zahlen (Ergebnisse, Züge) nennen einander; Schwelle „schmal“ 400. Testpunkte N788–N791.
Offen dazu: Gegnerzahl je Zeitklasse in der Wertung, sobald die drei Zahlen je Bot gemessen sind.

**Schriftgröße in den Einstellungen (24.10.2026 nachmittags, Wunsch des Autors):** A−/A+ in
10-%-Schritten (80 bis 150 %), Merker auf dem Gerät, `--schriftfaktor` am Wurzelelement, Symbole in
symbole.css in rem. Testpunkt N792. Einzelheiten in ENTSCHEIDUNGEN „Schriftgröße“.

**Gruppenmodus gebaut (24.10.2026 nachmittags, Plan 9b):** engine/gruppe.ts, engine/gruppenwahl.ts
(gemeinsame Analyse, Wahl je Bot, bester Zug), Knopf und Hinweis unter jeder Stufe, Gesichterbild,
Sprechblase, Gratulation einmal je Gruppe, „Stärke unbekannt“ bis zum ersten Sieg und zur Messung.
Testpunkte N793–N795. Offen: Messung der Gruppen nach dem endgültigen Bot-Satz
(gruppenstaerke-daten.ts), Unterstützung „@gruppe-N“ im Messlauf.
Beim endgültigen Bot-Satz (Wunsch des Autors, 24.10.2026 nachmittags): Jedes Porträt muss zum
Geschlecht passen, das der Name vermittelt (Prüfung aller Bots, auch der Kandidaten, die neue Namen
bekommen).

**Endgültiger Bot-Satz (24.10.2026 abends, Restplan 8 fertig):** 78 Bots (Gruppe 1 sechs, sonst acht)
aus Bestand und 274 Kandidaten nach gemessener Zahl, `engine/gegnerliste1.ts` (Gruppen 1 bis 5) und
`gegnerliste2.ts` (6 bis 10), Archiv `engine/botarchiv.ts`, Messnamen `engine/botmessnamen.ts`,
neue Charaktersätze de/en, Zahlen in `engine/botstaerke-daten.ts`. Testpunkte N796, N797.
Einzelheiten in ENTSCHEIDUNGEN „Endgültiger Bot-Satz“. Porträt und Name passen zusammen (geprüft).
**Nächster Schritt (Koordinierungschat):** 1. Version 0.2.125 nach main (Wunsch des Autors, vor der
Kalibrierung von Blitz und Klassisch). 2. Zehn Gruppen-Chats messen Blitz und Klassisch mit
`skripte/messe-zeitklasse.sh` (Prompt in `docs/MESSUNG_ZEITKLASSEN.md`); Auswertung hier nach der
Anleitung dort, Ergebnis in `engine/botstaerke-zeitklassen.ts`. 3. Gruppenmodus: gemessen in 0.2.126
(erledigt). 4. Dann P1 informieren. Was weiter warten muss, weil es das Spiel der vorgefertigten
Bots ändert und damit die Messungen ungültig machte: die Fehlerart „eingesperrte Figur“, das
tiefere Eröffnungsbuch aus einem Lichess-Monat und der Maia-Versuch.

**Startbild und Teil-E-Oberfläche (24.10.2026 abends, Version 0.2.126, Wunsch des Autors: alles,
was nicht auf die Kalibrierung warten muss):** Startbild aus dem Cover (`skripte/erzeuge-startbild.mjs`,
`public/bilder/startspringer.webp`), Stil eigener Gegner als Spinnennetz (`ui/komponenten/Stilnetz.tsx`),
Regler auf menschlichen Quantilen mit Menschlichkeitsanzeige (`engine/eigenstufen.ts`,
`ui/komponenten/ErweiterteFehler.tsx`), Gruppenmodus gemessen (`engine/gruppenstaerke-daten.ts`).
Testpunkte N798–N800. Einzelheiten in ENTSCHEIDUNGEN „Startbild aus dem Cover“, „Eigene Gegner:
Stil im Spinnennetz“ und „Gruppenmodus gemessen“.

1. Spielerprofile: Auswertung abschließen, aufbereiten.py, betabinom.py für alle drei Filter;
   Bericht an den Autor (Raten, Fehler je Partie, Verlust je Fehler, Kopplungen, Tagesform).
2. Tiefe 18: etwa 1000 Spielerpartien mit der Engine der App nachrechnen, Umrechnung der
   Kennzahlen Tiefe 12 → 18.
3. Elo-Modell je Zeitklasse und Teilmodelle je Phase; Stufenvergleich der Kennzahlen an
   zurückgelegten Spielern (je Partie, über zehn Partien), 90-%-Bereich.
4. Umrechnung chess.com/FIDE recherchieren (Quelle, Nutzungsbedingungen, je Zeitklasse).
5. App: Schalter chess.com/Lichess/Mittelweg entfernen, neue Schätzung (Konstanten), Phasenzahl
   nur bei schmalem Bereich, Texte de/en, alte Einstellung beim Lesen übergehen, Tests.
6. Teil A, Rest: Zusammenführen von Flecken und Fehlerarten entfällt (Autor, 23.10.2026: Flecken
   sind Ursachen, keine Fehlerart; die Kopplung bildet das ab). Gespeicherte vollständige Listen
   erlaubter Fehlerarten bekommen die vier neuen Arten (speicher/gegner.ts, erledigt 23.10.2026).
   Beispiele des Autors geprüft: 9… Df6 und 4. c4 zeigen keine Gabel mehr. Offen: 4. c4 (Läufer
   f4 wird mit e5 und h4 eingesperrt, Gewinn erst im 7. Halbzug) heißt jetzt „Bauernzug ohne
   Not“; Vorschlag: eingesperrte Figur erkennen (Widerlegung gewinnt die Figur innerhalb der
   ganzen Fortsetzung, die Figur hat kein sicheres Feld) und als „Figur hängen“ einordnen.
7. Teil D: erledigt (23.10.2026, ENTSCHEIDUNGEN „Spielstile der Bots“); Umsetzung in der Zugwahl mit Teil E.
8. Teil E: Bots für Schnellschach neu (Spaß 4 + 8 × 8), Fehlerraten je Phase aus den Spielerprofilen,
   Unterscheidung der Bots über die Bereiche und Kopplungen (vorher Gespräch mit dem Autor),
   Messung mit vierfachen Kandidaten (256 + 16), Ergebnisleiter, Verankerung mit dem neuen Modell.
   Dazu (Autor, 23.10.2026): tieferes Eröffnungsbuch je Elo-Band aus einem ganzen Monat der
   Lichess-Datenbank (Zugfolgen zählen, nur Rechenzeit).
   8b. Bedenkzeit und Zeitnot der Bots aus den Spielerprofilen neu eichen (Teil C verlangte die
   Bedenkzeit je Zelle; das Uhrmodell beruht noch auf der ersten Sammlung), ebenso die Tagesform
   (Streuung zwischen Partien) aus dem Beta-Binomial-Modell.
9. Teil F: Blitz und 60 Minuten (eigene Raten, Feinabstimmung), drei Einstellungssätze und drei
   Wertungen je Bot, „ohne Uhr“ weg (außer ungewertet ab Buchabbildung), „besiegt“ je Zeitklasse,
   Zeitkontrolle in der Partieliste.
10. Abschluss: Dokumente, AUFGABEN_AUTOR (Tests), Version, Prüfungen, CI grün, nach main.

## P2 Brett

Zweig `p2-brett` (Opus, ab 23.10.2026, Basis `weiter-ohne-autor` mit main 0.2.117). Version und
`main` macht der Koordinations-Chat. Testpunkte N650–N669 in AUFGABEN_AUTOR.

- [x] R35 Tippen: `ui/brett/useZiehen.ts` erkennt den Tipp selbst über Zeiger-Ereignisse (bis
      0.4 Feldbreiten Rutschen; Wischen erst ab 10 statt 6 px), die Klicksperre gilt nur noch für
      den Klick desselben Tipps; `ui/brett/treffer.ts` zieht einen Tipp bis 0.25 Feldbreiten neben
      einem Zielfeld dorthin (auf eigener Figur 0.1), abgelehnt nur auf der Kante zwischen zwei
      Zielfeldern; mit gewählter Figur scrollt das Brett nicht. N650.
- [x] R36 Feldmarkierungen mit gemeinsamem Umriss: `ui/brett/umriss.ts` rechnet je Farbe die
      Randzüge der zusammenhängenden Felder (nur Kantennachbarn, Ecke an Ecke bleibt getrennt),
      `Brettmarken.tsx` zeichnet sie als einen Rahmen (Gold: Ecken an jedem Knick). Nur
      Darstellung, Buchdaten unverändert. N651.
- [x] R29 Fortschrittsbalken in der Auswertung: `Auswertungsfortschritt` in
      `komponenten/Auswertung.tsx`, Prozent daneben (`auswertung.prozent`), Text ohne Zahlen. N652.
- [x] R37 Zuganimation: `ui/brett/useZuganimation.ts` (welche Figuren gleiten, Rochade mit
      Turm, en passant, nichts beim Zurückblättern; Merker „zuganimation“, aus bei reduzierter
      Bewegung) und `Zuganimation.tsx` (Web Animations API, 220 ms, drei Nachbilder). Uhr nur
      minimal: `restzeit` zählt nichts vor `seitMs`, `mitUhrverzug` in `spiel/ablauf.ts` schiebt
      den Start der Gegenuhr um die Animationsdauer (Aufrufe in `usePartie.ts` und `botzug.ts`).
      Bekannt: Nach einem gewischten Zug bekommt die Gegenuhr den Verzug trotzdem (0,22 s,
      unschädlich). N653.
- [x] R38 Partieende auf dem Brett: `komponenten/Ergebnisblende.tsx` als `ueberlagerung` von
      Brett und Brettbereich, nur beim Übergang laufend → beendet, 0,25 s nach dem Zug, 2,8 s
      Animation (`ui/stil/brett.css`, neue Stildatei des Pakets). Karte darunter unverändert. N654.
- [x] R39 Startanimation: `komponenten/Startanimation.tsx` in `App.tsx`, Bild
      `symbole/symbol-512.png` (schon offline), 1,9 s, Tipp überspringt; nur in neuer
      Browsersitzung und höchstens einmal je Stunde (Merker `startanimation.zuletzt`), nie bei
      reduzierter Bewegung. `starteImBrowser` in den Oberflächentests schaltet sie ab
      (`startanimation: true` zum Prüfen). N655, Rückfrage P2-A.
- [x] R40 Desktop: Das Layout war schon reines CSS und wechselte live, kippte aber erst bei
      quadratischem Fenster. `ui/stil/breit.css` nimmt jetzt das Seitenverhältnis 5 : 4 als
      Grenze; Oberflächentest in `brett.spec.ts` (läuft in CI auch in WebKit). N656, P2-B.
- [x] R53 Nachtmodus: `.seitenfigur` in `ui/stil/spiel.css` steht auf einem runden Plättchen
      in der Farbe der Seite mit Rand (`--linie-stark`), in hell und dunkel geprüft. N657.

Rückfragen nach Regel 9 in AUFGABEN_AUTOR Teil 2: P2-A (wann die Startanimation kommt), P2-B
(Grenze 5 : 4 für zwei Spalten). Bekannt: `trainer.spec.ts` „Wiederholung … Strukturerkenner“
ist in der Cloud-Umgebung unter Last gelegentlich rot, auf `weiter-ohne-autor` ebenso (1–2 von
14 je Lauf), einzeln grün.

**Nächster Schritt:** Paket P2 fertig. Koordinations-Chat: Zweig `p2-brett` übernehmen,
Version erhöhen; dann Rückmeldung des Autors zu N650–N657, P2-A, P2-B.

## P6 Englisch

Paket P6 (R25, V1), Zweig `p6-englisch` (Basis `weiter-ohne-autor`, nicht auf main, keine
Versionsnummer). Auftrag: die restlichen Buchdaten (Bildunterschriften, Glossar, Übungstexte,
vorbereitete Texte, Nachschlagen) Kapitel für Kapitel ins Englische, Begriffe nach
`docs/ENGLISCH_BEGRIFFE.md`, die 27 Buchzitate wie in `en.json`. Geändert werden nur
`inhalte/en/`, `app/public/daten/en/` und die Übersetzungsschicht `pipeline/uebersetzen/`
(mit `pipeline/tests/test_uebersetzen.py`). Testpunkte nur N730–N739.

**Übersetzungsschicht (fertig):** `python -m pipeline.uebersetzen` baut aus
`app/public/daten/de/a1/` und den Tabellen `inhalte/en/a1/<datei>` die Daten
`app/public/daten/en/a1/`. Eine Teilliste (Unterschrift, Übung …) wird als ein Satz mit
Platzhaltern übersetzt (`{z1}` Zug, `{v1}` Verweis, `{s1}` Stelle, `<b>`, `<i>`, `<g1>` Begriff),
Züge, Verweise und Stellen überträgt die Schicht selbst. Die Tabellen sind nach Kennung (SHA-1 der
deutschen Vorlage) geschlüsselt und enthalten keinen deutschen Text (Regel „Öffentlich“).
Lösungszüge der Übungen und erfragte Züge der Warum-Fragen bekommen englische Buchstaben;
Kennungen, FEN, Abschnittsnummern, Werkzeugkennungen bleiben. Glossar: Verweise auf die
englischen Namen, Einträge nach englischem Alphabet. Nicht Übersetztes bleibt deutsch. Lokale
Arbeitsdateien und Prüfhilfe Deutsch/Englisch in `buch/arbeit/uebersetzung/`. Format und Ablauf:
`inhalte/en/README.md`. Der Test prüft, dass die eingecheckten englischen Daten genau zu den
Tabellen passen, gegen die Schemas gültig sind und keine Kennung verwaist ist.

**Prüfung je Kapitel:** lokal mit vorübergehend `DATENSPRACHEN = ["de", "en"]` in
`app/src/i18n/sprache.ts` (nicht eingecheckt): jede Abbildung des Kapitels, die Kapitelseite und
jede Übung mit Lösung in „English (preview)“ geöffnet, sichtbarer Text auf deutsche Wörter und
deutsche Züge durchsucht (Playwright, Skript nur lokal).

| Schritt                                                            | Stand                            |
| ------------------------------------------------------------------ | -------------------------------- |
| Schicht, Tests, Kapiteltitel (index.json)                          | fertig                           |
| Kapitel 0 bis 12 (mit Lernzielen und Zeilen der Gesamt-Checkliste) | fertig, jedes in der App geprüft |
| Glossar (255 Einträge, Verweise, englisches Alphabet)              | fertig, in der App geprüft       |
| Nachschlagen (Denkroutine, Gesamt-Checkliste, Lernziele)           | fertig, in der App geprüft       |

`python -m pipeline.uebersetzen --streng` meldet für alle 16 Dateien „0 Sätze offen“. Übersetzt
in Teilaufträgen je Datei mit gemeinsamer Anleitung (lokal `buch/arbeit/uebersetzung/ANLEITUNG.md`,
verbindliche Begriffe: `docs/ENGLISCH_BEGRIFFE.md`, die 255 Glossarstichwörter und die Namen und
Buchzitate aus `en.json`); Sätze, die in mehreren Kapiteln stehen, und die Stichwörter vorab
einheitlich. Testpunkte N730–N739, Rückfragen EN4 (Buchbefunde aus der Übersetzung) und EN5
(neue englische Begriffe) in `docs/AUFGABEN_AUTOR.md`.

**App eingeschaltet (Wunsch des Autors, 23.10.2026, auf P6 nachgezogen):**

1. `DATENSPRACHEN = ["de", "en"]` in `app/src/i18n/sprache.ts`; die Trainer laden über
   `trainerdatensprache()` (eigene Liste `TRAINERSPRACHEN = ["de"]`) weiter die deutschen
   Trainerdaten, bis sie übersetzt sind.
2. Stellen, die Datentexte als Schlüssel lesen, kennen auch die englischen Formen:
   `training/faktorentrainer.ts` (Zeilen „Time“, „King safety“, „Activity“, erste Spalte
   „White …“), `analyse/k2-eroeffnung.ts` (`KURZFASSUNGEN` auch unter den englischen
   Steckbriefnamen), `schach/eroeffnungsindex.ts` (Artikel „The“, allgemeine Titel „Further
   lines“, „Basic position“). In `en.json` heißt die Spanische Partie wie in den Daten „Ruy Lopez“.
3. Tests: `daten/englischeBuchdaten.test.ts` (jeder englische Steckbrief hat seine Kurzfassung,
   jede Faktorenbilanz ergibt englisch dieselbe Buchlösung wie deutsch, der Eröffnungsindex hat
   gleich viele Namen), `i18n/sprache.test.ts` (Daten- und Trainersprache), Oberflächentest
   `englisch.spec.ts` prüft eine englische Bildunterschrift.

„English (preview)“ bleibt Vorschau (Wahl nur in den Einstellungen), weil Trainerdaten,
Trainingsseiten und Bot-Namen noch deutsch sind.

**Nächster Schritt:** P6 ist fertig und eingeschaltet. Nach der Übernahme nach main die
Rückmeldung zu N730–N739 und die Antworten zu EN4/EN5 einarbeiten. Ändert der Autor Buchtext, erscheinen die geänderten Sätze
beim nächsten `python -m pipeline.uebersetzen` als offen (`buch/arbeit/uebersetzung/offen/`).
Abschluss (P1, 24.10.2026 abends): Trainerdaten englisch (`/daten/en/trainer/`, beim Build von
`skripte/kopiere-trainerdaten.mjs` erzeugt: sichtbar ist nur der Fallenname, er kommt aus den
englischen Buchdaten), Eröffnungsliste von Lichess englisch (`python -m pipeline.eroeffnungsliste`
schreibt de und en), `TRAINERSPRACHEN = ["de", "en"]`. Testlauf auf Englisch über alle Trainer,
Buch, Abbildungen, Spielen, Nachschlagen, Einstellungen: kein deutscher Text. Deutsch bleiben
absichtlich die Website (Startseite, Trainingsseiten, Rechtliches) und die Eigennamen der Bots.

### Eröffnungen je Elo-Band (23.10.2026 abends)

- pipeline/menschenprofil/eroeffnungen.py → lokal buch/arbeit/eroeffnungen/ (eroeffnungsbuch.json:
  Stellung → Zug → Anzahl je Zeitklasse und Kategorie der ziehenden Seite, erste 16 Halbzüge, ab
  20 Partien; eroeffnungen.json: häufigste benannte Eröffnungen je Zelle). Grundlage 83 000
  Partien ohne Bullet; je Zelle 100 bis 280 Stellungen (klassisch und 2400 dünner).
- Beispiele Schnellschach: 400 Wayward Queen 4,2 %, Van't Kruijs 4,0 %, Skandinavisch 3,4 %;
  1200 Philidor, beschleunigtes London; 2400 Damengambit Abtausch, Caro-Kann Abtausch, London,
  Najdorf. Erster Zug: 400 e4 63 % d4 20 % e3 5 %; 2400 e4 46 % d4 34 % Sf3 11 %.
- Für ein tieferes Buch später (Teil E) den Monatsstrom der Lichess-Datenbank nach Zugfolgen
  zählen (nur Rechenzeit).

### Nachtlauf 23./24.10.2026 (Fable, Freigabe des Autors)

- Läuft: Beta-Binomial (drei Filter nacheinander, kette2.sh), Tiefe-18-Abgleich (814 Spielerpartien,
  je Zelle bis 40, eine je Spieler; app/skripte/eichung-rechnen.mjs mit der Engine der App,
  Ausgabe buch/arbeit/tiefe18/bewertet-*.jsonl), Elo-Modell (buch/arbeit/spielerprofil/
  elomodell.py: Kennzahlen je Partie → partiekennzahlen.jsonl, dann Stufenvergleich je Zeitklasse
  mit Gradient Boosting, Prüfung an 20 % zurückgelegten Spielern, Teilmodelle je Phase).
- Nach einem Neustart des Containers: den Engine-Lauf (gleicher Aufruf, fortsetzbar) neu
  starten; Beta-Binomial und Elo-Modell sind fertig (Stand 7 Uhr).

### Ergebnisse der Nacht, Teil 1 (24.10.2026, 0 Uhr): Spieler-Bereiche und Elo-Modell

**Beta-Binomial, Filter „offen“ (10–90 % Gewinnchance), lokal spielerprofil/betabinom-offen.json,
bericht-offen.txt.** 6705 Zellen, 2581 Kopplungen; 3510 Zellen mit eigener Streuung, 1388 mit
zusammengefasster. Alle Fehler ≥ 0,5 je 100 Züge, Schnellschach, 5–95 % der Spieler:
400: 46,6 [37–56]; 800: 38,1 [30–47]; 1200: 31,2 [24–38]; 1600: 27,1 [22–33]; 2000: 23,2 [18–29];
2200: 18,6 [13–25]; 2400: 13,9 [7–23]. Unsicherheit der Grenzen etwa ±1. Streuung zwischen
Spielern 3,3–5,6 Punkte, Tagesform (zwischen Partien desselben Spielers) 5,3–5,8: Die Tagesform
ist so groß wie die Persönlichkeit. 1200, je Phase: Eröffnung 20 [11–31], Mittelspiel 36 [30–43],
Endspiel 30 [23–38]; Verlust je Fehler 1,2 / 1,8 / 1,7 Bauern; Fehler je Partie 1,3 / 5,9 / 5,3,
gesamt 9,3 [6,6–12,0]. Taktische und ruhige Stellungen fast gleich fehlerträchtig. Fehlerarten
1200: ungenau 13,1 [10,5–15,8], Drohung ignoriert 4,9 [2,8–7,4], Bauernzug ohne Not 3,0 [1,5–4,9],
Taktik 2,0 [1,3–2,8], Schlag verpasst 1,4, Figur hängen 1,3 [0,7–2,1], König in der Mitte 1,1
[0,2–2,7] (sehr spielerabhängig), übrige unter 1. Kopplungen je Spieler (Lift): Schlagreflex ←
Grundreihe 7,7 [5,0–10,8], Zwischenzug 6,9, Dame 4,5; Taktik ← Abzug 3,9; Bauer eingestellt ←
Diagonale 2,4; einige Bereiche entartet (ρ → 0), dort nur der Mittelwert belastbar.

**Elo-Modell (spielerprofil/elomodell.py, Gradient Boosting, Filter bis zur Entscheidung,
Prüfung an 20 % zurückgelegten Spielern), Abweichung in Elo:**

| Zeitklasse    | nur Genauigkeit je Partie / Mittel über 10 | alle Kennzahlen je Partie / Mittel über 10 | Spielerebene (Kennzahlen über 10 Partien gemittelt) |
| ------------- | ------------------------------------------ | ------------------------------------------ | --------------------------------------------------- |
| Blitz         | 425 / 392                                  | 305 / 261                                  | 167 (90 % unter 355)                                |
| Schnellschach | 366 / 328                                  | 262 / 200                                  | 131 (90 % unter 272)                                |
| Klassisch     | 255 / 178                                  | 194 / 134                                  | 129 (90 % unter 265)                                |

Stufenvergleich Schnellschach je Partie: Genauigkeit 366 → + Fehler je Partie und Verlust 295 →

- Phasen 276 → + Fehlerarten 272 → + Flecken 270 → + Schwierigkeit und Zeit 262. Fehlerarten und
  Flecken verbessern die Schätzung also kaum (sie sind für die Bots wichtig, nicht für die Zahl).
  Teilmodelle je Phase (Schnellschach): Eröffnung 382, Mittelspiel 321, Endspiel 470 je Partie;
  Eröffnung sagt wie erwartet am wenigsten. Filter „alle Züge“ ist etwas schlechter (266 / 143).
  **Verzerrung zur Mitte:** Das Modell schätzt schwache Spieler zu hoch, starke zu tief (je Partie
  400: +280, 2400: −210; Spielerebene 400: +108, 2400: −80). Entzerrung über die Gerade
  E[Schätzung | wahr] und Umkehrung macht die Bänder fast unverzerrt (±35) bei etwas größerer
  Abweichung (139 statt 131). Vorschlag für die App: entzerrte Zahl anzeigen, Bereich aus der
  Prüfung. Noch offen: Tiefe 18 (läuft), Umrechnung chess.com/FIDE, Einbau.

* **Umrechnung chess.com/FIDE (Schritt 4) recherchiert:** ChessGoals (chessgoals.com/
  rating-comparison, Stand Juli 2026, knapp 20 000 aktive Spieler mit RD < 150, Selbstangaben):
  Tabellen über die gemeinsame Spalte chess.com Blitz; halbe Breite der mittleren 50 %: FIDE ±75,
  chess.com Rapid ±115, Lichess Blitz ±70, Rapid ±90, Classical ±90 (N nur 240). Kein Wert unter
  etwa 1550 FIDE. Tabelle lokal in buch/arbeit/umrechnung/chessgoals-2026-07.json; für die App
  eine glatte Kurve anpassen (Zahlen sind Fakten, Text nicht übernehmen) und die Quelle in der
  Erklärung und in LIZENZEN nennen. Zweite Quelle (Lichess-Blog „universal rating converter
  2024“) nur hinter Cloudflare erreichbar, nicht geprüft. Lichess-Forum-Analysen (Selbstangaben):
  Lichess Blitz etwa 80–130 über FIDE, Classical etwa 170–200 über FIDE; passt zu ChessGoals.

### Ergebnisse der Nacht, Teil 2 (24.10.2026, 1 Uhr): Wahlmodell geeicht

- Bedingtes Logit an 180 000 Stellungen (lokal zugwahl/wahlmodell.py, Prüfung an 20 %
  zurückgelegten Stellungen): Trefferquote des gespielten Zuges Blitz 39,4 %, Schnellschach
  40,7 %, klassisch 41,4 % (Zufall 11–12 %). **Nachspielen:** Die erwarteten Fehlerraten des
  Modells treffen die echten je Band und Art meist auf ±1 Prozentpunkt (Schnellschach 1200: echt
  31,5, Modell 33,2; ungenau 13,4/14,2; Drohung ignoriert 4,8/5,8; Bauernzug 3,0/2,9; Taktik
  2,1/1,9). Schwächer am oberen Rand (2400: 15,1/16,0, ungenau 7,3/9,0; 2800 zu wenige Daten):
  Gewichte linear in der Wertung sättigen; Variante mit quadratischem Term läuft (wahlmodell-elo2).
- Damit steht der Kern von Teil E: Dieselbe Kandidatenerzeugung (sechs Engine-Züge, typische
  Fehlerzüge) plus diese Gewichte ergibt menschliche Raten je Band ohne Nachregeln. Noch zu tun:
  Gewichte je Phase prüfen, Tagesform/Zeitnot als Faktor, Persönlichkeit als Verschiebung
  einzelner Gewichte innerhalb der Spielerbereiche, Übertragung in engine/menschenwahl.ts.

### Ergebnisse der Nacht, Teil 3 (24.10.2026, 2 Uhr)

- **Beta-Binomial, Filter „bis zur Entscheidung“** fertig (betabinom-bis_entscheidung.json,
  bericht-bis_entscheidung.txt): Werte fast wie „offen“ (Schnellschach 1200: 31,7 [25–39], Fehler
  je Partie 10,0 [7,1–12,9]). Filter „alle Züge“ läuft.
- **Wahlmodell mit quadratischem Elo-Term** (wahlmodell-elo2): oberer Rand besser (Schnellschach
  2400 echt 15,1, Modell 15,3 statt 16,0; klassisch 9,2/10,7 statt 12,5). **Prüfung je Phase**
  (phasenpruefung.txt): Mittel- und Endspiel treffen auf 1–2 Punkte; in der **Eröffnung schätzt das
  Modell starke Spieler zu fehlerhaft** (Schnellschach 2000: echt 8,1, Modell 12,4; 2400: 4,9/9,3):
  Theoriekenntnis fehlt dem Modell. Zwei Wege, beide vorgesehen: Eröffnungsbuch je Elo-Band
  (Bots spielen Buchzüge, solange sie im Buch sind) und Gewichte je Phase (Variante
  wahlmodell-elo2-phase läuft).
- **Tiefe 18** (500 von 814 Partien): Verlust je Zug T18 ≈ 1,21 · T12, Genauigkeit ≈ T12 − 1,
  Fehlerrate ≈ 0,02 + 0,89 · T12 (Korrelation 0,90), Patzer je Zug ≈ 0,017 + 1,21 · T12 (0,066
  statt 0,041), Verlust je Fehler ≈ 1,23 · T12. Umrechnung je Kennzahl linear, gut bestimmt.
- **Wahlmodell mit Gewichten je Phase** (wahlmodell-elo2-phase, Eröffnung und Endspiel mit eigener
  Verlustkurve und eigenem Bonus „bester“): Eröffnung jetzt richtig (Schnellschach 2000: echt 8,1,
  Modell 7,6; 2400: 4,9/4,6), Mittel- und Endspiel unverändert gut, Trefferquote gleich. **Das ist
  das Modell für die App.** Lokal buch/arbeit/zugwahl/wahlmodell-elo2-phase.json.

### Ergebnisse der Nacht, Teil 4 (24.10.2026, 3 Uhr): Wahlmodell in der App

- **Wahlmodell übertragen** (Commit 475f6f0 auf `menschliche-bots`): engine/wahlmodell-daten.ts
  (64 Merkmale, Gewichte g0/g1/g2 je Zeitklasse aus wahlmodell-elo2-phase.json),
  engine/wahlmodell.ts (Merkmale, Gewichte, Softmax mit Temperatur, Zeitklasse wie Lichess),
  engine/stilmerkmale.ts (sieben Stilmerkmale wie in der Eichung), engine/wahlschritt.ts
  (Stellschrauben der Bots → Verschiebungen: Fehlerart ln g, Fleck −(g−1)·0,5, Stil ±0,25 je
  Stufe, Höchstverlust als Filter). engine/menschenwahl.ts zieht jetzt aus dem Pool
  (Engine-Kandidaten + gezielte Fehlerzüge) mit dem Wahlmodell; Fehlerwürfe je Gelegenheit und der
  Wurf auf blinde Flecken sind weg. Die Zeitklasse kommt aus der Uhr der Partie
  (ui/komponenten/botzug.ts), ohne Uhr Schnellschach. Tests 1305 grün, Chromium-E2E grün (eine
  Wiederholung: „Alle Daten löschen“ ist zeitabhängig und bestand allein).
- **Noch nicht neu gemessen:** Die Wertungen der Bots (Ergebnisleiter, Anker) gelten für die alte
  Zugwahl. Messung mit vierfachen Kandidaten und Verankerung mit dem neuen Elo-Modell folgen
  (Restplan 8).

### Ergebnisse der Nacht, Teil 5 (24.10.2026, 4 Uhr): eigenes Elo-Modell in der App (Schritt 5)

- **Additives Elo-Modell** (lokal buch/arbeit/appmodell/appmodell.py, Bericht appmodell-bis_txt):
  Kennzahlen bis zur Entscheidung auf Tiefe 18 umgerechnet, ein Modell für 1 bis 10 Partien, je
  Zeitklasse Gesamt- und drei Phasenmodelle, Entzerrung je Partienzahl, 90-%-Spanne je Partienzahl.
  Prüfung an zurückgelegten Spielern: Schnellschach je Partie MAE 284 (GBM 275), über zehn 147
  (GBM 131); Blitz 329/200; Klassisch 208/121. Einzelheiten in ENTSCHEIDUNGEN „Eigenes Elo-Modell“.
- **App umgebaut:** spiel/elomodell.ts (+ Daten), spiel/umrechnung.ts (+ Daten aus chessgoals.com),
  spiel/genauigkeit.ts (Seitenbilanz mit Kennzahlen und Wertungsschätzung, Phasen je Zug immer),
  spiel/wertung.ts (staerkeLetzterPartien je Zeitklasse mit Phasen), ui Spielstaerke.tsx ohne
  Schalter, LetzteSpielstaerke.tsx je Zeitklasse, wertungstext.ts („entspricht etwa“),
  Partienliste ohne Modus, speicher/format.ts ohne genauigkeitsmodus (beim Lesen übergangen),
  spiel/staerkemodell.ts gelöscht, botstaerke.messung.ts auf das neue Modell (ohne Phasen).
  Texte de/en neu, Tests neu (elomodell, umrechnung), E2E angepasst. AUFGABEN_AUTOR N770–N774
  und Entscheidungen E1–E4.
- **Restplan:** Schritt 1 (Filter „alle“ läuft noch), 2 (Tiefe 18: 731 von 814, Geraden aus 500
  Partien verwendet; nach Abschluss nachrechnen), 3, 4, 5 fertig; 6 offen (eingesperrte Figur);
  7 fertig; 8, 8b, 9, 10 offen.

### Ergebnisse der Nacht, Teil 6 (24.10.2026, 5 Uhr): R51 Zeitklassen und Abzeichen (Teil F, erster Teil)

- Uhrwahl nach Zeitklassen mit 60 + 0 und ohne „Ohne Uhr“ aus der Grundstellung, besiegte Bots
  je Zeitklasse (speicher/besiegt.ts, Objekt statt Liste, alte Liste → Schnellschach), Stern und
  Zähler je gewählter Zeitklasse, Bedenkzeit in der Partienliste. E2E-Namen der Uhren angepasst
  („Blitz 5 + 3“, „Schnellschach 10 + 0“). AUFGABEN_AUTOR N775–N777; ENTSCHEIDUNGEN „R51“.
- Offen in Teil F: Bot-Raten für Blitz und 60 Minuten, drei Einstellungssätze und drei Wertungen
  je Bot (nach Restplan 8).

### Ergebnisse der Nacht, Teil 7 (24.10.2026, 6 Uhr): Bedenkzeit je Zeitklasse (Restplan 8b, erster Teil)

- Bedenkzeit der Menschen je Zeitklasse × Band × Zugstufe aus den Spielerprofilen gemessen
  (buch/arbeit/bedenkzeit/eichung.py → eichung.txt); Blitz etwa doppelter Anteil der Restzeit je
  Zug gegenüber Schnellschach, Klassisch etwa die Hälfte. engine/bedenkzeit-daten.ts erzeugt,
  engine/bedenkzeit.ts mit Zeitklasse in der Bedenklage, spiel/botzeit.ts und stufen.messung.ts
  angepasst, Test ergänzt. ENTSCHEIDUNGEN „Bedenkzeit der Bots je Zeitklasse“.
- Zeitnot-Faktoren je Zeitklasse: siehe Teil 9. Damit ist 8b fertig.

### Ergebnisse der Nacht, Teil 8 (24.10.2026, 6:30 Uhr): Tagesform als Temperatur geeicht

- Temperatur des Wahlmodells gegen die Tagesform des Beta-Binomial-Modells geeicht
  (buch/arbeit/zugwahl/temperatur.py → temperatur.txt): Tagesform jetzt 0,6 bis 1,4 je Partie
  (vorher 0,75 bis 1,25), ENTSCHEIDUNGEN „Tagesform als Temperatur“. Beta-Binomial Filter „alle“
  abgebrochen (seit 03:08 kein Fortschritt im klassischen Teil, 8 GB); „offen“ und „bis zur
  Entscheidung“ liegen vor und reichen.

### Ergebnisse der Nacht, Teil 9 (24.10.2026, 7 Uhr): Zeitnot je Zeitklasse als Temperatur

- Zeitnot-Faktoren der Fehler je Zeitklasse und Gruppe aus den Spielerprofilen
  (buch/arbeit/bedenkzeit/zeitnot.py), in Temperaturfaktoren des Wahlmodells umgerechnet
  (engine/zeitnot-daten.ts, menschenprofil.ts zeitnotTemperatur, menschenwahl.ts grundfaktor).
  ENTSCHEIDUNGEN „Zeitnot der Bots als Temperatur je Zeitklasse“. E2E „Alle Daten löschen“ wartet
  jetzt bis 15 s auf die Bestätigung (unter Last zweimal in der Nacht zu knapp).

### Ergebnisse der Nacht, Teil 10 (24.10.2026, 8:30 Uhr): Tiefe-18-Abgleich abgeschlossen

- 781 Partien im Abgleich (790 von 814 bewertet, der letzte Lauf lief noch aus): Geraden fast
  unverändert (Verlust ×1,207, Genauigkeit −3,6 + 1,03·x, Fehlerrate 0,019 + 0,911·x, Patzer
  0,017 + 1,197·x, Züge bis Entscheidung 0,43 + 0,895·x). Elo-Modell neu erzeugt (die Güte ist von
  der linearen Umrechnung unabhängig; nur die Stützstellen in spiel/elomodell-daten.ts rückten
  etwas). Restplan 2 damit fertig.

### 24.10.2026 vormittags (Fable): main 0.2.123 eingemischt, Wünsche des Autors

- main 0.2.123 eingemischt (Commit 72203f1), Version 0.2.125: Spielstärke-Karte von P1 (Ring,
  Balken) ohne Schalter, Uhrwahl in ui/komponenten/uhrwahl.ts mit unseren Regeln, P1s
  Zeitangabe in der Partienliste, P1s spiel/zeitklasse.ts bleibt neben spiel/elomodell.ts
  (Wertung kennt nur drei Klassen; Bullet zählt dort als Blitz, wird nicht angeboten).
- Aufgabe von P1 erledigt: spiel/zugklassenvergleich.ts mit Werten aus den Spielerprofilen
  (Median, Zonen aus den 5/95-%-Quantilen der Spieler plus Zufall der Partie).
- Wünsche des Autors: Partiekopf mit Porträt und Bot-Satz im Untertitel, Startbild bei der
  Rückkehr aus dem Hintergrund (Handy, ab 30 Minuten, 1,8 s). AUFGABEN_AUTOR N779–N781.
- Restplan 8, erster Teil: Persönlichkeiten der Bots als Stufen auf menschlichen Quantilen
  (engine/spielerbereiche.ts), je Bot einer der sieben Stile (engine/stile.ts, Tabelle Teil D),
  Faktoren entstehen beim Spielen aus der Wertung des Bots. ENTSCHEIDUNGEN „Persönlichkeiten der
  Bots auf menschlichen Quantilen“.
- **Neumessung läuft** (24.10.2026 ab 9:50 Uhr): buch/arbeit/botelo4/lauf.sh im eingefrorenen
  Stand /home/user/messstand3 (git worktree auf 3fcce77, native Stockfish): Bots gegen Stufen
  (bots-paarungen.txt, 12 Partien), Stufen mit Zusatzfehlern gegen Stufen (1m-1 … 10m-10, 20),
  Spaß-Bots, dann Uhr je Zeitklasse (180+2, 600+0, 1800+20 je Stufe 1 bis 8, 20 Partien).
  Leiter und Anker der Grundschicht aus botelo3 kopiert (unverändert). Nach einem Neustart des
  Containers: `git worktree add -f --detach /home/user/messstand3 94ae97e`, node_modules
  verknüpfen, lauf.sh neu starten (fertige Paarungen überspringt messe-stufen.mjs nicht; dann die
  fertigen aus der Liste nehmen). Danach: `BOTELO_ORDNER=../buch/arbeit/botelo4 npx vitest run
--config vitest.messung.config.ts src/engine/botstaerke.messung.ts` → botstaerke-daten.ts
  (Anker mit dem neuen Elo-Modell), Uhrabzug je Zeitklasse eintragen.
- **Zweiter Lauf umgestellt** (botelo4/lauf2.sh, 24.10. mittags): Bots gegen reine Stufen waren
  gesättigt (alle 12:12; ENTSCHEIDUNGEN „Messung der Bots gegen menschlich spielende Stufen“);
  jetzt Anker 1m-1m … 10m-10m (40 Partien, Tiefe 18), dann die 64 Bots (bots-paarungen-m.txt,
  12 Partien) und die 240 Kandidaten (kandidaten-paarungen-m.txt, 10) je gegen zwei Nm-Stufen.
- **Zweiter Lauf, erste Fassung** (botelo4/lauf2.sh, Stand 869cb36): Befund: Das Elo-Modell gilt nur
  für menschliches Spiel; die reinen Grundschichten (anker-s0 aus botelo3) bewertet es unplausibel
  (1x1 → 879, 4x0.2 → 700). Deshalb neue Anker an den Stufen mit Zusatzfehlern (1m-1m … 8m-8m,
  40 Partien, Ordner anker-s9), Bewertung in Tiefe 18 mit der Engine der App
  (anker-bewertung, eichung-rechnen --quellen stufen), parallel dazu die 240 Kandidaten
  (engine/botkandidaten.ts, kandidaten-paarungen.txt, je zwei Nachbarstufen, 12 Partien).
  Danach: botstaerke.messung → botstaerke-daten.ts und botkandidaten-daten.ts (beide nach
  engine/), Auswahl je Gruppe mit Alternativen in AUFGABEN_AUTOR, neue Charaktersätze
  (Wunsch des Autors: kreative Vignetten statt Aufzählung der Einstellungen, de und en).
