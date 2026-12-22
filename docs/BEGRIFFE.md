# Begriffe im Code und im Buch

Fachbegriffe heißen im Code wie im Buch, auf Deutsch und ohne Umlaute (Konzept Abschnitt 3 und 12).
Begriffe der Bibliotheken (chessops, React) bleiben englisch.

| Im Code                                                                                   | Im Buch                                                                     | Wo                                                |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------- |
| `Abbildung`                                                                               | Abbildung, „Abb. 1.26“                                                      | `schemas/abbildung.schema.json`, `daten/`         |
| `Stellung`                                                                                | Stellung (FEN)                                                              | `schach/stellung.ts`                              |
| `FIGURENWERT`                                                                             | Faustwerte der Figuren (Kapitel 1, Tabelle)                                 | `schach/stellung.ts`                              |
| `angreifer`                                                                               | Angreifer und Verteidiger                                                   | `schach/angreifer.ts`                             |
| `hinter` (Batterie)                                                                       | Batterie, „die Dame über den Bauern hinweg“                                 | `schach/angreifer.ts`                             |
| `abtausch`, `bilanz`, `schlagfolge`                                                       | Abtausch, „schlage zuerst mit der billigsten Figur“                         | `schach/abtausch.ts`                              |
| `Werkzeug`, `Werkzeugergebnis`, `Befund`                                                  | Werkzeuge der Kapitel, Hinweisstufen                                        | `analyse/werkzeug.ts`                             |
| `k1-zaehlen`                                                                              | Zählen von Angreifern und Verteidigern (Kapitel 1)                          | `analyse/k1-zaehlen.ts`                           |
| `Markierung` (Pfeil, Feld) in `gold`, `rot`, `grau` (dazu `gruen`, `blau` nur in der App) | Farbcode der Diagramme                                                      | `analyse/werkzeug.ts`, `ui/brett/`                |
| `zugfolgeAlsText`                                                                         | Notation (Kapitel 0)                                                        | `schach/notation.ts`                              |
| `Wert`, `wertInWorten`                                                                    | Bewertung („leicht besser“)                                                 | `engine/`                                         |
| `Uebung` (`nummer`, `aufgabe`, `loesung`)                                                 | „Übung 4“ im Kasten „Übungen zu diesem Kapitel“                             | `schemas/uebung.schema.json`                      |
| `Steckbrief`                                                                              | Eröffnungssteckbrief                                                        | `schemas/bilanz.schema.json`                      |
| `Bilanz` (`art` ziel/faktor, `wertung`)                                                   | Zielbilanz (✓ ◐ ✗), Faktorenbilanz (Waage)                                  | `schemas/bilanz.schema.json`                      |
| `Glossar`, `stellen`, `verweise`                                                          | Glossar, Seitenverweis, Pfeil →                                             | `schemas/glossar.schema.json`                     |
| `Zugfolge`, `Zug` (`san`, `zeichen`)                                                      | Zugfolge im Text, Zugzeichen (!, ?, ??)                                     | `lesen/zugfolgen.py`                              |
| `Beispiel`, `Knoten`, `Abzweigung`                                                        | Beispiel des Buches, Hauptvariante und Abzweigungen (Konzept 4.2)           | `zugfolgen/baum.py`                               |
| `Anschluss`, `Spitze`, `Nebenlinie`                                                       | – (wo eine Zugfolge im Text weitergeht)                                     | `zugfolgen/nachspielen.py`                        |
| `Befund`, `Schwere`                                                                       | Meldung an den Autor im Bericht                                             | `pipeline/befunde.py`                             |
| `Stapel`, `Ansicht`                                                                       | – (Navigation der App)                                                      | `app/stapel.ts`                                   |
| `Zusatzansicht`                                                                           | – (Bildschirm, über eine Liste eingehängt)                                  | `app/zusatzansichten.ts`                          |
| `Zugklasse`, `Zugzeichen`                                                                 | Zugzeichen (!, ?, ??), dazu „bester Zug“, „Theoriezug“                      | `spiel/auswertung.ts`                             |
| `Moment`                                                                                  | – (wichtige Stelle der Partie in der Zeitleiste der Auswertung)             | `ui/komponenten/auswertung/momente.ts`            |
| `Zugklasse` „buch“ (Theoriezug)                                                           | Theoriezug: Zug der bekannten Eröffnungstheorie (früher „Buchzug“)          | `schach/theorie.ts`, `spiel/auswertung.ts`        |
| Praxisfalle (`praxisherkunft`)                                                            | Falle aus echten Lichess-Partien für „Falle oder Köder“ (Kapitel 4, Fallen) | `schemas/trainer-falle.schema.json`               |
| `Abbildungsziel`, `Spielauftrag`                                                          | „Gewinne“, „Halte Remis“, „Setze matt in N“ an einer Abbildung              | `daten/trainerdaten.ts`, `training/zielpartie.ts` |
| Variantenbot                                                                              | – (Gegner in Schachvarianten wie Drei-Schach, über Fairy-Stockfish)         | `ui/komponenten/partie/variantenbotzug.ts`        |
| `Gegner`, `Stufe`, `Gruppe`                                                               | – (Bots, zehn Spielstufen, Gruppenmodus)                                    | `engine/gegnerbau.ts`, `engine/stufen.ts`         |

