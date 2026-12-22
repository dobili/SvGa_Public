# Sechzehn Wege durch den Code

Hier ist für die wichtigsten Abläufe beschrieben, welche Dateien nacheinander beteiligt sind. In
der [Konzeptkarte](7-konzeptkarte.md) kannst du jede Datei anklicken und den Weg verfolgen.

### 4.1 Die App startet

1. `main.tsx` lädt Schriften und Aussehen, meldet den Service Worker an (`app/offline.ts`),
   stellt die Sprache ein (`app/sprachwahl.ts`) und lädt deine gespeicherten Daten
   (`speicher/speicher.ts`).
2. `app/App.tsx` zeigt den Bildschirm oben auf dem Stapel (`app/stapel.ts`), beim Wiederkommen den
   zuletzt offenen (`app/stapelMerker.ts`). Ein Sprung in der Adresse wie „#abb-6.20“ oder ein
   geteilter Aufgabenlink „#aufgabe-…“ öffnet gleich die passende Seite (`app/spruenge.ts`).
3. Die Startanimation mit dem goldenen Springer (`ui/komponenten/rahmen/Startanimation.tsx`)
   zeigt, wenn seit dem letzten Start ein Orden oder Abzeichen dazukam, dieses Stück
   (`ui/komponenten/ordenkunst/useStartorden.tsx`).
4. Beim allerersten Start fragt die Startwahl „Wie möchtest du starten?“ (siehe 4.8).
5. Im Hintergrund prüft `app/offlineKern.ts`, ob eine neue Version da ist; dann erscheint
   `UpdateHinweis`.

### 4.2 Eine Abbildung öffnen und ein Werkzeug anwenden

1. `ui/bildschirme/Buch.tsx`: Du tippst eine Abbildungsnummer; `daten/finde.ts` versteht sie.
   Oder die Kachel „Weiterlesen“ der Karte „Heute“ führt zur nächsten Abbildung.
2. `ui/bildschirme/Abbildung.tsx` lädt das Kapitel (`ui/komponenten/bausteine/useDaten.ts` →
   `daten/laden.ts`) und zeigt das Brett mit den Markierungen des Buches
   (`ui/komponenten/abbildung/buchmarkierungen.ts` → `ui/brett/Brett.tsx`).
3. Du wählst ein Werkzeug in der Leiste oder am Brett (`Werkzeugleiste.tsx`, `Brettsymbole.tsx`,
   `useWerkzeugwahl.ts`).
4. `ui/komponenten/werkzeugwahl/werkzeugergebnis.ts` ruft das Werkzeug über das Verzeichnis
   `analyse/register.ts` auf, zum Beispiel `analyse/k1-zaehlen.ts`. Es nutzt das Stellungsprofil
   (`analyse/stellungsprofil.ts`) und darunter die Schachbausteine aus `schach/`
   (`angriffskarte.ts`, `abtausch.ts`).
5. Die Sätze zeigt `ui/komponenten/werkzeugkarten/Werkzeugkarte.tsx` unter dem Brett
   (`ui/bildschirme/AbbildungKarten.tsx`), die Marken erscheinen auf dem Brett.
6. Auf Wunsch bewertet die Engine die Stellung (`EngineKarte.tsx` → `engine/engineDienst.ts` →
   Stockfish).
7. Nach 30 Sekunden gilt die Abbildung als angesehen (`ui/komponenten/abbildung/useGesehen.ts`);
   das zählt für Fortschritt, Erfahrungspunkte und Lernpfad.

### 4.3 Eine Partie gegen einen Bot: Wie entsteht sein Zug?

1. `ui/bildschirme/Spielen.tsx`: Die Karte „Schnell eine Partie“ schlägt einen passenden Bot vor
   (`ui/komponenten/spielstart/vorschlag.ts`); andere Gegner gibt es auf den Unterseiten
   (`spielstart/seiten/GegnerAussuchen.tsx` und weitere). Farbe, Uhr, Wertung und Eröffnung
   stehen im Blatt „Partie einstellen“ (`spielstart/PartieEinstellen.tsx`).
2. „Spielen“ legt über `spielstart/useSpielwahl.ts` eine Partie an (`spiel/partie.ts`,
   gespeichert über `speicher/partien.ts`).
