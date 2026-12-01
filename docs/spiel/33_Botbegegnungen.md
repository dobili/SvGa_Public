# 33 Botbegegnungen: die Bots der App als Herausforderer in der Welt

Stand: 1.12.2026. **Erste Welle umgesetzt** (Gruppen 1 bis 3, 24 Bots); die übrigen 60 sind in
Abschnitt 6 zugeordnet und kommen in den Wellen 2 bis 9. Wunsch des Autors (1.12.2026): Jeder Bot
der Schach-App (80 Bots in zehn Gruppen und vier Spaß-Bots, `app/src/engine/gegnerliste*.ts`) ist
irgendwo im Abenteuer anzutreffen, hat etwas zu sagen wie die anderen Figuren und spielt genau so
stark wie in der App, ohne sich an {held} anzupassen. Ambrose schätzt aus dem, was der Bot über
sein Schach erzählt, ab, ob eine Herausforderung gerade eine gute Idee ist.

Grundlagen: `05_Story_Bibel.md` (5.1 bis 5.3), `06_Regelwerk.md` (R2 bis R10 Gegnerstärke, R29
Ambroses Abwesenheit), `32_Wegsperren.md`, `KARTENREGELN.md`, `inhalte/abenteuer/README.md`.

## 0. Umgesetzter Stand (erste Welle)

| Teil           | Wo                                                          | Was                                                                                                                                                                                                                                     |
| -------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zuordnung      | `inhalte/abenteuer/herausforderer.json`                     | alle 84 Bots: Karte, Art (draußen, Innenraum, neuer Innenraum mit Gebäude), Tageszeit, Grund aus der Persönlichkeit (`hinweis`), Alter, Familie; die 24 gesetzten dazu Feld, Platzhalterbild, Temperament                               |
| Werkzeug       | `python -m pipeline.abenteuer.herausforderer [--schreiben]` | schreibt und prüft Gegnerprofil, Begegnung, Figur in `orte.json`, Name in `texte/de.json`, Platz in jeder Szenenfassung, Porträt; meldet fehlenden Ink-Knoten und Tagesablauf. Dauertest `test_abenteuer_herausforderer.py` (0 Befunde) |
| Regeln der App | `app/src/abenteuer/regeln/herausforderer.ts`                | Namen, feste Stärke, Ambroses Einschätzung, Münzen, Liste fürs Tagebuch; Tests in `herausforderer.test.ts`                                                                                                                              |
| Partie         | `oberwelt/auftraege.ts`, `anbindung/partiestart.ts`         | Stärke `{art: "bot"}` im Profil: Die Partie bekommt die Kennung des Bots (`bot: "tom"`) wie in der App                                                                                                                                  |
| Ansprechen     | `oberwelt/useAusloeser.ts`                                  | setzt `einschaetzung` und `einschaetzungGrob` für den Dialog                                                                                                                                                                            |
| Tagebuch       | `oberwelt/Herausforderungen.tsx`                            | Gegnerseite: „Herausforderungen: 7 von 84“, je Bot Gruppe und Bilanz                                                                                                                                                                    |
| Dialoge        | `dialoge/de/herausforderer-1.ink` bis `-3.ink`              | je Bot Vorstellung, Schachgeschichte, Ambroses Einschätzung, Angebot, Rückmeldung nach Sieg, Niederlage, Remis, Abbruch, Wiedersehen                                                                                                    |
| Figurenbild    | `app/skripte/botfiguren.mjs`                                | Paketbau: `figuren/bot-<kennung>.png` aus `spiel/figuren-neu/bot-<kennung>/`, bis dahin aus dem Platzhalter der Zuordnung                                                                                                               |
| Tagesabläufe   | `tagesablaeufe.json` (`botTom` …)                           | Kinder (bis 12) 7 bis 21 Uhr da, nachts zu Hause; alle anderen immer am Platz außer drei Stunden Schlaf                                                                                                                                 |

## 1. Namen: deutsche Bots in Amerika

Die Bots behalten ihre Namen aus der App: Es sind dieselben Gegner, und wer sie in der App kennt,
soll sie wiedererkennen. In Amerika fällt ein deutscher Name kaum auf (Rückmeldung des Autors,
1.12.2026: viele deutsche Namen dort). Darum wird er nicht bei jedem begründet. Nur wenige bekommen
eine kleine Herkunft im Dialog:

