# 33 Botbegegnungen: die Bots der App als Herausforderer in der Welt

Stand: 1.12.2026. **Erste Welle umgesetzt** (Gruppen 1 bis 3, 24 Bots); die übrigen 60 sind in
Abschnitt 6 zugeordnet und kommen in den Wellen 2 bis 9. Wunsch des Autors (1.12.2026): Jeder Bot
der Schach-App (80 Bots in zehn Gruppen und vier Spaß-Bots, `app/src/engine/gegnerliste*.ts`) ist
irgendwo im Abenteuer anzutreffen, hat etwas zu sagen wie die anderen Figuren und spielt genau so
stark wie in der App, ohne sich an {held} anzupassen. Ambrose schätzt aus dem, was der Bot über
sein Schach erzählt, ab, ob eine Herausforderung gerade eine gute Idee ist.

Grundlagen: `05_Story_Bibel.md` (5.1 bis 5.3), `06_Regelwerk.md` (R2 bis R10 Gegnerstärke, R29
Ambroses Abwesenheit), `32_Wegsperren.md`, `KARTENREGELN.md`, `inhalte/abenteuer/README.md`.

## 0. Umgesetzter Stand (alle 84 Bots, 1. und 2.12.2026)

| Teil           | Wo                                                                          | Was                                                                                                                                                                                                                                     |
| -------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zuordnung      | `inhalte/abenteuer/herausforderer.json`                                     | alle 84 Bots: Karte, Art (draußen, Innenraum, neuer Innenraum mit Gebäude), Tageszeit, Grund aus der Persönlichkeit (`hinweis`), Alter, Familie; die 24 gesetzten dazu Feld, Platzhalterbild, Temperament                               |
| Werkzeug       | `python -m pipeline.abenteuer.herausforderer [--schreiben]`                 | schreibt und prüft Gegnerprofil, Begegnung, Figur in `orte.json`, Name in `texte/de.json`, Platz in jeder Szenenfassung, Porträt; meldet fehlenden Ink-Knoten und Tagesablauf. Dauertest `test_abenteuer_herausforderer.py` (0 Befunde) |
| Regeln der App | `app/src/abenteuer/regeln/herausforderer.ts`                                | Namen, feste Stärke, Ambroses Einschätzung, Münzen, Liste fürs Tagebuch; Tests in `herausforderer.test.ts`                                                                                                                              |
| Partie         | `oberwelt/auftraege.ts`, `anbindung/partiestart.ts`                         | Stärke `{art: "bot"}` im Profil: Die Partie bekommt die Kennung des Bots (`bot: "tom"`) wie in der App                                                                                                                                  |
| Ansprechen     | `oberwelt/useAusloeser.ts`                                                  | setzt `einschaetzung` und `einschaetzungGrob` für den Dialog                                                                                                                                                                            |
| Tagebuch       | `oberwelt/Herausforderungen.tsx`                                            | Gegnerseite: „Herausforderungen: 7 von 84“, je Bot Gruppe und Bilanz                                                                                                                                                                    |
| Dialoge        | `dialoge/de/herausforderer-1.ink` bis `-10.ink`, `herausforderer-spass.ink` | je Bot Vorstellung, Schachgeschichte, Ambroses Einschätzung, Angebot, Rückmeldung nach Sieg, Niederlage, Remis, Abbruch, Wiedersehen                                                                                                    |
| Figurenbild    | `app/skripte/botfiguren.mjs`                                                | Paketbau: `figuren/bot-<kennung>.png` aus `spiel/figuren-neu/bot-<kennung>/`, bis dahin aus dem Platzhalter der Zuordnung                                                                                                               |
| Innenräume     | 37 neue Innenräume (Wellen 2 bis 8, Abschnitt 7)                            | je Szene, Karte, Hintergrund, Tür innen im selben Drittel wie außen (Regel 10.75), Übergang in `orte.json`, Name in `texte/de.json`                                                                                                     |
| Tagesabläufe   | `tagesablaeufe.json` (`botTom` …)                                           | Kinder (bis 12) 7 bis 21 Uhr da, nachts zu Hause; alle anderen immer am Platz außer drei Stunden Schlaf                                                                                                                                 |

## 1. Namen: deutsche Bots in Amerika

Die Bots behalten ihre Namen aus der App: Es sind dieselben Gegner, und wer sie in der App kennt,
soll sie wiedererkennen. In Amerika fällt ein deutscher Name kaum auf (Rückmeldung des Autors,
1.12.2026: viele deutsche Namen dort). Darum wird er nicht bei jedem begründet. Nur wenige bekommen
eine kleine Herkunft im Dialog:

- **Oma Erna** hat als junge Frau auf dem Schiff übers Meer Schach gelernt, bei einem Matrosen
  namens Kurt (Wiedersehen: „Er hat nie gegen mich gewonnen.“).
- **Herr Wolff**: Sein Urgroßvater kam vor hundert Jahren aus Deutschland, mit drei Hemden und
  einem Schachbrett im Koffer. Ambrose hört darin sein eigenes Brett, das übers Land wanderte.
- Geplant für spätere Wellen: **WIM Okafor** als Nichte von Mrs. Okafor, **Okoro** als
  Verwandter von Mr. Okoro (Abschnitt 8, Rückfragen).

Die meisten Bots gehören zu einer kleinen Gruppe (Abschnitt 2a); so erklärt sich manches von
selbst, und die Welt wirkt bewohnt statt verteilt.

## 2. Mechanik

**Stärke wie in der App.** Gegnerprofil `herausforderer.<name>` mit Rolle `herausforderer` und
Stärke `{art: "bot", bot: "<kennung>"}`. Die Partie bekommt `bot: "<kennung>"`, die Stufen je
Phase, Fehlerarten, Stil und blinde Flecken des Bots, Eröffnung „wie Menschen“ (Praxisbuch);
Gewichte, Häufigkeit, Stilname und Zufallszüge (Spaß-Bots) nimmt die Partie aus der Liste der App
(`ui/komponenten/partie/botzug.ts`, `profilDerPartie`). Maia spielt mit, wenn das Paket geladen ist,
wie in der App. Kein Zustand (abgelenkt, überheblich), kein Aufschlag im zweiten Durchlauf.
Ziel-Elo der Abenteuerwertung ist die gemessene Zahl des Bots (`botstaerke-daten.ts`,
Schnellschach), damit Siege gegen starke Bots die Wertung wirklich heben.

**Partie.** Aus der Grundstellung, Farbe zufällig, Bedenkzeit nach Wahl (`zeit: "wahl"`). Seit
dem 7.12.2026 mit Karten (`kartenErlaubt: true`, Abschnitt 9): Eine Partie ohne Karte zählt wie
andere Partien aus der Grundstellung für die App (Tagesprotokoll, Rekorde, Ziele über
`zaehltFuerApp`) und für die Abenteuerwertung A. Seit 8.12.2026 (Entscheidung des Autors) gilt
für die Karten R38: freie und leichte Karten lassen die Partie gewertet, eine mittlere oder starke
macht sie ungewertet (`kartenLassenWertung`, `herausforderungGewertet` in
`regeln/herausforderer.ts`, Rückweg `regeln/rueckweg.ts`). Seit 8.12.2026 zählt eine solche
Partie auch für die Elo-Wertung der App (Entscheidung A2 geändert, `regeln/appwertung.ts`,
Regelwerk R37).

