# Begriffe des Spiels

Wörter, die im Code, in den Daten und in den Unterlagen des Schach-Abenteuers immer dasselbe
bedeuten. Kennungen stehen in Klammern.

## Welt

- **Ort** (`mapleFalls`): eine Stadt oder ein Schauplatz mit Club, Karten und Figuren
  (`inhalte/abenteuer/orte.json`).
- **Karte** (`mapleFalls.dachboden`): ein begehbarer Ausschnitt eines Ortes, eine Tiled-Karte in
  `inhalte/abenteuer/karten/`. Nicht zu verwechseln mit der Spielkarte (Hilfskarte).
- **Szene** (Karte): die Beschreibung einer Karte in `inhalte/abenteuer/szenen/<datei>.json`
  (Raum, Wände, Möbel, Auslöser, Figuren). Sie ist die einzige Quelle; die Tiled-Karte baut der
  Kartenbauer daraus.
- **Szene** (Handlung, `akt1.ambroseErwacht`): ein Schritt der Geschichte aus der Story-Bibel,
  im Spielstand als `handlung.szene`. Welche Bedeutung gemeint ist, sagt der Zusammenhang.
- **Auslöser**: ein Bereich der Karte (Objektebene „ausloeser“), der beim Betreten oder mit dem
  Aktionsknopf etwas tut: Dialog, Übergang, Ansehen, Laden.
- **Übergang**: ein Auslöser, der auf eine andere Karte führt (Tür, Treppe, Weg). Er hat ein Ziel
  (Karte und Auslöser) und eine Art; `wenn` kann ihn an eine Bedingung binden. Das Übergangsbild
  zeigt Tür, Treppe oder Durchgang auf beiden Seiten.
- **Ankunft**: das erste freie Feld vor dem Ziel-Übergang, mit Blick vom Durchgang weg.
- **Zustand einer Karte** (`zustaende` in `orte.json`): eine andere Fassung derselben Karte, die
  gilt, sobald eine Bedingung erfüllt ist (Musikhaus erst Ruine, dann Clubraum; Winter).
- **Fassung**: die Ausprägung, die gerade gilt, bei Karten (Zustand), bei Porträts
  (`#stimmung:jung` zeigt die Fassung „jung“) und bei Möbeln (Varianten im Katalog).
- **Möbel**: Gegenstand aus dem Katalog (`inhalte/abenteuer/moebel/`), auf der Karte als Objekt
  mit Form, Zuschnitt und Kollision.
- **Figur**: eine Person der Handlung mit Porträt, Dialogknoten und oft einem Gegnerprofil
  (`mapleFalls.coachDelgado`). **Geist**: eine Figur mit `geist: true` (Ambrose), durchsichtig
  und schwebend.
- **Statist**: eine Nebenfigur ohne Handlung, die nur einen Satz sagt (Sprechblase), oft mit einer
  Antwort Ambroses; manche zeigen eine **Vorführung** (ein brillanter Zug auf kleinem Brett).
- **Tier**: Belebung der Karte ohne Text; Scharen bewegen sich im Sichtbereich.
- **Tönung**: Licht über der Karte (Nebel, Abend, Nacht, Sepia, Dunkel mit Laterne); auf
  Außenkarten folgt sie der Spieluhr.
- **Übergangsbild**: Tür, Treppe oder Weg an einem Übergang, auf beiden Seiten passend zur Art.
- **Jahreszeit**: Fassung einer Außenkarte (Sommer, milder Winter, Schnee nur im Norden und in den
  Bergen), umgefärbt statt neu gezeichnet.

## Zeit und Bewegung

- **Spieluhr** (`regeln/spieluhr.ts`): die Uhr des Spiels, ein Spieltag dauert zwei echte
  Stunden. Sie läuft nur, solange die Oberwelt frei ist. Ink stellt sie mit `#uhr`.
- **Tagesablauf** (`inhalte/abenteuer/tagesablaeufe.json`): Blöcke je Figur (Arbeit, Freizeit,
  Schlaf) mit Karte, Feld und Haltung. Beim Betreten einer Karte stellt die Uhr die Figuren danach
  auf; wer für den laufenden Questschritt gebraucht wird, bleibt am Platz der Szene.
- **Station**: ein Platz aus einem Tagesablauf (stehen, sitzen, liegen) mit Feld und Möbel.
- **Am Platz** (`amplatz`): Die Figur steht da, wo ihr Dialog spielt. Die App setzt dazu beim
  Ansprechen `ablauf` und `tageszeit`, damit der Dialog die passende Fassung wählt (Ortstreue).