3. `ui/bildschirme/Partie.tsx` mit dem Hook `ui/komponenten/partie/usePartie.ts`: Du ziehst am
   Brett, `spiel/ablauf.ts` spielt den Zug und drückt die Uhr.
4. Ist der Bot am Zug, holt `ui/komponenten/partie/botzug.ts` seinen Zug:
   - In der Eröffnung spielt er oft einen Zug aus dem **Praxisbuch** (`engine/praxisbuch.ts`):
     so, wie echte Menschen seiner Stärke auf Lichess eröffnen.
   - Danach geht es über `spiel/enginezug.ts` zu `engine/zugwahl.ts`: Die Engine liefert
     Kandidatenzüge (`engine/grundschicht.ts`), `engine/menschenwahl.ts` wählt menschlich, und
     `engine/wahlmodell.ts` gibt jedem Kandidaten eine Wahrscheinlichkeit, wie ein Mensch dieser
     Wertung ihn wählen würde. Maia (`engine/maia.ts`) steuert ab dem zehnten Halbzug ihre
     Einschätzung bei, wenn sie geladen ist; sie rechnet in einem eigenen Hintergrund-Thread
     (`engine/maia-web.ts` → `engine/maiaWorker.ts`). Charakter und Stil des Bots verschieben die
     Gewichte (`engine/wahlschritt.ts`, `engine/stile.ts`), Fehlerarten und blinde Flecken kommen
     in der Häufigkeit dazu, die Menschen dieser Stärke zeigen (`engine/menschenprofil.ts`,
     `engine/fehlerart*.ts`).
   - `spiel/botzeit.ts` und `engine/bedenkzeit.ts` lassen ihn so lange „nachdenken“, wie ein
     Mensch es täte, und ziehen die Zeit von seiner Uhr ab; in größter Zeitnot zieht er vor
     (`spiel/notmodus.ts`).
   - Im Gruppenmodus wählt jeder Bot der Gruppe einen Zug, und die Gruppe stimmt ab
     (`engine/gruppenwahl.ts`).
   - Ein eigener Bot mit festen Eröffnungen spielt sie aus `spiel/boteroeffnung.ts`; ob und ab
     welchem Zug er sie in dieser Partie verlässt, wird einmal zu Beginn ausgelost.
   - In einer Variantenpartie (etwa Drei-Schach oder Atomschach, bisher aus dem
     Schach-Abenteuer heraus gespielt) zieht statt dessen der
     **Variantenbot** (`ui/komponenten/partie/variantenbotzug.ts`) über Fairy-Stockfish
     (`spiel/varianten/variantenengine.ts`), das nur bei Bedarf geladen wird.
5. `ui/brett/Zuganimation.tsx` lässt die Figur gleiten, `spiel/ergebnis.ts` prüft nach jedem Zug,
   ob die Partie zu Ende ist.
6. Ist sie zu Ende, ruft `botzug.ts` einmal die Liste `NACH_PARTIEENDE`
   (`speicher/partieprotokoll.ts`) auf: Eintrag ins Tagesprotokoll, Rekorde, Duellbilanz und
   Rivale, eigene Ziele.

### 4.4 Die Partie ist zu Ende: Auswertung und Spielstärke

1. `ui/komponenten/auswertung/useAuswertung.ts` lässt die Engine jede Stellung der Partie
   bewerten, schon während der Partie, wenn du am Zug bist. Dafür gibt es eine **eigene
   Engine** (`auswertungsEngine` in `engine/engineDienst.ts`) auf einem anderen Kern, damit die
   Auswertung nicht jedem Zug des Bots weichen muss.
2. `spiel/auswertung.ts` gibt jedem Zug eine Klasse und ein Zeichen (bester Zug, Theoriezug,
   Ungenauigkeit, Fehler …); `schach/theorie.ts` erkennt Theoriezüge, `spiel/phasen.ts` die
   Phasen.
3. `spiel/genauigkeit.ts` rechnet die Genauigkeit je Seite und je Phase; `spiel/elomodell.ts` macht
   daraus eine geschätzte Elo-Zahl (geeicht an 77 000 Lichess-Partien).
4. Bei einer gewerteten Partie rechnet `spiel/wertung.ts` deine Wertung weiter, mit der
   gemessenen Stärke des Bots (`engine/botstaerke.ts`) als Gegnerzahl.