**Rückkampf.** Immer, so oft man will („Noch eine.“). Nach dem Spiel öffnet die App denselben
Knoten wieder; `spieltBot<Name>` sagt dem Dialog, dass das Ergebnis noch nicht besprochen ist.

**Belohnung.** Nur der erste Sieg je Bot bringt Münzen: 5 je Gruppe (Gruppe 1: 5, Gruppe 10: 50,
Spaß-Bots wie Gruppe 1). Warum nur der erste: Die Stärke bleibt fest, Wiederholen gegen einen
leichten Bot soll nicht reich machen.

**Tagebuch.** Auf der Gegnerseite die Liste „Herausforderungen: n von 84“, sortiert nach Stärke, je
Bot Gruppe und Bilanz (besiegt mit Zahl, zuletzt verloren, zuletzt remis, noch nicht gespielt).
Sie füllt sich beim ersten Gespräch (`getroffenBot<Name>`). Die Zahl 84 lockt, auch nach dem
Abspann weiterzusuchen: Die stärksten Bots wohnen in den späten Orten.

**Antreffbar von Anfang an.** Alle Bots stehen ohne Bedingung (`wenn`) in der Welt. Wo ein Ort erst
später erreichbar ist, ist es der Bot auch; die Reihenfolge der Gruppen folgt dem Weg durch die
Welt (Gruppe 1 bis 3 Akt 1 und Anfang Akt 2, Gruppe 10 Capital Arena und Bayou).

## 2a. Familien, WGs, Vereine (Ergänzung des Autors, 1.12.2026)

Nicht jeder Bot braucht ein eigenes Haus. Zusammengehörige stehen nah beieinander oder wohnen
später gemeinsam in einem Innenraum, und sie erwähnen einander im Dialog. Das Alter folgt der
PixelLab-Mappe: Kinder bis 12 Tom, Marie, Luis, Lotte, Henry, Kiki; Jugendliche 13 bis 17 Moritz,
Derya, Lina, Felix, Fiona, Ida; ab 65 Oma Erna, Opa Heinz, Oma Ilse, Opa Walter, Herr Wolff,
Frau Albrecht, Herr Lorenz, Günter, Herr Vogel, Novak, GM Berglund, Onkel Otto, Tante Hilde;
alle anderen erwachsen. In der Zuordnung steht die Gruppe als `familie`.

| Gruppe (`familie`)       | Bots                                                                               | Wo                                       | Wie sie einander erwähnen                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `familieWolff`           | Herr Wolff (Opa), Tom (Enkel)                                                      | Birch Lane, Maple Falls                  | Tom: „Mein Opa Wolff hat mir Schach gezeigt“; Wolff: „Mein Enkel Tom stürmt los, ich nicht.“                           |
| `omaErnasEnkel`          | Oma Erna, Luis, Henry (Brüder)                                                     | Park, Maple Falls                        | Erna nennt ihre Enkel; Luis: „Mein Bruder Henry sagt …“; Henry: „Mein Bruder Luis denkt ewig.“                         |
| `familieSchulz`          | Frau Schulz, Marie und Lotte (Töchter), Opa Heinz (ihr Vater, Welle 2 in Lockport) | Cedar Creek                              | Schulz: „Meine Töchter Marie und Lotte spielen auch, nur langsamer.“; Marie: „Mein Opa Heinz sagt …“; Lotte über Marie |
| `schachgruppeCedarCreek` | Moritz, Felix                                                                      | Cedar Creek                              | Schachgruppe der Schule, nennen einander                                                                               |
| `nachbarnKuerbishof`     | Onkel Bernd, Herr Krause                                                           | Kürbishof                                | Nachbarn: der eine tauscht, der andere baut Zäune                                                                      |
| `wgAmMarkt`              | Jakob, Pia, Ella (WG), Frau Albrecht (Ellas Trainerin)                             | Riverton                                 | Jakob wohnt mit Pia und Ella am Markt; Pia ärgert sich über Jakobs Tauschen; Ella schreibt alle Partien auf            |
| `geschwisterLockport`    | Philipp, Svenja, Dennis (Vater, Welle 2)                                           | Lockport                                 | „Mein Bruder zählt Münzen, ich zähle Träume.“                                                                          |
| `rolfUndLina`            | Rolf (Vater), Lina (Tochter)                                                       | Zedernwald und Bahndamm                  | wandern zusammen: Lina marschiert vorneweg, Rolf träumt hinterher                                                      |
| `cousinsDeryaYusuf`      | Derya, Yusuf                                                                       | Riverton und Kanalweg                    | Cousine und Cousin, beide schnelle Taktiker                                                                            |
| `freundinnenLandstrasse` | Clara, Ronja                                                                       | Landstraße und Flussweg                  | die eine wandert, die andere wartet                                                                                    |
| `geschwisterMaraErik`    | Mara, Erika                                                                        | Riverton (Pegelhaus) und Treidelpfad     | Geschwister, sie misst den Pegel, sie fährt den Treidelpfad                                                            |
| `paarLeylaSimon`         | Leyla, Simon                                                                       | Riverton (Spielwarenladen, Pavillon)     | verheiratet                                                                                                            |
| `schwesternJanaJohanna`  | Jana, Johanna                                                                      | Ironwood (blaues Stadthaus, Werkhof)     | Schwestern                                                                                                             |
| `familieRomero`          | Frau Romero, Marco (Sohn)                                                          | Ironwood (Kantine, Museum)               | Mutter und Sohn                                                                                                        |
| `geschwisterAltstadt`    | David, Samira                                                                      | Silicon Bay (Plattenladen, Altstadt)     | Geschwister                                                                                                            |
| `hafenpaar`              | Igor, Miriam                                                                       | Silicon Bay (Hafenmeisterei, Angelladen) | Paar am Hafen                                                                                                          |
| `alteFreundeBucht`       | Günter, Herr Vogel                                                                 | Silicon Bay und Pelikaninsel             | alte Freunde                                                                                                           |
| `familieKuehn`           | Herr Kühn, Fiona (Tochter)                                                         | Port Delacroix (Villa, Café)             | Vater und Tochter                                                                                                      |
| `morgenrundeDesert`      | Defne, Frau Sommer                                                                 | Desert Springs                           | treffen sich morgens zur Partie                                                                                        |
| `zwillingeHolgerLars`    | Holger, Lars                                                                       | Kanalweg und Steinbruch                  | Zwillinge („Holgers Zwilling am Brett“, App-Text)                                                                      |
| `ehepaarIlseWalter`      | Oma Ilse, Opa Walter                                                               | Capital Arena, gemeinsames Stadthaus     | Ehepaar: sie sucht den schönen Zug, er zieht schnell                                                                   |
| `jahrmarktfamilie`       | Onkel Otto, Tante Hilde, Kiki, Bodo                                                | Jahrmarkt                                | Schaustellerfamilie: Onkel, Tante, Nichte, Neffe                                                                       |
| `alteRivalen`            | Novak, GM Berglund                                                                 | Summit City und Bayou                    | Jugendrivalen, Novak führt im direkten Vergleich, Berglund zog davon                                                   |
| `trainerUndSchuelerin`   | Trainer Maier, Ida                                                                 | Hochebene und Desert Springs             | Ida war seine Schülerin                                                                                                |
| `kollegenIronwood`       | Frau Demir, Katrin, Nele                                                           | Ironwood                                 | Ingenieurin und Mechanikerin im Werk                                                                                   |