- **Auftritt**: Eine Figur kommt sichtbar durch einen Übergang auf die Karte oder geht hinaus,
  während der Held dort ist (`regeln/auftritt.ts`).
- **Ansprechen** (`angesprochen`): Die Zielfigur eines Hauptquestschritts geht auf den Helden zu
  und beginnt das Gespräch selbst (`regeln/ansprechen.ts`).
- **Begleiter** (`begleiter`): eine Figur, die hinter dem Helden hergeht, auch über
  Kartenwechsel (`regeln/gefolge.ts`). Ambrose ist kein solcher Begleiter: Er erscheint nur neben
  dem Helden, wenn er etwas sagt.
- **Blickpunkt** (`ambrose_blickpunkte.json`): eine Stelle, an der Ambrose beim ersten
  Vorbeikommen etwas sagt; der Held antwortet in Gedanken.
- **Schwenk** (`#schwenk:ZIEL`): Die Kamera fährt zu dem, was eine Erzählzeile beschreibt, und
  kommt am Ende zum Helden zurück.
- **Geführter Weg** (`#gehe:FIGUR>ZIEL`): Eine Figur läuft im Gespräch an ein Ziel; mit
  `>nebenbei` wartet „Weiter“ nicht auf sie. `#stelle` setzt eine Figur ohne Weg an einen Platz.

## Handlung und Fortschritt

- **Akt**: einer der vier Teile der Geschichte, dazu das Post-Game als Akt 5 (die Zeit nach dem
  Abspann).
- **Durchlauf** (`handlung.durchlauf`): der wievielte Weg durch die Geschichte. „Neues Spiel+“
  beginnt nach dem Abspann einen neuen Durchlauf mit stärkeren Gegnern; die **Kartenregel**
  sagt, wie viele Spielkarten dabei mitkommen.
- **Held, Heldin** (`{held}`): die Spielfigur, beim Start wählbar. Die Texte sprechen
  geschlechtsneutral über sie.
- **Rivale, Rivalin** (`{rivale}`): Victor oder Victoria. In den Texten stehen Platzhalter für
  Namen und Pronomen.
- **Quest** (`mapleFalls.dasBrett`): Haupt- oder Nebenaufgabe als Folge von Schritten; jeder
  Schritt wartet auf ein Ereignis (Dialog, Partie, Aufgaben, Ort) und hat Wirkungen.
- **Begegnung** (`mapleFalls.ersteLektion`): eine angesetzte Partie gegen einen Gegner, mit
  Bedenkzeit, Lektion und Partiemomenten (`begegnungen.json`).
- **Kurzform**: eine kurze Partieform statt einer ganzen Partie, etwa „Vorteil herausarbeiten“ oder
  „Endspiel gewinnen“, mit fester Zugzahl und Startstellung aus dem Stellungsvorrat.
- **Wegsperre**: Gruppe, die einen Übergang erst nach einer gewonnenen Kurzform freigibt (S15 bis
  S17, das Testteam).
- **Herausforderer**: ein Bot der Schach-App, der als Figur in der Welt wohnt und dort so stark
  spielt wie in der App (`herausforderer.json`).
- **Gegner des Tages**: nach dem Abspann je Kalendertag ein bekannter Gegner, der den Helden per
  Brief herausfordert.
- **Märchenfiguren**: Falke, Bison und Drache, neue Figuren in Schachvarianten an einigen Tischen;
  ihre Züge prüft die App gegen Testfälle aus Fairy-Stockfish.
- **Aufgabenrunde**: Buchübungen und Motivaufgaben im Rundenrahmen, bestanden ab 70 Prozent.
- **Dialogvariable**: eine Ink-Variable, die über Dialoge hinweg gilt; die Hülle setzt einige aus
  Ergebnissen (`ersteLektionBesprochen`, `tiefpunktGesehen`).
- **Bedingung** (`wenn`): ein Ausdruck über Dialogvariablen und Besitz, der Übergänge, Zustände
  und Figuren freischaltet.
- **Kipppunkt**: die letzte Stellung einer verlorenen Partie, die noch nicht gekippt war; dort
  setzt der Wiedereinstieg an.

## Sammeln und Belohnung

- **Nadel** (Clubnadel): Bronze, Silber oder Gold für den Clubkampf gegen einen Clubchef, je nach
  Ausgang und den gespielten Spielkarten (Regelwerk R17 bis R21). Es zählt die beste Nadel je
  Club; acht Nadeln öffnen die Landesmeisterschaft, die Punkte entscheiden die Liga.