5. Die Oberfläche zeigt das in `Auswertung.tsx`: zuerst die **Zeitleiste** der Partie mit ihren
   wichtigen Momenten (`momente.ts`, `Zeitleiste.tsx`; ein Tipp springt aufs Brett), darunter „In
   Zahlen“ (`Zahlen.tsx` mit `Spielstaerke.tsx`, `Zugklassen.tsx`, `Verlaufskurve.tsx`). Beim
   Nachspielen erklärt die Karte unter dem Brett jeden Zug (`rueckblick/Rueckblickkarte.tsx`).
6. Im Profil erscheint die Wertung in der Karte „Deine Wertung“
   (`ui/komponenten/wertung/Wertungskarte.tsx`).

### 4.5 Eine Trainingsrunde

1. `ui/bildschirme/Training.tsx` zeigt oben den Stapel fälliger Wiederholungen und je Teil des
   Buches eine Wischreihe mit Trainern (`training/trainer.ts`, `komponenten/training/trainerreihen.ts`).
2. `ui/bildschirme/Trainer.tsx` öffnet zuerst die **Startkarte** des Trainers
   (`ui/trainer/startkarte/Startkarte.tsx`, Inhalt aus `trainerstarts.ts`): Stufe, Thema und Modus
   wählen, die letzte Wahl merkt sich das Gerät (`useGemerkt.ts`). Dann folgt der Bereich, etwa
   `ui/trainer/TaktikBereich.tsx`.
3. Die Logik im Ordner `training/` wählt die Aufgaben (`training/taktiktrainer.ts`), oft aus den
   Abbildungen des Buches (`training/buchstellungen.ts`).
4. `ui/trainer/useRunde.ts` und `Rundenrahmen.tsx` führen durch die Runde; je Aufgabe eine
   Aufgabendatei (`Taktikaufgabe.tsx`). Jede Antwort geht ins Antwortprotokoll je Thema
   (`speicher/themenprotokoll.ts`), am Ende speichert `speicher/fortschritt.ts` die Runde und
   trägt sie ins Tagesprotokoll ein. Falsch gelöste Aufgaben aus Taktik, „Falle oder Köder“,
   Strukturerkenner und Endspieltrainer kommen als Karte in die Wiederholung
   (`ui/trainer/kartenantwort.ts` → `training/wiederholung.ts`).
5. Am Rundenende zeigt `Rundenrahmen.tsx` die Meldungen der Liste `NACH_DER_RUNDE`
   (`ui/trainer/nachDerRunde.ts`): neuer Rekord, Fundstück, neue Medaille der Meisterschaft.

### 4.6 Speichern, Sichern, Offline

- Jede Änderung (Zug, Haken, Einstellung) geht über `speicher/speicher.ts` sofort in die
  Datenbank des Geräts. Der Aufbau der Daten hat eine Versionsnummer (`speicher/format.ts`,
  heute 12); alte Stände werden beim Laden umgewandelt.
- `speicher/sicherung.ts` packt alles in eine Datei zum Sichern und spielt sie wieder ein; wann
  die App daran erinnert, steht in Weg 4.14.
- `sw.ts` hält alle Dateien der App bereit, damit sie ohne Netz startet; Englisch lädt erst, wenn
  man es wählt (`sw/sprachpakete.ts`), das Maia-Paket nur auf Wunsch (`app/maiapaket.ts`).

### 4.7 Belohnungen: Erfahrung, Orden, Abzeichen, Woche

- **Nichts davon wird extra gespeichert, wo es sich rechnen lässt.** Erfahrungspunkte und Stufe
  (`ui/komponenten/fortschritt/erfahrung.ts`), Orden (volle Ringe,
  `fortschritt/ringrechnung.ts`) und die meisten Abzeichen (`fortschritt/abzeichen.ts`) folgen aus
  dem, was schon im Speicher steht: angesehene Abbildungen, gelöste Übungen, Trainerrunden,
  Partien, besiegte Bots.
- Neu gespeichert werden nur wenige Felder (`speicher/gamifizierung.ts`): das Tagesprotokoll
  (`speicher/aktivitaet.ts`, je Tag was du getan hast), das Antwortprotokoll je Thema, Rekorde,
  Duelle, Wochenziel und Aufträge, Übungsplan, eigene Ziele, Fundstücke und das Datum, an dem ein
  Stück zuerst gefeiert wurde (`speicher/verdient.ts`). Diese Felder kamen mit Version 7 des Datenformats.