## 3. Ambroses Einschätzung

Die App setzt beim Ansprechen eines Bots zwei Dialogvariablen aus der Abenteuerwertung des Lesers
(A, Regelwerk R2) und der Zahl des Bots:

| Abstand Bot − Leser | `einschaetzung` | `einschaetzungGrob` | Erwartung nach Elo (Leser) |
| ------------------- | --------------- | ------------------- | -------------------------- |
| bis −400            | `leicht`        | `leichter`          | über 90 %                  |
| −399 bis −150       | `machbar`       | `leichter`          | 70 bis 90 %                |
| −149 bis +149       | `ebenbuertig`   | `gleich`            | 30 bis 70 %                |
| +150 bis +399       | `schwer`        | `staerker`          | 10 bis 30 %                |
| +400 bis +699       | `sehrSchwer`    | `staerker`          | 2 bis 10 %                 |
| ab +700             | `aussichtslos`  | `staerker`          | unter 2 %                  |

**Ton** (Story-Bibel 5.3): keine Zahlen, keine Prozente. Die Zeile je Bot greift auf, was der Bot
gerade von sich erzählt hat, in drei Fassungen nach `einschaetzungGrob`, mit Bildern aus Ambroses
Zeit und einem Rat, der zum Stil des Bots passt. An den Rändern (`leicht`, `sehrSchwer`,
`aussichtslos`) sagt er einen zweiten Satz (`ambrose_zusatz`, je zwei Fassungen im Wechsel).
Beim Wiedersehen schätzt er neu ein, solange der Bot noch ungeschlagen ist. Er spricht nur, wenn er
da ist (`ambroseFehlt()`: vor der ersten Lektion, im Tiefpunkt und nach dem Abschied schweigt er),
und nennt {held} in diesen Zeilen nicht beim Namen.

Beispiele (Oma Erna erzählt von Gabeln und davon, dass Endspiele sie langweilen):

- leichter: „Sie jubelt bei jeder Gabel und gähnt im Endspiel. Tausche ab, dann verliert sie die
  Geduld.“
- gleich: „Eine Dame vom Schiff, wie die Reisenden auf den Dampfern. Hüte deine Figuren vor ihren
  Springern.“
- stärker: „Ihre Springer sind flink wie Taschendiebe am Hafen. Lässt du noch Figuren liegen, wird
  sie laut jubeln.“
- Zusatz aussichtslos: „Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Ein andermal.“

Woher die Einschätzung kommt (Wunsch des Autors, 3.12.2026): Beim ersten Bot, bei dem Ambrose da
ist, fragt {held} in Gedanken nach, und Ambrose erklärt es in drei Zeilen (Stitch `gespuer` am Ende
jedes `bot_…_rat`, einmal je Spielstand über `ambroseGespuerErklaert`): Er hat ein Leben lang Gegner
gelesen, und als Geist hört er, wie das Brett unter starken Händen tiefer summt; Zahlen hört er
keine.

Bei Rolf, dem Träumer, erkennt Ambrose sich selbst („Ein Bruder im Geiste.“); bei Ella, dem
Maßstab, spricht er von der Elle beim Schneider.

## 4. Daten, Bilder, Abläufe

- **Eine Stelle für die Zuordnung:** `inhalte/abenteuer/herausforderer.json`. Alles Weitere schreibt
  `python -m pipeline.abenteuer.herausforderer --schreiben` (danach `prettier` auf die JSON-Dateien
  und den Kartenbau der geänderten Szenen).
- **Figurenbild:** `orte.json` nennt von Anfang an `figuren/bot-<kennung>.png`. Der Paketbau nimmt
  `spiel/figuren-neu/bot-<kennung>/`, sobald es den Ordner gibt (PixelLab-Aufträge schreibt der
  Hauptchat); bis dahin den `platzhalter` der Zuordnung (vorhandene Statistenbilder nach Alter und
  Geschlecht). Beim Import wechselt nur die Bildquelle; der Platzhalter darf dann stehen bleiben.
  Den Höhenfaktor (`figurhoehen.json`) bekommt ein Bot erst mit seinem eigenen Bild.
- **Porträt im Dialog:** das Porträt des Bots aus der App (`app/public/gegner/<bild>.svg`, Personas
  by Draftbit, CC BY 4.0), vom Werkzeug nach `inhalte/abenteuer/portraets/bot-<kennung>.svg`
  kopiert und gegen das Original geprüft.
- **Zustände:** Die erste Welle steht nur; kein Bot braucht Stuhl, Boden oder Liegen. Sitzende
  Bots (etwa in neuen Innenräumen) tragen ihre Zustände in `zustaende` der Zuordnung ein.
- **Tagesablauf:** Person `bot<Name>`. Kinder (`alter: kind`, bis 12) sind von 7 bis 21 Uhr da und nachts
  zu Hause; alle anderen stehen den ganzen Tag an ihrem Platz und schlafen drei Stunden, verteilt
  nach der Drittelregel (`tagesablauf.py`). Die `tageszeit` der Zuordnung nennt, wann man sie am
  besten antrifft; mit eigenen Plätzen je Tageszeit (Feierabendbank, Innenraum) kommt sie in den
  späteren Wellen in die Abläufe.
- **Dialoge:** eine Ink-Datei je Gruppe, Knoten `bot_<kennung>` (Schema: klein mit Unterstrich),
  Sprecher `bot<Name>`. Die Zeilen nennen keine Uhrzeit und keine Möbel, damit sie an jedem Platz
  und zu jeder Stunde passen (Ortstreue).

## 5. Neue Innenräume

Gebäude ohne Innenraum (gesucht in allen Außenszenen: Gebäude des Katalogs ohne Übergang an
seiner Front) bekommen in den späteren Wellen je einen kleinen Raum, in dem ein Bot wohnt oder
arbeitet. Gebaut wird nach `KARTENREGELN.md` (Regel 10.75: Raum passt zum Haus außen), mit
Übergang an der Tür (`uebergaenge.py`) und Prüfung durch Kartenbau und Kartenbild. Seit dem 2.12.2026 sind alle
Wellen gebaut: 37 neue Innenräume, Übersicht in Abschnitt 7.

## 6. Zuordnung aller 84 Bots

Zahl: gemessene Stärke der App (Schnellschach). Welle 1 ist gebaut, Welle 2 bis 8 sind die Gruppen
4 bis 10, Welle 9 die Spaß-Bots. Felder nur für gebaute Bots. Stand der ersten Zuordnung: Neun Bots
stehen seit dem 7.12.2026 als Brocken woanders (Abschnitt 9); maßgeblich ist
`herausforderer.json`.

