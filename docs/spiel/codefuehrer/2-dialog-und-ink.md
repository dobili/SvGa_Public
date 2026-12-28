# Codeführer: Dialog und Ink

Alle Gespräche des Spiels sind Ink-Geschichten. Die Quellen liegen in
`inhalte/abenteuer/dialoge/de/*.ink` (englisch in `dialoge/en/`), eine Datei je Ort oder Szene;
der Paketbau übersetzt sie mit dem Compiler von inkjs nach JSON. Der Code liegt in
`app/src/abenteuer/dialog/`.

## Ablauf eines Dialogs

1. Ein Auslöser oder eine Figur nennt einen Knoten `datei.knoten`
   (`maple-falls-dachboden.ambrose_erwacht`).
2. **`dialogdatei.ts`** lädt die übersetzte Datei aus dem Zusatzpaket (ohne Phaser).
3. **`geschichte.ts`** spielt die Geschichte Schritt für Schritt: Zeilen mit Tags, Auswahl,
   Variablen aus dem Spielstand und die **externen Funktionen** (`Wirkungen`): `gibKarte`,
   `gibFund`, `setzeSzene`, `setzeZustand`, `setzeToenung`, `schalteSteckbrief`, `beginnePartie`,
   `beginneAufgaben`, `beginneGedaechtnis`, `beginneSimultan`, `beginneTagespartie`,
   `oeffneLaden`, `reise`, `zahle`, `schreibeTagebuch`, `zeigeFensterbank`, `zeigeVorfuehrung`,
   `zeigeAbspann`.
4. **`Dialog.tsx`** zeigt Zeile, Sprecher, Porträt und Auswahl; `dialogtakt.ts` hält `#pause`,
   `useDialogfokus.ts` sorgt für Tastatur und Vorleser. `schrittschutz.ts` (9.12.2026): Jede neue
   Zeile nimmt „Weiter“ einen Augenblick lang keinen Tipp an, länger bei Brett oder Bild; vorher
   übersprang ein Doppeltipp ganze Zeilen.
5. **`oberwelt/dialogwirkungen.ts`** setzt die Wirkungen um: Fund, Karte, Szene, Zustand,
   Steckbrief und Bezahlen sofort, Partie, Runde, Laden und Reise nach dem Dialog.
6. **`stillesende.ts`** fragt an einem Übergang mit Dialog vorab, ob der Knoten überhaupt etwas
   sagt. Endet er ohne Zeile, Auswahl und Wirkung (offene Wegsperre), wechselt
   `oberwelt/useDialogende.ts` die Karte gleich, ohne ein leeres Fenster zu öffnen.

## Tags

Die Tags am Zeilenende steuern Sprecher (`#sprecher:`), Porträtfassung (`#stimmung:`), Pausen,
Musik und Geräusche (`#musik:`, `#geraeusch:`, `#klang:`), Licht und Figuren (`#licht:`,
`#figur:`), Teilchen, Erinnerung im Sepia-Rahmen und Großbilder (`#bild:`, `#szenenbild:`). Die
vollständige Liste steht in `inhalte/abenteuer/README.md`, Abschnitt „Ink-Dialoge“.

Seit dem 20.11.2026 sind dazugekommen:

- **Bühne:** `#gehe:FIGUR>ZIEL` lässt eine Figur oder den Helden zu einer Figur, einem Auslöser oder
  einem Feld gehen; die Zeile wartet, bis alle da sind (mit `>nebenbei` nicht). `#stelle:` setzt
  sofort an einen Platz, auch liegend. Code: `oberwelt/gefuehrterweg.ts`.
- **Kamera:** `#schwenk:ZIEL` fährt zu dem, was die Zeile beschreibt, `#schwenk:held` zurück
  (`oberwelt/schwenk.ts`).
- **Uhr:** `#uhr:` stellt die Spieluhr, wenn die Geschichte eine Tageszeit verlangt.
- **Brett:** `#brett:KENNUNG` zeigt ein kleines Brett mit einem Beispiel aus
  `inhalte/abenteuer/brettbeispiele.json` (`Brettbeispiel.tsx`).
- **Geist:** `#erscheint` lässt eine Figur als Geist erscheinen, die nicht auf der Karte steht;
  `#fluestern` und `#gedanke` zeigen geflüsterte Zeilen und Gedanken des Helden.

Seit dem 7.12.2026 dazu:

- **Sitzen:** `#stelle:wer>x,y>sitzt[:blick]` setzt eine Figur auf einen Stuhl oder eine Bank
  (`oberwelt/stellschicht.ts`).
- **Fahrzeuge:** `#fahrzeug:ROUTE>ankunft[>aus:…]` und `#fahrzeug:ROUTE>abfahrt[:…]` lassen Bus, Zug
  oder Auto sichtbar ankommen und abfahren, mit Aus- und Einsteigen (Codeführer „Verkehr und
  Fahrzeuge“).
- **Uhr:** `#uhr:ZIEL+N` stellt auf ZIEL am N-ten Tag danach. `#klang:turmuhr` ohne Zahl schlägt
  so oft, wie die Spieluhr zeigt (`ton/glockenschlag.ts`).