- Aus dem Tagesprotokoll rechnen Wochenziel (`training/wochenziel.ts`), Wochenaufträge
  (`training/wochenauftraege.ts`) und Monatsrückblick (`training/rueckblickinhalt.ts`); aus dem
  Antwortprotokoll die Meisterschaft (`training/meisterschaft.ts`).
- Angezeigt wird das in der Karte „Heute“ oben im Buch (`ui/komponenten/start/Heutekarte.tsx`),
  auf dem Lernpfad (`ui/bildschirme/Lernpfad.tsx`), in „Deine Erfolge“ im Profil
  (`ui/komponenten/erfolge/Erfolge.tsx`) mit dem Infofenster je Stück und in den Profilkarten
  (`ui/komponenten/profilkarten/`).

### 4.8 Der erste Start: Startwahl und Touren

1. `tour/TourAngebot.tsx` fragt einmal „Wie möchtest du starten?“: „Ich lese das Buch“, „Ich will
   spielen und auswerten“, „Erst umsehen“ oder „Später“. Mit `?start=buch` in der Adresse
   (QR-Code im Buch) beginnt der Buch-Weg ohne Frage.
2. Die ersten beiden Wege sind eigene Touren (`tour/starttouren.ts`), „Erst umsehen“ ist die kurze
   Haupttour (`tour/touren.ts`). `tour/TourEbene.tsx` dunkelt den Bildschirm ab und rahmt das Ziel
   jedes Schritts golden ein; `tour/tourlogik.ts` weiß, welcher Schritt als Nächstes kommt.
3. Später startet das Toursymbol oben rechts (`tour/TourKnopf.tsx`) die Tour der gezeigten Seite;
   Einstellungen › Hilfe öffnet die Startwahl wieder.

### 4.9 Der Kapiteltest am Ende eines Kapitels

1. Die Kapitelseite (`ui/bildschirme/Kapitel.tsx`) zeigt nach den Abbildungen die Karte
   „Kapiteltest“ (`ui/komponenten/kapiteltest/KapiteltestKarte.tsx`) mit Stand und bestem
   Ergebnis. Auch der Lernpfad führt als Nebenaufgabe dorthin
   (`ui/komponenten/lernpfad/kapitelaufgaben.ts`). Kapitel 0 hat keinen Test.
2. Der Bildschirm `ui/bildschirme/Kapiteltest.tsx` (Zusatzansicht, Wert: Kapitelnummer) lädt über
   `useKapiteltest.ts` das Kapitel und die Taktikaufgaben.
3. `training/kapiteltest.ts` sammelt den Vorrat und zieht bis zu zehn Aufgaben, gemischt nach Art:
   Übungen mit Zug am Brett, Taktikaufgaben aus Abbildungen des Kapitels und freigegebene
   Warum-Fragen. Der Test erfindet nichts, er nimmt nur, was es zum Kapitel schon gibt (Regel 1).
   Länge, Mindestzahl und Bestehensgrenze (80 %) stehen in `training/kapiteltestgrenzen.ts`.
4. Je Aufgabe ein Versuch, ohne Hinweise (`Testzug.tsx`, `Testfrage.tsx`); danach die Auswertung
   (`Testauswertung.tsx`). „Test abbrechen“ speichert nichts.
5. `speicher/kapiteltests.ts` merkt bestes Ergebnis, Datum des ersten Bestehens und Zahl der
   Versuche und legt auf Wunsch die Fehler als Wiederholungskarten an. Bestandene Tests zählen für
   die Titel „Prüfling“ und „Buchkenner“ (`training/extraliste.ts`).

### 4.10 Eine Abbildung mit Ziel ausspielen

1. An Abbildungen mit eindeutigem Ziel zeigt `ui/bildschirme/AbbildungKarten.tsx` den Knopf „Mit
   Ziel ausspielen“. Welche das sind, steht in `abbildungsziele.json` (geladen über
   `daten/trainerdaten.ts`). Die Ziele rechnet die Pipeline vorab
   (`pipeline/trainer/abbildungsziele.py`): bis sieben Steine mit der Lichess-Tablebase, sonst mit
   Stockfish.
2. Der Bildschirm `ui/bildschirme/Zielpartie.tsx` zeigt das Ziel („Gewinne“, „Halte Remis“, „Setze
   matt in N“). Gespielt wird gegen die Engine in voller Stärke, mit demselben Baustein wie im
   Endspieltrainer (`ui/trainer/useEndspielpartie.ts`).