| Gruppe | Bot              | Zahl | Welle | Karte                             | Wo genau                                                                             | Tageszeit  | Grund aus der Persönlichkeit                                                                                                                                                            |
| ------ | ---------------- | ---- | ----- | --------------------------------- | ------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Frau Schulz      | 226  | 1     | `cedarCreek.aussen`               | draußen, Feld 9,14                                                                   | mittag     | Spielt in der Mittagspause und hat es eilig: wartet neben dem Waschsalon auf ihre Wäsche.                                                                                               |
| 1      | Luis             | 297  | 1     | `mapleFalls.park`                 | draußen, Feld 36,9                                                                   | vormittag  | Vorsichtig und langsam: steht still auf der ruhigen Wiese abseits der Wege und denkt.                                                                                                   |
| 1      | Marie            | 321  | 1     | `cedarCreek.aussen`               | draußen, Feld 43,5                                                                   | vormittag  | Stellt die Figuren ordentlich auf wie beim Aufräumen: auf der Wiese neben der Bibliothek, dem ordentlichsten Haus der Stadt.                                                            |
| 1      | Tom              | 332  | 1     | `mapleFalls.aussen`               | draußen, Feld 50,28                                                                  | nachmittag | Hat gerade erst die Züge gelernt und stürmt los: Schulkind auf dem Gehweg vor der Schule, gleich am Anfang der Welt.                                                                    |
| 1      | Lotte            | 343  | 1     | `cedarCreek.aussen`               | draußen, Feld 46,39                                                                  | nachmittag | Sammelt Figuren wie Muscheln: am Bach, wo man Steine und Muscheln findet.                                                                                                               |
| 1      | Oma Erna         | 353  | 1     | `mapleFalls.park`                 | draußen, Feld 31,24                                                                  | nachmittag | Freut sich laut über jede Gabel: füttert nachmittags die Enten am Parkteich. Kam als junge Frau übers Meer (Hintergrund im Dialog).                                                     |
| 1      | Clara            | 363  | 1     | `wegMapleCedar.landstrasse`       | draußen, Feld 68,18                                                                  | tag        | Schickt die Dame auf große Reise: wandert selbst die Landstraße entlang.                                                                                                                |
| 1      | Onkel Bernd      | 409  | 1     | `kuerbishof.hof`                  | draußen, Feld 21,23                                                                  | nachmittag | Mag ruhige Endspiele und verschenkt nebenbei Bauern: Nachbar auf dem Kürbishof, wo man auf die Ernte wartet.                                                                            |
| 2      | Rolf             | 417  | 1     | `wegCedarRiverton.zedernwald`     | draußen, Feld 63,12                                                                  | morgen     | Sucht den spektakulären Zug: ein Träumer zwischen den Zedern, nah am Bach.                                                                                                              |
| 2      | Herr Wolff       | 426  | 1     | `mapleFalls.aussen`               | draußen, Feld 38,37                                                                  | tag        | Spielt ohne Vorlieben, einfach drauflos: der Nachbar im Vorgarten der Birch Lane. Urgroßvater kam mit einem Schachbrett im Koffer (Hintergrund im Dialog).                              |
| 2      | Jakob            | 471  | 1     | `riverton.aussen`                 | draußen, Feld 29,29                                                                  | nachmittag | Tauscht ab, bis das Brett leer ist: am Marktplatz, wo abends die Stände leergeräumt werden.                                                                                             |
| 2      | Henry            | 478  | 1     | `mapleFalls.park`                 | draußen, Feld 7,22                                                                   | nachmittag | Will sofort Matt setzen: auf dem Basketballplatz, wo es schnell gehen muss.                                                                                                             |
| 2      | Felix            | 499  | 1     | `cedarCreek.aussen`               | draußen, Feld 42,9                                                                   | nachmittag | Kennt Eröffnungen auswendig: lernt neben der Bibliothek.                                                                                                                                |
| 2      | Ronja            | 523  | 1     | `wegMapleCedar.flussweg`          | draußen, Feld 92,19                                                                  | morgen     | Verteidigt geduldig: angelt am Fluss, wo man warten lernt.                                                                                                                              |
| 2      | Moritz           | 550  | 1     | `cedarCreek.aussen`               | draußen, Feld 6,37                                                                   | nachmittag | Bringt die Figuren zur Mitte, weil es im Heft steht: Schulkind in der Wohnstraße.                                                                                                       |
| 2      | Derya            | 550  | 1     | `riverton.aussen`                 | draußen, Feld 50,10                                                                  | morgen     | Sieht Gabeln blitzschnell: wartet am Bahnsteig auf den Zug.                                                                                                                             |
| 3      | Pia              | 562  | 1     | `riverton.aussen`                 | draußen, Feld 55,17                                                                  | nachmittag | Greift mit der Dame an: auf dem Platz vor dem Bahnhof, wo man gesehen wird.                                                                                                             |
| 3      | Philipp          | 580  | 1     | `lockport.aussen`                 | draußen, Feld 37,11                                                                  | tag        | Zählt Bauern wie Geld: an der Schleuse, wo Schleusengeld gezählt wird.                                                                                                                  |
| 3      | Lina             | 592  | 1     | `wegCedarRiverton.bahndamm`       | draußen, Feld 100,16                                                                 | tag        | Lässt die Bauern marschieren und den König in der Mitte: am Weg unter dem Bahndamm.                                                                                                     |
| 3      | Frau Albrecht    | 592  | 1     | `riverton.aussen`                 | draußen, Feld 47,43                                                                  | abend      | Sucht den eleganten Zug: bewundert abends den Pavillon am Wasser.                                                                                                                       |
| 3      | Svenja           | 607  | 1     | `lockport.aussen`                 | draußen, Feld 22,11                                                                  | abend      | Träumt vom großen Opfer: am Kai gegenüber dem Lastkahn.                                                                                                                                 |
| 3      | Ella             | 615  | 1     | `riverton.aussen`                 | draußen, Feld 20,11                                                                  | tag        | Ein verlässlicher Maßstab: schreibt ihre Partien im Grünen neben dem Bahnhof auf.                                                                                                       |
| 3      | Herr Krause      | 642  | 1     | `kuerbishof.hof`                  | draußen, Feld 42,27                                                                  | morgen     | Baut einen Zaun aus Bauern und wartet: repariert die Zäune des Kürbishofs.                                                                                                              |
| 3      | Yusuf            | 702  | 1     | `wegRivertonIronwood.kanalweg`    | draußen, Feld 16,55                                                                  | abend      | Rechnet kurze Kombinationen: wirft am Kanal Kiesel und will, dass es knallt.                                                                                                            |
| 4      | Dennis           | 821  | 2     | `lockport.bauernhaus`             | neuer Innenraum in `mf4Bauernhaus` (gebaut), Feld 7,7                                | tag        | Stratege mit Plan: wohnt im großen Bauernhaus am Nordkai von Lockport, Vater von Philipp und Svenja, die vor dem Haus am Kai stehen.                                                    |
| 4      | Mara             | 885  | 2     | `riverton.pegelhaus`              | neuer Innenraum in `rv14Pegelhaus` (gebaut), Feld 4,5                                | tag        | Sichert erst alles ab: misst im Pegelhaus von Riverton den Wasserstand; ältere Schwester von Erika, die an der Brücke Rad fährt.                                                        |
| 4      | Erika            | 886  | 2     | `wegRivertonIronwood.bruecke`     | draußen, Feld 14,46                                                                  | morgen     | Zieht schnell und greift noch schneller an: Radfahrer auf dem Treidelpfad vor der Brücke, jüngere Schwester von Mara.                                                                   |
| 4      | Opa Heinz        | 902  | 2     | `lockport.huette`                 | neuer Innenraum in `cr8Holzfaellerhuette` (gebaut), Feld 6,6                         | abend      | Kennt im Endspiel jeden Trick: alter Schiffer in der Hütte am Südkai, Vater von Frau Schulz und Opa von Marie und Lotte in Cedar Creek.                                                 |
| 4      | Leyla            | 924  | 2     | `riverton.spielwarenladen`        | neuer Innenraum in `sa8LadenC` (gebaut), Feld 6,4                                    | tag        | Sieht Taktik sofort: führt den Spielwarenladen „Bim Bum“ an der Hauptstraße und zeigt Kindern Gabeln am Spieltisch; mit Simon verheiratet.                                              |
| 4      | Simon            | 941  | 2     | `riverton.pavillon`               | Innenraum (besteht), Feld 16,14                                                      | abend      | Sucht die schöne Kombination: spielt abends im Pavillon; Leylas Mann.                                                                                                                   |
| 4      | Luca             | 945  | 2     | `riverton.bahnhofshalle`          | Innenraum (besteht), Feld 4,10                                                       | morgen     | Hat viele Eröffnungen studiert: liest in der Bahnhofshalle.                                                                                                                             |
| 4      | Holger           | 994  | 2     | `wegRivertonIronwood.scheune`     | neuer Innenraum in `wr5Scheune` (gebaut), Feld 5,6                                   | tag        | Grundsolide: Bauer in der Scheune am Kanalweg, Zwilling von Lars.                                                                                                                       |
| 5      | Nele             | 1012 | 3     | `ironwood.pfoertnerhaus`          | neuer Innenraum in `iw5Pfoertner` (gebaut), Feld 5,5                                 | nacht      | Steht wie eine Mauer: Nachtpförtnerin am Werkstor von Ironwood, Kollegin von Frau Demir und Katrin.                                                                                     |
| 5      | Lars             | 1018 | 3     | `steinbruch.bude`                 | neuer Innenraum in `st5Bude` (gebaut), Feld 7,5                                      | tag        | Holgers Zwilling, ausgeglichen und geduldig: Vorarbeiter in der Bude des Steinbruchs.                                                                                                   |
| 5      | Jana             | 1046 | 3     | `ironwood.wohnungBlau`            | neuer Innenraum in `iw5StadthausBlau` (gebaut), Feld 8,6                             | abend      | Träumt von der eleganten Lösung: wohnt im blauen Stadthaus mit ihrer Schwester Johanna, der Skaterin vom Werkhof.                                                                       |
| 5      | Frau Demir       | 1094 | 3     | `ironwood.wohnungGrau`            | neuer Innenraum in `iw5StadthausGrau` (gebaut), Feld 8,6                             | tag        | Steuert mit klarem Plan ins Endspiel: Ingenieurin im grauen Stadthaus.                                                                                                                  |
| 5      | Johanna          | 1190 | 3     | `ironwood.aussen`                 | draußen, Feld 56,23                                                                  | nachmittag | Lässt den König in der Mitte und stürmt: Skaterin auf dem Werkhof, Janas jüngere Schwester.                                                                                             |
| 5      | Marco            | 1207 | 3     | `ironwood.museum`                 | Innenraum (besteht), Feld 20,9                                                       | tag        | Kennt die Theorie: Führungen im Nebenraum des Museums, alles nach Plan; Sohn von Frau Romero aus der Kantine.                                                                           |
| 5      | Katrin           | 1251 | 3     | `ironwood.werkstatt`              | neuer Innenraum in `iw8Werkstatt` (gebaut), Feld 5,5                                 | tag        | Greift mit der Dame vorneweg an: Mechanikerin in der Werkstatt.                                                                                                                         |
| 5      | Frau Romero      | 1257 | 3     | `ironwood.kantine`                | Innenraum (besteht), Feld 3,6                                                        | mittag     | Nimmt, was auf dem Brett liegt: Köchin in der Kantine, Mutter von Marco aus dem Museum.                                                                                                 |
| 6      | Herr Hartmann    | 1361 | 4     | `siliconBay.akademie`             | Innenraum (besteht), Feld 16,3                                                       | tag        | Kennt die Theorie bis weit in die Variante: Dozent an der Akademie, vor der Tafel mit dem Brett.                                                                                        |
| 6      | David            | 1370 | 4     | `siliconBay.plattenladen`         | neuer Innenraum in `sa01Vinyl`, Feld 10,4                                            | abend      | Sucht den schönen Zug: hinter der Theke seines Plattenladens mit zwei Plattenregalen (`sb9Plattenregal`, Gemini 3.12.); Bruder von Samira (`geschwisterAltstadt`).                      |
| 6      | Igor             | 1392 | 4     | `siliconBay.hafenmeisterei`       | neuer Innenraum in `sb5Hafenmeisterei`, Feld 7,3                                     | tag        | Nimmt jeden ungedeckten Bauern: Hafenmeister am Schreibtisch; Mann von Miriam (`hafenpaar`).                                                                                            |
| 6      | Herr Vogel       | 1403 | 4     | `pelikaninsel.pfahlhaus`          | neuer Innenraum in `n4PfahlhausVogel` (Gemini, 3.12.), Feld 5,4                      | morgen     | Tauscht ab und freut sich aufs Endspiel: Vogelbeobachter im grünen Pfahlhaus mit Fernrohr am südlichen Steg, zählt durchs Fenster die Pelikane; Freund von Günter (`alteFreundeBucht`). |
| 6      | Miriam           | 1449 | 4     | `siliconBay.angelladen`           | neuer Innenraum in `sa8Angelladen`, Feld 3,4                                         | tag        | Verteidigt mit kühlem Kopf: führt den Angelladen; Frau von Igor (`hafenpaar`).                                                                                                          |
| 6      | Samira           | 1457 | 4     | `siliconBay.altstadt`             | draußen, Feld 54,44                                                                  | abend      | Liebt das Opfer, das die Stellung aufreißt: Straßenmalerin auf dem Platz der Altstadt; Schwester von David.                                                                             |
| 6      | Frau Wagner      | 1473 | 4     | `wegIronwoodSilicon.waschhalle`   | neuer Innenraum in `ws01TankstelleWaschanlage` (Personaltür, Gemini 3.12.), Feld 8,4 | tag        | Tauscht ab, was ihr nicht passt: Pächterin der Tankstelle, morgens bis 13 Uhr in der Waschhalle, danach an der Kasse im Rasthaus (`wegIronwoodSilicon.rasthaus`, Feld 11,4).            |
| 6      | Günter           | 1474 | 4     | `siliconBay.aussen`               | draußen, Feld 60,65                                                                  | morgen     | Zieht zügig und greift an: Jogger an der Uferpromenade; Freund von Herrn Vogel.                                                                                                         |
| 7      | Herr Kühn        | 1474 | 5     | `portDelacroix.villa`             | neuer Innenraum in `pd7Villa2`, Feld 14,5                                            | tag        | Plant Zug um Zug: Architekt am Bauplan in seiner Villa; Vater von Fiona (`familieKuehn`).                                                                                               |
| 7      | Fiona            | 1649 | 5     | `portDelacroix.kaffeeladen`       | neuer Innenraum in `pd01KreolladenMinze`, Feld 6,4                                   | abend      | Sucht den eleganten Zug: hilft abends im Café (Schild COFFEE) und verkauft ihre selbst genähten Hüte; Tochter von Herrn Kühn.                                                           |
| 7      | Defne            | 1720 | 5     | `desertSprings.tankstelle`        | neuer Innenraum in `ds6TankstelleGross`, Feld 10,5                                   | nacht      | Rechnet schnell und tief: Nachtschicht an der Kasse; trifft Frau Sommer nach der Schicht (`morgenrundeDesert`).                                                                         |
| 7      | Elias            | 1729 | 5     | `portDelacroix.aussen`            | draußen, Feld 55,17                                                                  | tag        | Stürmt mit der Dame vorneweg: Trompeter am Kai des Kanals.                                                                                                                              |
| 7      | Ida              | 1731 | 5     | `desertSprings.antiquariat`       | Innenraum (besteht), Feld 6,10                                                       | tag        | Kennt die Nebenvarianten: jung, liest im Antiquariat alte Schachbücher; Schülerin von Trainer Maier.                                                                                    |
| 7      | Amaya            | 1749 | 5     | `wegDelacroixDesert.wartesaal`    | neuer Innenraum in `dd01WuestenbahnhofAdobe`, Feld 8,4                               | tag        | Verteidigt ohne Hast: Bahnhofsvorsteherin am Schalter des Wüstenbahnhofs.                                                                                                               |
| 7      | Frau Sommer      | 1791 | 5     | `desertSprings.aussen`            | draußen, Feld 41,31                                                                  | morgen     | Spart Zeit und lässt den König in der Mitte: Läuferin auf dem Gehweg vor dem Laden; trifft Defne nach der Nachtschicht.                                                                 |
| 7      | Herr Lorenz      | 1803 | 5     | `wegSiliconDelacroix.deichhuette` | neuer Innenraum in `by9HuetteKrebs`, Feld 8,7                                        | tag        | Jede Figur sicher: Deichwärter in seiner Bretterhütte am Deich.                                                                                                                         |
| 8      | Novak            | 1850 | 6     | `summitCity.stadel`               | neu in `sc01Stadel`, Feld 9,4                                                        | tag        | Baut mit großem Plan auf: Turnierspieler im Ruhestand, hat den Heustadel zur Schachstube ausgebaut. Alter Rivale von GM Berglund.                                                       |
| 8      | Trainer Maier    | 1866 | 6     | `hochebene.turnhalle`             | neu in `hb7TurnhalleBogendach`, Feld 9,4                                             | tag        | Rechnet schnell und erklärt gern: Schachtraining in der Turnhalle der Schule. Ida war seine Schülerin.                                                                                  |
| 8      | Okoro            | 1888 | 6     | `summitCity.holzhuette`           | neu in `cr8Holzfaellerhuette`, Feld 7,5                                              | abend      | Theorie bis zur zwanzigsten Variante: Gast in der Holzfällerhütte; Neffe von Mr. Okoro, las als Junge dessen Schachbücher.                                                              |
| 8      | Lindgren         | 1945 | 6     | `summitCity.ferienhuette`         | neu in `sc7Ferienhuette`, Feld 4,7                                                   | abend      | Gespür für sichere Felder: Urlauberin in der rechten Ferienhütte; Nachbarin von Becker.                                                                                                 |
| 8      | Becker           | 1970 | 6     | `summitCity.ferienhuetteB`        | neu in `sc7FerienhuetteB`, Feld 4,7                                                  | nacht      | Ruhe eines Chirurgen: Arzt im Urlaub in der linken Ferienhütte; Nachbar von Lindgren.                                                                                                   |
| 8      | Frau Prof. Reich | 2106 | 6     | `sternwarte.kuppel`               | Innenraum (besteht), Feld 3,4                                                        | nacht      | Geduld einer Wissenschaftlerin: Astronomin in der Kuppel; schläft mittags, nachts beobachtet sie.                                                                                       |
| 8      | Doktor Falk      | 2155 | 6     | `summitCity.bergstation`          | Innenraum (besteht), Feld 10,11                                                      | morgen     | Greift an, bevor der König sicher ist: Bergretter, wartet in der Halle der Bergstation auf den Einsatz.                                                                                 |
| 8      | Tanaka           | 2155 | 6     | `hochebene.felsentuerme`          | draußen, Feld 86,22                                                                  | morgen     | Liebt das Opfer, das aufreißt: Kletterin am Fuß des südlichen Felsturms.                                                                                                                |
| 9      | Oma Ilse         | 2195 | 7     | `capitalArena.stadthaus`          | Stadthaus (Welle 8/9), Feld 8,4                                                      | abend      | Sucht seit sechzig Jahren den schönen Zug: wohnt mit Opa Walter im Stadthaus neben dem Café.                                                                                            |
| 9      | Tarik            | 2248 | 7     | `ghostTown.barbier`               | neu in `gt8Barbier`, Feld 4,5                                                        | tag        | Beherrscht das Endspiel wie ein alter Hase: hat den Barbierladen gemietet, weil es dort still ist.                                                                                      |
| 9      | Ole              | 2282 | 7     | `pinewoodCamp.aussen`             | draußen, Feld 41,31                                                                  | tag        | Greift genau an: Kanuverleiher am Strand neben dem Steg (draußen statt im Rangerhaus).                                                                                                  |
| 9      | Melek            | 2294 | 7     | `wegPinewoodGhost.staubstrasse`   | draußen, Feld 108,11                                                                 | tag        | Greift an, sobald eine Linie offen ist: Motorradfahrerin, Rast am Rand der Staubstraße.                                                                                                 |
| 9      | Herr Yılmaz      | 2294 | 7     | `crossroads.motel`                | neu in `cr01MotelLodge`, Feld 7,3                                                    | nacht      | Sucht den schönen Zug: Nachtportier hinter der Theke der Rezeption (zweite Tür der Lodge).                                                                                              |
| 9      | Arjun            | 2317 | 7     | `ghostTown.post`                  | neu in `gt8Post`, Feld 7,5                                                           | tag        | Rechnet wie eine Maschine: Funker in der alten Post- und Telegrafenstation, Fernpartien per Morse.                                                                                      |
| 9      | Nora             | 2317 | 7     | `ghostTown.hotel`                 | neu in `gt8Hotel`, Feld 3,7                                                          | abend      | Greift erst an, wenn nichts schiefgehen kann: richtet das alte Hotel Zimmer für Zimmer wieder her.                                                                                      |
| 9      | Bastian          | 2329 | 7     | `crossroads.eisenwaren`           | neu in `iw5Eisenwaren`, Feld 10,3                                                    | tag        | Theorie bis in die Nebenvarianten: Eisenwarenhändler, spielt zwischen zwei Kunden Varianten im Kopf.                                                                                    |
| 10     | Mats             | 2354 | 8     | `wegGhostCapital.waerterhaus`     | neuer Innenraum in `gc7Waerterhaus2`, Feld 8,6                                       | nacht      | Jede Figur sicher: Nachtwärter am Leuchtturm, wohnt bei Abe im Wärterhaus und hält die Nachtwache (schläft vormittags).                                                                 |
| 10     | Opa Walter       | 2496 | 8     | `capitalArena.innenstadt`         | draußen, Feld 46,20 (Park der Innenstadt)                                            | morgen     | Schnell und fast fehlerfrei: Frühaufsteher im Park, Ehemann von Oma Ilse; abends 19 bis 22 Uhr daheim im Stadthaus (`capitalArena.stadthaus`, Feld 4,6).                                |
| 10     | FM Duarte        | 2509 | 8     | `capitalArena.feuerwache`         | neuer Innenraum in `ca10Feuerwache`, Feld 6,6                                        | tag        | Greift an, wo immer: Feuerwehrmann in der Wache, das Löschfahrzeug ist gerade draußen.                                                                                                  |
| 10     | GM Ivanova       | 2522 | 8     | `capitalArena.hochhaus`           | neuer Innenraum in `ca8Hochhaus46`, Feld 6,6                                         | abend      | Vereinfacht ohne Fehler: wohnt im vierstöckigen Stadthaus der Innenstadt (das Hochhaus am Vorplatz zeigt nur seine Hofseite ohne Tür).                                                  |
| 10     | IM Kraft         | 2535 | 8     | `capitalArena.post`               | neuer Innenraum in `ca10Post`, Feld 11,7                                             | tag        | Genau wie eine Rechenmaschine: Postbeamter am Schalter.                                                                                                                                 |
| 10     | Frau Hoffmann    | 2535 | 8     | `capitalArena.cafe`               | neuer Innenraum in `ca10Cafe`, Feld 3,6                                              | tag        | Greift mit allem an: Wirtin des Cafés, hat als junges Ding im Kaffeehaus die Herren abgeräumt.                                                                                          |
| 10     | GM Berglund      | 2560 | 8     | `bayou.krebshuette`               | neuer Innenraum in `by9HuetteKrebs`, Feld 3,6                                        | nacht      | Spielt alles fast perfekt: Einsiedler in der Krebshütte im Bayou, der letzte und stärkste Bot; alter Rivale von Novak (schläft vormittags).                                             |
| 10     | WIM Okafor       | 2609 | 8     | `capitalArena.polizei`            | neuer Innenraum in `ca10Polizei`, Feld 6,7                                           | tag        | Die stärkste Mauer: Polizistin im Revier; Nichte von Mrs. Okafor, die ihr im Bibliotheksclub von Cedar Creek das Verteidigen beigebracht hat.                                           |
| Spaß   | Kiki             | 409  | 9     | `jahrmarkt.festplatz`             | draußen, Feld 7,22                                                                   | abend      | Zieht irgendeinen Zug: am Losstand; Namensvetterin von Kiki Blitz („die ohne Ringlicht“), Nichte von Otto und Hilde.                                                                    |
| Spaß   | Onkel Otto       | 693  | 9     | `jahrmarkt.festplatz`             | draußen, Feld 29,15                                                                  | abend      | Zieht oft irgendeinen Zug: am Zuckerwattestand, Ehemann von Tante Hilde.                                                                                                                |
| Spaß   | Tante Hilde      | 740  | 9     | `jahrmarkt.festplatz`             | draußen, Feld 15,19                                                                  | abend      | Vorsichtig und doch zufällig: an der Dosenbude (eine Schießbude gibt es auf dem Festplatz nicht).                                                                                       |
| Spaß   | Bodo             | 1086 | 9     | `jahrmarkt.festplatz`             | draußen, Feld 17,10                                                                  | abend      | Greift an, zufällig: am Karussell, das ihm zu langsam dreht (einen Autoscooter gibt es nicht); Neffe von Otto und Hilde, schläft vormittags.                                            |

