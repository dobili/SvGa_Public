# Schach-Abenteuer – Entscheidungen

Jede Entscheidung zum Spiel steht hier, damit spätere Sitzungen (auch mit Opus) sie nachlesen
können. Neueste Einträge oben. Offene Fragen stehen unten in „Offen“; der Autor antwortet über
die Entscheidungsseite (Claude-Artefakt „Schach-Abenteuer Entscheidungen“) oder im Chat.

## 7.12.2026 spät – Neue Karte einblenden (0.3.151)

- Wunsch des Autors: Eine neue Karte soll einmal eingeblendet werden, mit der Möglichkeit, dass
  Ambrose genauer erklärt. Bisher legte Ink `gibKarte` sie still in den Besitz.
- Umsetzung: Die Oberwelt vergleicht den Besitz mit `vorgestellteKarten` im Spielstand
  (regeln/kartenvorstellung.ts) statt jede Quelle (Dialog, Laden, Quest, Fund) einzeln
  anzufassen, und zeigt jede neue Sorte in freier Welt groß (oberwelt/useKartenvorstellung.tsx,
  Kartenblick mit Kopfzeile „Neue Karte!“). „Erklären“ öffnet die Kartenlehre; gelesen zählt
  sie als erklärt (erklaerteKarten), damit sie beim ersten Ausspielen nicht wiederkommt. Ältere
  Stände übernehmen ihren Besitz still als vorgestellt.

## 7.12.2026 spät – Gehwege im Gespräch (Spieltest P7, 0.3.150)

- Befund des Autors: Der Held geht holprig, Figuren laufen durch Möbel. Werkzeug
  pipeline/abenteuer/gehweg.py sammelt alle 209 `#gehe`-Momente; der Dauertest
  gehweg.karten.test.ts rechnet sie mit der Wegfindung der App auf allen Kartenfassungen nach
  (Obergrenze 0). Behebung in oberwelt/ (ruhigerweg, wegpunkte, heldfuehrung, gefuehrterweg,
  wegregister, wegzeit, vorlauf, gefolgeschicht) und zwei Ink-Stellen (Archiv, Dachboden).

## 7.12.2026 spät – Weniger Melancholie, Kampfmusik in jeder Partie (0.3.149)

- Wunsch des Autors: Das Thema von Cedar Creek läuft auf vielen Karten und ist auf Dauer zu
  melancholisch; andere Stücke prüfen; gibt es Kampfmusik für Partien?
- Messung aus den Satzplänen (Tonart, Anteil der Mollakkorde in der Form, Tempo, Zahl der Karten
  in orte.json): am traurigsten und zugleich auf vielen Karten sind die Familie von Cedar Creek
  (Ort, Nacht, Bibliothek, Archiv, Zedernpfad, Zedernwald und Bahndamm: 9 Karten, d-Moll, 60 bis 80) und Ironwood (f-Moll, 76, Nacht 60, je 8 Karten). Riverton (c-Moll, aber Swing 126) und
  Summit City (D-Dur, karg) bleiben.
- Entscheidung (Regel 9, Widerspruch genügt): beide Familien dorisch. Die Unterdominante wird
  Dur, die Sexte vor der Dominante steigt (kein Seufzer b6 – 5 mehr), Kopf und Form bleiben.
  Tempo: Cedar Creek 74, Nacht 64, Bibliothek 68, Archiv 64, Zedernpfad 88, Zedernwald 86,
  Ironwood 84, Nacht 66, Kantine 90. Steg, Akt-4-Köpfe und Clubkampf behalten Moll.
- Kampfmusik: Jede Partie spielt ein Kampfthema (app/src/abenteuer/ton/kampfmusik.ts): Clubkampf
  mit eigener Steigerung („<ort>.clubkampf“) sein eigenes, sonst das Thema des Akts (Maple Falls,
  Riverton, Silicon Bay, Summit City). Keins für das Reisebrett und für Begegnungen mit eigener
  Musik in ihren Momenten (Arena). Momente wie „aus“ gehen weiter vor. Nach der Partie betritt
  die Welt die Karte neu und spielt deren Musik. Grund: Klangplan A0, Bauregel 5 sah ein
  Kampfthema je Akt vor; bisher kam es nur unter den Dialogzeilen vor vier Clubkämpfen.

## 7.12.2026 abends – Erste Funde aus dem Spieltest ohne den Autor (0.3.148)

- Anwesenheit im Spielverlauf (anwesenheit-lauf.cjs) und die Prüfungen P2b (spielverlauf.cjs)
  fanden echte Stellen, an denen jemand spricht, der auf der gerade gültigen Kartenfassung fehlt.
  Behoben: Mama an der Haltestelle von Ironwood fehlte in der Fassung „vermietet“; Mr. Pruitt
  fehlte vor der offenen Goldmine; Coach Delgado fehlte in Crossroads nach dem Gatterschlüssel
  (ohne ihn wäre das Kaffeehaus nicht mehr erreichbar gewesen). Mama bleibt zur Feier in der
  Kantine, solange sie nicht stattfand. Im Musikhaus spricht Miss Odile nicht mehr unsichtbar:
  Ein Zettel in ihrer Handschrift sagt „Bis zum Frühjahr“.
- Neue Prüfung fassungsfiguren.py mit Dauertest (Regel MENSCHLICHES_AUGE X16): Jede Figur der
  Grundfassung, die in einer Fassung fehlt, ist entweder dort eingesetzt oder mit Grund geprüft.
- Die erste Nacht erzählte von einer Laterne vom Dachboden, die im Spiel niemand holt; gestrichen.
  Edna in Ironwood verkaufte ein Reisebrett, obwohl Juno dem Helden ihres schenkt (wer kaufte,
  hatte zwei); aus dem Laden genommen.

## 7.12.2026 abends – Karten per Tipp an und aus, Mae im Lesesaal (0.3.146)

- Notiz des Autors: Abzählen ist die ganze Partie aktiv und zählt bei jedem Antippen einer Figur,
  auch wenn er nur ziehen will. Jede Karte, die über mehrere Züge etwas am Brett zeigt, soll sich
  per Klick an- und ausschalten lassen. Umgesetzt: `dauer.schalter` auch für Fingerzeig,
  Gefahrenradar (Züge) und Abzählen (Partie); ein Tipp auf eine aktive Karte, die nur den
  Schalter anbietet, schaltet direkt (Partiefaecher.tsx), ohne sie herauszuheben. Ausgeschaltet
  läuft die Dauer weiter, Abzählen zählt nicht (sichtbareDauerkarten).
- Cedar Creek: Der Clubkampf gegen Mrs. Okafor kann nach der Nacht im Lesesaal vor dem Team
  stattfinden; die Karte des Lesesaals hat nur Mrs. Okafor. Maes Frage nach dem Namen der
  Schlussstellung steht deshalb unter `teamAngekommen` (mit unsichtbarer Ausweichwahl).

## 7.12.2026 – Wackeln beim Laufen behoben (0.3.141)

- Der Autor bestätigt am iPhone 17 Pro: Das Wackeln beim Laufen ist weg. Ursache war ein Kameraursprung
  auf einem halben Pixel bei ungerader Bildhöhe; der Folgeversatz liegt seitdem auf ganzen
  Bildpixeln (versatzImBildraster in kamera.ts).

## 7.12.2026 nachmittags – Wagen, Gatter, Mietstall, Kesselhaus (0.3.145)

- Notiz des Autors: Leiterwagen und Gatter „zu verpixelt“, Mietstall „noch zu frontal“, und die
  Schornsteine in Ironwood stehen ohne Gebäude im Gras. Leiterwagen (48 × 32, größer wäre gegen die
  Figur zu groß) und Viehgatter von Hand in LimeZu-Farben gezeichnet, weil Gemini das Zielraster
  nicht hielt. Mietstall nach der LimeZu-Scheune neu (Satteldach von oben, Tor an alter Stelle).
- Ironwood: Ein Fabrikschornstein gehört zu einem Kesselhaus mit Feuerung. Neues Kesselhaus
  `iw5Kesselhaus` mit den zwei Schornsteinen, die das Ortsdokument nennt; ein roter Gartenschuppen
  bei Gus' Beeten hält die Mindestzahl an Gebäuden. Die Schornsteine auf dem Weg Riverton–Ironwood
  bleiben: Sie stehen direkt hinter einer Werkhalle.
- Bildqualität der Gemini-Bilder vom 7.12. an LimeZu angeglichen (dunkle Umrisse auf die nächste
  Palettenfarbe, weniger Farben), werkzeuge/bildqualitaet_0712.py im privaten Paket.

## 7.12.2026 – Karten mit Wirkdauer und Einsätzen (0.3.144)

- Wunsch des Autors: Eine ausgespielte Karte wirkt über mehrere Züge. Fingerzeig 3,
  Gefahrenradar, Röntgenblick und Sieben Warnsignale 5 eigene Züge; Röntgenblick und Warnsignale
  per Tipp aus- und einblendbar. Abzählen bleibt die ganze Partie aktiv und zählt auf der
  angetippten Figur.
- Was droht?, Taktikspürnase, Goldene Angriffsregel, Figurenplatz, Phasenblick, Erkennungsbild,
  Endspielkompass, Elementarmatt und Waage liegen nach dem Ausspielen aktiv mit 3 Einsätzen, der
  Planfinder mit 2. Das Ausspielen ist der erste Einsatz, „2/3“ steht auf der Karte; dasselbe
  Werkzeug geht nur einmal je Stellung. Die Waage bleibt Verbrauchskarte im Besitz (gekauft für
  15 Münzen, beim Ausspielen verbraucht, dann 3 Einsätze in dieser Partie).
- Das Gefahrenradar markiert nur eigene Figuren, die angegriffen und nach der Abtauschbilanz
  (Regel: Kapitel 1, Zählen von Angreifern und Verteidigern) nicht ausreichend gedeckt sind, nie
  den König; die Hinweise auf Matt und Schach sind weg („nicht überfrachten“).
- Zusammengelegt: Bauernkompass mit Schwache Felder (Wahl je Einsatz, zusammen 3; beides auf
  einmal wäre ein volles Brett mit zwei Fazits), Endspielfibel aus Turmregel, Opposition und
  Schlüsselfeldern (Wahl je Einsatz, 3 je Seite, zusammen 9; Bild der Turmregel, ein eigenes Bild
  wäre ein Bildwunsch). Läden: Gebäckstand Port Delacroix Bauernkompass; Bergladen Summit City
  Endspielfibel, Elementarmatt, Lange Auszeit. Haraldsen schenkt die Endspielfibel. Alte
  Spielstände werden beim Laden umgeschrieben (speicher/kartenzusammenlegung.ts).

## 7.12.2026 – Kartenbefunde des Autors und PixelLab Mappe 20 (0.3.143)

- Ironwood: Das Gleis läuft durchgehend vom West- zum Ostrand (Entscheidung des Autors, 7.12.2026,
  statt Abstellgleis mit Prellböcken). Über den Kanal führt die Eisenbrücke `wr9EisenbrueckeHoch`,
  der Bahnübergang (62–63) ist der einzige Weg über das Gleis. Die Brücke „J. H. 1879“ bleibt dem
  Canyon vorbehalten (Story-Bibel: Josiah Hales letzte Brücke).
- Crossroads: Vor dem Diner ein Parkstreifen mit Markierung und zwei Autos statt einzelner
  Bordsteinstücke auf der Fahrbahn.
- Fähre „Gulf Star“: Deck nach dem Aufbau echter Fähren (Poller achtern, Ladung, Bar am Salon,
  Rettungsboote längs, Bankreihen zum Bug, Vorschiff mit Pollern und Winden, Bugrampe frei).
- Felsbogen: nur dort, wo die Szene ihn nennt; am Canyonrand stattdessen Felstürme.
- Kahle Bäume: eigene Bilder (`ntKahl*`, `kahl: true`), im milden Winter nur fahl gefärbt.
- Reiher: watend an der Wasserlinie in Zeile 24 von 32 geschnitten (Mitte der Unterschenkel,
  Füße unsichtbar); die geduckte Haltung wird nicht verwendet (zeigte sich an Land, brach
  Kartentests). Ersetzt auch den handgezeichneten Graureiher in Cedar Creek.
- Westen-Kinder: zwei Bilder je Farbe im Wechsel (Statistenregeln lebendschach-weiss/-schwarz).

## 6.12.2026 nachts – Durchsicht aller Spielmenüs (0.3.142)

- Wunsch des Autors: alle Menüs im Spieldesign, nichts abgeschnitten, vor allem in Chessfare.
  Fotografiert hoch 390 × 844, quer 844 × 390, schmal 360 × 740; 13 Befunde behoben: Neues Spiel+
  gestaucht (Spalte rollt jetzt), Lizenztext als Spielfenster statt nackter .txt (nur Fassung
  „spiel“), Abdeckstreifen über „Bedienung“, Goldränder neben „Schließen“ (Erfolge), Hauptmenü
  quer, Fenster quer zu niedrig, Knöpfe in „Daten und Rechtliches“ mittig, Startkarte und
  Wahlknöpfe im Pixelrahmen statt App-Stil, Namen im Abspann umbrechen statt abschneiden,
  Partiebesprechung ohne cremefarbenen Streifen, Erfolgsmeldung über dem Steuerhinweis,
  Dezimalkomma bei der Paketgröße. Dazu: „Spielpaket vom Gerät löschen“ fragt im Knopf nach
  (zweiter Tipp binnen 4 s).
- Offen: Impressum und Datenschutz sind Seiten der Website (Stil der Chessfare-Webseite); „Über
  die App“ zeigt im Spiel Angaben zu den Buchdaten; Erfolge quer eng.

## 6.12.2026 nachts – Wackeln beim Vorauseilen der Kamera (0.3.141)

- Befund des Autors (iPhone 17 Pro, Beta-App und Chessfare, Video): Beim Laufen wackelt das Bild,
  beim Zurückschwenken der Kamera immer weniger; Fahrbahnstreifen reißen in sich um einen Pixel.
- Ursache (gemessen in Chromium mit den Maßen des Geräts): Spielfläche 753 px hoch, Ursprung der
  Kamera 376,5; Phaser rundet bei Zoom 3 nicht, jedes Bild lag auf einem halben Pixel, die
  Abtastung traf die Grenze zweier Texel und kippte bei jeder Kamerabewegung anders.
- Behebung: Folgeversatz auf ganze Bildpixel ab dem Ursprung (kamera.ts versatzImBildraster,
  kamerafuehrung.ts), Dauertests für ungerade Bildgrößen. Regel: Kameraversatz immer so runden,
  dass Zoom · Versatz + Ursprung ganz ist.

## 6.12.2026 spätabends – Ambroses Stimme zurückgebaut (N3003)

- Entscheidung des Autors: Ambrose spricht nicht hörbar, auch nicht abschaltbar mit der Stimme des
  Geräts. Die Kinder sollen sich selbst vorstellen, wie er klingt; eine Handystimme nähme das
  vorweg. Zurückgebaut in 0.3.140: Vorleser, Stimmenwahl, Schalter im Spielmenü, Musikabsenkung,
  Einstellungsfeld `abenteuerstimme` (ein gespeicherter Wert wird beim Lesen übergangen). Nicht
  wieder vorschlagen.

## 6.12.2026 abends – Selbstprüfung der Spiel-Testpunkte

- Wunsch des Autors (über den App-Chat): Testpunkte selbst prüfen (Simulation, Tests, Fotos aus dem
  Spiel), Geschmack selbst beurteilen; beim Autor bleibt nur Gerät und Entscheidung.
- N2642 Erzählungen zur richtigen Zeit: selbst geprüft am 6.12.2026, Ergebnis: Treppe und Mama, Darlenes Raststätte und Wards Hütte erzählen beim Betreten (Lesefassung 0.3.137).
- N2720 Karten und Kiosk: selbst geprüft am 6.12.2026, Ergebnis: Rückfrage beim zweiten Kauf, Sams Abzählen-Karte nach „Todsünden“ in der Kartentasche.
- N2621 Limo für Jo und Steckbriefe: selbst geprüft am 6.12.2026, Ergebnis: „Gegner“ verständlich, „vorbereitet“ stört nicht.
- N2725 Jo spielt nach dem ersten Sieg von vorn: selbst geprüft am 6.12.2026, Ergebnis: Satz und eigener Einstieg passen.
- N2848 Bücherbasar, Angriffsregel, zwei Namen, Mira: selbst geprüft am 6.12.2026, Ergebnis: Stand gut neben der Haltestelle, drei Reaktionen an den richtigen Gegenständen, Gemini-Porträt Mama Bear im Paket.
- N2863 Akt 1 bis Cedar Creek: selbst geprüft am 6.12.2026, Ergebnis: Sätze in der Lesefassung, Wege sichtbar (Dauertests Sichtbarkeit und Gehdauer).
- N2852 Lage im Dialog passt zur Karte: selbst geprüft am 6.12.2026, Ergebnis: Nia, Wanderer und {rivale} stehen wie erzählt (Fotos).
- N2734 Kamera zeigt, was der Text beschreibt: selbst geprüft am 6.12.2026, Ergebnis: Tempo bleibt so.
- N2717 Drechslerei und Waschsalon: selbst geprüft am 6.12.2026, Ergebnis: Dunmore steht an der Drechselbank (Foto).
- N2811 Rückfrage zweites Fenster im neuen Musikhaus: von Claude entschieden am 6.12.2026: bleibt ohne Fenster (Widerspruch genügt).
- Q22-1 Wanderer: Satz je Seite vom Wanderer statt Satz des Autors je Kapitel, umgesetzt am 6.12.2026 (Widerspruch genügt).
- Q27-4 Ambroses Fernpartien: zwölf Jahre Briefe mit mehreren Gegnern (Story-Bibel), Roman angeglichen, umgesetzt am 6.12.2026 (Widerspruch genügt).
- N2742 Archiv in Cedar Creek und Preise: selbst geprüft am 6.12.2026, Ergebnis: Quest wird fertig, Wirtschaftsziele erfüllt (sparsam Akt 4 Ende 135 bis 205 Münzen, alle dauerhaften Karten kaufbar), Preise bleiben.
- N2857 Porträt des Helden im Hauptmenü: selbst geprüft am 6.12.2026, Ergebnis: Porträt passt zur gewählten Figur.
- N2648 Hinweise zur Steuerung beim ersten Gebrauch: selbst geprüft am 6.12.2026, Ergebnis: einzeln je Gelegenheit, Puls endet, Tests grün.
- N2901 Karten als Sammelbilder, Ambroses Gespür: selbst geprüft am 6.12.2026, Ergebnis: im Spiel angesehen, Tests grün.
- N2713 Hauptfiguren sprechen dich an: selbst geprüft am 6.12.2026, Ergebnis: ansprechziel 0 Befunde.
- N2853 Figuren bewegen sich sichtbar: selbst geprüft am 6.12.2026, Ergebnis: rennt-Tags da, gehdauer und auftritt 0, Tests grün.
- N2851 Dialoge passen zum Ort im Tagesablauf: selbst geprüft am 6.12.2026, Ergebnis: ortstreue 0 offen, Stichproben passen.
- N2894 Laufen, Sperren und Verdecken überall: selbst geprüft am 6.12.2026, Ergebnis: Dauerprüfungen 0, Stichproben im Spiel richtig.
- N2887 Natur, Fels und Übergänge in den Karten: selbst geprüft am 6.12.2026, Ergebnis: natur, felsgerade, treppenrand 0, Fotos stimmig.
- N2871 Kartenprüfung aller Orte: selbst geprüft am 6.12.2026, Ergebnis: alle Dauerprüfungen 0, Stichproben gut.
- N2741 Gemini-Bilder im Gespräch und auf den Karten: selbst geprüft am 6.12.2026, Ergebnis: Bilder da, Pforte begehbar.
- N2874 Abendlicht: selbst geprüft am 6.12.2026, Ergebnis: Fotos 19, 20 und 23 Uhr stimmig.
- N2726 Warten und Schlafen mit Zeitraffer: selbst geprüft am 6.12.2026, Ergebnis: Zeitraffer gut, Anzeige jetzt „tagsüber“ statt doppeltem „Tag“.
- N2651 Willkommen zurück nach einer Pause: selbst geprüft am 6.12.2026, Ergebnis: erscheint, Test grün.
- N2856 Tagebuch als Buch mit Lesezeichen: selbst geprüft am 6.12.2026, Ergebnis: Reiter, Bindung, Geschichte je Akt hoch und quer gut.
- N2858 Befunde vom 25. und 29.11. (Bilder): selbst geprüft am 6.12.2026, Ergebnis: alle Stellen behoben.
- N2737 Figuren: Größen, Zustände, Sitzen: selbst geprüft am 6.12.2026, Ergebnis: stationslage und verdeckung 0.
- N2876 Bots der Schach-App in der Welt: selbst geprüft am 6.12.2026, Ergebnis: Porträts und Ansprechen passen.
- N2873 Lektorat des Spieltexts: selbst geprüft am 6.12.2026, Ergebnis: Sprachprüfung 0 Funde, Empfehlung „so lassen“ umgesetzt.
- N2872 Großer Durchgang und kleinere Behebungen: selbst geprüft am 6.12.2026, Ergebnis: Stichproben und Dauerprüfungen ohne Befund.
- N2722 Namensfeld und Eingaben im Dunkelmodus: selbst geprüft am 6.12.2026, Ergebnis: alle Flächen lesbar.
- N2861 Karteneditor 2.0: selbst geprüft am 6.12.2026, Ergebnis: Heldenprobe, Tiefe, Figuren und Markierungen in Chromium, 41 Tests grün.
- N2640 Reaktion nach jeder Partie und jedem Rätsel: selbst geprüft am 6.12.2026, Ergebnis: Simulation 0 Funde.
- N2705 Ambrose als Begleiter: selbst geprüft am 6.12.2026, Ergebnis: blickpunkte 0, Stellen gesehen.
- N2689 Schach am Brett erklärt: selbst geprüft am 6.12.2026, Ergebnis: brettbeispiel 0 Befunde.
- N2696 Möbel verdecken Sitzende und Liegende: selbst geprüft am 6.12.2026, Ergebnis: 315 Stellen, 0 Befunde.
- N2703 Fußmatten hinter den Türen: selbst geprüft am 6.12.2026, Ergebnis: fussmatte 0 Befunde.
- N2849 Wer spricht, ist da und im Bild: selbst geprüft und behoben am 6.12.2026, Ergebnis: Kapuzenspieler sitzt am Tisch der Kreidenacht, sichtbarkeit 0 offen.
- N2859 Szenenbild statt Herumstehen: selbst geprüft und behoben am 6.12.2026, Ergebnis: Tablet-Text passt zum Bild (Tastaturhülle).
- N3000 Neues Spiel+: selbst geprüft am 6.12.2026, Ergebnis: Figurenwahl auf dem Hauptmenü war unlesbar und ohne sichtbare Wahl, behoben (hauptmenue.css: Schrift navy, Wahl golden).
- N2993 Kartenfächer und Kartenlehre: selbst geprüft am 6.12.2026, Ergebnis: gedämpfte Karten waren im Fächer durchsichtig, behoben (kartenhand.css: deckend, blass über Graustufe); Langdruck und Tippen per Oberflächentest.
- N2998 Tagesrätsel: selbst geprüft am 6.12.2026, Ergebnis: im Spiel gelöst, 10 Münzen, Serie 1, danach gesperrt bis morgen; passt.
- N2999 Saisonturniere: selbst geprüft am 6.12.2026, Ergebnis: Schneeturnier in Summit City im Spiel gespielt (3 von 3, Preis), Sommer über Tests; passt.
- N3001 Erfolge: selbst geprüft am 6.12.2026, Ergebnis: Knopf im Hauptmenü, 13 von 39 mit Balken, Sammelzeile; passt.
- N3002 Gegnergalerie mit Revanche: selbst geprüft am 6.12.2026, Ergebnis: zwei Teile, Schattenrisse, Revanche ohne Münzen; passt.
- N2984 Spiel auf Englisch: selbst geprüft am 6.12.2026, Ergebnis: Menü, Tagebuch und Dialoge englisch, Diner, Wohnzimmer und Museum inzwischen übersetzt.
- N2991 Spielmenü und englische Brettbeispiele: selbst geprüft am 6.12.2026, Ergebnis: Knöpfe getauscht, Brettbeispiel und Glossar englisch; passt.
- N2982 Nach dem Abspann, Abenteuer 1 bis 3: selbst geprüft am 6.12.2026, Ergebnis: Simulation ohne Sackgasse, Texte nach Regel 9 abgesegnet.
- N2985 Nach dem Abspann, Abenteuer 4 und 5: selbst geprüft am 6.12.2026, Ergebnis: Simulation ohne Sackgasse, Schachabend nicht zu schwer.
- N2988 Nach dem Abspann, Abenteuer 6 und 7: selbst geprüft am 6.12.2026, Ergebnis: Kellerclub und Wärterhaus rund, Nova nicht zu stark.
- N2992 Deck für 5 Karten und Refresh: selbst geprüft am 6.12.2026, Ergebnis: Deckwahl, Hand und Läden wie beschrieben; passt.
- N2964 Farbwahl und Karten mehrfach: selbst geprüft am 6.12.2026, Ergebnis: abgelöst durch N2992.
- N2986 Neues Spiel+ nach dem Abspann: selbst geprüft am 6.12.2026, Ergebnis: abgelöst durch N3000.
- N2987 Sammlung im Tagebuch: selbst geprüft am 6.12.2026, Ergebnis: neun Lesezeichen passen hochkant; passt.
- N2972 Abenteuer nach dem Abspann: selbst geprüft am 6.12.2026, Ergebnis: alle sieben gebaut und spielbar.
- N2974 Gegner des Tages: selbst geprüft am 6.12.2026, Ergebnis: Brief unaufdringlich, Stärke sinnvoll begrenzt.
- N2846 Sätze im Kopf der Partie: selbst geprüft am 6.12.2026, Ergebnis: ruhiger Kopf, Oberflächentest grün.
- N2844 Juno und Mrs. Calloways Ruf: selbst geprüft am 6.12.2026, Ergebnis: Reihenfolge per Test, Ruf klingt natürlich.
- N2990 Chessfare allein, Menüs im Spielstil: selbst geprüft am 6.12.2026, Ergebnis: Oberflächentests grün; passt.
- N2996 Große Kartendurchsicht: selbst geprüft am 6.12.2026, Ergebnis: umgesetzt, Einzelstellen als eigene Aufgaben.
- N2975 Buchrätsel bei Hector: selbst geprüft am 6.12.2026, Ergebnis: gelöste Aufgabe zählt in der Wiederholung (Test).

## 6.12.2026 abends – Tagesrätsel und Saisonturniere (N2998, N2999)

- **Tagesrätsel:** Mr. Abernathy stellt es, Tagebuch › Aufgaben › „Lösen“, frei nach der ersten
  bestandenen Clubrunde. Wahl fest aus dem Datum (`tagesraetsel#JJJJ-MM-TT`, sieben Themen im
  Wechsel). Gelöst 10 Münzen (wie eine Clubrunde), jeder siebte Serientag 20 dazu; gewertet nur
  ein Tag nach dem zuletzt gewerteten, damit Uhrverstellen nichts bringt. Nur Dialogvariablen
  `tagesraetselAm`, `tagesraetselSerie`, kein neues Feld im Spielstand.
- **Saisonturniere:** Winter (1.12. bis Ende Februar, Saisonjahr = Jahr des Dezembers) an der
  Bergstation Summit City, Sommer (21.6. bis 31.8.) am Strand von Pinewood Camp; die
  Turnierleiterin steht nur in der Saison dort, also nur, wo der Held schon hinkommt. Simultan an
  drei Brettern, zwei Punkte gewinnen. Preis eine Karte (Winter „Kühler Kopf“, Sommer „Auszeit“;
  nicht die Sanduhr, die ein Geschenk Ambroses ist), einmal je Saison und Jahr; danach „für die
  Ehre“ ohne Preis. Offen: Die Gesamtsimulation setzt keine Saison, prüft die Turniere also nicht.

## 6.12.2026 abends – Erfolge, Gegnergalerie (N3001 bis N3003)

- **Ambroses Stimme:** zurückgebaut (Entscheidung des Autors, 6.12.2026 spätabends, siehe dort):
  Ambrose spricht nicht. Die Kinder sollen sich seine Stimme selbst vorstellen.
- **Erfolge:** 39 in fünf Gruppen, alle aus dem Spielstand erkannt (auch nachträglich), in einem
  eigenen Bereich über alle Spielstände (`abenteuererfolge`), damit sie Neues Spiel+ und Löschen
  überstehen; einmal erreicht, nie wieder weg. Meldung nur, wenn die Welt frei ist.
- **Gegnergalerie und Revanche:** eine Karte je Person mit Bilanz; Revanche im eigenen Feld
  `revanchen`, nicht im Protokoll, ohne Münzen, Nadel, Wertung oder Folgen für Dialoge (sonst
  Münzquelle und verwirrte Dialoge). Keine Revanche gegen Ambrose und Hale 1858.

## 6.12.2026 abends – Vertrieb und Erweiterungen

- **Vertrieb (Wunsch des Autors, 6.12.2026):** Kein Apple App Store („das ist mir zu teuer“).
  Veröffentlicht wird auf Google Play (Trusted Web Activity) und über die eigene Website; ein
  weiterer Bezahlweg ist offen. Checkliste 31, A1 und A2, R6 angepasst.
- **Erweiterungen angenommen:** Tagesrätsel mit Serie, Neues Spiel+, Erfolge (im Spiel, ohne
  Konto und Netz; kein Game Center), Gegnergalerie mit Bilanz und Revanche, Saisonturniere nach
  Gerätedatum. Eine Stimme für Ambrose wurde später zurückgenommen (6.12.2026 spätabends).
- **Abgelehnt:** Kapitelbrücke zum Buch (nur sinnvoll mit der Schach-App, die Leser ohnehin
  haben) und zweiter Spieler am selben Gerät („möchte ich gar nicht haben“).

## 6.12.2026 – Neues Spiel+: Wahl beim Start, Kartenregel, Ambrose bemerkt es (N3000)

- **Wahl beim Start (Empfehlung nach Regel 9, umgesetzt, Widerspruch genügt):** Die Rückfrage von
  „Neues Spiel+“ zeigt darunter Held oder Heldin (dieselben Knöpfe wie die Startkarte), Rivale
  Victor oder Rivalin Victoria (`Rivalwahl` in Heldwahl.tsx) und eine Kartenregel. Vorgabe ist der
  alte Stand mit allen Karten. Grund für die Rivalenwahl: Im ersten Spiel wird gelost
  (Überraschung, 28.11.2026); wer die Geschichte kennt, verliert keine Überraschung mehr und darf
  die andere Fassung sehen.
- **Kartenregel (`regeln/kartenregel.ts`, `handlung.kartenregel`):** „Alle Karten mitnehmen“
  (Deck 5, wie 0.3.126), „Karten neu sammeln“ (Kartenbesitz leer, Wirtschaft wie im ersten
  Durchlauf), „Höchstens 3 im Deck“, „Ganz ohne Karten“. Deckwahl, Partiestart ohne Deckwahl und
  der Partiestart selbst (Sicherung, kürzt das Deck) halten sich daran; freie Karten einer
  Begegnung (R29, Mentorzug im Halbfinale) gehören zur Geschichte und kommen immer dazu.
- **Karten bleiben weiter wählbar statt fest weg:** Der Auftrag schlug vor, Karten nicht zu
  übernehmen. Der Autor hatte am 5.12.2026 „Karten bleiben“ freigegeben (N2986, offen zum Test).
  Deshalb bleibt das die Vorgabe; wer den Bogen der Wirtschaft noch einmal will, wählt „neu
  sammeln“. Münzen und Gegenstände beginnen weiter bei null, Fundstücke bleiben.
- **Stärke:** +300 je Durchlauf nach dem ersten (eine Stufe, R10), höchstens +600 ab dem dritten
  (`aufschlagImDurchlauf`). Grund für die Grenze: Ein Clubchef 8 bei E 1100 stünde mit +600 schon
  bei etwa 2340 Elo; mehr wäre für die Zielgruppe nicht zu schlagen. Der Aufschlag gilt über
  `auftragFuer` für Straße, Clubmitglieder, Clubchefs, Story, Turniere, Simultan, Wegsperren und
  Lektionen (Überheblichkeit und Ablenkung wirken wie bisher obendrauf), Aufgabenrunden rechnen
  mit A + Aufschlag. Weiter ohne Aufschlag: die Herausforderer (Bots der App, N2986).
- **Markierung:** Fortsetzen und Ladeliste zeigen „+ Durchlauf 2 · Akt 1 · …“, mit Kartenregel
  „+ Durchlauf 2, ohne Karten · …“.
- **Ambrose bemerkt es einmal:** In `maple-falls-dachboden.ink` (ambrose_erwacht, de und en) sagt
  er ab dem zweiten Durchlauf „Seltsam. Mir ist, als hätten wir dieses Gespräch schon einmal
  geführt, du und ich.“ Die Dialogvariable `durchlauf` setzt `naechsterDurchlauf`; Ink hat die
  Vorgabe 1, die Gesamtsimulation (erster Durchlauf) bleibt unverändert.
- **Testabkürzung:** Auf dem Gerät des Autors zeigt eine Testfassung „Neues Spiel+ (Testabkürzung)“
  auch vor dem Abspann (`testknoepfeAn`), damit er ohne Durchspielen prüfen kann; Leser sehen den
  Knopf weiter erst nach dem Abschied.

## 6.12.2026 – Große Kartendurchsicht, Empfehlungen umgesetzt (N2996)

- **Alle Empfehlungen angenommen (Wunsch des Autors, 6.12.2026):** „Ich folge hier all deinen
  Empfehlungen. Bitte einfach direkt umsetzen.“ Umgesetzt in 0.3.134.
- **Tote Zeder:** laut Geschichte ein gewöhnlicher abgestorbener Stamm mit Specht und
  Kreidepfeil 1, kein Monster; neues Bild (Autor: „ich denke nicht“, dass sie wie ein Monster
  aussehen soll).
- **Canyonfluss:** Was die Beschreibung sagt (Schleifen, Sandbänke), zeigt auch die Karte
  (Autor, 6.12.2026).
- **Porträts:** Gedreht (Dreiviertelansicht) nur in der App; im Spiel bleiben sie frontal
  (Autor, 6.12.2026).
- **Bleiben wie sie sind:** Hausboot, Rentner, Flohmarktplakat, Diplom-Plakat, Schulhecke,
  Wohnmobil.
- **Gemini:** wieder am Monatslimit (429); alle elf Bilder von Hand gezeichnet, Aufträge für
  eine spätere Neufassung in werkzeuge/bilder_durchsicht_0612.py (privat).
- **Zusammenführen:** Drei Tiefenbefunde zwischen den Paketen (Turnhalle Hochebene, Plakat
  Silicon Bay, Nische am Eckgeländer der Glasbrücke) und ein Tierweg (Geysirbecken) im
  Hauptchat behoben.

## 28.11.2026 – Bücherbasar, Angriffsregel in Ironwood, Namen, Mira in der Garage (N2848)

- **Q27-3 (Empfehlung nach Regel 9, umgesetzt, Widerspruch genügt):** Der Lokführer, mit dem
  Marian Shaw seit 23 Jahren spielt, heißt Clyde statt Earl (nicht Walt wie empfohlen, weil Walt
  Miller am Kürbishof steht); er ist ein anderer Mann als der Fernfahrer Earl Dubois (15, 2.2 und
  Abschnitt 5 angepasst). Ruth Keene heißt in Anzeige und Text nur noch „Mama Bear“
  (`figur.ruthKeene.name`); die Kennung `ruthKeene` bleibt, damit Karten, Tagesablauf und
  Spielstände nicht brechen. Oma Ruth bleibt Ruth. Offen im privaten Paket: Das Porträtblatt liegt
  nur als `mama-bear.png`, der Sprecher `ruthKeene` zeigt daher das kleine Porträt.
- **Q27-5 (Empfehlung nach Regel 9, umgesetzt, Widerspruch genügt):** Bücherbasar der Bibliothek
  in Cedar Creek (Laden `cedarCreek.basar`, Auslöser `basar` vor dem Tisch auf der Wiese neben der
  Haltestelle, Ink `cedar-creek-aussen.basar`, Vertrauenskasse ohne Verkäufer) mit drei
  Gegenständen: `gluecksbringer` 15, `schachbuch` 30, `schachuhr` 45. Jeder Gegenstand bekommt
  später eine Reaktion (Dunmore, Okafor, Harlan); die Schachuhr bringt über Harlan die Karte
  „Auszeit“ zurück. Dazu die dauerhafte mittlere Karte „Goldene Angriffsregel“ für 150 in Ednas
  Eisenwaren (Ironwood, Akt 2). Messung mit drei Startwerten: sparsamer Spieler Ende Akt 2 150 bis
  275 (vorher 300 bis 425), normaler 0 bis 40 (vorher 75 bis 180), alle Wirtschaftsziele erfüllt
  (docs/spiel/11, Abschnitt 12).
- **Fehler (Befund des Autors):** In der Garage von Desert Springs sagte Tomás „Mira ist im
  Canyon“, während Mira neben ihm stand. Mira steht dort jetzt erst nach der Versöhnung
  (orte.json, `wenn: versoehnungGesehen`; die Uhr stellt sie vorher auch nicht in Desert Springs
  auf, tagesablauf.ts `fortgeschickte`). Tomás' erster Satz nach der Versöhnung ist
  lageunabhängig: „Mira redet erst, wenn es dunkel wird. Vorher nur mit dem Brett.“

## 28.11.2026 – Welt erst nach dem Ergebnis, stehende Aufstellung, Sichtsperre (N2845)

- **Fehler (Bericht des Autors, Foto):** Nach dem Clubkampf sprach Graham Hale, aber Hale,
  {rivale} und Pratt waren im Clubraum nicht zu sehen. Ursache: Der Rückweg einer Partie las das
  Ergebnis asynchron (usePartiestart.ts), die Welt lud schon vorher mit dem Stand von vor der
  Partie (ohne Nadel: Grundfassung der Karte ohne ihre Objekte, Bedingungen falsch), und das
  `#gehe:haleClub>…;victorClub>…` fand keine Figur. Jetzt lädt die Welt erst, wenn der Rückweg
  einer Partie oder Runde ausgewertet ist (useWeltladen.ts `bereit`, Tests rueckweg.test.ts,
  auftrittswarten.test.ts). Geprüft: alle Figuren mit `auftritt.wartet` (haleClub, victorClub,
  junoClub, ironwood.mama) haben ein `#gehe` und ein Objekt auf einer Fassung ihrer Karte.
- **Coach nach der Partie gegen {rivale} fort (Zusatzbefund):** Pratts Heimweg setzt mitten in der
  Szene `#uhr:abend`; der Neuaufbau nach der Partie stellte den Coach nach ihrem Tagesablauf (18 bis
  21 Uhr Park) weg. Die Spieluhr steht während Partien, Runden und Brettansichten schon still
  (useSpieluhr.ts läuft nur in freier Welt; Wunsch des Autors „Zeit während Partien nicht
  weiterlaufen lassen“ ist damit erfüllt; die Spielzeit des Spielstands zählt getrennt, nur in
  der Welt). Neu: Auf derselben Karte stellt ein Neuaufbau nach der Stunde des letzten Aufbaus
  auf (regeln/auftritt.ts `aufstellungsstunde`), Licht und Tönung folgen der Uhr; nach einem
  Kartenwechsel, dem Neuladen oder dem Warten gilt die Uhr.
- **Sichtsperre (Wunsch des Autors):** Eine Figur im Bildausschnitt (Kamera plus ein Feld Rand)
  wird durch Tagesablauf, Ende einer Festhaltung, Bedingung oder Neuaufbau nie versetzt oder
  entfernt: Fehlt sie in der neuen Aufstellung, steht sie wieder auf ihrem Feld und geht durch die
  nächste Tür hinaus (Auftrittsschicht); wäre sie versetzt worden, bleibt sie, bis sie außer Sicht
  ist. Außerhalb des Bildes darf sie springen (regeln/sichtsperre.ts, Test sichtsperre.test.ts).

## 28.11.2026 – Kein Versetzen durch Gespräche; Mrs. Calloway ruft vor der Haustür (N2844)

- **Fehler (Bericht des Autors):** Nach dem ersten Gespräch mit Juno stand der Held wieder vor
  der Haustür. Ursache: Schlägt nach einem Gespräch die Bedingung einer Figur des Orts um (hier
  `junoGetroffen` für Juno im Clubraum), baut die Oberwelt die Karte neu auf
  (useDialogende.ts → kern.stelleNeuAuf), und der Aufbau nahm die Position aus dem Spielstand. Die
  stand noch auf dem Feld, auf dem der Held die Karte betreten hatte (die Szene führt sie beim
  Laufen selbst). Jetzt schreibt jeder Neuaufbau zuerst das Feld aus der Szene in den Stand
  (oberwelt/neuaufbau.ts, Test neuaufbau.test.ts); das gilt für alle Gespräche und das Warten.
- **Reihenfolge (Empfehlung nach Regel 9, umgesetzt):** Stufe A von Mrs. Calloway bleibt Pflicht
  vor Juno, läuft aber nicht mehr in Junos Gespräch hinein (Wer Juno anspricht, redet mit Juno).
  Sie ruft über den Eingang der Karte mapleFalls.aussen (Knoten `eingang`, Bedingung
  `ersteNachtGesehen und nicht callowayGetroffen und nicht junoGetroffen und nicht
clubBeigetreten`), sobald der Held am ersten Morgen aus der Haustür tritt; erste Zeilen mit
  `{angesprochen: …|…}`, Kamera zu ihr und zur Bushaltestelle. Junos Knoten geht direkt zu
  `juno_trifft`; `calloway_auf_dem_weg` entfällt. Warum der Eingang statt „Hauptfiguren sprechen
  an“: Sie sitzt zehn Felder entfernt auf der Veranda und steht nicht in einem Questschritt;
  der Kegel des Ansprechens (3 Felder) erreicht den Helden an der Tür nicht. Wer sie trotzdem
  verpasst (alte Stände, Juno an der Schultür), bekommt Stufe A später über ihren eigenen
  Einstieg; keine Quest und kein Tagebuch hängen an `callowayGetroffen`, also geht nichts verloren
  und nichts läuft doppelt.

## 26.11.2026 – Wirtschaft und Archivquest: Langläufe der Gesamtsimulation wieder grün

- **Archiv 1858 hing (Spielfehler):** Seit Mrs. Okafor im Archiv steht (25.11., Anwesenheit),
  spielt ihr Gespräch denselben Kartondialog wie der Karton. Wer sie zuerst ansprach, hörte die
  Erzählung von 1858, ohne dass der Schritt „Karton öffnen“ (Auslöser `karton1858`) eintrat;
  danach wartete die Hauptquest auf eine Erzählung, die nie wieder kommt, und die Erinnerung New
  York (setzt die Quest voraus) begann nie. Gefunden vom eiligen Prüfspieler (ambrose-danach,
  Startwert 1), der in Orten mit Hauptquest nur Figuren anspricht. Jetzt ist der Schritt der
  Knoten `cedar-creek-archiv.karton_1858` (beide Wege führen hinein), mit Zielpfeil auf den Karton.
  Ink und Texte unverändert. Spielstände, die schon hängen, bleiben hängen (Beta).
- **Wirtschaft (Empfehlung nach Regel 9, schon umgesetzt, Widerspruch genügt):** Elf späte
  dauerhafte Karten kosten je 20 Münzen mehr (Dokument 11, Abschnitt 11); der sparsame Spieler
  endet mit 310 bis 360 statt 530 bis 580 Münzen. Ursache waren neue Belohnungen seit dem 15.11.
- **Auswertung ehrlicher und wiederholbar:** Ink-Zufall aus dem Startwert statt der Uhrzeit;
  der abgelehnte Lastkahn kostet nichts; nach Abspann und Epilog höchstens 3000 Schritte Erkundung;
  der sparsame Spieler zahlt Laterne und Monatskarte, mit denen die Simulation verdient, und holt
  mit der Monatskarte Karten aus früheren Läden nach; Zeitbudget der Tests nur noch Sicherheitsnetz
  (900 s), die Wirtschaft meldet „Zeitbudget erreicht“. Die Grenze „höchstens 400“ bleibt.

## 26.11.2026 – Kameraschwenk zu dem, was der Text beschreibt; Ankunft zu Fuß auf der Zielkarte

- **Wunsch des Autors:** Beschreibt ein Erzähltext beim Betreten eines Orts, was dort zu sehen ist,
  fährt die Kamera dorthin; der Held bleibt stehen; am Ende kommt sie zu ihm zurück.
- **Ink-Tag `#schwenk:ZIEL`:** Figur, Auslöser, Kartenobjekt (Möbel, Gebäude; Ziel ist die
  Vorderseite bei drei Vierteln der Höhe) oder `x,y` in Kacheln; `#schwenk:held`, `#gehe`, `#stelle`
  und das Dialogende holen die Kamera zurück. Ablauf: hinschwenken, am Ziel erscheint die Zeile,
  die Kamera verweilt bis zum Weitertippen; Tippen während der Fahrt springt ans Ziel; bei
  reduzierter Bewegung springt die Kamera; immer innerhalb der Kartengrenzen. Tempo (Autor):
  `SCHWENK_KACHELN_JE_S = SCHWENK_FAKTOR (3) × VORAUS_KACHELN / RUECK_MS` (das Zurückgleiten der
  vorausschauenden Kamera, rund 6,7 Kacheln/s), Anfahren und Abbremsen je ein Drittel der Strecke
  als Kosinusrampe; ab `SCHWENK_SCHWELLE_KACHELN` (12) wächst die Spitze mit der Strecke bis
  `SCHWENK_SPITZENFAKTOR` (3) × Grundtempo; mindestens 0,8 s. Folge: 100 Kacheln dauern gut 8 s;
  die gewünschten 5 bis 6 s gingen nur mit einer Spitze von etwa dem Viereinhalbfachen. Das Ziel liegt in der freien Fläche über dem Textfenster
  (quer links neben der Textspalte). Technik: `oberwelt/schwenk.ts` (Rechnung),
  `kamerafuehrung.ts` (Fahrt als Folgeversatz), `schwenkschicht.ts`, `useBuehne.ts`.
- **Ankunft zu Fuß nach dem Wechsel:** Die Übergänge mit `…ankunft_zu_fuss` liefen vor dem
  Kartenwechsel; ihr Text beschreibt aber die Zielkarte (Cedar Creek spielt die Ankunft seit
  mittel-4 als Eingang der Karte; die übrigen zehn bekommen `nachher`). Neues Feld `nachher` in orte.json: erst
  wechseln, dann läuft der Dialog auf der Zielkarte (`oberwelt/eingang.ts`). Gilt `wenn` nicht
  (Capital: erst Abe treffen), läuft er wie bisher vorher, und der Held bleibt. Ink unverändert.
- **Tags:** alle Ankunfts- und Eingangstexte von Akt 1 bis 4 (65 Schwenks), sechs Stellen mit
  Grund ohne Schwenk (Hotel nicht auf der Karte, Uhr nur zu hören …). Weitere Erzählzeilen mit
  Sichtbarem außerhalb der Ankünfte schlägt `python -m pipeline.abenteuer.schwenkstellen --alle`
  vor (335, Obergrenze sinkt nur).
- **Prüfung:** Dauertest `pipeline/tests/test_abenteuer_schwenkstellen.py` (jedes Ziel auf seiner
  Karte, Ankünfte vollständig, `nachher` an jeder Ankunft zu Fuß), Komponententests,
  `tests/e2e/abenteuer-schwenk.spec.ts` (Ankunft in Cedar Creek hoch und quer).

## 25.11.2026 – Befunde des Autors am Abend: Radar, Kiosk, Tagebuch, Farben, Knöpfe, Jo, Zeitraffer

- **Gefahrenradar:** zeigt nur, was der Gegner sofort mit Gewinn schlagen kann (Kapitel 1,
  Zählen von Angreifern und Verteidigern, `schach/drohungen.ts`), dazu drohendes Matt; keine
  Kennung „W1“ mehr im Feld (`anbindung/gefahrenradar.ts`).
- **Kiosk:** Anzahl im Rucksack je Ware, sichtbare Kaufbestätigung, Münzen blinken. Dauerhafte
  Karten und Gegenstände nur einmal; eine Verbrauchskarte, die man schon hat, erst nach einem
  zweiten Tippen (`regeln/muenzen.ts`, `brauchtRueckfrage`). Grund: Verbrauchskarten mehrfach zu
  besitzen ist sinnvoll, ein versehentlicher Doppelkauf nicht.
- **Meine Partien:** nur Partien ab `Abenteuerstand.begonnen` (dieser Durchlauf, ohne neues
  Speicherformat); „Ansehen“ nur für Partien mit Zügen („0 Züge“ kam von der Testhilfe
  „Gewinnen“); Varianten in eigener Komponente zählen ihre Züge aus dem Ende.
- **Dunkelmodus:** Eingaben und Auswahlknöpfe im Spiel mit festen Farben (`color-scheme: light`).
- **Knöpfe 📖 und ☰:** ein Raster weiter vom Rand und Steuerkreuz, tiefer, aus der iPhone-Ecke. Im
  Dialog oben auf einer Höhe: Alles in der Welt (Münzen, Tagebuchreihe, Meldungen, Ortsschild)
  rechnet oben ohne den sicheren Rand, weil die Welt schon darunter beginnt; vorher zählte er
  doppelt. Prüfung: `tests/e2e/abenteuer-leistenknoepfe.spec.ts` (gleiche Höhe, Fuge, hoch und
  quer, Welt und Dialog).
- **Runde ◀ ▶:** creme mit Goldrand und Navy-Schrift.
- **Freie Revanche:** Straßengegner mit fester Stellung (Abbildung oder FEN, auch Endspiele)
  spielen nach dem ersten Sieg eine ganze Partie aus der Grundstellung (`regeln/freiestart.ts`).
  Bleiben: Story-, Club- und Clubchef-Gegner (die Stellung ist Teil der Geschichte), der Stream
  (Zuschauer wählen den Zug) und das Simultanbrett 5 (einmalige Vorstellung), dazu „vorrat“ und
  „eroeffnung“, die ohnehin jedes Mal wechseln. Jo sagt es im Dialog.
- **Brett steht still:** Die Partiehülle ist so hoch wie der Bildschirm und rollt nie als Ganzes
  (`overflow: clip`). Hoch: Kopf, dann ein Block aus Uhr des Gegners und Brett an fester Stelle,
  darunter die Spalte, die für sich rollt. Quer: Brett links, Uhr des Gegners rechts oben. Ursache
  war hoch das Rollen der ganzen Seite (verschwand Inhalt unter dem Brett, sprang es um bis zu
  800 px), quer ein Rollen der Hülle durch Fokus (18 px); dazu hoch der Kopf, der beim Wechsel
  der Stimmung kurz ohne Porträt 52 px niedriger war (jetzt feste Mindesthöhe), und quer die
  Zeile „Dein König steht im Schach …“ unter dem mittig stehenden Brett, die es um ihre halbe
  Höhe anhob (jetzt rechts über der Spalte). Prüfung:
  `tests/e2e/abenteuer-brettruhe.spec.ts` misst die Lage in jedem Bild, Toleranz 1 px.
- **Fenster mit Pflichtknopf:** Fund mit Bild ohne Dialog fast bildschirmfüllend (Bild
  `contain`, „Weiter“ als goldener Knopf darunter, endet über Tagebuch und Menü); alle
  `.abenteuer-ergebnis` enden über dieser Reihe, ihr letzter Knopf klebt unten (sticky), nur der
  Text rollt; Steuerkreuz und Aktionsknopf ruhen hinter solchen Fenstern und dem Laden. Prüfung:
  `tests/e2e/abenteuer-knopffenster.spec.ts` (390 × 844, iPhone 15 und Pixel 7 quer).
- **Zeitraffer:** Warten und Schlafen zeigen 2,6 Sekunden Sonne oder Mond auf dem Horizontbogen,
  Himmelsfarben aus dem Farbsystem (Dokument 30), Sterne, Uhrzeiger zur Zielzeit; Tippen
  überspringt, reduzierte Bewegung zeigt gleich die Zielzeit (`oberwelt/Zeitraffer.tsx`,
  `regeln/zeitraffer.ts`).

## 24.11.2026 – Bodenvariation für alle Böden an: Kein Boden zeigt mehr das Kachelraster

- **Anlass:** Kartenblick (alle 128 Karten aus menschlicher Sicht, Muster M01, Rang 1): Dielen als
  Kästchen, Grasbüschel und Steinchen in Reih und Glied, Erde und Sand als glatte Farbflächen. Der
  Autor bat ausdrücklich, das Raster loszuwerden. Bisher war `bodenvariation_standard` aus
  („vorerst, bis der Autor die Probe abnimmt“).
- **Entscheidung:** `bodenvariation_standard` in `inhalte/abenteuer/materialien.json` ist an; jeder
  Boden außer Wasser hat eine `variation`. Eine Szene kann sie mit `"bodenvariation": false`
  abschalten. Widerspruch genügt, dann wird der Schalter zurückgestellt.
- **Was gezeichnet wird:** Holz (Dielen, helles und dunkles Holz) als Bretterverband über die ganze
  Karte: Fugen der Kachel entfernt, Bretter verschiedener Länge, Stöße versetzt, jedes Brett mit
  leicht eigenem Ton (`bretterverband.py`). Gras, Hecke, Schotter, Fels und roter Sand: Büschel,
  Blümchen und Steinchen der Kacheln von LimeZu werden herausgelesen und frei gestreut. Erde und
  Sand: Krume, kleine Steinchen, große Tonflecken (`bodenstreuung.py`). Fliesen, Stein, Teppich,
  Asphalt, Pflaster: feine Gebrauchsspuren; die Tönung ganzer Kacheln auf Asphalt und Pflaster
  entfällt, weil sie das Raster als Quadrate zeigte.
- **Prüfung:** `python -m pipeline.abenteuer.bodenflaeche` misst am gezeichneten Hintergrund: keine
  Fläche von mehr als 24 pixelgleichen Feldern, keine Stoßfugen in drei Brettreihen übereinander.
  Dauertest „0 Befunde“ (braucht das private Paket, `SVGA_PRIVAT`).
- **Folge:** Die Hintergrundbilder aller Karten werden neu gebaut.

## 20.11.2026 – Finale mit E+700 (Bronze), Schwierigkeitskurve ab Akt 3 strenger

- **Befund (mittel-4, Messung 15 Begegnungen × E800/1200/1600):** Ab Akt 3 war die Kurve flach,
  weil Odile, Mira (Endspiel −1), Ward (Eröffnung) und Kade Phasenversätze trugen, die die
  Steckbriefe nicht stützen. Korrigiert nur in `inhalte/abenteuer/gegner.json`; danach Odile 8 %,
  Mira 10 %, Ward 2 %, Halbfinale 5 %, Finale 3 % für einen 1200er ohne Karten.
- **Finale:** In der Architektur stand E+800 (Silber, R22), im Spiel E+700. Die Liga kommt erst
  mit Staffel 2; es gilt Bronze (Halbfinale +650, Finale +700). Empfehlung umgesetzt: +700 bleibt,
  Architektur angeglichen. Widerspruch des Autors genügt.
- **Schwache Leser (800):** mit den Hilfen des Spiels gemessen 35 % bei Ward, 22,5 % im Finale je
  Versuch; mit „überheblich“ wachsend kein Feststecken. Keine Stellschraube geändert.

## 10.11.2026 – Spielhülle: Funktionen der App nur aufs Nötigste gespiegelt

- **Wunsch des Autors** (Chat 10.11.2026, nach dem ersten Spielen): Partie, Aufgaben und Trainer
  öffnen bisher die Ansichten der App mit ihrem ganzen Layout. Das reißt aus der Geschichte.
  Im Spiel soll je Aufgabe nur das gezeigt werden, was sie braucht, im Layout des Spiels
  (Pixelrahmen, Navy und Gold); die App rechnet im Hintergrund weiter. Beispiele des Autors:
  - Partie: Brett, Uhr, ziehen. Kein Knopf „Spielen“, der auf die Spielen-Seite der App führt;
    nach der Partie zurück ins Spiel.
  - Auswertung nach der Partie: fraglich, ob sie am Anfang überhaupt erscheint; höchstens knapp.
  - Werkzeugtrainer: kein Knopf „Variante“ und nichts, was mit der Aufgabe im Spiel nichts zu
    tun hat.
  - Wer mehr will, nutzt später die App; die Partien des Spiels stehen dort.
- **Umsetzung:** Konzept und Bau durch mittel-1 (`docs/spiel/18_Spielhuelle.md`).

## 10.11.2026 – Keine Lernübersicht für Eltern

- **Gestrichen** (Autor, Chat 10.11.2026): Die im Projektplan (Schritt 8) vorgesehene
  „Lernübersicht für Eltern“ entfällt ganz. Begründung des Autors: Das Spiel ist für die Kinder,
  sie sollen spielen, wie sie wollen, ohne Kontrolle durch die Eltern.

## 07.11.2026 – Teil A abgeschlossen

- **Stellungnahme** `03_Technische_Stellungnahme.md` geschrieben: Abgleich Konzept gegen Code,
  fehlende Bausteine F1–F12 mit Aufwand, Zuordnung der acht Clubs zu den Buchkapiteln,
  Technik-Bewertung, gemessene Größen, Risiken.
- **Spielstand im Speicherformat der App** (Autor, Chat 07.11.2026): Das Speicherformat darf bis
  zum Erscheinen des Buches jederzeit geändert werden; der Spielstand kommt als Feld `abenteuer`
  in die Nutzerdaten (Format 11). Begründung: Sicherung, Import, Löschen und dauerhafter Speicher
  kommen mit; der optionale Download ist nur Programm und Grafik (Cache), nicht Daten des Lesers.
- **Phaser 4.x** (aktuell 4.2.1, MIT) statt Phaser 3, weil Phaser 3 nicht weiterentwickelt wird.
- **Ink (inkjs)** für Dialoge, Compiler beim Build in JavaScript; **Tiled-JSON** für Karten.
- **Kein eigener Einstiegspunkt `/spiel/`**: Das Spiel ist eine Zusatzansicht innerhalb von
  `/app/` (`app/zusatzansichten.ts`), damit Offline-Betrieb, Zurück-Taste und Speicher mitkommen.
- **Zusatzpaket mit Version**: wie das Maia-Paket (`app/maiapaket.ts`), aber mit Verzeichnisdatei
  (Version, Dateiliste, Bytes, SHA-256) und Cache `abenteuer-<version>`.
- **Idee des Autors (Chat 07.11.2026): Wiedereinstieg nach einer Niederlage** ab Ende der
  Eröffnung, ab Ende des Mittelspiels oder ab der letzten noch nicht gekippten Stellung, statt die
  ganze Partie zu wiederholen. Technisch vorhanden: Phase je Stellung (`spiel/phasen.ts`),
  Bewertung je Zug aus der Auswertung, Partie aus jeder Stellung startbar. Empfehlung: Wiedereinstieg
  am Kipppunkt (letzte Stellung vor dem entscheidenden Fehler), einmal je Partie; gegen Clubchefs
  dann höchstens Silber. Entscheidung offen (B1, B2).

## 07.11.2026 – Antworten des Autors (Entscheidungsseite) und Schritt 3

**Angenommen wie empfohlen:** A1 Ordner `app/src/abenteuer/`, Arbeitsname „Schach-Abenteuer“ ·
A2 Story-Partien zählen für Partienliste, Tagesprotokoll, Erfahrung, Rekorde, nicht für Elo,
Rivalen, Duelle · A3 Spielstand als Feld `abenteuer` der Nutzerdaten, Format 11 · A4 Kartenleiste
als Erweiterungspunkt in `Partie.tsx` · A5 keine eigene Einstufung · A8 Aufgaben zählen für
Wiederholung und Tagesprotokoll · A9 Maia auf dem iPhone geladen und offline benutzt (Cache-Weg
bewiesen) · A10 privates Repository für Grafik, Porträts, Musik · A11 Ink je Sprache, Deutsch
zuerst · A12 Phaser 4 · B1 Wiedereinstieg am Kipppunkt · B2 Wiedereinstieg kostenlos, Clubnadel
dann höchstens Silber · C2 Schummeln mit der Partieauswertung aufdecken · C3 Ambroses
Erinnerungen als Zugerraten · C4 Phaser nur für die Oberwelt · C6 „Clubnadel“ · C7 wachsender
Steckbrief.

**Anders entschieden oder ergänzt:**

- **A6 Gegnerstärke (Autor: „Später, erläutern“):** Nicht alle Clubs 150 über der eigenen Wertung;
  der Leser soll sich anstrengen, lernen und am Ende besser sein; Karten und Vorgaben sind dafür
  da, stärkere Gegner schlagbar zu machen, und erhöhen den Wiederspielwert. Umsetzung: zwei
  Bezugspunkte (Eingangswertung E beim Start, aktuelle Wertung A); Clubchef n = E + 160 + 60·n,
  Straße A − 100 bis A, Landesmeisterschaft E + 650 bis 800, Post-Game + 300. Tabelle und
  Begründung in `04_Architektur.md`, Abschnitt 4; Zahlen in einer Datei, Anpassung nach den
  Testpartien des Autors.
- **A7 Aufgabenreihen (Autor: Nein):** Nicht sechs Aufgaben fest, sondern Umfang aus einem
  Zeitbudget je Club. Richtwerte: Clubbesuch 60 bis 90 Minuten, Aufgabenreihe 10 bis 15 Minuten,
  daraus 12 bis 15 Aufgaben auf zwei bis drei Clubmitglieder verteilt, Schwierigkeit aus der
  Wertung, bestanden ab 70 Prozent (`04_Architektur.md`, Abschnitt 5). Die Spielzeit wird im
  Spielstand gezählt, um die Richtwerte nachzumessen.
- **A10 Ergänzung des Autors:** Der ganze Spielcode darf später in ein privates Repository ziehen,
  um das Spiel notfalls kostenpflichtig anbieten zu können. Folge: Modulgrenze so streng, dass das
  Spiel als Ganzes umziehen kann (`04_Architektur.md`, Abschnitt 1). Hinweis dort: Die
  GPL-Abhängigkeiten der App (chessops, Stockfish, Lichess-Bretter) bleiben; Verkauf ist unter der
  GPL erlaubt, Käufer haben Anspruch auf den Quelltext. Keine Rechtsberatung.
- **A13 Zweigname:** offen gelassen; Arbeit bleibt auf `claude/friendly-shannon-y8bf90`.
- **C1 Stellungsduelle (Autor: Später, mit Ergänzung):** Ausgangsstellungen nicht nur aus dem
  Buch, sondern auch aus Lichess-Eröffnungen, aus den Meisterpartien des Trainers „Zug erraten“
  oder aus Bot-gegen-Bot-Partien im Hintergrund, die eine zufällige Stellung passend zur
  Spielstärke erzeugen. Aufgenommen als `Startstellung` (grundstellung, fen, abbildung,
  meisterpartie) in `schnittstelle/partie.ts`; Bot-gegen-Bot als spätere Quelle vorgemerkt.
- **C3 Ergänzung des Autors:** Der Fundus an Meisterpartien im Trainer darf dafür erweitert
  werden (später, mit Lizenzprüfung der Quellen: Partien sind frei, Kommentare nicht).
- **C5 Testbericht (Autor: Nein):** Kein Kindertest, der Autor testet selbst. Kein Testbericht;
  stattdessen zählt der Spielstand die Spielzeit, damit die Richtwerte geprüft werden können.
- **Grafik (Frage des Autors):** Orientierung an den späten DS-Spielen statt am Game Boy ist
  möglich und ändert nichts an Phaser, Tiled oder Plan: 16-Pixel-Kacheln dreifach gezeichnet,
  animierte Kacheln, hochauflösende Oberfläche und Porträts in App-Optik, Tag-Nacht-Tönung.
  Gekippte 3D-Perspektive der DS-Spiele nicht, weil Kosten und Grafikpaket dagegensprechen
  (`04_Architektur.md`, Abschnitt 10).

**Schritt 3 erledigt:** `04_Architektur.md`, Verträge in `app/src/abenteuer/schnittstelle/`
(`modul.ts`, `gegnerprofil.ts`, `partie.ts`, `karten.ts`, `spielstand.ts`, `paket.ts`,
`tausch.ts`), `LIZENZEN.md` angelegt. Noch offen aus `tausch.ts`: Die App verbietet heute die
Kamera (`public/_headers`, Permissions-Policy `camera=()`); QR-Lesen braucht sie. Frage an den
Autor vor der Umsetzung des Tauschs (frühestens Schritt 8).

- **A6 Ergänzung des Autors (07.11.2026, nach Schritt 4):** Die Eingangswertung E wird über die
  ersten 5 bis 10 Partien festgelegt, wenn die App nicht genug gewertete Partien hat. Umsetzung:
  E läuft mit der aktuellen Wertung mit, bis 10 gewertete Partien (App plus Story aus der
  Grundstellung) vorliegen, dann eingefroren; Feld `eingangPartien` im Spielstand.
- **Quelltext bei Verkauf unter der GPL (Frage des Autors):** nicht jedem Käufer schicken; es
  genügt, den Quelltext am selben Ort wie das Programm anzubieten (GPLv3, Abschnitt 6d: Download
  von derselben Stelle, ohne Aufpreis), etwa ein Link in den Einstellungen und auf der Website.
  Keine Rechtsberatung.

**Schritt 4 erledigt (Datenformate):** Schemas `schemas/abenteuer-{gegner,karten,quests,orte,texte}.schema.json`
(die App erzeugt daraus Typen in `app/src/daten/generiert/abenteuer-*.ts`, wie bei den Buchdaten),
Beispiele in `inhalte/abenteuer/` (Maple Falls: vier Gegner, neun Karten, drei Quests, ein Ort mit
Club und Aufgabenreihe, Spieltexte, Ink-Szene „Fund des Bretts“, Tiled-Karte „Dachboden“),
Formatregeln in `inhalte/abenteuer/README.md`, Prüfung in `pipeline/tests/test_abenteuer.py`
(Schemas und Querverweise). Entscheidungen dabei: Dialogformat Ink mit Tags `#sprecher`,
`#stimmung`, `#klang`, `#pause` und sechs festen externen Funktionen; Tiled-Karten mit Ebenen
`boden`, `waende`, `objekte`, `ausloeser`, Kollision am Kachelsatz, Auslöser-Bedeutung in
`orte.json`; Spieltexte als eigene Datei mit Schlüsselmuster `bereich.name.feld`.

**Schritt 5 erledigt (technischer Prototyp, Version 0.3.55):** Startkarte → Zusatzpaket laden →
Oberwelt (Phaser, Dachboden in Platzhaltergrafik, Steuerkreuz) → Brett ansehen → Ink-Dialog mit
Ambrose → Partie der App gegen das Gegnerprofil → „Zurück zur Stadt“ mit Ergebnis; Oberflächentest
`tests/e2e/abenteuer.spec.ts`, Testpunkte N2605–N2611. Entscheidungen dabei:

- **Code-Baustein als Paket des Service Workers:** `assets/abenteuer-*.js` (Phaser, inkjs, Spiel,
  1,5 MB) läuft über denselben Weg wie die Sprachpakete (`sw/dateiliste.ts`, Cache
  `sprachpaket-abenteuer`): erst beim ersten Abruf, dann offline, Aufräumen bei neuer Fassung. Kein
  neuer Service-Worker-Code nötig. Die Daten des Spiels (`public/abenteuer/`) lädt
  `paket/paketlader.ts` in den Cache `abenteuer-<version>` mit Prüfsummen; `paket.json` zuletzt.
- **Einstieg nur über „#abenteuer“** (`app/spruenge.ts`), bis das Spiel etwas zu zeigen hat; eine
  Karte auf „Spielen“ kommt mit Schritt 9.
- **Auslöser zählen auch vor dem Helden** (Kachel in Blickrichtung), weil Gegenstände Kollision
  haben; man steht davor und sieht sie an, wie in Rollenspielen in Draufsicht.
- **Story-Gegner spielen als „eigene Stufe mit Stil“** (`bot: null`, `stilname`, Gewichte,
  Häufigkeit, Stufen je Phase) ohne gespeicherten eigenen Bot; feste Eröffnungen wählen je Partie
  eine (`anbindung/partiestart.ts`). Der Name im Profil ist ein Textschlüssel und wird beim
  Anlegen der Partie übersetzt.
- **Vertrag ergänzt:** `Partieauftrag.begegnung` (Kennung aus `begegnungen.json`, auf die Quests
  warten; `kennung` ist je Versuch eindeutig) und `Appdienste.zeigePartie` (laufende Partie wieder
  öffnen). Neue Datendatei `begegnungen.json` mit Schema.
- **Spielstand beim ersten Start:** Eingangswertung fest, wenn die App schon 10 gewertete Partien
  hat, sonst läuft sie mit (Feld `eingangPartien`); Heldname vorerst „Du“ (Namenswahl: Schritt 8).
- **Phaser beenden:** erst nach dem Hochfahren zerstören (`beendeOberwelt`), sonst stürzte die
  Ansicht ab, wenn der Leser sofort wieder ging (Fund im Oberflächentest).
- **Noch nicht im Prototyp** (Schritt 8): Karten in der Partie (die Leiste zeigt nur die Begegnung),
  Schlüsselmomente der Leserzüge, Kipppunkt und Wiedereinstieg, Quest-Auswertung, Kartenwechsel
  über Übergänge, Aufgabenrunden mit Rückweg, Deckwahl, Namenswahl, Einstellungsseite (Paket
  löschen).

## 07.11.2026 – Rückfragen des Autors nach dem Prototyp

- **Grafik:** Die farbigen Kacheln des Prototyps sind Platzhalter (`skripte/baue-abenteuerpaket.mjs`
  zeichnet acht einfarbige Kacheln und einen Kasten als Helden). Das fertige Spiel bekommt
  gezeichnete Pixelkacheln (LimeZu, 16 px Quellgröße, dreifach gezeichnet) mit Animationen,
  dazu hochauflösende Porträts und Oberfläche; Phaser und Tiled sind von der Kachelgröße
  unabhängig (`04_Architektur.md`, Abschnitt 10).
- **Oberfläche im Spiel (D1, Wunsch des Autors):** Im Spiel tritt die Oberfläche der App
  vollständig zurück: keine Kopfzeile, keine untere Leiste; stattdessen ein Spielmenü (Speichern
  ist automatisch, „Zurück zur App“, Einstellungen des Spiels). Start aus der App bleibt. Die
  Partie selbst läuft weiter in der Brettansicht der App (Entscheidung Dokument 02), bekommt aber
  im Abenteuer dieselbe Vollbildhülle. Umsetzung: Zusatzansichten können „vollbild“ sein
  (App.tsx blendet die Leiste aus), Schritt 8.
- **Beta-Fassung zum Testen (D2, Wunsch des Autors):** Keine Updates der richtigen App für das
  Spiel, bis es fertig ist; Changelog für die Leser wird mit dem nächsten Update nötig.
  Umsetzung: Cloudflare Workers Builds baut jeden Zweig als Vorschau mit eigener Adresse
  (`<zweig>-schach-von-grund-auf.<konto>.workers.dev`); eine andere Adresse ist für den Browser
  eine eigene App mit eigenem Speicher, also neben der richtigen App installierbar. Vorschau-Builds
  heißen jetzt „Schach von Grund auf (Beta)“ / „Schach Beta“ (vite.config.ts, über
  `WORKERS_CI_BRANCH`), damit die Symbole unterscheidbar sind. Vorschlag: fester Zweig `beta`,
  auf den der Haupt-Chat den Stand des Spiels pusht; Zugriff nur für den Autor über Cloudflare
  Access auf der Vorschau-Adresse (wie `/admin`). Offen: Freigabe des Autors für den Zweig `beta`.
- **Helfer-Chats:** Sie können den Haupt-Chat nicht direkt anschreiben; das Repository ist der
  Kanal (Bericht in der Auftragsdatei, Push auf den eigenen Zweig, der Autor sagt „weiter“). Alle
  drei ersten Aufträge sind erledigt und zusammengeführt (`05_Story_Bibel.md`, `06_Regelwerk.md`,
  `07_Aufgabenzuordnung.md`); ihre Vorschläge für die Verträge (V1–V9 des Regelwerks, Vorschläge
  der Bibel) prüft der Haupt-Chat mit Schritt 8.

## 07.11.2026 – Schritt 8 begonnen: Vollbild (D1) und Beta-Zweig (D2)

- **Zweig `beta` angelegt** (Freigabe des Autors) und gepusht; Anleitung für Cloudflare
  (Vorschau-Adresse, Access nur für den Autor, Installation neben der App) in
  `docs/spiel/BETA_ANLEITUNG.md`. Der Haupt-Chat pusht jeden geprüften Stand des Spiels
  auch auf `beta`.
- **Vollbild umgesetzt:** Zusatzansichten tragen `vollbild` (`app/zusatzansichten.ts`); App.tsx
  blendet die untere Leiste für die Zusatzansicht „abenteuer“ und für Partien mit Feld
  `abenteuer` aus (`useVollbild`). Die Hülle hat keine Kopfzeile mehr; der Menüknopf oben rechts
  öffnet das Spielmenü (Zurück zur App, Paket löschen, Weiterspielen). Die Partie behält ihre
  eigene Kopfzeile der Brettansicht („Spielen“ als Zurück), das Spiel findet eine laufende
  Partie wieder.
- **Plan für den Rest von Schritt 8**, in dieser Reihenfolge: (a) Raumwechsel über Übergänge und
  Figuren als Objekte der Karten (damit die Karten von niedrig-1 spielbar werden), (b) Quest-
  Auswertung als reine Funktion (Ereignisse dialog, partie, aufgaben, ort → Schritte, Wirkungen)
  mit Clubtagebuch im Spielmenü, (c) Karten in der Partie (Deckwahl, Fingerzeig, Gefahrenradar,
  Zweite Chance, Flüstern, Mentor-Zug, Vorgabe) und Clubnadel nach Regelwerk, (d) Kipppunkt und
  Wiedereinstieg, (e) Aufgabenrunden mit Rückweg, (f) Namenswahl und Abenteuerwertung
  (Regelwerk V1), dazu die Vertragsvorschläge V2 bis V9 des Regelwerks.
- **Fund im Oberflächentest:** Verlässt der Leser die Welt, bevor Phaser den Helden angelegt hat,
  fragte die Hülle die Position des Helden ab und stürzte ab (1 von 6 Läufen). Die Szene liefert
  jetzt bis `create()` die Startposition.

**Schritt 8b/8c erledigt (Raumwechsel, Figuren, Quests):** Figuren stehen als Objekte
(`type = "figur"`) auf den Tiled-Karten, mit Kollision und „Sprechen“; Übergänge wechseln die
Karte, der Held erscheint auf dem gleichnamigen Auslöser der Zielkarte (der Startauslöser löst
erst nach dem Verlassen wieder aus); fehlende Karten melden sich statt abzustürzen. Die
Quest-Auswertung ist eine reine Funktion (`regeln/quests.ts`, 11 Tests) über Ereignisse „ort“,
„dialog“ (Knoten aus dem Ink-Pfad), „partie“, „aufgaben“; Wirkungen (Karte, Steckbrief, Zustand,
Szene, Fragment) kommen in den Spielstand, das Clubtagebuch (Knopf oben links) zeigt offene und
erledigte Aufgaben und die Karten. Entscheidung: **Belohnungen vergibt die Quest** (Daten), die
Ink-Funktionen `gibKarte`/`setzeSzene` bleiben für Belohnungen ohne Quest; das Ink-Beispiel ruft
`gibKarte` deshalb nicht mehr auf.

**Schritt 8d erledigt (Karten in der Partie, Clubnadel):** Deckwahl vor der Partie (bis drei
Karten, höchstens eine Vorgabe, Regelwerk R24), Vorgaben ändern die Startstellung (R26, gespiegelt
bei schwarzem Gegner) und zählen als Halbzug 0; die Kartenleiste in der Partie spielt Fingerzeig
(Startfeld des besten Zuges), Gefahrenradar (rote Warnsignale), Zweite Chance (eigener Zug samt
Antwort zurück, unabhängig von der Rücknahme-Einstellung), Flüstern (drei Pfeile) und Mentor-Zug
(bester Zug als eigener Zug); jede Karte einmal je Partie, höchstens eine je eigenem Zug, nur am
Zug und wenn die Engine nicht denkt; Verbrauchskarten werden sofort abgezogen. Nach einem
Clubkampf (Gegner = Clubchef des Ortes) rechnet die Oberwelt die Clubnadel (R17 bis R21: Gold ohne
Karten, Silber bis zwei leichte, Bronze sonst oder bei Remis; Wiedereinstieg höchstens Silber ohne
Sanduhr), hält die beste je Club und zeigt sie in Ergebnis und Tagebuch. Regeln als reine
Funktionen in `regeln/karten.ts` (19 Tests). Vertragsänderungen: `Partiekarten` im Spielstand,
`Kartensorte.zeitpunkt` mit „nachher“ (V3), Kommentar zur Vorgabe (V4), Leisten bekommen
`Partiesteuerung` und Markierungs-Rückruf. Noch offen: Sanduhr und Wiedereinstieg (8e), Zeitbonus
(braucht die Uhr des Zeitdruck-Spezialisten, Staffel 2), Mentor-Zug-Sperre in Akt 3 (R29).

**Schritt 8e erledigt (Kipppunkt und Wiedereinstieg, R14, R15, R20):** Nach einer verlorenen
ganzen Partie (nicht Stellungsduell, nicht nach einem verlorenen Wiedereinstieg derselben
Begegnung) bewertet die Auswertungs-Engine mit Tiefe 10 rückwärts die Stellungen, in denen der
Leser am Zug war, ab Halbzug 20 und höchstens 20 Stellungen, und nimmt die erste innerhalb ±1
Bauer (`anbindung/kipppunkt.ts`, reine Suche mit austauschbarem Bewerter, Tests). Die
Ergebniskarte zeigt „Ambrose sieht sich die Partie an …“, dann „Hier ist es passiert, in Zug N“
mit dem Knopf „Noch einmal von Zug N“. Der Wiedereinstieg ist dieselbe Begegnung mit gleichem
Profil und Zustand, Farbe aus dem Zugrecht der Stellung, Format `wiedereinstieg`; Karten bis zum
Kipppunkt bleiben gespielt, dauerhafte Karten von danach kehren ins Deck zurück, verbrauchte
nicht (R15); das Protokoll merkt sich den Wiedereinstieg (einmal je Begegnung). Nebenbei
behoben: `liesErgebnis` gab die gespielten Karten nicht weiter, die Nadel wäre immer Gold gewesen.

**Auslöser je Karte (Befund von niedrig-1):** Auslöser in `orte.json` galten je Ort, deshalb
führte „schule“ auf der Clubraumkarte wieder in den Clubraum und „treppeOben“ war unerklärt. Neu
ist das optionale Feld `karte` am Auslöser: Ein Eintrag mit passender Karte geht vor, ohne Karte
gilt er auf allen Karten des Ortes. Rückwege für Haustür, Schule, Park und Treppe eingetragen;
der strikte Befund im Pipeline-Test `test_abenteuer_karten.py` ist damit erledigt und gelöscht.
Alternative wäre ein eigener Name je Seite gewesen (so hat mittel-2 Cedar Creek angelegt); beides
geht weiter, denn ein Name ohne `karte` bleibt erlaubt.

## 08.11.2026 – Helfer-Berichte (zweite Aufträge) zusammengeführt

- **Victor nach R33, nicht nach der Bibel (Szene 12).** mittel-1 (Dialoge) folgte dem Regelwerk,
  mittel-2 (Spieldaten) der Bibel; beide hatten recht, ihre Datei zu lesen. Entscheidung: R33 gilt
  (Trainingsstellung Spanisch ohne schwarzen Springer, Schwarz am Zug, Zug 12, legal geprüft,
  Material 39 : 36; Karten gesperrt, zählt nicht für die App). Grund: Dokument 02, 2.7 will, dass
  der Leser die Niederlage nicht als unfair erlebt; die Dialoge erklären die Stellung. Die Bibel
  wird bei der nächsten Überarbeitung angepasst. Bewertung mit der Engine (−2,5 bis −4 nach R33)
  steht noch aus (Pipeline, lokal).
- **Reise zwischen Orten über Dialoge:** neue externe Funktion `reise(karte, ausloeser)` (Bus);
  Übergänge bleiben innerhalb eines Ortes. Die Landstraße im Park ist jetzt die Bushaltestelle
  (Dialog aus `maple-falls-park.ink`, Rand geschlossen).
- **Cedar Creek ohne Karten:** Der Kartentest überspringt in `orte.json` genannte, aber noch nicht
  gezeichnete Karten (sichtbar als „skipped“), statt rot zu sein; die Oberwelt meldet eine fehlende
  Karte. niedrig-1 zeichnet sie im vierten Auftrag.
- **Neuer Pipeline-Test:** Begegnungsverweise aus Quests und `beginnePartie`-Aufrufen sowie
  `reise`-Ziele müssen existieren (der Victor-Verweis war verwaist).
- **Helfer:** mittel-1 schreibt die Dialoge für Cedar Creek, niedrig-1 die Karten; mittel-2 wartet
  (kein Auftrag), bis die Aufgabenrunden (8f) das Datenformat festlegen; so bleibt das Guthaben
  geschont (Wunsch des Autors).

**Schritt 8f erledigt (Aufgabenrunden mit Rückweg, R30 bis R32):** Neue Datei
`inhalte/abenteuer/runden.json` (Schema `abenteuer-runden`): je Runde Steller, Buchübungen,
Themen, ob sie zur Aufgabenreihe gehört, optional eine feste Zahl (Rätsel, Erinnerung). Der Umfang
der Reihenblöcke folgt R30 aus dem Zeitbudget des Clubs (12 Minuten, drei Buchübungen à 120 s,
Rest durch die Sekunden je Aufgabe der Schwierigkeit, verteilt auf die Blöcke); die Schwierigkeit
kommt aus der Wertung der App (bis die Abenteuerwertung A in 8h steht) und sinkt je weiterem
Versuch um eine Stufe (R31). Die App spielt die Runde in einer eigenen Vollbild-Zusatzansicht im
Rundenrahmen des Taktiktrainers (`anbindung/AufgabenAnsicht.tsx`): Buchübungen sind die Aufgaben
des Taktiktrainers mit `herkunft.uebung`, Motivaufgaben kommen aus den Lichess-Zusatzaufgaben
oder den Buchmotiven; die Runde zählt für Wiederholung und Tagesprotokoll wie eine Taktikrunde
(R32). Das Ergebnis je Aufgabe geht in den Spielstand, die Oberwelt wertet aus: bestanden ab 70
Prozent → Quest-Ereignis `aufgaben`; alle Reihenblöcke bestanden → `Clubstand.aufgabenreihe`;
sonst „Noch eine Runde, eine Stufe leichter“. Grenzen des Prototyps (Rückfrage, Empfehlung
umgesetzt): (1) „mit Hilfe“ (halber Punkt) gibt es noch nicht, Taktikaufgaben melden nur richtig
oder falsch; (2) Buchübungen ohne Lösungszug (Zählübungen „ueb:zaehlen-vorstoss“,
„ueb:angriff-zaehlen“, Mattführungen „ueb:damenmatt“, „ueb:turmmatt“) liegen nicht im
Taktiktrainer und fallen aus der Runde heraus, ebenso das Thema „zaehlen“ (eigener Trainer); dafür
später der Zähltrainer als Aufgabenart; (3) Erinnerungen (Zugerraten, C3) laufen vorerst als
Mattbilder-Runde. Vertrag: `schnittstelle/aufgaben.ts` (Auftrag mit Runde, Steller, Versuch;
Rundenstand), Spielstand mit `laufendeAufgaben`, `aufgabenergebnis`, `runden`.
`Oberwelt.tsx` in drei Dateien geteilt (`auftraege.ts`, `weltdaten.ts`), bleibt aber über 400
Zeilen; die Rückwege (Partie, Runde) wandern in 8g in einen eigenen Hook.

**Dialoge für Cedar Creek (mittel-1) zusammengeführt, Dialogvariablen aus Ergebnissen:**
Die Hülle setzt jetzt Variablen für die Ink-Dateien (`regeln/dialogvariablen.ts`): Ausgang einer
Begegnung in der Langform mit Ort (`ausgangMapleFallsClubkampf` = „sieg“), bestandene Runde
(`reiheSamBestanden` = true), beste Nadel eines Clubs (`nadelMapleFalls` 0 bis 3). Die Langform
war der Vorschlag von mittel-1, weil die Kurzform („ausgangClubkampf“) über Orte hinweg
mehrdeutig ist; mittel-1 benennt die Maple-Falls-Dateien im vierten Auftrag um. Drei Quest-Knoten
von mittel-2 hat mittel-1 begründet geändert (Verteilerknoten ohne Text meldet der Dialog nie;
nach der Busfahrt startet kein Dialog von selbst). Später: `reise` mit Ankunftsknoten, Figuren mit
Sichtbarkeitsbedingung in `orte.json` (Victor nur vor der Clubnadel).

**Schritt 8g erledigt (Namenswahl, Spielmenü, Rückwege als Regeln):** Vor dem ersten Start fragt
die Startkarte „Wie heißt du im Spiel?“ (höchstens 16 Zeichen, leer heißt „Du“, bleibt lokal); im
Spielmenü lässt sich der Name ändern und das Spiel von vorn beginnen (Rückfrage, Spielstand weg,
Paket bleibt). Die Rückwege aus Partie und Aufgabenrunde sind reine Funktionen
(`regeln/rueckweg.ts`: Clubnadel und Versuch, Protokoll, Rundenstand, Aufgabenreihe,
Dialogvariablen) mit Tests; `Oberwelt.tsx` ist von 978 auf 699 Zeilen geschrumpft, noch über der
400-Zeilen-Regel; der nächste Schnitt (Dialog- und Kartenlogik in einen Hook) folgt mit 8h.

**Schritt 8h erledigt (Abenteuerwertung A und Vertragsvorschläge des Regelwerks):**

- **V1, R2/R3/R38:** Der Spielstand trägt die Abenteuerwertung `wertung` (A), die zuletzt gelesene
  App-Wertung, die Zahl der für A gezählten Partien und die Zielstärke der laufenden Partie
  (`regeln/wertung.ts`, Tests). A startet mit der App-Wertung oder 600, folgt Änderungen der
  App-Wertung und macht nach jeder zählenden Story-Partie (ganze Partie aus der Grundstellung,
  zählt für die App, nicht abgebrochen, keine mittlere oder starke Karte) einen Elo-Schritt gegen
  die Zielstärke vor dem Zustandsfaktor (K 32 bis zehn Partien, dann 20, nie unter 100). Solange E
  noch läuft, folgt E dem neuen A, und die Partie zählt für `eingangPartien`. Straße,
  Clubmitglieder und Aufgabenrunden rechnen jetzt mit A statt mit der App-Wertung. Das Tagebuch
  zeigt A als „Deine Spielstärke im Abenteuer“.
- **V2, R6/R7:** Umrechnung Z → Stufe mit kaufmännischem Runden und Eichpunkt in der Stufenmitte,
  Häufigkeit 1,4^(−d/150), Zustandsfaktor höchstens 2,0, Ergebnis 0,5 bis 2,5; Architektur
  Abschnitt 4 angepasst. Folge: Coach Delgado bei E = 800 spielt Stufe 3 mit Häufigkeit 0,76 statt
  Stufe 4 mit 1,12 (etwa wie zuvor gemeint, aber richtig geeicht).
- **V8, R9:** `Gegnerzustand.ueberheblich` als eigener Faktor (1 + 0,15 je Niederlage seit dem
  letzten Sieg oder Remis, höchstens 1,6; nur Clubchef, Clubmitglied, Turnier), aus dem Protokoll
  gezählt; die Kartenleiste unter dem Brett nennt den sichtbaren Zustand („Coach Delgado ist
  überheblich geworden.“, „Mrs. Okafor hat schlecht geschlafen.“). **R10:** Im zweiten Durchlauf
  +300 auf Z.
- **V7:** `spielzeitJeOrt` im Spielstand, beim Verlassen der Welt fortgeschrieben.
- **V9:** Pipeline prüft die Versatzbereiche je Rolle (Straße −150 bis 0, Clubmitglied −100 bis
  +50, Clubchef genau 160 + 60 · Clubnummer).
- **Offen:** V5 (Nadeln des zweiten Durchlaufs) und V6 (freie Karten im Halbfinale) kommen mit
  Staffel 2 bzw. Akt 3; die Schätzung `geschaetzteStaerke` aus den Zügen liefert die App noch
  nicht (dann ersetzt sie den Startwert 600).

**Einstieg auf der Seite „Spielen“ und dritte Helfer-Runde zusammengeführt (08.11.2026):** Die
Seite „Spielen“ zeigt aus der Grundstellung eine Karte „Schach-Abenteuer“ („Zum Abenteuer“, mit
Spielstand „Dein Abenteuer wartet, Kim.“ und „Weiterspielen“); die Adresse #abenteuer bleibt.
Victor-Stellung nach der Engine-Prüfung von mittel-2 geändert: Springer gegen zwei Bauern (weiße
Bauern d4 und b2 fehlen), −3,2 aus Sicht von Schwarz statt −6,9, weil Stockfish einen glatten
Springer heute mit −5 bis −7 bewertet; Erzählung „der Springer hat zwei Bauern gefressen und kam
nicht mehr heim“. mittel-2 hat Regelwerk (R14, R15, R30a, R31, R33, R41 Reise) und Bibel (Szenen
12, 13, 14, 23) nachgezogen und bekommt als vierten Auftrag den Stand von 8h (A, R6 bis R10,
Dialogvariablen-Verzeichnis von mittel-1). mittel-1 hat die Maple-Falls-Variablen umbenannt,
„abgebrochen“ zählt in den Dialogen wie nicht gespielt; mittel-1 und niedrig-1 warten.
Stellungsduell-Kandidaten für spätere Städte (mittel-2, Tiefe 12): Kapitel 3: Abb. 3.77 (+1,64),
3.75 (+1,66); Kapitel 6: 6.14 (+0,85), 6.5 (+0,84); Kapitel 8: 8.44 (+0,88), 8.48 (+2,50).

**Welt öffnet sich von selbst, Oberflächentest für die Aufgabenrunde (08.11.2026):** Wer Spielstand
und Paket hat, landet beim Aufruf des Abenteuers (auch beim Rückweg aus Partie und Runde) gleich in
der Welt; die Startkarte zeigt sich nur ohne Spielstand (Namenswahl) oder ohne Paket. Grund: Der
Rückweg „Zurück zur Stadt“ landete sonst auf der Startkarte und verlangte ein zweites „Spielen“.
Neuer Oberflächentest `tests/e2e/abenteuer-aufgaben.spec.ts`: Spielstand mit laufender Runde von
Sam einspielen, Runde im Trainer durchspielen (Lösung zeigen), Ergebniskarte „0 von 3 Punkten“ mit
Angebot der leichteren Runde. Damit ist Schritt 8 abgeschlossen.

## 08.11.2026 – Wünsche des Autors: Wege, Entdeckungen, Zeit, Flashbacks, Läden

Der Autor wünscht (Nachricht vom 8.11.2026, 07:50 Uhr): begehbare Wege zwischen den Städten mit
Rätseln, kurzen Partien und Entdeckungen; übergreifende Nebenquests („Mondfossil“); Boni wie
Brettfiguren und Bretthintergründe; Wahl von Blitz oder Schnellschach und Karten für die
Bedenkzeit (die Engine spielt in Zeitnot schwächer); Fortbewegung zu Fuß, Bus, Zug, Fahrrad;
Flashback-Abschnitte in Ambroses Erinnerungen; Geld und Läden. Entwurf mit Mechanik, Verträgen,
Aufwand und Reihenfolge in `docs/spiel/08_Wege_und_Entdeckungen.md` (W1–W6, E1–E5, Z1–Z5,
F1–F3, G1–G6). Entscheidungen des Haupt-Chats (Widerspruch genügt): Route 1 Maple Falls → Cedar
Creek ersetzt den Bus-Sprung, der Bus bleibt Schnellreise nach dem ersten Fußweg; Funde nutzen
das Album und die Extras der App statt neuer Systeme; Münzen sind reine Spielwährung ohne
Echtgeld, Gold bleibt unkäuflich; Zeitkarten zählen als leichte Karten; Flashbacks nutzen die
Oberwelt mit Sepia-Tönung. Reihenfolge: nach Schritt 9 (Akt 1 spielen) die Schritte 10 Wege,
11 Entdeckungen, 12 Münzen und Läden, 13 Zeit, 14 Flashbacks. Antworten des Autors (8.11.2026,
08:05 Uhr): Blitz auch im Clubkampf ja, Reihenfolge in Ordnung, Geldsystem einbauen; neue Karte
„Zeitnot-Trick“ (Z6: Ambrose gaukelt dem Gegner für fünf Züge Zeitnot vor, die Uhr bleibt; wirkt
auch ohne Uhr, deshalb mittlere Karte). Q18 damit erledigt.

**Weltbeschreibung (Wunsch des Autors, 8.11.2026, 08:30 Uhr):** Vor dem Zeichnen mit echter
Grafik steht jetzt `docs/spiel/09_Weltbeschreibung.md`: Region „Ashford“ (Arbeitsname) mit Fluss,
Hügelland und Küste und der Reihenfolge der Reise; Jahreszeit je Akt (Spätsommer → Herbst →
Winter/Frühjahr → Sommer), Tageszeit je Karte und Szene als Tönung, Wetter nur wo erzählt; Regeln
für lebendige Karten (vier bewegte Dinge außen, drei Dinge zum Ansehen innen, Spuren erledigter
Quests, Abwechslung der Clubräume, Größen); Fauna je Ort; alle zwölf Orte mit Arealen,
Innenräumen, Inventar und Verbindungen; Checkliste je Karte; Technikliste (Tönung, Tiere und
Statisten, animierte Kacheln, bedingte Objekte, Geräusche). mittel-2 richtet Akt 2 danach aus,
niedrig-1 zeichnet die Routenkarten nach Abschnitt 5.2.

**Schritt 10 begonnen (Wege, Grundlage):** Ein Weg ist ein Ort mit `art: "weg"` (Nummer 0, ohne
Club) in `orte.json`; nur seine Übergänge dürfen in andere Orte führen (Pipeline prüft das). So
bleibt alles Vorhandene (Karten laden, Übergänge, Figuren, Quests, Kartentest) unverändert nutzbar;
eine eigene `wege.json` ist nicht nötig. Angelegt: `wegMapleCedar` mit „Landstraße“ und
„Flussweg“ (Karten zeichnet niedrig-1), Park-Ausgang `landstrasse`, Rätseltafel als Runde mit
fester Zahl (Steller ohne Figur: Textschlüssel `figur.tafel.name`), Gegnerin Nia (vorläufiges
Profil, mittel-1 füllt es). Spielstand: `gegenstaende` (Quest-Wirkung `gegenstand`; Fahrrad
verdoppelt das Tempo draußen) und `besuchteOrte` mit Dialogvariable `besucht<Ort>` für die
Schnellreise nach dem ersten Fußweg (W2; der Bus-Dialog prüft sie). Auslösernamen sind camelCase
(Schema), Ink-Knoten dürfen Unterstriche behalten.

**Fünfte Helfer-Runde zusammengeführt (08.11.2026, 09:30 Uhr):** Routenkarten „Landstraße“ und
„Flussweg“ mit Statisten und Tieren (niedrig-1; Objekte `type` statist/tier sind noch keine
Auslöser, der Kartentest überspringt sie), Dialoge der Route 1 samt Nia, Kiosk und Ankunft zu Fuß
(mittel-1), Story-Bibel Akt 2 mit Riverton und Ironwood, Routen 2 und 3, 13 Funden, Läden,
Blitz-Szene, Zeitnot-Trick und Flashback London 1851 (mittel-2). Die Tafel-Runde heißt
`wegMapleCedar.tafel`. Alle drei Helfer warten jetzt ohne Auftrag (Guthaben schonen, Wunsch des
Autors). Noch offen aus den Berichten: R27 (nur die erste Erinnerung je Staffel gibt die
Bauernvorgabe), Fingerzeig im Laden ist laut `karten.json` dauerhaft (Angebot anpassen), Variable
`mamaSpielt`, Kiosk-Angebot mit Preisen (kommt mit Schritt 12). Aus dem Nachtrag von mittel-1
(5985f3c6, zusammengeführt): Übergänge brauchen einen optionalen Dialog beim Betreten
(`ankunft_zu_fuss` in Cedar Creek, `landstrasse` im Park), heute hat ein Übergang keinen; das ist
der nächste Baustein von Schritt 10 (Feld `dialog` am Übergang, Dialog vor dem Kartenwechsel).

**Dialog an Übergängen (Schritt 10):** Ein Übergang kann `dialog` (läuft vor dem Wechsel) und
`wenn` (Dialogvariable; nicht wahr → nur der Dialog, der Held bleibt) haben. Park `landstrasse`
sperrt so bis `aufbruchGesehen`, `weiterCedar` zeigt die Ankunft zu Fuß. Sechste Aufträge
(08.11.2026, nach dem Wechsel auf Opus): mittel-2 Spieldaten für Riverton, Ironwood und die zwei
Wege; mittel-1 Dinge zum Ansehen in den Innenräumen; niedrig-1 Statisten, Tiere und dieselben
Objekte in den Karten von Maple Falls und Cedar Creek.

**Schritt 11 begonnen (Funde):** Neue Datei `inhalte/abenteuer/funde.json` (Schema
`abenteuer-funde`: Kennung, Ort, Name, Text, optional Münzen und Extra der App); Dialogfunktion
`gibFund(kennung)` legt den Fund einmal in den Spielstand (`funde`), zeigt „Gefunden: …“ und
listet ihn im Tagebuch unter „Funde“. Pipeline prüft, dass jeder `gibFund`-Aufruf einen Fund
nennt, der existiert. Münzen (Schritt 12) und Extras (Anbindung an „Dein Aussehen“) wirken noch
nicht; die Felder stehen schon in den Daten. Erste Funde: altes Partieformular und die Kiste am
Flussweg (Route 1).

**Sechste Helfer-Runde (Teil) zusammengeführt:** 17 Dinge zum Ansehen in den Innenräumen
(Texte mittel-1, Objekte niedrig-1), Statisten und Tiere auf den drei Außenkarten. Hinweis von
mittel-1: Ink-Besuchszähler überleben den Dialog nicht, weil jeder Dialog eine neue Geschichte
baut; deshalb Variablen `angesehen…`. Vorschlag für später: Besuchszähler je Knoten in der Hülle
speichern, dann können diese Variablen weg.

**Schritt 12 (Münzen und Läden) gebaut:** Spielstand `muenzen`; Münzen für Straßensiege (10),
jede erstmals bestandene Aufgabenrunde (10), die erste Clubnadel eines Clubs (50) und Funde mit
`muenzen` (Kiste am Flussweg 15); Quest-Wirkung `muenzen`. Neue Datei `laeden.json` (Schema
`abenteuer-laeden`), Dialogfunktion `oeffneLaden(kennung)` öffnet nach dem Dialog ein Ladenfenster
wie die Deckwahl; dauerhafte Karten und Gegenstände gibt es nur einmal, zu teure Waren sind
gesperrt. Erster Laden: Patels Kiosk im Park (Zweite Chance 20, Gefahrenradar 35, Flüstern 40,
Fahrrad 120). Die Pipeline verbietet Mentor-Zug, Sanduhr und Vorgaben in Läden (G3). Münzen stehen
oben rechts in der Welt und im Tagebuch. Oberflächentest `abenteuer-laden.spec.ts`. Fahrkarten
und Extras im Laden folgen mit der Schnellreise-Regel und der Anbindung an „Dein Aussehen“.

**Riverton-Karten zusammengeführt (niedrig-1):** sieben Karten (Zedernwald, Bahndamm, Riverton
außen, Pavillon, Bahnhofshalle, Wohnwagen, Schuppen), Übergang `zedernwald` in Cedar Creek. Offen
für mittel-1: Uhr mit Klebeband, Fahrplantafel und Fundbüro-Schild aus 09, 5.4 stehen noch nicht
in `orte.json` (Dinge zum Ansehen für Riverton, mit dem nächsten Dialogauftrag).

**Ironwood-Karten zusammengeführt (niedrig-1):** sieben Karten (Kanalweg, Brücke, Ironwood außen,
Kantine, Mamas Zimmer, Umkleide, Museum); alle Karten von Akt 1 und 2 sind gezeichnet, der
Kartentest überspringt nichts mehr. Offen für mittel-1 (Dinge zum Ansehen aus 09, 5.5): Schichtplan,
Kaffeemaschine, Werksfoto, Poster, Standuhr, Nieten „J. H.“.

**Riverton-Dialoge zusammengeführt (mittel-1) und drei Befunde behoben:** `wenn` an Übergängen
gilt bei true, Zahl über 0 oder nicht leerem Text (die Nadel ist eine Zahl); jeder Fund setzt die
Dialogvariable `gefunden<Fund>`; Runden setzen neben der Kurzform die Langform mit Ort
(`wegMapleCedarTafelBestanden`), weil alle Rätseltafeln „tafel“ heißen. Fund `schluessel` (Steg in
Cedar Creek) angelegt; mittel-1 vergibt ihn im nächsten Auftrag. Zug ohne Fahrkartenabfrage
bleibt bis zur Schnellreise-Regel.

**Akt 2 vollständig in Daten, Karten und Dialogen (08.11.2026, mittags):** Ironwood-Dialoge von
mittel-1 zusammengeführt; alle Dialogverweise in `orte.json` und `quests.json` haben Knoten, die
Simulation aller Quests von Akt 1 und 2 läuft durch. Quest `ironwood.mamasFinale` begann und
wartete auf denselben Knoten (Sackgasse); jetzt startet sie in der Kantine. Dialoge sehen den
Besitz: `hat<Gegenstand>`, `hatKarte<Karte>` und `muenzen` werden beim Öffnen jedes Dialogs aus
dem Spielstand abgeleitet (nicht gespeichert); damit kann das Schließfach die Laterne verlangen.
Läden in Riverton (Pops: Fingerzeig, Zweite Chance) und Ironwood (Edna: Zweite Chance, Flüstern,
Fahrrad, Laterne) stehen jetzt in `laeden.json`; mittel-1 schließt sie an. Offen: Fahrkarten und
Extras als Waren, der Zeitnot-Trick als eigene Karte (Schritt 13; bis dahin Zeitbonus).

## 08.11.2026 – Ideen des Autors: Sprüche, Schauplätze, Varianten

Entwurf in `docs/spiel/10_Sprueche_Schauplaetze_Varianten.md` (Widerspruch genügt):

- **Zeitkarten als Sprüche des Helden** (Straßenschach-Kultur wie im Washington Square Park):
  „Großes Maul“ (provoziert, Gegner spielt fünf Züge zu schnell), „Grübelfalle“ (sät Zweifel,
  Gegner verliert eine Minute), „Kühler Kopf“ (+2 Minuten). Nur gegen Straßen- und Parkgegner, nie
  im Clubkampf oder Turnier (dort Ruhe wie nach FIDE); frech, nie beleidigend; Gegner reden zurück,
  manche sind immun.
- **Schauplätze:** Port Delacroix (an New Orleans angelehnt) als Ambroses Geburtsstadt mit einem
  vom Hurrikan zerstörten Club und seinen Nachfahren (Klavierbauer, Teenager ohne Schachinteresse),
  zugleich Tiefpunkt und Versöhnung in Akt 3; Nationalpark mit Riesenbäumen (Pinewood Camp), Canyon
  vor Desert Springs; ein erfundenes Volk der Hochebene mit eigenem Strategiespiel, Begegnung auf
  Augenhöhe, mit Leitplanken und Sensibilitätslesung vor der Veröffentlichung.
- **Varianten abseits der Clubs:** Schach960 und Blindschach zuerst (laufen mit der vorhandenen
  Engine), König der Hügel, Drei-Schach und Märchenfiguren später mit Fairy-Stockfish als
  Zusatzpaket; zählen nicht für Elo und A.

**Sprüche geschrieben (mittel-1):** je acht Sprüche für „Großes Maul“, „Grübelfalle“, „Kühler Kopf“,
Ambroses Satz beim ersten Spruch, je zwei Konter für sieben Straßengegner; nur über die Partie,
nie über Menschen. Vorschlag für Schritt 13: Feld `immunGegen` im Gegnerprofil (Rosa gegen alle
Sprüche, Harlan nur gegen „Großes Maul“, bei ihm wirkt die Grübelfalle doppelt).

**Story-Bibel Akt 3 zusammengeführt (mittel-2, Szenen 51 bis 80):** Silicon Bay (Dr. Lin),
Port Delacroix (Miss Odile, Familie Whitlock-Duval mit Céleste, Tiefpunkt Szene 63, Wiederaufbau
über drei Besuche, Flashback in der Klavierwerkstatt), Desert Springs mit Canyon (Mira); drei Wege,
Sprüche mit Immunität, Szene 59 „Warum man im Club schweigt“, die übergreifenden Funde aus Akt 2
aufgelöst, neu „Die fehlende Seite“ (Hales Notizbuch) für Akt 4. Nachgezogen: Ambrose ist in Port
Delacroix geboren (eine Tagesreise flussab von New Orleans, wo er später spielte), Old Harbor ist
in 09 überall ersetzt.

**Landschaften und ihre Varianten (Wunsch des Autors, 8.11.2026, 14 Uhr):** Zehn Nebenschauplätze
nach Vorbildern aus den USA, jeder als Weg mit einer Schachvariante, die die Leute dort aus gutem
Grund spielen (`10`, Abschnitt 3a; `09`, Abschnitt 5.9): Port Delacroix Schach960 (Jazz, nie zweimal
dasselbe Stück), Wanderweg Blindschach (kein Brett im Rucksack), Canyon Drei-Schach (Echo),
Geysire Atomschach, Sumpf Nebelschach, Prärie Entenschach („der Twister“), Leuchtturm König der
Hügel, Wüstenstraße Königsrennen, Hochebene ein eigenes Spiel mit Falke und Bison, Bergstadt der
Drache; Tandem und Räuberschach im Camp. Hauptstory und Clubs bleiben klassisch. Reihenfolge nach
Aufwand: erst die Varianten der vorhandenen Engine, dann Fairy-Stockfish als Zusatzpaket.

**Extras aus Funden (Schritt 11 fertig, E3):** Neue Freischaltbedingung „Fund im Schach-Abenteuer“
in den Extras der App (`training/extras.ts`, Art `abenteuer`); erstes Extra: Bretthintergrund
„Riverton-Pavillon“ (Springer aus dem Pavillon). Ein Fund mit Extra meldet „Dafür gibt es etwas
Neues in ‚Dein Aussehen‘“. Der Figurensatz „Waldholz“ (drei Funde) braucht eigene Figurenbilder
und kommt mit der Grafik; das Extra ist in `funde.json` schon vermerkt. Lizenzen: Prüfpunkte für
Fairy-Stockfish und Figurenbilder der Märchenfiguren in `docs/spiel/LIZENZEN.md` (Wunsch des
Autors: bei Zusatzpaketen auf Lizenzen achten).

**Bedenkzeit und Sprüche (Schritt 13 fertig, 8.11.2026):** Begegnungen haben ein Feld `zeit`:
„wahl“ (Clubkämpfe, Sams Revanche, Straßengegner außer Schaffner und Gus) bietet vor der Partie
Ohne Uhr / Schnellschach 10 + 5 / Blitz 3 + 2 an, eine feste Uhr gehört zur Geschichte (Schaffner
3 + 2, Gus 10 + 5); Ambroses erste Lektion, Victor und Mama bleiben ohne Uhr. Die Wahl kostet keine
Nadel (08, Z2). Zeitkarten heißen Sprüche (10, S1): „Kühler Kopf“ (+120 s eigene Uhr, Schaffner),
„Grübelfalle“ (−60 s Gegner, nie unter 5 s, Slick), „Großes Maul“ (fünf Züge gefühlte Zeitnot:
Die Zugwahl des Bots rechnet mit 45 s Restzeit, Stufe „30“, auch ohne Uhr; `spiel/botzeit.ts`
wahlRestzeit, Feld `einstellung.abenteuer.zeitnotBis`). Sprüche nur gegen Rolle `strasse`;
`immunGegen` im Gegnerprofil (Rosa, Harlan), die Karte ist dann trotzdem verbraucht (S4). Gegner
antworten mit `spruch.konter.<name>.1|2`, Ambrose erklärt beim ersten Spruch (Variable
`spruchErklaert`). Dabei gefunden: Startstellungen aus Abbildungen wurden nie in eine FEN
aufgelöst, alle Stellungsduelle brachen beim Start ab; jetzt löst `anbindung/dienste.ts` sie aus
den Kapiteldaten auf (Oberflächentest `abenteuer-sprueche.spec.ts`). Offen: Die Immunität soll im
Steckbrief stehen, sobald es eine Steckbriefansicht gibt; ein Wiedereinstieg spielt ohne die
gewählte Uhr.

**Weitere Karten (8.11.2026, Wunsch des Autors „je mehr, desto besser“, docs/spiel/11):** Zwei neue
Wirkungsarten: `werkzeug` (ein Werkzeug des Buches mit Bedarf nur „stellung“, Abzählen wählt das
Feld selbst: eigene Figur mit dem größten Überhang an Angreifern) und `drohung`/`waage`/`remis`/
`schmeichelei`. 16 Karten, davon 11 Lernkarten mit Feld `kapitel` (Gefahrenradar bekam Kapitel 4);
Lernkarten schenkt die Oberwelt beim Aufbau, wenn `Appdienste.fertigeKapitel` (alle Übungen des
Kapitels gelöst) sie nennt, gemerkt in `lernkarte<Kennung>`. „Was droht?“ rechnet den Nullzug
(nicht im Schach) und nennt nur Schläge und Schachs als Drohung. Remisangebot: angenommen bis
±0,5 (AUSGEGLICHEN_BIS), Ende „vereinbart“. Schmeichelei: überheblich mindestens 1,3, Stärke neu
gerechnet. Sprüche fehlen in der Deckwahl außer gegen Straßengegner. Kartentasche (Gegenstand,
300 Münzen): Deck 4. Nicht gebaut: Schutzengel (bräuchte eine Bewertung jedes eigenen Zuges
während der Bot rechnet; Stand überholt, siehe „Karte „Schutzengel“: Ambrose hält den Zug auf (13.11.2026)“), Spickzettel, Pokerface, Limo, Lupe, Reisebrett, Notizbuch.

**Antworten aus Akt 3 (niedrig-1, 8.11.2026):** Konter für dash, batiste, buck, joggerin,
schiffskoch. Immunitäten für die Gegnerprofile von Akt 3 (vorgemerkt): Dash grossesMaul und
ablenkung, Batiste alles außer schmeichelei, Buck keine, Joggerin grossesMaul, Schiffskoch ablenkung.

**Balancing nach mittel-2 (8.11.2026, docs/spiel/11, 7.4; Regel 9, Widerspruch genügt):** Fahrrad
nicht mehr im Kiosk Maple Falls (nur Ironwood, 120); Kartentasche 450 statt 300 (in Akt 2 ein
echter Verzicht); Was droht? 60 statt 45; Remisangebot nur gegen Straßengegner und Clubmitglieder
(sonst sicherte es eine Bronzenadel ohne Sieg); `riverton.flashbackLondon` gibt 20 Münzen statt der
Bauernvorgabe (nur die erste Erinnerung der Staffel gibt sie); Jo bekam die Steckbriefzeile
„Fleck Rückzug“. Ablenkung bleibt im Laden: Z4 („Zeitkarten nie im Laden“) gilt nur für Sprüche,
die die Uhr ändern. Nachgezogen: Straßensiege bringen 10 Münzen nur beim ersten Sieg je Gegner und Tag, danach 2;
Quest-Wirkung `gegenstandWeg`; Limo (5 Münzen) im Kiosk. Die Dialoge der Limo-Quest schreibt mittel-1.

**Schritt 14 Erinnerungen (8.11.2026):** Runden können eine `erinnerung` tragen (Partie aus
`klassiker.json`, ab Zug, Seite); die Aufgabenansicht spielt sie im Zugerraten der App
(`anbindung/ErinnerungsRunde.tsx`), ein Ergebnis „richtig“ ab der Hälfte getroffener Züge. New York
1857 (Paulsen–Morphy ab 13 mit Schwarz), London 1851 (Unsterbliche ab 17 mit Weiß), Bird–Morphy
1858 (ab 17 mit Schwarz) statt der bisherigen Mattbilder. Neue Ort-Art `erinnerung`: Sepia-Filter
über der Welt, Ambrose (Figurbild) als Held, kein Tagebuch, keine Münzanzeige. London als begehbare
Erinnerung bauen niedrig-1 (Karten) und mittel-1 (Ort, Dialoge).

**Lupe des Uhrmachers (I1, 8.11.2026):** Gegenstand `lupe`, vorerst im Zeitungsstand Riverton für 90
Münzen (die Szene 31a „Harlan nach drei Siegen“ braucht einen Zähler für Siege, der noch fehlt).
Mit Lupe öffnet sich vor jeder Partie die Deckwahl und zeigt zwei Steckbriefzeilen und die
Immunität gegen Sprüche (`oberwelt/steckbrieftext.ts`); damit steht die Immunität wie in S4
verlangt vor der Partie sichtbar.

**Antworten des Autors über die Entscheidungsseite (8.11.2026, abends):** Q20-1, -2, -4 bis -11 und
Q19-1 bis -4: Empfehlung folgen. Q20-3 nein: Die Lupe gibt es nur nach drei Siegen gegen Harlan
(Siegzähler `siege<Begegnung>` gebaut, auch für später), nicht im Laden. Q19-2, Notiz „Für was gibt
es Bronze? … in Clubs mit Vorgabe spielen, dann nur ein minderwertiger Orden“: So ist es schon
(Regelwerk R21): Gold ohne Karten, Silber mit höchstens zwei leichten Karten, Bronze mit einer
mittleren oder starken Karte; Vorgaben sind stark, ein Clubkampf mit Vorgabe bringt also höchstens
Bronze, ebenso ein Remis gegen den Clubchef. Q10-1, Notiz (Spielidee): Die Farbe ist zufällig oder
von der Geschichte vorgegeben; neu die Karte „Farbwahl“ (leicht, Kiosk 10 Münzen), nur wo die
Begegnung die Farbe auslost. Q17-1 ja (Kauf durch den Autor offen), Q17-2: Porträts per Skript
(DiceBear Pixel Art, CC0) statt umgewandelter Bilder aus dem Netz (Urheberrecht).
Hinweis des Autors (8.11.2026): Der Spiel-Chat ist nur für das Spiel zuständig; Fragen und
Änderungen der App selbst betreut ein anderer Chat, Empfehlungen dazu sind willkommen.

**Anschlüsse in der App (Wunsch des Autors, 8.11.2026 abends):** erlaubt, solange die App ohne
geladenes Spiel aussieht und arbeitet wie bisher; jede Änderung dem Autor im Chat melden und in
`docs/SPIEL_ANSCHLUESSE_FUER_APP.md` (Info für den App-Chat) eintragen. Dabei behoben: Die Karte
„Schach-Abenteuer“ auf „Spielen“ und das Extra „Brett Riverton-Pavillon“ waren auch ohne Spiel
sichtbar; jetzt nur mit geladenem Spiel oder Spielstand.

**Porträts (Q17-2, 8.11.2026):** 61 Pixel-Porträts aus `app/skripte/erzeuge-figurenbilder.mjs`
(DiceBear Pixel Art 9.4.3, Gestaltung CC0, Code MIT; nur zum Erzeugen installiert), abgelegt in
`inhalte/abenteuer/portraets/`, im Zusatzpaket unter `portraets/` (ein gleichnamiges Bild im privaten
Ordner geht vor). Der Dialog zeigt das Porträt des Sprechers (`#sprecher`, camelCase → kebab-case),
mit `#stimmung:jung` die junge Fassung. Ein Test prüft, dass jeder Sprecher ein Porträt hat.

**Akt 3 vollständig in Daten (8.11.2026, abends):** Funde, Läden (Foodtruck Silicon Bay,
Gebäckstand Port Delacroix, Antiquariat Desert Springs), Erinnerung 1858 (Bird–Morphy ab Zug 11 mit
Schwarz, bei Mira), Pokerface und Schutzengel nicht als eigene Karten (ersetzt durch vorhandene; für den Schutzengel überholt, siehe den Eintrag vom 13.11.2026: Ambrose hält den Zug auf).
Buck bleibt bei Abbildung 1.36: 8.44 steht bei Stockfish Tiefe 28 auf +2,84, zu viel für ein
Stellungsduell nach R13 (Befund mittel-1). R29 gebaut: Zwischen Tiefpunkt und Versöhnung steht der
Mentor-Zug nicht zur Wahl im Deck (`mentorzugGesperrt`).

**Freie Karten (R29, Vorschlag V6 gebaut, 8.11.2026):** Begegnungen können `freieKarten` tragen
(Halbfinale: `["mentorzug"]`). Sie liegen ohne Besitz zusätzlich im Deck, werden nicht verbraucht,
zählen nicht für Nadel und Abenteuerwertung (`Kartenspiel.frei`) und setzen beim Spielen
`<kennung>FreiGespielt` (für den Extra-Abspann: `mentorzugFreiGespielt`). Die Deckwahl nennt sie.
Stärkewechsel mitten in der Partie (Halbfinale): Begegnungsfeld `abgelenktAb {halbzug, faktor}`, ab dem
Halbzug macht der Bot um den Faktor häufiger Fehler (`wahlHaeufigkeit`). Turniermodus der Landesmeisterschaft: ohne neue Technik über Begegnungen und Ink (Punkte aus
`ausgang…`-Variablen, Wiederholen über den Dialog); der Haupt-Chat baut nur, was Ink nicht kann.

**Abspann (Akt 4, Technikliste Punkt 7, 8.11.2026):** Ink-Funktion `zeigeAbspann()`; die Oberwelt
zeigt danach `oberwelt/Abspann.tsx`: alle Figuren der Welt mit Porträt, Mitwirkende, und den
Extra-Abspann (Ambroses Zettel), wenn `mentorzugFreiGespielt` nicht gesetzt ist.

**Erste Variante: Blindschach (V1/L2, 8.11.2026):** Begegnungsfeld `variante: "blind"`; die
Partie trägt `einstellung.abenteuer.variante`, der Rahmen der App bekommt `rahmen-blindschach`, die
Figuren des Bretts sind unsichtbar (die Zugliste bleibt). Varianten zählen nie für App, Wertung
oder Nadeln (`zaehltFuerApp` false). Schach960 und die Varianten mit Fairy-Stockfish folgen.

**Antworten des Autors zu Akt 4 (Q21, 8.11.2026, 21:50):** alle Empfehlungen angenommen. Q21-1:
Die Hochebene zeigt die erfundenen „Vell-Familien“ als kurze, respektvolle Begegnung mit heutigen
Figuren und eigenem Spiel; **vor der Veröffentlichung liest jemand aus einer indigenen Gemeinschaft
gegen** (Sensibilitätslesung, Auftrag nach außen, gehört zur Freigabe). Q21-2 Halbfinale mit
Stärkewechsel (gebaut: `abgelenktAb`), Q21-3 ein Vertriebschef geht, Hale bleibt einsichtig, Q21-4
gleich gutes Ende bei jedem Ausgang des Finales, Q21-5 endgültiger Abschied mit Extra-Abspann
(gebaut), Q21-6 zuerst drei Landschaften mit Varianten (L1, L2, L8; Blindschach gebaut).

## Vorschläge von Claude (Teil 3 der Entscheidungsseite, zur Nachlese)

- **C1 Stellungsduelle für Straßengegner:** Stellung aus dem Buchkapitel mit leichtem Vorteil
  ausspielen, Sieg nach 10 bis 15 Zügen bei gehaltenem Vorteil oder Matt; 5 bis 10 Minuten statt
  ganzer Partien (Dokument 02 warnt vor Ermüdung durch zwölf volle Partien).
- **C2 Schummeln mit der Partieauswertung der App aufdecken:** Die App schätzt Spielstärke und
  Genauigkeit aus den Zügen; im Spiel wertet der Held Partien eines Konzernspielers aus, Dr. Lin
  erklärt das Ergebnis, die Auswertung ist der Beweis im Finale. Lehrt Kapitel 12.2 nebenbei.
- **C3 Ambroses Erinnerungen als Zugerraten echter Partien** (1851 bis 1895) aus
  `inhalte/zusatzpartien/klassiker.json` mit dem vorhandenen Modus „Zug erraten“; eine Erinnerung je
  Stadt, Belohnung ein Partiefragment für Ghost Town. Ambroses eigene Partie bleibt erfunden.
- **C4 Phaser nur für die Oberwelt, alles andere in React** (Dialoge, Menüs, Album, Tagebuch,
  Partie): gleiche Optik, Lokalisierung und Barrierefreiheit wie die App, schmale Schnittstelle zu
  Phaser („Figur steht auf Auslöser X“ / „Figur darf laufen“).
- **C5 Testbericht für Kindertests ohne Telemetrie:** lokales Protokoll (Zeiten je Ort,
  Partiedauern, Abbrüche), auf Knopfdruck als Datei; nichts verlässt das Gerät von selbst.
- **C6 Begriff „Clubnadel“** (Gold, Silber, Bronze) statt Orden, weil Orden, Abzeichen und
  Meisterschaft in der App schon vergeben sind.
- **C7 Gegner-Steckbrief wächst mit der Vorbereitung:** Vorbereitungs-Nebenquests schalten
  Zeilen im Clubtagebuch frei, die aus dem echten Bot-Profil (Fehlerarten, Stil, Eröffnung) erzeugt
  werden.

## Grafik und Oberfläche (9.11.2026)

- **G1 Pakete:** LimeZu Modern Exteriors (Außen), Interiors (Innen, Figuren), Office (Silicon Bay,
  Turnierleitung), Farm (Land, Wege, Tiere), Modern UI (Rahmen, Porträts); Fungus Cave nur bei
  Bedarf. Dungeon, Fantasy Battlers, Serene Village, Kitchen und Platformer nicht, weil Stil oder
  Ansicht nicht passen. Nur im privaten Repository (Lizenz verbietet Weitergabe). Die Zuordnung
  ist kein Zwang: Beim Kartenbau dürfen alle Pakete frei kombiniert werden (Wunsch des Autors,
  9.11.2026), etwa Bürogeräte auch im Arbeitszimmer zu Hause.
- **G2 Oberfläche im Spiel:** Pixelrahmen aus Modern UI, nachgefärbt auf die Farben der App; Schrift
  der App (lesbar, Umlaute, Schriftgröße des Lesers); Brett und Uhr bleiben im Aussehen der App, nur
  die Kartenleiste bekommt den Rahmen. Grund: Immersion (Wunsch des Autors) ohne Bruch zur App.
- **G3 Porträts** aus den Teilen des Porträt-Generators von Modern UI, per Skript zusammengesetzt,
  passend zu den Figuren aus Modern Interiors; DiceBear bleibt Ersatz, wo Teile fehlen.

## Schach960 (9.11.2026)

- **V1 umgesetzt (Technik):** Begegnungen mit `"variante": "schach960"` starten aus einer
  ausgelosten Grundreihe (oder `startnummer`, Zählung nach Scharnagl). Stockfish bekommt
  `UCI_Chess960` nur, solange eine Stellung es braucht; Rochade am Brett durch Antippen des eigenen
  Turms (wie bei Lichess), weil das Zielfeld des Königs im Schach960 auch ein gewöhnlicher Königszug
  sein kann. Zählt wie alle Varianten nie für Nadeln, Wertung oder die App. Inhalte (Tisch, Figur,
  Ambroses Erklärung) baut mittel-2.

**Pixelrahmen gebaut (9.11.2026, G2):** `inhalte/abenteuer/ui/` enthält eigene Platzhalter-Rahmen im
Pixelstil (Fenster dunkel, Karte hell, Knopf) und `rahmen.json` (Bild, Schnitt, Randbreite). Der
Paketbau nimmt Dateien gleichen Namens aus dem privaten Ordner `ui/` vor; für Modern UI genügt dort
eine eigene `rahmen.json` mit den gekauften Bildern. Rahmen tragen Dialog (dunkel), Menüs, Meldungen
und die Kartenleiste (hell) sowie die Wahlknöpfe im Dialog; Schrift und Knöpfe der App bleiben.

**Figuren aus dem Charakter-Generator (9.11.2026):** Jede Figur bekommt einen eigenen Bogen
`figuren/<name>.png` (Pfad aus `sprite` in orte.json) im Format von LimeZu: Rahmen 16 × 32, vier
Standbilder und je Richtung sechs Laufbilder. Zusammengesetzt aus Körper, Augen, Kleidung, Frisur
und Zubehör nach `werkzeuge/figuren.json` im privaten Repository (`werkzeuge/figuren.py`). Der Held
heißt `figuren/held-<variante>.png`, in Erinnerungen `figuren/ambrose-jung.png`. Ohne Bild bleibt der
Platzhalter. Figuren stehen mit den Füßen auf ihrer Kachel, der Kopf ragt in die Kachel darüber;
wer weiter unten steht, wird davor gezeichnet.

**Karten mit echter Grafik (9.11.2026):** Erst ein Kachelstil je Karte (innen, Stadt, Natur, Wüste)
im Raster des Platzhalters, damit alle Karten sofort echte Oberflächen haben; dann Möbel und Schmuck
als Objekte vom Typ `moebel` (moebel.json, Bilder aus dem Register). Ohne gekaufte Grafik zeichnet
der Paketbau Platzhalterrechtecke in derselben Größe, die Karten bleiben spielbar.

**Hinweis des Autors für die nächste Runde der Karten (9.11.2026, noch umzusetzen, nachdem die
Helfer die ersten zehn Karten fertig haben):** Auf den Zustand der Möbel achten (es gibt auch
zerstörte oder verwitterte Stücke; ein kaputter Tisch passt nur an Orte wie Ghost Town, Keller oder
die Turnhalle nach dem Sturm, nicht ins neue Wohnzimmer). Ebenso auf Stile von Möbeln und Natur
(modern, rustikal, alt; Laub-, Nadel-, Wüstenpflanzen): je Ort ein stimmiger Stil. Kommt als Punkt in
die Prüfliste von `inhalte/abenteuer/szenen/README.md` und ins Register (Spalte Zustand und Stil).

**Weitere Hinweise des Autors für die nächste Kartenrunde (9.11.2026):**

- Möbel stehen in logischer Beziehung: Stühle an Tischen; der Fernseher auf einem Lowboard oder
  Fernsehtisch an der Wand, nicht auf dem Esstisch und nicht mitten im Raum; mit etwas Abstand davor
  Sitzplätze mit Blick zum Fernseher; Pflanzen und Stehlampen in Ecken, an Wänden oder neben passenden
  Möbeln, nicht allein mitten im Raum.
- Möbel richtig gedreht: Stühle mit der Sitzfläche zum Tisch; Möbel mit Schubladen oder Türen zeigen
  in den Raum, nicht zur Wand.
- Vorschlag Haupt-Chat: Platzierungsregeln aus den fertig eingerichteten Musterräumen von LimeZu
  ableiten (in den gekauften Paketen: Home Designs, Condominium, Museum, Gym u. a.), als Regeln in den
  Kartenbauer (Beziehungen wie „Stühle um Tisch“, „Sitzplatz vor Fernseher“, „in Ecke“, Blickrichtung)
  und ins Register (Vorderseite und Blickrichtung je Bild).

**Hinweise des Autors zu Außenkarten (9.11.2026, für die nächste Runde):**

- Ausrichtung auch draußen: Die Bushaltestelle zeigt zur Straße; Laternen stehen am Weg oder an der
  Straße, die sie beleuchten.
- Bäume in Wohngebieten sind gepflanzt: in Reihen an der Straße, in Vorgärten, symmetrisch zum Haus;
  zufällig verteilt nur in Wald und Wildnis.
- Stimmige Nachbarschaft: Wohnhäuser neben Wohnhäusern; Industrie- oder Geschäftsbauten nur, wo die
  Story es erklärt (Ironwood, Silicon Bay).
- Innen und außen passen zusammen: Größe und Stand des Hauses draußen entsprechen den Räumen drinnen
  (eine Villa hat viele, gut eingerichtete Räume; ein schlichtes Reihenhaus wenige, einfache). Je
  Gebäude mit Innenkarte wird das Haus draußen nach den Innenräumen gewählt oder umgekehrt.

**Rückmeldung des Autors zu Runde 3 der Karten (9.11.2026, mündlich, zusammengefasst):**

- Dachboden: Treppe muss nach unten führen (wirkt wie Treppe nach oben); Kommode oben links steht
  in der Wand. Sonst glaubwürdig (Gerümpel, auch Kaputtes, passt zum Dachboden).
- Wohnzimmer: kaputte Kommoden; Fenster vor statt hinter den Gardinen; Fernseher an der Wand mit
  Kommode davor ist unlogisch (dann auf dem Möbel), nicht neben der Eingangstür; Pflanzen zufällig;
  Sofa falsch gedreht; Küchenmöbel gehören nicht ins Wohnzimmer (außer Einzimmerwohnung).
- Clubraum: Globus schwebt; goldene Figur nicht auf der Tischplatte; Pflanzen nicht ganz in den
  Ecken; darf belebter sein.
- Allgemein: graue Schatten unter vielen Möbeln passen nicht zum Boden.
- Maple Falls draußen: Gehweg nur oben mit Steinkante, endet links und rechts im Gras; Häuser links
  wirken industriell neben der Villa (Story?), stehen nicht an der Straße, kein Weg zur Tür, keine
  Gartenzäune; eine Villa hätte eher einen größeren Garten.
- Park: brauner Streifen über dem Wasser unterbricht den Rasen; Weg endet vor dem Wagen (was ist er?);
  Blumenkästen nicht zum Weg ausgerichtet; grauer Kasten neben der Bank unklar. Figuren bewegen sich
  später (Tagesabläufe), Position zweitrangig.
- Landstraße: Baumstümpfe auf dem Weg; Weg endet vor dem Rand; Zaun unten ohne Sinn?; Schild ohne
  Aufschrift; Bank fern vom Weg und vom Weg weggedreht, ohne Aussicht; zu wenig Flora; Feld soll bis
  zum Rand gehen; Traktor gehört an die Feldeinfahrt; Wegweiser mit zwei Richtungen nur an Kreuzungen.
- Cedar Creek draußen: Weg endet vor dem Rand, nur oben Steinkante; Blumenkasten blockiert den Gehweg;
  Tür der Bibliothek hängt oben in der Wand und passt nicht zum Gebäude; Steg beginnt nicht am Ufer;
  grauer Kasten neben der Baustelle unklar; Bank abseits und weggedreht; Schild steht zusammenhanglos
  im Gras; Gewässer sind immer kleine, rundum geschlossene Seen – große Gewässer müssen bis zum Rand gehen.
- Bibliothek: unruhiger, sich wiederholender Boden; Gegenstand neben statt auf dem Tisch; zu wenig
  Bücherregale; Pflanzen nicht in Ecken oder an Durchgängen; Lücke in der Wand: Tür oder Durchgang?;
  Globus: nicht jedes Asset überall benutzen.
- Archiv: zu leer, Kisten zufällig am Boden; Stuhl falsch gedreht; Lampe besser neben den Tisch.
- Waschsalon: Pinnwand über dem Getränkeautomaten; unterschiedlich große Waschmaschinen; Maschinen
  gehören lückenlos in Reihen; Tische aus dem Wohnzimmer (Küchenmöbel?) passen nicht.
- Vorgehen (Wunsch des Autors): erst allgemeine Regeln aus allem Feedback, dann die Assets ausführlich
  beschreiben (was, Ort, Zustand, Material, Stil, mögliche Ausrichtungen, eigenständig oder Bauteil,
  Beziehungen zu anderen Dingen), dann erst der nächste Kartenlauf.

**Vorgehen vor Runde 4 der Karten (9.11.2026, mit dem Autor abgestimmt):**

- Regelwerk `docs/spiel/KARTENREGELN.md` aus allen Rückmeldungen; ergänzt um Vorbilder: die
  Beispielräume des Zeichners (Abschnitt 8) und die Szenen von den Verkaufsseiten (Abschnitt 9).
- Ortsprofile `inhalte/abenteuer/ortsprofile.json`.
- Katalog aller Bilder im privaten Repository (`register/katalog.json`): Farbvarianten nach Umriss
  zusammengefasst, Beschreibung je Form durch Sonnet-Helfer; Opus prüft alle Einträge mit
  Sicherheit unter 0,7 und eine Stichprobe von 5 %. Stufe 1 (erste Orte) zuerst, der Rest bei Bedarf.
- Wunsch des Autors: Ausrichtung schließt nichts aus, was mit einem anderen Bild möglich ist. Darum
  beschreibt „blick“ nur das Bild; „ansichten“ verweist auf dasselbe Ding in anderer Ausrichtung,
  „nutzbar_von“ nennt die sinnvollen Seiten.
- Wunsch des Autors: Vor jeder Karte ein Ortsdokument (`docs/spiel/orte/`): Ortsplan mit allen
  Übergängen, erzählendes Ortsbild, Abgleich mit der Geschichte, Bühnenbild je Karte. Die
  Übergänge prüft `pipeline/abenteuer/uebergaenge.py`. Muster: Maple Falls, Erdgeschoss.
- Möbel nutzen die Fassung mit halbdurchsichtigem Schatten (Black_Shadow).

**Vollmacht des Autors für das Abenteuer (9.11.2026, nachmittags):** Der Autor steckt derzeit nicht
tief in der Geschichte und kann Ortsdokumente und Wegenetz nicht prüfen. Der Haupt-Chat prüft
gründlich, nimmt die Entwürfe dann als geprüft und entscheidet selbst, wo er sonst gefragt hätte; er
meldet jede solche Entscheidung, damit der Autor widersprechen kann. Der Autor prüft später die
fertigen Karten und beim Spielen die Geschichte.

**Vom Haupt-Chat entschieden (Widerspruch genügt):**

- Maßstab: Pokémon mal 1,5 bis 2 (vom Autor gewählt), Räume etwa anderthalbmal Pokémon.
- `12_Akt1_Leben.md`: neue kleine Aufgaben zählen nicht für „alle Nebenquests“ (R27); Mrs. Whitlock
  heißt Margaret; kein Rauchen im Spiel (Busfahrer mit Thermoskanne); die Kühe an der Landstraße
  sind die ausgebüxten Kühe vom Kürbishof Miller (N1).
- `13_Wegenetz.md`: Sperren mit Grund aus der Welt, Schlüssel aus dem Alltag (Fahrrad, Laterne,
  Gummistiefel, Fährpass, Monatskarte), sieben Nebenorte ohne Club, Rückkehr in frühere Städte.
- Unsichere Katalogeinträge werden erst geprüft, wenn eine Karte sie braucht; die Bildprüfung
  meldet sie.
- Möbel je Ort (Auftrag des Haupt-Chats, 9.11.2026, umgesetzt von mittel-2): Statt einer
  `inhalte/abenteuer/moebel.json` gibt es `inhalte/abenteuer/moebel/<ort>.json` und `allgemein.json`
  (alte Platzhalter und über mehrere Orte verteilte Teile). Grund: Jeder Merge paralleler Helfer gab
  Konflikte in der einen Datei. Namen bleiben über alle Dateien eindeutig (Test); die Pipeline liest
  über `pipeline/abenteuer/moebelliste.py`, der Paketbau führt die Dateien zu einer
  `daten/moebel.json` im Paket zusammen, die App bleibt unverändert.
- Prüfung der Akt-2-Dokumente (Bericht `pruefberichte/2026-11-09_akt2.md`): neue Namen gegen
  Verwechslung (Margie Pell, Walt und Kendra Kerrigan, Ellis Navarro, Henrik Dahl, Silas Pike,
  Benny); das Lieferbuch im Steinbruch nennt nur „J. H.“; Cedar Creek bekommt einen Haltepunkt der
  Bahn; kein Bus in Silicon Bay; Fragen zu einer Stellung als Aufgabenrunde mit einer Aufgabe.
- Rückmeldung des Autors zu Runde 4 (Bericht `pruefberichte/2026-11-09_runde4_autor.md`): Die
  Kritik wird zu Regeln (KARTENREGELN 10). Umzugskartons und Dachbodenkisten bleiben (Bibel:
  erster Abend nach dem Umzug), geordnet an den Wänden; der Globus gehört aufs Lehrerpult oder
  einen Tisch; Bänke und Wartehäuschen schauen auch in Amerika zum Weg. Möbel mit grauem
  Festschatten bekommen den durchscheinenden Schatten aus LimeZus Black_Shadow-Fassung
  (`werkzeuge/schatten.py` im privaten Repository). Das Diner wird neu gedacht (mittel-3).
- Varianten (Wunsch des Autors, 9.11.2026): Jede Karte entsteht in drei Varianten; der Autor wählt
  auf einer Auswahlseite. Gewählt für Akt 1: Dachboden, Clubraum, Diner, Flussweg, Zedernpfad,
  Ortskern Cedar Creek und Waschsalon in C, die übrigen sieben in A. Die früheren A liegen als
  `szenen/varianten/<datei>-a.json`.
- Rückmeldung zu den Varianten (Bericht `pruefberichte/2026-11-09_varianten_autor.md`, Regeln 10.8):
  Das rot-weiße Schildchen im Park (Sperre des morschen Stegs, S5) wird ein Absperrbock mit
  „GESPERRT“; der Wasserfall an der Birch Lane fällt weg, solange es keine Felswand gibt; Südtüren
  werden eigene niedrige Türen; das Gleis in Cedar Creek endet an einem Prellbock. Fehlende Teile
  (Brücken, Luke, Prellbock, Schilder) zeichnet der Haupt-Chat aus LimeZus Texturen und Farben
  (`werkzeuge/bruecken.py`, `werkzeuge/schilder.py`); fremde Pakete passen im Stil nicht.
- Nacht 9./10.11.2026 (Freigabe des Autors): Nacharbeit Akt 1 und alle Karten von Akt 2 in drei
  Varianten (Auftrag `auftraege/runde5_karten.md`), Revision am Morgen.

## 10.11.2026 – Notizen des Autors zu den Akt-1-Karten (Revisionsseite, Runde 7)

Alle Akt-1-Außenkarten bleiben bei Variante A. Die Antworten auf die Fragen des Autors gelten nach
Regel 9; Widerspruch genügt.

- **Park, Reisebrett:** Es liegt sichtbar auf Abernathys Bank, als Haken für Szene 7.
- **Park, Halfpipe:** Die Geschichte braucht sie (Jo, Szene 10). Im Katalog gibt es keine, deshalb
  zeichnet niedrig-1 eine eigene neben dem Basketballplatz.
- **Park, Schulbus:** Er ist erst in Szene 13 zu sehen; bis dahin ist die Haltestelle leer.
- **Park, Steg:** Die Absperrung am morschen Steg ist S5 und bleibt dort. Der begehbare Steg führt
  zum Zedernpfad, und das Schild „Sturmschaden“ (S2) steht an seinem Ende.
- **Maple Falls, Straße links:**
  - Westlich liegt in der Geschichte nichts.
  - Birch Lane endet sichtbar in einem Wendehammer mit Hecke.
  - Das Haus hinter dem Diner erreicht man über einen Weg um das Diner, nicht durch einen
    Hinterausgang.
- **Landstraße:** Das hängende „Garage Sale“-Schild wird ein stehendes Schild auf einem Pfosten.
- **Cedar Creek:** Der Prellbock steht quer zum Gleis, wenn nötig als eigenes Bild.
- **Neue Regel 10.55:** Statisten und Tiere stehen nicht im Wasser und nicht in Möbeln oder
  Bäumen. Schwimmer werden nur bis zur Wasserlinie gezeichnet. Der Kartenbauer prüft das. Die
  Befunde aller Karten stehen in `auftraege/nacharbeit_10_55.md`.

## 10.11.2026 – Winter ohne Schnee-Bilder: Winter als Zustand mit Schneefärbung

Frage des Autors: Die Geschichte spricht von Winter, aber die Bilder sind nicht winterlich. Braucht
es Schnee-Bilder, oder lassen wir den Winter weg?

Befund: In den gekauften Paketen gibt es keinen Schnee, nur eine Schneekugel als Deko.

Empfehlung, gilt nach Regel 9 (Widerspruch genügt):

- **Der Winter bleibt.** Er ist ein Zustand der Karte (KARTENREGELN 10.63), zum Beispiel
  `ironwood.aussen` im Winter.
- **`kartenbild` färbt die Karte im Winterzustand automatisch um:**
  - Gras und Laub werden zu Schnee, wobei die Helligkeit bleibt.
  - Erde wird entsättigt, Wasser kühler.
  - Blumen und Pilze kommen in der Winterszene weg.
  - Ein Test am Flussweg (10.11.2026) sah überzeugend aus, ohne ein neues Bild.
- **Die App legt im Winter Schneefall über die Karte** (Teilchen). Die Tönung bleibt verfügbar.
- **Eigene Bilder nur, wo die Umfärbung nicht reicht:** etwa Schneemann oder verschneite Dächer,
  falls gewünscht.
- **Umsetzung:** mittel-2, nach der Technik der Zustände.

## 10.11.2026 – Dialoge: glaubwürdig, keine Buchverweise

Der Autor beim ersten Spielen auf der Beta: Ambrose sagt gleich am Anfang zu dem Jungen, den er
gerade als Geist heimsucht, das könne er „in Kapitel … meines Buches nachlesen“. So spricht kein
Geist, der vor langer Zeit gelebt hat und ein Kind findet. Das Spiel ist keine Werbung für das Buch.

- **Keine Verweise auf das Buch in Dialogen und Spieltexten:** keine Kapitel, Abschnitte, Seiten,
  kein „lies nach“, kein „in meinem Buch steht“. Das gilt für Figuren, Karten, Ergebnistexte,
  Tagebuch und Hinweise.
- **Erlaubt bleibt die Schnitzeljagd:** Hin und wieder findet der Held eine Seite aus Ambroses altem
  Buch. Dort kann er sie lesen, und Ambrose sagt höchstens, dass es eine seiner Seiten ist.
- **Jeder Satz passt zur Figur:** zu ihrem Charakter laut Story-Bibel, zu ihrer Zeit, zu ihrem Ort
  und zu der Lage, in der sie gerade spricht. Ambrose spricht wie ein Mann aus dem 19. Jahrhundert,
  der staunt, tastet und sich erinnert, nicht wie ein Lehrbuch.
- Die Zuordnung der Aufgaben und Karten zu Buchkapiteln bleibt in den Daten (für die Pipeline und
  die Buch-App), sie erscheint nur nicht mehr im Spiel.

Auftrag: `docs/spiel/auftraege/runde10_dialoge.md` (mittel-2).

## 11.11.2026 – Rückmeldung des Autors zu den Karten (Sammel-Chat, R001 bis R070)

Der Autor hat die Karten auf der Weltkarte durchgesehen; die Sammlung steht in
`docs/spiel/auftraege/rueckmeldung/sammlung.md`. Hauptpunkt sind die „Abziehbilder“: von Hand
gezeichnete Bilder ohne Tiefe, die neben den gekauften Paketen herausfallen.

- **Abziehbilder kommen weg.** Reihenfolge für Ersatz: Paketbild aus dem Katalog, dann Zusammenbau
  aus Paketteilen, erst zuletzt ein Wunsch für Gemini (gesammelt in einer Datei für den Autor). Selbst
  Gezeichnetes bleibt nur für Flaches (Schilder, Markierungen, Böden, Plakate). Der Gutachter sichtet
  alle 558 eigenen Bilder.
- **Kartenwechsel erst mit Bewegung zum Durchgang**, nicht beim Darüberlaufen.
- **Wege sind verbindlich:** keine Abkürzung durch Wald oder um Felswände herum, außer zu Fundstellen.
- **Drei Straßenarten**, die man unterscheidet: Trampelpfad, Landstraße (Bus), Stadtstraße.
- **Die Außenkarten ergeben eine Weltkarte** ohne Überlappung; Flüsse und Straßen setzen sich fort.
- **Innenräume passen zum Gebäude außen**; Türen deuten weitere Räume und Treppenhäuser an.
- **Figuren stehen sinnvoll**, Schachspieler sitzen.

Auftrag mit Verteilung: `docs/spiel/auftraege/runde11_rueckmeldung.md`.

## 12.11.2026 – Innenraum gegen Gebäude: ab 50 % Abweichung der Fläche anpassen

Der Autor zu R065 (`gutachten/INNEN_AUSSEN.md`): Weicht die Fläche des Innenraums um 50 % oder mehr
von der Fläche ab, die das Gebäude außen hergibt, wird angepasst. Gemessen wird die Grundfläche (Breite
mal Tiefe), nicht nur die Breite.

- **Raum größer als das Gebäude** (der häufige Fall): **das Gebäude außen vergrößern.** Räume, die
  der Autor schon im Einzelnen durchgesehen hat (alle Karten der Sammlung R001 bis R151: Maple Falls,
  Cedar Creek, Riverton, Lockport, London und die Wege dazwischen), werden **nicht verkleinert**
  (Autor, 12.11.2026). Bei noch nicht durchgesehenen Räumen ist Verkleinern oder Teilen erlaubt, das
  Vergrößern des Gebäudes bleibt die erste Wahl.
- **Gebäude größer als der Raum:** Türen (auch verschlossene) und Treppenhäuser zeigen weitere Räume
  an; so hatte der Autor es in R065 beschrieben.
- **Die Form geht vor die Größe** (Autor, 12.11.2026): Der Grundriss des Innenraums folgt dem
  Grundriss, den das Gebäudebild nahelegt. Nicht jedes Gebäude ist ein Rechteck: Anbau, Flügel,
  Vorbau, Turm, L- oder T-Form (Beispiel R151, Gasthaus zur Schleuse: außen ein liegendes T) zeigen
  sich innen als dieselbe Form. Vorgehen je Gebäude: das Außenbild ansehen, den Grundriss daraus
  ableiten (Lage der Flügel, Türen, Fenster), den Raum danach formen; erst dann die Fläche prüfen.
  Lässt sich die Form innen nicht herstellen, ohne einen durchgesehenen Raum zu zerstören, wird das
  Gebäudebild außen getauscht oder aus dem Baukasten passend gebaut.
- **Lage des Eingangs** stimmt immer überein, unabhängig von der Fläche.
- Der Gutachter hat bisher nur Breiten aus den Daten verglichen. Wenn es weitergeht, prüft er je
  Gebäude am Bild zuerst die Form, dann die Fläche.

## Innenraum größer als das Gebäude außen; Aufgänge im Katalog (13.11.2026)

Der Autor hat bestätigt: Außenbilder sind gestaucht (typisch 5 Türen breit statt 10), Innenräume
dürfen deshalb größer sein. Es gilt die Tabelle in den Kartenregeln 10.75 (klein bis 2,5-fach,
mittel bis 2-fach, groß bis 1,5-fach in der Breite); die 50-Prozent-Regel misst gegen den
Grundriss mal Faktor. Zu jedem mehrgeschossigen Gebäudebild steht im Katalog, ob Treppe,
Treppenhaus, Leiter oder Fahrstuhl passt und wo (Feld `aufgang`, Regel 10.76).

## Das Spiel steht für sich; Buchinhalt nur als gesammelte Seiten (13.11.2026)

Wunsch des Autors: Das Spiel soll ganz ohne das Buch funktionieren, weil es später vielleicht
einzeln erscheint. Deshalb gibt es keinen Knopf „Im Buch nachlesen“ und keine Dialoge, die auf das
Buch hinweisen oder zum Nachlesen dorthin schicken. Inhalt aus dem Buch darf vorkommen, etwa als
Buchseiten, die man sammelt und im Spiel liest, solange es zusammen unter 10 % des Buches bleibt
(bei rund 450 Seiten höchstens 45 Seiten). Das ergänzt die Entscheidung vom 10.11.2026. Folge für
die Routen-Ereignisse (Dokument 15, Abschnitt 1.2): Der Knopf entfällt, die Erklärung steht
vollständig im Ereignis; gesammelte Seiten zeigen ihren Inhalt selbst.

## Ton je Akt als eigenes Paket (13.11.2026)

Der Klangplan kommt auf etwa 120 MB. Der Autor ist einverstanden, dass der Ton von Akt 1 mit dem
Grundpaket kommt und alle weiteren Pakete nachgeladen werden.

## Karte „Schutzengel“: Ambrose hält den Zug auf (13.11.2026)

Die Karte gibt es schon im Plan (K4 in Dokument 11: für die nächsten fünf eigenen Züge fragt die
App einmal „Bist du sicher?“, wenn ein Zug zwei Bauern oder mehr verliert; Vergabe in Port
Delacroix, danach im Laden von Desert Springs). Wunsch des Autors: Nicht die App fragt, sondern
Ambrose springt mit einer Dialogzeile ein und hält den Zug auf („Das spielst du besser nicht.“),
mit oder ohne kurze Begründung; der Zug wird nicht ausgeführt, der Held zieht neu. Empfehlung des
Hauptchats, in Arbeit bei mittel-2: Maßstab ist der Verlust an Stellungsbewertung (etwa zwei
Bauerneinheiten gegenüber dem besten Zug, oder ein übersehenes Matt); als Begründung höchstens die
Art des Fehlers („Da hängt etwas.“, „Dein König.“), nie der bessere Zug; in Partien ohne Ambrose
(Finale) ist die Karte gesperrt. Dauer und Häufigkeit bleiben wie in Dokument 11.

## Abgabe des Vertikalschnitts als interaktive Weltkarte (13.11.2026)

Wunsch des Autors: Die überarbeiteten Karten von Akt 1 bekommt er wieder als Übersichtsseite wie
bei der letzten Durchsicht: Karten einzeln an- und ausschalten, die Übergänge zwischen den Karten
sehen, das Ganze verschieben und zoomen. Mit dieser Seite arbeitet er am besten. Sie entsteht aus
den gebauten Karten (Hintergründe gerendert) und wird unter derselben Adresse wie zuletzt
aktualisiert.

## Karteneditor für den Autor am Ende; Szenendateien bleiben die einzige Quelle (13.11.2026)

Wunsch des Autors: Damit er das Spiel später ohne KI-Hilfe pflegen kann, entsteht am Ende ein
Karteneditor, mit dem er vorhandene Karten mit den Assets ändern und neue bauen kann. Er wird jetzt
schon mitgedacht.

Bestand: Jede Karte hat bereits eine Infodatei, `inhalte/abenteuer/szenen/<karte>.json`. Sie enthält
das Raster (Wände, Böden, Wasser als Zeichen je Kachel), alle Objekte mit Kennung aus dem
Möbelkatalog (`inhalte/abenteuer/moebel/`, Bildpfad im privaten Paket), Feld, Versatz in Pixeln, „an
der Wand“ und Bedingung („wenn“), dazu Figuren, Auslöser und Belebung. Der Kartenbau
(`pipeline/abenteuer/kartenbau.py`) erzeugt daraus die Tiled-Karte für die App, `kartenbild` das
Hintergrundbild. Drehungen gibt es nicht als Feld; gedrehte Ansichten sind eigene Bilder im Katalog
(etwa `_quer`, `_laengs`).

Festlegung: Die Szenendateien bleiben die einzige Quelle jeder Karte. Niemand ändert die erzeugten
Tiled-Karten oder Bilder von Hand, sonst gehen Änderungen beim nächsten Bau verloren. Der Editor
liest und schreibt später genau diese Dateien und zeigt die Vorschau mit `kartenbild`; die Prüfungen
des Kartenbaus (Durchgänge, Überdeckung, Grundriss) laufen im Editor mit. Neue Felder in den
Szenendateien werden im Schema beschrieben, damit der Editor sie kennt. Bis dahin kann der Autor die
erzeugten Karten mit dem freien Programm Tiled ansehen.

## Musik: selbst gesetzt, mehrstimmig, höchstens 80 € (14.11.2026)

Der Autor hat die sechs Hörproben (Ambrose, Victor mit Konzernton, Mama, Held, Aha, Maple Falls)
gehört und für gut befunden. Er gibt höchstens 80 € für Musik aus, und erst nach dem Durchspielen,
weil sich erst dann zeigt, ob Menge und Stil passen. Die Musik bauen wir selbst (Noten, gerendert
mit freien Instrumenten). Hintergrundmusik ist mehrstimmig wie in vergleichbaren Spielen (Melodie,
Begleitung, Bass, je Ort leichtes Schlagwerk); ein Instrument allein nur an stillen Stellen.
Gekaufte Pakete höchstens für Orte mit Bandklang, wenn die eigene Probe dort nicht trägt.

## Musik vollständig selbst gesetzt (14.11.2026)

Auf Wunsch des Autors („bau die Musik soweit du kannst überall ein“) sind alle 150 Stücke der
Gesamtübersicht des Klangplans als Satzpläne gesetzt (`pipeline/abenteuer/ton/stuecke/`) und mit
gemeinfreien Aufnahmen gerendert (VCSL, VSCO 2 CE, FreePats; alle CC0). Ein Arrangeur macht aus
Akkordfolge, Melodie und Besetzung mehrstimmige Stücke mit Begleitmustern, Rhythmus, Pegel je Rolle
und nahtlosen Schleifen. Die Tondateien liegen privat (`musik/`, Akt 2 bis 4 in `musik/aktN`); die
Karten der Akte 2 bis 4 verweisen in `orte.json` auf ihre Ortsmusik nach dem Klangplan. Fehlende
Instrumente (Synthesizer, Akkordeon, Banjo, Waschbrett, Slide-Gitarre, Pauke) sind je Datei mit
ihrem Ersatz vermerkt. Offen im Klangplan: eigene Kennungen für die vollständigen Fassungen von
`held` (Kap. 39) und `nova` (Remis), den kurzen Hornton von `hale.springer` und den `abschaltton`;
Ereignisse innerhalb eines Stücks (Damenopfer in `ambrose.london`, Töne, die im Clubkampf von
Summit City wegfallen, Zeitmarken der Fernpartie) muss später die App steuern.

## Klang in der Hand des Hauptchats, Chaos-Prüfung, Brettstile (14.11.2026, abends)

Der Autor hat alles, was mit Klang zu tun hat (Musik, Geräusche, Pegel, Einsatz), vorerst
abgesegnet; Unstimmigkeiten meldet er beim Probedurchspielen. Die Hörseite der Musik (früher
RO13) ist damit erledigt; das Budget von höchstens 80 € für gekaufte Bandmusik bleibt und wird
erst nach dem Durchspielen ausgegeben.

Die Chaos-Prüfung der Gesamtsimulation (373 Läufe) fand acht Sackgassen; alle sind behoben
(Commit „Chaos-Spieler findet acht Sackgassen“). Die Nebenquest `riverton.zuschauen` bleibt
nachholbar: Tamsin bietet die Runde im Pinewood Camp noch einmal an. Ambroses Geist steht nach dem
Abschied (`abschiedGesehen`) nicht mehr im Zimmer; der Epilog startet über das Brett auf dem
Schreibtisch.

Brettstile: Der Autor hält alle zwölf Farbkombinationen für geeignet; Schiefer bekam auf seinen
Hinweis hellere Felder und fast schwarze Figuren mit Bronzekante. Er wünscht für alle Bretter und
Figurensätze eigene, schönere Fassungen aus Gemini (RO19); bis sie da sind, gilt der Pixelstil.

Geräusche von Freesound (RO17 erledigt): Der Autor hat Enten, zwei Besen, Radiorauschen, Falke,
Bison, Ölpumpe und Schulflur geladen, alle CC0; eingebaut im privaten Paket, Herkunft in
`spiel/klang/HERKUNFT.md`. Die Ölpumpe trägt das Windrad (näher als die alte Windmühle). Einen
Linienbus mit Druckluft und Falttür gab es nicht; Bus und Zapfsäule bleiben beim Ersatz.

Bedienung und Farben nach Dokument 30 umgesetzt: Farbsystem des Spiels (Navy, Creme, Pergament,
Gold, Grün, Blau, gedämpftes Rot) in allen Schachansichten des Abenteuers, Pixelknöpfe, Pixelify
Sans (OFL) für Überschriften. Hochkant Steuerkreuz rechts (Vorgabe) oder links, Leiste über dem
Steuerkreuz; quer feste Lage (Steuerkreuz links, Knöpfe rechts), Partie und Rätsel mit Brett links
in voller Höhe, auch auf Tablet und Desktop. Rätsel ohne Trainerkarte: Pergament, Ambrose in der
Sprechblase, Figurenreihe als Fortschritt. Zwölf Brettstile mit Pixelfiguren nach „Kiefer &
Kirsche“ (RhosGFX, CC0), Wahl über `brett` in begegnungen.json, sonst orte.json, sonst
„abgegriffen“; Erinnerungen in Sepia. In der Buch-App ändert sich nichts.

## Wirtschaft: vier Lernkarten in späten Läden (14.11.2026, nachts)

Die Wirtschaftsauswertung der Gesamtsimulation verfehlte „Rest am Ende höchstens 400“: Der sparsame
Spieler endete mit 625 Münzen, weil es nach Crossroads nichts mehr zu kaufen gab. Empfehlung nach
Regel 9, schon umgesetzt, Widerspruch genügt: Statt Belohnungen zu kürzen, verkaufen späte Läden
vier vorhandene Lernkarten (Taktikspürnase 120 im Foodtruck Silicon Bay, Turmregel 80 im Bergladen
Summit City, Planfinder 120 in der Raststätte Crossroads, Phasenblick 90 im Fanshop der Capital
Arena). Der sparsame Spieler endet jetzt mit 185 bis 215 Münzen; alle übrigen Ziele bleiben erfüllt.
Der Fanshop verkauft damit erstmals etwas mit Spielwirkung (Story-Bibel, Abschnitt 31 angepasst).
Begründung und Zahlen: `11_Karten_und_Gegenstaende.md`, Abschnitt 9.

## Finch-Jagd: Odette zählt Funde und nennt das nächste Versteck (14.11.2026, nachts)

Die Chaos-Prüfung (Startwert 3, Hochebene, N 1000) ließ die Finch-Jagd mit 14 von 15 Figuren hängen:
Die Figur in der Schule auf der Hochebene war nie gefunden, und Odettes Hinweis nannte nur „an den
Wegen, im Steinbruch, in der Sternwarte und auf der Pelikaninsel“ (Hochebene und Bayou fehlten).
Empfehlung nach Regel 9, schon umgesetzt, Widerspruch genügt: Odette nennt jetzt das Versteck der
ersten fehlenden Figur in der Reihenfolge der Reise und zählt die Funde des Spielstands statt des
Ink-Zählers `finchFiguren`, den ein Neuladen mitten im Fund-Dialog verlieren konnte. Die
Gesamtsimulation holt fehlende Stücke aller Sammelstränge vor der Rückkehr zu den Quests, wie ein
Mensch, der zurückgeht. Test: `pipeline/tests/test_abenteuer_finchjagd.py`.

## RO11: Lernkarten aus den Lektionen im Spiel, nicht mehr aus Buchkapiteln (15.11.2026)

Der Autor hat die Empfehlung angenommen: Das Spiel steht für sich (Entscheidung vom 13.11.2026),
deshalb schenkt es keine Lernkarten mehr für fertige Buchkapitel in der App. Jede der elf Lernkarten
gibt jetzt eine Figur nach der Lektion, in der ihr Werkzeug gelernt wird: Sam (Abzählen, nach den
Todsünden), Juno-Quest (Gefahrenradar, unverändert), Mama (Faktorenwaage, nach dem Damengambit), Theo
(Zielkompass), Nova (Was droht?), Batiste (Bauernkompass, unverändert), Lou (Planfinder), Tomás
(Taktikspürnase), Kit (Endspielkompass), Haraldsen (Turmregel), Ward nach Hastings 1895
(Phasenblick). Wer die Karte schon gekauft hat, bekommt keine zweite. Entfernt: Feld `kapitel` in
karten.json und Schema, `fertigeKapitel` in den Appdiensten, `mitLernkarten` und die Sätze
`karte.*.geschenkt`. Die vier Ladenkarten (Abschnitt 9 in Dokument 11) bleiben als zusätzlicher Weg.
Damit die Wirtschaftsziele halten (der sparsame Spieler hätte sonst 560 statt höchstens 400 Münzen
übrig), kosten acht späte Werkzeugkarten 20 bis 40 Münzen mehr, und das Elementarmatt liegt jetzt im
Fanshop der Capital Arena (130); Ergebnis 320 bis 350 Münzen, alle Ziele erfüllt. Die Dialogsätze der
Übergabe gelten nach Regel 9 als abgesegnet. Prüfung: `test_jede_karte_hat_einen_weg_ins_spiel` und
die Zeile „Hilfskarten ohne Weg“ der Gesamtsimulation. Einzelheiten: `11_Karten_und_Gegenstaende.md`,
Abschnitte 5 und 10.

## RO21: Silicon Bay ohne Schnee, Port Delacroix nass (15.11.2026)

Der Autor hat die Empfehlung angenommen: wie die Story-Bibel („Silicon Bay ohne Jahreszeit, Port
Delacroix nasser Winter“). Ohne `"jahreszeit": "winter"` sind jetzt die Altstadt von Silicon Bay,
die Glasbrücke, der Deich, Port Delacroix (beide Zustände) und, damit der Weg dazwischen stimmt, die
Pelikaninsel (Widerspruch genügt). In der Altstadt fehlen Schneemann und Schneewälle, an der
Glasbrücke der Matschsaum. Port Delacroix bekommt auf der Außenkarte das vorhandene Dauergeräusch
`klang/regen.m4a`. Eine Regen- oder Nässedarstellung im Bild gibt es noch nicht; Bildwunsch:
Regentropfen als Teilchen, Pfützen und nass glänzendes Pflaster, Raureif auf Glas in Silicon Bay.
Die Raststätte auf dem Weg von Ironwood bleibt im Winter (nahe Ironwood, „Abfahrt im Schnee“).
Szenen neu gebaut (kartenbau), Hintergründe im privaten Repository neu gezeichnet (kartenbild).

Funktionstests vom Hauptchat übernommen (Wunsch des Autors, 15.11.2026): N2605–N2615, N2617–N2619
und N2622–N2627 im Browser mit echter Grafik nachgespielt und bestanden; dabei behoben: Zurück aus
der Welt führte nach einer Partie oder Runde in die beendete Ansicht zurück (N2610), die
Ergebniskarte zeigte kurz „Gewonnen gegen !“ (N2608), ohne Namen stand „Dein Abenteuer wartet,
Du.“ (N2617). Beim Autor bleiben die Geschmacks- und iPhone-Punkte (N2629, N2631–N2634) sowie die
nur teilweise prüfbaren N2616, N2620, N2621, N2628, N2630.

## RO14: Jede Redezeile mit Stimmung; RO9 Nr. 4: der Name erst im Archiv; Sprachprüfung (15.11.2026)

**RO14 erledigt** (Wunsch vom 14.11.2026, Empfehlung umgesetzt): Alle Redezeilen der Dialoge tragen
jetzt ein `#stimmung`, der Erzähler keins. Beim Auftrag fehlte sie noch an 121 Zeilen (die anderen
hatten frühere Runden schon versehen); vergeben nach Inhalt, meist `neutral` für Ansagen und
Auskünfte (Turnierleiterin, Wegbeschreibungen, der Greifarm), `laechelt` für freundliche Sätze,
`nachdenklich`/`ernst`, `ueberrascht` für kurze Fragen („Mister?“, „Karten?“), Ambrose in London
`jung`. Die Zuordnung zu den sechs Feldern des Porträtblatts steht in
`inhalte/abenteuer/portraetblatt.json` (dort zwei doppelte Schlüssel entfernt). Prüfung:
`test_jede_redezeile_hat_eine_stimmung` in `pipeline/tests/test_abenteuer_stimmungen.py`.

**RO9 Nr. 4** (Roman, Kapitel 12): Ambrose nennt den Helden erst im Archiv von Cedar Creek beim
Namen, vorher „Kind“ oder „Lehrling“. Die Dialoge waren schon so gebaut (`ambroseNenntNamen`, Knoten
`cedar-creek-archiv.name_im_archiv`); die Regel steht jetzt in der Story-Bibel (5.2) und wird von
`pipeline/tests/test_abenteuer_ambrose_name.py` geprüft: ohne Compiler jede Ambrose-Zeile mit
`{held}` in den Dialogen von Maple Falls, dem Weg, Cedar Creek und dem Kürbishof, mit dem
Ink-Compiler jeder Knoten dieser Dialoge mit sechs zufälligen Wahlfolgen. Die Erinnerung in London
(Akt 2) darf den Namen sagen.

**Sprachprüfung** `python -m pipeline.abenteuer.sprache` (Test `test_abenteuer_sprache.py`):
gerade und unpaarige Anführungszeichen, Bindestrich statt Gedankenstrich, drei Punkte statt …,
doppelte Leerzeichen und Leerzeichen vor Satzzeichen, Apostroph, großes „Du“ mitten im Satz,
doppelte Wörter, Figurennamen ohne Akzent (Tomas statt Tomás). Mit `--woerterbuch` (pyspellchecker,
MIT, per pip, nicht in den Abhängigkeiten) zeigt sie seltene unbekannte Wörter zum Durchsehen.
Befund beim ersten Lauf: Zeichensetzung, Anrede, Zahlen und Namen waren schon einheitlich; der
Wörterbuchlauf fand keine Tippfehler (nur Umgangssprache, Komposita, englische Wörter in den
Passantensätzen). Einziger Fund: Der Apostroph stand fünfmal als ’ und sonst (53-mal, auch in der
App) als '. Vereinheitlicht auf ' (Tomás', Dex', Probier's, Pops', d'Échecs); Widerspruch genügt,
dann wird die Regel auf ’ umgestellt und alle 58 Stellen getauscht.

## Karteneditor für den Autor (16.11.2026)

Der Autor möchte kleine Platzierungsfehler selbst beheben. Der Editor läuft offline per Doppelklick
im Browser (Chrome oder Edge am PC). Sein Paket mit den Bildern liegt nur im privaten Repository,
weil lizenzierte Bilder (LimeZu) nicht als offene Bibliothek ins Netz dürfen. Änderungen kommen als
Datei zurück (`editor/rueck/`), `pipeline.abenteuer.editorrueck` schreibt sie in die Szenen, baut
die Karten und berichtet je Karte, was sich geändert hat. Daraus entstehen neue Prüfregeln. Neue
optionale Objektfelder: `drehung` (0/90/180/270), `spiegeln`, `massstab`, `ebene` (verschiebt die
berechnete Tiefe, statt sie fest zu setzen, damit Figuren weiter davor oder dahinter stehen).
Mehrfachauswahl mit Strg und Duplizieren als Gruppe auf Wunsch des Autors.

## RO32: Regeln aus den Editoränderungen des Autors (16.11.2026, abends)

Der Autor hat die Vorschläge aus seinen Kartenänderungen (Karteneditor 1.6, Maple Falls) abgesegnet;
alle stehen in KARTENREGELN mit dem Vermerk „(Autor, 16.11.2026)“:

- **10.89 Treppenloch aus Bildern:** Loch im Raster, Ausschnitt der unteren Treppe mit 25 %
  Deckkraft, Geländer an den Seiten ohne Wand und ohne Zugang, Auslöser auf der Zugangsreihe,
  Ankunft davor. Umgebaut: Bibliothek Cedar Creek (drei Fassungen, Kellertreppe); Zimmer und
  Dachboden in Maple Falls hatte der Autor selbst so gebaut. Prüfung `treppenloch.py`.
- **10.79 Uhr hinter dem Brett:** Das Brett liegt mittig, die Uhr dahinter darf über die
  Hinterkante ragen (bisher Ausnahme in `tischlage.py`, jetzt Regel).
- **10.90 Kollision gehört dem Möbel:** Ersatzlösungen mit dem Pinsel in Maple Falls zurückgebaut;
  sperrende Bodenkacheln sind ein Hinweis.
- **10.91 Frisches Essen nur mit Gast:** Diner abgeräumt (benutzter Teller `mf16TellerBenutzt`),
  Prüfung `gedeck.py`.
- **10.92 Türen in Menschengröße:** Prüfung `tuergroesse.py` mit gemessenen Türen; Villen und
  Ladenfassaden mit Glastür sind zu klein, die Entscheidung über den Umbau ist RO33.
- **Spielstart** bleibt auf dem Dachboden oben am Treppenloch (2, 9): Der Held trägt die Kiste
  hinauf (Roman Kap. 1, „Bring die hier hoch zu den anderen“). Die Beschreibungen von Wohnzimmer,
  Zimmer und Dachboden nennen jetzt die neue Lage von Treppen, Löchern und Kartons.

## Variante B: Karte dreifach, Figuren zweifach (Wunsch des Autors, 16.11.2026)

Die PixelLab-Figuren (Rahmen 32 × 32, bis etwa 30 px hoch) waren größer als die Türen der
Grafiksätze; die behelfsweise Verkleinerung auf 80 % verlor Figurenpixel. Jetzt erscheint ein
Kartenpixel mit drei, ein Figurenpixel mit zwei Bildschirmpixeln: Das Spielbild hat volle
Auflösung, die Kamera vergrößert mit 3, die Figuren stehen mit 2/3 in der Welt
(`app/src/abenteuer/oberwelt/weltmassstab.ts`). Das entspricht „Welt mit 150 %, Kamera mal 2“,
rechnet aber weiter in Kartenpixeln, sodass Karten, Kollision, Wege, Szenen und Editor unverändert
bleiben. Im Verhältnis zur Karte ist der Held 11⅓ × 20 Pixel groß; `tuergroesse.py` (Regel 10.92)
prüft mit diesem Maß. Noch zu klein: Villen in Maple Falls (Tür 19 hoch, nötig 1,05) sowie Diner
und Waschsalon mit Glastür (17 hoch, nötig 1,18).

## RO33 und RO36: Türen in Figurgröße, Pavillon offen (Antwort des Autors, 17.11.2026 morgens)

- **RO33:** Alle Gebäude haben Türen in Figurgröße (Regel 10.92, Figur 11⅓ × 20 Kartenpixel nach
  Variante B); dafür sind 16 Gebäudebilder mit Maßstab 1,1 bis 1,25 gezeichnet, Nachbarn gerückt,
  Kollision und Türangaben rechnen den Maßstab mit (`objektmassstab.py`). Einzige Ausnahme ist das
  Diner in Maple Falls: Der Plattenweg zwischen Diner und Schule (Wunsch des Autors, Runde 8) geht
  vor, die Tür bleibt etwas niedrig; `tuergroesse` meldet sie weiter als Hinweis. Vom Autor so
  bestätigt.
- **RO36:** Slicks Club im Pavillon Riverton wird innen ein offener Pavillon mit Geländer und Blick
  auf den Fluss statt eines Holzsaals mit Wänden; außen bleibt der offene Achteckpavillon (Maßstab
  1,375). Vom Autor bestätigt, Umsetzung durch den Nebenchat mittel-2.

## Eigenes Wiki für das Spiel (17.11.2026)

Wunsch des Autors: ein paralleles Wiki für das Schach-Abenteuer auf derselben Plattform wie das
Wiki der Schach-App, mit Umschalter „Schach-App / Spiel“ im Dashboard, aber nicht ineinander
gewoben. Umsetzung: Der Worker speichert jede Seite mit Wiki-Kennung („app“ oder „spiel“), eine
Sendung ersetzt nur ihr Wiki. `pipeline/wiki_spiel.py` baut die Seiten des Spiels aus
`docs/spiel/` (Überblick, Story-Bibel nur mit Kern und Szenentiteln, Welt, Regelwerk, Kartenregeln,
Karteneditor, Entscheidungen, Fortschritt) und dem Code (Begriffe, Codeführer in
`docs/spiel/codefuehrer/`, Module aus den Dateiköpfen von `app/src/abenteuer/`, Werkzeuge aus
`pipeline/abenteuer/`). Romantexte (`docs/spiel/roman/`) und Buchbefunde kommen nie hinein.

## Kurze Partieformen und Stellungsvorrat (Wunsch des Autors, 17.11.2026)

Nicht jede Begegnung ist eine ganze Partie. Neue Formate in `begegnungen.json` (Regelwerk R13a bis
R13c): `endspiel` (gewinnen oder Remis halten), `vorteil` (aus ausgeglichener Stellung mindestens
+1,0 in N Zügen) und die Startstellung `eroeffnung` (fremde Eröffnung, danach ganze Partie oder
Vorteil). Jede kurze Form endet nach ihren Zügen; die Engine bewertet mit Tiefe 12. Ein erzählter
Einstieg (`erzaehlung`: vorher, Verlauf, nachher je Ausgang) steht über der Kartenleiste. Eingesetzt
bei Dime, Schiffskoch, Kreideblitz, Kreidenacht 1 und Sol; drei von sieben ganzen Straßenpartien
sind jetzt kurz. Zusatz des Autors: Stellungen aus Partien Bot gegen Bot. `stellungsvorrat` lässt
dafür Stockfish auf ähnlichen Stufen gegeneinander spielen und nimmt Stellungen, deren Bewertung
zum Format passt (160 Stellungen); die Startstellung `vorrat` zieht daraus ohne Wiederholung. Die
App-Bots selbst (Fehlerprofile, Maia) laufen nur in der App, deshalb Stockfish auf Stufen.
Prüfung: `python -m pipeline.abenteuer.kurzformate`.

## Erinnerungen nach dem Abschied (17.11.2026, Widerspruch genügt)

Nach Ambroses Abschied bleiben die Erinnerungen und Fundstücke (Archiv, Museum, Hütte) zugänglich,
aber ohne seine Stimme: Ein Abschnitt `allein` bietet „Die Partie nachspielen“ oder Weitergehen;
in den Erinnerungsszenen spricht der junge Ambrose als „die Stimme kommt aus dir“. Geprüft mit
`ambrose-danach.cjs` (0 Funde bei drei Spielertypen).

## Wegsperren: Testteam von Perfect Move (Idee des Autors, 17.11.2026)

Drei Sperren S15 bis S17 an Übergängen zu Beginn von Akt 2, 3 und 4 (Zedernwald, Raststätte,
Diner), nur bis zur ersten Ankunft in der nächsten Stadt. Gegner sind drei Jugendliche eines
Testteams von Perfect Move (Bezug zu ZERO), mit kurzen Formaten statt ganzer Partie. Bei S15 und
S16 öffnet Sieg oder Remis dauerhaft; bei S17 (Endspiel gewinnen, Start etwa +3) seit 18.11.
nur der Sieg, ein Remis zählt dort als Fehlversuch. Der dritte gewertete Fehlversuch öffnet
überall (Notausgang, damit niemand festhängt); Abbruch zählt nicht. Stärke gemessen
(`docs/spiel/auftraege/wegsperren_staerke_18-11.md`): Versätze 260, 380, 560 bleiben, Zoes
Abschlag im Endspiel entfällt; Maia schwieg in Partien aus Buchstellungen die ersten Züge
(Halbzug aus der FEN-Zugnummer), behoben. Bogen bis zum Seitenwechsel in Akt 4. Konzept und Stand:
`docs/spiel/32_Wegsperren.md`; offene Fragen in RO39.

## Browserprüfung der Wegsperren: Kollision, Rahmen, Schrift, Meldungen (18.11.2026 früh)

- **Kollision stehender Figuren nur auf der Fußkachel:** Bisher sperrte jede Figur auch die
  Kachel über sich (Körper aufs ganze Bild), das nahm schmalen Wegen eine Reihe. Sitzende sperren
  Fußkachel und Sitzpunkt, damit der Held nicht in ihnen steht. `kopfkachel` meldet neu begehbare
  Kacheln je Szene; sechs neu erreichbare Ecken sind mit „sperren“ geschlossen.
- **Dialograhmen beim ersten Laden** des Pakets fehlte (freigegebene Bildadressen); behoben.
- **Leerer Dialog** wechselt sofort, ohne dass die Bedienknöpfe kurz verschwinden.
- **Großes Z in Pixelify Sans** sah aus wie eine 2 („2oe“); die Glyphe ist im Raster der Schrift
  neu gezeichnet (OFL 1.1 erlaubt Änderungen, vermerkt in `docs/LIZENZEN.md`).
- **Meldungen wie „Neu im Tagebuch“** warten bis nach dem Dialog und kommen nacheinander.

## Maia ist Pflicht im Spiel, Gegner spielen menschlich (Wunsch des Autors, 18.11.2026)

Die Gegner des Abenteuers spielen über die Bots der App: Stufe je Phase, Fehlerarten mit
Gewichten, Stil, Eröffnung wie Menschen ihrer Stärke, dazu Maia (`partiestart.ts`). Nur Kade
(ZERO-gestützt) ist absichtlich „nicht menschlich“. Neu: Maia gehört zum Spiel. „Spiel
herunterladen“ lädt das Maia-Paket mit, wenn es noch nicht auf dem Gerät ist; ein Spielpaket ohne
Maia gilt als „fehlt“, und im Spiel spielt Maia unabhängig vom Schalter in den App-Einstellungen
mit (`anbindung/maiapflicht.ts`). In der Schach-App bleibt Maia freiwillig. Der Stellungsvorrat
(bisher aus Partien Stockfish gegen Stockfish auf Stufen) wird mit den App-Bots neu erzeugt
(Auftrag an mittel-3). Ohne Netz startet ein vorhandenes Spiel auch ohne Maia (Empfehlung,
18.11.2026), damit niemand vor einem gesperrten Spiel steht; mit Netz bietet die Startkarte das
Laden wieder an.

## Statisten sind Hindernisse, Übergänge im Stand, kurze Partien zu nach dem Ende (18.11.2026)

Browserprüfung der Sperren S16 und S17 mit echt gespielten kurzen Partien (Fable):

- **Statisten und sperrende Tiere** waren seit dem 10.11. durchlaufbar (Sperre endete zwei Pixel
  vor dem Anstoßen); jetzt echte Hindernisse. Zwei so versperrte Durchlässe geräumt (Londoner
  Kaffeehaus, Spielplatz Maple Falls); `figurensperre` prüft dauerhaft, dass Auslöser, Figuren und
  Statisten mit Satz erreichbar bleiben.
- **Übergang nach einer Partie** reagierte erst nach Schritt zurück; jetzt zählt der Schritt in
  den Durchgang nach einer Drittelsekunde Stillstand (alle Übergänge).
- **Kurze Partie:** Während der Schlusswertung ist das Brett zu (vorher zwei Halbzüge zu viel).
- **Sitzende auf Möbeln** sperren auch die Kachel darüber.
- **Slick auf der Bank** (R102) und vier Schüler der Akademie haben je einen Satz (Slick als
  Selbstgespräch); vorher stumm. Widerspruch genügt.

### Figurengröße (Entscheidung des Autors, 20.11.2026, Vergleichsseite Fassung 2)

- **Innen:** Alle PixelLab-Figuren (Held, Personen, Statisten) werden ×1,33 gezeichnet. Die Möbel
  bleiben, wie sie sind; die Räume neu zu gestalten wäre zu viel Aufwand. Bis ×1,5 wird die
  Vorlage nur verkleinert, also bleibt die Figur scharf. Wäre eine trotzdem matschig, wird sie in
  PixelLab neu erstellt.
- **Außen:** Die Gegenstände kommen auf den Maßstab der jetzigen Figur (alle fünf Vorschaukarten
  bejaht, deshalb auf allen Außenkarten). Gebäude und Türen bleiben.
- Umsetzung: mittel-1.

### Spieluhr und Tagesabläufe (Entscheidung des Autors, 22.11.2026)

- Eigene Spieluhr statt echter Zeit: ein Spieltag = 2 echte Stunden (Morgen 6–9 Uhr 15 min, Tag
  9–18 Uhr 50 min, Abend 18–21 Uhr 15 min, Nacht 21–6 Uhr 40 min). Sie läuft nur in freier
  Oberwelt. Warten über das Menü (bis Morgen, Mittag, Abend, Nacht), Bänke („Ausruhen“) und das
  Bett des Helden. Szenen mit eigener Zeit setzen die Uhr. Tönung der Außenkarten nach Uhr, Nachtfassungen der Ortsthemen.
- Tagesabläufe der Figuren: Arbeit, Freizeit, Schlaf mit je ein bis zwei Orten. Schlaf 3 Spielstunden,
  versetzt (höchstens ein Drittel einer Stadt zugleich); ohne Zuhause unsichtbar, mit Zuhause im
  Bett. Wechsel nur beim Kartenwechsel. Ohne Schlaf: Ambrose, Roboter, alle, die man zum
  Weiterkommen braucht.
- Die Geschichte geht vor: Wer für den aktuellen Questschritt gebraucht wird, steht wach am Questort.
- Umsetzung: mittel-1 (Uhr, Warten, Tönung), mittel-2 (Abläufe, Prüfung `tagesablauf`, Seite).

### Einprägsame Ortsthemen in Spuren (Entscheidung des Autors, 22.11.2026)

- Nach der Hörprobe („Die Melodien sind alle super, gerne so einbauen“): Alle Orte bekommen
  einprägsame Ortsthemen nach Klangplan A0 (Kopf von 2 Takten, singbar, Frage und Antwort), mit
  Tag- und Nachtfassung, je Akt ein Kampfthema aus dem Kopf des Akts.
- Drei Spuren je Stück (Grund, Melodie, Zusatz): Musiker in der Nähe, Nacht/innen, Ausdünnen nach
  2–3 Schleifen und Steigerung je Sieg verändern die Musik.
- Gleichmäßige Lautheit (A0.6) für alle Musik, geprüft mit `ton/lautheit.py`.
- Umsetzung: mittel-4 (Stücke je Akt, Akt 1 zuerst), mittel-3 (Wiedergabe in Spuren).

### Vertrieb: kostenlos in der App, Spiel einzeln im Store (Entscheidung des Autors, 26.11.2026)

- Das Schach-Abenteuer bleibt vollständig kostenlos als Zusatzpaket der Schach-App
  (schach-von-grund-auf.com, Zugang über den QR-Code im Buch). Weitergeben der Seite ist
  erwünscht: Wer die App lädt, erfährt vom Buch.
- Später zusätzlich in den Stores, zuerst Google Play als Testphase, danach App Store:
  - die Schach-App kostenlos, ohne das Spiel;
  - das Spiel als eigene, kostenpflichtige Fassung, unabhängig von der App.
- Bau der Spielfassung (Empfehlung des Autors): das Gesamtpaket unverändert einpacken und nur die
  Oberfläche der Schach-App ausblenden, sodass die App direkt ins Spiel startet. Grund: Nichts aus
  dem Code herausschneiden, damit keine neuen Fehler entstehen. Erst, wenn alles fertig ist.
- Vorher zu klären (Einschätzung des Haupt-Chats, keine Rechtsberatung): Lizenz des Winterwalds
  (Maru, keine Lizenz gefunden: nachfragen oder ersetzen), Geräusche aus Freesound und OpenGameArt
  Datei für Datei (kein CC BY-NC), PixelLab-Abo mit kommerziellen Rechten, GPL-Pflichten
  (Quelltext öffentlich, Lizenzseite, eigene Lizenzbedingungen im App Store wegen Stockfish und
  Fairy-Stockfish). Technik: Android als Capacitor- oder TWA-Paket, iOS mit Capacitor.

### Antworten zu Mappe 17 (Entscheidung des Autors, 26.11.2026)

- Alle offenen Rückfragen bestätigt („ok“), auch die schon umgesetzten mit „Widerspruch genügt“.
  Damit gelten die dort beschriebenen Entscheidungen; die Punkte sind aus
  `docs/AUFGABEN_AUTOR.md` gelöscht.
- RO41 (Opus statt AAC): Der Autor hat das neueste iOS (ab 17.4 spielt Safari Opus). Empfehlung
  umsetzen: Musik und Geräusche auf Opus umstellen, nach einer kurzen Hörprobe AAC gegen Opus;
  bis dahin bleibt AAC. Auf älteren Geräten der Testleser bliebe Opus stumm, deshalb vorher
  einen Rückfall auf AAC prüfen.
- RO52 und RO54 (Bildaufträge Mappe 15 und 16b): ok; die Bilder erzeugt der Autor noch, die
  Punkte bleiben bis dahin offen.
- DB4 (Mailversand) und Q2-1 bleiben offen.
- Bestätigt (Wortlaut der Punkte in `docs/AUFGABEN_AUTOR.md` vor dem Commit dieses Eintrags):
  - DB2: Turnstile vorerst nicht eintragen: Empfehlung: Den Turnstile-Secret-Key noch nicht
  - DB3: Aufbewahrung: Meldungen löscht der Worker spätestens zwölf Monate nach Eingang
  - RO1: Roman zu Akt 1 lesen (Schach-Abenteuer): Die Geschichte von Akt 1 steht jetzt als
  - RO2: Erzählform: Der Roman ist in der Ich-Form geschrieben, damit Name und Geschlecht
  - RO3: Zu Fuß nach Cedar Creek: Im Roman gehen der Held und Juno am Freitag zu Fuß am
  - RO4: Eigenes Zimmer für den Helden: Die neue Nachtszene (der Geist fragt nach der
  - RO5: Mehr Geschichte je Akt: Bisher war in Akt 1 nur etwa ein Fünftel der Spielzeit
  - RO6: Mamas Partie in Ironwood: Im Roman zu Akt 2 entsteht in Mamas Partie noch einmal
  - RO7: Roman zu Akt 2 lesen: 13 Kapitel (17 bis 29), rund 13 500 Wörter, in
  - RO8: Roman zu Akt 3 und 4 lesen: Der Roman ist für alle vier Akte fertig (66 Kapitel,
  - RO9: Entscheidungen, die der Roman getroffen hat: (a) Juno weiß ab Akt 3 vom Geist,
  - RO15: Karten als echte Karten mit Motiv: Der Kartenfächer ist gebaut, und alle 40
  - RO19: Bretter und Figuren in Gemini (Datei „6_Gemini_Bretter_und_Figuren.html“ mit
  - RO20: Nebenquest „Zuschauen“ in Riverton nicht mehr verpassbar: Wer Tamsins Angebot hört,
  - RO23: Entscheidungen der Nacht (schon umgesetzt, Widerspruch genügt): Späte Läden
  - RO24: Vor der Veröffentlichung (Recherche vom 15.11.2026, Rechtliches bitte fachlich
  - RO25: Zur Revision: Entscheidungen vom 15.11.2026 (alle umgesetzt, Widerspruch genügt)
  - RO26: Zur Revision: Einstieg für Kinder (Spieltest als 11-jähriges Kind, 15.11.2026, alles
  - RO28: Zur Revision: deine 31 Kartennotizen zu Maple Falls und Cedar Creek (16.11.2026,
  - RO29: Zur Revision: dieselben Regeln in allen Orten, Bergstation mit Plattform (16.11.2026,
  - RO30: Zur Revision: Musik lädt später, Geräusche als Text (16.11.2026, umgesetzt,
  - RO31: Zur Revision: Laufhilfe des Helden (16.11.2026, umgesetzt, Widerspruch genügt)
  - RO34: Kartendurchsicht Akt 2 bis 4 (16.11.2026 nachts, Widerspruch genügt): Ein Helfer hat
  - RO35: Nachtrunde 16./17.11. mit den Nebenchats (umgesetzt, Widerspruch genügt)
  - RO38: Dialogprüfung aller Akte (17.11.2026, umgesetzt, Widerspruch genügt): Vier Chats haben
  - RO39: Wegsperren und kurze Partien (17.11.2026 nachts, umgesetzt, Widerspruch genügt)
  - RO40: Zielhinweis bei fünf Schritten der Hauptgeschichte (19.11.2026, umgesetzt,
  - RO42: Spiel für Leser sichtbar machen? (20.11.2026, erst beim Schritt nach main)
  - RO43: Vier Innentüren kleiner als die größere Figur (20.11.2026)
  - RO45: Mira und Big Joe sitzen jetzt anders als im Roman (21.11.2026)
  - RO47: Kira „kommt vom Bus gerannt“, aber auf der Hochebene steht kein Bus (21.11.2026)
  - RO49: Kleine Folgen von Uhr und Geräuschen (22.11.2026, umgesetzt, Widerspruch genügt)
  - RO50: Größe des Hundes (23.11.2026)
  - RO53: Kartenblick: acht Entscheidungen (24.11.2026, umgesetzt oder beauftragt, Widerspruch genügt)
  - RO55: Ambrose als Begleiter: wie oft (24.11.2026, umgesetzt, Widerspruch genügt)

### Hauptfiguren sprechen den Helden an (Wunsch des Autors, 25.11.2026, umgesetzt, Widerspruch genügt)

- Warum: Draußen lief man an der Figur vorbei, die die Geschichte gerade braucht, oder sprach jede
  Figur an, bis man die richtige fand. Jetzt geht die Figur des laufenden Hauptquestschritts auf
  den Helden zu und spricht ihn an, wenn er vor ihr vorbeigeht.
- Wer: nur die Zielfigur des laufenden Schritts einer Hauptquest, wie der Zielpfeil sie findet
  (mit `umwege`), unabhängig davon, welche Quest im Tagebuch verfolgt wird. Zwischen zwei
  Hauptquests das Ziel aus „Was jetzt?“ (Juno an der Bushaltestelle, der Coach im Clubraum). Nie
  Nebenquests, Statisten oder Dinge. Abschaltbar je Schritt mit `ansprechen: false` und
  `ansprechenGrund` in quests.json.
- Wann: Der Held betritt ein Feld 1 bis 3 Felder vor der Figur in ihrer Blickrichtung, höchstens 1
  seitlich daneben, mit freier Sicht (Sperrkarte) und einem Weg zu Fuß. Höchstens einmal je
  Questschritt und Figur (Spielstand `ansprachen`). Nicht in den ersten 2 Sekunden nach einem
  Kartenwechsel, nicht bei offenem Dialog, Fenster, Menü, Meldung oder Warten, nicht in
  Erinnerungen, nicht, wenn der Held rennt und schon direkt vor ihr ist.
- Wie: Die Steuerung hält an, ein „!“ steht kurz über der Figur, sie geht über einen geführten Weg
  auf ein Nachbarfeld des Helden (bis 6 Schritte, sonst dreht sie sich nur), beide schauen sich
  an, und es beginnt derselbe Dialog wie beim Ansprechen mit dem Aktionsknopf. Danach bleibt sie
  dort, bis die Karte neu geladen wird; ihr Aktionsfeld rückt mit. Sitzende stehen nicht auf.
- Ink: Die Variable `angesprochen` ist wahr, wenn die Figur angefangen hat. Vier erste Zeilen
  haben eine zweite Fassung dafür (Juno an der Bushaltestelle, Big Joe in der Kantine, Nova in der
  Akademie, Kit in der Hütte); Sam bleibt, weil er sitzt.
- Prüfungen: `pipeline.abenteuer.ansprechziel` (Zielfigur steht auf ihrer Karte und ist
  erreichbar, Dauertest „0 Befunde“) und `pipeline.abenteuer.ansprechzeile` (erste Zeilen, die das
  Ansprechen durch den Helden voraussetzen, Dauertest „0 offen“).

### Zeichentiefe und Tiere (Befunde des Autors, 25.11.2026, umgesetzt, Widerspruch genügt)

- Steht der Held neben einem festen Möbel (Zaun, Hauswand mit Kollision), wird er über ihm
  gezeichnet, nur hinter ihm darunter (oberwelt/heldtiefe.ts; nur heben, nie senken; Bäume wie
  bisher). Warum: In schmalen Lücken deckten Zaunpfahl und Schulwand die halbe Figur.
- Tiere am Boden betreten keine Felder mit Menschen, Tieren, Sitzen und Betten, lassen sich mit
  „Verscheuchen“ vertreiben und weichen nach einer Sekunde Drängen aus; eingeklemmt lassen sie den
  Helden durch (oberwelt/tierweg.ts). Warum: Tiere saßen Figuren auf dem Schoß, und mit Kollision
  darf kein Tier einen Weg versperren.

### Schiffskoch mit hoher Leinwand 32 × 48 (Wunsch des Autors, 25.11.2026)

- Warum: Der Autor hat den Schiffskoch in PixelLab neu auf 32 × 48 erzeugt, weil die Mütze auf
  32 × 32 oben abgeschnitten war. Bisher nahmen Import, Bogenbau und App nur Rahmen von 32 × 32.
- Eine Ausnahme nur für den Koch, keine allgemeine Umstellung: Die Rahmenhöhe ist eine optionale
  Angabe je Figur (Leinwand in metadata.json; der Import schreibt sie nur, wenn das Südbild höher
  als breit ist), ohne Angabe gilt 32. Die Breite bleibt 32, die Füße stehen zwei Pixel über dem
  unteren Rand wie bisher, der Kopf ragt nach oben hinaus; Fußpunkt, Körper (nur die Fußkachel),
  Zeichentiefe, Sitz- und Liegebilder richten sich nach der Fußzeile. Die App erfährt die Höhe aus
  dem Paketindex `figuren32/rahmenhoehen.json` (nur Figuren über 32).
- Größe: kein Angleichen über den Höhenfaktor. Kopf und Körper des Kochs sind so hoch wie bei den
  anderen, nur die Mütze ragt höher; er bekommt Faktor 1 (`OHNE_FAKTOR` in pixellabtabelle.py,
  mit Grund) und darf mit Mütze höher sein als alle anderen.
- Alles andere bleibt byte-gleich (Vergleich alter und neuer Bogenbau an sieben künstlichen
  Exporten: Erwachsene, Kind 24, Sitzen, Rennen, Zustände, weitere Standbilder).

### Lage- und Handlungsangaben im Dialog (Befund des Autors, 25.11.2026, umgesetzt, Widerspruch genügt)

- Lage- und Handlungsangaben im Dialog (versperrt den Weg, an der Tür, hinter dem Tresen, sitzt,
  unter dem Arm) prüft pipeline/abenteuer/lageangabe.py gegen Karte und Tagesablauf der
  anwesenden Figur. Behoben wird über die Karte, wenn die Szene davon lebt (Nia halb auf der
  Landstraße, der Weg bleibt frei), sonst über den Text; sonst steht der Fall mit Grund in
  lageangabe_geprueft.py (Bildwünsche, Sitzplätze; Obergrenze, die nur sinkt).
- Belohnung für Kira und Sol nach Dokument 10 (Münzen, Funde, keine Nadeln); Falke und Bison und
  Drache auch am Varianten-Tisch in Crossroads.

### Tiere und Sitzen, Arbeit am Platz (Befunde des Autors, 25.11.2026 abends, umgesetzt, Widerspruch genügt)

- Vögel gelten im Sitzen wie Tiere am Boden und landen nie auf Menschen oder Sitzen; Schwimmer
  einer Schar bleiben auf dem Schwimmweg und verlassen das Wasser nicht; Gullys liegen nur am Rand
  ihres Belags; Sitzmöbel blicken so, wie sie auf der Karte liegen (gespiegelt, gedreht), und
  Sitzende sitzen auf der Sitzfläche vor der Lehne und zwischen den Armlehnen.
- Erste Zeilen, die eine Figur bei der Arbeit an ihrem Platz zeigen, bekommen bei ansprechenden
  Figuren eine Fassung {angesprochen}; ansprechzeile.py findet sie (Drechslerei).

### Porträts, Anwesenheit, Begleiter (Befunde des Autors, 25.11.2026, umgesetzt, Widerspruch genügt)

- Bilder des Pakets gelten bis zur nächsten Änderung am Paket (paket/paketmerker.ts), weil die App
  nach jeder Partie eine neue Version gleich nachlädt; vorher fehlten danach Porträts.
- Wer im Dialog spricht oder im Text vorkommt, steht auf der Karte, kommt als Begleiter mit
  (Dialogvariable `begleiter`), oder die Szene wechselt dorthin; das prüft
  pipeline/abenteuer/anwesenheit.py mit einer Obergrenze, die nur sinkt.
- Sprecher ohne Porträtblatt zeigen ein Ersatzporträt aus der eigenen Figur
  (skripte/ersatzportraets.mjs).

### Joystick statt Steuerkreuz (Wunsch des Autors, 26.11.2026, umgesetzt, Widerspruch genügt)

- Der Held läuft in acht Richtungen mit gleichem Tempo und rutscht an Wänden entlang. Gesteuert
  wird er mit einem festen Joystick, hoch nach Wahl rechts oder links, quer links; Totzone 15 %,
  Rennen ab 80 % Ausschlag. Fest statt schwebend, weil Kamera, Hinweise und Knöpfe mit festen
  Bedienflächen rechnen und Kinder einen sichtbaren Joystick sofort verstehen.
- Für Ansprechen und Auslöser zählt weiter die vorherrschende Hauptrichtung. Schrägbilder haben
  Held, Heldin, Juno und Mama (Lieferung des Autors), alle anderen Figuren bleiben vierrichtig.
  Tagebuch und Menü stehen unten links.

### Zeitbasis der Oberwelt (Befund des Autors, 26.11.2026: Zeitlupe nach dem Kartenwechsel)

- Phaser gibt der Welt ab dem ersten Bild eines Spiels die echte Zeit (fps.panicMax 0,
  oberwelt/zeitbasis.ts). Vorher begrenzte es die ersten 120 Bilder auf 16,7 ms, und weil jede
  Karte ein neues Spiel startet, lief jede Karte am Anfang in Zeitlupe.
- Vorladen der Nachbarkarten bleibt vorerst aus: Daten und Bilddateien kommen schon aus dem
  Speicher, das Hochladen der Texturen gilt je Phaser-Spiel; es lohnt erst, wenn ein Phaser-Spiel
  über alle Karten bestehen bleibt (eigenes Paket, empfohlen).

  27.11.2026 (Wunsch des Autors): Das Abenteuer hat beliebig viele Spielstände und ein Hauptmenü (Fortsetzen, Neues Spiel, Laden, Löschen mit Rückfrage, Einstellungen, Zurück zur App). Der gespielte Stand bleibt im Feld `abenteuer`, die übrigen ruhen mit ihrer offenen Partie in `abenteuerplaetze`, und Partien tragen ihren Platz. Ein neuer Start zeigt ein Startbild der Reise (Brett wird Weg, Held und Ambrose, Ortsschilder, Gemini-Panorama, ohne Paket schlicht); Rückweg aus der Partie und Neuladen führen gleich in die Welt. „Von vorn beginnen“ wurde zu „Hauptmenü“.

27.11.2026: Startbild nach Wünschen des Autors gut 9 s lang (zweimal verlängert), mit Schachfiguren des Dachbodenbretts auf dem Weg und stehendem Ende mit blinkendem „Weiter“. Lektorat des ganzen Spieltexts (Lesefassung, Nebenpfade). RO52 (Mappe 18) erledigt: alle Aufträge über die Gemini-Schnittstelle erzeugt und eingebaut, keine offenen Bildaufträge beim Autor.

28.11.2026: Das Spiel heißt „Chessfare“ (Wahl des Autors, Q27-1). Chessbound schied aus (fast gleiches Pixel-Schach-RPG seit 6.11.2026, chessbound.com vergeben), Gambit Road ebenso (Android-App „Gambit Road: Chess Puzzles“). Geprüft per Websuche gegen App Store, Google Play, Steam, itch.io, GitHub, US-Marken und Domains; die amtliche Recherche in DE und EU (Klassen 9, 28, 41) und das Sichern der Domains bleiben beim Autor. Schriftzug in der App (Schriftzug.tsx), App-Icon als Monogramm „C“ aus Schachfeldern mit Bauer (Wahl des Autors). Startbild: Brett und Weg aus Ahorn und Nussbaum, fließendes Aufklappen.

28.11.2026 (Wunsch des Autors): Standardbrett des Spiels ist „Ahorn & Nussbaum“ (Brettstil `nussbaum`, Feldfarben des Holzbretts der App #E4C38E und #8E5E36, Maserung, Holzfiguren) statt des abgegriffenen Holzes, sofern Club, Region, Stadt oder Figur nicht aus Gründen der Geschichte ein eigenes Brett haben. Das abgegriffene Holz bleibt bei Jo (zerkratztes Brett, Ink und Story-Bibel 10a), Junos Reisebrett (abgenutzte Holzkiste mit Stickern, Szene 51a) und dem Untergrundclub der Kreidespringer (Dokument 15, 1.4: Straßenschach an Klapptischen; Dime an K1 und Mags an K3 bekommen das Feld ausdrücklich, weil sie es bisher nur über die Vorgabe hatten, die Kreidenacht behält es im Gegensatz zum edlen Brett der Arena); Victors Partie im Clubraum verliert ihr Feld und spielt auf dem Brett des Clubs von Maple Falls (Turnier-Vinyl). Ein gezeichnetes Brettbild bekommt der Stil nicht, weil bisher kein Stil eines im Paket hat (Dokument 30: Farbpaare mit Pixelstruktur).

28.11.2026 (Leitidee des Autors: „Die verwendeten Bretterdesigns sollen Ausdruck der Atmosphäre und der Persönlichkeit der Städte, Orte und Clubs sein.“): Sieben neue Brettstile, nur wo dort gespielt oder gerätselt wird und die Texte die Stimmung tragen (Bestandsaufnahme in Dokument 30, Abschnitt 5a): Lockport `kreidetafel` (Rätseltafel und Kreidetafel am Kahn), Sternwarte `sternenhimmel` (Nachthimmel mit Sternpunkten, Silberfiguren), Goldmine `grubenlampe` (Bahnschwellen mit Kreide, Messingfiguren, neues Material), Crossroads `resopal` (Diner, Mint und Creme, Chromrand), Pinewood Camp `rotholz` (Kiefer und Rotholz der Riesenbäume mit Ästen), Bayou `zypresse` (Zypressenholz mit Moos), Kürbishof `scheune` (Scheunenrot und Kalkweiß). Vorhandene Stile neu zugewiesen: Pelikaninsel Treibholz, Hochebene abgegriffenes Holz (Kiras Brett), Ghost Town Sepia („Sepia auch am Tag“), die Fernpartie im Saloon auf Ambroses Brett (`dachboden`, „A. W. 1857“), Victors freie Partie an der Bergstation auf Junos Reisebrett (`abgegriffen`). Steinbruch, Jahrmarkt und Wege bleiben bei Ahorn & Nussbaum (dort wird nicht gespielt). Die Clubs der Städte behalten das Stadtbrett, weil es ihren Raum schon zeigt; Wards Hütte bleibt Schiefer (vom Autor abgenommen, 14.11.2026), Holz am Kamin wäre die Alternative. Neue Pixelstrukturen Kreide, Sterne, Äste, Moos. Lesbarkeit geprüft (Marken 3:1 mit Kontur, Figuren 3:1 auf beiden Feldern, Feldabstand mindestens 1,75:1). Schon umgesetzt, Widerspruch genügt.

28.11.2026: Wards Hütte in Summit City spielt auf einem alten Holzbrett am Kamin (neuer Stil kaminholz, Wunsch des Autors): Clubkampf gegen Ward und die Aufgabenreihen von Kit und Haraldsen tragen ihr eigenes Brett (Runden dürfen dafür jetzt wie Begegnungen `brett` haben); die übrige Stadt bleibt Schiefer.

28.11.2026: App-Icon von Chessfare ist Vorlage a (Gemini, Monogramm „C“ aus Schachfeldern mit goldenem Bauern, Mondglühen) mit Feldern aus Ahorn und Nussbaum in der weichen Fassung (Wahl des Autors). Dateien und Erzeugungsskript im privaten Repository unter ki-roh/appicon_28-11/final/chessfare_c_vorlage_holz_weich_* (1024 App Store, 512 Google Play, 180 Apple Touch, 192 und 512 maskable).

28.11.2026 (Wunsch des Autors: „Musik bei der Startanimation und im Hauptmenü“): Unter Startbild, Hauptmenü und Wahl für ein neues Spiel spielt das vorhandene Titelstück `titel` (Klangplan A3, 57 s, Schleife, −19,3 LUFS, Naht 0,0; ruhiger Auftakt der Gitarre, Thema von Maple Falls ab gut 6 s, passend zum Titel des Startbilds bei etwa 7 s) durchgehend ohne Neubeginn beim Übergang; beim Spielbeginn blendet es in 1 s aus, dann übernimmt die Musik der Karte (ton/useTitelmusik.ts, Tonregie `titelAn`/`titelAus`). Kein eigenes Stück in der App: Die Musik bleibt wie alle Musik im privaten Spielpaket (lädt beim ersten Spielen, 0,5 MB), der allererste Start ohne Paket bleibt still. Es gelten Regler, Stummschalter und Ton der App; der Browser spielt erst nach einer Berührung (der Tipp auf den Reiter zählt).

28.11.2026 (Wunsch des Autors, N2840): Selbst speichern und laden. „Speichern“ im Spielmenü legt in der freien Welt eine Sicherung an (Kopie des Spielstands mit Platz und Zeitpunkt im Feld `abenteuersicherungen`, höchstens 10 je Spiel, die älteste fällt weg), nie während Partie, Runde oder Gespräch, weil die App nur eine laufende Partie hält; „Laden“ öffnet die Ladeliste mit den Sicherungen unter ihrem Spielstand, Laden fragt nur bei verlorenem Fortschritt nach (anbindung/sicherungen.ts).

28.11.2026 (Wunsch des Autors, N2841): Rivale Victor oder Rivalin Victoria wird beim Spielstart ausgelost (gleich wahrscheinlich, anbindung/rivalzufall.ts), nicht mehr gewählt; das Spielmenü verrät ihn nicht, Tests legen ihn über den Testschalter `__abenteuerRivalin` fest.

28.11.2026 (Wunsch des Autors, N2842): Der Name des Helden wird nur beim Start eines neuen Spiels gewählt; das Spielmenü zeigt ihn nur noch an.

28.11.2026 (Wunsch des Autors: „Musik von Anfang an an“): Musik und Geräusche des Abenteuers klingen unabhängig vom allgemeinen Ton der App (dessen Vorgabe „aus“ bleibt für die Lern-App); still wird das Abenteuer nur über seinen eigenen Stummschalter oder die Regler.

28.11.2026 (Wunsch des Autors, N2846: „Können wir bei Aussagen des Gegners und was er tut den Platz neben dem Porträt nutzen, statt ein eigenes Fenster drüber zu legen?“): In der Partie ist der Kopf die Sprechzeile (anbindung/Sprechkopf.tsx, Rechnung in sprechkopfanzeige.ts). Alle Zeilen (Gegner, Partiemomente, Erzähler, Ambrose, Held, Karten, Schutzengel, Zeithinweise) laufen weiter durch die Warteschlange der Sprechblasen (tischblasen.ts, Vorrang des Geschriebenen bleibt) und erscheinen nacheinander in der Reihenfolge ihrer Ankunft (`reihe`, `ersteZeile`) rechts neben dem Porträt statt Name und Ort; spricht nicht der Gegner, zeigt das Porträt für diese Zeile den Sprecher (Ambrose „geisterhaft“ wie im Dialog), Erzählzeilen kursiv neben dem Gegner, der Held ohne Porträt. Eine Zeile weicht nach ihrer Lesedauer, beim nächsten eigenen Zug (frühestens nach 2 s) oder auf Tipp; feste Kopfhöhe (hoch 4, quer 3 Zeilen), längere Sätze blättern weiter; aria-live für Bildschirmleser. Die Blasen über und unter dem Brett bleiben nur in der Rätselrunde.

### Aufräumen der Aufgabenliste des Autors (28.11.2026, Spielpunkte)

Auf Wunsch des Autors (Entlastung) aus `docs/AUFGABEN_AUTOR.md` gelöscht; der Rest ist nach Akt und
Ort in Durchspiel-Reihenfolge geordnet.

Überholt (Funktion ersetzt, entfernt oder erledigt):

- N2628 Grafik-Schlüssel bei Cloudflare: erledigt, die Beta baut mit echter Grafik (Fehlerberichte des Autors mit Fotos seit 16.11.).
- N2629 Abenteuer mit echter Grafik (Prototyp): überholt durch die PixelLab-Figuren (N2698) und Gemini-Porträts (N2739).
- N2632 Spiel mit dem Daumen, Steuerkreuz: überholt durch den Joystick (N2732, Wahl „Joystick links“), Partie quer in N2665 und N2727.
- N2635 Karteneditor am PC (Fassung 1.0 bis 1.6): durch Gebrauch erledigt (Kartenänderungen vom 20.11. eingebaut, N2702); neuere Fassungen in N2681, N2699, N2700; Anleitung in docs/spiel/KARTENEDITOR.md.
- N2636 Gemini-Bilder in den Karten (16.11.): überholt durch die Aufräumpunkte je Ort (N2770 bis N2821) und N2739, N2741.
- N2668 Zäune in Maple Falls, offener Durchgang: überholt durch N2739 (offene Eisentore an den Pforten).
- N2672 Steuerkreuz wischen: überholt durch N2732 (Joystick statt Steuerkreuz, 26.11.).
- N2679 Tiere im Größenverhältnis: überholt durch die PixelLab-Tiere in Zielgröße (N2701).
- N2684 Heldin wählbar, Wechsel im Spielmenü: überholt durch N2841 und N2842 (Wahl nur beim Start, das Spielmenü zeigt sie nur an); „Kumpel“ bei Big Joe und Kerrigan bleibt.
- N2688 Rivalin wählbar: überholt durch N2841 (Rivale per Zufall); die drei neutralen Sätze bleiben.
- N2697 Liegebilder Lucia und Oma Ruth: erledigt, die Bilder sind seit 25.11. da (WARTET_AUF_BILD leer).
- N2704 Bild für Dime: erledigt, Dime ist seit 25.11. eine ganze Figur mit Sitzbild.
- N2707 Geschlecht nur beim Start: überholt durch N2841 und N2842.
- N2752 Hinweis zur Wahl von Figur und Rivale: überholt durch N2841 und N2842 (Satz jetzt „Name und Figur gelten für das ganze Spiel …“).

Zusammengelegt (der neuere Punkt übernimmt das Wesentliche als einen Satz):

- N2630 Schach960 bei Mabel: zusammengelegt in N2715.
- N2631 Ton am iPhone: zusammengelegt in N2645 (Unterpunkt 11).
- N2633 Farben, Pixelknöpfe, Brettstile: Brettstile überholt durch N2831 und N2832, Partiekopf durch N2846; die Rätselrunde zusammengelegt in N2832.
- N2639 Neue Einleitung: zusammengelegt in N2670.
- N2644 Sternennacht in Cedar Creek: zusammengelegt in N2654.
- N2660 Deckwahl quer: zusammengelegt in N2706.
- N2661 Dunkelmodus: zusammengelegt in N2722.
- N2666 Figurengröße innen: zusammengelegt in N2694.
- N2673 Kleine Symbolknöpfe: zusammengelegt in N2732.
- N2676 Rennen draußen: zusammengelegt in N2732.
- N2678 Sitzen und Liegen mit eigenen Bildern: zusammengelegt in N2737.
- N2693 PixelLab-Figuren im Spiel: zusammengelegt in N2698.
- N2695 PixelLab-Tiere im Spiel: zusammengelegt in N2701.
- N2733 Keine Zeitlupe nach dem Kartenwechsel: zusammengelegt in N2743.
- N2761 Startbild, stehendes Ende: zusammengelegt in N2830.

Rückfragen ohne nötige Antwort (umgesetzt, Widerspruch genügt seit Wochen, oder beantwortet):

- Q22-2 Buchseiten, Q22-3 Finch-Jagd, Q22-5 Motel, Q22-6 Tiere in Silicon Bay, Q22-7 größere Karten: umgesetzt am 10.11., kein Widerspruch. Q22-1 (Satz je Kapitel für den Wanderer) bleibt offen.
- Q22-4 Englische Schilder: überholt durch RO53.6 (Namen englisch, Hinweise deutsch, `schildsprache`).
- Q17-1 Kacheln und Figuren kaufen: erledigt (LimeZu-Pakete und privates Repository schach-abenteuer-inhalte da, `hole-privatgrafik.mjs`).
- Q17-2 Porträts mit DiceBear: überholt durch die Gemini- und PixelLab-Porträts (N2739, N2737).

3.12.2026: Karten als Sammelbilder, Ambroses Gespür (Wunsch des Autors: erklären, warum Karten
Karten sind und man sie kaufen kann, und woher Ambroses Einschätzung der Herausforderer kommt). Die
Hilfskarten sind Sammelbilder einer alten Bilderserie mit Schachmotiven; es gab sie schon zu
Ambroses Zeit beim Kaufmann, heute druckt man sie weiter und verkauft sie an Kiosken. Ambrose kann
nichts anfassen, er erreicht {held} über ein Bild, das beide ansehen („ein Bild, das wir beide
ansehen, ist eine Tür“). Verbrauchskarten verblassen, weil er seine Kraft daraus zieht; dauerhafte
bleiben. Spruchkarten gehören zur selben Serie, den Spruch sagt {held} selbst. Erzählt an vier
Stellen: Dachboden (der Fingerzeig liegt bei Ambroses Sachen), Kiosk Patel beim ersten Besuch, erste
Spruchkarte (einmal, `spruchkarteErklaert`), Kartenfächer beim Antippen einer verbrauchten Karte.
Ambroses Einschätzung: Beim ersten Herausforderer, bei dem er da ist, fragt {held} in Gedanken nach;
Ambrose nennt in drei Zeilen den Blick des Meisters und das Gehör des Geistes („Unter starken
Händen summt das Brett tiefer“), ohne Zahlen; einmal je Spielstand (`ambroseGespuerErklaert`).
Folgeänderung am Kanalweg: Ambrose zeigt auf die Karte, statt sie hinzuhalten. Texte gelten nach
Regel 9 vorerst als abgesegnet.

3.12.2026, zusammengesetzte Objekte (Wunsch des Autors): Eine Auflage `auf` einer Unterlage liegt
jetzt nur 0,001 über der Tiefe, mit der die App die Unterlage zeichnet; bei Teilbereichen zählt der
Teil unter ihrem Fuß (heldtiefe.auflagetiefe, gleich im Karteneditor). Vorher lag sie eine ganze
Stufe darüber und deckte den Kopf von Figuren vor dem Möbel (64 Stellen, etwa Kaffeemaschine auf dem
Buffet im Diner). 46 Auflagen, die über die Front von Theken hingen oder im Schalterfenster
schwebten, stehen jetzt auf der Platte. Die Platten der Unterlagen ohne Katalogfeld `platte` hat
Claude am Bild abgelesen (katalog_korrekturen/platten.json). Neue Prüfung aufrecht.py: Aufrechte
Gegenstände sperren ihren Fuß in der fertigen Karte; die frei gepinselten Umzugskartons im
Whitlock-Haus sperren wieder.

3.12.2026, vier Befunde des Autors (0.3.87): (1) Der Aktionsknopf wächst mit dem längsten Wort
(72 bis 104 px, Schrift 18 bis 12 px, aktionsknopf.ts), damit „Verscheuchen“ nicht übersteht.
(2) Die Spüle auf dem Unterschrank im Whitlock-Haus ist ein eigenes Bild (`wzSpuelenschrank`,
Becken in der Platte, Türen frei) statt zweier gestapelter Teile. (3) Das Tuch auf dem Tisch liegt
nach der Auflagenregel über dem Tisch und unter Figuren davor. (4) Die Fahrräder in Maple Falls und
an drei Wegen haben neue, schärfere Bilder (21 × 12 px) mit Sperre am Fuß; durch das stehende Rad
auf der Straße läuft man nicht mehr. Obergrenzen „haengt“ und „aufrecht“ auf 0.

4.12.2026, Fahrrad aus Gemini in doppelter Auflösung (Wunsch des Autors: „Das Fahrrad sieht ja
schrecklich aus“): Das Skriptbild vom Vortag ersetzt die Gemini-Probe R3 (ki-roh/gemini-api_04-12_fahrrad,
zwei Proben je Bild). Gemini zeichnet kleine Dinge feiner als das Spielraster; auf Spielgröße
verkleinert wurde das Rad matschig. Neues Katalogfeld `quelle_fein` mit `fein: 2`: Der Paketbau legt
die feine Fassung in den Bogen, die App zeichnet sie halb so groß (moebel.ts, feinheit). Maße,
Masken, Tiefe und alle Prüfungen bleiben in Spielpixeln und lesen weiter `quelle`, die grob
verkleinerte Fassung. Das umgedrehte Rad ist dasselbe Bild, senkrecht gespiegelt, ohne Korb, mit
verlängerter Sattelstütze. Gemini statt PixelLab, weil Gemini hier über die Schnittstelle läuft und
im Stil der Karte malt; PixelLab bleibt für Figuren und Tiere mit Bewegung.

4.12.2026, Deckwahl quer (Hinweis aus dem Spieler-Durchlauf 3.12.2026): Mit Lupe, Bedenkzeit und
Hinweis lag die Kartenreihe quer halb unter der Knopfleiste. Quer stehen die Knöpfe jetzt rechts
untereinander (auch im Laden und im Abspann), die Überschrift der Deckwahl bleibt nur für
Vorleseprogramme, die Karten sind quer 72 bis 80 px breit. Der Oberflächentest prüft, dass die
erste Karte ohne Rollen ganz im Bild steht.

4.12.2026, Version 0.3.91, offene App-Partie vor einer Begegnung (Befund und Durchsicht des
Schach-App-Chats): Begann der Leser im Abenteuer eine Partie, während in der App eine eigene lief,
ging diese verloren. Jetzt wandert sie mit angehaltener Uhr in das neue Feld `spiel.zurueckgestellt`
(speicher/zurueckstellen.ts) und kommt zurück, sobald `laufend` frei ist: Ende, Abbruch, Ruhen des
Speicherplatzes oder beim Lesen des Spielstands; Sicherung und Wiederherstellung tragen das Feld
mit. Höchstens eine offene App-Partie: Eine neue App-Partie (nach „Partie ersetzen?“) verwirft eine
zurückgestellte. Ist der Platz doch belegt, beginnt die Begegnung nicht, statt etwas zu
überschreiben. Lädt der Leser einen Speicherplatz mit offener Begegnung, weicht eine freie
App-Partie ebenso, statt dass die Partie des Platzes entfällt. Die Karte „Partie läuft“ nennt die
wartende Partie. Keine Rückfrage im Spiel, weil sie die Geschichte unterbräche und der Leser der
Spiel-App die App-Partie oft nicht kennt.

4.12.2026, Version 0.3.92, zwei Risiken aus dem Bericht des Schach-App-Chats: (1) Die Partienliste
(höchstens 50) kürzt zuerst die ältesten Abenteuerpartien (speicher/partieeintrag.ts, gekuerzt),
damit viele kurze Begegnungen die eigenen Partien des Lesers samt Auswertung, „Muster aus Partien“
und Phasenschwäche nicht verdrängen; eine eigene Grenze je Art wäre ein neues Speicherformat ohne
Mehrwert. (2) Die Auswertung der App startet nur für Partien nach den normalen Regeln (ohne
Variante, blind, nach Gehör); Atom-, Räuber- und Märchenstellungen gingen sonst an Stockfish. Die
Regel `besprechbarePartie` steht dafür jetzt in spiel/besprechbar.ts, ohne Abhängigkeit vom
Spielcode.

4.12.2026, Version 0.3.93, Remis in Märchenpartien (Bericht des Schach-App-Chats): Falke und Bison
und Drache endeten nur durch Matt, Patt und das Ende der Regelschicht; Wiederholungen liefen ohne
Ende weiter. Jetzt gelten dieselben Remisregeln wie im normalen Schach (spiel/ergebnis.ts,
remisDurchZaehlung): dreifache Wiederholung (Stellung, Zugrecht, Rochade- und Einsetzrechte,
Vorrat) und 50 Züge nach dem Halbzugzähler der FEN von ffish.

4.12.2026, Version 0.3.94, Variantenengine nach einem Fehler neu starten (Bericht des
Schach-App-Chats): Scheiterte Fairy-Stockfish beim Laden oder stürzte ab, wartete jeder Botzug
15 Sekunden, und ein verspätetes „bestmove“ konnte die nächste Frage beantworten. Jetzt verwirft
engine/fairyEngine.ts den Worker bei `onerror` oder abgelaufener Frist; der nächste Auftrag startet
einen neuen. Offen bleibt, die Dateien der Engine mit ihrer Fassung im Namen auszuliefern.

4.12.2026, Version 0.3.95, Sicherung ohne Abenteuer (Bericht des Schach-App-Chats): Spielte der
Leser eine Sicherung ohne Schach-Abenteuer ein (etwa eine ältere), verschwanden seine Spielstände
ohne Hinweis. Die Rückfrage nennt das jetzt in einem eigenen Satz in Warnfarbe, wenn auf dem Gerät
ein Abenteuer liegt und der Sicherung eines fehlt. Kein Zusammenführen: Einspielen ersetzt weiter
alles, wie die Erklärung sagt.

4.12.2026, Version 0.3.96, Nebelschach gibt Stockfish nur gültige Stellungen (Bericht des
Schach-App-Chats): Der vermutete fremde König konnte in der Sichtstellung auf einem Feld stehen,
das die Seite am Zug angreift (verdeckte Figuren fehlen, Bauern sehen leere Schrägfelder nicht).
Jetzt kommt er dann auf das nächste freie, nicht angegriffene Feld (abenteuer/varianten/nebel.ts,
sicheresFeld). Der Bot rechnet weiter nur mit dem, was er sieht.

4.12.2026, Version 0.3.97, Variantenbots unter 600 Elo (Bericht des Schach-App-Chats): Bisher
spielten alle Bots bis 600 Elo mit Skill 0 und Tiefe 2 gleich stark. Jetzt nutzt
ui/komponenten/partie/variantenbotzug.ts die negativen Stufen von Fairy-Stockfish (20 Elo je
Stufe, 400 → −10, ab 200 → −20) und unter 600 Elo Tiefe 1. Die Spanne ist geschätzt wie die
darüber; eine Messstaffel gegen Bots fester Stärke steht noch aus. Ente, Tandem und Nebel haben
eigene Bots und bleiben unverändert.

4.12.2026, Version 0.3.98, ffish aus dem Kern-Precache (Bericht des Schach-App-Chats): Die Regeln
der Märchenfiguren (ffish, 0,9 MB WebAssembly) lagen in der Installation für alle Buchleser, obwohl
nur das Abenteuer sie braucht. Jetzt schließt vite.config.ts „assets/ffish-*“ aus; der Service
Worker legt die Dateien wie die Variantenengine beim ersten Abruf ab (sw/variantenengine.ts), und
das Laden des Abenteuer-Pakets ruft sie einmal ab (maerchenregeln.ts, ladeMaerchenregelnVorab).
Vorab geladen sind jetzt 28,4 MB. Wer das Paket schon hatte, bekommt ffish beim nächsten Abruf mit
Netz in den Speicher.

4.12.2026, Version 0.3.99: Die Rückfrage „Partie ersetzen?“ nennt eine zurückgestellte App-Partie
mit („Auch deine wartende Partie gegen Lotte · 10 + 0 endet dann.“), denn eine neue App-Partie
verwirft sie (höchstens eine offene App-Partie). Hinweis des Schach-App-Chats nach der Durchsicht
von 0.3.91. Die Zeile „gegen … · …“ steht dafür in spielstart/gegenzeile.ts.

4.12.2026, Version 0.3.101: Mehr Abstand oben im Spiel (Befund des Autors, iPhone 17 Pro mit
iOS 26): iOS legt unter die Statusleiste einen Unschärfe-Verlauf, der über die Knöpfe der Reihe
oben lief; die Seite kann ihn nicht abschalten. Alle Abstände oben im Spiel rechnen jetzt mit
`--abenteuer-oben` = 1,4 × Leistenhöhe (abenteuer.css), ohne Leiste bleibt es 0. Dazu in dieser
Fassung: Profil-Aussehen und gezeichnete Profilbilder des Schach-App-Chats, 54 Engstellennischen
gesperrt, Sprachpolitur der Dialoge, 32 Gemini-Bilder nachgearbeitet (Obergrenze 52 → 19).

4.12.2026, Version 0.3.102: Der größere Abstand oben gilt jetzt in der ganzen App (Wunsch des
Autors): eine Variable `--sicher-oben` in ui/stil/basis.css (1,4 × Leistenhöhe) ersetzt jedes
`env(safe-area-inset-top)` in den Stildateien, auch im Spiel (vorher `--abenteuer-oben`). In neuem
CSS nur noch `var(--sicher-oben)`.

4.12.2026, Version 0.3.103: Zweig `app-dezember-2` des Schach-App-Chats zusammengeführt:
Englisch in amerikanischer Schreibweise, Barrierefreiheitsprüfung (axe) auf 11 Bildschirmen,
einheitliche Ladefehler und leere Zustände, „Wird geladen …“ nach 0,4 s in nachgeladenen
Vollbildern, Eichung der Variantenbots je Variante (docs/MESSUNG_VARIANTENBOTS.md), Buch-Fassung
ohne Abenteuer-Code im Startpfad (Prüfung `pruefen:startpfad` in Actions), Variantenengine mit
Hash im Namen. Dazu im Spiel: Querformat-Schwenks, Erzählzeilen nach dem Kartenwechsel,
Vorrunde nach Abbruch (Simulation), Typfehler im Vorrundentest behoben.

4.12.2026, Version 0.3.104: Zweig `tour-profil` des Schach-App-Chats: roter Job „App“ behoben
(`/* @__PURE__ */` vor dem nachgeladenen Admin-Teil), Buchseite springt beim Start nicht mehr
(useDaten merkt geladene Werte, CLS auf gedrosseltem Pixel 5 von 0,14 auf 0,017), Profil-Tour
nennt alle Arten von Aussehen. Dazu: Herausforderer leeren den letzten Ausgang beim
Partiebeginn, 9 Sackgassen-Wege auf 10 Karten behoben.

4.12.2026, Version 0.3.105: Blickrichtung und Kontur. 18 stehende Figuren und Statisten ohne
eigene Angabe schauen jetzt zu ihrem Tisch, ihrer Vitrine oder ihrem Gesprächspartner (Kauffamilie
in Ironwood, Victor an der Anschlagtafel, Busfahrerin, Juno an der Haltestelle, Bots an Kasse und
Tisch, Schaffner zum Zug). Eine ausdrücklich gesetzte Richtung gilt als bewusst gewählt (Lin schaut
auf der Arenatreppe zu Big Joe, Big Joe zum Helden; Oma Ruth zum Tisch), nur der Blick zur Wand
bleibt ein Befund; Dauertest „0 offen“. `konturkollision --schreiben` lässt Bilder mit Teilbereichen
(Saloontreppe Ghost Town) und die Stühle der Hütte in Summit City in Ruhe: mit Sortierlinie 18
säßen die Spieler unter dem Schachtisch (stationslage). Dazu ein Test für die Wiederaufnahme des
Spielpakets nach einem Abbruch.

4.12.2026, Version 0.3.106: Durch den Zaun gelaufen (Befund des Autors, Foto). Ursache: Die
Laufhilfe (heldlauf.ts, rueckeZurMitte) und das Einrasten beim Schräglaufen setzen die Lage des
Helden an der Physik vorbei. Lag die Ruhelage der Nachbarkachel im Zaun, rückte sie ihn Pixel um
Pixel hinein; die Physik trennt nur Überlappungen aus der Bewegung des Bildes und ließ ihn dort
stehen, also lief er hindurch. Jetzt rückt der Held nur noch, wenn sein Fußstreifen danach ganz
frei steht (laufhilfe.ts, koerperFrei; Test heldlauf.test.ts, der ohne die Korrektur auf der
anderen Zaunseite endet). Dazu in der Testfassung „Zum Kartenanfang (Test)“ im Spielmenü
(kartenanfang.ts): Start der Karte, sonst vor dem ersten Übergang, über den normalen
Kartenwechsel. Empfehlung nach Regel 9: auch für Leser anbieten (übliche Rettung in Spielen);
vorerst nur Beta wie gewünscht.

4.12.2026, Version 0.3.107 (Wünsche des Autors): (1) Farbwahl deutlicher: Mit der Karte Farbwahl
im Deck erscheint unter den Karten ein eigener Kasten „Deine Farbe“ mit Satz und großen Knöpfen
(♔ Weiß, ♚ Schwarz), die gewählte Farbe golden; er rollt ins Bild. Gewählte Zeit- und Farbknöpfe
waren bisher nicht hervorgehoben. (2) Dieselbe Karte bis zu 3-mal (mit Kartentasche 4) ins Deck,
so oft der Leser sie besitzt; Tippen legt eine weitere Kopie dazu, ist keine mehr frei, nimmt der
nächste Tipp alle heraus. Nur Verbrauchskarten für die Partie („während“); Karten vor der Partie
(Farbwahl, Vorgaben, Schmeichelei) und dauerhafte wirken einmal. In der Partie zählt jede Kopie
einzeln (höchstens eine Karte je Zug, Anzeige „× 2“), der Wiedereinstieg zieht Kopie für Kopie ab.
Jede gespielte Kopie zählt für die Clubnadel wie eine eigene Karte.

4.12.2026, Version 0.3.108: Juno (Bushaltestelle Maple Falls) und Victor (Anschlagtafel Cedar
Creek) schauen wieder nach unten, jetzt ausdrücklich. 0.3.105 hatte sie zu Nachbar und Tafel
gedreht; beide sprechen den Helden aber im Vorbeigehen an (regeln/ansprechen.ts), und ihr Kegel
zeigte danach vom Weg weg (Oberflächentest „Juno spricht den Helden an“ rot). Hauptfiguren, die
ansprechen, behalten den Blick zum Weg; der Statist neben Juno schaut weiter zu ihr.

4.12.2026, Version 0.3.109: Verscheuchen wirkt (Befund des Autors: Hase zwischen Held und Stein
blieb stehen). Das verscheuchte Tier behielt seinen alten Blick; `versperrt` prüfte deshalb das
Feld des Helden oder den Stein, das Tier wartete 1,5 s und kehrte auf seinen Weg zurück. Jetzt
dreht es sich beim Verscheuchen zum Ziel. Findet es kein freies Feld, lässt es den Helden 3 s
durch (`durchlass`, war beschrieben, aber nie gesetzt). Dazu: Ab jetzt pushen wir nur auf `beta`;
der gleichzeitige Push auf den Arbeitszweig ließ Cloudflare einen zweiten Build anlegen und
verwerfen, GitHub zeigte ihn als Fehler. Der Autor hat bei chessfare die Vorschau-Builds abgeschaltet.

4.12.2026, Version 0.3.110: Zweig `app-dezember-4` des Schach-App-Chats übernommen (Speicher,
Bot-Partien, Wiederholung, Analyse; Einzelheiten in docs/ENTSCHEIDUNGEN.md). Im Konflikt um den
Kommentar in test_abenteuer_bildqualitaet.py gilt unsere gleichwertige Fassung.

4.12.2026, Version 0.3.111: „Zum Kartenanfang“ gibt es auch für Leser (Entscheidung des Autors).
Der Knopf heißt „Feststecken? Zum Kartenanfang“ (englisch „Stuck? Back to the start of the map“)
und setzt den Helden an den Start der Karte oder vor ihren ersten Durchgang. Grund: Wer durch
einen Kartenfehler festsitzt, soll nie einen neuen Spielstand beginnen müssen.

5.12.2026, Version 0.3.112: Zweig `app-dezember-5` des Schach-App-Chats übernommen (Auswertung und
PGN, Brett mit Tastatur und Zugansage, Einzahl, englische Werkzeugbilder, Nachladen nach Updates).
Für das Spiel geprüft: Die Pfeiltasten des Bretts bewegen den Helden nicht, weil die Heldsteuerung
im Dialog keine Eingaben annimmt; der eigene Mattwert der Märchenbots (varianten/zugbewerter.ts)
ist unabhängig vom neuen MATTWERT der Auswertung.

5.12.2026, Version 0.3.113: Kürzerer Hinweis in der Deckwahl („Tippe bis zu 3 Karten an, auch
dieselbe mehrmals. Im Clubkampf gibt es Gold nur ohne Karten.“). Der lange Text aus 0.3.107 schob
im Querformat die Kartenreihe teils aus dem Bild (Oberflächentest Deckwahl iPhone quer rot). Dass
ein weiterer Tipp die Karte wieder herausnimmt, zeigt der Fächer selbst.

5.12.2026, Version 0.3.114: „Im Buch nachlesen“ aus den Erklärungen im Dialog (Auftrag H, vom
Autor freigegeben). Zeigt eine Figur ein Konzept am Brett (`#brett`), steht im Kopf der Zeile ein
Knopf; er öffnet ein Blatt über dem Spiel mit dem Glossareintrag des Konzepts und der Abbildung des
Buches (Feld `buch` des Brettbeispiels, sonst die erste Abbildung des Begriffs), mit Kapitel und
Bildunterschrift, dazu „Zurück zum Spiel“. Verweise im Buchtext wechseln den Inhalt des Blattes.
Warum ein Blatt und kein Sprung in die App: Die App zeigt nur die oberste Ansicht ihres Stapels;
ein `navigiere` zu Glossar oder Abbildung hängte das Spiel ab, und das laufende Gespräch begänne
beim Zurückkehren neu. Das Blatt lässt das Gespräch an derselben Zeile stehen, die Zurück-Taste
schließt nur das Blatt. In Chessfare allein (`nurSpiel()`) gibt es keinen Knopf; geprüft wird
`mitSpiel() && !nurSpiel()`, die Komponente lädt dann weder Glossar noch Blatt (eigener Baustein,
erst beim Öffnen geladen). Ohne Glossareintrag und ohne Abbildung (Mrs. Calloways Springer) gibt
es keinen Knopf; jedes andere Konzept der Brettbeispiele ist ein Glossarbegriff (Datentest).

5.12.2026, Version 0.3.115 (Auftrag G, vom Autor freigegeben): Gegner des Tages nach dem Abspann.
Jeden Kalendertag des Geräts (nicht die Spieluhr) fordert ein anderer bekannter Gegner {held} zu
einer ganzen Partie heraus; ausgewählt der Reihe nach aus dem Datum (regeln/tagesgegner.ts), damit
zwei Tage hintereinander nie derselbe kommt und jeder nach 15 Tagen wieder dran ist. Kandidaten
sind 15 Gegner, die nach dem Abschied noch in ihrem Ort stehen (geprüft gegen den Endstand der
Gesamtsimulation zu jeder Stunde): Coach Delgado, Buck, Mrs. Okafor, Batiste, Harlan, Ward, Skater
Jo, Dr. Lin, Gus, Miss Odile, Rosa, Slick, Dash, Mira, Hollis. Nicht dabei: Big Joe (verlässt die
Kantine nach Akt 3), Sol (steht nach Wards Bleiben nur nach dem Drachenfest, einer Nebenquest),
Victor und die Turniergegner. Stärke: Geschichte plus 300 (R10), höchstens Abenteuerwertung plus
200 (Erwartung nach Elo etwa 24 %), Zustand normal; Grundstellung, Karten erlaubt, Bedenkzeit nach
Wahl, zählt für App und Wertung. Der erste Sieg des Tages bringt 40 Münzen oder eine zufällige
Verbrauchskarte (ohne Ambroses Karten und Vorgaben); Remis und Niederlage lassen den Tag offen, der
Dialog bietet „Noch einmal.“ an. Wo es erscheint: Das Ansprechen des heutigen Gegners öffnet
`gegner-des-tages.herausforderung` statt seines eigenen Dialogs; „Erst etwas anderes.“ öffnet beim
nächsten Ansprechen einmal den eigenen. Nach dem Epilog meldet ein Brief einmal je Tag, wer
herausfordert, und richtet den Zielpfeil auf ihn, wenn keine Aufgabe verfolgt wird; im Tagebuch
steht der Gegner oben bei den Aufgaben mit Pfeilknopf. Statt der Anschlagtafel in Cedar Creek
(Vorschlag des Hauptchats), weil die Tafel kein Auslöser ist und der Brief überall wirkt. Speicher:
nur Dialogvariablen (`tagesgegnerSiegAm`, `tagesgegnerGemeldet`, `tagesgegnerVertagt` u. a.), kein
neues Feld; alte Stände laden unverändert. Neue Ink-Funktion `beginneTagespartie()`; die Partie hat
keine Begegnung in begegnungen.json (Kennung `tagesgegner.<gegner>`, Rückweg in regeln/rueckweg.ts).

5.12.2026, Auftrag F (Version beim Zusammenführen): Fällige Buchrätsel im Spiel. Hector legt im
Diner von Maple Falls ab dem zweiten Gespräch ein Tischset hin, auf dem die fälligen
Wiederholungskarten des Taktiktrainers stehen (Runde `mapleFalls.hectorSets`, `buchraetsel` in
runden.json, bis zu 3 Rätsel, älteste zuerst über training/buchraetsel.ts). Wertung wie mit dem
App-Chat vereinbart: Richtig beim ersten Versuch und ohne Hilfe zählt in der Wiederholung als
„richtig“ (werteBuchraetselRichtig der Buch-App, beantworte mit „richtig“); ein
Fehlversuch oder „Lösung zeigen“ wertet nichts, die Karte bleibt fällig. Dafür reicht die Runde
der Taktikaufgabe einen eigenen Rückruf herein (KartenwertungKontext in ui/trainer/imSpiel.ts),
sonst schriebe der Trainer „falsch“ in die Karte. Belohnung: 5 Münzen je gelöstes Rätsel, jedes
Mal, weil eine gelöste Karte erst nach Tagen wieder fällig wird; die Ergebniskarte zeigt „gelöst
und Münzen“ statt Bestehen und keine leichtere Runde. Die App setzt beim Ansprechen die
Dialogvariable `buchraetsel` (Zahl der fälligen, 0 nichts fällig, −1 ohne Buch) und nach der
Runde `buchraetselGeloest`. In Chessfare allein ist sie −1: Hector erwähnt die Sets nicht, nichts
wird geladen oder geschrieben. Ist nichts fällig, sagt er: „Die Sets von dieser Woche hast du mir
alle gelöst. Neue kommen bald.“ Die Gesamtsimulation kennt kein Buch und läuft wie Chessfare
allein. Eine unterbrochene Buchrätselrunde beginnt neu (gelöste Karten sind nicht mehr fällig).

5.12.2026, Version (setzt der Hauptchat): Nach dem Abspann, Einstieg und Abenteuer 1 bis 3 aus
docs/spiel/34_Nach_dem_Abspann.md gebaut. Nach dem Epilog liegt bei Mama ein Stapel Post
(`post_nach_epilog`, Quest mapleFalls.postStapel): Ein Brief von Mr. Pruitt und eine Karte von
{rivale} starten je eine kleine Briefquest; Mama erwähnt, dass Lily geklingelt hat. Wer Mr. Pruitt
oder {rivale} schon getroffen hat, liest den Brief ohne neuen Auftrag. „Was hängt?“
(mapleFalls.wasHaengt): Lily lernt in einer Runde (Thema hängend, Zählen-Übung aus Kapitel 1), was
hängt; Caleb spielt ein Stellungsduell gegen {held} (Abbildung 1.41, 8 Züge), danach nimmt Lily im
zwölften Zug den hängenden Turm (#brett:haengenderturm). „Ein Name für den Stein“
(ghostTown.steinName): Auftrag bei Mr. Pruitt im Saloon, Gästebuch von 1866 bei Nora im Hotel als
Gedächtnisstellung (ghostTown.gaestebuch, 8 Sekunden), Schild am Stein mit der Zeile, die {held}
wählt; keine Münzen, keine Musik. „Kiste sieben“ (desertSprings.kisteSieben): {rivale} wartet im
Antiquariat (neue Figur desertSprings.victor), Revanche, Studie aus Hales Heft als Aufgabenrunde
(Endspiel, Umwandlung), Okoro gibt {rivale} das Heft, {held} bekommt Hales Rechenschieber. Alle
Quests sind kleine Nebenquests vom Typ hilfe mit Zielen je Schritt (Pfeil und „Was jetzt?“ wie bei
den übrigen Nebenquests). Ambrose spricht in keinem der Abenteuer. Abweichungen vom Konzept: Lily
spielt an ihrem Kreidebrett statt am Parkbrett, Pruitt gibt den Auftrag im Saloon statt am Stein,
{rivale} steht im Laden statt davor, die Studie ist eine Aufgabenrunde. Fundbilder vorläufig
wiederverwendet (Kreide, Logbuch 1866, Zahnrad als Rechenschieber), Caleb mit dem Porträt des
Zeitungsjungen. Gesamtsimulation: Ein Herausforderer, den der Spieler schon getroffen hat, wird
wieder angesprochen, wenn er Ziel des laufenden Schritts einer Quest ist (Nora).

### N2976 Bild wackelt beim Laufen: behoben (Bestätigung des Autors, 5.12.2026)

Seit 0.3.101 lag das Spielbild auf 1,4 × Leistenhöhe, also einem Bruchteil eines Pixels; iOS
rastete die bewegte Leinwand in jedem Bild anders ein. 0.3.117 rundet `--sicher-oben` mit
round(up, …, 1px). Der Autor bestätigt: Das Ruckeln ist weg. Regel für später: Abstände, die
Leinwand oder Brett verschieben, immer auf ganze Pixel runden.

### Aufgabenliste ausgedünnt (5.12.2026)

Spielteil von `docs/AUFGABEN_AUTOR.md` (Regel 8: der Autor liest auf dem Handy) auf etwa die
Hälfte gebracht: „Zuerst: die 15 wichtigsten“ ohne die neuen Punkte ab N2963 und alle Abschnitte
„Spiel: …“ vorher 143 offene Punkte, nachher 71; „Zuerst“ hat wieder genau 15. Teil 2 Spielfragen
vorher 6, nachher 2 (Q22-1, Q27-4). Bestätigungen des Autors fanden sich für keinen dieser Punkte;
gestrichen wurde nur, was in einem neueren Punkt aufgeht (der nennt dann „früher N…“), was ein
späterer Umbau überholt hat oder was ein Dauertest sicherstellt. Was Aussehen, Gefühl, Wortlaut,
Schwierigkeit oder Klang braucht, bleibt. Die Abschnitte „Nur noch kurz ansehen (vorgeprüft)“
und „App: …“ sind unverändert.

Zusammengelegt (der neuere Punkt übernimmt den Prüfweg vollständig):

- N2899 Chessfare bei Cloudflare einrichten: in N2900 (Adresse der Spielseite), gleiche Einrichtung.
- N2895 Play Store, N2898 zwei Android-Apps: in N2903 (Testinstallation), mit beiden Paketnamen.
- N2745 Reiter „Abenteuer“, Leserfassung: in N2896 (Reiter vor dem Schritt nach main), dieselbe Frage.
- N2750 zwei Spielstände, N2751 „Weiter“ nach der Partie: in N2753 (Spielstände, zwei Tabs).
- N2854 Hinter Häusern und Dächern: in N2897 (Pavillon und Bahnhof Riverton), gleiche Prüfung.
- N2841 Rivale per Zufall: in N2842 (Name nur beim Start), beides die Wahl beim neuen Spiel.
- N2847 Sichtbarkeit im Dialog, N2730 Wer spricht, ist da (Akt 1), N2735 keine Zeile gestrichen:
  in N2849 (Wer spricht, ist im Bild, alle Akte). Die Kartenbefunde aus N2847 (Bell, Sol, Silas,
  Earl, Pops, Delphine) sind erledigt (sichtbarkeit_geprueft.py meldet nur noch den
  Kapuzenspieler im U-Bahnhof); diese Frage steht jetzt in N2849.
- N2677 Figuren rennen, N2680 Figuren schauen dich an: in N2853 (Tessa läuft vorbei).
- N2865 Sperren von unten, N2869 an Figuren vorbei, N2879 Zeichenreihenfolge, N2888 Kollision
  neuer Bilder, N2714 Teil 1 (Lücke zwischen den Villen): in N2894 (Laufen, Sperren, Verdecken).
- N2880 Natur, N2884 Kartenblick, N2886 Felswände: in N2887 (Natur, Fels und Übergänge).
- N2870 Kartenprüfung abgeschlossen: in N2871 (Reste der Kartenprüfung), dieselbe Prüfung.
- N2739 Gemini-Bilder 26.11.: in N2741 (Gemini-Bilder 27.11.).
- N2850 Porträts für alle, N2885 Teil Statisten: in N2867 (Mama mit offenem Haar), alles Porträts.
- N2875 Bots in der Welt, N2885 Teil Bots: in N2876 (Bots, Namensvettern).
- N2694 Figurengrößen, N2698 PixelLab-Figuren, N2718 Teil Sitzen: in N2737 (Figuren).
- N2724 runde Pfeilknöpfe, N2718 Teil Tauben, Enten, Gullys, N2714 Teil 3 (keine Tiere auf dem
  Schoß): in N2858 (Befunde vom 29.11.).
- N2652 „Was bisher geschah“: in N2856 (Tagebuch als Buch, Lesezeichen „Geschichte“).
- N2646 Nacht zum 20.11.: Abschied neu laden, Henri, Tonspeicher, Leertaste in N2872 (Großer
  Durchgang, Unterpunkt h); Haustür doppelt mit N2863, Lektorat überholt durch N2873, Reaktion nach
  verlorenem Clubkampf und Remis sichert der Dauertest `rueckmeldung.cjs` („0 Funde“), Juno nennt
  Pinewood sichert `naechsterschritt`, Umwandlung quer mit Fokus `abenteuer-zugang.spec.ts`
  („Umwandlungsauswahl quer: Fokus auf der Dame“), Deckwahl quer `abenteuer-querformat.spec.ts`.
- N2683 räumliche Geräusche, N2685 Musik in Spuren, N2686 Musik Akt 1 und 2, N2687 Musik Akt 3,
  N2691 Musik Akt 4: in N2692 (Musik und Geräusche aller Akte), je ein Unterpunkt.
- N2770 Maple Falls aufgeräumt, N2868 Gartentore: in N2904 (Befunde aus den Fotos); die Spüle aus
  N2770 ist durch den Spülenschrank aus N2904 überholt.
- N2620 neue Karten: in N2720 (Kiosk); die schon geprüften Ladenpreise sind weggelassen.
- N2708 bis N2712 Partiebesprechung: in N2721 (Meine Partien), je ein Unterpunkt.
- N2654 Akt 1, worauf achten: in N2863 (Cedar Creek, deine drei Befunde), beide Sternennacht.
- N2716 Lage im Dialog: in N2852 (Rivale an der Haltestelle); der Satz zum Varianten-Tisch in
  N2715.
- N2790 und N2791 Cedar Creek aufgeräumt: in N2855 (Bibliothek, Kellertreppe).
- N2637 Was überall gilt: Wegsperren und kurze Straßenbegegnungen in N2655, Türen und
  Innenräume in N2737, Lektorat in N2873; „nach dem Abschied spricht Ambrose nicht mehr“ sichert
  `ambrose-danach.cjs` („0 Funde“), Meldungen erst nach dem Dialog `abenteuer-querformat.spec.ts`
  („Meldung wartet, bis die Deckwahl zu ist“).
- N2800 Riverton aufgeräumt: in N2801 (Ironwood, Kanalweg, Landstraße).
- N2810 Silicon Bay und Desert Springs: in N2811 (Port Delacroix).
- N2820 Capital Arena: in N2821 (Summit City, Ghost Town, U-Bahnhof).
- N2681 Editor 1.8, N2699 und N2700 Editor 1.9, N2702 Kartenänderungen vom 20.11.: in N2861
  (Karteneditor 2.0), Fassungen 1.x überholt, die Funktionen als Unterpunkte.
- Q27-2 Clubkampf in Cedar Creek vor dem Bus: in N2873 (die Stichprobe dort ist genau diese
  Stelle), Empfehlung „so lassen“ umgesetzt.
- Q27-3 doppelte Vornamen, Q27-5 Münzen in Akt 1 und 2: in N2848 (Basar, zwei Namen), das schon
  auf beide verwies.

Durch einen Dauertest gesichert (nur Funktion, kein Urteil des Autors nötig):

- N2641 Zielpfeil nur auf Wunsch: `abenteuer-zielpfeil.spec.ts` („Zielpfeil auf Wunsch: aus, im
  Tagebuch an, zum Ziel, danach zum nächsten Schritt“).
- N2650 Münzen nur, wenn sich etwas ändert: `abenteuer-laden.spec.ts` („Belohnung: die Münzkiste
  am Flussweg, die Anzeige zählt hoch und blendet aus“).
- N2659 Abspann ohne doppelte Namen: `oberwelt/Abspann.test.ts` („nennt jeden Namen genau
  einmal“, „lässt keine Figur der Welt aus“).
- N2663 Gespräche quer: `abenteuer-quertext.spec.ts` (Seitenspalte, langes Rollen, Großbild).
- N2664 Tagebuch, Laden und Abspann quer: `abenteuer-quertext.spec.ts` („Tagebuch in voller
  Höhe“) und `abenteuer-querformat.spec.ts` („Laden: „Fertig“ steht unter den Waren“).
- N2665 Bretter quer: `abenteuer-querbretter.spec.ts` und `abenteuer-querformat.spec.ts`
  („Einstieg der Wegsperre S15: das Ziel steht vor „Ans Brett“ ganz im Bild“).
- N2670 Einleitung mit Mama: `abenteuer.spec.ts` („Einstieg: Einleitung vor dem Haus, mit Mama
  hinein, Auftrag für den Dachboden“).
- N2674 Hinweise nicht über dem Helden: `abenteuer-hinweislage.spec.ts` (hoch und quer, Held
  oben und unten).
- N2706 Kartenwahl vor der Partie: `abenteuer-deckwahl.spec.ts` („Karten behalten ihre Höhe, nur
  eine Erklärung steht da“) und `abenteuer-querformat.spec.ts` (Deckwahl quer).
- N2714 Teil 2, Katze verscheuchen: `abenteuer-tiere.spec.ts`; das Verscheuchen prüft der
  Autor ohnehin im neueren N2965.
- N2719 Gefahrenradar: `anbindung/gefahrenradar.test.ts` (Turm auf h1, ungedeckt rot, gedeckt
  nicht, drohendes Matt).
- N2728 Fenster mit Weiter-Knopf: `abenteuer-knopffenster.spec.ts` („Pflichtknöpfe ohne Rollen
  sichtbar“, hoch und quer).
- N2731 Juno begleitet dich: `abenteuer-gefolge.spec.ts` (Ortsschild, Kartenwechsel, Obststand).
- N2754 Zurück-Taste in der Ladeliste: `abenteuer-hauptmenue.spec.ts` (Rückfrage, dann
  Ladeliste, dann Hauptmenü); dazu steht die Zurück-Taste als „Nein“ in N2840.
- N2740 Teil 1, gehaltener Joystick über den Kartenwechsel: `abenteuer-gehalten.spec.ts`; Teil 2
  (Brett in Safari) bleibt als N2740.
- N2781 Ausweg bei Miss Odile: `dialog/odile-notausgang.test.ts` (dritte Niederlage, Sätze, Ambrose,
  Wüstenzug ohne Nadel). Die Regel selbst bleibt beschlossen (Regel 9, Widerspruch genügt).
- N2782 Nachspielregel in der Vorrunde: `dialog/vorrunde-nachspiel.test.ts` (sechs Niederlagen,
  1,5 Punkte, Abbruch zählt nicht, gleich ins Halbfinale). Die Regel bleibt beschlossen.

Überholt:

- Q23-1 Statisten für PixelLab: geliefert und eingebaut (PixelLab Mappe 19, Statistenrollen
  `bademeister`, `holz`, `rad`, Anglerin und Hofhelfer; Porträts in N2867).

### Optionale Erweiterungen I bis M und Selbstprüfung (Autor, 5.12.2026 abends)

Der Autor nickt alle optionalen Punkte ab, „sofern ihr das alleine machen könnt“:

- I: englische Fassung des Spiels (Spieltexte `texte/en.json`, Dialoge `dialoge/en/`; die Technik
  aus mittel-2 steht, Dokument 17). Schilder mit Schrift bleiben vorerst, wie sie sind (Regel 5
  dort). Übersetzt wird außerhalb des Repositorys und erst vollständig übernommen.
- J: zweiter Spielstand je Gerät. K: Sammelziele im Tagebuch. L: neues Spiel nach dem Abspann
  (Geschichte von vorn, stärkere Gegner, Fundstücke und Karten bleiben). M: Messung auf einem
  schwachen Handy (gedrosselte CPU, vor der Android-Veröffentlichung).
- Selbstprüfung: Haupt-Chat (Spiel) und App-Chat (App) prüfen die Punkte der Aufgabenliste
  selbst im Browser und melden dem Autor nur, was seine Entscheidung braucht. Geprüftes wird
  gelöscht und hier mit „Selbst geprüft“ und Prüfweg vermerkt; Punkte, die nur er beurteilen kann,
  bekommen „Vorgeprüft: …“.

**Englische Fassung des Spiels (Erweiterung I, 0.3.122, 5.12.2026)**

- Übersetzt sind alle Spieltexte und 81 von 84 Dialogen; die drei Dialoge von Nachspiel 4 und 5
  (Diner, Wohnzimmer, Museum) folgen, bis dahin spielt das Spiel sie deutsch (gewollter Rückfall
  von `ladeDialog`). Die Liste der noch deutschen Dialoge im Dauertest darf nur schrumpfen.
- Logik bleibt gleich: Knoten, Sprünge, Variablen und Tags sind in beiden Sprachen dieselben
  (Dauertest `pipeline/tests/test_abenteuer_englisch.py`). Ändert sich ein deutscher Dialog,
  meldet der Test die englische Datei, bis sie nachzieht.
- Stimmungen (`.stimmung`) bleiben deutsche Kennungen, weil sie Porträts wählen, kein Text.
  Rückgabetexte der Ink-Funktionen (Versteck, Kartenname, Stand des Coachs) sind übersetzt, sie
  werden nur angezeigt.
- Namen der Varianten: „Losing Chess“ (Räuberschach) und „Fog Chess“ (Nebelschach, passt zum
  Nebel im Bayou), überall gleich.
- Buchverweise im Englischen: „lesson“ allein ist eine Stunde in der Spielwelt (wie „Stunde“),
  verboten bleibt die nummerierte Lektion, „chapter“, „handbook“, „in the book“.
- Schilder mit Schrift bleiben, wie sie sind (Namen sind ohnehin englisch, Dokument 17, Regel 5).

5.12.2026, Version (setzt der Hauptchat): Nach dem Abspann, Abenteuer 4 und 5 aus
docs/spiel/34_Nach_dem_Abspann.md gebaut (N2983). Der Poststapel bei Mama hat zwei weitere Briefe:
eine Postkarte von Mr. Teague und ein Tischset von Hector; wer das Abenteuer schon begonnen hat,
liest sie ohne neuen Auftrag. „Die übrigen Säcke“ (ironwood.uebrigeSaecke): Im Wachs des zweiten
Sacks ein Spieß (#brett:turmspiess, Buch 7.6), Aufgabenrunde ironwood.saeckeSiegel (Spieß und
Abzug), danach drei Briefe von 1866 an Mrs. Calloway, Mr. Kettering und Opa Heinz in Lockport in
freier Reihenfolge: ein Questschritt mit drei Umwegen (`umwege`), der Pfeil zeigt auf den ersten
noch offenen Empfänger, dann zurück zu Teague. Belohnung: Karte Sanduhr (nach dem Abspann sonst
nicht zu bekommen), 30 Münzen, Fund Siegelwachs; im Museum hängt das Dankschreiben an der Stelle
der Infotafel (Möbel mit `wenn`, keine neue Kartenfassung). „Die Pacht“ (mapleFalls.pacht):
Aufgabenrunde mapleFalls.pachtSets (Matt in zwei, Mattbilder), Simultan mapleFalls.schachabend an
fünf Brettern (Stellungsduelle aus den Abbildungen 3.66, 2.27, 3.71, 5.30, 11.12, mit der Engine
zwischen +1,2 und +2,4 und ohne kurzes Matt geprüft, mindestens 3 Siege), danach Fund Tischset
Nr. 1, 25 Münzen und ein zweites gerahmtes Tischset (#brett:anastasia, Buch 7.37). Hectors
Tischsets (hectorSets) und der Gegner des Tages bleiben unverändert; ohne Buch spielbar (keine
Buchübungen). Abweichungen vom Konzept: Am Simultan spielen Mama, Juno, Sam, Mr. Abernathy (neues
Gegnerprofil mapleFalls.abernathy) und Coach Delgado statt Mrs. Calloway, Carla und Mr. Pratt, die
weder Porträt noch Gegnerprofil haben; der Aushang an der Kasse ist nur erzählt (kein
Kartenobjekt); das Siegel ist eine Aufgabenrunde statt eines einzelnen Rätsels; die Sanduhr liegt
als Spielkarte im Postsack. Bilder: Der zweite Rahmen ist neu gezeichnet
(bildwuensche/tischsets.py, tischset_gerahmt_zwei.png im privaten Paket, Katalog
mf12TischsetGerahmtZwei), das Dankschreiben nimmt vorläufig das Partieformular, die Fundbilder sind
vorläufig wiederverwendet (Umschlag, Schlussstellung der Fernpartie). Gesamtsimulation: Ein
bekannter Herausforderer wird auch angesprochen, wenn er Ziel eines Umwegs ist (Opa Heinz), und die
Rückkehr reist weiter, sobald ein anderer Umweg gilt (sonst blieb sie beim ersten Empfänger).

**Nachspiel 4 und 5 englisch (0.3.123, 5.12.2026)**

- Damit ist das ganze Spiel englisch (84 von 84 Dialogen); die Liste der noch deutschen Dialoge im
  Dauertest ist leer. Wortwahl (Widerspruch genügt): „The Other Sacks“, „The Lease“, Tischset
  „placemat“, Mamas „Spatz“ „sweetheart“, Kettering: „no train will ever run on this route“.

**Selbst geprüft (5.12.2026)**

- N2973: „Im Buch nachlesen“. Prüfweg: Oberflächentest „Im Buch nachlesen: Blatt mit Gabel und Abb.
  7.2, zurück im selben Gespräch“ und Komponententest ImBuchKnopf (kein Knopf in Chessfare allein)
  grün; die beiden „noch offen“ sind Ankündigungen.
- N2965: Verscheuchen. Prüfweg: tierweg.test.ts (Hase läuft verscheucht zur Seite; ohne freies Feld
  lässt das Tier durch) und abenteuer-tiere.spec.ts (Katze: „Verscheuchen“ macht das Feld frei)
  grün.
- N2963: Zum Kartenanfang, Zaun. Prüfweg: Eigene Probe am iPhone-Format: Menüpunkt „Feststecken? Zum
  Kartenanfang“ setzt den Helden von 30,20 auf den Start 3,24; Laufhilfe am Zaun durch
  heldlauf.test.ts (Fußstreifen nie in gesperrter Zelle) abgedeckt.
- N2840: Selbst speichern und laden. Prüfweg: abenteuer-hauptmenue.spec.ts (grau im Gespräch,
  „Gespeichert.“, Liste, Löschen mit Rückfrage) grün; eigene Probe: speichern, laufen, laden setzt
  den Helden zurück.
- N2753: Spielstände, zwei Tabs, „Weiter“ nach der Partie. Prüfweg: abenteuer-hauptmenue.spec.ts,
  abenteuer-platzwechsel.spec.ts und abenteuer-randfaelle.spec.ts (zwei Stände, Neuladen, zweiter
  Tab, Partie nach Neuladen) grün; Schließen am Handy entspricht dem Neuladen-Test.
- N2902: Chessfare: Daten und Rechtliches. Prüfweg: abenteuer-fassung.spec.ts (Fenster „Deine
  Daten“, Zurück ins Spiel, Lizenzen; Fassung „voll“ ohne Eintrag) und DatenUndRechtliches.test.tsx
  (Impressum, Datenschutz in neuem Tab) grün.
- N2842: Name nur beim Start, Rivale per Zufall. Prüfweg: Eigene Probe: neues Spiel bietet nur Name
  und Held/Heldin, Spielmenü ohne Namensfeld und ohne Rivalen; Auslosung halb/halb in
  anbindung/rivalzufall.ts.
- N2780: Mira nach „Atme“ in der Revanche. Prüfweg: desert-springs-garage.ink setzt vor jedem der
  vier Clubkampf-Starts atmeInDieserPartie = false, Moment nur einmal (atmeMomentGesehen);
  staerkewechsel.test.ts grün.
- N2662: Schnell tippen. Prüfweg: abenteuer-doppeltipp.spec.ts (Doppeltipp auf „Weiter“ wählt keine
  eben erschienene Antwort) grün, dazu Spieler-Durchlauf „eilig“ mit Wache.

**Befunde der Selbstprüfung behoben (0.3.123, 5.12.2026)**

- Schriftzug „Chessfare“ mittel: „fare“ ist auf dunklem Grund (Hauptmenü mit Navy-Verlauf,
  Startkarte im dunklen Farbschema) creme statt navy (N2830).
- Jo nach dem ersten Sieg: Dialog und Einstieg passen zur ganzen Partie von vorn (N2725). Allgemein
  gilt: Spielt eine Begegnung mit eigener Stellung von vorn (freiestart.ts), zeigt der Einstieg den
  Schlüssel `…vorherFrei` oder gar keinen, nie mehr „Die Stellung steht schon“
  (`einstiegstext`, anbindung/kurzformtexte.ts).

**Sammlung im Tagebuch (Erweiterung K, 0.3.125, 5.12.2026)**

- Neues Lesezeichen „Sammlung“ („Collection“) mit Stern hinter den Funden (N2987): je Sammelziel
  „x von y“ mit Balken, volle Sammlungen mit goldenem Rand, Stern und „Vollständig!“ (nur Text und
  Farbe, keine neuen Bilder); darunter die Fundstücke nach Ort zum Aufklappen. Regeln in
  `app/src/abenteuer/regeln/sammlung.ts` und `sammlungfunde.ts`, Anzeige in
  `oberwelt/SammlungSeite.tsx`, Aussehen in `sammlung.css`.
- Alles aus dem vorhandenen Spielstand abgeleitet, kein neues Speicherfeld: Funde, Nadeln (Clubs aus
  orte.json), Goldnadeln, Straßengegner (gegner.json Rolle „strasse“, ein Sieg im Protokoll),
  Herausforderer (Siege der getroffenen Bots), Varianten (Feld `variante` der Begegnungen, gespielt
  heißt: eine ihrer Begegnungen hat einen Ausgang außer „abgebrochen“), dauerhafte Karten, bestandene
  Rätselrunden, besuchte Orte ohne die beiden Erinnerungen, erledigte Quests. Die Fundreihen
  Finch-Jagd, verlorene Seiten, Spuren von Perfect Move und Kreidespringer stehen erst da, wenn ihre
  Suche begonnen hat (Stück gefunden oder Quest angenommen); Herausforderer, Varianten und
  Goldnadeln erst nach dem ersten Kontakt. Titel der Fundreihen sind die Titel ihrer Quests.
- Nicht dabei: Gegner des Tages (der Stand merkt nur den Tag des letzten Siegs, das Protokoll
  unterscheidet Tagespartie und Partie der Geschichte nicht) und Ambroses Blickpunkte (nach dem
  Abschied nicht mehr zu erreichen, die Sammlung wäre nie vollständig zu machen).
- Spoiler-Schutz: Fehlende Funde haben weder Namen noch Bild, nur „?“. Der vage Ortshinweis ist die
  Gruppe selbst („Riverton 3 von 5“), nur für besuchte Orte; Funde an unbesuchten Orten stehen
  namenlos unter „Orte, an denen du noch nicht warst“. Neues Feld `nachspiel: true` in funde.json
  (Schema `abenteuer-funde`, optional) für die Funde der Nachspiel-Abenteuer (Kreide von Lily,
  Gästebuchseite, Rechenschieber, Siegelwachs, Tischset Nr. 1): Sie zählen von Anfang an mit, stehen
  vor dem Abspann (`abschiedGesehen`) aber ohne Ort unter „Noch nicht zu finden“, danach an ihrem
  Ort. Neue Nachspiel-Funde bekommen das Feld mit.
- Die Namen aller Funde stehen im Dokument (Suche und Vorleser wie bei allen Seiten des Buchs), die
  Bilder lädt ein Ort erst beim Aufklappen.

**Neues Spiel+ nach dem Abspann (Erweiterung L, 5.12.2026, freigegeben vom Autor)**

- Weg: Knopf „Neues Spiel+“ („New Game+“) im Hauptmenü unter „Fortsetzen“ und im Spielmenü in
  der Welt, nur wenn der Stand den Abschied gesehen hat (`abschiedGesehen`, gleich danach läuft
  der Abspann). Rückfrage nennt, was bleibt und was neu beginnt. Ja legt einen **neuen
  Speicherplatz** an (`regeln/durchlauf.ts`, `naechsterDurchlauf`); der fertige Stand ruht in der
  Ladeliste. Grund: Nichts geht verloren, der Leser kann ins Nachspiel des ersten Durchlaufs
  zurück, und die Clubnadeln des zweiten Durchlaufs stehen getrennt (R10, V5) ohne neues Feld.
- Entscheidung je Feld des Spielstands:
  - **Bleiben:** `held` (Name, Figur), Dialogvariable `rivalin` (Rivale oder Rivalin gilt fürs
    ganze Spiel), `funde` und dazu je Fund `gefunden<Fund>` (sonst böten Dialoge einen Fund
    erneut an, den `mitFund` nicht mehr gibt; Albescus Schuppen bliebe zu), `karten` (mit
    Anzahl), Wertungen `wertung`, `eingangswertung`, `eingangPartien`, `wertungPartien`,
    `appWertungZuletzt` (Verknüpfung mit der Wertung der App), `vorratGenutzt` (keine
    Wiederholung der Vorratsstellungen).
  - **Neu:** `begonnen` (neuer Platz), `handlung` (Akt 1, `durchlauf` + 1), `position`, `clubs`,
    `quests`, `figuren`, `muenzen` (0: mit dem Vermögen nach dem Finale wären alle Läden sofort
    leer gekauft, die Wirtschaft rechnet ab 0), `gegenstaende` (Fahrrad, Fahrkarte, Taschenlampe,
    Monatskarte öffnen Wege der Geschichte; behalten, übersprängen sie Akt 1 bis 3; die
    Kartentasche kommt wie im ersten Durchlauf wieder), `besuchteOrte` (Schnellreise erst nach dem
    Fußweg, W2), `fragmente`, `eintraege`, `protokoll` (Überheblichkeit zählt neu), `runden`, alle
    übrigen `dialogvariablen`, `spielzeitSekunden`, `spielzeitJeOrt`, `spieluhr`, `ansprachen`,
    `verfolgteQuest`, alles Laufende (Partie, Karten, Runde, Ergebniskarte, Rückmeldung).
- Stärkere Gegner: R10 (+300) über `postGameAufschlag` in `oberwelt/auftraege.ts` für jede
  Begegnung (Straße, Club, Story, Turnier, Simultan, Wegsperren, Lektion). Neu: Aufgabenrunden
  rechnen im zweiten Durchlauf die Schwierigkeit mit A + 300. Bewusst ohne Aufschlag: die
  Herausforderer (Bots der App spielen fest wie dort, Dokument 33); der Gegner des Tages hat den
  Aufschlag schon immer (Nachspiel).
- Doppelte Belohnungen: Schenkt im zweiten Durchlauf eine Quest oder ein Dialog (`gibKarte`) eine
  **dauerhafte** Karte, die der Held schon hat, gibt es statt dessen 25 Münzen
  (`KARTENERSATZ_MUENZEN`, etwa der Preis der billigsten dauerhaften Karten, halbe erste
  Clubnadel), beim Dialog mit Meldung „Die Karte … hast du schon“. Verbrauchskarten bleiben
  Karten (sie werden verbraucht wie im ersten Durchlauf). Funde gibt es ohnehin nur einmal
  (keine zweite Meldung, keine zweiten Fundmünzen).
- Anzeige: „Durchlauf 2 · Akt 1 · Maple Falls · …“ in Fortsetzen und Ladeliste (nur ab dem zweiten
  Durchlauf; das Tagebuch bleibt unberührt). Ältere Stände laden unverändert (`durchlauf` fehlt
  oder ist kaputt → 1). Im Spiel allein (Chessfare) gleich.
- Die Gesamtsimulation spielt weiter nur den ersten Durchlauf; einen zweiten stößt sie nicht an.

**J zweiter Spielstand: gab es schon (6.12.2026)**

- Seit 27.11.2026 hat das Abenteuer beliebig viele Speicherplätze (anbindung/speicherplaetze.ts,
  Ladeliste im Hauptmenü, Wunsch des Autors „beliebig viele wäre wohl besser“). Erweiterung J
  ist damit erfüllt; „Neues Spiel+“ (0.3.126) legt ebenfalls einen eigenen Platz an.

**M Messung mit gedrosselter CPU (6.12.2026, Chromium, Messlauf abenteuer-zeitlupe)**

- Gemessen: Kartenwechsel Maple Falls ↔ Park, je 6 Wechsel bei 1×, 4×, 6× und 10× Drosselung
  (10× entspricht grob einem sehr schwachen Android-Handy).
- Lauftempo nach dem Wechsel in allen Stufen 99 bis 103 % des Solls: keine Zeitlupe mehr
  (zeitbasis.ts wirkt auch bei 10×).
- Bis die Bewegung flüssig ist: 1× 0,15 bis 0,25 s, 4× 0,5 bis 0,9 s, 6× 0,7 bis 1,3 s,
  10× 1,4 bis 2,4 s. Längstes einzelnes Bild bei 10× 1,3 s (Maple Falls, große Karte), danach
  läuft es mit vollem Tempo; in den ersten 3 s bei 10× etwa 20 Bilder je Sekunde.
- Urteil: Für die Android-Veröffentlichung reicht das; ein schwaches Handy stockt nur kurz beim
  Kartenwechsel. Möglicher späterer Gewinn: Bilder der Nachbarkarten vorab dekodieren, um das
  längste Bild bei 10× zu kürzen (nur wenn Leser es melden).

6.12.2026, Version (setzt der Hauptchat): Nach dem Abspann, Abenteuer 6 und 7 aus
docs/spiel/34_Nach_dem_Abspann.md gebaut (N2988), deutsch und englisch. Der Poststapel bei Mama hat
zwei weitere Karten: Tamsin schreibt für Eli („Klopf einfach!“), Theo schickt seine Postkarte („Acht
Kinder, ein Heizlüfter, kein Bildschirm.“); wer schon dort war, liest sie ohne neuen Auftrag
(Quests wegRivertonIronwood.postTamsin, siliconBay.postTheo).

- „Bitte klopfen“ (wegRivertonIronwood.bitteKlopfen, weg-riverton-ironwood.ink): Nach dem Epilog
  sind die Bretter vom Wärterhaus ab, an der Tür „Bitte klopfen. Wirklich.“ Eli schreibt mit Kreide
  von innen ans Fenster. Dort steht seit dreißig Jahren die Fernpartie seines Großvaters mit den
  Schiffern (#brett:haengendebauern, Abb. 5.22, hängende Bauern c5 und d5). Fensterpartie im Format
  „Vorteil herausarbeiten“ aus Abb. 5.22 (die Stellung ist ausgeglichen, Engine +0,1; 12 Züge, Weiß,
  mindestens +1,0), danach macht Eli die Tür auf:
  Partie aus der Grundstellung gegen Eli (neues Gegnerprofil, aktuell −150, Verteidiger). Jeder
  Ausgang führt weiter; Eli sagt sein erstes Wort laut („Noch eine“). Belohnung: 15 Münzen, Fund
  Kreide vom Wärterfenster.
- „Unter dem Heizlüfter“ (siliconBay.kellerclub, neue Datei silicon-bay-kellerclub.ink): Die Tür von
  Ames leerem Kurzwarenladen am Hafen (neuer Übergang kellerclubTuer, nur nach dem Epilog; Ames
  steht zwei Felder weiter links) führt in den neuen Innenraum siliconBay.kellerclub (14 × 13,
  Steinboden, Backstein, Treppe, Kreidetafel, vier Rundtische ohne Uhren). Dr. Lin, Theo, Nova und
  fünf Kinder als Statisten (drei mit Satz). Ablauf: Theos drei Fallen (Aufgabenrunde
  siliconBay.kellerFallen, Thema Falle), dann Nova ohne Karten und ohne Uhr (Begegnung
  siliconBay.kellerNova, Gegnerprofil siliconBay.novaKeller, aktuell +50, Eröffnung frei), dann
  Dr. Lin: Novas erstes freies Turnier, das Plakat hängt danach an der Nordwand (Möbel mit `wenn`
  kellerclubFertig). Belohnung: 30 Münzen, Fund Novas Turnierplakat, Tagebucheintrag.
- Abweichungen vom Konzept (Widerspruch genügt): Bei 6 Schiffer statt Lokführer (unter der Brücke
  fährt der Kanal); kein Innenraum, alles an Fenster und Tür; Eli steht nicht auf der Karte und
  spricht nur durch die Kreide (Erzählzeilen wie Caleb in Abenteuer 1: eine Figur, deren Bedingung
  umschlägt, liefe sonst vom nächsten Übergang herein), daher auch kein Tagesablauf; die Karte von
  Tamsin ist neu (der Zettel allein hätte das Abenteuer nur durch Zufall gefunden). Bei 7 eine
  Innenkarte statt zwei (Tür, Treppe, Keller); eine Aufgabenrunde mit drei Fallen statt des
  Simultans gegen fünf Kinder (ein Simultan zeigt für jedes Brett ein Porträt, die Kinder haben
  keins, und das Konzept will kein neues Porträt); ein Fund statt des Bretthintergrunds
  „Kellerclub“; der Heizlüfter ist nur erzählt. Lin, Theo und Nova stehen weiter auch in der
  Akademie (bisheriger Stand, nicht angefasst).
- Bilder vorläufig: Elis Porträt ist das von Ike, die Fundbilder sind Kreide 2 und der
  Teilnehmerausweis, Novas Plakat ist ein Klassenzimmerplakat (pd6Plakat). Bildwünsche: Porträt
  Eli, Fundbild Kreidestück, Fundbild und Wandbild Turnierplakat, Heizlüfter als Möbel,
  Bretthintergrund Kellerclub. Neu im privaten Paket: spiel/grafik/karten/siliconBay.kellerclub.png
  (Hintergrund aus kartenbild, nicht committet).
- Prüfungen: Die Bildprüfung der Übergänge meldet für kellerclubAusgang drei Befunde (sie erwartet
  innen eine Tür in der Südwand, weil der Keller direkt von der Straße betreten wird; eine
  Treppe im Keller ist hier richtig). Sprecherort und Erzählzeit je ein Eintrag mit Grund
  (linKeller ist nicht Lin in der Akademie; Theos Postkarte beschreibt einen Weg, kein Gehen im
  Gespräch).
- Wirtschaft: Mit 6 und 7 hat der sparsame Spieler am Ende 555 Münzen (beim Abspann unverändert
  205); die Grenze der Wirtschaftsauswertung steigt deshalb von 500 auf 600
  (gesamtsimulation-wirtschaft.cjs, test_abenteuer_simulation.py). Das Hauptspiel ändert sich nicht.

## Gemini für Bilder generell, zwei Anzeigefehler (6.12.2026, 0.3.128)

- Der Autor erlaubt, Gemini generell für die Bilderzeugung zu nutzen; sein Ausgabenlimit bremst,
  wenn es zu viel wird. Regel 7a bleibt: Gemini erzeugt nur, beurteilt wird von Claude. Ein Helfer
  erzeugt die offenen Bildwünsche (Nachspiel-Abenteuer 1, 4 bis 7, die 9 älteren Bilder).
- Spielmenü: Uhrzeit („Tag 1, Morgen, 8 Uhr“) steht als eigene Zeile über „Warten …“; vorher
  liefen beide in einer Überschrift ineinander (Selbstprüfung 5.12.2026).
- „Spiel geladen …“ steht unter der Knopfreihe statt über 🎫 und dem Sonnenstand; sind die Münzen
  im schmalen Hochformat unter die Reihe gerückt, steht der Hinweis darunter wie eine Meldung.
- Die Empfehlungen zu den offenen Punkten aus Erweiterung H gelten als angenommen (Autor,
  6.12.2026): englische Glossar-Zuordnung im Spiel, `#buch:`-Verweise nur bei laufender Buch-App.

## Spielmenü getauscht, englische Brettbeispiele (6.12.2026, 0.3.129)

- Spielmenü: „Weiterspielen“ steht oben als Hauptknopf, „Zurück zur App“ unten als Nebenknopf
  (Wunsch des Autors, „in allen Versionen“; in Chessfare allein gibt es „Zurück zur App“ nicht).
- Brettbeispiele haben ein Pflichtfeld `konzeptEn`: Beschriftung im englischen Spiel und Suche
  im englischen Glossar für „Im Buch nachlesen“. Kennt das deutsche Glossar das Konzept, ist es
  genau der Begriff der Übersetzungstabelle (test_abenteuer_brettbeispiel_englisch.py). Damit ist
  der offene Punkt „englische Glossar-Zuordnung“ aus Erweiterung H erledigt.
  6.12.2026, Bilder der Nachspiel-Abenteuer aus Gemini (Version setzt der Hauptchat): Der Autor erlaubt
  Gemini ab jetzt generell für Bilder (6.12.2026); Regel 7a bleibt, Gemini erzeugt nur, Freistellen,
  Raster, Zuschnitt, Wahl und Prüfung am vergrößerten Bild macht Claude. Werkzeug im privaten Paket
  werkzeuge/bildwuensche_0612.py (Rohbilder ki-roh/bildwuensche_0612/), 23 Gemini-Aufträge: 5 zum
  vollen Preis (Proben Rechenschieber, Heizlüfter zweimal, Caleb in zwei Schritten), 18 im Stapel zum
  halben Preis (8 + 1 Nachspielbilder, 9 ältere Bilder; jeder Stapel war in wenigen Minuten fertig).
- Eingebaut: Porträtblätter Caleb (gegner.json mapleFalls.caleb, vorher Zeitungsjunge) und Eli
  (wegRivertonIronwood.eli, vorher Ike) nach spiel/portraets/blatt/; Elis Blatt kam als 4 × 2 und ist
  aus sechs Feldern neu gelegt. Fundbilder Rechenschieber, Siegelwachs, Tischset Nr. 1, Kreide vom
  Wärterfenster, Novas Turnierplakat (funde.json, eigene Dateien statt Zahnrad, Umschlag,
  Schlussstellung, Kreide 2, Teilnehmerausweis). Kartenbilder iw33Dankschreiben (Museum statt
  Partieformular), sbKellerPlakat (Kellerclub statt Klassenzimmerplakat pd6Plakat), sbHeizluefter
  (Kellerclub, Ostwand, Feld 12/6, Sperre und Linie am Fuß) und gtSteinSchild (Ghost Town, am Kopf des
  Steins ohne Namen, `wenn` steinSchildGesehen, in beiden Fassungen der Außenkarte).
- Kartenbilder in doppelter Auflösung (`quelle_fein`, `fein: 2` wie das Fahrrad vom 4.12.): Gemini
  zeichnet etwa doppelt so fein wie verlangt; auf Spielgröße gelesen wurden Schrift, Gitter und
  Springer zu Klecksen (Probe Heizlüfter). Die grobe Fassung für Prüfungen entsteht durch Halbieren
  der feinen; Nacharbeit (Farbzahl, farbiger Umriss, Palette) auf beiden, so bleibt die
  Bildqualitätsgrenze bei 9 (alle vier neuen ohne Befund über der Grenze). Neu in gemini_bilder.json,
  deckrahmen.json.
- Bretthintergrund Kellerclub: kein Gemini-Brett. Die Bretter des Abenteuers sind gerechnete Stile
  (brettstile.ts); es gibt im Paket kein einziges gemaltes Brett, ein einzelnes fiele heraus. Novas
  Partie (begegnungen.json) trägt jetzt `brett: turniervinyl`, das grün-weiße Clubbrett; vorher galt
  das Glasbrett von Silicon Bay, das Gegenteil des Kellers ohne Bildschirm. Theos Fallen bleiben auf
  dem Ortsbrett, weil das Schema der Runden als eigenes Brett bisher nur „kaminholz“ zulässt.
- Nicht gemacht: Kartenfigur für Caleb. Figuren mit Bewegung kommen von PixelLab (keine Schnittstelle
  hier); Caleb bleibt erzählt.
- Dritter Versuch der neun älteren Bilder ohne brauchbare Neufassung (werkzeuge/neuerzeugung_0412.py,
  `ZUSATZ_D3`, `ABGELEHNT_D3`): keins übernommen. Fichte, Sämling, Taschenlampe ohne Messgewinn;
  Gartentor schlechter; Jungtanne olivgelb wie ein Busch; Lattentor, Schaukelstuhl und kurzes
  Geländer wieder mit dunkel gefüllten Lücken (die Messung wurde besser, das Bild nicht);
  Fahrrad klein ist die Prüffassung der feinen und muss zu ihr passen. Gemini füllt schmale Lücken
  (ein bis zwei Spielpixel) auch auf ausdrückliche Bitte dunkel; für diese Bilder bleibt nur
  Handarbeit oder ein Kauf.

## Chessfare allein: Menüs der Buch-App im Spielstil (6.12.2026)

- Wunsch des Autors: In der Fassung „spiel“ sollen alle Menüs im Spielstil erscheinen; die
  Lizenzseite öffnete im Stil der Buch-App.
- Umsetzung: main.tsx schreibt die Fassung als Merkmal `data-app-fassung` an das Wurzelelement
  (pwa/fassung.ts, markiereFassung). Die neue Stildatei abenteuer/spielstil-app.css zeigt unter
  `data-app-fassung="spiel"` alle Bildschirme außerhalb des Spielvollbilds (Deine Daten, Über die
  App mit Fehler melden und App weitergeben, Lizenzen) und die Absturzseite im Stil des
  Spielmenüs: Nachtgrund wie im Hauptmenü, Kopfzeile mit Titel in Gold und Pixelschrift, Zurück
  als Pixelknopf, Fenster (.karte, Blätter) auf Creme mit goldenem Pixelrahmen, Knöpfe im
  Pixelrahmen. Update-, Sicherungs- und Speicherhinweis nehmen in dieser Fassung überall die
  Spielfarben. Hell und dunkel gleich (feste helle Werte wie die Spielfenster).
- Die Werte des Spiels (--spiel-*, Pixelschrift) stehen jetzt in abenteuer/spielwerte.css, das
  main.tsx für die ganze App lädt, damit sie auch vor dem Nachladen des Spiels gelten (etwa auf
  der Absturzseite). spielfarben.css behält Regeln und Knöpfe.
- Nicht geändert: die Fassungen „voll“ und „buch“; Impressum, Datenschutz und Installationsseite
  sind eigene statische Webseiten (Rückfrage N2990).
- Geprüft: tests/e2e/abenteuer-fassung.spec.ts (Lizenzen im Spielstil hell und dunkel, Buch-App
  unverändert).

## Deck für 5 Karten, Refresh, Kartentasche entfällt (6.12.2026, Version setzt der Hauptchat)

Wunsch des Autors: „Man kann insgesamt 5 Karten in jedes Spiel mitnehmen, bis zu 3 identische, und
wir führen noch eine Art Refreshkarte ein, die sehr teuer ist, aber die schon gespielten Karten
erneuert. Wenn es dadurch zu leicht wird, könnten wir die Elosteigerung von Stadt zu Stadt, Club zu
Club entsprechend anpassen.“ Umgesetzt mit diesen Auslegungen (Widerspruch genügt, N2992):

- Deck: 5 Karten für jeden (`DECKGROESSE`, vorher 3). Bis zu 3 gleiche (`HOECHSTKOPIEN`) nur bei
  Verbrauchskarten für die Partie und nur so oft, wie man sie besitzt; dauerhafte Karten und
  Karten vor der Partie (Farbwahl, Vorgaben, Schmeichelei) je Sorte einmal, weil eine zweite
  Kopie nichts bewirkt. Höchstens eine Vorgabe bleibt (zwei Vorgaben wären zusammen mehr als jede
  starke Karte, und der Gegner würde sichtbar „geschwächt“ statt geholfen). Das Deck war im
  Spielstand schon eine Liste mit Wiederholung (seit 4.12.2026).
- Kartentasche entfällt: „insgesamt 5“ wörtlich, eine Tasche für eine sechste Karte widerspräche
  dem. Sie wird im Eisenwarenladen Ironwood nicht mehr verkauft; ein anderer Nutzen hätte
  450 Münzen für etwas Kleines verlangt (der Höchstbestand je Karte wird nie erreicht). Wer sie
  schon hat, bekommt beim Laden des Spielstands 450 Münzen zurück (speicher/abenteuerstandLesen.ts).
  Als teures Ziel für Münzen tritt der Refresh an ihre Stelle.
- Refresh (Kennung `refresh`, deutsch und englisch „Refresh“, die Sprachprüfung meldet nichts;
  Regelwerk R24a): Verbrauchskarte, Stufe stark (Nadel höchstens Bronze), belegt einen Platz,
  höchstens einmal im Deck. Spielbar, sobald in der Partie eine andere Karte gespielt ist; dann
  liegt jede schon gespielte Karte des Decks noch einmal bereit, Kopie für Kopie. Abweichung vom
  Auftrag des Hauptchats („Verbrauchskarten“): auch dauerhafte Karten (Fingerzeig, Werkzeuge)
  kommen zurück, weil der Autor „die schon gespielten Karten“ schreibt und auch sie nur einmal je
  Partie gehen; die Regel ist für Kinder so einfacher („alles, was du gespielt hast“). Nicht
  zurück: der Refresh selbst, Karten vor der Partie, freie Karten der Begegnung.
- Besitz: Erneuerte Karten gelten nur in dieser Partie und werden beim zweiten Spielen nicht noch
  einmal abgezogen; der Besitz bleibt verbraucht. Grund: Ein Refresh, der den Besitz zurückgibt,
  wäre eine Münzmaschine (drei Flüstern zurück = 120 Münzen) und sein Wert hinge an den Preisen.
- Preis 250 Münzen im Antiquariat Desert Springs (Ende Akt 3) und in der Raststätte Crossroads
  (Akt 4): teurer als jede andere Karte (Läufervorgabe 200), starke Karten erst ab Akt 3 (Ziel der
  Wirtschaftsprüfung). Der sparsame Spieler hat beim Abspann 205 Münzen, nach dem Nachspiel 555;
  der normale beim Abspann 80. Den Refresh kauft man also bewusst, meist für einen schweren
  Clubkampf oder nach dem Abspann. Kein Fund, keine Belohnung (er soll etwas Besonderes bleiben).
  Wirtschaftsprüfung nachher unverändert für den sparsamen und normalen Spieler (Rest 555 und 330),
  alle Ziele ja; sie rechnet den Refresh nicht als Karte, die allein spielt.
- Bild: Motiv aus Gemini (6.12.2026 abends, `karten/refresh.webp`): verblasste Karten fliegen in
  einem goldenen Bogen über den Schachtisch und werden hell, als sie in der offenen Hand landen.
- Wiedereinstieg (R15) Kopie für Kopie: Nach dem Kipppunkt gespielte Verbrauchskarten fallen aus
  dem Deck. Vorher lagen sie im Wiedereinstieg wieder spielbar da, obwohl sie schon aus dem Besitz
  abgezogen waren; umgekehrt war nach einer vor dem Kipppunkt gespielten Kopie auch die zweite,
  noch ungespielte nicht mehr spielbar (oberwelt/partiestart.ts zog Gespieltes doppelt ab; behoben). Ein Refresh vor dem Kipppunkt gilt
  weiter, einer danach ist verbraucht und seine Erneuerung entfällt.
- Balance (Wunsch: „Wenn es dadurch zu leicht wird …“): keine Änderung der Elo-Steigerung.
  Messung mit dem neuen Messlauf `app/src/abenteuer/kartenwert.messung.ts` (Clubkampf in voller
  Länge, echter Clubchef nach gegner.json, Leser als Bot in Lesestärke E wie wegsperren.messung,
  der jeden groben Fehler ab 2 Bauern nach der Antwort des Gegners mit einer Zweiten Chance
  zurücknimmt, also eine obere Schranke), je Zelle 22 bis 24 Partien an denselben Saaten,
  Punkte des Lesers ohne Karte / 3 Rücknahmen / 6 Rücknahmen (3 Zweite Chancen und Refresh):
  Club 1 (E + 220) bei E 800: 62 % / 83 % / 76 %; Club 4 (E + 400) bei E 800: 42 % / 61 % / 41 %;
  Club 4 bei E 1200: 46 % / 35 % / 55 %; im Mittel 50 % / 60 % / 57 %. Drei Rücknahmen helfen in der unteren Hälfte deutlich;
  das war schon mit dem Deck für 3 möglich (dreimal Zweite Chance seit 4.12.2026). Mehr als drei
  bringt nichts Messbares (Streuung etwa ±10 Prozentpunkte): Der Bot findet nach der Rücknahme
  oft den nächsten Fehler. Dazu bleibt Gold nur ohne Karten, und der Refresh kostet 250 Münzen
  je Partie. Falls Spieltests anderes zeigen, ist der nächste Hebel der Clubchef-Abstand
  (heute 160 + 60 · n, etwa 220 bis 640; Vorschlag dann 190 + 65 · n, 255 bis 710), Regelwerk R4.

## Kartenfächer und Ambroses Kartenlehre (6.12.2026)

- Wunsch des Autors: fünf Karten im Hochformat als Fächer, quer nebeneinander, wenn sie passen;
  beim allerersten Spielen jeder Karte erklärt Ambrose sie ausführlich mit Beispielbrettern, die
  aufpoppen; später zeigt Gedrückthalten die Erklärung noch einmal.
- Hand (anbindung/faecherlage.ts): Die Spalte unter dem Brett misst ihre Breite. Bleibt jede Karte
  nebeneinander mindestens 72 px breit, liegen die Karten in einer Reihe (wie bisher), sonst als
  Fächer: überlappend, um höchstens 8 Grad gedreht, auf einem leichten Bogen, jede mit mindestens
  44 px sichtbarem Streifen (auch sechs Karten auf 320 px). Die angetippte Karte hebt sich heraus.
  Hoch und quer gilt dieselbe Regel; nur die Breite entscheidet. Gemessen: Quer (844 × 390 und
  667 × 375) passen fünf Karten nicht bequem nebeneinander (unter 70 px je Karte; vorher brach die
  fünfte in eine abgeschnittene zweite Reihe um), also Fächer; bis vier Karten Reihe.
  Die Fächerebene ist isoliert (`isolation: isolate`), damit die gehobene Karte nie über
  Kartenblick oder Lehre liegt; Name und Motiv stehen im Fächer links, im sichtbaren Streifen. Reduzierte Bewegung: keine
  Drehung und kein Aufpoppen. Die Deckwahl behält ihre wischbare Reihe.
- Kartenlehre (inhalte/abenteuer/kartenlehre.json, Schema abenteuer-kartenlehre): je Karte zwei
  bis drei Seiten mit Ambroses Text und einem Beispielbrett aus brettbeispiele.json; alle 40
  Sorten und die angekündigte Karte „Refresh“. Werkzeugkarten zeigen genau die Stellung der
  Werkzeugseite der App (Abbildung aus dem Buch) mit den Markierungen, die das Werkzeug selbst
  setzt, und dessen Legende und Befund aus den App-Texten. Die übrigen Karten nehmen
  Buchabbildungen (Feld `buch`, geprüft: gleiche Stellung wie die Abbildung) oder die Grundstellung
  (Vorgaben). „Im Buch nachlesen“ erscheint nur, wenn das Buch in der Fassung da ist.
- Ablauf: Die erste Lehre kommt vor der Wirkung (nach „Ausspielen“), die Uhr steht so lange;
  Escape oder Zurück bricht ab, ohne zu spielen. Gemerkt wird `erklaerteKarten` im Spielstand.
  Fehlt Ambrose (Tiefpunkt, nach dem Abschied), wartet die Lehre; per Langdruck steht sie dann
  als Erinnerung ohne Porträt da. In der Deckwahl erklärt Ambrose Karten „vor der Partie“ beim
  ersten Hineinlegen (sie wirken dort). Die erste Lehre trägt den Hinweis „Gedrückt halten erklärt
  die Karte erneut“.
- Langdruck (anbindung/useLangdruck.ts): 500 ms still halten (Wackeln bis 10 px), in Partie und
  Deckwahl; ein goldener Balken läuft dabei voll. Das Kontextmenü (rechte Maustaste, Menütaste)
  öffnet dasselbe; im Kartenblick steht dazu der Knopf „Erklären“. Gesperrte Karten bleiben
  dafür bedienbar (`aria-disabled` statt `disabled`), spielen aber nicht.
- Prüfungen: pipeline/abenteuer/kartenlehre.py (jede Karte hat ihre Lehre, Texte de und en,
  Bretter da), neue Prüfarten `kandidaten`, `vorgabe`, `material` in brettbeispiel_pruefung.py,
  Buchstellungen in brettbeispiel.py.

## Kartenfunde des Autors und Großkacheln (6.12.2026)

- Anlass: acht Funde des Autors auf dem Handy, die keine Prüfung und keine Vorschau zeigte.
- Wasserfall (Park Maple Falls): Der Bach über der Kante war schmaler als der Fall. Er ist jetzt
  oben so breit wie der Fall (Raster Reihe 0, Spalten 30 bis 33).
- Brett auf der Bank am Teich (Park): Es lag auf der Lehne der seitlich gesehenen Bank. Jetzt liegt
  es mit Versatz [2, 0] auf der Sitzfläche, auch im Zustand „steg-neu“. Eine Suche über alle Bänke mit
  Auflage fand keine weitere Stelle.
- Klippenecke am Fluss (Park, linkes Ende der Felswand): Die Bucht hat jetzt ein schräges Ufer
  (Reihen 2 und 3, Spalte 14 Wiese). Offen bleibt eine kleine Kerbe bei (15, 4), weil der Zeichner
  dort den Grasfuß am Ende der Felswand nicht malt.
- Zaunecken an der Kuhweide (Landstraße Maple Falls–Cedar Creek): Die senkrechten Zaunstücke zeigen
  jetzt mit `spiegeln` zur Ecke, auf allen vier Fassungen. Dieselbe Prüfung über alle Karten fand und
  behob 15 Läufe in Ironwood (außen, drei Fassungen) und auf dem Weg Riverton–Ironwood 1 (zwei
  Fassungen).
- Finkenschild: Das Blechschild war fast so groß wie eine Figur. Es gibt jetzt zwei eigene Bilder in
  werkzeuge/ereignisse.py: `finkenzeichen_klein` (Plakette 7 × 5 mit Nagel) und
  `finkenzeichen_pfosten` (Holzpfosten mit Plakette). Jede Fink-Stelle sitzt so, wie Ink es erzählt:
  - Flussweg: Pfosten neben der Bank
  - Canyonrand: Pfosten neben einer neuen Bank
  - Pelikaninsel: Pfahl (neuer Eintrag n4FinkenzeichenPfahl)
  - Bayou-Steg, Fähre, Diner und Raststätte: Plakette am Gegenstand
  - Weg Riverton–Ironwood 2: Plakette an der Brücke

  Kreidezeichen bleiben, wie sie sind.

- Hütte am Bach in Cedar Creek: Vor ihrer Tür lag Wasser. Jetzt steht dort der Bootsschuppen des
  Kanuverleihs (cc4Bootsschuppen, Tor zum Wasser, `zum_wasser`), wie ihn die Geschichte nennt.
- Türschwelle bei nicht betretbaren Gebäuden (allgemein): Der Held stand am braunen Schuppen mit den
  Füßen in der Tür. Ursache: Feine Masken endeten bei Bildern, deren Höhe kein Vielfaches einer
  Kachel ist, nach den ganzen Kacheln. Die untersten Pixel der Wand sperrten deshalb nicht.
  - Behoben in konturkollision.feine_maske, feinmasken.py und objektform.geformt: Die angefangene
    Kachel zählt mit.
  - Die Masken von 21 Katalogeinträgen (Schuppen, Häuser, Schornstein, Brücke, Rampen) bekamen ihre fehlenden unteren Reihen. Die alten Reihen und
    die Sortierlinien blieben unverändert.
  - Neuer Dauertest pipeline/abenteuer/tuerschwelle.py mit „0 Befunde“. Er prüft, dass vor jeder Tür
    die Füße höchstens auf der Unterkante stehen und dass vor keiner Haustür Wasser liegt
    (Ausnahme: Bootsschuppen).
- Schaukelstuhl auf dem Dachboden: Das Gemini-Bild wirkte verpixelt. Drei weitere Gemini-Durchgänge
  hatten nichts Besseres gebracht. Jetzt ist er von Hand gezeichnet (werkzeuge/schaukelstuhl.py,
  schaukelstuhl_vorn_klar.png, 13 × 26): LimeZu-Rand, zwei Pfosten, drei Sprossen mit freien
  Lücken, blaues Kissen, Armlehnen, Kufen. Gleiche Maße, also gleiche Maske und Sortierlinie. Im
  Vergleich nebeneinander klar ruhiger.
- Großkacheln (neu, docs/spiel/GROSSKACHELN.md): Das Werkzeug grosskacheln.py schneidet Karten in
  Handy-Ausschnitte von 390 × 844 in Spielgröße. Es schreibt dazu je Kachel eine Liste der Objekte
  und Figuren. Die Ausgabe enthält Paketbilder und liegt nur in buch/arbeit.
  - Pilot Maple Falls: 81 Kacheln, davon 69 durchgesehen. Ergebnis: ein hoher Befund in der Vorschau
    (Auflagen unter ihrem Tisch, behoben durch die Tiefe der App in kartenbild.vorschau), drei leichte
    Befunde und zwei Hinweise.
  - Schätzung für alle 34 Orte: etwa 2280 Kacheln, etwa 50 Stunden Durchsicht.

## Fotos des Autors vom 9.12.2026: Felder, Schild, Fahrrad, Kartenfächer

Fünf Funde auf Fotos des Autors. Vier sind behoben, aus zwei sind Prüfregeln geworden, damit
dieselbe Art Fehler auf keiner Karte wiederkommt (Testpunkte N3440 bis N3443).

- **Gartenhaus im Beet (Kanalweg Riverton–Ironwood):** wc5Gartenhaus (2,68) stand mit der unteren
  Ecke im Acker wr8Acker4x4 (4,71). Der Garten ist innen nur 6 Felder breit, Haus und Beet brauchen 7. Das Beet und sein Kohl rücken eine Spalte nach rechts, der gemeinsame Zaun zum Nachbargarten
  (wr14ZaunSenkrecht, Enden) eine Spalte mit; dort ist Platz. Beide Fassungen (auch `-graffiti`).
- **Leiste im Feld (ebenda):** Für KARTENREGELN 6.3 (Felder bis an den Rand) lag unter jedem der
  beiden linken Äcker ein zweiter wr8Acker6x5 eine Spalte weiter links, mit eigenem Rahmen; dessen
  Holzleiste lief mitten durchs Feld, die erste Gemüsereihe stand darauf. Jetzt liegt nur noch ein
  Acker, und zwar an Spalte 0, das Gemüse rückt mit. Regel 6.3 bleibt erfüllt.
- **Neue Prüfung ackerlage.py** (Dauertest „0 offen“): Äcker überlappen sich nicht, die unterste
  Reihe eines Gebäudes liegt in keinem Acker (ein Dach, das von Süden über ein Beet dahinter ragt,
  ist Perspektive), eine Feldpflanze, die einen Acker berührt, steht sichtbar in seinem Inneren
  (Rechtecke aus deckrahmen.json; Acker und Pflanze nach Größe, weil die Namen täuschen:
  n12AckerKuerbis ist das ganze Feld, kh12KuerbisFeld eine Pflanze). Sie fand zusätzlich die
  Hochbeete in Ironwood (unterster Kohl auf dem Rahmen); dort jetzt zwei Kohlköpfe je Beet.
- **Blechschild am Anleger fehlte im Nachspiel:** Seit dem 8.12. steht rv12BlechschildAnleger in
  Riverton, aber nicht in riverton-aussen-nachspiel.json, wo der Auslöser „Am Anleger hängt ein
  Blechschild“ weiter steht. textgegenstand.py sah das nicht, weil lade_moebel die Möbel aller
  Fassungen zusammenlegt.
- **Neue Prüfung fassungsding.py** (Dauertest „0 offen“): Erzählt ein Auslöser ein Ding (Muster
  aus textgegenstand_muster.py), das in der Grundkarte bis 3 Felder neben ihm steht, muss es in
  jeder Fassung mit diesem Auslöser auch dort stehen. Behoben: Schild am Anleger (Nachspiel),
  Wanderwegschild Crossroads (Gatter offen), Sportkiste Hochebene (vor dem Diplom). Sechs Fälle
  mit Grund in GEPRUEFT (der Zweig mit dem Ding wird in der Fassung nicht gelesen, oder das Ding
  ist Teil eines Gebäudebilds wie das neue Schild am Musikhaus).
- **Fahrrad:** Die Radbilder (PixelLab) zeigen Held und Heldin auf einem roten, Juno auf einem
  grünen Rad; das Szenenbild im Zug zeigt Junos grünes. Mrs. Albescus Geschenk war im Text grün.
  Kleinste Änderung: Ihr Rad ist jetzt rot (Schuppen, Tagebuch, Story-Bibel, Bild unter der Plane
  per werkzeuge/fahrrad_plane_rot_0912.py im privaten Repository). Juno „sitzt auf dem
  Gepäckträger“ klang nach Mitfahren; jetzt „wartet sie neben einem grünen Fahrrad“, und dieses
  steht vor dem Haus (mf12FahrradJuno, Carlas Rad grün gefärbt mit
  werkzeuge/fahrrad_juno_gruen_0912.py, `wenn` verbotGesehen und nicht ankunftIronwoodGesehen). Mit
  eigenem Rad nennt der Text beide Räder, im Zug ohne Szenenbild (es zeigt nur eines).
- **Kartenfächer ohne Pergament:** Der helle Kasten mit Pixelrahmen kam aus G2 (9.11.2026), als
  die Leiste nur Text und Knöpfe trug. Seit den Bildkarten (6.12.2026) verschwammen deren helle
  Ränder darauf, und der Rahmen kostete Breite. Mit Fächer ist die Leiste jetzt durchsichtig, Texte
  in Creme (huelle.css, `:has(.abenteuer-faecher)`); ohne Karten bleibt der Kasten. Der Test
  abenteuer-kartenhand prüft den durchsichtigen Hintergrund.
- **Prüfregel oder nicht:** Juno auf dem Gepäckträger und das Kartenfeld sind Einzelfälle ohne
  Regel. Für Text gegen Bild gibt es schon textgegenstand.py; ein Muster „Fahrrad“ dort lohnt
  nicht, solange nur zwei Stellen Räder erzählen.

## Kopfneubau 15 Figuren, Freigabe des Autors 12.12.2026

- **Was:** Abe und 14 Schachbots (Falk, Hoffmann, Prof. Reich, Sommer, Berglund, Novak, Günter,
  Hartmann, Kühn, Lorenz, Lars, Miriam, Oma Ilse, Samira) hatten zu große Köpfe (Befund 44/45 vom
  10.12.2026). PixelLab hat sie über die Schnittstelle neu gebaut, im Stil von Coach Delgado
  („about 48 percent“ Kopfanteil, nicht chibi). Der Autor hat alle 15 freigegeben („so in Ordnung
  und können eingebaut werden“).
- **Einbau:** Die Exporte der Schnittstelle nennen die Animation `walking` und schreiben
  Zustandsordner mit Unterstrichen. werkzeuge/kopfneubau_einbau.py im privaten Repository packt sie
  deshalb nach ki-roh/kopfneubau_12-12/ um und schreibt ki-roh/zuordnung_12-12.json. Danach
  laufen pixellabimport, pixellabhoehen und die Figurenbögen wie bei jedem Import. Abe steht mit
  Fernrohr (Idle) und geht im Zustand „Without the telescope“. Die Bots stehen und gehen in Idle
  und sitzen im Zustand „Sitting on an invisible chair“.
- **Kopfanteil** (ohne Bart gemessen, Norm des Autors vom 11.12.2026): 0,41 bis 0,54, die meisten
  0,43 bis 0,50. kopfanteil_gemessen.py trägt sie mit dem Vermerk „Kopfneubau“. 14 Figuren sind aus
  dem Bestand über 0,52 gestrichen (Obergrenze 84 → 70). Oma Ilse bleibt mit 0,536 im Bestand:
  Versuche mit 42 % und 38 % kamen auf 0,56 und 0,59, also nicht näher.
- **Konto:** Der Hilfszustand, aus dem Günter entstand, ist aus Hartmanns Gruppe gelöscht
  (freigegeben). Die alten Gruppen heißen „alt – …“ und bleiben als Rückweg.

## Gemini bis 1,5-fach; 45 Ausnahmen nach Mappe 3 (31 × 2, 14 × 2,5), Farbe angeglichen (Wahl des Autors 12.12.2026)

- **Regel:** Gemini-Bilder bleiben bis 1,5-fach (siehe unten). Ausnahmen mit 2- oder 2,5-facher
  Pixeldichte nur nach der Wahl des Autors je Asset: Er folgt der Empfehlung, die Claude in Mappe 3
  vorbelegt hatte (heute 209, 2× 31, 2,5× 14; privat arbeit/fein2/wahl_mappe3.json). Format wie
  bisher: `quelle` 1×, `quelle_fein` im Faktor (Maß ceil(Spielmaß × Faktor)), `fein: 2` bzw.
  `fein: 2.5`; Kollision, Sortierlinie und Platten bleiben Spielpixel. Die App zeichnet 2,5 (S4).
  (Am selben Nachmittag hatte der Autor zuerst „bei allen Faktor 2“ gewählt und das ersetzt.)
- **Farbe:** Jede Fassung wird an das 1×-Spielbild angeglichen (privat werkzeuge/fein2.py mit
  fein15_farben.py), messbar: mittlere HSV-Sättigung und -Helligkeit höchstens 0,03 daneben.
- **Umriss:** wie das Spielbild (Deckung) oder, bei dünnen Formen (kahle Zweige, Stative, Pfosten),
  die Hülle: beide Umrisse um einen Spielpixel geweitet decken einander zu 0,9, Fußspalten zu 0,7,
  Unterkante gleich (test_abenteuer_fein15).
- **2-fach (30):** faehre_klampe, faehre_rettungsinsel_m, faehre_rettungsinsel_r_m,
  faehre_steuerstand_m, fanshop_tresen, infostele, kartenstaender_wander, latschenkiefer,
  muenzfernrohr, natur_bergkiefer, natur_birke_ohne, natur_fichte_b, natur_kahl_camp1,
  natur_kahl_camp37, natur_kiefer, natur_moosstein, natur_rotzeder, notenpult_verbeult, ovales_foto,
  postfaecher, postkartenwand, raetseltafel_blech, scheinwerfer, teekanne, turnierplakat_nova,
  tv_kamera, wandbildschirm, weihnachtsbaum_gross; dazu natur_kahl_city1 und natur_kahl_city11, gewählt
  2,5×, bei 2,5× knapp am Umriss gescheitert, bei 2× bestanden (Empfehlung, Widerspruch genügt).
- **2,5-fach (10):** lattentor_zu, natur_jungtanne, natur_kahl_camp145, natur_kahl_city12,
  natur_kahl_city14, natur_kahl_city2, natur_kahl_city9, natur_wildblumen_gelb, natur_wuestenstrauch,
  partieformular_rahmen.
- **Bleiben heute (5 der 45):** heizluefter_keller (glühende Spirale geht verloren), natur_farn
  (Unterkante versetzt), natur_kahl_camp170 (2×-Fassung zeigt einen kahlen Baum statt dunklem Laub),
  natur_tanne_schnee und serverschrank (auch angeglichen blasser).
- **Wache:** test_abenteuer_fein15 zählt die Einträge mit fein 2 (40, davon 8 ältere wie Reling und
  Ringe) und fein 2,5 (11); eine neue Ausnahme braucht die Wahl des Autors.

## Gemini-Bilder bis 1,5-fach Pixeldichte, Züge 2-fach (Entscheidung des Autors 12.12.2026)

- **Regel:** Gemini-Bilder bekommen höchstens die 1,5-fache Pixeldichte (fein 1.5), Ausnahmen nur
  nach Mappe 3 (siehe oben). Bewegte Züge sind die Ausnahme mit 2-facher Dichte, weil man ihnen beim
  Fahren lange zusieht und ihre Kanten bei 1-facher Dichte treppig wirkten (Vorschau 1-, 1,5-, 2-
  und 2,5-fach am Bahnsteig).
- **Zug dazu 10 % kleiner:** Spielmaß Lok 137, Personenwagen 140, Güterwagen 112; längs 34 breit
  (nie unter 32, der Gleisbreite). Im Bogen stehen alle Maße 2-fach (274/280/224, längs 68,
  Zelle 288). Die JSON sagt `"dichte": 2` und gibt `unten`, `laenge`, `breite`, `spur` (40),
  `gleismitte` und `rad_unten` in Bildpunkten des Bogens an. Die App teilt sie durch die Dichte.
- **Schärfe gesichert:** werkzeuge/fahrzeuge_zug.py (privat) bricht ab, wenn ein Rohbild für die
  Zielgröße zu grob ist: weniger als 0,7 Gemini-Pixel je Bildpunkt des Bogens (Maß der
  Messliste). Die sieben Rohbilder liegen zwischen 0,79 und 1,41. (Zuerst stand hier der
  Kehrwert; korrigiert am selben Tag, die Bögen ändern sich dadurch nicht.) Bei der
  Lok-Rückseite fand die Erkennung die halbe Rasterweite; der richtige Wert (12,16) steht dort von
  Hand.
- **Diagonalen:** PixelLab dreht höchstens auf 256 × 256. Die vier geraden Ansichten gehen deshalb
  im Maßstab 256/288 hinein, die Diagonalen kommen mit 9/8 in die Zelle: jede achte Zeile doppelt,
  im Spiel eine halbe Spielpixel. Das kostete 24 Generierungen.
- **Gleis:** Die sichtbaren Räder stehen auf der vorderen Schiene (`rad_unten`). Der Kasten
  verdeckt die hintere Schiene (40 Bogenpunkte höher) über seine ganze Länge, nachgemessen;
  frei bleiben nur Puffer und Kupplung an den Enden.

## Landstraßenfahrzeuge: Pickup, Lastwagen, Wohnmobil (Wunsch des Autors 12.12.2026)

- **Warum:** Auf der Bergstraße (weg-desert-summit-bergstrasse) und anderen Landstraßen fuhren nur
  Pkw und Busse.
- **Bögen** im Format der Pkw (8 Spalten N … NW, Zeilen Fahrbilder, JSON mit zelle, fahrbilder,
  fps, mitte, unten, laenge), 1:1 im LimeZu-Maßstab, ohne Dichte-Angabe:
  - `lastwagen` (Ordner bus/, Zelle 144, 6 Fahrbilder): animierter LimeZu-Lieferwagen.
  - `wohnmobil` (pkw/, Zelle 128, 1 Fahrbild): die LimeZu-Camper ohne Markise.
  - `pickup` (pkw/, Zelle 96, 1 Fahrbild): unser Gemini-Bild des alten roten Pickups.
- **Diagonalen** zeichnete PixelLab, beim Pickup auch N und S. Die waren zu kurz und sind
  gestreckt (57 zu 62, wie die LimeZu-Pkw 58 zu 63), sonst schrumpfte er beim Abbiegen. Nur voll
  deckende Punkte: Der Schatten der Camper fällt weg, damit `unten` auf den Rädern liegt wie beim Pkw.
- **Ordner:** Paketbau und App kennen nur pkw, bus und zug. Darum liegen die neuen Bögen dort; die
  Routen nennen sie über `bilder`. Werkzeug: werkzeuge/fahrzeuge_land.py im privaten Repository.

## Nachts nach Hause: `nachts_heim` (Befund N6, 22.12.2026)

- **Warum:** Gilt das `wenn` einer Figur in orte.json, hielt die Geschichte sie rund um die Uhr
  fest; außerhalb des Heimatorts zählt der Tagesablauf gar nicht. So saßen um 23 Uhr Kinder in der
  Bibliothek und Mrs. Albescu im Regen.
- **Regel:** Eine Figur mit `nachts_heim` (true oder Bedingung) ist von 21 bis 7 Uhr nicht an ihrem
  Szenenplatz. Im Heimatort stellt sie dann der Tagesablauf auf, sonst fehlt sie.
- **Ausnahmen:** Wer Ziel eines Schritts, Umwegs oder von „Was jetzt?“ ist, bleibt. Wer selbst eine
  Quest beginnen kann, trägt eine Bedingung (Mae, Tamsin, Mrs. Albescu, Odette).
- **Nie vor den Augen des Spielers:** Auf derselben Karte gilt die Stunde des letzten Aufbaus weiter,
  auch über Gespräch und Partie.
- **Wo:** app/src/abenteuer/regeln/nachtsheim.ts, dieselbe Regel in
  pipeline/abenteuer/gesamtsimulation-uhr.cjs; Tests nachtsheim.test.ts, test_abenteuer_nachtsheim.py.

## Straßenbahn in Silicon Bay: Rampe statt Portal (Wunsch des Autors, 24.12.2026)

- **Warum:** Das Gleis brach am Westrand des Campus ab, in der Altstadt daneben liegt keines. Der
  frühere Tunneleingang gefiel dem Autor als Idee, war aber von vorn gezeichnet, obwohl das Gleis nach
  Westen läuft.
- **Lösung:** Die Bahn fährt auf einer Rampe unter die Straße, auf dem Campus liegen die Schienen im
  Asphalt. Die Altstadt bleibt unverändert.
- **Verworfen:** Schwellengleis oder Schienen auch durch die Altstadt. Die Straße ist dort ein Feld
  schmaler, das Gleis läge am Bordstein und endete am nächsten Kartenrand.
- **Prüfung:** `zusammenhang` kennt das tiefe Ende einer Rampe (`RAMPEN`) als erlaubtes Gleisende, wie
  Tunnel und Prellbock; `gleisnaht` braucht für Silicon Bay keine Ausnahme mehr.

## Nur die Hauptquest: Durchgang ohne Nebenquests (Prüfplan A10, 24.12.2026)

- **Warum:** Wer nur der Hauptquest folgt, trifft viele Figuren erst nach dem Abspann. Ambrose sprach
  dann beim ersten Treffen mit Dash noch, und Juno, der Coach, Mrs. Okafor, Graham Hale, Dr. Lin, Sam,
  Dex, Mae, Kiki und die Zeitung in Riverton redeten vom Stand vor dem Finale.
- **Texte:** Diese Stellen haben jetzt eine Fassung nach dem Abschied, Juno und der Coach dazu eine nach
  der Nadel von Silicon Bay.
- **Prüfung:** `ambrose-danach.cjs` hat einen dritten Spieler „hauptweg“
  (`ambrose-danach-hauptweg.cjs`). Er spricht bis zum Abschied nur an, was die Hauptquest braucht.
- **„Was jetzt?“:** Vor der Capital Arena nennt der Hinweis den Mann am Leuchtturm, solange der Held
  nicht mit ihm gesprochen hat; erst danach öffnet sich der Weg.

## Halbfinale: Beim gesuchten Zug bleibt niemand hängen (24.12.2026)

- **Warum:** Nach dem 21. Zug gegen Kade nahm das Spiel nur den besten Zug der Engine an, beliebig oft
  und mit einem einzigen Hinweis. Der Browserdurchgang bekam 16 Züge hintereinander abgelehnt.
- **Neu (`regeln/zugerraten.ts`):** Ein Zug zählt auch, wenn er höchstens 0,3 Bauern schlechter ist oder
  ebenso gewinnt. Nach 3 Fehlversuchen kommt ein Hinweis ohne Zug, nach 6 die Figur mit ihrem Feld,
  nach 10 gilt jeder Zug. Der allgemeine Hinweis verspricht kein „verbotenes“ Feld mehr.
- **Wo:** Nur das Halbfinale rät so. Ambroses Erinnerungen zeigen nach einem Fehlversuch den Partiezug
  und gehen weiter.
## Befunde aus Akt 2: Sitzende, Kinder, Kanal (25.12.2026)

- **Sitzende:** Die App zeichnete Bodenbilder im Ganzen auf drei Viertel, der Kopf schrumpfte mit. Jetzt
  kürzt `sitzrumpf.py` nur den Rumpf im Bild; `figurhoehen.json` trägt im Feld `zustaende` nur noch
  Ausnahmen von Hand (Okafor). Juno überragt am Boden weiterhin niemanden (Befund vom 18.12.2026).
- **Kinder:** 24 statt 22 Pixel, bis acht Jahre 23 (Held 27,5). Eli bleibt kleiner als Tamsin.
- **Gleisbrücke Ironwood:** `iw33GleisbrueckeKanal` liegt zwischen den Kanalmauern auf Gleishöhe, ohne
  Sockel und Pfeiler; ersetzt `wr9EisenbrueckeHoch`. Die Gleisbrücke in Cedar Creek war schon flach.
- **Kanalweg:** Fabrikruine 1,6-mal so groß (`wr33Fabrikruine`), Kutter neu gezeichnet (`wr33Kutter`).
- **Marktstände Ironwood:** Kisten stehen auf der Theke unter der Markise. **Bude im Steinbruch:**
  Pinnwand und Garderobe nebeneinander. **Henrik Dahl** trägt seine eigene Figur, `portraetfigur.py`
  meldet vergessene Ersatzbilder.

## Benefiz-Simultan mit drei Uhren (25.12.2026)

- **Idee des Autors:** Wer an drei Brettern spielt, dem läuft an den anderen die Zeit davon. Brett 1 (Lou)
  hat 15 Minuten, Brett 2 (Junge aus dem Notzelt) 8, Brett 3 (Remy) 3. Jede Uhr startet nach dem ersten
  Zug an ihrem Brett. Es sind sechs eigene Züge je Brett, also am dritten etwa 30 Sekunden je Zug.
- **Zeit abgelaufen:** Dieses Brett ist verloren, es geht am nächsten weiter.
- **Nach dem ersten Durchgang gilt es als gespielt,** auch mit null Punkten (`mindestens: 0` in
  `partieformen.json`). Früher brauchte es zwei Punkte. Wer es früher bestanden hat, behält das.
- **Behobener Fehler:** Die App schrieb nur `simultanPunkte`, der Dialog las
  `portDelacroixSimultanPunkte` und fand immer 0. Jetzt schreibt sie beide.
- Die anderen Simultane (Capital Arena, Maple Falls, Summit City, Strandturnier) bleiben ohne Uhr.
