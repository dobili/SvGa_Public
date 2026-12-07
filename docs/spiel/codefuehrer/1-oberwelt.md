# Codeführer: Oberwelt

Die Oberwelt ist die begehbare Welt: eine Phaser-Szene mit Tiled-Karte, dem Held, Figuren,
Statisten und Tieren, eingebettet in einen React-Rahmen. Der Code liegt in
`app/src/abenteuer/oberwelt/`.

## Der Weg durch den Code

1. **`Oberwelt.tsx`** ist der React-Rahmen: Joystick, Kopfleiste, Dialogfenster, Tagebuch,
   Meldungen, Ergebniskarten und der Rückweg aus Partie und Aufgabenrunde. Die Logik steckt in
   Hooks (`useWeltladen`, `usePartiestart`, `useAufgabenrunde`, `useDialogende`, `useBuehne`,
   `useZielhinweis`, `useAusloeser` für Auslöser, Aktionsknopf und Sprechblasen der Statisten).
2. **`kern.ts`** hält den gemeinsamen Kern dieser Hooks: Spielstand, geladene Welt, das laufende
   Phaser-Spiel, Meldungen, Questereignisse, Kartenwechsel und Tönung. Meldungen, die in einem
   offenen Dialog entstehen („Neu im Tagebuch …“, Funde), warten in **`meldungsstau.ts`** und
   erscheinen nach dem Dialog der Reihe nach.
3. **`weltdaten.ts`** lädt für eine Karte des Spielstands Spieldaten, Karte und Bilder und deutet
   die Tiled-Objekte über `orte.json` (Auslöser, Figuren, Aktionen, Sprechblasen).
4. **`oberweltspiel.ts`** startet und beendet das Phaser-Spiel; **`szene.ts`** ist die Szene
   selbst (Karte, Held, Kollision, Auslöser), ihre Typen stehen in `szenentypen.ts`.

## Steuerung

- Seit dem 26.11.2026 steuert ein fester **Joystick** den Helden (`joystick.ts` für die Regeln,
  `joysticksteuerung.ts`, `Joystick.tsx`): acht Richtungen mit gleichem Tempo, Rennen bei weitem
  Ausschlag, Rutschen an Wänden (`schraeglauf.ts`, `achtrichtung.ts`). Hochkant steht er nach Wahl
  rechts oder links (`anbindung/Steuerkreuzwahl.tsx`), quer links.
- Für Ansprechen und Auslöser zählt die vorherrschende Hauptrichtung (`steuerrichtung.ts`).
- `steuerhinweise.ts`, `Steuerhinweis.tsx`: kurze Hinweise beim ersten Gebrauch.

## Bewegung und Kollision

- `begehbar.ts` (Kacheln), `feinsperren.ts` (Viertelkacheln von 4 × 4 Pixeln), `sperrkarte.ts`
  und `mittenkacheln.ts` sagen, wo der Held stehen darf. Alles reine Logik ohne Phaser, deshalb
  in Vitest prüfbar.
- `laufhilfe.ts` rückt den Held seitlich um Ecken, `tippschritt.ts` macht aus kurzem Antippen
  genau einen Schritt, `eingabepause.ts` sperrt die Eingabe kurz nach einem Kartenwechsel.
- `ausloeserebene.ts` findet den Auslöser, den der Held trifft; `ankunft.ts` setzt ihn nach einem
  Übergang auf das erste freie Feld vor dem Durchgang.
- `heldkoerper.ts`, `figurkoerper.ts`: Seit dem 30.11.2026 stößt nur der Fuß an. Der Körper des
  Helden ist ein Fußstreifen von 12 × 4 Pixeln; andere Figuren sperren ebenso nur ihren
  Fußstreifen, in einer Enge ihre ganze Kachel. Tiere weichen Menschen aus und lassen sich
  verscheuchen (`tierweg.ts`, `useVerscheuchen.ts`).
- `neuaufbau.ts`: Wird dieselbe Karte neu aufgebaut (etwa weil ein Gespräch eine Bedingung
  umschlägt), bleibt der Held, wo er steht.