- **Spielkarte** (Hilfskarte, Karte im Deck): eine Hilfe für die Partie, die der Held sammelt,
  kauft oder geschenkt bekommt. Das **Deck** sind die Karten, die er in eine Partie mitnimmt.
  Welche Sorten es gibt und wie sie wirken, steht im Regelwerk und in den Daten
  (`inhalte/abenteuer/karten.json`).
- **Fund**: ein Gegenstand, den der Held in der Welt entdeckt (`funde.json`); Funde stehen auf der
  Fensterbank im Zimmer des Helden.
- **Finch-Jagd**: die Sammelkarte mit 16 weißen Buchsbaumfiguren, unter jeder ein eingebranntes
  Feld.
- **Münzen**: reine Spielwährung für die Läden, ohne Echtgeld.
- **Steckbrief**: Zeilen über einen Gegner, die das Spiel nach und nach freischaltet.
- **Abenteuerwertung**: eigene Wertung des Spiels, die mit der App-Wertung mitgeht und die Stärke
  der Gegner bestimmt.
- **Erfolg**: eine Auszeichnung, die das Spiel aus dem Spielstand erkennt; Erfolge gelten über
  alle Spielstände und überstehen Neues Spiel+.
- **Gegnergalerie**: alle Gegner mit Porträt und Bilanz im Tagebuch; gegen Getroffene ist eine
  **Revanche** ohne Folgen für die Geschichte möglich.

## Technik

- **Zusatzpaket** (Spielpaket): alles, was die App erst auf Wunsch lädt (Programm, Daten, Karten,
  Dialoge, Grafik), mit Verzeichnis und Prüfsummen; Ton je Akt als eigenes Nachladepaket, je Gerät
  als Opus oder AAC.
- **Chessfare**: das Spiel als eigene Web-App ohne die Schach-App drumherum (Fassung `spiel`,
  `npm run build:chessfare`).
- **Spielhülle**: der Rahmen für Partie und Aufgabenrunde im Aussehen des Spiels.
- **Tischgespräch**: Sprechblasen am Brett, oben der Gegner, unten Ambrose oder der Held.
- **Brettstil**: Brett und Figuren im Pixelstil je Ort und Lage.
- **Tag** (Ink): Marke am Zeilenende (`#sprecher:ambrose`, `#musik:kennung`, `#licht:abend`), die
  Anzeige, Ton und Bühne steuert.
- **Gesamtsimulation**: ein Spieler im Programm, der das ganze Spiel durchläuft und Sackgassen
  meldet; die **Lesefassung** schreibt dabei die Geschichte als Lesetext mit. Ein **Aktstand** ist
  ein Spielstand, den die Simulation bis zum Beginn eines Akts erspielt hat.
- **Spieler-Durchlauf**: das Spiel im echten Browser nur mit Spielereingaben spielen und dabei
  messen. Eine **Probe** prüft so eine einzelne Stelle (Ansprechen, Neuladen, Blickpunkte, Fotos).

## Kollision und Tiefe

- **Feine Sperre** (`maske_fein`): Kollision in Viertelkacheln von 4 × 4 Pixeln statt ganzer
  Kacheln.
- **Fußstreifen**: Figuren sperren nur einen Streifen von 12 × 4 Pixeln an ihren Füßen, in einer
  Enge die ganze Kachel.
- **Zeichentiefe**: welches Bild über welchem liegt. Figuren haben ihre Fußlinie als Tiefe; der
  Held wird vor einem festen Möbel gezeichnet, solange er davor steht (`heldtiefe.ts`).
- **Sortierlinie**: Linie in einem Bild; steht der Fuß des Helden darunter, ist er davor, sonst
  dahinter.
- **Bauteil** (`katalog_korrekturen/bauteile.json`): ein Teil eines zusammengesetzten Bildes
  (Körper, Dach, Treppe, Absatz …). Aus den Bauteilen leitet die Pipeline Sperre, Sortierlinie und
  Teilbereiche mit eigener Tiefe ab.
- **Auflage**: ein Bild, das auf einem anderen steht (Lampe auf dem Tisch, Kasse auf der Theke).

## Prüfungen

- **Befund**: etwas, das eine Prüfung als falsch meldet. **Hinweis**: etwas zum Ansehen, das nicht
  falsch sein muss.
- **Dauertest**: eine Prüfung, die bei jedem Testlauf in `pipeline/tests` mitläuft, meist mit dem
  Ziel „0 Befunde“.
- **Obergrenze**: erlaubte Zahl von Befunden in einem Dauertest, die nur sinken darf.
- **GEPRUEFT, GEMELDET**: Listen in den `…_geprueft.py`-Dateien: angesehene Fälle, die so stimmen
  (mit Grund), und Fälle, die als Bild- oder Kartenwunsch weitergegeben sind.