## Begriffe der Belohnungen (Gamifizierung)

Diese Begriffe gibt es nur in der App, nicht im Buch. Die Stufen der Erfahrung tragen aber Begriffe
des Buches in der Reihenfolge, in der das Buch sie lehrt.

| Im Code                                  | In der App                                                                             | Wo                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `Erfahrungsgrundlage`, `Erfahrungsstufe` | Erfahrungspunkte (EP) und zehn Stufen von „Erster Zug“ bis „Meisterplan“               | `ui/komponenten/fortschritt/erfahrung.ts`               |
| Ring, Orden                              | Ein voller Ring des Fortschritts wird zum Orden                                        | `ui/komponenten/fortschritt/ringrechnung.ts`            |
| `Abzeichenangabe`                        | Abzeichen für besondere Leistungen                                                     | `ui/komponenten/fortschritt/abzeichen.ts`               |
| `Station`, `Etappe`                      | Lernpfad: ein Kapitel ist eine Station, ein Teil des Buches eine Etappe mit Landschaft | `ui/komponenten/lernpfad/lernpfad.ts`                   |
| Nebenaufgabe, Kapitelaufgabe             | Was man zu einem Kapitel noch tun kann                                                 | `ui/komponenten/lernpfad/nebenaufgaben.ts`              |
| Tagesprotokoll (`Tageszaehler`)          | – (je Tag, was der Leser getan hat)                                                    | `speicher/aktivitaet.ts`                                |
| `Themenstand`, `Medaillenstufe`          | Meisterschaft je Thema: Bronze, Silber, Gold                                           | `training/meisterschaft.ts`                             |
| `Wochenstand`, `Wochenauftrag`           | Wochenziel (Lerntage) und drei Aufträge je Woche                                       | `training/wochenziel.ts`, `training/wochenauftraege.ts` |
| `Uebungsplan`                            | „Wann übst du?“ mit Kalendererinnerung                                                 | `training/uebungsplan.ts`                               |
| `Ziel`, `Zielstand`                      | Eigene Ziele zum Anheften                                                              | `training/ziele.ts`                                     |
| `Duell`, Rivale                          | Bilanz gegen einen Bot, der Rivale                                                     | `training/duelle.ts`, `training/rivalen.ts`             |
| `Rekord`                                 | Rekordtafel                                                                            | `training/rekorde.ts`                                   |
| Extra                                    | Freischaltbare Brettfarbe, Figuren, Rahmen, Konfetti, Titel                            | `training/extras.ts`                                    |
| Fundstück                                | Seltene Karte mit Schachgeschichte am Ende einer Runde                                 | `training/fundstuecke.ts`                               |
| Monatsrückblick                          | „Dein Oktober“                                                                         | `training/rueckblick.ts`                                |
| `Startkarte`, `Profilkarte`              | Karten oben im Buch („Heute“) und im Profil                                            | `ui/komponenten/start/`, `ui/komponenten/profilkarten/` |
| `Profilseite`                            | Unterseite des Profils: Wertung, Erfolge, Rekorde, Weg, Aussehen, Partien              | `ui/komponenten/profilseiten/`                          |
| `Taktikwertung`                          | Eigene Zahl aus dem Taktiktrainer, zählt jede Aufgabe einmal                           | `training/taktikwertung.ts`                             |
| `Vorschlag`                              | „Schnell eine Partie“: ein passender Bot                                               | `ui/komponenten/spielstart/vorschlag.ts`                |
| Herausforderung                          | Geteilter Link auf eine Aufgabe                                                        | `ui/komponenten/teilen/`                                |