## 7. Nächste Wellen

| Welle | Gruppe | Bots                                                                                      | Orte                                                                                        | Neue Innenräume                                                                                                                                   |
| ----- | ------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2     | 4      | Dennis, Mara, Erika, Opa Heinz, Leyla, Simon, Luca, Holger                                | Lockport, Riverton, Weg Riverton–Ironwood                                                   | gebaut (2.12.2026): 5 (`lockport.bauernhaus`, `lockport.huette`, `riverton.pegelhaus`, `riverton.spielwarenladen`, `wegRivertonIronwood.scheune`) |
| 3     | 5      | Nele, Lars, Jana, Frau Demir, Johanna, Marco, Katrin, Frau Romero                         | Ironwood, Steinbruch                                                                        | gebaut (2.12.2026): 5 (`ironwood.pfoertnerhaus`, `ironwood.wohnungBlau`, `ironwood.wohnungGrau`, `ironwood.werkstatt`, `steinbruch.bude`)         |
| 4     | 6      | Herr Hartmann, David, Igor, Herr Vogel, Miriam, Samira, Frau Wagner, Günter               | Silicon Bay, Pelikaninsel, Raststätte                                                       | 6 gebaut: Plattenladen, Angelladen, Hafenmeisterei, Rasthaus; seit 3.12. Pfahlhaus und Waschhalle                                                 |
| 5     | 7      | Herr Kühn, Fiona, Defne, Elias, Ida, Amaya, Frau Sommer, Herr Lorenz                      | Port Delacroix, Desert Springs, Canyonpfad, Deich                                           | 5 gebaut: Villa, Café, Tankstellenladen, Wartesaal, Deichhütte                                                                                    |
| 6     | 8      | Novak, Trainer Maier, Okoro, Lindgren, Becker, Frau Prof. Reich, Doktor Falk, Tanaka      | Summit City, Hochebene, Sternwarte                                                          | 5 (Stadel, Holzfällerhütte, zwei Ferienhütten in Summit City; Turnhalle der Schule), gebaut 2.12.                                                 |
| 7     | 9      | Oma Ilse, Tarik, Ole, Herr Yılmaz, Melek, Arjun, Nora, Bastian                            | Crossroads, Pinewood, Ghost Town, Staubstraße; Oma Ilse in der Capital Arena bei Opa Walter | 5 (Barbier, Post, Hotel in Ghost Town; Motel, Eisenwaren in Crossroads), gebaut 2.12.                                                             |
| 8     | 10     | Mats, Opa Walter, FM Duarte, GM Ivanova, Frau Hoffmann, IM Kraft, GM Berglund, WIM Okafor | Capital Arena, Leuchtturm, Bayou (gebaut 2.12.2026)                                         | 8 (Wärterhaus, Krebshütte, Feuerwache, Post, Café, Polizei, Wohnung Ivanova, Stadthaus Walter und Ilse)                                           |
| 9     | Spaß   | Kiki, Onkel Otto, Tante Hilde, Bodo                                                       | Jahrmarkt (gebaut 2.12.2026)                                                                | 0                                                                                                                                                 |

