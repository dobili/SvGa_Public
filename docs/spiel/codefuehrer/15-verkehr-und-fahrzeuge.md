# Codeführer: Verkehr und Fahrzeuge

Seit dem 11.12.2026 (Wunsch des Autors) fahren Autos, Busse und Züge über die Außenkarten: in der
Stadt und auf dem Land vereinzelt, auf dem Highway viel. Dazu kommen Story-Fahrten, bei denen ein
Bus, Zug oder Auto im Dialog sichtbar ankommt oder abfährt. Die App-Seite liegt in
`app/src/abenteuer/oberwelt/`, Kartenbau und Prüfungen in `pipeline/abenteuer/`. Die Werkzeuge
stehen auf der Seite „Werkzeuge: Verkehr, Straßen und Gleise“.

## Vom Szenenfeld zur Route

1. **Szene.** Eine Szene nennt ihre Routen im Feld `verkehr`, je Route `name`, `art` (`auto`,
   `bus`, `fernbus`, `zug`), Eckpunkte `route` in Feldern, `enden` (`rand` oder `station`),
   `dichte` (`stadt`, `land`, `highway`), dazu nach Bedarf `tempo`, `bilder`, `takt`, `halt`,
   `gegen` (Gegenspur N Felder versetzt), `wenn`, `story` und `piste` (unbefestigte Straße). Ein
   Eckpunkt darf als dritten Wert einen Bogenhalbmesser tragen (`[56, 4, 3.5]`). Punkte jenseits
   des Kartenrands sind erlaubt; dort ist das Fahrzeug unsichtbar.
2. **Kartenbau.** `kartenverkehr.py` schreibt jede Route als Objekt `type: "verkehr"` in eine
   eigene Objektebene `verkehr` der Tiled-Karte (nicht zu den Auslösern, die viele Werkzeuge
   lesen). `kartenfahrbahn.py` misst je geradem Abschnitt Bordsteine und Mittelstrich und legt sie
   als Karteneigenschaft `fahrbahnen` ab.
3. **App.** `verkehrsroute.ts` liest die Routen (Strecke, Lage, Richtung, Dichte, Gegenspur);
   `verkehrsbogen.ts` ersetzt Ecken mit Halbmesser durch Kreisbögen, damit Wagen dem gezeichneten
   Gleisbogen folgen.

## Fahren

- **`verkehr.ts`** (reine Regeln, ohne Phaser): Fahrzeuge entstehen im Takt am Anfang ihrer Route,
  4 Felder jenseits des Rands, fahren bis zum Ende und verschwinden dort. Sie halten, wenn vor
  ihnen jemand steht oder ein anderes Fahrzeug zu nah ist, und fahren mit etwas Abstand wieder an
  (Hysterese). Eine Notbremse hält vor Figuren, Statisten und Tieren, die kurz vor der Front auf
  die Fahrbahn treten („niemand wird überfahren“). Gerechnet wird nur, solange ein Teil der Route
  in Sichtnähe des Helden liegt (`inSicht`).
- **`verkehrsruecksicht.ts`** (24.12.2026): Außer Sicht hängt der Verkehr nicht mehr fest. Statisten
  und Tiere gehen nur nah am Bild; wer weiter weg gerade auf einer Spur ist, geht noch bis zum
  nächsten Feld daneben. Sind Fahrzeug und Figur beide weit außerhalb des Bildes, wartet das
  Fahrzeug nicht auf sie; Held, Begleiter und Story-Fahrten sind ausgenommen. Kommt das Bild näher,
  während ein Fahrzeug noch über jemandem steht, verschwindet es vorher. Wer außer Sicht länger als
  6 Sekunden auf jemanden wartet, verschwindet ebenfalls. Im Bild wartet jedes Fahrzeug wie bisher:
  Figuren gehören deshalb nicht dauerhaft auf eine Spur.
- **`verkehrsschicht.ts`** zeichnet in Phaser, gibt jedem Fahrzeug einen Körper, der den Helden
  aufhält, und sagt den Regeln, wer im Weg steht. Steht ein Fahrzeug schon auf dem Helden, schaltet
  sein Körper ab, bis beide frei sind: Der Held wird nie eingeklemmt.