- **Oma Erna** hat als junge Frau auf dem Schiff übers Meer Schach gelernt, bei einem Matrosen
  namens Kurt (Wiedersehen: „Er hat nie gegen mich gewonnen.“).
- **Herr Wolff**: Sein Urgroßvater kam vor hundert Jahren aus Deutschland, mit drei Hemden und
  einem Schachbrett im Koffer. Ambrose hört darin sein eigenes Brett, das übers Land wanderte.
- Geplant für spätere Wellen: **WIM Okafor** als Nichte von Mrs. Okafor, **GM Okoro** als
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

**Partie.** Aus der Grundstellung, Farbe zufällig, Bedenkzeit nach Wahl (`zeit: "wahl"`), ohne
Hilfskarten (`kartenErlaubt: false`): Die Herausforderung ist ein ehrlicher Vergleich wie in der
App. Sie zählt wie andere Partien aus der Grundstellung für App und Abenteuerwertung.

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
Derya, Lina, Felix, Fiona, Juna; ab 65 Oma Erna, Opa Heinz, Oma Ilse, Opa Walter, Herr Wolff,
Frau Albrecht, Herr Lorenz, Günter, Herr Vogel, GM Novak, GM Berglund, Onkel Otto, Tante Hilde;
alle anderen erwachsen. In der Zuordnung steht die Gruppe als `familie`.

| Gruppe (`familie`)       | Bots                                                                               | Wo                                   | Wie sie einander erwähnen                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `familieWolff`           | Herr Wolff (Opa), Tom (Enkel)                                                      | Birch Lane, Maple Falls              | Tom: „Mein Opa Wolff hat mir Schach gezeigt“; Wolff: „Mein Enkel Tom stürmt los, ich nicht.“                           |
| `omaErnasEnkel`          | Oma Erna, Luis, Henry (Brüder)                                                     | Park, Maple Falls                    | Erna nennt ihre Enkel; Luis: „Mein Bruder Henry sagt …“; Henry: „Mein Bruder Luis denkt ewig.“                         |
| `familieSchulz`          | Frau Schulz, Marie und Lotte (Töchter), Opa Heinz (ihr Vater, Welle 2 in Lockport) | Cedar Creek                          | Schulz: „Meine Töchter Marie und Lotte spielen auch, nur langsamer.“; Marie: „Mein Opa Heinz sagt …“; Lotte über Marie |
| `schachgruppeCedarCreek` | Moritz, Felix                                                                      | Cedar Creek                          | Schachgruppe der Schule, nennen einander                                                                               |
| `nachbarnKuerbishof`     | Onkel Bernd, Herr Krause                                                           | Kürbishof                            | Nachbarn: der eine tauscht, der andere baut Zäune                                                                      |
| `wgAmMarkt`              | Jakob, Pia, Ella (WG), Frau Albrecht (Ellas Trainerin)                             | Riverton                             | Jakob wohnt mit Pia und Ella am Markt; Pia ärgert sich über Jakobs Tauschen; Ella schreibt alle Partien auf            |
| `geschwisterLockport`    | Philipp, Svenja                                                                    | Lockport                             | „Mein Bruder zählt Münzen, ich zähle Träume.“                                                                          |
| `rolfUndLina`            | Rolf (Vater), Lina (Tochter)                                                       | Zedernwald und Bahndamm              | wandern zusammen: Lina marschiert vorneweg, Rolf träumt hinterher                                                      |
| `cousinsDeryaYusuf`      | Derya, Yusuf                                                                       | Riverton und Kanalweg                | Cousine und Cousin, beide schnelle Taktiker                                                                            |
| `freundinnenLandstrasse` | Clara, Ronja                                                                       | Landstraße und Flussweg              | die eine wandert, die andere wartet                                                                                    |
| `zwillingeHolgerLars`    | Holger, Lars                                                                       | Kanalweg und Steinbruch              | Zwillinge („Holgers Zwilling am Brett“, App-Text)                                                                      |
| `ehepaarIlseWalter`      | Oma Ilse, Opa Walter                                                               | Capital Arena, gemeinsames Stadthaus | Ehepaar: sie sucht den schönen Zug, er zieht schnell                                                                   |
| `jahrmarktfamilie`       | Onkel Otto, Tante Hilde, Kiki, Bodo                                                | Jahrmarkt                            | Schaustellerfamilie: Onkel, Tante, Nichte, Neffe                                                                       |
| `alteRivalen`            | GM Novak, GM Berglund                                                              | Summit City und Bayou                | alte Rivalen aus Turnierzeiten                                                                                         |
| `trainerUndSchuelerin`   | Trainer Maier, Juna                                                                | Hochebene und Desert Springs         | Juna war seine Schülerin                                                                                               |
| `kollegenIronwood`       | Frau Demir, Katrin                                                                 | Ironwood                             | Ingenieurin und Mechanikerin im Werk                                                                                   |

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
Übergang an der Tür (`uebergaenge.py`) und Prüfung durch Kartenbau und Kartenbild. Die erste Welle
bleibt draußen, weil die Bots dort sicher stehen und ihre Plätze geprüft sind; die Innenräume sind
der nächste Schritt (Welle 2: Bauernhaus und Holzfällerhütte in Lockport, Pegelhaus und Laden in
Riverton, Scheune am Kanalweg).

