# Bullies: Aufträge an S1, S2, S3 (10.12.2026)

Entscheidung des Autors (10.12.2026): Bullies im Vollausbau mit Premoves, vorerst nur im
Schach-Abenteuer. Grundlage: Machbarkeitsstudie `bullies_10-12.md`. S4 baut die App-Seite
(Premoves, Bully-Modus des Bots, Fallenbuch, Temperament „grossspurig“, Fairness, Belohnung) und
legt die Daten der Gegner und Begegnungen an. Dieses Blatt sagt, was die anderen liefern und in
welcher Form. Fragen an S4 (session_01GgYQ8VRgbCb8GN8HAGv7rk).

## Entscheidungen (Regel 9, „Schon umgesetzt, Widerspruch genügt“, Testpunkt N3435)

1. **Spott nach einer Niederlage des Helden:** Ja, nur bei den Bullies (Ausnahme von Leitsatz 5).
   Sie prahlen über das Spiel und über „nettes, langweiliges“ Schach, nie über Person, Familie oder
   Aussehen. Direkt danach kommt immer eine Gegenstimme (Juno, Ambrose oder ein Gedanke des Helden),
   damit Einsteiger nicht entmutigt gehen.
2. **Orte:** drei Bullies, je einer pro Akt ab Akt 2.
   - **Dex**, Fallenspieler: Riverton, Bahnhofshalle (Akt 2). Blitz 3+0.
   - **Rae**, Bauernstürmerin: Silicon Bay, Hafen vor der Akademie (Akt 3). Blitz 3+0.
   - **Kip**, Flagger und Wortführer: Capital Arena, Vorplatz (Akt 4, vor dem Finale). Bullet 1+0.
3. **Alter:** Jugendliche, 16 bis 19 (Gegenstück zu Juno); Kip als Ältester etwa 19.
4. **Belohnung:** je Sieg 40 Münzen und ein Eintrag im Tagebuch („Dex hat zum ersten Mal nichts
   gesagt“). Wer alle drei besiegt, bekommt die Spruchkarte „Kühler Kopf“ (`kuehlerKopf`, gibt es
   schon), falls noch nicht im Besitz, sonst 100 Münzen, und Juno sagt etwas dazu.
5. **Fairness:** Vor der Partie bietet der Held „Gib mir Zeit vor“ an: Der Bully nimmt an
   („Brauch ich eh nicht“), der Held bekommt doppelte Grundzeit. Nach zwei Niederlagen gegen
   denselben Bully schlägt Ambrose 3+2 statt Bullet vor, der Bully spottet, nimmt aber an.
   Die Stärke folgt der Wertung des Lesers wie bei Straßengegnern (versatz −50). Premoves gibt
   es in jeder Partie mit Uhr unter 5 Minuten.
6. **Freiwillig:** Kein Bully ist Teil der Hauptquest; der Hauptpfeil zeigt nie auf sie. Eine
   Nebenquest „Die Blitz-Clique“ im Tagebuch beginnt, sobald einer den Helden angesprochen hat.

## Datenvertrag (legt S4 an, die anderen nutzen ihn)

- Gegner in `inhalte/abenteuer/gegner.json`: `riverton.bullyDex`, `siliconBay.bullyRae`,
  `capitalArena.bullyKip`, Rolle `strasse`, Temperament `grossspurig`, Eröffnungen fest (Fallen
  oder Bauernsturm), Bully-Modus an.
- Begegnungen in `inhalte/abenteuer/begegnungen.json`: `bully.dex`, `bully.rae`, `bully.kip`
  (Zeit 180+0, 180+0, 60+0; Farbe zufällig; Karten erlaubt).
- Dialogvariablen (setzt Ink): `bullyDexGetroffen`, `bullyDexBesiegt`, `bullyDexNiederlagen`
  (Zahl), entsprechend Rae und Kip; `bullyCliqueBesiegt` setzt S4 aus den dreien.
- Partie starten aus Ink wie üblich: `~ beginnePartie("bully.dex")`.
- Ergebnis nach der Partie: wie bei anderen Begegnungen (Rückmeldung nach dem Ergebnis,
  `rueckmeldung.cjs` prüft, dass es eine gibt).

## Auftrag S1: Ink und Sprüche (alle drei Bullies; mit S2 abstimmen, weil Akt 3 und 4 sonst bei S2 liegen)