Je Welle: Felder wählen (frei, erreichbar, nicht im Weg, nicht unter Bildern; Prüfung
`figurensperre`, Kartenbau), Zuordnung ergänzen, `--schreiben`, Ink-Datei der Gruppe, Tagesabläufe,
dann die Dauertests wie in Welle 1.

## 8. Offene Punkte und Rückfragen

- **Kiki:** Den Namen trägt schon „Kiki Blitz“ (Figur in Akt 2). Der Spaß-Bot behält ihn in der
  App; im Abenteuer könnte er als Kikis kleine Schwester oder Namensvetterin auftreten. Empfehlung:
  Namensvetterin am Jahrmarkt, die sich über den gleichen Namen freut.
- **Verwandtschaften:** WIM Okafor als Nichte von Mrs. Okafor, Okoro als Verwandter von Mr.
  Okoro und Wren Okoro: kleine Hintergrundgeschichten, die die Namensgleichheit erklären.
- **Tageszeiten** stehen in der Zuordnung, aber noch nicht als eigene Plätze im Tagesablauf.
- **Umgesetzt (2.12.2026):** Kiki ist Namensvetterin am Jahrmarkt, WIM Okafor Nichte von Mrs.
  Okafor, Okoro Neffe von Samuel Okoro. Abweichungen vom Plan: Fiona im Café mit Hüten, GM
  Ivanova im Hochhaus der Innenstadt, Opa Walter im Park der Innenstadt, Tante Hilde an der
  Dosenbude, Bodo am Karussell, Ole am Strand von Pinewood.