- **`fahrbahn.ts`**: Spurlage auf der gemessenen Straße. Hintere Spur mit den Rädern knapp über
  dem Mittelstrich, vordere mit der Unterkante knapp über dem Bordstein, nie darauf.
- **`bruecke.ts`**: Fahrzeuge unter einer Brücke liegen unter Deck und Aufbauten (Autobahn unter
  der Glasbrücke). Wer eine Brücke quer unterfährt, beachtet niemanden oben auf dem Deck und sperrt
  dort auch niemanden; wer sie längs befährt (Bus in Ironwood), ist auf der Brücke wie alle anderen.
- **`standbild.ts`**: Gemalte Fahrzeuge am Halt (Bus in Ironwood, Zug in Port Delacroix) blenden
  aus, solange das Fahrzeug einer Story-Fahrt ihrer Route da ist.

## Fahrzeugbögen

- **`fahrzeugbogen.ts`**: je Fahrzeug ein PNG mit 8 Spalten (N, NO, O, SO, S, SW, W, NW) mal
  Fahrbilder, dazu eine JSON-Angabe (Zelle, Fahrbilder, fps, Mitte, Unterkante, Länge je
  Richtung). Ablage im Paket unter `fahrzeuge/pkw|bus|zug/` (`baue-abenteuerpaket.mjs`). Züge sind
  Ketten: Der Bildname „lok+personenwagen+…“ nennt die Wagen von vorn nach hinten.
- **Dichte:** Das Feld `dichte` der Angabe sagt, wie viele Bildpunkte auf einen Spielpixel kommen;
  alle Maße der Angabe stehen in Bildpunkten, die App teilt durch die Dichte. Züge haben Dichte 2
  (Entscheidung des Autors 12.12.2026, dazu 10 % kleiner); alle Straßenfahrzeuge (Pkw, Busse,
  Fernbus, Pickup, Wohnmobil, Lastwagen) haben seit 12.12.2026 Dichte 1,5 und sind von vorn etwa
  21 Spielpixel breit (S3, Befund „zu breit für die Spur“), damit ist jeder Bildpunkt bei Zoom 3
  genau 2 Bildschirmpixel groß wie bei den Figuren.
- **`fahrzeugpassung.ts`**: Nach dem Laden misst die App die Breite jedes Bogens von oben und
  erhöht seine Dichte, bis er mit 2 Pixeln Luft in die schmalste Spur der Karte passt (Befund des
  Autors 12.12.2026: Bus breiter als die Spur). Züge bleiben, ihre Lage gibt das Gleis vor.

## Licht bei Nacht

Fahrende und wartende Fahrzeuge haben ab der Dämmerung Scheinwerfer und Rücklichter
(`scheinwerfer.ts`, Wunsch des Autors 24.12.2026), mit derselben Stärke wie die Laternen
(`nachtstaerke.ts`). Jeder Scheinwerfer wirft einen eigenen Lichtkegel, beide überlappen sich davor
(`lichtkegel.ts`); eine fertige Textur je Richtung und Lampenabstand hält beide. Sie liegen auf dem
Boden unter Figuren und Häusern, unter einem Brückendeck bleibt nur ein Hauch. Jede Lampe ist ein
kleiner Schein mit hellem Kern (`lichtbild.ts`), den Möbel, andere Wagen und Figuren verdecken. Wo die
Lampen sitzen, steht je Fahrzeugbild in `fahrzeuglampen.ts`: Ein neues Bild braucht dort einen
Eintrag, ein Test wacht. Geparkte Autos sind Möbel und bleiben dunkel.

Auch das Fahrrad leuchtet (`radlicht.ts`): Wer bei Dunkelheit auf dem Rad sitzt, Held, Heldin oder
Juno, hat einen kleinen Kegel, eine Lampe am Lenker und ein rotes Rücklicht. Ein neuer Radbogen
braucht dort einen Eintrag.

## Story-Fahrten

Ein Ink-Tag lässt ein Fahrzeug einer Route im Gespräch ankommen oder abfahren
(`fahrzeugauftrag.ts` liest den Tag, `fahrzeugregie.ts` führt ihn aus):

