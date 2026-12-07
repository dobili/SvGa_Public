# Verbesserungen für später

Was bei den Durchsichten des Codes (26.10.2026, 1.11.2026 und 7.12.2026) aufgefallen ist (Wunsch
des Autors: als To-do für später notieren). Nichts davon ist ein Fehler, den Leser bemerken; es geht um Ordnung, Lesbarkeit
und Wartung. Erledigtes wird hier gestrichen und in `docs/ENTSCHEIDUNGEN.md` festgehalten.

Aufwand: **klein** (unter einer Stunde), **mittel** (ein Arbeitspaket), **groß** (mehrere Sitzungen).

## Erledigt am 26.10.2026

Alle Punkte der ersten Durchsicht: zwei Dateien über 400 Zeilen geteilt, README-Regel zur Hülle
genauer gefasst, Köpfe der erzeugten Dateien, `ui/komponenten/` in 19 Themenordner, Messcode nach
`engine/messung/` und `spiel/messung/`, alle 18 gegenseitigen Importe aufgelöst, doppelter
Wahlkontext, 65 ungenutzte Texte gelöscht und ein Test dagegen, rund 400 Dateiköpfe ohne
Versionsgeschichte, alle exportierten Werte kommentiert, Zeitgrenze für den Browser-Schritt der
CI, zwei Prüfmessungen. Einzelheiten in `docs/ENTSCHEIDUNGEN.md`.

## Noch offen

- [ ] **Kommentare in erzeugten Tabellen:** Einige erzeugte Dateien (etwa
      `spiel/elomodell-daten.ts`, `spiel/zugklassenvergleich-daten.ts`, `engine/botstaerke-daten.ts`)
      haben am 26.10.2026 Kommentare von Hand bekommen. Beim nächsten Neuerzeugen fallen sie weg;
      die Erzeuger (Messläufe) sollen sie selbst schreiben. Aufwand: klein je Erzeuger.
- [ ] **Versionsangaben innerhalb von Funktionen:** Die Dateiköpfe sind auf dem heutigen Stand,
      in den Funktionen stehen noch Hinweise wie „(seit 0.2.88)“, am 7.12.2026 noch 35 Stellen
      außerhalb des Spiels. Bei Gelegenheit mitkürzen. Aufwand: klein, schrittweise.
- [ ] **Veraltete Dateinamen in Kommentaren** (Durchsicht 1.11.2026, am 7.12.2026 nachgeprüft):
      Einige Kommentare nennen noch Dateien, die beim Umbau der Startseiten und des Profils am
      31.10.2026 umbenannt oder ersetzt wurden: `GegnerWahl.tsx` (heute `Gegnerstufen.tsx` und
      die Unterseite „Gegner aussuchen“), `NaechsterSchritt.tsx` und `Wochenkarte.tsx` (heute
      `Heutekarte.tsx`), `Wertungskurve.tsx` (heute `Wertungskurvenbild.tsx` und
      `ui/komponenten/wertung/`), `Partieende.tsx`, `Auswahlliste.tsx`, `ZusatzWahl.tsx`,
      `Wiederholungsknopf.tsx`, `Falschzug.tsx`, `koenigUndAktivitaet.ts`, `useSprache.ts`. Die
      Konzeptkarte zeigt diese Sätze unverändert. Aufwand: klein.
- [ ] **Zwei Erklärsymbole und zwei Blätter:** `InfoKnopf`/`MitInfo` und `Infoblase`/`MitInfoblase`
      tun fast dasselbe (seit 0.3.42 beide mit ⓘ); ebenso gibt es `Blatt.tsx` zweimal
      (`ui/komponenten/auswertung/` und `ui/komponenten/spielstart/`; das Blatt im Bot-Album nimmt
      das der Auswertung). Zusammenlegen spart Code und macht das Verhalten überall gleich.
      Aufwand: mittel (viele Fundstellen, Oberflächentests).