- **Bildwünsche umgesetzt (3.12.2026, Gemini nur zum Zeichnen, Regel 7a):** (1) Begehbares
  Pfahlhaus `n4PfahlhausVogel` (`spiel/eigene/pfahlhaus_vogelwarte.png`, 64 × 80): grüne Bretter,
  Pappdach mit Vogelhaus, Fernrohr auf dem Deck, rote Tür, Treppe vom Deck auf den Steg. Es ersetzt
  das zweite blaue Pfahlhaus am südlichen Steg (Feld 35,25; weniger Wiederholung). Der Übergang
  `pfahlhausTuer` liegt auf dem Steg am Fuß der Treppe (37,30): Der Held geht hinauf und ist drin
  (das Haus selbst steht über Wasser, Deck und Treppe sind nicht begehbar). Innenraum
  `pelikaninsel.pfahlhaus` (9 × 6, Ofen, Fenster, Seekarte, Bett, Tisch mit Brett, Vogelbücher);
  Herr Vogel steht dort statt auf der Wiese. (2) Waschhalle mit Personaltür: das Tankstellenbild
  `ws01TankstelleWaschanlage` (`tankstelle_waschanlage_tuer.png`) behält Zapfinsel, Dach und Schild
  pixelgleich, nur die Vorderwand der Halle kommt neu (Einfahrt mit Bürsten schmaler, graue Tür mit
  Fenster und Lampe rechts). Übergang `waschhalleTuer` (124,14), Innenraum
  `wegIronwoodSilicon.waschhalle` (10 × 6: Auto vor dem Rolltor, Waschmittelregal, Münzautomat,
  Spind, Tresen mit Kasse). Frau Wagner zieht nach dem Plan in die Waschhalle, aber nur morgens
  (6 bis 13 Uhr, zählt die Münzen); danach steht sie wie bisher an der Kasse im Rasthaus, weil dort
  die Kasse der Tankstelle ist. (3) Plattenregal `sb9Plattenregal` (`plattenregal.png`, sichtbar
  26 × 37 auf 32 × 48, so hoch wie die Bücherregale daneben plus eine Reihe Hüllen) ersetzt im
  Plattenladen die zwei Notenregale an der Nordwand; das Notenregal in der Westecke bleibt.