- `#fahrzeug:ROUTE>ankunft` fährt bis zum `halt` der Route; `>ankunft>aus:mutter,juno` lässt danach
  die Genannten an der Tür aussteigen.
- `#fahrzeug:ROUTE>abfahrt` fährt das stehende Fahrzeug weiter; `>abfahrt:held,juno` lässt die
  Genannten vorher zur Tür gehen und einsteigen. Ohne `held` heißt das etwa „Mama fährt weg“.
- `#fahrzeug:ROUTE>vorbei` (23.12.2026, `vorbeifahrt.ts`) lässt ein Fahrzeug am Helden vorbeifahren;
  seine Front ist nach 5 Sekunden bei ihm. Der Dialog wartet nicht, „Weiter“ überspringt es.
  `#fahrzeug:ROUTE>da` wartet, bis seine Front beim Helden ist (höchstens 6 Sekunden, „Dann rattert
  ein Güterzug vorbei“). `#fahrzeug:ROUTE>fort` wartet, bis der letzte Wagen außer Sicht ist („Der
  letzte Wagen ist längst vorbei“), höchstens 8 Sekunden. Kommt auf demselben Gleis schon ein Zug im
  Takt, ist er es.
- Trägt die Route `klang` (Bahndamm: `gueterzug`), klingt jedes ihrer Fahrzeuge einmal im Vorbeifahren,
  passend zur Lage und leiser mit dem Abstand zum Gleis. So gibt es das Geräusch nie ohne Zug; ein
  eigenes `#klang` braucht die Zeile dann nicht. `nur_bei: [von, bis]` (Spalten): Im Takt kommt nur
  etwas, wenn der Held dort steht.
- Der Dialog wartet bei `ankunft` und `abfahrt`, bis das erledigt ist, höchstens 20 Sekunden. Routen mit `"story": true` fahren
  nur auf Ansage.
- Nach einer Fahrt (Zug, Bus, Fähre, Boot, Schnellreise) steigt der Held vom Rad und kommt zu Fuß an
  (`fahrt.ts`, Übergangsfeld `fahrzeug`).

## Prüfen

- `python -m pipeline.abenteuer.verkehrsweg`: je Route Abschnitte waagrecht, senkrecht oder 45°,
  Auto auf Straßenboden, Zug auf Gleis, keine Sperre, Enden am Rand oder an einer Station,
  Gegenspur frei, `halt` auf der Route, Bilder im Katalog. Netz der Fahrbahnen und Gleise:
  `verkehrsnetz.py`. Dauertest „0 Befunde“.
- `python -m pipeline.abenteuer.verkehrsbreite [--hinweise]`: dieselbe Rechnung wie
  `fahrzeugpassung.ts`; Befund „zu_breit“, Hinweis „verkleinert“ (nur mit `SVGA_PRIVAT`).
- `python -m pipeline.abenteuer.strassenecke`: Fahrbahnränder an Gehweg oder Pflaster springen an
  Ecken nicht in Kachelstufen.
- `python -m pipeline.abenteuer.fahrzeugklang`: Zu jedem Fahrzeuggeräusch (`#klang:bus`, `wagen` …) und
  jeder erzählten Vorbeifahrt gibt es ein sichtbares Fahrzeug (`#fahrzeug`, Szenenbild) oder einen
  Grund. Dauertest „0 Befunde“.
- `fahrbahn.py`: Autobahn und Schnellstraße sind von keinem begehbaren Feld aus erreichbar.
- Gleise: `gleisnaht.py` (ein Gleis am Kartenrand setzt sich auf der Nachbarkarte fort),
  `gleishoehe.py` (ein waagrechtes Gleis wechselt nicht sprunghaft zwischen offen und Felskante),
  `tunnelportal.py` (Portale sitzen im Fels, Frontportale nur mit Gleis von unten).
- `reisestelle.py`: Wer im Dialog mit Bus, Zug, Fähre oder Boot reist, steht an einem sichtbaren
  Reisezeichen (Fahrplan, Haltestelle, Gangway, Anleger).
- Im Spiel: `verkehrsfoto.spec.ts` (Codeführer „Proben und Spieler-Durchlauf“); die Gesamtsimulation
  überspringt die Ebene `verkehr`.