## Begriffe der neueren Teile (Stand 7.12.2026)

Seit November 2026 dazugekommen. Wie bei den Belohnungen gibt es die meisten nur in der App.

| Im Code                                             | In der App                                                                                         | Wo                                                          |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Kapiteltest (`Testaufgabe`, `Testart`)              | Prüfung am Ende eines Kapitels: bis zu 10 Aufgaben (Übung, Taktik, Warum-Frage), bestanden ab 80 % | `training/kapiteltest.ts`, `training/kapiteltestgrenzen.ts` |
| `Kapiteltestergebnis`                               | Bestes Ergebnis, erstes Bestehen, Zahl der Versuche (`fortschritt.kapiteltests`)                   | `speicher/kapiteltests.ts`                                  |
| Monatsturnier (`Monatsturnier`, `Turnierstand`)     | Rundenturnier je Kalendermonat: der Leser und fünf Bots nahe seiner Wertung                        | `training/monatsturnier.ts`                                 |
| `Turnierpartie`, `Turnierehrung`                    | Eine Partie des Turniers; der Endplatz in der Turnierhistorie                                      | `training/monatsturnier.ts`, `training/turnierfolge.ts`     |
| Sonneborn-Berger (`feinwertung`)                    | Feinwertung bei Punktgleichheit: Punkte der besiegten Gegner plus halbe der Remisgegner            | `training/turniertabelle.ts`                                |
| Bot-Album (`BOTALBUM`, `Bilanz`)                    | Sammelalbum aller Bots mit Siegen, Remis und Niederlagen je Bot                                    | `ui/komponenten/botalbum/botalbum.ts`                       |
| `ersterSieg`                                        | Datum des ersten gewerteten Siegs gegen einen Bot                                                  | `speicher/ersterSieg.ts`                                    |
| Porträtsammlung (`Portraetkennung`, `Altersgruppe`) | 120 fertige Porträts für Profil und eigene Bots, `bild-001` bis `bild-120`                         | `engine/portraetwahl.ts`, `ui/profil/Portraetwahl.tsx`      |
| Bot-Porträt                                         | Pixelporträt eines vorgefertigten Bots; nach einem Sieg auch fürs eigene Profil wählbar            | `ui/komponenten/gegner/gegnerportraet.ts`                   |
| Sicherungserinnerung (`sicherungserinnerung`)       | Abstand der Erinnerung ans Sichern: zwei Wochen, vier Wochen oder nie                              | `speicher/einstellungsformat.ts`                            |
| Sicherungsruhe (`MERKER_RUHE`)                      | Eine Woche Ruhe nach „Später“ (Merker `sicherungsruhe` auf dem Gerät)                              | `app/sicherungshinweis.ts`                                  |
| Nochmal versuchen (`Nochmalaufgabe`)                | Eigenen Fehler aus der Auswertung am Brett neu lösen, mit Hinweis aus der Denkroutine              | `ui/komponenten/auswertung/nochmal.ts`                      |
| `Phasenkarte`                                       | Karte am Beginn von Mittel- und Endspiel in der Zeitleiste: Typ der Stellung, Plan                 | `spiel/phasenkarte.ts`                                      |
| `Eroeffnungsabweichung`                             | „Hier verlässt du das Buch“: erste eigene Abweichung von den Eröffnungen des Buches                | `spiel/eroeffnungsabweichung.ts`                            |
| `Wochenschwaeche`                                   | Wochenrückblick „Deine Schwächen“: häufigste Fehler mit Buchbezug der Woche                        | `training/wochenschwaechen.ts`                              |
| `Plattform`, `Rohpartie`                            | Partien holen von Lichess oder Chess.com                                                           | `spiel/abrufpartien.ts`, `app/partienabruf.ts`              |
| `Fassung` (`voll`, `buch`, `spiel`)                 | Welche App läuft: beides, nur Buch-App, nur das Spiel (Chessfare)                                  | `pwa/fassung.ts`                                            |