## 9. Brocken: ein stärkerer Bot je Ort (7.12.2026)

Wunsch des Autors (7.12.2026): Bisher stiegen die Bots von Ort zu Ort an. In jedem Ort soll auch
einer stehen, den man auf dem Niveau des Orts nicht so leicht schlägt: Man verliert, setzt viele
Karten ein oder kommt später wieder. Umsetzung: je Hauptort ein Brocken, etwa 400 bis 800 Elo über
dem Niveau des Orts (Median der übrigen Bots dort), in Maple Falls unter 1000. Gewählt wurden Bots,
die draußen stehen und deren Geschichte reisen kann (Radfahrer, Skaterin, Malerin, Trompeter,
Kletterin, Kanuverleiher, Motorradfahrerin, Kurgast); die eigens gebauten Innenräume bleiben bei
ihren Bots. Frei gewordene Plätze übernimmt ein anderer Brocken (Werkhof Ironwood, Altstadt Silicon
Bay, Kai Port Delacroix). Kennzeichen in der Zuordnung: `brocken: true`.

| Ort            | Bot        | Elo  | Ortsniveau (Median) | vorher                         | Grund im Dialog                                                            |
| -------------- | ---------- | ---- | ------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| Maple Falls    | Luca       | 945  | 350                 | Bahnhofshalle Riverton         | Student, Ferien bei seiner Tante, liest vor dem Diner                      |
| Cedar Creek    | Erika      | 886  | 340                 | Treidelpfad vor der Brücke     | Radtour flussaufwärts, Rast unter der Zeder; Schwester Mara erzählt es     |
| Riverton       | Johanna    | 1190 | 600                 | Werkhof Ironwood               | übers Wochenende aus Ironwood, glatter Platz am Lagerhaus; Jana erzählt es |
| Lockport       | Samira     | 1457 | 710                 | Altstadt Silicon Bay           | malt diese Woche die Schleuse; Bruder David erzählt es                     |
| Ironwood       | Elias      | 1729 | 1150                | Kai Port Delacroix             | Gastspiel bei der Werkskapelle, übt draußen                                |
| Silicon Bay    | Tanaka     | 2155 | 1390                | Felstürme der Hochebene        | Klettern an der Küste, Ruhetag in der Altstadt                             |
| Port Delacroix | Ole        | 2282 | 1560                | Strand Pinewood Camp           | außerhalb der Saison Kanutouren durch die Kanäle                           |
| Desert Springs | Melek      | 2294 | 1730                | Staubstraße                    | große Tour, Rast bis der Motor abgekühlt ist                               |
| Summit City    | Opa Walter | 2496 | 1945                | Park der Innenstadt Capital A. | Luftkur in den Bergen; Ilse hütet das Stadthaus, sie ziehen per Brief      |

**Ghost Town und Crossroads** bekommen keinen Brocken: Ihr Niveau liegt bei 2250 bis 2330, der
stärkste Bot der App bei 2609; mehr als 300 darüber gibt es nicht, und die Capital Arena mit den
stärksten Bots folgt gleich danach. Pinewood Camp und die Hochebene haben ihren Bot abgegeben
(Ole, Tanaka); die Staubstraße und der Treidelpfad vor der Brücke ebenso (Melek, Erika).

**Ambroses Einschätzung** sagt es schon an den Rändern (`sehrSchwer` ab +400, `aussichtslos` ab
+700): Seit dem 7.12.2026 heißt es dort in allen 84 Zeilen „eine Nummer zu groß“, mit dem Rat, die
Karten auszuspielen oder wiederzukommen, wenn {held} gewachsen ist.

**Karten** sind in allen Herausforderungen erlaubt (Abschnitt 2, Partie). Ein Sieg mit Karte bringt
Münzen und Bilanz wie jeder Sieg, die Abenteuerwertung aber hebt nur der Sieg ohne Karte; der Reiz,
den Brocken später noch einmal ohne Karten zu schlagen, bleibt. Revanchen aus der Gegnergalerie
bleiben ohne Karten (regeln/revanche.ts).