## 6. Zuordnung aller 84 Bots

Zahl: gemessene Stärke der App (Schnellschach). Welle 1 ist gebaut, Welle 2 bis 8 sind die Gruppen
4 bis 10, Welle 9 die Spaß-Bots. Felder nur für gebaute Bots.

| Gruppe | Bot              | Zahl | Welle | Karte                            | Wo genau                                       | Tageszeit  | Grund aus der Persönlichkeit                                                                                                                               |
| ------ | ---------------- | ---- | ----- | -------------------------------- | ---------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | Frau Schulz      | 226  | 1     | `cedarCreek.aussen`              | draußen, Feld 9,14                             | mittag     | Spielt in der Mittagspause und hat es eilig: wartet neben dem Waschsalon auf ihre Wäsche.                                                                  |
| 1      | Luis             | 297  | 1     | `mapleFalls.park`                | draußen, Feld 36,9                             | vormittag  | Vorsichtig und langsam: steht still auf der ruhigen Wiese abseits der Wege und denkt.                                                                      |
| 1      | Marie            | 321  | 1     | `cedarCreek.aussen`              | draußen, Feld 43,5                             | vormittag  | Stellt die Figuren ordentlich auf wie beim Aufräumen: auf der Wiese neben der Bibliothek, dem ordentlichsten Haus der Stadt.                               |
| 1      | Tom              | 332  | 1     | `mapleFalls.aussen`              | draußen, Feld 50,28                            | nachmittag | Hat gerade erst die Züge gelernt und stürmt los: Schulkind auf dem Gehweg vor der Schule, gleich am Anfang der Welt.                                       |
| 1      | Lotte            | 343  | 1     | `cedarCreek.aussen`              | draußen, Feld 46,39                            | nachmittag | Sammelt Figuren wie Muscheln: am Bach, wo man Steine und Muscheln findet.                                                                                  |
| 1      | Oma Erna         | 353  | 1     | `mapleFalls.park`                | draußen, Feld 31,24                            | nachmittag | Freut sich laut über jede Gabel: füttert nachmittags die Enten am Parkteich. Kam als junge Frau übers Meer (Hintergrund im Dialog).                        |
| 1      | Clara            | 363  | 1     | `wegMapleCedar.landstrasse`      | draußen, Feld 68,18                            | tag        | Schickt die Dame auf große Reise: wandert selbst die Landstraße entlang.                                                                                   |
| 1      | Onkel Bernd      | 409  | 1     | `kuerbishof.hof`                 | draußen, Feld 21,23                            | nachmittag | Mag ruhige Endspiele und verschenkt nebenbei Bauern: Nachbar auf dem Kürbishof, wo man auf die Ernte wartet.                                               |
| 2      | Rolf             | 417  | 1     | `wegCedarRiverton.zedernwald`    | draußen, Feld 63,12                            | morgen     | Sucht den spektakulären Zug: ein Träumer zwischen den Zedern, nah am Bach.                                                                                 |
| 2      | Herr Wolff       | 426  | 1     | `mapleFalls.aussen`              | draußen, Feld 38,37                            | tag        | Spielt ohne Vorlieben, einfach drauflos: der Nachbar im Vorgarten der Birch Lane. Urgroßvater kam mit einem Schachbrett im Koffer (Hintergrund im Dialog). |
| 2      | Jakob            | 471  | 1     | `riverton.aussen`                | draußen, Feld 29,29                            | nachmittag | Tauscht ab, bis das Brett leer ist: am Marktplatz, wo abends die Stände leergeräumt werden.                                                                |
| 2      | Henry            | 478  | 1     | `mapleFalls.park`                | draußen, Feld 7,22                             | nachmittag | Will sofort Matt setzen: auf dem Basketballplatz, wo es schnell gehen muss.                                                                                |
| 2      | Felix            | 499  | 1     | `cedarCreek.aussen`              | draußen, Feld 42,9                             | nachmittag | Kennt Eröffnungen auswendig: lernt neben der Bibliothek.                                                                                                   |
| 2      | Ronja            | 523  | 1     | `wegMapleCedar.flussweg`         | draußen, Feld 92,19                            | morgen     | Verteidigt geduldig: angelt am Fluss, wo man warten lernt.                                                                                                 |
| 2      | Moritz           | 550  | 1     | `cedarCreek.aussen`              | draußen, Feld 6,37                             | nachmittag | Bringt die Figuren zur Mitte, weil es im Heft steht: Schulkind in der Wohnstraße.                                                                          |
| 2      | Derya            | 550  | 1     | `riverton.aussen`                | draußen, Feld 50,10                            | morgen     | Sieht Gabeln blitzschnell: wartet am Bahnsteig auf den Zug.                                                                                                |
| 3      | Pia              | 562  | 1     | `riverton.aussen`                | draußen, Feld 55,17                            | nachmittag | Greift mit der Dame an: auf dem Platz vor dem Bahnhof, wo man gesehen wird.                                                                                |
| 3      | Philipp          | 580  | 1     | `lockport.aussen`                | draußen, Feld 37,11                            | tag        | Zählt Bauern wie Geld: an der Schleuse, wo Schleusengeld gezählt wird.                                                                                     |
| 3      | Lina             | 592  | 1     | `wegCedarRiverton.bahndamm`      | draußen, Feld 100,16                           | tag        | Lässt die Bauern marschieren und den König in der Mitte: am Weg unter dem Bahndamm.                                                                        |
| 3      | Frau Albrecht    | 592  | 1     | `riverton.aussen`                | draußen, Feld 47,43                            | abend      | Sucht den eleganten Zug: bewundert abends den Pavillon am Wasser.                                                                                          |
| 3      | Svenja           | 607  | 1     | `lockport.aussen`                | draußen, Feld 22,11                            | abend      | Träumt vom großen Opfer: am Kai gegenüber dem Lastkahn.                                                                                                    |
| 3      | Ella             | 615  | 1     | `riverton.aussen`                | draußen, Feld 20,11                            | tag        | Ein verlässlicher Maßstab: schreibt ihre Partien im Grünen neben dem Bahnhof auf.                                                                          |
| 3      | Herr Krause      | 642  | 1     | `kuerbishof.hof`                 | draußen, Feld 42,27                            | morgen     | Baut einen Zaun aus Bauern und wartet: repariert die Zäune des Kürbishofs.                                                                                 |
| 3      | Yusuf            | 702  | 1     | `wegRivertonIronwood.kanalweg`   | draußen, Feld 16,55                            | abend      | Rechnet kurze Kombinationen: wirft am Kanal Kiesel und will, dass es knallt.                                                                               |
| 4      | Dennis           | 821  | 2     | `lockport.aussen`                | neuer Innenraum in `mf4Bauernhaus`             | tag        | Stratege mit Plan: wohnt im großen Bauernhaus am Nordkai von Lockport.                                                                                     |
| 4      | Mara             | 885  | 2     | `riverton.aussen`                | neuer Innenraum in `rv14Pegelhaus`             | tag        | Sichert erst alles ab: misst im Pegelhaus von Riverton den Wasserstand.                                                                                    |
| 4      | Erik             | 886  | 2     | `wegRivertonIronwood.bruecke`    | draußen                                        | morgen     | Zieht schnell und greift noch schneller an: Radfahrer an der Brücke.                                                                                       |
| 4      | Opa Heinz        | 902  | 2     | `lockport.aussen`                | neuer Innenraum in `cr8Holzfaellerhuette`      | abend      | Kennt im Endspiel jeden Trick: alter Schiffer in der Hütte am Südkai.                                                                                      |
| 4      | Leyla            | 924  | 2     | `riverton.aussen`                | neuer Innenraum in `sa8LadenC`                 | tag        | Sieht Taktik sofort: führt einen kleinen Laden an der Hauptstraße.                                                                                         |
| 4      | Simon            | 941  | 2     | `riverton.pavillon`              | Innenraum (besteht)                            | abend      | Sucht die schöne Kombination: spielt abends im Pavillon.                                                                                                   |
| 4      | Luca             | 945  | 2     | `riverton.bahnhofshalle`         | Innenraum (besteht)                            | morgen     | Hat viele Eröffnungen studiert: liest in der Bahnhofshalle.                                                                                                |
| 4      | Holger           | 994  | 2     | `wegRivertonIronwood.kanalweg`   | neuer Innenraum in `wr5Scheune`                | tag        | Grundsolide: Bauer in der Scheune am Kanalweg, Zwilling von Lars.                                                                                          |
| 5      | Nele             | 1012 | 3     | `ironwood.aussen`                | neuer Innenraum in `iw5Pfoertner`              | nacht      | Steht wie eine Mauer: Nachtpförtnerin am Werkstor von Ironwood.                                                                                            |
| 5      | Lars             | 1018 | 3     | `steinbruch.grube`               | neuer Innenraum in `st5Bude`                   | tag        | Holgers Zwilling, ausgeglichen und geduldig: Vorarbeiter in der Bude des Steinbruchs.                                                                      |
| 5      | Jana             | 1046 | 3     | `ironwood.aussen`                | neuer Innenraum in `iw5StadthausBlau`          | abend      | Träumt von der eleganten Lösung: wohnt im blauen Stadthaus.                                                                                                |
| 5      | Frau Demir       | 1094 | 3     | `ironwood.aussen`                | neuer Innenraum in `iw5StadthausGrau`          | tag        | Steuert mit klarem Plan ins Endspiel: Ingenieurin im grauen Stadthaus.                                                                                     |
| 5      | Johanna          | 1190 | 3     | `ironwood.aussen`                | draußen                                        | nachmittag | Lässt den König in der Mitte und stürmt: Skaterin auf dem Werksgelände.                                                                                    |
| 5      | Marco            | 1207 | 3     | `ironwood.museum`                | Innenraum (besteht)                            | tag        | Kennt die Theorie: Führungen im Museum, alles nach Plan.                                                                                                   |
| 5      | Katrin           | 1251 | 3     | `ironwood.aussen`                | neuer Innenraum in `iw8Werkstatt`              | tag        | Greift mit der Dame vorneweg an: Mechanikerin in der Werkstatt.                                                                                            |
| 5      | Frau Romero      | 1257 | 3     | `ironwood.kantine`               | Innenraum (besteht)                            | mittag     | Nimmt, was auf dem Brett liegt: Köchin in der Kantine.                                                                                                     |
| 6      | Herr Hartmann    | 1361 | 4     | `siliconBay.akademie`            | Innenraum (besteht)                            | tag        | Kennt die Theorie bis weit in die Variante: Dozent an der Akademie.                                                                                        |
| 6      | David            | 1370 | 4     | `siliconBay.altstadt`            | neuer Innenraum in `sa01Vinyl`                 | abend      | Sucht den schönen Zug: Plattenladen in der Altstadt.                                                                                                       |
| 6      | Igor             | 1392 | 4     | `siliconBay.hafen`               | neuer Innenraum in `sb5Hafenmeisterei`         | tag        | Nimmt jeden ungedeckten Bauern: Hafenmeister, der Fracht zählt.                                                                                            |
| 6      | Herr Vogel       | 1403 | 4     | `pelikaninsel.dorf`              | neuer Innenraum in `n4PfahlhausBlau`           | morgen     | Tauscht ab und freut sich aufs Endspiel: Vogelbeobachter im Pfahlhaus.                                                                                     |
| 6      | Miriam           | 1449 | 4     | `siliconBay.altstadt`            | neuer Innenraum in `sa8Angelladen`             | tag        | Verteidigt mit kühlem Kopf: führt den Angelladen.                                                                                                          |
| 6      | Samira           | 1457 | 4     | `siliconBay.altstadt`            | draußen                                        | abend      | Liebt das Opfer, das die Stellung aufreißt: Straßenmalerin in der Altstadt.                                                                                |
| 6      | Frau Wagner      | 1473 | 4     | `wegIronwoodSilicon.raststaette` | neuer Innenraum in `ws01TankstelleWaschanlage` | tag        | Tauscht ab, was ihr nicht passt: Pächterin der Tankstelle.                                                                                                 |
| 6      | Günter           | 1474 | 4     | `siliconBay.aussen`              | draußen                                        | morgen     | Zieht zügig und greift an: Jogger an der Uferpromenade.                                                                                                    |
| 7      | Herr Kühn        | 1474 | 5     | `portDelacroix.aussen`           | neuer Innenraum in `pd7Villa2`                 | tag        | Plant Zug um Zug: Architekt in der Villa.                                                                                                                  |
| 7      | Fiona            | 1649 | 5     | `portDelacroix.aussen`           | neuer Innenraum in `pd01KreolladenMinze`       | abend      | Sucht den eleganten Zug: Hutmacherin im mintgrünen Laden.                                                                                                  |
| 7      | Defne            | 1720 | 5     | `desertSprings.aussen`           | neuer Innenraum in `ds6TankstelleGross`        | nacht      | Rechnet schnell und tief: Nachtschicht an der großen Tankstelle.                                                                                           |
| 7      | Elias            | 1729 | 5     | `portDelacroix.aussen`           | draußen                                        | tag        | Stürmt mit der Dame vorneweg: Trompeter am Hafen.                                                                                                          |
| 7      | Juna             | 1731 | 5     | `desertSprings.antiquariat`      | Innenraum (besteht)                            | tag        | Kennt die Nebenvarianten: jung, liest im Antiquariat alte Schachbücher.                                                                                    |
| 7      | Amaya            | 1749 | 5     | `wegDelacroixDesert.canyonpfad`  | neuer Innenraum in `dd01WuestenbahnhofAdobe`   | tag        | Verteidigt ohne Hast: Bahnhofsvorsteherin am Wüstenbahnhof.                                                                                                |
| 7      | Frau Sommer      | 1791 | 5     | `desertSprings.aussen`           | draußen                                        | morgen     | Spart Zeit und lässt den König in der Mitte: Läuferin am Morgen, bevor es heiß wird.                                                                       |
| 7      | Herr Lorenz      | 1803 | 5     | `wegSiliconDelacroix.deich`      | neuer Innenraum in `by9HuetteKrebs`            | tag        | Jede Figur sicher: Deichwärter in der Hütte.                                                                                                               |
| 8      | GM Novak         | 1850 | 6     | `summitCity.aussen`              | neuer Innenraum in `sc01Stadel`                | tag        | Baut mit großem Plan auf: Großmeister im Ruhestand im Stadel.                                                                                              |
| 8      | Trainer Maier    | 1866 | 6     | `hochebene.schule`               | neuer Innenraum in `hb7TurnhalleBogendach`     | tag        | Rechnet schnell und erklärt gern: Trainer in der Turnhalle.                                                                                                |
| 8      | GM Okoro         | 1888 | 6     | `summitCity.aussen`              | neuer Innenraum in `cr8Holzfaellerhuette`      | abend      | Theorie bis zur zwanzigsten Variante: Gast in der Holzfällerhütte; verwandt mit Mr. Okoro (Hintergrund später).                                            |
| 8      | IM Lindgren      | 1945 | 6     | `summitCity.aussen`              | neuer Innenraum in `sc7Ferienhuette`           | abend      | Gespür für sichere Felder: Urlauberin in der Ferienhütte.                                                                                                  |
| 8      | IM Becker        | 1970 | 6     | `summitCity.aussen`              | neuer Innenraum in `sc7FerienhuetteB`          | nacht      | Ruhe eines Chirurgen: Arzt im Urlaub in der zweiten Ferienhütte.                                                                                           |
| 8      | Frau Prof. Reich | 2106 | 6     | `sternwarte.kuppel`              | Innenraum (besteht)                            | nacht      | Geduld einer Wissenschaftlerin: beobachtet nachts in der Sternwarte.                                                                                       |
| 8      | Doktor Falk      | 2155 | 6     | `summitCity.bergstation`         | Innenraum (besteht)                            | morgen     | Greift an, bevor der König sicher ist: Bergretter an der Bergstation.                                                                                      |
| 8      | WGM Tanaka       | 2155 | 6     | `hochebene.felsentuerme`         | draußen                                        | morgen     | Liebt das Opfer, das aufreißt: Kletterin an den Felstürmen.                                                                                                |
| 9      | Oma Ilse         | 2195 | 7     | `capitalArena.aussen`            | neuer Innenraum in `ca8Stadthaus45`            | abend      | Sucht seit sechzig Jahren den schönen Zug: wohnt mit Opa Walter im Stadthaus am Markt der Hauptstadt.                                                      |
| 9      | Tarik            | 2248 | 7     | `ghostTown.aussen`               | neuer Innenraum in `gt8Barbier`                | tag        | Beherrscht das Endspiel wie ein alter Hase: Barbier in Ghost Town.                                                                                         |
| 9      | Ole              | 2282 | 7     | `pinewoodCamp.aussen`            | neuer Innenraum in `gcFaehrhausHolz`           | tag        | Greift genau an: Kanuverleiher im Camp.                                                                                                                    |
| 9      | Melek            | 2294 | 7     | `wegPinewoodGhost.staubstrasse`  | draußen                                        | tag        | Greift an, sobald eine Linie offen ist: Motorradfahrerin auf der Staubstraße.                                                                              |
| 9      | Herr Yılmaz      | 2294 | 7     | `crossroads.aussen`              | neuer Innenraum in `cr01MotelLodge`            | nacht      | Sucht den schönen Zug: Nachtportier im Motel.                                                                                                              |
| 9      | Arjun            | 2317 | 7     | `ghostTown.aussen`               | neuer Innenraum in `gt8Post`                   | tag        | Rechnet wie eine Maschine: Telegrafist in der alten Post.                                                                                                  |
| 9      | Nora             | 2317 | 7     | `ghostTown.aussen`               | neuer Innenraum in `gt8Hotel`                  | abend      | Greift erst an, wenn nichts schiefgehen kann: Wirtin im Hotel.                                                                                             |
| 9      | Bastian          | 2329 | 7     | `crossroads.aussen`              | neuer Innenraum in `iw5Eisenwaren`             | tag        | Theorie bis in die Nebenvarianten: Eisenwarenhändler.                                                                                                      |
| 10     | Mats             | 2354 | 8     | `wegGhostCapital.leuchtturm`     | neuer Innenraum in `gc7Waerterhaus2`           | nacht      | Jede Figur sicher: Leuchtturmwärter.                                                                                                                       |
| 10     | Opa Walter       | 2496 | 8     | `capitalArena.aussen`            | draußen                                        | morgen     | Schnell und fast fehlerfrei: Frühaufsteher im Park der Hauptstadt, Ehemann von Oma Ilse.                                                                   |
| 10     | FM Duarte        | 2509 | 8     | `capitalArena.aussen`            | neuer Innenraum in `ca10Feuerwache`            | tag        | Greift an, wo immer: Feuerwehrmann in der Wache.                                                                                                           |
| 10     | GM Ivanova       | 2522 | 8     | `capitalArena.aussen`            | neuer Innenraum in `ca8Hochhaus`               | abend      | Vereinfacht ohne Fehler: wohnt oben im Hochhaus.                                                                                                           |
| 10     | IM Kraft         | 2535 | 8     | `capitalArena.aussen`            | neuer Innenraum in `ca10Post`                  | tag        | Genau wie eine Rechenmaschine: Postbeamter.                                                                                                                |
| 10     | Frau Hoffmann    | 2535 | 8     | `capitalArena.aussen`            | neuer Innenraum in `ca10Cafe`                  | tag        | Greift mit allem an: Wirtin des Cafés.                                                                                                                     |
| 10     | GM Berglund      | 2560 | 8     | `bayou.steg`                     | neuer Innenraum in `by9HuetteKrebs`            | nacht      | Spielt alles fast perfekt: Einsiedler in der Krebshütte im Bayou, der letzte und stärkste Bot.                                                             |
| 10     | WIM Okafor       | 2609 | 8     | `capitalArena.aussen`            | neuer Innenraum in `ca10Polizei`               | tag        | Die stärkste Mauer: Polizistin; Nichte von Mrs. Okafor (Hintergrund später).                                                                               |
| Spaß   | Kiki             | 409  | 9     | `jahrmarkt.festplatz`            | draußen                                        | abend      | Zieht irgendeinen Zug: am Losstand des Jahrmarkts.                                                                                                         |
| Spaß   | Onkel Otto       | 693  | 9     | `jahrmarkt.festplatz`            | draußen                                        | abend      | Zieht oft irgendeinen Zug: am Zuckerwattestand.                                                                                                            |
| Spaß   | Tante Hilde      | 740  | 9     | `jahrmarkt.festplatz`            | draußen                                        | abend      | Vorsichtig und doch zufällig: an der Schießbude.                                                                                                           |
| Spaß   | Bodo             | 1086 | 9     | `jahrmarkt.festplatz`            | draußen                                        | abend      | Greift an, zufällig: am Autoscooter.                                                                                                                       |

