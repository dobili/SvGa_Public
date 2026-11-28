# Übergabe: Kollision aus den Bauteilen für Akt 1 (Regel 10.95)

Zweig `uebergabe-kontur-akt1`, Grundlage `beta` 4821a43f. Für den Hauptchat zum Zusammenführen.

## Geänderte Einträge (38)

`python -m pipeline.abenteuer.bauteilregeln … --schreiben` für:
cc27SchuppenBraun cc27SchuppenRot cc4Drechslerei cc5Seiteneingang cc7Fussbruecke
cc8KulisseBauernhaus cc8KulisseBauernhausBreit el11Buchladen el11Kaffeehaus el11Pub el11Schachsalon
el11Schneider kh12Windrad mf11HausHintenBBlau mf11HausHintenBBraun mf11HausHintenBRot
mf11HolzbrueckeQuer mf2Bibliothek mf2Waschsalon mf4Diner mf4Schule mf4VillaLila mf4VillaRot
mf4VillaWhitlock mf7Gartenhaus mf8FlohmarktHof mf9FussbrueckeLaengs3 n1HofhausB n1Laden n1Scheune
pd10HausBlau pd10HausGruen pd10WerkGrau pd10WerkGruen pd6HausGruen pd6HausGruen2 wg4Marktstand
ws5Huette

Dabei hat `--schreiben` die alten Handangaben dieser Einträge aus `kontur_hand.json` entfernt (14:
cc27SchuppenBraun, cc27SchuppenRot, cc4Drechslerei, cc8KulisseBauernhaus, cc8KulisseBauernhausBreit,
mf2Bibliothek, mf2Waschsalon, mf8FlohmarktHof, pd10HausBlau, pd10HausGruen, pd10WerkGrau,
pd10WerkGruen, pd6HausGruen, ws5Huette). Geänderte Katalogdateien: moebel/cedar-creek,
erinnerung-london, kuerbishof, maple-falls, port-delacroix, weg-ironwood-silicon, weg-maple-cedar.

Alle 38 Bögen angesehen (nur lokal in `buch/arbeit/bauteile/`). Keine Tür ohne Zugang außer
mf2Bibliothek (das Bild hat keine Tür), n1Laden, wg4Marktstand, kh12Windrad und die Brücken (keine
Tür nötig).

## Berichtigungen an bauteile.json (3)

1. **mf2Waschsalon:** Wand bis y 138 statt 140, der durchgehende Sockel [4,136,124,144] in zwei
   Sockel links [4,126,18,144] und rechts [94,126,124,144] geteilt. Grund: Unter dem Schaufenster
   und der Tür liegt eine Eingangsnische (x 18–94, y 138–144 ohne Pixel); der alte Rahmen sperrte
   dort eine unsichtbare Wand von 4 Pixeln (Bogen: Magenta).
2. **pd6HausGruen:** Sockel [10,48,76,56] → [12,48,72,56] (Wandbreite). Grund: In Maple Falls steht
   das Haus (Maßstab 1,6) mit seinem 2 Pixel breiten Zier-Vorsprung auf dem Zaun mf4ZaunSeite
   (56, 36–37); der Kartenbau meldete eine Überlappung.
3. **cc5Seiteneingang:** Rahmen auf die Bildkante (Pixel enden bei x 51, y 152): hoch [8,8,48,64],
   Säule [3,8,14,152], Wand [12,62,48,98], Treppe [14,98,48,152]. Grund: Rahmen reichten bis x 54 und
   y 156 über leere Pixel; rechts ab x 48 steht in Cedar Creek die Bibliothek, der Kartenbau meldete
   Überlappung mit mf2Bibliothek bei (24, 13–18). Vermerk im Feld `geprueft`.

## Szenen (Kartenbau, alle „in Ordnung“)

cedar-creek-aussen(-samstag), crossroads-aussen(-gatter-offen), desert-springs-aussen(-meisterschaft),
erinnerung-london-strand, ironwood-aussen(-meisterschaft, -vermietet), jahrmarkt-festplatz,
kuerbishof-hof, lockport-aussen(-boot-an-land, -steg-offen), maple-falls-aussen,
port-delacroix-aussen(-musikhaus-neu), riverton-aussen(-nachspiel, -tische-kaputt,
-trainingszentrum, -unterschriften), silicon-bay-aussen, summit-city-aussen,
weg-ironwood-silicon-raststaette, weg-maple-cedar-landstrasse(-flohmarkt-leer, -gatter-offen,
-gatter-offen-leer), weg-riverton-ironwood-1(-graffiti), weg-silicon-delacroix-deich.
Geändert haben sich davon nur die Dateien mit skalierten Einträgen (feine Maske am Objekt):
cedar-creek, desert-springs (mf4Diner im Maßstab 1,2, **Akt einer anderen Sitzung**, nur über den
Katalogeintrag), maple-falls-aussen, port-delacroix. Varianten (`szenen/varianten/`) nicht gebaut.

Ausnahme: maple-falls-park und maple-falls-park-steg-neu melden „mf3BrettKlein überdeckt eine
Figur bei (3, 12)“. Das bestand schon vor dieser Arbeit (Probe auf beta) und hat mit den Einträgen
nichts zu tun.

## Obergrenzen der Zeichenwidersprüche (heldtiefe.obergrenzen.json)