- [ ] **Exportierte Werte ohne Kommentar:** `node skripte/konzeptkarte.mjs` meldet am 7.12.2026
      107, davon 42 in der App (am 1.11.2026 waren es 19), meist Listen und Grenzwerte, etwa
      `TRAINERSTUFEN`, `ZUSATZTHEMENLISTE`, `GRUNDSTELLUNG`, die Grenzen der Abweichung in
      `spiel/boteroeffnung.ts` und `ANFANG` in `ui/komponenten/auswertung/nochmal.ts`; die übrigen 65
      liegen im Schach-Abenteuer. Aufwand: klein.
- [ ] **Testdaten in der Konzeptkarte:** Das Skript lässt Dateien mit „testdaten“ im Namen weg,
      nicht aber Dateien im Ordner `speicher/testdaten/`; sie erscheinen als Modul. Aufwand: klein.
- [ ] **Zeittests unter Last:** Die Prüfungen „unter 50 ms“ (`analyse/alleAbbildungen.test.ts`) und
      einige 5-Sekunden-Grenzen scheitern, wenn mehrere Prüfläufe gleichzeitig laufen. In der CI
      laufen sie zuverlässig; lokal hilft ein einzelner Wiederholungslauf. Aufwand: klein.
- [ ] **Drei Dateien knapp über 400 Zeilen** (Regel 4, Stand 7.12.2026): `tour/touren.ts` (410),
      `ui/komponenten/partie/botzug.ts` (412) und `schach/taktikmotive.ts` (416). Teilen, wenn sie
      das nächste Mal wachsen. Aufwand: klein.

## Aus den Entscheidungen seit November

Grenzen, die beim Bauen bewusst offen blieben (Begründung jeweils in `docs/ENTSCHEIDUNGEN.md`):

- [ ] **Abweichung der Gegner im Schach-Abenteuer:** Eigene Bots verlassen ihre Eröffnung seit
      6.12.2026 einmal je Partie (`spiel/boteroeffnung.ts`). Das Feld `eroeffnung.abweichung` der
      Gegner des Spiels wendet die App noch nicht an, und seine Beschreibung im Schema sagt noch
      „je Buchzug“. Aufwand: klein, mit dem Spiel abstimmen.
- [ ] **Alte Porträtbilder der Bots:** Die gezeichneten Bilder von früher
      (`app/public/gegner/<bild>.svg`, Feld `portraet` im Gegner) zeigt die App nicht mehr. Sie
      bleiben, weil `pipeline/abenteuer/herausforderer.py` sie als Vorlage prüft. Wenn diese
      Prüfung sie nicht mehr braucht, können sie weg. Aufwand: klein.
- [ ] **Bilanz im Bot-Album:** Sie zählt nur die gespeicherten Partien (die letzten 50); ältere
      Siege stehen mit Datum, tragen aber nichts mehr bei. Eine dauerhafte Zählung je Bot wie
      `spiel.ersterSieg` würde das lösen. Aufwand: mittel (Speicher, Umwandlung).
- [ ] **Monatsturnier:** Die Partien zwischen den Bots sind ausgerechnet, nicht gespielt; eine
      Partie gegen einen Turnierbot, die nicht über das Turnier begann, zählt nicht. Beides ist so
      gewollt, könnte Leser aber überraschen. Aufwand: klein (Hinweistext).
- [ ] **Mehr Praxisfallen:** Der Baum des Praxisbuchs gibt nur 4 her. Mehr bräuchten tiefere
      Zählungen oder einen Trainer, der auch „Spielen?“ statt nur „Nehmen?“ fragt
      (`python -m pipeline.trainer.falle_praxis`). Aufwand: mittel.
- [ ] **Belohnungen für Kapiteltests:** Ein Rahmen nach allen Tests und Anstecker je Buchteil sind
      vorgeschlagen, brauchen aber neue Bilder. Aufwand: klein bis mittel.

---

Zurück zur [Übersicht](README.md) · Diese Seite bearbeiten: auf GitHub oben rechts das Stift-Symbol.