- `zeitbasis.ts`: Phaser gibt der Welt ab dem ersten Bild die echte Zeit; vorher lief jede Karte
  nach dem Wechsel zwei, drei Sekunden in Zeitlupe.

## Kamera und Bild

- `kamera.ts`, `kameraregie.ts`, `kameravoraus.ts`, `kamerafuehrung.ts`: Grenzen am Kartenrand,
  Versatz neben den Bedienelementen, vorausschauende Kamera. Seit 0.3.141 liegt der Folgeversatz
  immer auf ganzen Bildpixeln (`versatzImBildraster` in `kamera.ts`). Vorher lag bei manchen
  Bildschirmgrößen jedes Bild auf einem halben Pixel, und beim Laufen wackelte das Bild.
- `schwenk.ts`, `schwenkfahrt.ts`, `schwenkschicht.ts`: Kameraschwenk aus dem Dialog
  (`#schwenk:ZIEL`); `begleitkamera.ts` begleitet eine Figur, die im Gespräch läuft, damit das
  Warten auf sie nicht wie ein Hänger wirkt.
- `weltmassstab.ts`: Maßstab auf dem Bildschirm (Karte dreifach, Figuren zweifach).
- `toenung.ts` und `toenungsschicht.ts`, `teilchen.ts` und `teilchenbahn.ts`, `schneefall.ts`,
  `winter.ts`, `jahreszeitfarben.ts`, `kahlbaum.ts`: Licht, Teilchen und Winter ohne eigene
  Schneebilder. `uhrtoenung.ts`, `tageslicht.ts`, `lichtquellen.ts`, `lampenschein.ts`: Licht nach
  der Spieluhr, abends mit Lampenschein.

## Zeichentiefe

Welches Bild über welchem liegt, rechnen Dateien ohne Phaser, damit Vitest und die Pipeline
dieselbe Regel prüfen können:

- `zeichentiefe.ts`: Tiefe jedes Möbel- und Gebäudebilds; Figuren haben ihre Fußlinie als Tiefe.
- `heldtiefe.ts`: Der Held steht vor einem festen Möbel (Zaun, Hauswand), solange er davor steht,
  und nur dahinter darunter. `stehtiefe.ts` gibt Figuren und Statisten dieselbe Regel.
- `teilbereiche.ts`, `objekttiefe.ts`, `editortiefe.ts`: Teile eines Bildes mit eigener Tiefe und
  Tiefen, die der Autor im Karteneditor gesetzt hat.
- `vordergrund.ts`: Wer sitzt oder liegt, wird vom vorderen Teil seines Möbels verdeckt.

Die Pipeline prüft das mit `konturkollision_tiefe.py` (siehe Codeführer „Kollision und Tiefe“).

## Uhr, Tagesabläufe und Auftritte

- `useSpieluhr.ts` lässt die Spieluhr (`regeln/spieluhr.ts`) laufen, solange die Welt frei ist;
  `useWarten.tsx`, `Warteauswahl.tsx`, `Zeitraffer.tsx`, `Sonnenstand.tsx`: Warten und Schlafen
  mit sichtbar ablaufender Zeit.
- `tagesaufstellung.ts` stellt beim Kartenaufbau die Figuren nach Uhr und Tagesablauf auf.
- `auftrittsschicht.ts`, `auftrittsziele.ts`, `vorbeilauf.ts`: Figuren kommen und gehen sichtbar.
- `ansprechschicht.ts`, `useAnsprechen.ts`, `ansprechziel.ts`: Hauptfiguren sprechen den Helden an.
- `gefolgeschicht.ts`, `gefolgebahn.ts`, `gefolgedaten.ts`, `begleiterschicht.ts`: Begleiter
  gehen hinter dem Helden her; Ambrose erscheint neben ihm, wenn er spricht.
- `useBlickpunkte.ts`: Ambrose sagt an Blickpunkten etwas, wenn der Held vorbeikommt.
- `gefuehrterweg.ts`, `fuehrungsschicht.ts`: Wege, die eine Figur oder der Held im Gespräch
  geht (`#gehe`, `#stelle`).