3. `training/zielpartie.ts` entscheidet nach jedem Zug, ob das Ziel erreicht oder verfehlt ist.
   Die Partie zählt nicht für die Wertung und steht nicht in der Partienliste: Sie ist eine Übung.

### 4.11 Nochmal versuchen an den Schlüsselzügen

1. In der Zeitleiste der Auswertung (`ui/komponenten/auswertung/Zeitleiste.tsx`) trägt jede Karte
   zu einem eigenen Fehler, Patzer oder verpassten Gewinn ein kleines Brett als Knopf „Nochmal
   versuchen“. Wo es ihn gibt, sagt `ui/komponenten/auswertung/nochmal.ts`; nur Partien nach den
   normalen Regeln (`spiel/besprechbar.ts`).
2. `Nochmalversuch.tsx` öffnet unter der Zeitleiste ein Brett mit der Stellung vor dem Fehler. Der
   Leser zieht selbst.
3. `useNochmal.ts` urteilt: Der beste Zug ist sofort gefunden, der gespielte Fehlerzug sofort
   falsch, jeden anderen Zug rechnet die Engine gegen den besten (wie bei „Zug erraten“).
4. Nach dem ersten Fehlversuch kommt ein Hinweis aus der Denkroutine des Buches, passend zur Art
   des besseren Zuges, ohne ihn zu verraten; nach dem zweiten die Lösung als goldener Pfeil. Die
   gespielte Partie und der Speicher bleiben unverändert.

### 4.12 Das Monatsturnier

1. Auf „Spielen“ führt die Kachel „Monatsturnier“ zur Seite
   `ui/komponenten/spielstart/seiten/TurnierSeite.tsx`. Dort meldet sich der Leser an und wählt
   die Zeitklasse.
2. `training/monatsturnier.ts` lost fünf Bots nahe seiner Wertung aus und legt den Spielplan
   „jeder gegen jeden“ fest. Alles ist wiederholbar: Derselbe Monat mit derselben Wertung ergibt
   dieselben Bots, Farben und Ergebnisse der Partien zwischen den Bots.
3. Die Karte „Monatsturnier · Dezember“ (`ui/komponenten/turnier/Turnierkarte.tsx`) steht danach
   auf der Startseite von „Spielen“. „Nächste Partie“ beginnt über `useTurnierpartie.ts` eine
   gewöhnliche gewertete Partie mit fester Farbe und merkt sich ihre Kennung.
4. Nach dem Partieende trägt `training/turnierfolge.ts` das Ergebnis ein (eine Zeile in
   `NACH_PARTIEENDE`). `training/turniertabelle.ts` rechnet Punkte, Platz und Feinwertung
   Sonneborn-Berger; `Turniertabelle.tsx` zeigt Tabelle, Paarungen und Historie.
5. `useTurnierAbgleich.ts` läuft in der Hülle der App (`app/App.tsx`): Eine abgebrochene
   Turnierpartie zählt als Niederlage, ein Sieg im Turnier gibt das Abzeichen „Turniersieg“
   (`ui/komponenten/fortschritt/abzeichen-turnier.ts`), und im neuen Monat wandert das alte
   Turnier in die Historie. Gelesen wird der Stand in `speicher/turnierLesen.ts`.

### 4.13 Porträts: Sammlung, Bot-Porträts und Bot-Album

1. Jeder vorgefertigte Bot hat ein Pixelporträt (`app/public/gegner/bots/`). Für das eigene Profil
   und eigene Bots gibt es eine Sammlung von 120 Porträts (`app/public/gegner/sammlung/`, Liste in
   `engine/portraetwahl.ts`). Die Adresse eines Bildes rechnet
   `ui/komponenten/gegner/gegnerportraet.ts`, gezeigt wird es mit `GegnerBild.tsx`.
2. Die Porträtwahl (`ui/profil/Portraetwahl.tsx`, Zustand in `portraetwahlZustand.ts`) ist für
   Profil (`ProfilEditor.tsx`) und eigene Bots (`GegnerEditor.tsx`) dieselbe: erst die
   Altersgruppe, dann ein Bild. Die Gruppe „Besiegte Bots“ (`Botbildgitter.tsx`) bietet das
   Porträt jedes Bots, den der Leser gewertet besiegt hat.
