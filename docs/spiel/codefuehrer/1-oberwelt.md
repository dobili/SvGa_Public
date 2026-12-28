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
  nach dem Wechsel zwei, drei Sekunden in Zeitlupe. `szenebereit.ts`: Jede Dialogzeile wartet, bis
  die Szene der neuen Karte steht (seit 9.12.2026 alle Anweisungen, nicht nur `#gehe`).
- **Ansprechen** (Spieltest 8./9.12.2026): `gesichtsfeld.ts` stellt den Helden vor das Gesicht der
  Figur, damit man sie von vorn sieht; `heldplatz.ts` und `sitzflaeche.ts` lassen ihn von einem
  besetzten Feld oder einer Sitzfläche auf das nächste freie Feld daneben treten. Dinge lösen im
  Umkreis eines Feldes aus (`dingInDerNaehe` in `ausloeserebene.ts`).
- **Fahrrad** (seit 9.12.2026): `radfahrt.ts` (draußen schneller, „abgestiegen“ bleibt im
  Spielstand), `Radknopf.tsx` (Symbol in der Leiste), `heldbild.ts` (Geh-, Renn-, Rad- und
  Aufsteigebilder), `radbild.ts` und `radbogen.ts` (Radbögen für Held, Heldin und Juno aus dem
  Paket, gebaut von `app/skripte/figurrad.mjs`). Nach Zug, Bus, Fähre oder Schnellreise kommt der
  Held zu Fuß an (`fahrt.ts`).

## Kamera und Bild

- `kamera.ts`, `kameraregie.ts`, `kameravoraus.ts`, `kamerafuehrung.ts`: Grenzen am Kartenrand,
  Versatz neben den Bedienelementen, vorausschauende Kamera. Seit 0.3.141 liegt der Folgeversatz
  immer auf ganzen Bildpixeln (`versatzImBildraster` in `kamera.ts`). Vorher lag bei manchen
  Bildschirmgrößen jedes Bild auf einem halben Pixel, und beim Laufen wackelte das Bild.
- `schwenk.ts`, `schwenkfahrt.ts`, `schwenkschicht.ts`: Kameraschwenk aus dem Dialog
  (`#schwenk:ZIEL`); `begleitkamera.ts` begleitet eine Figur, die im Gespräch läuft, damit das
  Warten auf sie nicht wie ein Hänger wirkt.
- `weltmassstab.ts`: Maßstab auf dem Bildschirm (Karte dreifach, Figuren zweifach).
- `durchblick.ts`, `durchblickschicht.ts`: finden, wer hinter Bildern verdeckt ist (Held, Sprechende,
  Begleiter). `guckloch.ts`, `lochschicht.ts`, `gucklochzeichner.ts`: Um ihn wird alles davor in
  einem weichen Kreis durchsichtig; Tiefe und Kollision bleiben.
- `toenung.ts` und `toenungsschicht.ts`, `teilchen.ts` und `teilchenbahn.ts`, `schneefall.ts`,
  `winter.ts`, `jahreszeitfarben.ts`, `baumkrone.ts`: Licht, Teilchen und Winter ohne eigene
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
- `vordergrund.ts`: Wer sitzt oder liegt, wird vom vorderen Teil seines Möbels verdeckt;
  `sitzkante.ts` setzt das Knie an die vordere Sitzkante.
- `feinbild.ts`: Möbel mit feinem Bild (Katalogfeld `quelle_fein`, `fein` 1,5, 2 oder 2,5) zeichnet
  die App mit 1/fein. Zuschnitt, Teilbereiche und Dachzeilen kommen in Spielpixeln und werden auf
  ganze Bildpunkte gerundet; `inSpielpixeln` rechnet umgekehrt gemessene Umrisse (Sitzplatz, Tiefe)
  in Spielpixel zurück. Mehr im Codeführer „Bilder aus Gemini und PixelLab“.

Die Pipeline prüft das mit `konturkollision_tiefe.py` (siehe Codeführer „Kollision und Tiefe“).

## Uhr, Tagesabläufe und Auftritte