## Figuren, Möbel, Belebung

- `figurenaufstellung.ts`, `figurbilder.ts`, `figurbogen.ts`, `figurensitz.ts`, `sitzplatz.ts`,
  `sitzrichtung.ts`, `sitzumriss.ts`, `geistfigur.ts`, `figurblende.ts`: Figuren stehen, sitzen,
  schweben und blenden ein oder aus. Eine Figur sperrt nur ihren Fußstreifen (`figurkoerper.ts`),
  nicht die Kachel, in die ihr Kopf ragt.
  Sitzende (Figuren und Statisten) sperren dazu ihren Sitzpunkt (`sitzsperre` in `sitzplatz.ts`),
  weil ihr Bild aufs Sitzmöbel rückt und der Held sonst in ihnen stünde. Die Rechnung ohne Phaser
  (`begehbar.ts`, `sitzkacheln`) und die Pipeline (`figurensperre.py`) nehmen dafür die Kachel über
  einer Sitzenden auf einem Sitzmöbel als gesperrt (eher eine Kachel zu viel: Wie weit das Bild
  rückt, hängt von den Bildern ab).
- `moebel.ts`, `moebelform.ts`, `moebelzuschnitt.ts`: Möbel aus dem Katalog mit Drehung,
  Spiegelung, Maßstab und Zuschnitt aus dem Karteneditor.
- `belebung.ts`, `belebungsbewegung.ts`, `belebungsschicht.ts`, `tiere.ts`: Statisten und Tiere,
  einfache Schritte ohne Physik, nur im Sichtbereich. Ihre Sperrfläche hält den Helden auf und
  geht nur aus, solange er in ihr steckt (`sperreAn`: Überlappung mit dem 12 Pixel breiten Körper
  des Helden). Bis zum 18.11.2026 ging sie zwei Pixel vor dem Anstoßen aus, und der Held lief
  geradeaus durch jeden Statisten; `figurensperre.py` prüft seitdem, dass feste Statisten keinen
  Auslöser und keine Figur abschneiden.
- `ausloeserebene.ts`: Der Auslöser, auf dem der Held ankommt, schweigt, bis er ihn verlässt oder
  dort eine Drittelsekunde stillstand und dann in den Durchgang geht (`RUHEBILDER`). So reagiert
  ein gesperrter Übergang wieder, wenn der Held nach einer Partie auf ihm steht (Wegsperren).

## Zustände und Fassungen

`kartenfassung.ts` wählt die Fassung einer Karte nach ihren Zuständen (`zustaende` in
`orte.json`); die Bedingungen rechnet `regeln/bedingung.ts`.

## Fenster über der Welt

`Tagebuch.tsx` mit `TagebuchSeiten.tsx` und `Tagebuchreiter.tsx` (Quests, Karten, Nadeln,
„Was jetzt?“ aus `wasjetzt.ts`, `WasBisherGeschah.tsx`, `SammlungSeite.tsx`, `Gegnergalerie.tsx`,
`Herausforderungen.tsx`, `Tagesraetsel.tsx`), `Laden.tsx`, `Reisen.tsx` (Monatskarte),
`Deckwahl.tsx`, `Ergebniskarten.tsx`, `Fensterbank.tsx`, `Vorfuehrung.tsx`,
`Gedaechtnisstellung.tsx`, `Abspann.tsx`, `Erfolgsmelder.tsx`, `Orientierung.tsx` (Zielhinweis,
Ortsschild, erste Erklärungen). `useTagesbrief.ts` meldet nach dem Abspann den Gegner des Tages.

## Prüfen

Reine Regeln haben Vitest-Tests neben sich (`*.test.ts`). Die Oberfläche prüfen die
Playwright-Tests in `app/tests/e2e/` mit Namen `abenteuer-*`; das ganze Spiel spielt der
Spieler-Durchlauf (Codeführer „Proben und Spieler-Durchlauf“).