## 7. Nächste Wellen

| Welle | Gruppe | Bots                                                                                                 | Orte                                                                                        | Neue Innenräume                                                                                                             |
| ----- | ------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 2     | 4      | Dennis, Mara, Erik, Opa Heinz, Leyla, Simon, Luca, Holger                                            | Lockport, Riverton, Weg Riverton–Ironwood                                                   | 5 (`mf4Bauernhaus`, `cr8Holzfaellerhuette` in Lockport; `rv14Pegelhaus`, `sa8LadenC` in Riverton; `wr5Scheune` am Kanalweg) |
| 3     | 5      | Nele, Lars, Jana, Frau Demir, Johanna, Marco, Katrin, Frau Romero                                    | Ironwood, Steinbruch                                                                        | 5 (Pförtnerhaus, zwei Stadthäuser, Werkstatt, Bude im Steinbruch)                                                           |
| 4     | 6      | Herr Hartmann, David, Igor, Herr Vogel, Miriam, Samira, Frau Wagner, Günter                          | Silicon Bay, Pelikaninsel, Raststätte                                                       | 5                                                                                                                           |
| 5     | 7      | Herr Kühn, Fiona, Defne, Elias, Juna, Amaya, Frau Sommer, Herr Lorenz                                | Port Delacroix, Desert Springs, Canyonpfad, Deich                                           | 5                                                                                                                           |
| 6     | 8      | GM Novak, Trainer Maier, GM Okoro, IM Lindgren, IM Becker, Frau Prof. Reich, Doktor Falk, WGM Tanaka | Summit City, Hochebene, Sternwarte                                                          | 5                                                                                                                           |
| 7     | 9      | Oma Ilse, Tarik, Ole, Herr Yılmaz, Melek, Arjun, Nora, Bastian                                       | Crossroads, Pinewood, Ghost Town, Staubstraße; Oma Ilse in der Capital Arena bei Opa Walter | 5                                                                                                                           |
| 8     | 10     | Mats, Opa Walter, FM Duarte, GM Ivanova, Frau Hoffmann, IM Kraft, GM Berglund, WIM Okafor            | Capital Arena, Leuchtturm, Bayou                                                            | 7                                                                                                                           |
| 9     | Spaß   | Kiki, Onkel Otto, Tante Hilde, Bodo                                                                  | Jahrmarkt                                                                                   | 0                                                                                                                           |

Je Welle: Felder wählen (frei, erreichbar, nicht im Weg, nicht unter Bildern; Prüfung
`figurensperre`, Kartenbau), Zuordnung ergänzen, `--schreiben`, Ink-Datei der Gruppe, Tagesabläufe,
dann die Dauertests wie in Welle 1.

## 8. Offene Punkte und Rückfragen

- **Kiki:** Den Namen trägt schon „Kiki Blitz“ (Figur in Akt 2). Der Spaß-Bot behält ihn in der
  App; im Abenteuer könnte er als Kikis kleine Schwester oder Namensvetterin auftreten. Empfehlung:
  Namensvetterin am Jahrmarkt, die sich über den gleichen Namen freut.
- **Verwandtschaften:** WIM Okafor als Nichte von Mrs. Okafor, GM Okoro als Verwandter von Mr.
  Okoro und Wren Okoro: kleine Hintergrundgeschichten, die die Namensgleichheit erklären.
- **Tageszeiten** stehen in der Zuordnung, aber noch nicht als eigene Plätze im Tagesablauf.
- **Innenräume** kommen ab Welle 2; die erste Welle steht draußen.