Seit dem 28.12.2026 dazu:

- **Dinge:** `#moebel:NAME` zeigt ein Möbel zusammen mit der Zeile, die es nennt („Er stellt sie auf
  den Schalter“). Ohne das Tag erscheinen Möbel mit `wenn` erst nach dem Gespräch. In der Szene
  bekommt der Eintrag zu `wenn` noch `sofort: true`; den Stand danach trägt die Variable, die der
  Dialog setzt. Nur für Dinge auf einem Tisch oder Tresen, der selbst sperrt: Ihre eigene Sperre gilt
  schon, solange sie verborgen sind. Code: `oberwelt/sofortmoebel.ts`, Beispiel
  `desertSprings.antiquariat`.

## Platzhalter

`{held}` steht für den Namen des Helden, `{rivale}` für Victor oder Victoria, dazu Platzhalter für
die Pronomen des Rivalen (`regeln/rivalform.ts`, `inhalte/abenteuer/rivalformen.json`). Weil der
Held auch eine Heldin sein kann, sprechen die Texte geschlechtsneutral über ihn
(`regeln/heldfigur.ts`). Das prüfen `heldneutral.py` und `rivalneutral.py`.

## Porträts

`Portraet.tsx` zeigt das Bild des Sprechers. `portraetpfad.ts` bildet den Dateinamen,
`portraetblatt.ts` schneidet die Fassung aus dem Porträtblatt (3 × 2 Felder à 64 Pixel, Zuordnung in
`inhalte/abenteuer/portraetblatt.json`), `useGeistsprecher.ts` zeigt Geister halb durchsichtig.

## Variablen über Dialoge hinweg

Die App beginnt jeden Dialog neu. Was über Dialoge hinweg gelten soll, ist eine Ink-`VAR`, die im
Spielstand gespeichert wird (`Figurenstand.dialogvariablen`). Besuchszähler früherer Dialoge
gelten nicht; das prüft `python -m pipeline.abenteuer.inkbesuche`. Einige Variablen setzt die Hülle
selbst aus Ergebnissen (`regeln/dialogvariablen.ts`).

Beim Ansprechen setzt die App außerdem, wo die Figur gerade steht und wie spät es ist: `amplatz`,
`ablauf` und `tageszeit` (`regeln/ortstreue.ts`), dazu `angesprochen`, wenn die Figur den Helden
von sich aus angesprochen hat, und `begleiter` für Figuren, die mitgehen. So wählt ein Dialog die
Fassung, die zu Ort und Zeit passt (`{not amplatz: -> X_unterwegs}`).

Seit Dezember kommen dazu: `wetter` draußen („schnee“, „regen“ oder leer,
`oberwelt/kartenjahreszeit.ts`; Fassung mit `{wetter == "schnee": …|…}`, geprüft von
`jahreszeit_wetter.py`), `<name>Fehlerfrei` nach einer bestandenen Runde ohne Fehler (nur dann
volles Lob), `variante<Name>Gelernt` für gelernte Schachvarianten (`regeln/variantenbuch.ts`) und
die Variablen der Bullies (`regeln/bullies.ts`).

## Vorstellungen beim Betreten

Ein Dialog beim Betreten einer Karte, der nur beschreibt, was man sieht (mit Kameraschwenks), läuft
je Karte und Fassung nur einmal (`dialog/vorstellung.ts`, `regeln/vorstellungen.ts`). Ein Probelauf
wie bei `stillesende.ts` stellt fest, ob der Knoten etwas ändert. Dinge, die bedienbar aussehen
(Kasse, Radio, Klavier …), haben Ansehen-Sätze ohne Person in `ansehen-dinge.ink`
(`ansehdinge.py` legt die Auslöser an).

## Prüfen

- `python -m pipeline.abenteuer.sprache`: Zeichen, Anrede, Namen der Spieltexte.
- `node pipeline/abenteuer/inkuebersetzung.cjs`: alle Ink-Dateien übersetzen, Fehler mit Datei
  und Zeile.
- `python -m pipeline.abenteuer.brettbeispiel`: Erklärt eine Figur ein Schachkonzept, zeigt sie es
  am Brett, und stimmt das Beispiel schachlich?
- `node pipeline/abenteuer/gesamtsimulation.cjs --startwert 1`: jeder Knoten erreichbar, keine
  Sackgasse; `rueckmeldung.cjs`: Nach jeder Partie und Runde reagiert jemand auf das Ergebnis.
- `python -m pipeline.abenteuer.ansage`: Ankündigungen der Gegner („Im zweiten Zug geht sie
  los“) stehen in `inhalte/abenteuer/ansagen.json` mit einem messbaren Merkmal.
- Ob ein Dialog zur Karte passt (Ort, Haltung, Anwesenheit, Sichtbarkeit), prüft die Gruppe
  „Dialog gegen Karte“ (eigener Codeführer); Anrede, Schachbegriffe und Zeitwörter die Gruppe
  „Spieltest“ (Codeführer „Proben und Spieler-Durchlauf“).