- `useSpieluhr.ts` lässt die Spieluhr (`regeln/spieluhr.ts`) laufen, solange die Welt frei ist;
  `useWarten.tsx`, `Warteauswahl.tsx`, `Zeitraffer.tsx`, `Sonnenstand.tsx`: Warten und Schlafen
  mit sichtbar ablaufender Zeit.
- `tagesaufstellung.ts` stellt beim Kartenaufbau die Figuren nach Uhr und Tagesablauf auf, mit
  `fest_wenn` und seit 12.12.2026 `fest_auf` (Festhalten nur auf einer bestimmten Karte,
  `regeln/tagesablauf.ts`).
- `useRuheereignisse.ts` bündelt Ereignisse in ruhiger, freier Welt: Blickpunkte und Zeitbrücken
  (`useZeitbruecken.ts`, ein Ereignis nach etwa einer Minute freiem Spiel; Regeln in
  `regeln/zeitbruecken.ts`, Daten in `inhalte/abenteuer/zeitbruecken.json`).
- `auftrittsschicht.ts`, `auftrittsziele.ts`, `vorbeilauf.ts`: Figuren kommen und gehen sichtbar.
- `ansprechschicht.ts`, `useAnsprechen.ts`, `ansprechziel.ts`: Hauptfiguren sprechen den Helden an.
- `gefolgeschicht.ts`, `gefolgebahn.ts`, `gefolgedaten.ts`, `begleiterschicht.ts`: Begleiter
  gehen hinter dem Helden her; Ambrose erscheint neben ihm, wenn er spricht.
- `useBlickpunkte.ts`: Ambrose sagt an Blickpunkten etwas, wenn der Held vorbeikommt.
- `gefuehrterweg.ts`, `fuehrungsschicht.ts`: Wege, die eine Figur oder der Held im Gespräch
  geht (`#gehe`, `#stelle`). Seit dem Spieltest P7 (7.12.2026): `ruhigerweg.ts` (kürzester Weg mit
  den wenigsten Richtungswechseln), `wegpunkte.ts` (gerade Strecken für den Fußkörper),
  `heldfuehrung.ts` (Tempo und Blick des Helden), `wegregister.ts` und `wegzeit.ts` (zwei Gehende
  wählen nicht dasselbe Feld und kommen sich nicht zu nahe), `vorlauf.ts` (eine Begleiterin auf
  dem Weg geht vor dem Helden her). `gehwegpruefung.ts` und `gehwegalt.ts` rechnen dieselben Wege
  für die Prüfung `gehweg.py`, `gehwegmessung.ts` misst im Browser.
- `stellschicht.ts`: `#stelle` setzt stehend, liegend (`liegen.ts`) oder seit 9.12.2026 sitzend
  (`#stelle:lily>6,4>sitzt:links`). `figurlagen.ts`, `figurlagenschicht.ts`: Wohin ein Gespräch
  Figuren gestellt hat, bleibt nach einer Partie erhalten.
- `fassungswechsel.ts`: Schaltet ein Dialog die Fassung oder Jahreszeit der Karte um, auf der der
  Held steht, baut die App sie gleich neu auf.
- `feldfrei.ts` (mit `regeln/feldbelegung.ts`, `regeln/gefolgeplatz.ts`): Niemand stellt sich auf
  ein besetztes Feld.
- Begleiter: `begleiterweg.ts` (geführte Wege für Juno, Mama, Ambrose), `gefolgegang.ts` und
  `gefolgeschritt.ts` (Gehen oder Rennen, seitlich am Helden vorbei), `ruhefelder.ts` (bleiben
  nicht auf Sitzmöbeln oder Feuerstellen stehen), `gespraechsruhe.ts` (steigen im Gespräch vom
  Rad), `hoerweite.ts` (hört jemand mit, flüstert Ambrose).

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
- `sofortmoebel.ts`: Dinge, die mitten im Gespräch erscheinen (`#moebel:NAME`). Solange ihre Bedingung
  nicht gilt, lässt `regeln/figurbedingung.ts` sie mit `verborgen` auf der Karte, statt sie
  wegzulassen; ihr Bild ist versteckt.