3. Beim Ablegen einer gewonnenen Partie merkt `speicher/ersterSieg.ts` das Datum des ersten Siegs.
4. Das Bot-Album: Die Zeile im Profil (`profilseiten/Profilzeilen.tsx`) zeigt „N von 84 Bots besiegt“, das
   Album (`ui/komponenten/botalbum/Botalbum.tsx`) alle Bots in der Folge der Gegnerwahl
   (`ui/komponenten/gegner/botfolge.ts`). Die Bilanz je Bot rechnet `botalbum.ts` aus den
   gespeicherten Partien. Ein Tipp öffnet das Blatt des Bots (`Botblatt.tsx`) mit „Herausfordern“.
   Dazu gehören vier Abzeichen (`ui/komponenten/fortschritt/abzeichen-botalbum.ts`).

### 4.14 Sicherung mit Erinnerung

1. `app/sicherungshinweis.ts` rechnet, ob eine Sicherung fällig ist: nach dem gewählten Abstand
   (zwei oder vier Wochen, nie), nicht in den ersten drei Tagen, nicht während der Ruhe nach
   „Später“; wer noch nie gesichert hat, schon nach vier Stunden App-Zeit. App-Zeit und Ruhe merkt
   sich das Gerät (Merker `sicherungsruhe`).
2. `ui/komponenten/hinweise/useSicherungshinweis.ts` zählt die Zeit, in der die App sichtbar ist,
   und fragt jede Minute nach. Ist die Sicherung fällig, zeigt `SicherungsHinweis.tsx` oben ein
   Band, aber nur auf den fünf Startseiten der Leiste, nie mitten in einer Partie oder Übung.
3. „Jetzt sichern“ und die Seite „Deine Daten“ (`ui/komponenten/einstellungen/Datensicherung.tsx`)
   gehen denselben Weg: `sicherungAnlegen.ts` legt die Datei an (auf dem iPhone über das
   Teilen-Menü) und merkt das Datum erst, wenn die Datei wirklich hinausging. Den Inhalt der Datei
   baut `speicher/sicherung.ts`.

### 4.15 Partien von Lichess oder Chess.com holen

1. An der Partienliste (`ui/komponenten/partienliste/Partienliste.tsx`) gibt es zwei Aufklapper:
   „Partie einlesen (PGN)“ (`PgnImport.tsx` mit `spiel/pgnimport.ts`) und „Von Lichess oder
   Chess.com holen“ (`PartienAbruf.tsx`).
2. Erst wenn der Leser seinen Benutzernamen eingibt und auf „Partien holen“ tippt, fragt
   `app/partienabruf.ts` den Server der gewählten Seite an, ohne Anmeldung und ohne Cookies. Es
   ist die einzige Stelle der App, die einen fremden Server anfragt; die Sicherheitsregeln der
   Seite erlauben genau diese beiden (`startseite/csp.ts`).
3. `spiel/abrufpartien.ts` liest die Antwort. `Abrufliste.tsx` zeigt die letzten Partien zum
   Auswählen; Partien in Varianten werden übersprungen, schon geholte sind grau.
4. Übernommene Partien landen wie beim PGN-Import ungewertet in der Partienliste
   (`speicher/partien.ts`) und bekommen beim Öffnen die Auswertung wie jede Partie (Weg 4.4).

### 4.16 Fassung beim Start: Buch, Spiel oder beides

1. `pwa/fassung.ts` erkennt beim Start die Fassung: aus `?fassung=` in der Adresse, aus dem
   Sitzungsspeicher des Tabs oder aus der Android-Hülle, die die App geöffnet hat.
2. `app/fassungsstapel.ts` legt fest, womit die App beginnt: In „spiel“ liegt ganz unten die
   Ansicht des Schach-Abenteuers, in „buch“ gibt es keine Ansicht des Spiels.
3. Leiste, Karte auf „Spielen“ und Sprung „#abenteuer“ fragen `mitSpiel` aus `pwa/fassung.ts`.
   Der Code des Spiels kommt erst über `app/nachladen.tsx`, wenn er gebraucht wird; in der
   Buch-Fassung also nie. Beim Bauen prüft `bau/startpfad.ts`, dass das so bleibt.

---

Zurück zur [Übersicht](README.md) · Diese Seite bearbeiten: auf GitHub oben rechts das Stift-Symbol.