| Karte | vorher | nachher |
| --- | --- | --- |
| cedar-creek-aussen, -samstag | 28 | 55 |
| kuerbishof-hof | 22 | 80 |
| lockport-aussen, -boot-an-land, -steg-offen | 29 | 61 |
| maple-falls-aussen | 83 | 155 |
| port-delacroix-aussen, -musikhaus-neu | 62 | 132 |
| weg-maple-cedar-landstrasse, -gatter-offen | 28 | 60 |

Gründe (Vergleich Stelle für Stelle gegen beta, gleiche Rechnung wie die App):

- **Neu begehbare Fläche:** cedar-creek 37 von 37 neuen Funden, lockport 32/32, port-delacroix
  70/70, weg-maple-cedar 32/32, kuerbishof 44/58 liegen auf Feldern, die vorher gesperrt waren
  (grobe Handmasken um Dach und Seiten). Jetzt kann der Held hinter Dächer und an Hauswände heran
  (Grundsatz: was begehbar aussieht, ist begehbar). In cedar-creek fielen dafür 10 alte Funde weg.
- **kuerbishof-hof, 14 Funde an vorher freier Stelle** (Spalte x 234, y 266–290, Feld 14/16–18
  zwischen Maisfeld und n1HofhausB, nördlich von n1Schild): Das Haus hat jetzt Sortierlinie 144
  (Fuß 304) statt der Regel der Maske (296); das Schild hat 296. Der Held steht hinter dem Schild und
  neben dem Haus, beide Bilder berühren sich nicht. Die App fällt auf den Fußpunkt zurück: Held unter
  dem Schild, das Haus deckt nichts von ihm (Spalte 0 der Hausmaske ist leer). Sichtbar richtig.
  Abhilfe wäre `sortierlinie` 304 an n1Schild (nicht in meiner Liste, deshalb nicht angefasst).
- **maple-falls-aussen, 72 Funde an einer Stelle** (Held x 890–898, y 538–558, Spielplatzecke
  Feld 55–56/33–34): pd6HausGruen (Maßstab 1,6, Versatz −16) steht am Kartenrand jenseits des
  Zauns; sein Bild ragt 3 Pixel in das Bild des Helden. Vorher sperrte die grobe Handmaske nur die
  unteren Reihen (Oberkante 564), der Held galt als „dahinter“; jetzt sperrt der Körper ab dem Dach
  (Oberkante 540), der Held steht „daneben“ und zugleich hinter Schaukel, Parkbank und Zaun mit
  kleinerer Tiefe. Rückfall Fußpunkt: Held unter Schaukel und Zaun, 3 Pixel Hausrand über ihm —
  sichtbar richtig. Rücken geht nicht (Bild endet genau am Kartenrand), ein `zuschnitt` würde die
  feine Maske am Objekt abschalten. Die Pipeline zählt hier 116, die App 155 (die App hält
  y 538–546 für frei, die Pipeline nicht); die Obergrenze folgt der App.
- Keine Karte ist gesunken außer durch die genannten Wegfälle in cedar-creek.

## Prüfergebnisse

- `konturkollision_tiefe`: 0 Befunde.
- `bauteilpruefung`: 0 unsichtbare Wandzellen (mit Bild), 9 Verdachtsfälle (wie vorher, keiner aus
  meiner Liste; für meine 38 Einträge 0), Zellen nur durch zu große Rahmen 5731 → 5715.
- durchlass 0 Befunde (Hinweise 33 → 35), figurensperre keine, ansprechziel 0 Befunde (29 Hinweise
  wie vorher), uebergaenge 3 Befunde (dieselben 3 wie auf beta: Belagwechsel desertSprings/
  wegIronwoodSilicon, Türbreite Musikhaus), tagesablauf 0, sichtbarkeit 0 offen, anwesenheit 0 offen.
- `SVGA_PRIVAT=… python -m pytest -q -k "not chaos" pipeline/tests`: 2247 bestanden, 25
  übersprungen.
- `ABENTEUER_SIMULATION=1 … test_abenteuer_simulation.py`: 4 bestanden.
- `node skripte/erzeuge-typen.mjs && npm run pruefen`: alle Tests bestanden (zuerst 1 Fehler
  heldtiefe.karten für maple-falls-aussen 155 > 116, behoben über die Obergrenze, siehe oben;
  danach src/abenteuer/oberwelt 91 Dateien grün).
- Fotos vorher/nachher an 6 Stellen (Schultreppe, grünes Haus am Spielplatz, Seiteneingang der
  Bibliothek, Werkstatt in Port Delacroix, Hofhaus mit Schild, Tür des Flohmarkthofs) nur lokal in
  `buch/arbeit/kontur-akt1/vorher` und `nachher` (Vergleichsbilder `vergleich-*.png`). Kein sichtbarer Unterschied und kein Fehler: Held vor der Tür, auf der Treppe, neben Haus und Kisten richtig gezeichnet; an der Spielplatzecke liegt der Hausrand wie vorher über dem Zaun.

## Offene Fälle

- n1Schild: `sortierlinie` 304 würde die 14 Funde im Kürbishof beseitigen (Eintrag einer anderen
  Liste).
- Maple-Falls-Spielplatzecke: nur durch Umbau der Szene (Haus oder Zaun versetzen) zu beheben.
- Die 9 Verdachtsfälle der bauteilpruefung und die Park-Befunde (mf3BrettKlein) bestehen auf beta.