- **Tiere** (`tierarten.json`): `scheu` (Arten, die auch im Sitzen weichen, `scheutiere.ts`),
  `auffliegen` (Landvögel fliegen auf, landen weiter weg und kehren heim, `auffliegen.ts`),
  `natuerlich` (erlaubte Verhalten je Tiergruppe: Kuh, Reh, Hirsch und Ziege liegen mit eigenem
  Liegebild, „sitzen“ nur Vögel, Haus- und Kleintiere; geprüft in `tierverhalten.test.ts`).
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

`kartenjahreszeit.ts` (seit 8.12.2026) wählt Jahreszeit und Wetter nach dem Stand der Geschichte:
`jahreszeit_zustaende` in `orte.json` (Bedingung → `winter` oder `winter_mild`; der erste Schnee fällt
mit dem Kauf des Werks in Ironwood und liegt im Norden bis zum Ende von Akt 3; im Epilog Herbst in
Maple Falls). Die Pipeline zeichnet dazu eigene Hintergründe. Die Dialogvariable `wetter`
(„schnee“, „regen“ oder leer) sagt Ink, was draußen zu sehen ist; Innenräume behalten das Wetter der
Außenkarte.

## Verkehr

Fahrende Autos, Busse und Züge (`verkehr*.ts`, `fahrzeug*.ts`, `fahrbahn.ts`, `bruecke.ts`,
`standbild.ts`) beschreibt der Codeführer „Verkehr und Fahrzeuge“.

## Feuer

Lagerfeuer, Kamine und Öfen flackern (`feuerloop.ts`, Wunsch des Autors 23.12.2026): Zu jedem Möbel
aus der Liste `FEUER` liegt im Paket ein Streifen `feuer/<Name>.png` mit sechs Bildern in der Größe
des Möbelbilds; das Möbel tauscht sie reihum, Lage, Tiefe und Kollision bleiben. Ohne Streifen und
bei „Bewegung reduzieren“ bleibt das Standbild. Der Lichtschein offener Feuer schwankt abends leicht
(`lampenschein.ts`). Nachts liegen die Flammenpixel in voller Helligkeit über dem Schleier; was vor dem
Feuer steht, wird ausgeschnitten und verdeckt es weiter (`feuerglut.ts`, dort steht je Möbel der
Bereich der Flamme).

## Fenster über der Welt

`Tagebuch.tsx` mit `TagebuchSeiten.tsx` und `Tagebuchreiter.tsx` (Quests, Karten, Nadeln,
„Was jetzt?“ aus `wasjetzt.ts`, `WasBisherGeschah.tsx`, `SammlungSeite.tsx`, `Gegnergalerie.tsx`,
`Herausforderungen.tsx`, `Tagesraetsel.tsx`), `Laden.tsx`, `Reisen.tsx` (Monatskarte),
`Deckwahl.tsx`, `Ergebniskarten.tsx`, `Fensterbank.tsx`, `Vorfuehrung.tsx`,
`Gedaechtnisstellung.tsx`, `Abspann.tsx`, `Erfolgsmelder.tsx`, `Orientierung.tsx` (Zielhinweis,
Ortsschild, erste Erklärungen). `useTagesbrief.ts` meldet nach dem Abspann den Gegner des Tages.
`useKartenvorstellung.tsx` blendet eine neue Kartensorte einmal groß ein, mit Ambroses Erklärung
(`regeln/kartenvorstellung.ts`). Im Tagebuch zeigt `SammlungSeite.tsx` seit 12.12.2026 die gelernten
Schachvarianten mit Ort und Lehrer (`regeln/variantenbuch.ts`); die Oberwelt meldet „Neue Variante
gelernt“.

## Prüfen

Reine Regeln haben Vitest-Tests neben sich (`*.test.ts`). Die Oberfläche prüfen die
Playwright-Tests in `app/tests/e2e/` mit Namen `abenteuer-*`; das ganze Spiel spielt der
Spieler-Durchlauf (Codeführer „Proben und Spieler-Durchlauf“). Für dessen Spielprotokoll schreibt
`protokollhaken.ts` an die Leinwand, wer im Kameraausschnitt steht und wo die Kamera ist.