1. Je Bully eine Ink-Datei oder ein Abschnitt in der Datei des Orts:
   - `ansprechen`: Der Bully spricht den Helden an (läuft über den Auftritt, S2), stellt sich vor,
     macht den Club und Juno klein („Ihr spielt noch mit Bedenkzeit wie Opa?“), fordert heraus.
     Wahlen: annehmen, mit Zeitvorgabe annehmen, ablehnen (kommt wieder, wenn man vorbeigeht).
   - `vor_partie`: Ansage mit Masche (Dex: „Pass auf deinen f-Bauern auf.“; Rae: „Ich renn dir die
     Bauern ins Gesicht.“; Kip: „Eine Minute. Du brauchst länger zum Nachdenken.“). Bitte in
     `inhalte/abenteuer/ansagen.json` mit Merkmal eintragen (Messlauf Ansagen).
   - `nach_sieg_bully`: arrogant, kurz, mit Gegenstimme danach (Juno oder Ambrose geflüstert).
   - `nach_sieg_held`: Der Bully redet sich heraus („Lag nur am Handy“), beim dritten Bully mit
     `bullyCliqueBesiegt` ein letzter, kleinlauter Satz.
   - `wieder`: wenn man ihn später anspricht (Revanche).
2. Tischsprüche (Datei `inhalte/abenteuer/texte/de.json`, englisch in `en.json`):
   - `tisch.grossspurig.<ereignis>.<n>` für die vorhandenen Ereignisse (beginn, schach, gibtSchach,
     schlaegtFigur, verliertFigur, vorne, hinten, zeitnot, sieg, niederlage, remis, letzte) je 4 bis 5;
   - neu je 4 bis 5: `falle` (der Held ist in eine Eröffnungsfalle getappt), `flaggt` (der Bully
     steht schlechter und spielt auf Zeit), `zeitsieg` (gewonnen auf Zeit), `premove` (der Held
     spielt einen Premove: „Premoves? Süß.“);
   - eigene Zeilen je Figur erlaubt: `tisch.figur.bullyDex.<ereignis>.<n>`.
     Ton: großspurig, Internet-Jargon in Maßen, nie beleidigend (siehe Entscheidung 1).
3. Tagebuch: Nebenquest „Die Blitz-Clique“ mit drei Schritten (quests.json; S4 kann die Datei
   anlegen, wenn S1 es lieber so hat).

## Auftrag S2: Szenen, Platz und Weg der Bullies

1. Je Bully ein Platz auf seiner Karte, an dem man vorbeikommt, ohne dass er den Hauptweg sperrt:
   - Riverton Bahnhofshalle: an einer Bank oder am Automaten, mit Blick auf den Gang.
   - Silicon Bay Hafen: an der Kaimauer auf dem Weg zur Akademie.
   - Capital Arena Vorplatz: am Rand des Platzes vor der Halle.
2. Auftritt: Sie sprechen den Helden selbst an (regeln/ansprechen.ts): Bitte als Hauptfigur
   anlegen, die den Helden in ihrem Kegel anspricht, solange `bully<Name>Getroffen` nicht gesetzt
   ist. Danach stehen sie nur da (Tagesablauf: tags am Platz, abends weg).
3. Bedingung der Figur: ab dem Akt des Orts, nicht in Zwischensequenzen; Kip nicht nach dem
   Finale.
4. Prüfungen wie üblich (figurenort, sichtbarkeit, feldbelegung, ansprechziel).

## Auftrag S3: Figuren (PixelLab-Wünsche an den Hauptchat für die Mappe)

Drei Figuren, Jugendliche, mit den Zuständen Stehen, Gehen, Sitzen (Bank) und Porträtblatt:

- **Dex** (17, m): Kapuzenpulli schwarz mit Neonstreifen, Basecap rückwärts, Kopfhörer um den Hals,
  hält ein Handy. Porträt: schief grinsend, „gelangweilt“, „triumphierend“, „genervt“.
- **Rae** (16, w): Bomberjacke olivgrün, Haare zum hohen Zopf, Turnschuhe auffällig, Kaugummiblase
  im Porträt „frech“. Porträt: „frech“, „triumphierend“, „überrascht“, „beleidigt“.
- **Kip** (19, m): Trainingsjacke weiß-rot, Sonnenbrille in die Stirn geschoben, Goldkettchen,
  Energy-Drink-Dose. Porträt: „überheblich“, „triumphierend“, „gönnerhaft“, „sprachlos“.
  Bitte die Wünsche als PixelLab-Aufträge formulieren und an den Hauptchat geben.

## Was S4 baut (zur Abstimmung)

- Premoves am Brett (Partien mit Uhr unter 5 Minuten), mit Tests und Browserprobe.
- Bully-Modus des Bots: sofort ziehen, sichere statt bester Züge, Spite-Schachs, Weglaufen,
  Mauern, Pattsuche, wenn er mehr Zeit hat, aber deutlich schlechter steht; Schwellen per Messlauf.
- Fallenbuch (Stafford, Englund, Wayward Queen, Fishing Pole, Halloween, Légal) mit Fortsetzungen,
  mit Stockfish geprüft; Bauernsturm über den Stil.
- Temperament „grossspurig“ mit neuen Ereignissen (falle, flaggt, zeitsieg, premove).
- Zeitvorgabe, Wechsel auf 3+2 nach zwei Niederlagen, Belohnungen.
- Gegner und Begegnungen in den Daten.
