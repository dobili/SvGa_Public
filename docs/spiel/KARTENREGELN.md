# Regelwerk für Karten des Schach-Abenteuers

Stand: 9.11.2026. Abgeleitet aus allen Rückmeldungen des Autors zu den Kartenrunden 1 bis 3 (Wortlaut
in `docs/spiel/ENTSCHEIDUNGEN.md`). Gilt für jede Karte; der Kartenbauer prüft, was sich prüfen lässt
(markiert mit **[auto]**), den Rest die Bildprüfung. Ergänzungen kommen hierher, nicht in Einzelaufträge.

## 1. Grundsatz

Jede Karte muss als echter Ort glaubwürdig sein. Vor dem Bau steht das **Ortsprofil**
(`inhalte/abenteuer/ortsprofile.json`: Zweck, Epoche, Wohlstand, Stil, erlaubter Zustand, Nachbarschaft)
und eine ausführliche Szenenbeschreibung. Nur Bilder aus dem **Katalog** (`register/katalog.json` im
privaten Repository) werden verbaut; ihre Angaben steuern die Regeln.

## 2. Räume, Wände, Türen

1. Jeder Raum hat eine Funktion (Wohnen, Küche, Bad, Schlafen, Büro, Schule, Lager …). Möbel einer
   anderen Funktion gehören nicht hinein (keine Küchenzeile im Wohnzimmer, außer das Ortsprofil sagt
   „Einzimmerwohnung“). **[auto]** über `raumfunktion` im Katalog.
2. Jede Öffnung in einer Wand ist entweder eine Tür (Bild) oder ein bewusster Durchgang (Bogen,
   Türrahmen); keine nackten Lücken. Innerhalb einer Wohnung sind offene Durchgänge ohne Türbild
   erlaubt, wenn die Wand daneben sauber endet (Abschnitt 8); Außentüren und Türen zu fremden
   Räumen sind immer Türbilder. Ausgangstüren liegen auf der Wand, durch die man den Raum verlässt.
3. Nichts steht in einer Wand: Möbel stehen mit dem Fuß auf Boden vor der Wand. **[auto]**
4. Treppen führen in die richtige Richtung: vom Dachboden nach unten, vom Erdgeschoss nach oben;
   der Antritt ist frei. **[auto]** über `treppe` (auf/ab) im Katalog.
5. Fenster an Außenwänden; Gardinen hängen **vor** dem Fenster (gezeichnet darüber). **[auto]** über
   `befestigung: ueber` und Reihenfolge.
6. Wandschmuck überlappt nichts (Pinnwand nicht hinter Automat oder Maschine). **[auto]**

## 3. Möbel: Zustand, Stil, Wiederholung

1. Zustand passt zum Ort: kaputt oder verwittert nur, wo das Ortsprofil es erlaubt (Dachboden mit
   Gerümpel, Ghost Town, Turnhalle nach dem Sturm). **[auto]**
2. Ein Stil je Ort, passend zu Epoche und Wohlstand (Villa gehoben, Reihenhaus einfach). **[auto]**
3. Gleichartiges ist gleich groß und gleich gestaltet (alle Waschmaschinen gleich, Stuhlpaare gleich).
4. Blickfänge (Globus, Pokal, Ritterrüstung) sparsam und nur, wo sie hingehören; nicht jedes Bild
   überall. **[auto]** über `einzigartig` im Katalog: höchstens einmal je Ort.
5. Lieber weniger, dafür stimmig; aber nicht karg: bewohnte Räume haben Kleinkram und Spuren von Leben.
   Kleinkram steht auf Ablagen; am Boden nur, was dort hingehört (Schuhe, Skateboard, Hanteln,
   Kartons beim Umzug).

## 4. Beziehungen und Ausrichtung

1. Stühle stehen an Tischen, Sitzfläche zum Tisch; gleiche Stühle um einen Tisch. **[auto]**
2. Fernseher stehen auf einem Lowboard oder Fernsehtisch an der Wand (oder hängen an der Wand,
   dann ohne Möbel davor), nicht neben der Eingangstür; davor mit Abstand Sitzplätze mit Blick zu ihm.
   **[auto]** teilweise.
3. Was „auf“ etwas steht, steht ganz auf dessen Ablagefläche (Globus auf Pult, Pokal auf Anrichte,
   Brett auf Tisch), nie daneben, darüber oder schwebend. **[auto]** über `ablage` im Katalog.
4. Pflanzen und Stehlampen in Ecken, an Wänden, an Durchgängen oder direkt neben passenden Möbeln
   (Lampe neben Sessel oder Schreibtisch). **[auto]**
5. Möbel mit Vorderseite (Schubladen, Türen, Bildschirme, Geräte) zeigen in den Raum, nicht zur
   Wand; Sofas zeigen zu Fernseher oder Couchtisch. **[auto]** über `blick`.
6. Reihen (Waschmaschinen, Spinde, Regale) stehen lückenlos nebeneinander an einer Wand.
7. Nichts verdeckt eine Figur oder einen Auslöser. **[auto]**

## 5. Außen: Straßen, Wege, Grundstücke

1. Straßen und Wege laufen bis zum Kartenrand oder zu einem Ziel (Tür, Platz, Kreuzung), nie ins Leere.
   **[auto]**
2. In Städten liegen Gehwege beidseitig an Straßen, mit Bordstein auf beiden Seiten. In Dörfern,
   auf Höfen und über Land gibt es weiche Erdwege ohne Gehweg (Abschnitt 9).
3. Jedes Haus hat einen Weg von der Tür zur Straße oder zum Gehweg (Wohnblocks und Läden an einem
   Platz öffnen direkt auf den Platz); Wohnhäuser haben Vorgarten und
   Zaun oder Hecke um das Grundstück, je nach Ortsprofil. Häuser stehen an der Straße.
4. Nachbarschaft nach Ortsprofil: Wohnhäuser neben Wohnhäusern; Industrie oder Gewerbe nur, wo die
   Geschichte es sagt. Villa mit großem Garten.
5. Außen und innen passen zusammen: Größe, Stil und Wohlstand des Hauses draußen entsprechen den
   Innenkarten. Türbild passt zum Gebäude.
6. Hindernisse auf Wegen nur, wenn die Geschichte es will (Baumstümpfe stehen neben, nicht auf dem Weg).
7. Straßenmöbel: Laternen direkt an Weg oder Straße; Bänke am Weg, zum Weg gewandt (oder vom Weg weg
   zu einer Aussicht, dann direkt am Weg und mit etwas zu sehen); Bushaltestelle zur Straße;
   Blumenkästen parallel zum Weg, gern am Zaun oder an der Fassade, auch auf dem Gehweg wie
   beim Zeichner (Abschnitt 9), aber nie über die ganze Breite: Es bleibt immer mindestens eine Kachel
   zum Vorbeigehen frei; Mülleimer und Kästen nur mit erkennbarem
   Zweck (Stromkasten an der Ecke, Mülltonne am Haus).
8. Schilder: Wegweiser mit mehreren Richtungen nur an Kreuzungen; Schilder tragen erkennbaren,
   passenden Inhalt (keine Autobahntafel „SALE“ in der Kleinstadt); Text zum Betrachter oder zum Weg.

## 6. Natur und Wasser

1. Gras und Böden mit Abwechslung, keine sichtbare Wiederholung; keine unbegründeten Streifen oder
   Flächen ohne Textur. **[auto]** Varianten.
2. Bäume in Wohngebieten gepflanzt (Alleen in gleichem Abstand, Vorgärten, symmetrisch); in Wald und
   Wildnis natürlich in Gruppen. Flora abwechslungsreich (Bäume, Büsche, Blumen, Gräser, Steine).
3. Felder reichen bis zum Rand (wirken größer); Gerät am Feldrand oder an der Einfahrt, nicht mitten im
   Feld.
4. Gewässer: große Gewässer (Fluss, See, Meer) reichen bis zum Kartenrand; nur Teiche sind rundum
   geschlossen. Ufer mit Rand. **[auto]** Ränder.
5. Stege beginnen am Ufer und ragen ins Wasser; Brücken verbinden zwei Ufer.
6. Pflanzen und Gegenstände müssen als solche erkennbar sein (keine „grünen Säulen“).
7. Die Natur passt zur Landschaft (Befund des Autors, 2.12.2026). Im Nadelwald (Zedernpfad,
   Zedernwald, Pinewood Camp, Weg Crossroads–Pinewood, Geysirbecken), im Gebirge (Summit City,
   Bergstraße) und am Kiefernrand des Canyons stehen echte Nadelbäume mit Zweigspitzen (Gemini-Bilder
   in `moebel/natur.json` und die umgestellten Einträge `pw7…`, `wg4Zeder…`, `wc5Zeder…`,
   `…Kegelbaum`, `wds6Pinie…`, Feld `flora`), keine gekauften Kegelbäume. Ein Bild mit Graskreis
   (`untergrund: "gras"` oder `graskreis: true`) steht nur auf Gras, nicht auf Nadelstreu, Erde,
   Sand oder Pflaster; ohne Graskreis gibt es `ntLaubbaum`, `ntBirke`, `ntSteinWald`, `ntMoosstein`.
   Kakteen nur in Wüste und Hochebene, Sumpfzypressen nur im Bayou und im Delta, Palmen nicht im
   Norden. Unterholz im Wald: `ntFarn`, `ntHeidelbeere`, `ntSaemling`, `ntBaumstamm`. **[auto]**
   `pipeline/abenteuer/natur.py` (Dauertest „0 Befunde“ in `test_abenteuer_querschnitt.py`).
8. Felskanten gehen in den Boden über: Die Fläche oben auf einer Felskante und neben dem Ende eines
   Bands zeigt den Boden darüber oder daneben, keinen fremden Gras- oder Erdstreifen
   (`klippenbild._flaeche_nach_boden`, Befund des Autors 2.12.2026). Böden mit Rand (Erde, roter
   Sandsaum) zeigen an gewachsenem Fels keinen Grasrand (`bodenraster.randsichten` mit `fels`),
   Kopien des Nachbarbodens werden an der Feldgrenze gespiegelt (kein fremder Rand an der Kante),
   unter dem Fuß nie Wasser (`felsbahn._landquelle`), Treppen ohne Gras im Feld ohne Grasfuß
   (`felsfuss.ohne_grasfuss`). Die Seitenkante eines Plateaus zeigt oben den Boden des Plateaus
   (`klippenbild._hochboden`, Summit City). Restbefunde 2.12.2026.
9. Felswände laufen nicht gerade (Befund des Autors 2.12.2026, Zedernpfad): Eine gewachsene
   Felswand läuft schräg nach hinten und vorn, mit Nasen und Buchten; keine Wand läuft länger als
   8 Felder mit nur einer Reihe Spielraum am Fuß. Im Raster springt die Wand dafür je Spalte um eine
   oder zwei Reihen; das Bild zeichnet daraus eine schräge Wand statt einer Kacheltreppe
   (`felsbahn.py`), mit unruhiger Ober- und Unterkante und einem Felsbild aus Massen, Klüften,
   Lichtkanten und (grauer Fels) Moos in der Palette des Bogens (`felstextur.py`). Sprünge um drei
   und mehr Reihen bleiben Ecken mit Umriss (Vor- und Rücksprünge). Buchten einer schrägen Wand
   bekommen keine Treppe; Treppen nur in Lücken zwischen zwei Bändern (`klippe._durchgang`).
   Gebaute Höhen (Deich, Bahndamm, Stützmauer) dürfen gerade sein. Umlegen:
   `python -m pipeline.abenteuer.felsumlegen SZENE [FASSUNG …]` (Wege, Figuren, Auslöser, Laufwege,
   an die Wand gebundene Dinge wie Seil, Gleis, Wasserfall und die Kartenränder bleiben). **[auto]**
   `pipeline/abenteuer/felsgerade.py` (Dauertest mit Obergrenzen je Szene, die nur sinken).
   Auch die Hinterkante dicker Blöcke (Hochfläche mehrere Reihen tief) läuft schräg statt in
   Kachelstufen, ohne Strich an jeder Stufe (`felsdecke.py`, Diner-Riegel, Felsbogen, 2.12.2026).
10. Felswände sind plastisch (Befund des Autors 2.12.2026: „sieht aus wie die Assets eines
   Waldweges statt tatsächlicher Felsen“). Eine gewachsene Felswand liest sich als senkrechte Stufe
   mit Höhe, im Blick von schräg oben wie die Klippen in Pokémon und Stardew Valley: oben eine helle
   Abbruchkante mit dunklem Überhangschatten darunter; die Wand aus senkrechten Pfeilern mit
   gestapelten Blöcken, Klüften, Westseite hell und Ostseite dunkel (Licht von oben links), nach
   unten dunkler; schräge Abschnitte nach rechts steigend heller, fallend dunkler, harte Enden mit
   Seitenfläche; am Fuß Geröllkegel, die die Wand verschieden hoch verdecken, Brocken, Farn und Gras
   (Wüste und Canyon trocken), ein weicher Schlagschatten von etwa einem Feld. Grauer Fels trägt
   Moos auf Kante und Simsen, Canyonfels Schichten. Farben nur aus dem Bogen der Gegend
   (`felsplastik.py`, `felsfuss.py`; Raster und Kollision bleiben). **[auto]**
   `pipeline/tests/test_abenteuer_felsplastik.py`.
11. Naturböden gehen weich ineinander über (Restbefunde 2.12.2026: Pinewood Camp, Hütten-Lichtung,
   Leuchtturm): Wo Gras an Nadelstreu, Sand, Felsboden oder Sinter grenzt oder Nadelstreu an einen
   Erdweg, läuft die Grenze nicht auf den Kachelkanten, sondern geschwungen, mit runden Ecken und
   Grasbüscheln (`naturkante.py`, im Bild; Begehbarkeit bleibt bei den Feldern). Bodenvarianten
   (Sinter, Nadelstreu) liegen gestreut, nie in Reihen (`bodenraster.variantenwurf`).
12. Kleine Teiche sind rund (`randzug.teichrund`): ein geschlossener Teich bis 80 Felder rückt zur
   Ellipse; im Raster genügt ein Umriss in Stufen von 3, 5, 7, 7, 5, 3 Feldern.
13. Ortsausgang (Restbefunde 2.12.2026, Maple Falls): Der Gehweg endet vor dem Gras in einem Bogen,
   der Bordstein biegt zur Fahrbahn ein; der Stadtasphalt verblasst über zwei Felder in die
   Landstraße, mit ihm die Markierung (`stadtende.py`).
14. Geländer sperren (Restbefunde 2.12.2026): Brücken, Schleusentore und Bühnen mit `maske_fein`
   haben `kollision: true` und `ebene: "boden"`; die Maske sperrt nur Geländer und Kanten, das Deck
   bleibt begehbar und das Bild liegt flach unter den Figuren. Das gilt auch für schmale Stege und
   Brücken (2 bis 4 Kacheln breit, seit 2.12.2026 abends): Ankunft, Tippschritt, geführte Wege,
   Durchgang und Lauftests rechnen in Standkacheln (`oberwelt/standlage.ts`): Eine Kachel mit
   Geländerzelle zählt, wenn der Fußkörper (12 × 4) darauf frei steht; ein Schritt zur Nachbarkachel
   nur, wenn der Körper an der Grenze frei ist (nicht über das Geländer). Die Pipeline rechnet gleich
   (`durchgang.betretbare_kacheln`: Eingangsgang, Standorte). Eine Brücke, deren Fahrbahn man von
   der Seite betritt, lässt sie in der Maske über die Widerlager offen (`wr9EisenbrueckeHoch`).
   Das Geländer vorn an einem Deck (Steg, Brücke) sperrt bis höchstens 3 Pixel unter seine Oberkante
   (`bauteilregeln.gelaender_vorn`, Befund N2890, 3.12.2026): Mit nur dem schmalen Fuß stand der Held auf
   der unteren Bahn mit den Füßen im gezeichneten Geländer, das als Teilbereich über ihm liegt, und man
   sah nur seinen Kopf. Jetzt deckt das Geländer höchstens seine Füße; die Z-Prüfung meldet „Geländer
   deckt“ (`gelaendertiefe.gelaender_deckt`). Gleiches gilt für die Kante einer Bühne und den vorderen
   Handlauf einer Treppe (`ca7Buehne`, `gt27SaloonTreppe`). Die Eisenbrücke (`wr9EisenbrueckeHoch`)
   liegt mit `versatz` [0, 12] so, dass ihre Fahrbahn (Bildpixel 20 bis 44) auf den Brückenkacheln
   des Rasters liegt; vorher lief der Held auf den Kacheln unter der Fahrbahn im Fachwerk vorn.

## 7. Bilder (Katalog)

1. Nur ganze Gegenstände; Bauteile nur zusammen mit ihren Gegenstücken. **[auto]**
2. Schatten: die Fassung mit halbdurchsichtigem Schatten (`*_Black_Shadow_*`), nie den grauen
   Festschatten, der nur auf einem Boden passt. **[auto]**
3. Jedes Bild ist im Katalog beschrieben, bevor es verbaut wird.

## 7a. Maßstab und Laufzeiten (nach dem Vorbild Pokémon)

Wunsch des Autors (9.11.2026): Die Größenverhältnisse folgen den Pokémon-Spielen der Generationen 1
bis 3 (Rot/Blau, Gold/Silber/Kristall, Rubin/Saphir/Smaragd). Deren Karten sind aus den
Disassemblies genau bekannt (7a.1); ein Schritt ist dort eine Kachel von 16 Pixeln, wie bei uns.
Unser Held läuft 3,5 Kacheln je Sekunde, das Fahrrad 7; in Pokémon sind es 3,75 beim Gehen, 7,5 beim
Rennen oder Fahrrad (Gen 1 und 3) und bis 15 mit dem Mach-Rad (Gen 3). Die Pokémon-Kamera zeigt
10 × 9 Schritte (Game Boy) oder 15 × 10 (Game Boy Advance); unsere zeigt 8 × 15 (Hochformat) oder
17 × 8 (Querformat), also etwa gleich viel. Deshalb übernehmen wir die Maße fast eins zu eins.

### 7a.1 Quellen: Kartenmaße in Pokémon

Maße in Schritten (= Kacheln), Breite × Höhe. Gen 1 und 2 geben die Größe in Blöcken zu 2 × 2
Schritten an (hier umgerechnet), Gen 3 direkt in Schritten (Metatiles). Durchquerung: längere Seite
bei 3,75 Schritten je Sekunde, ohne Kämpfe und Umwege.

| Kartenart                     | Beispiele (Spiel, Kennung im Quellcode)                                                                                                     | Breite × Höhe                                                      | Durchquerung |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------ |
| Kleine Startstadt             | Rot: `PALLET_TOWN`, `LAVENDER_TOWN`; Kristall: `NEW_BARK_TOWN`; Smaragd: `LITTLEROOT_TOWN`, `OLDALE_TOWN`                                   | 20 × 18, 20 × 18, 20 × 20                                          | 5 s          |
| Mittlere Stadt                | Rot: `VIRIDIAN_CITY`, `PEWTER_CITY`; Kristall: `VIOLET_CITY`, `GOLDENROD_CITY`; Smaragd: `PETALBURG_CITY`                                   | 40 × 36, 40 × 36, 30 × 30                                          | 8–11 s       |
| Große Stadt                   | Rot: `CELADON_CITY`; Smaragd: `RUSTBORO_CITY`, `SLATEPORT_CITY`, `LILYCOVE_CITY`                                                            | 50 × 36, 40 × 60, 40 × 60, 80 × 40                                 | 13–21 s      |
| Kurze Route                   | Rot: `ROUTE_1`, `ROUTE_22`; Kristall: `ROUTE_31`; Smaragd: `ROUTE101`                                                                       | 20 × 36, 40 × 18, 40 × 18, 20 × 20                                 | 5–11 s       |
| Mittlere Route                | Rot: `ROUTE_2`, `ROUTE_3`; Kristall: `ROUTE_29`, `ROUTE_30`; Smaragd: `ROUTE102`, `ROUTE104`                                                | 20 × 72, 70 × 18, 60 × 18, 20 × 54, 50 × 20, 40 × 80               | 13–21 s      |
| Lange Route                   | Rot: `ROUTE_4`, `ROUTE_12`, `ROUTE_17`, `ROUTE_20`; Kristall: `ROUTE_32`; Smaragd: `ROUTE110`, `ROUTE119`                                   | 90 × 18, 20 × 108, 20 × 144, 100 × 18, 20 × 90, 40 × 100, 40 × 140 | 24–39 s      |
| Wohnhaus (Erdgeschoss)        | Rot: `REDS_HOUSE_1F`; Kristall: `PLAYERS_HOUSE_1F`; Smaragd: `LITTLEROOT_TOWN_BRENDANS_HOUSE_1F`                                            | 8 × 8, 10 × 8, 11 × 9                                              | 2–3 s        |
| Labor                         | Rot: `OAKS_LAB`; Kristall: `ELMS_LAB`                                                                                                       | 10 × 12                                                            | 3 s          |
| Pokécenter                    | Rot: `VIRIDIAN_POKECENTER`; Kristall: `CHERRYGROVE_POKECENTER_1F`; Smaragd: `POKEMON_CENTER_1F`                                             | 14 × 8, 10 × 8, 14 × 9                                             | 3–4 s        |
| Laden                         | Rot: `VIRIDIAN_MART`; Kristall: `CHERRYGROVE_MART`; Smaragd: `MART`                                                                         | 8 × 8, 12 × 8, 11 × 8                                              | 2–3 s        |
| Arena                         | Rot: `PEWTER_GYM`, `CERULEAN_GYM`; Kristall: `VIOLET_GYM`; Smaragd: `RUSTBORO_CITY_GYM`                                                     | 10 × 14, 10 × 16, 11 × 20                                          | 4–5 s        |
| Mehrstöckiges Gebäude (Etage) | Rot: `CELADON_MART_1F`, `SILPH_CO_1F`; Kristall: `GOLDENROD_DEPT_STORE_1F`, `SPROUT_TOWER_1F`; Smaragd: `LILYCOVE_CITY_DEPARTMENT_STORE_1F` | 20 × 8, 30 × 18, 16 × 8, 20 × 16, 18 × 8                           | 4–8 s        |
| Wald                          | Rot: `VIRIDIAN_FOREST`; Kristall: `ILEX_FOREST`; Smaragd: `PETALBURG_WOODS`                                                                 | 34 × 48, 30 × 54, 48 × 44                                          | 13–14 s      |
| Höhle (eine Etage)            | Rot: `MT_MOON_1F`, `ROCK_TUNNEL_1F`; Kristall: `UNION_CAVE_1F`; Smaragd: `GRANITE_CAVE_1F`, `RUSTURF_TUNNEL`                                | 40 × 36, 20 × 36, 42 × 15, 36 × 24                                 | 10–11 s      |

Quellen:

- Gen 1: [pret/pokered, `constants/map_constants.asm`](https://github.com/pret/pokered/blob/master/constants/map_constants.asm)
  (Breite und Höhe in Blöcken).
- Gen 2: [pret/pokecrystal, `constants/map_constants.asm`](https://github.com/pret/pokecrystal/blob/master/constants/map_constants.asm)
  (Kommentar im Makro: „width: in blocks“).
- Gen 3: [pret/pokeemerald, `data/layouts/layouts.json`](https://github.com/pret/pokeemerald/blob/master/data/layouts/layouts.json)
  (Breite und Höhe in Metatiles = Schritten).
- Gehen und Fahrrad Gen 1: [pret/pokered, `home/overworld.asm`](https://github.com/pret/pokered/blob/master/home/overworld.asm)
  (`wWalkCounter` = 8 Teilschritte je Schritt, `DoBikeSpeedup` verdoppelt).
- Gehen, Rennen, Rad Gen 3: [pret/pokeemerald, `src/event_object_movement.c`](https://github.com/pret/pokeemerald/blob/master/src/event_object_movement.c)
  (`sStepTimes`: 16 Bilder je Schritt beim Gehen, 8 beim Rennen und Surfen, 4 beim Mach-Rad mit
  Höchstgeschwindigkeit; bei etwa 60 Bildern je Sekunde 3,75, 7,5 und 15 Schritte je Sekunde).
- Gen 4 und 5 (Diamant/Perl, Schwarz/Weiß) setzen ihre Welt aus Kartenfeldern von je 32 × 32 Schritten
  zusammen ([DS Pokémon Hacking, Mapping](https://ds-pokemon-hacking.github.io/docs/generation-iv/guides/mapping));
  wie viele Felder eine Stadt oder Route belegt, ließ sich ohne Kartendaten nicht belegen. Diese
  Generationen fehlen deshalb in der Tabelle.

Lesart: Pokémon-Routen sind schmal und lang (20 Schritte breit, also etwa ein bis zwei Bildschirme)
oder breit und flach (18 bis 20 hoch). Städte sind zwei bis sechs Bildschirme groß. Innenräume
passen fast auf einen Bildschirm.

### 7a.2 Entscheidung des Autors: Pokémon mal 1,5 bis 2

Entschieden am 9.11.2026: Die Form folgt Pokémon (schmale, lange Wege; kompakte Städte; große
Städte in Vierteln; Räume auf etwa einem Bildschirm), die Größe ist aber draußen anderthalb- bis
doppelt so groß, weil bei uns keine Kämpfe im hohen Gras das Laufen unterbrechen. Räume sind etwa
anderthalbmal so groß wie bei Pokémon, weil die Möbel von LimeZu größer sind und Räume belebt
wirken sollen. Diese Werte gehen der Tabelle unten (Pokémon eins zu eins) vor:

| Kartenart                                       | Größe in Kacheln                                    | Durchquerung zu Fuß |
| ----------------------------------------------- | --------------------------------------------------- | ------------------- |
| Kleiner Ort (Maple Falls, Cedar Creek)          | 40–60 × 30–50 (bis 50 seit 10.11.2026, Regel 10.51) | 12–17 s             |
| Mittlere Stadt (Riverton, Ironwood)             | 60–80 × 50–60                                       | 17–23 s             |
| Große Stadt                                     | Viertel zu je 60–80 × 40–60                         | je 17–23 s          |
| Weg zwischen zwei Orten in Akt 1                | 2 Karten, zusammen 220–280 lang, 20–30 quer         | 65–80 s             |
| Weg ab Akt 2                                    | 2 Karten, zusammen 280–400 lang                     | 80–115 s            |
| Wohnraum, Erdgeschoss einer Wohnung             | 12–16 × 10–13; zwei Räume nebeneinander bis 20 × 13 | 4–6 s               |
| Öffentlicher Raum (Laden, Waschsalon, Clubraum) | 14–20 × 10–14                                       | 4–6 s               |
| Großer Saal (Bibliothek, Turnierhalle)          | 20–30 × 14–20                                       | 6–9 s               |
| Wald, Höhle                                     | 1,5 bis 2 mal die Pokémon-Werte unten               | –                   |

Die Regeln 1 bis 8 unten gelten mit diesen Größen weiter; Abstand der Entdeckungen höchstens etwa
15 Kacheln entlang des Hauptwegs.

### 7a.3 Pokémon eins zu eins (Grundlage)

Unsere Größen (Werte nach dem Vorbild Pokémon)

Bei 3,5 Kacheln je Sekunde dauert alles etwa 7 % länger als in Pokémon. Gemessen wird ohne Umwege
entlang des Hauptwegs.

| Kartenart                                                              | Größe in Kacheln (Breite × Höhe)                | Durchquerung zu Fuß | Bildschirme (Hochformat 8 × 15) |
| ---------------------------------------------------------------------- | ----------------------------------------------- | ------------------- | ------------------------------- |
| Kleiner Ort (Maple Falls, Cedar Creek)                                 | 20–30 × 18–24, als Randkarten höchstens 40 × 24 | 6–10 s              | 3–6                             |
| Mittlere Stadt (Riverton, Ironwood)                                    | 40 × 36 bis 40 × 40                             | 11–12 s             | 10–14                           |
| Große Stadt (Silicon Bay, Capital)                                     | 50 × 36 bis 80 × 40 oder 40 × 60                | 15–23 s             | 15–27                           |
| Kurzer Weg                                                             | 20 × 36 oder 40 × 18                            | 10–12 s             | 5–6                             |
| Mittlerer Weg                                                          | 20 × 54 bis 20 × 72, oder 50–70 × 18–20         | 15–21 s             | 9–12                            |
| Langer Weg                                                             | 20 × 90 bis 20 × 140, oder 90–100 × 18          | 26–40 s             | 15–23                           |
| Wohnraum (Erdgeschoss, Wohnung)                                        | 8–11 × 8–9                                      | 3 s                 | 1                               |
| Öffentlicher Raum (Laden, Café, Waschsalon)                            | 10–14 × 8–9                                     | 3–4 s               | 1–2                             |
| Clubraum, Arena                                                        | 10–11 × 14–20                                   | 4–6 s               | 2                               |
| Großer Saal, Etage eines Großbaus (Bibliothek, Kaufhaus, Turnierhalle) | 16–30 × 8–18                                    | 5–9 s               | 2–4                             |
| Wald                                                                   | 30–48 × 44–54                                   | 13–15 s             | 11–22                           |
| Höhle, Keller mit Gängen (eine Etage)                                  | 20–40 × 15–36                                   | 10–12 s             | 3–12                            |
| Feld, Weide auf einer Außenkarte                                       | größer als ein Bildschirm, bis zum Rand         | –                   | –                               |

Regeln:

1. **Ein Weg zwischen zwei Orten** ist eine Karte, höchstens zwei (wie Pokémon-Routen, die nur
   selten geteilt sind). Zwei Karten nur, wenn die Landschaft wechselt (Landstraße, dann Flussweg);
   zusammen höchstens die Größe eines langen Wegs. Die Länge wächst mit dem Akt: in Akt 1 kurze Wege,
   in Akt 2 mittlere, ab Akt 3 lange.
2. **Form:** Ein Weg ist schmal und lang (18 bis 20 Kacheln quer zur Laufrichtung, also etwa ein
   Hochformat-Bildschirm breit plus Rand) oder breit und flach. Er windet sich innerhalb dieses
   Streifens; quer gibt es Platz für Abzweige von 3 bis 8 Kacheln.
3. **Abzweigungen:** kurzer Weg mindestens eine, mittlerer zwei, langer drei bis vier. Jede endet
   an etwas: Fund, Aussicht, Figur, Tafel, Haus, Steg (Regel 9.6.2). Sackgassen ohne Ziel gibt es nicht.
4. **Entdeckungen:** je Bildschirm (etwa 8 × 15 Kacheln) entlang des Hauptwegs eine Sache zum
   Ansehen oder Mitnehmen (Fund, Statist, Tier, Schild, Aussicht); auf einem Weg dazu zwei bis vier
   Stationen nach W4 (Tafel, Gegner, Figur mit Weisheit, Fund). **[auto]** Abstand zwischen
   Auslösern, Figuren und Belebung höchstens etwa 15 Kacheln entlang des Hauptwegs.
5. **Innenräume:** aufgehoben durch 10.56 (Wunsch des Autors, 10.11.2026). Bisher hieß es:
   „Wohnräume passen auf einen Bildschirm; was mehr Platz braucht, bekommt Räume hinter Türen oder
   Etagen statt einer größeren Karte.“
6. **Städte** sind kompakt: Alles Wichtige eines kleinen Ortes ist in 10 Sekunden zu Fuß erreichbar,
   in einer großen Stadt in 20. Größere Städte bekommen Viertel als eigene Außenkarten statt einer
   Riesenkarte.
7. **Dichte:** Gebäude stehen eng, Wege sind 2 Kacheln breit, Straßen 2 bis 4; Freiflächen sind
   Plätze, Parks, Felder oder Wasser mit Inhalt (Regel 9.9).
8. **Fahrrad** (doppelt so schnell): lohnt sich erst ab mittleren Wegen; kurze Wege sind zu Fuß in
   gut 10 Sekunden durchquert.

**Abweichung vom vorigen Stand (9.11.2026, vormittags):** Dort standen Städte mit 90 bis 140 Kacheln
Breite, Räume mit 16 bis 25 und Wege mit 2 bis 3 Karten zu je 100 bis 150 Kacheln (1,5 bis 2,5
Minuten). Nach dem Vorbild Pokémon sind Städte etwa halb so groß, Räume deutlich kleiner und Wege
etwa so lang wie bisher eine Karte. Unsere heutigen Karten (Cedar Creek außen 44 × 24, Landstraße
34 × 22, Bibliothek 18 × 14, Wohnzimmer 22 × 14) liegen bei Außenkarten im Rahmen, bei Innenräumen
darüber.

## 8. Vorbild: Beispielräume des Zeichners

Abgeleitet aus den fertig eingerichteten Räumen, die LimeZu den Paketen beilegt (privates Repository,
`modern-interiors/6_Home_Designs/*/16x16/*preview*.png` mit `layer_*`: Generic Home, Wohnanlage
(Condominium) 1 und 2, japanisches Haus, Turnhalle 1 und 2, Eisdiele, TV-Studio, Schießstand, Museum
Eingang und Räume 1–4) und den zusammengesetzten Gebäuden aus Modern Exteriors (`*Example*`: Palast,
Bürohaus, Condo 6, Eisenwarenladen). Ganze Straßenszenen liegen den Außenpaketen nicht bei; für außen
gibt es deshalb nur Regeln zu Gebäuden. Kacheln = 16 Pixel; „Reihe“ zählt von oben.

### 8.1 Ebenen und Wände

1. **Zwei Ebenen:** Boden und Wände liegen allein auf Ebene 1; alles andere, auch Teppiche, Türen,
   Fenster und Wandschmuck, auf Ebene 2 (Eisdiele und TV-Studio haben eine dritte für Dinge auf
   Tresen und Licht). _Generic Home:_ `Layer_1` zeigt nur Dielen, Fliesen und Wände.
2. **Nordwand zwei Reihen Wandfläche** mit schmaler heller Kante oben; Seitenwände nur als schmale
   Kante mit Schattenkeil zum Boden. _Generic Home, Wohnanlage, Turnhalle._ (Passt zu 2. und zum
   Kartenbauer.)
3. **Innenwände zwischen zwei Räumen** bekommen auf der Südseite wieder zwei Reihen Wandfläche; der
   Raum darunter hat seine eigene „Nordwand“. _Generic Home:_ der Eingangsraum unten hat eine eigene
   Wandfläche mit zwei Schränken davor; _Museum Raum 2:_ jede Abteilung beginnt mit einer Wand.
4. **Durchgänge zwischen Räumen sind offene Lücken** von 1 bis 3 Kacheln Breite, durch die der
   Boden weiterläuft, ohne Türbild. Türbilder nur dort, wo eine Wohnung, ein Zimmer oder das Haus
   endet. _Generic Home:_ Flur links und rechts und der Gang nach unten offen, eine Tür nur oben;
   _Wohnanlage 2:_ vier Wohnungstüren nebeneinander. **Widerspruch zu 2.2** („keine nackten Lücken“):
   Beim Zeichner sind offene Durchgänge innerhalb einer Wohnung üblich; 2.2 bleibt unverändert.
5. **Türen** sitzen in der Wandfläche, ihre Unterkante auf der Bodenlinie; direkt davor auf der ersten
   Bodenreihe liegt eine Fußmatte, so breit wie die Tür. _Wohnanlage 2:_ jede der vier Türen mit
   eigener Matte; _Turnhalle 2:_ Matte vor dem Durchgang oben rechts. Ausgänge in der Südwand sind eine
   Lücke von 2–4 Kacheln, oft mit Matte davor oder dahinter (_Eisdiele_, _Generic Home_).
6. **Fenster** hängen in der Wandfläche, mittig über einem Möbel oder zwischen zwei Möbeln; Gardinen
   oder Rollos so breit wie das Fenster. _Turnhalle:_ großes Fenster über der Hantelecke;
   _japanisches Haus:_ zwei Schiebefenster je über einer Möbelgruppe; _TV-Studio:_ gestreifte Vorhänge
   links und rechts über den Hockern.

### 8.2 Anordnung und Abstände

1. **Möbel an die Wände, Mitte frei.** Große Stücke (Schrank, Kamin, Regal, Theke, Bett) stehen mit
   dem Rücken an einer Wand; die Raummitte bleibt als Lauffläche frei, mindestens 2 Kacheln breit von
   jedem Eingang aus. _Generic Home:_ Mitte 6 × 3 Kacheln frei; _Eisdiele:_ Gang 3 Kacheln breit von
   der Tür zur Theke; _Museum Raum 3:_ Mittelgang 2 Kacheln.
2. **Symmetrie an der Hauptwand:** Das wichtigste Stück steht mittig, gleiche Stücke links und rechts
   davon im gleichen Abstand. _Generic Home:_ Kamin mittig, je ein Sessel links und rechts, Abstand 0;
   die beiden Kleiderschränke unten spiegeln sich um die Tür. _Eisdiele:_ Speisekarte mittig, je ein
   Eisautomat und ein Herz-Schild links und rechts. _TV-Studio:_ Moderationstisch mittig, Lampen,
   Hocker und Vorhänge gespiegelt. _Museum Eingang:_ Vitrinen gespiegelt um den Eingang.
3. **Gruppen dicht, Gruppen untereinander mit Luft.** Was zusammengehört, steht ohne Lücke
   (Stühle direkt am Tisch, Sessel direkt neben dem Kamin, Hocker direkt an der Theke); zwischen zwei
   Gruppen liegt mindestens 1 Kachel Boden. _Eisdiele:_ Tisch 1 × 2 mit je zwei Stühlen links und
   rechts ohne Abstand, die beiden Gruppen 4 Kacheln auseinander. _Japanisches Haus:_ Sitzkissen direkt
   am niedrigen Tisch. _Schießstand:_ Hocker eine Reihe vor dem langen Tresen.
4. **Reihen gleicher Geräte** stehen in gleichem Abstand nebeneinander: _Turnhalle:_ zwei Laufbänder
   mit 1 Kachel Abstand, drei Boxsäcke in gleichem Abstand an der Nordwand; _Schießstand:_ vier
   Bahnen, je Monitor und Scheibe übereinander; _Museum Raum 1:_ drei Vitrinen mit je einem Lesepult
   rechts daneben.
5. **Blickrichtung:** Sitzende schauen zur Mitte der Gruppe (Stühle zum Tisch, Publikumsstühle im
   TV-Studio zum Moderationstisch, 3 Reihen davor). Sitzplätze vor einem Blickziel stehen 2–4 Kacheln
   entfernt. _TV-Studio:_ Zuschauerstühle 3 Reihen vor dem Tisch; _Generic Home:_ Teppich 1 Reihe vor
   dem Kamin, dahinter frei.
6. **Belegung:** Ebene 2 belegt (mit Teppichen und Wandschmuck, gemessen an allen Kacheln des Raums
   einschließlich Wände) bei Wohnräumen 39–54 % (Wohnanlage 39–41 %, Generic Home 46 %, japanisches
   Haus 54 %), bei Läden und Hallen 51–59 % (Eisdiele 58 %, Museum 52–59 %, Turnhalle 57 %), bei
   Studios und Fluren 33–41 % (TV-Studio 38 %, Schießstand 41 %, Museum Raum 1 33 %). Ohne Teppiche und
   Wandschmuck ist etwa ein Drittel der Bodenkacheln mit Möbeln belegt.

### 8.3 Pflanzen, Lampen, Wandschmuck

1. **Pflanzen** stehen an Durchgängen (je eine links und rechts), in Raumecken oder in Lücken
   zwischen Möbeln an der Wand; nie frei im Raum. _Generic Home:_ je eine Pflanze an den Fluren links
   und rechts, je eine in den unteren Ecken des Eingangs; _Wohnanlage 2:_ Pflanzen zwischen den Türen
   und in den Ecken unten; _japanisches Haus:_ zwei Bonsai rechts und links im Eingang. (Passt zu 4.4.)
2. **Lampen:** In Wohnräumen kleine Lampen auf Ablagen (Beistelltisch, Kommode) oder Wandleuchten an
   den Seitenwänden der Flure; Stehlampen kommen in keinem Beispiel vor. _Generic Home:_ Lampe mit
   Büchern auf dem Beistelltisch, Wandleuchten in beiden Fluren. _TV-Studio:_ Strahler als Reihe in der
   obersten Wandflächenreihe, Scheinwerfer auf Stativen in den Ecken.
3. **Wandschmuck** sitzt ganz in der Wandfläche, mittig über einem Möbel, zwischen zwei Möbeln oder in
   gleichen Abständen; Schilder mit Text gehören zur Funktion des Raums. _Museum Raum 1:_ Bilder mit
   Schildchen darunter und Lesetafeln dazwischen; _japanisches Haus:_ zwei Rollbilder links und rechts
   vom runden Fenster; _Eisdiele:_ Herz-Schilder und Löffel über den Automaten.

### 8.4 Teppiche, Stile, Kleinkram

1. **Teppiche** liegen rechteckig auf dem Raster, unter oder direkt vor einer Gruppe, nie unter
   Schränken an der Wand; sie ragen höchstens 1 Kachel über die Gruppe hinaus. _Generic Home:_ 2 × 2 vor
   dem Kamin, ein zweiter neben dem Etagenbett; _japanisches Haus:_ Tatami-Matten unter jeder
   Sitzgruppe, je 1 Kachel größer als der Tisch; _Turnhalle:_ Gummimatten unter den Gewichtsbänken.
2. **Eine Möbelserie je Raum:** gleiche Farbe und gleiches Material, Paare identisch. _Generic Home:_
   alles Holz in einem Ton, zwei gleiche Schränke, zwei gleiche Sessel; _Eisdiele:_ alles rosa-weiß;
   _TV-Studio:_ weiß-blau; _Museum:_ Vitrinen und Pulte aus derselben Serie. (Passt zu 3.2 und 3.3.)
3. **Kleinkram** liegt auf Ablagen (Bücher und Lampe auf dem Beistelltisch, Vase auf der Kommode,
   Becher auf der Theke), in Gruppen von 2–3 Stück. Am Boden nur, was dort hingehört und höchstens 1–2
   Stück je Wohnraum: _Generic Home:_ Hut und Skateboard vor dem Etagenbett (Kinderzimmer);
   _Turnhalle:_ Hanteln und Bälle neben den Geräten. **Ergänzung zu Prüfliste 2** („nichts liegt
   unpassend am Boden“): Der Zeichner legt wenige passende Dinge bewusst auf den Boden; die Regel bleibt.

### 8.5 Gebäude außen (Beispiele aus Modern Exteriors)

1. **Eingang mittig in der Fassade**, davor Stufen oder eine Treppe in Türbreite, die bis auf den
   Gehweg reicht. _Palast:_ Säulenportal mittig, Treppe 6 Kacheln breit, Laternenpfosten links und
   rechts der Treppe; _Bürohaus „G-Neric Corp“:_ Glastür mittig unter dem Firmenschild.
2. **Schild und Name über der Tür**, nicht daneben. _Bürohaus, Eisenwarenladen_ (Markise über den
   Schaufenstern).
3. **Bank direkt an der Fassade neben der Tür**, Sitzfläche zum Gehweg. _Condo 6:_ Bank zwischen
   Haustür und Garagentor.

### 8.6 Was der Kartenbauer prüfen könnte (Vorschlag für `kartenregeln.py`)

- **Belegung:** Anteil der Bodenkacheln unter Möbeln mit Kollision 20–45 %, darunter „karg“, darüber
  „vollgestellt“ (Messung wie 8.2.6).
- **Freier Gang:** von jedem Eingang ein Weg von 2 Kacheln Breite bis in die Raummitte (Breitensuche
  mit Abstandsprüfung).
- **Möbel an der Wand:** große Möbel (`art` schrank, regal, bett, theke, kamin) berühren mit der
  Rückseite eine Wand.
- **Gruppen:** Stühle und Hocker grenzen ohne Lücke an ihren Tisch (`zu`); zwischen zwei Gruppen
  mindestens 1 Kachel Boden.
- **Blickabstand:** Sofa und Sessel mit `zu` auf Fernseher oder Kamin stehen 2–4 Kacheln davor.
- **Matte vor Tür:** vor jeder Tür `an_wand` die Kachel darunter frei; Hinweis, wenn dort keine Matte
  liegt.
- **Wandschmuck mittig:** Bilder und Fenster über einem Möbel stehen mit ihrer Mitte höchstens
  4 Pixel neben dessen Mitte.
- **Teppich:** jeder Teppich überlappt eine Gruppe (Tisch, Sofa, Bett) oder liegt direkt davor und
  ragt höchstens 1 Kachel darüber hinaus; nie unter `art` schrank oder regal.
- **Paare gleich:** Stühle an einem Tisch und gespiegelte Paare an einer Wand benutzen dieselbe
  Möbelserie (gleicher Schlüssel bis auf die Blickrichtung).
- **Kleinkram am Boden:** Einträge mit `art` deko und Höhe 16 nur auf einer Ablage (`auf`), außer der
  Ort erlaubt Bodenkram (Kinderzimmer, Turnhalle).

Nur mit der Bildprüfung zu beurteilen: Symmetrie an der Hauptwand, ob Wandschmuck zur Funktion passt,
Stil einer Möbelserie.

## 9. Vorbild: Szenen aus dem Netz

Stand: 9.11.2026 (mittel-2). Abgeleitet aus den Beispielszenen, die LimeZu selbst mit seinen Paketen
zusammengesetzt hat (Verkaufsseiten auf itch.io). Spiele mit nachweislich verwendeter LimeZu-Grafik
fanden sich kaum: ein Steam-Titel mit Inhalten nur für Erwachsene (nicht verwendet), ein Spiel ohne
Nennung der Grafik (nicht verwendet). Die Szenen des Herstellers sind deshalb das Vorbild. Es werden
nur Regeln übernommen, keine Bilder; nichts davon liegt im Repository.

### 9.1 Quellen

| Kürzel | Seite                                                          | Bild (Link)                                                                                                | Inhalt                                                    |
| ------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| E1     | [Modern Exteriors](https://limezu.itch.io/modernexteriors)     | [Haus mit Garten](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi84ODI2NDUxLmdpZg==/original/srsSOL.gif)          | Einfamilienhaus, Zaun, Gehweg, Bushaltestelle             |
| E2     | Modern Exteriors                                               | [Straße mit Zebrastreifen](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi84NDQ0NjcwLmdpZg==/original/2NrZRf.gif) | Kreuzungsbereich, Bordstein, Ampel, Baumscheiben, Bänke   |
| E3     | Modern Exteriors                                               | [Wohnblocks und Parkplatz](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi83NzMxMTU1LmdpZg==/original/ZK4jma.gif) | Plattenplatz, Hauseingänge, Hecken mit Pollern, Parkreihe |
| E4     | Modern Exteriors                                               | [Spielplatz im Block](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi83NzMxMTU0LmdpZg==/original/1Wl0qu.gif)      | Park als Rasenfeld mit Baumreihe, Laternen                |
| E5     | Modern Exteriors                                               | [Einkaufszentrum](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi84NzA0NjM5LmdpZg==/original/NhCQ8G.gif)          | Vorplatz, Pflanzkübel, Einfahrt Tiefgarage, Ampel         |
| E6     | Modern Exteriors                                               | [Flohmarkt am Platz](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi83ODA1MzY0LmdpZg==/original/i4NAk%2F.gif)     | Pflasterplatz, Brunnen, Bänke, Laternen                   |
| E7     | Modern Exteriors                                               | [Kreuzung mit Ampel](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi83NzMxMTU2LmdpZg==/original/%2Bg7p3a.gif)     | Haltelinie, Zebrastreifen, Ampelmast an der Ecke          |
| E8     | Modern Exteriors                                               | [Steg im See](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi85NjMxNzg3LmdpZg==/original/RpT5UX.gif)              | Holzsteg, Pfähle, Boot                                    |
| E9     | Modern Exteriors                                               | [Wohnwagen am Waldrand](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi85OTEyMzE0LmdpZg==/original/%2B73hqN.gif)  | Lichtung, Pfade, Picknicktisch, Teich am Rand             |
| E10    | Modern Exteriors                                               | [Basketballplatz](https://img.itch.zone/aW1hZ2UvMTMyOTQyNi8xMDc5NzYyNy5naWY=/original/9jJhcs.gif)          | Sportplatz im Wald, Bänke, Flutlicht                      |
| F1     | [Modern Farm](https://limezu.itch.io/modernfarm)               | [Markt und Scheune](https://img.itch.zone/aW1hZ2UvMzM1NDAxNC8zMTY2ODQxNS5naWY=/original/pHbX0m.gif)        | Feldweg, Marktstände, Weide mit Zaun, Hundehütte          |
| F2     | Modern Farm                                                    | [Hof mit Gemüsegarten](https://img.itch.zone/aW1hZ2UvMzM1NDAxNC8zMTY2ODQxNC5naWY=/original/zutQCy.gif)     | Beete im Zaun, Hühnerstall, Traktor, Baumgruppen          |
| F3     | Modern Farm                                                    | [Bauernhaus im Wald](https://img.itch.zone/aW1hZ2UvMzM1NDAxNC8zMTY2ODQxMi5naWY=/original/D1nuDA.gif)       | Hofplatz, Brunnen, eingezäunte Felder                     |
| F4     | Modern Farm                                                    | [Feld, Palmen, Strand](https://img.itch.zone/aW1hZ2UvMzM1NDAxNC8zMTY2ODQxMS5naWY=/original/mgaZs5.gif)     | Feld mit Eckpfosten, Plantage, Strand und Meer            |
| F5     | Modern Farm                                                    | [Käserei und Silo](https://img.itch.zone/aW1hZ2UvMzM1NDAxNC8zMTY2ODQxMy5naWY=/original/fHV08S.gif)         | Teich mit Sandufer, Pferche                               |
| S1     | [Serene Village](https://limezu.itch.io/serenevillagerevamped) | [Dorf am Wasser](https://img.itch.zone/aW1nLzQ5ODA4NTAuZ2lm/original/edO3Z6.gif)                           | Häuser mit Zaun, Dorfstraße, Brücke, Steg, Strand, Teiche |

### 9.2 Straßen, Gehwege, Bordsteine (Stadt)

1. Eine Fahrbahn hat auf jeder Seite eine durchgehende Bordsteinkante, dahinter den Gehweg; die
   Kante läuft ohne Lücke bis zum Kartenrand oder bis zur Kreuzung. Beispiel: E2, beide Seiten der
   Straße. **[auto]** Kante neben jeder Fahrbahnkachel.
2. Fahrbahnen haben eine Mittellinie (gestrichelt), die an Kreuzungen und Zebrastreifen aussetzt.
   Beispiel: E2, E7.
3. Zebrastreifen liegen quer zur Fahrbahn, verbinden zwei Gehwege und haben an beiden Enden eine
   Ampel oder ein Schild am Bordstein. Beispiel: E2 (Ampel oben und unten), E7.
4. An Kreuzungen biegt der Bordstein um die Ecke; Ampelmasten stehen auf der Ecke des Gehwegs, nicht
   auf der Fahrbahn. Beispiel: E7.
5. Parkplätze liegen als markierte Buchten an der Fahrbahn, mit „P“ und Trennstrichen; der Gehweg
   bleibt davor frei. Beispiel: E3 (Parkreihe), E5.
6. Gehwege sind breiter als ein Feld (meist zwei bis vier), einheitlich gepflastert; Beläge wechseln
   nur an Grundstücks- oder Platzgrenzen. Beispiel: E1 (heller Plattenbelag vor dem Grundstück), E3.

### 9.3 Grundstücke und Häuser

1. Ein Wohngrundstück ist ringsum eingefasst (Zaun, Gitter oder Hecke), mit genau einer Pforte zur
   Straße; die Pforte hat zwei Pfosten und der Weg führt von ihr gerade zur Haustür. Beispiel: E1
   (Gitterzaun, Pforte unten links), S1 (Holzzaun mit Lücke vor der Tür).
2. Neben der Pforte, außerhalb des Zauns: Briefkasten; am Zaun entlang: Mülltonnen; beides auf der
   Grundstücksseite des Gehwegs, nie mitten darauf. Beispiel: E1 (Briefkasten links, Tonnen am Zaun),
   S1 (roter Briefkasten am Weg).
3. Links und rechts der Haustür stehen Blumenkästen oder Kübel, symmetrisch. Beispiel: S1 (alle
   Häuser), E3 (Bäume in Kübeln links und rechts der Eingänge).
4. In der Stadt öffnen Wohnblocks direkt auf den Gehweg oder Platz, mit Treppenstufen vor der Tür und
   je einer Laterne oder einem Kübel daneben; zwischen Blocks steht ein niedriges Gitter.
   Beispiel: E3.
5. Ein Garten ist belebt und gegliedert: Weg, Rasen, Beete, Spielzeug oder Gartenmöbel in Gruppen,
   nichts frei schwebend auf dem Weg. Beispiel: E1 (Sandkasten, Wippe, Trampolin je auf Rasen).
6. Ein Bauernhaus hat einen großen Hofplatz aus Erde vor Haus und Scheune; Fahrzeuge stehen am Rand
   des Hofplatzes, nahe Haus oder Scheune. Beispiel: F3 (Traktor neben dem Haus), F2.

### 9.4 Straßenmöbel und Schilder

1. Laternen stehen am äußeren Rand des Gehwegs (zur Fahrbahn) oder an Platzecken, in gleichem
   Abstand; nie mitten auf dem Weg. Beispiel: E1 (zwei Laternen an den Ecken), E6 (Laternen ringsum).
2. Straßenbäume stehen in Baumscheiben oder Kübeln am Bordstein, in gleichem Abstand. Beispiel: E2,
   E5 (Kübel links und rechts des Eingangs).
3. Bänke stehen neben Baumscheiben, Hecken oder einem Brunnen, mit der Sitzfläche zum Weg oder zum
   Brunnen; je zwei gegenüber, wenn es einen Mittelpunkt gibt. Beispiel: E2, E6 (Bänke um den Brunnen).
4. Die Bushaltestelle (Wartehäuschen) steht am Bordstein, mit dem Haltestellenschild daneben; die
   offene Seite zeigt zum Gehweg. Beispiel: E1.
5. Hydranten, Ampeln und Verkehrsschilder stehen auf dem Gehweg am Bordstein. Beispiel: E2.
6. Hecken mit Pollern trennen Gehweg und Parkplatz in einer geraden Reihe. Beispiel: E3, E4.
7. Wegweiser stehen dort, wo sich Wege teilen oder ein Weg beginnt (Brücke, Steg, Pforte), nicht
   frei in der Wiese. Beispiel: S1 (Schild an Brücke und Steg).

### 9.5 Plätze und Parks

1. Ein Platz hat einen Mittelpunkt (Brunnen, Denkmal) mit Bänken drumherum; Laternen säumen den
   Rand. Beispiel: E6.
2. Ein Stadtpark ist ein klar begrenztes Rasenfeld mit Kante; Bäume stehen als Reihe an seinem Rand,
   Spielgeräte innen mit Abstand zur Reihe. Beispiel: E4.
3. Sport- und Spielplätze haben einen eigenen Belag mit Linien; Bänke oder Tribünen stehen außen an
   den Längsseiten. Beispiel: E10.

### 9.6 Dorf, Feldwege und Höfe

1. Erdwege im Dorf und auf dem Hof haben unregelmäßige, weiche Ränder mit Grasbüscheln; sie werden
   vor Türen, Ständen und Toren breiter (Vorplatz). Stadtstraßen sind dagegen gerade. Beispiel: F1
   (Weg weitet sich vor Scheunentor und Marktständen), S1 (Dorfstraße gerade, Abzweige zu den Häusern).
2. Jeder Weg endet an einem Ziel (Tür, Tor, Steg, Brücke, Platz) oder am Kartenrand. Beispiel: S1
   (Wege enden an Pforten, Treppe in der Steinmauer, Brücke). Bestätigt 5.1.
3. Wo ein Weg eine Mauer oder einen Hang kreuzt, liegt eine Treppe; die Mauer läuft sonst geschlossen.
   Beispiel: S1 (Treppen in der Steinmauer oben).
4. Felder sind Rechtecke aus Ackerboden in einem eigenen Zaun mit Eckpfosten; mehrere Beete sind
   durch Grasstreifen getrennt; Vogelscheuche oder Sprenger stehen im Beet. Beispiel: F2, F3, F4.
5. Weiden und Pferche haben einen Holzzaun mit Tor; Tränke und Futtertrog stehen innen am Zaun.
   Beispiel: F1 (Kühe, Trog am unteren Zaun).
6. Marktstände stehen in einer Reihe mit der Front zum Weg; Kisten und Fässer gruppieren sich neben
   den Ständen. Beispiel: F1.
7. Kleine Dinge des Hofs (Holzstapel, Leiter am Baum, Brunnen, Hundehütte) stehen am Haus oder an
   Bäumen, nicht frei auf dem Hofplatz. Beispiel: F3 (Brunnen neben dem Haus, Leiter am Baum).

### 9.7 Wasser, Ufer, Stege, Brücken, Strand

1. Ufer haben immer eine Kante (Grasabbruch oder Sandstreifen) zwischen Land und Wasser; das Wasser
   reicht bei See und Meer bis zum Kartenrand. Beispiel: S1, F4. Bestätigt 6.4.
2. Teiche sind rundum geschlossen, mit hellem Rand (Sand oder Stein), und stehen in Gärten oder auf
   Weiden. Beispiel: S1 (zwei Teiche), F5.
3. Ein Strand ist ein Sandstreifen zwischen Gras und Wasser; seine Wasserkante ist gewellt, die
   Graskante gerade oder als kleine Stufe. Beispiel: F4, S1 (Badebucht).
4. Stege beginnen am Ufer, ragen gerade ins Wasser und stehen auf sichtbaren Pfählen; Boote liegen
   längs am Steg. Beispiel: E8, S1 (langer Steg zur Insel). Bestätigt 6.5.
5. Brücken liegen quer zur Wasserrinne, ihre Enden liegen auf beiden Ufern auf; die Bretter laufen
   quer zur Gehrichtung. Beispiel: S1 (Holzbrücke über den Kanal).
6. Steine, Felsen und Schilf stehen am Ufer und auf kleinen Inseln, nicht im offenen Wasser.
   Beispiel: S1.

### 9.8 Bäume und Flora

1. Wald und Waldrand sind dicht: Bäume überlappen in mehreren Reihen und schließen den Kartenrand ab.
   Beispiel: F3 (Nadelwald hinter dem Haus), S1 (Wald links), E9.
2. Zwischen Bereichen eines Hofs stehen Baumgruppen aus drei bis sechs Bäumen als Trenner, nicht
   einzelne Bäume in gleichem Abstand. Beispiel: F2 (Gruppe zwischen Scheune und Stall).
3. In der Stadt dagegen gepflanzt und geordnet: Kegelbäume als Reihe, Bäume in Kübeln, symmetrisch
   zu Eingängen. Beispiel: E3, E4. Bestätigt 6.2.
4. Obstbäume stehen beim Haus oder als Obstgarten in Reihen, mit Kiste oder Leiter. Beispiel: F2,
   F1 (Orangenbäume mit Kisten).
5. Kleinflora (Blumen, Pilze, Steine, Baumstümpfe) in Grüppchen von zwei bis fünf am Rand von Wegen,
   an Zäunen und unter Bäumen; nie auf dem Weg. Beispiel: S1, F3, E9.

### 9.9 Dichte

1. Szenen sind dicht belegt: Auf etwa jedem zweiten bis dritten Feld außerhalb der Wege steht etwas
   (Pflanze, Möbel, Gegenstand, Figur); freie Flächen sind Wege, Plätze, Rasen eines Parks oder
   Hofplatz. Beispiel: E1, F1, S1.
2. Freie Flächen haben trotzdem Belag mit Abwechslung (Grasbüschel, Blumen, Steinchen). Beispiel: S1,
   E9. Bestätigt 6.1.

### 9.10 Widersprüche zu bestehenden Regeln (nicht geändert)

1. **5.7 „Blumenkästen nie auf dem Gehweg“:** In E1 stehen Blumenkästen auf dem Gehweg direkt am
   Grundstückszaun, in E5 Pflanzkübel in Reihen auf dem Vorplatz. Beides lässt den Gehweg frei, weil
   sie an der Grundstücksgrenze bzw. auf einem breiten Platz stehen. Vorschlag zur Klärung: „nie
   mitten auf dem Gehweg; an Zaun oder Hauswand oder auf breiten Plätzen erlaubt.“
2. **5.3 „Jedes Haus hat einen Weg von der Tür zur Straße“:** Wohnblocks in E3 haben keinen eigenen
   Weg; die Tür öffnet direkt auf den gepflasterten Platz. Das passt zur Regel, wenn der Platz als
   Gehweg gilt.
3. **5.2 „Gehwege beidseitig an Straßen“:** In F1 und S1 (Dorf, Hof) haben Erdwege keine Gehwege und
   keine Kanten; die Regel gilt nur für Stadtstraßen.

## 10. Regeln aus der Rückmeldung des Autors zu Runde 4 (9.11.2026)

Der Autor hat alle 14 Karten von Akt 1 angesehen. Die Fehler kamen immer wieder; deshalb gelten sie
jetzt als Regeln für alle Karten. Die Bildprüfung geht diese Liste Punkt für Punkt durch. Was das
Werkzeug erledigt, steht dabei; daran arbeiten die Helfer nicht vorbei.

### 10.1 Zeichnung (Werkzeug, Haupt-Chat)

1. **Ränder durchgehend.** Wege, Ufer und Beläge haben überall ihre Randkacheln, auch an inneren
   Ecken und schrägen Anschlüssen; kein blaues oder erdiges Feld stößt ohne Rand an Gras.
   Bleibt in einem natürlichen Ufer trotz Glättung eine Ecke stehen (Bucht, Stufe über drei Felder),
   rundet das Szenenfeld `"ufer_rund": [[x, y, Breite, Höhe]]` nur diese Stelle nach; `"boden_glatt"`
   (gleiches Format) nimmt Tonflecken und Krume aus einem schmalen Weg, wo sie als eckige Flicken
   auffallen. Raster und Kollision bleiben gleich (Cedar Creek, Zedernwald, 23.12.2026).
   Berührt ein Weg zwischen zwei Wiesen nur kurz das Wasser, liegt an einer solchen Stelle ein
   Grasstreifen dazwischen, keine Erdzacke (`uferweg.py`; `treppenrand` meldet Stellen ohne `ufer_rund`).
2. **Bis an den Kartenrand.** Wege, Flüsse, Zäune und Gleise, die die Karte verlassen, sind bis in
   die letzte Spalte oder Reihe gezeichnet.
3. **Übergänge zwischen Belägen ohne Grasnaht.** Trampelpfad an Pflaster, Erde an Asphalt: Der
   Rand eines Belags (die abgerundete Graskante) gibt es nur zum Gras hin, nie zwischen zwei
   Belägen.
4. **Wasser lebt.** Wasser bekommt Struktur (Wellen, Glanz, Varianten), keine einfarbige Fläche.
5. **Kein grauer Schleier.** Möbel mit dem deckenden grauen Schatten von LimeZu bekommen den
   durchscheinenden Schatten (Black_Shadow-Fassung oder `werkzeuge/schatten.py`); die Bildprüfung
   meldet jeden grauen Festschatten.
6. **Brücken und Stege sind Bauwerke.** Unter einer Brücke läuft das Wasser mit Ufer weiter; die
   Brücke selbst ist ein Bild (Bohlen, Geländer, Pfosten), keine Bodenfläche aus Dielen auf Gras.
   Weil kein gekauftes Paket Brücken hat, gibt es eigene aus LimeZus Texturen im privaten
   Repository: `spiel/eigene/bruecke_fuss_quer_L.png` und `_laengs_L` (Fußgängerbrücke, 2 Kacheln
   breit, mit Geländer), `bruecke_strasse_quer_L` und `_laengs_L` (Straßenbrücke, 3 Kacheln breit,
   Steinbrüstung), `bruecke_strasse_gehweg_quer_L` und `_laengs_L` (mit Gehweg auf beiden Seiten, 5 Kacheln
   breit; Straßen mit Gehwegen nehmen diese, damit die Gehwege nicht am Wasser enden), L = 2 bis 10 Kacheln (`werkzeuge/bruecken.py`). Stege an Ufern bleiben aus den
   Camping-Teilen (`Pier_*`). Schleusen bekommen Tore statt Brücken: `schleusentor_laengs_L` und
   `_quer_L` (Stemmtor mit Laufsteg, begehbar wie eine Brücke), dazu `schleuse_balken` am Ufer
   (`werkzeuge/schleuse.py`). Kai, Schleusenkammer, Wasserloch im Steinbruch und Becken in der
   Stadt haben kein Grasufer, sondern eine Steinkante: in der Szene `"ufer": "stein"`
   (`werkzeuge/wasser_stein.py`, Boden `wasser_stein`); es gilt dann für alles Wasser der Karte.
   Heiße Quellen (Geysirbecken) haben statt Gras einen Sinterrand: `"ufer": "sinter"` (Bildwunsch
   `bildwuensche/wasser_sinter.py`, Boden `wasser_sinter`, Runde 9): heller Sinterwulst, oranger Saum,
   flaches türkises Wasser, gewellt.
   Flüsse im roten Sand (Canyon) haben ein Sandufer: `"ufer": "rot"` (Bildwunsch
   `bildwuensche/wasser_rot.py`, Boden `wasser_rot`, 11.11.2026), mit Schrägkacheln für Schleifen.
   Eine Schlucht braucht eine hohe Wand: `"kante": "klippe"` mit `"klippenhoehe": 5` (Kante,
   dreimal Wand, Fuß; ohne Angabe drei Reihen), darunter ein dunklerer Boden als auf der Hochfläche.
   Roter Sand an Gras bekommt als Saum den Boden `sandRotRand` (`bildwuensche/sand_rot_gras.py`);
   wandert die Grenze je Reihe um eine Spalte, wird sie eine schräge Linie statt einer Treppe.
   Ein Erdweg im roten Sand ist der Boden `erdeRot` (Bild `weg_rot.png`): Er zeigt seinen Rand
   auch am Sand (`rand_gegen` in materialien.json) und biegt über Schrägkacheln; der Canyonboden
   ist `felsbodenRotDunkel`. Das Ufer `rot` zeichnet diesen dunklen Boden als Ufer, sonst stehen
   an jeder Schräge helle Dreiecke im Fels.
   Pfützen im Stollen sind Möbel (`pfuetze_fels_klein`, `_gross`), kein Wasser.

### 10.2 Türen und Durchgänge

7. **Ausgänge haben Türen.** Wo ein Raum ins Freie oder in ein anderes Gebäude führt, steht eine
   Tür (Bild aus dem Katalog), keine Lücke in der Wand. Offene Durchgänge innerhalb einer Wohnung
   bleiben erlaubt (Abschnitt 9.10).
8. **Fußmatten liegen direkt vor der Tür**, innen auf dem ersten Feld vor der Schwelle.
9. **Außen passen Tür und Fassade.** Eine Tür ersetzt nie ein gezeichnetes Fenster der Fassade; das
   Gebäudebild muss eine Türstelle haben oder eine Fassung mit Tür sein. Laternen, Stufen und Schilder
   am Eingang stehen symmetrisch zur Tür.

### 10.3 Möbel: Bild passt zur Stelle

10. **Wandbilder hängen auf Wandhöhe.** Schwarze Bretter, Tafeln und Bilder sitzen mit ihrer
    Oberkante deutlich unter der Wandkrone (mindestens 4 Pixel Abstand), nie bündig an der Decke.
11. **Was auf einem Tisch steht, steht auf der Platte.** Die Unterkante des Gegenstands liegt auf der
    Tischplatte, nicht darüber (schwebende Statue) und nicht auf der Zarge.
12. **Tische für Aufbauten sind leer.** Wer etwas auf einen Tisch stellt (Schachbrett, Lampe),
    nimmt ein Tischbild ohne eigenen Inhalt; kein Brett auf einem Buch, keine Lampe auf einem
    Bücherstapel.
13. **Kleine Dinge gehören auf Möbel.** Globus, Lampe für den Tisch, Fernseher mit Standfuß, Radio
    und Pflanzen im Topf in Tischgröße stehen auf Tisch, Kommode oder Anrichte. Fernseher an der Wand
    nur als Wandfernseher (Bild ohne Fuß).
14. **Küchenzeilen sind zusammenhängend.** Arbeitsplatten, Herd und Spüle bilden eine lückenlose
    Zeile; über und hinter dem Herd hängt nichts Brennbares (kein Bild, kein Regal mit Büchern).
15. **Fenster bleiben frei.** Hohe Möbel (Schränke, Regale, Hochschränke) stehen nicht vor
    Fenstern; niedrige Möbel (Arbeitsplatte, Sofa) dürfen darunter, wenn das Bild sie niedriger als
    die Fensterbank zeigt.
16. **Treppen an der Wand.** Treppen lehnen an einer Wand oder liegen in einer Wandnische;
    freistehend nur mit Geländer auf beiden Seiten und einem Grund im Bühnenbild. Eine Bodentreppe
    zum Dachboden ist eine Luke mit Leiter oder schmaler Stiege, keine Verandatreppe.
17. **Sitzbänke schauen zu dem, was man ansieht**: zum Weg, zum Platz, zum Spielfeld, zum Wasser.
    Wartehäuschen und Bank der Bushaltestelle öffnen sich zur Straße.
18. **Kisten auf dem Boden brauchen einen Grund** in der Geschichte (Einzug, Lager); sonst stehen sie
    nicht herum.

### 10.4 Außen

19. **Straßenlaternen stehen am Straßenrand** (auf dem Gehweg oder direkt daneben), eine Bauart je
    Straßenabschnitt; Lampen in Parks nur an Wegen.
20. **Bäume abwechseln.** Nebeneinander stehende Bäume nutzen mindestens zwei Arten oder gespiegelte
    Fassungen; keine Allee aus lauter gleichen Bildern.
21. **Spielplätze sind eingezäunt**, mit Sand unter Schaukel und Klettergerüst, einem ausgetretenen
    Pfad zum Eingang und Bänken für Eltern mit Blick auf die Geräte.
22. **Spielfelder sind ganz**: Rand oder Linie um den Platz, zwei Körbe beim Basketball, Bank mit Blick
    zum Feld.
23. **Natürliches Wasser ist nicht gerade.** Bäche und Flüsse winden sich, Teiche sind rund oder
    unregelmäßig; Gerade nur bei Kanal, Becken oder Graben mit Mauer. Wasserfälle brauchen Felsen
    oder eine Geländestufe, aus der sie kommen.
24. **Boote liegen längs** zum Ufer oder am Steg, festgemacht; an einem Steg dürfen mehrere liegen.
25. **Buden, Hütten und Stände stehen am Weg** mit der Tür oder Theke zum Weg; vor einer Tür, die
    oft benutzt wird, führt ein Trampelpfad hin.
26. **Schilder haben einen Grund und einen Ort.** Wegweiser zeigen nur die Richtungen, die es an der
    Kreuzung gibt; Schilder stehen am Wegrand, nie mitten auf dem Weg. Ein Schild ohne Aufgabe in der
    Geschichte fällt weg.
    **Sprache** (RO53.6, 24.11.2026): Orts- und Geschäftsnamen englisch, auch Werbung und
    Alltagsschilder der Welt („FOR SALE“), denn das Spiel liegt in Amerika; Port Delacroix darf
    französisch heißen. Hinweise des Spiels deutsch: Sperren, Plakate zu Ereignissen der Geschichte,
    Lehrsätze, Fahrplan, Wegweiser zu einem Questziel. Der Erzähler gibt Aufschriften im Dialog auf
    Deutsch wieder. Prüfung: `python -m pipeline.abenteuer.schildsprache --privat PRIVAT`.
27. **Zäune sind geschlossen oder haben Enden.** Jede Lücke endet an Pfosten; Tore sitzen auf
    derselben Linie wie der Zaun.
28. **Straßen enden sinnvoll**: Wendehammer, Platz oder Übergang auf einen Weg mit Pfosten, nie
    abgeschnitten.
29. **Sperren sind dicht.** Eine Sperre auf einem Weg (Stämme, Zaun, Wasser) lässt sich nicht
    umgehen: Wald, Felsen oder Wasser schließen links und rechts bis an den Kartenrand oder an eine
    andere Sperre. Unsichtbare Wände gibt es nicht. Die Sperre sieht nach ihrem Grund aus
    (umgestürzte Bäume nach einem Sturm, nicht gesägte Stämme, wenn es Sturm war).

### 10.5 Räume nach ihrem Zweck

30. **Ein Raum hat alles, was sein Zweck verlangt, in der passenden Größe.** Vor dem Bühnenbild steht
    eine Liste: Was gehört in diesen Raum, in welcher Zahl? Beispiele:
    - Diner: Gastraum mit Sitznischen und Tischen, Theke mit Hockern, Kasse hinter der Theke zum
      Gast hin, Durchreiche; abgetrennte Großküche (mehrere Herde, Grill, Fritteuse, Arbeitstische
      aus Stahl, Kühlung), Lager, Toiletten.
    - Bibliothek: Regalreihen mit Gängen, Lesetische mit Lampen, Ausleihtheke.
    - Archiv: dichte Regalreihen, Kisten sortiert und beschriftet, Arbeitsplatz in einer Ecke.
    - Werkstatt: Werkbänke, Maschinen, Material, Werkzeugwand; die Mitte ist Arbeitsfläche mit
      etwas darauf (Werkstück, Böcke).
31. **Möbel gehören zu einer Gruppe.** Ein Regal zwischen zwei Werkbänken gehört zu einer davon
    (näher dran, gleiche Achse); nichts steht allein genau in der Mitte zwischen zwei Gruppen.

### 10.6 Zusammenhang draußen (zweite Rückmeldung des Autors, 9.11.2026, mit Prüfung im Werkzeug)

32. **Was zusammenhängt, ist durchgehend.** Flüsse, Bäche, Wege, Straßen, Gleise und Zäune haben keine
    Unterbrechung: Ein Bach endet nur am Kartenrand, in einem See oder an einer Quelle mit Felsen;
    ein Weg führt zu einem Kartenrand, einer Tür, einem Steg, einem Auslöser oder einem anderen
    Belag. Prüfung: `pipeline/abenteuer/zusammenhang.py` im Kartenbauer („Bach endet“, „führt
    nirgendwohin“).
33. **Mindestbreiten.** Straße mindestens 3 Kacheln (zwei Spuren), Weg und Trampelpfad mindestens
    2 Kacheln, auch kurze Zugänge: Einen Weg von einer Kachel Breite kann LimeZus Randsatz nicht
    zeichnen. Prüfung: „zu schmal“.
34. **Gleichmäßige Breite.** Straßen und Wege werden von Feld zu Feld höchstens eine Kachel breiter
    oder schmaler, Flüsse höchstens zwei; ein Wendehammer oder Platz wird über mehrere Felder
    angelegt, nicht als Sprung. Teiche und Seen sind frei. Prüfung: „sprunghaft“.
35. **Zäune ohne Lücke.** Eine Lücke in einer Zaunreihe ist ein Tor oder Durchgang und endet auf
    beiden Seiten an einem End- oder Eckstück; kein Zaunteil sitzt ein paar Pixel höher oder tiefer
    als sein Nachbar. Prüfung: „Zaunlücke“, „versetzt“.
36. **Randspur auf der Zeichnung.** Nach dem Zeichnen zieht `pipeline/abenteuer/randspur.py` jeden
    Rand von Wasser und Erdwegen nach: Wo Wasser oder Weg an Gras oder Hecke grenzt, muss die
    gezeichnete Kachel dort ihren Rand zeigen, an inneren Ecken die Innenecke. Unter Holzbrücken
    läuft das Wasser ohne Ufer weiter. Befund: „Randlücke“.

### 10.7 Drei Varianten je Karte (Wunsch des Autors, 9.11.2026)

37. **Jede Karte entsteht in drei Varianten**, damit der Autor die beste wählt und dazu Hinweise
    gibt. Gleich in allen dreien: Größe, Wände, Türen, Fenster, Übergänge mit ihren Feldern,
    Auslöser und Figuren mit Namen (ihre Felder dürfen sich nur ändern, wenn sie kein Übergang sind
    und ihr Gegenstand mitwandert), alles, was die Geschichte verlangt (Ortsdokument, 12/13/14).
    Verschieden: Anordnung, Wahl der Möbelserie und Bilder, Deko, Dichte (eine schlichtere, eine
    reichere), draußen Verlauf von Wegen und Bächen innerhalb ihrer festen Enden, Bäume, Beete,
    Kleinkram, Häuser und Gärten ohne Rolle in der Geschichte (anderes Hausmodell, andere Farbe).
    Ein anderer Teppich oder eine andere Lampe allein macht noch keine Variante: Der Autor soll auf den
    ersten Blick drei verschiedene Räume sehen. Ebenso wenig genügt Spiegeln oder Umstellen derselben
    Möbel. Der Kartenbauer meldet es (`varianten.py`, seit der Nacht 9./10.11.2026), wenn die Hälfte
    der Möbel von B oder C auf denselben Feldern steht wie in A, oder wenn neun Zehntel dieselben
    Möbel sind und Boden und Wand gleich bleiben. Draußen heißt das: andere Häuser und Gebäudemodelle,
    andere Plätze (Park statt Parkplatz, Markt statt Wiese), andere Beläge; drinnen: anderer Boden
    oder andere Wand, andere Möbelserie, andere Raumaufteilung. Jede Variante besteht alle Prüfungen
    für sich. Ablage: Variante A ist die Szene in
    `inhalte/abenteuer/szenen/`, B und C liegen in `inhalte/abenteuer/szenen/varianten/` (siehe
    README dort). Nach der Wahl des Autors wird die gewählte Variante zur Szene, die anderen bleiben
    zum Nachschlagen.

### 10.8 Regeln aus der Rückmeldung zu den Varianten (9.11.2026, abends)

38. **Türen in der Südwand ragen nicht über die Wand.** Ein Türbild in der unteren Wand ist so hoch
    wie die Wand selbst; dafür gibt es eigene niedrige Türen (`spiel/eigene/tuer_sued_*.png`).
39. **Innenwände haben eine Wandfläche.** Eine waagerechte Wand im Raum (Küche zu Gastraum, WC,
    Lager) ist wie die Nordwand drei Reihen hoch (Krone und zwei Reihen Fläche), damit man sie als
    Wand sieht und nicht nur von oben. Senkrechte Innenwände bleiben eine Kachel breit. Durchreichen
    und Türen sitzen in der Fläche. Prüfung: „Wand ohne Wandfläche“.
40. **Möbel gehören zusammen, wie man sie benutzt.** Barhocker stehen direkt an der Theke, Tische
    stehen zwischen den Stühlen, die zu ihnen gehören, Geräte (Kaffeemaschine, Mixer, Kasse) stehen
    mit `auf` auf der Arbeitsfläche, nicht davor; eine Kasse zeigt zum Gast. Ungenutzte Fläche hat
    eine Aufgabe (Laufweg, Wartebereich) oder wird genutzt.
41. **Keine Engstellen.** Wo ein Weg oder Bach um eine Reihe versetzt weiterläuft, überlappen die
    beiden Stücke in voller Breite; sonst wirkt er dort wie abgeschnürt oder unterbrochen. Prüfung:
    „Engstelle“.
42. **Gleise enden an einem Prellbock** (`spiel/eigene/prellbock.png`), nie an einem Schild im Nichts.
43. **Keine zwei gleichen Einzelmöbel im selben Raum**, außer Serien, die so gedacht sind (Stühle,
    Regalreihen, Waschmaschinen, Hocker).
44. **Bauteile sitzen nahtlos.** Stegplanken ohne Wasserlinie dazwischen, Treppen und Anbauten
    bündig am Gebäude (keine Graslinie), jede Stegplatte über Wasser hat Pfosten, Ecken eines Zauns
    verbinden beide Seiten.
45. **Wasserfälle nur mit Fels oder Geländestufe.** Ohne Berg, Klippe oder Felswand im Bild gibt es
    keinen Wasserfall; ein Bach kommt dann vom Kartenrand oder aus einer Quelle zwischen Steinen.
    Die Felswand ist ein Klippenband (`"kante": "klippe"`, für grauen Stein mit Moos
    `"fels": "grau"`), das bis zum Kartenrand läuft oder als Seitenkante nach hinten abbiegt
    (10.74); der Wasserfall (`mf12WasserfallBand`) füllt nur eine Lücke von zwei Feldern darin,
    darüber kommt der Bach an die Kante. Felsblöcke, die neben dem Wasser auf Gras enden, gehen
    nicht (Stadtpark, Rückmeldung des Autors 16.11.2026).
46. **Bibliotheken zeigen Bücher an allen Wänden:** Regalreihen im Raum und an den Seitenwänden
    Regale in Seitenansicht, wo der Katalog sie hat.
47. **Straßen enden sichtbar.** Am Kartenrand läuft die Straße samt Gehweg bis in die letzte Spalte;
    endet sie in der Karte, dann mit Gehweg rundherum oder einem Übergang auf einen Weg.
48. **Zeichen der Geschichte sind lesbar.** Sperren und Hinweise, die der Spieler verstehen muss,
    tragen Schrift oder ein eindeutiges Bild (eigene Schilder über `werkzeuge/schilder.py`).
49. **Höhen sind zu sehen.** Was im Ort höher liegt (Bahndamm, Deich, Bruchkante, Böschung),
    bekommt eine sichtbare Stufe: `#`-Reihen über einem Boden mit `"wand": "damm"` (Grashang mit
    Erde und Steinen am Fuß, `werkzeuge/damm.py`) oder `"wand": "fels"` (Felswand). Beide gehen
    draußen zusammen mit `wandart`: Der Rand zeigt dann den Boden dahinter, nur `#` über einem
    Boden wird Hang. Ein Gleis „auf dem Damm“ flach auf der Wiese reicht nicht (Bahndamm, Nacht
    9./10.11.2026).
50. **Große `#`-Flächen sind kein Boden.** Ein Feld `#` ohne Boden darunter zeichnet der
    Kartenbauer als Krone (Fels, Damm) oder als Wandkrone. Ein großer Block davon wirkt wie flacher
    Boden in Felsfarbe, so in Stollen, auf Felsnasen und hinter Fassaden (Gegenprüfungen der Nacht
    9./10.11.2026). Deshalb: in Stollen und Höhlen nur einen Rand von einer Kachel `#` um die Gänge,
    alles dahinter `" "` (dunkel). Draußen hinter Häuserzeilen eine zweite Reihe Häuser, Dächer oder
    Gärten statt `#`. Über einem Abgrund den Grund zeigen (Canyon: `sandRot` unten, Felswand mit
    Fläche davor).

### 10.9 Städte und Routen nach der Revision von Akt 2 bis 4 (Rückmeldung des Autors, 10.11.2026, morgens)

Der Autor: Die Städte haben zu wenige Gebäude, gemessen an den Pokémon-Städten. Nicht alle Gebäude
müssen begehbar sein, sie sollen Größe und Abwechslung zeigen. Die Routen sehen echt aus, aber
auf jeder soll etwas passieren, das man entdecken kann. Die Geschichten dazu stehen in
`docs/spiel/15_Routen_Ereignisse.md` und werden auf den Karten sichtbar.

51. **Städte wirken groß.** Jede Außenkarte einer Stadt (`<ort>.aussen` oder `"viertel": true`)
    hat je nach Ortsgröße (`groesse` in `orte.json`) eine Mindestzahl an Gebäuden:
    - klein: 12;
    - mittel: 20;
    - gross: 20 je Viertel.

    Große Städte (Silicon Bay, Capital) bekommen dafür ein zweites Viertel als eigene Außenkarte
    (Regel 7a.3.6). Die meisten Gebäude sind **Kulissenhäuser**:
    - mit Tür, aber ohne Innenraum;
    - verschiedene Dächer, Farben und Größen;
    - Läden mit Schild oder Markise;
    - Wohnblocks, Reihenhäuser, Hinterhäuser.

    Häuserzeilen stehen dicht an der Straße, mit Gärten oder Höfen dahinter. Zwei gleiche
    Gebäudebilder stehen nie nebeneinander, und in einer Stadt stehen höchstens drei gleiche (Farbvarianten zählen als
    verschieden). Die Karte darf dafür bis an die Obergrenze aus 7a.2 wachsen. Übergänge und Felder
    der Geschichte (Türen, Figuren, Auslöser) bleiben, wo sie sind; wächst die Karte, verschieben
    sich ihre Koordinaten, und `orte.json` zieht mit.
    **[auto]** Prüfung „Stadt wirkt leer“ (`pipeline/abenteuer/stadtgroesse.py`). Als Gebäude zählt:
    - ein Möbel mit `"gebaeude": true` oder mit `art` haus oder gebaeude;
    - sonst jedes Möbel ab 5 × 5 Kacheln mit Kollision, das kein Baum, Fels, Fahrzeug, Zaun, Steg
      und keine Brücke ist.

52. **Jede Route hat einen Ereignisort.** Für das Routen-Ereignis aus Dokument 15 gibt es auf der
    Route eine Stelle, die man schon beim ersten Durchgehen bemerkt, auch wenn das Ereignis erst
    später im Spiel stattfindet:
    - ein Blickfang (Telefonzelle, Baumhaus, Heckenlabyrinth, Wohnmobil, Funkmast);
    - eine Abzweigung dorthin (Regel 7a.3.3);
    - Platz für drei bis sechs Figuren.

    Kleine Sammelstücke (versteckte Figuren, Buchseiten, Spuren von Perfect Move) liegen als
    Auslöser auf der Karte; Kennungen und Felder stehen in Dokument 15. Ist das Ereignis noch
    nicht dran, steht dort, was vorher da ist, zum Beispiel ein leerer Platz mit Plakat „Bald“.

53. **Die Welt ist bewohnt.** Mindestzahlen je Außenkarte (Tiere: eine Schar zählt als eins):

    | Karte                  | Statisten | davon mit `sagt` | Tiere |
    | ---------------------- | --------- | ---------------- | ----- |
    | Außenkarte einer Stadt | 12        | 6                | 4     |
    | Viertel einer Stadt    | 12        | 6                | 4     |
    | Karte eines Wegs       | 4         | 3                | 6     |

    Ein ansprechbarer Statist hat `eigenschaften.sagt` mit dem Schlüssel
    `statist.<karte>.<name>` in `inhalte/abenteuer/texte/de.json`. Was Statisten sagen (Welt,
    Lieblingszug, Lieblingseröffnung, Motiv, brillanter Zug, Schachgeschichte, Missverständnis mit
    Herz), regelt `docs/spiel/16_Statisten_und_Tiere.md`. Schachgeschichte stammt nur aus dem
    geprüften Vorrat dort. Tiere haben ein Verhalten (`sitzen`, `fliegen`, `ausweichen`, `flitzen`,
    `folgen`, `rennen`, `schwimmen`, `schlafen`). In allen drei Varianten stehen dieselben
    Statisten mit denselben Sätzen.
    **[auto]** Prüfung „Stadt wirkt leer“, „Weg wirkt leer“ und „Satz fehlt“
    (`pipeline/abenteuer/belebung.py`).

54. **Türen sind breit genug für unsere Figuren** (Wunsch des Autors, 10.11.2026). Eine begehbare
    Tür eines Gebäudebilds überdeckt mindestens eine volle Kachelspalte (x von 16·k bis 16·k + 15,
    genau an den Kachelgrenzen) und ist mindestens 24 Pixel hoch. Unsere Figuren sind 16 Pixel
    breit. Öffentliche Gebäude (Halle, Bahnhof, Seilbahn, Saloon) und Tore haben zwei volle
    Spalten. Eine Tür zwischen zwei Spalten (etwa x 54–73) oder schmaler als eine Kachel (etwa
    x 34–45) wird neu gezeichnet. Die Werkzeuge im privaten Repository nennen die Türlage im
    Dateikopf („Tür x 48–63“). Der Übergang liegt auf der Kachel direkt unter der Tür.

55. **Statisten und Tiere stehen dort, wo man stehen kann** (Rückmeldung des Autors zu Akt 1,
    10.11.2026: „Die Tiere und eine Figur stehen in der Mitte der Karte im Wasser“, „Ein Tier hängt
    in einem Baum“). Startfeld und Wegpunkte (`von`, `bis`) jeder Belebung liegen auf begehbarem
    Boden, nicht im Wasser und nicht im Sperrbereich eines Möbels oder Baums. Ausnahmen: `fliegen`
    darf überall sein; `schwimmen` steht im Wasser `~` (die App und die Vorschau zeigen Schwimmer
    nur bis zur Wasserlinie); Statisten dürfen auf Bänken, Stühlen, Sesseln und Bühnen stehen. Ein
    Angler steht auf dem letzten Feld des Stegs, nicht davor. Der Kartenbauer meldet Verstöße.

56. **Innenräume haben die Größe, die ihr Gebäude nahelegt** (Wunsch des Autors, 10.11.2026). Das
    ersetzt „Räume auf etwa einem Bildschirm“ in 7a.2 und 7b.5. Die Tabelle in 7a gilt nur noch als
    Untergrenze.
    - Ein Raum ist so groß, wie das Gebäude von außen und sein Zweck es verlangen. Gasthaus mit
      Kegelbahn, Bahnhofshalle, Kantine sind breiter als ein Bildschirm; die App scrollt mit dem
      Helden wie draußen.
    - Was zusammen benutzt wird, hat Platz und steht nicht im Weg: Kegelbahn getrennt von der Theke,
      Barhocker am Tresen, Wasserspender neben den Sitzreihen.
    - Wohnwagen, Hütten und Abteile sind eng, haben aber ihren echten Grundriss (Wohnwagen:
      Mini-Bad, Kochnische, Bett, Schränke, Tisch).
    - Räume sind abwechslungsreich in Größe und Form.
57. **Kanäle sind gebaut, Flüsse gewachsen** (zu 23).
    - Ein gerader Kanal hat ein befestigtes Ufer aus Stein oder Spundwand, wie in Lockport.
    - Ein Kanal mit Schleuse ist breit genug für Frachtkähne. Die Schleusenkammer fasst ein Boot
      der Größe, die im Ort festmacht.
    - Ruderboote passen zu kleinen Flüssen. Kein Boot verstopft das Wasser (zu 24).
    - Wo ein Weg auf beiden Seiten des Wassers liegt, gibt es eine Brücke.
58. **Jede Tür hat einen Weg**, auch bei Kulissen ohne Innenraum (Pfad, Pflaster oder Trampelpfad
    zum nächsten Weg). Kein Schild, kein Möbel verdeckt eine Tür.
59. **Stände tragen Waren.** Marktstände, Limostände, Kioske haben Waren. An einem geöffneten Stand
    steht ein Statist.
60. **Nur Bilder in unserer Ansicht** (schräg von oben). Fassaden in reiner Frontansicht ohne Dach
    und Tiefe (Industriehallen, Lok auf Sockel, Bäckerei) und Bilder mit falschem Schatten werden
    durch passende ersetzt oder selbst gezeichnet.
61. **Jedes auffällige Objekt hat einen Grund.** Graffiti-Mauer, Silo, Mast, Spieltische auf der
    Wiese, Zickzackweg mit Zaun, Kapelle:
    - Das Ortsdokument nennt den Grund in der Welt oder in der Geschichte.
    - Der Grund ist auf der Karte erkennbar: Sprayer vor der legalen Wand, Felder am Silo, Blühwiese
      oder Koppel hinter dem Zaun, Friedhof an der Kapelle.
    - Ohne Grund kommt das Objekt weg.
    - Kreidezeichen stehen auf Stein oder Holz, nicht im Gras. Schilder hängen an Pfosten oder
      Geländern, nicht lose am Boden.
62. **Gleise führen irgendwohin.** Ein Gleisende hat einen Prellbock quer zum Gleis. Übergänge und
    Bahnsteige sind an das Gleis angeschlossen, nicht darübergelegt. Ein Bahndamm ist durchgehend;
    eine Haltestelle liegt oben auf dem Damm, mit Treppe hinunter.
63. **Zustände einer Karte** (Wunsch des Autors, 10.11.2026).
    - Ändert sich in der Geschichte etwas Festes auf einer Karte (Absperrung, Bus, Gerüst, Schild,
      Stand), bekommt die Karte je Zustand eine eigene Szene `<basis>-<zustand>.json`. In
      `orte.json` steht sie unter `zustaende`.
    - Figuren und Tiere zählen nicht als Zustand.
    - Die `beschreibung` der Zustandsszene beginnt mit dem Satz „Zustand: wann in der Geschichte,
      was sich ändert, warum“.

64. **Größenverhältnisse von Fahrzeugen und Schiffen** (Wunsch des Autors, 10.11.2026: „Bei den
    Schiffen und Fahrzeugen achte bitte auf die Größenverhältnisse, sie sollten zur Realität passen“).
    - **Maßstab:** Eine Figur ist 2 Kacheln hoch (etwa 1,8 m). Bis etwa 6 m gilt 1 Kachel ≈ 1 m, wie
      bei LimeZus Autos (4–5 × 2 Kacheln).
    - **Größere Dinge:** Sie werden gestaucht, wie bei LimeZus Bus (7 statt 12 Kacheln). Die
      Reihenfolge bleibt aber immer erhalten: Ein Kutter ist größer als ein Motorboot, eine Fähre
      größer als ein Kutter, ein Frachtkahn größer als eine Fähre.
    - **Richtmaße (Länge × Breite in Kacheln, Draufsicht):**

      | Ding                  | Kacheln       | Ding                     | Kacheln                      |
      | --------------------- | ------------- | ------------------------ | ---------------------------- |
      | Fahrrad               | 2 × 1         | Ruderboot, Kanu          | 3–4 × 1,5                    |
      | Auto                  | 4–5 × 2       | Motorboot                | 5–6 × 2                      |
      | Lieferwagen, Pick-up  | 5–6 × 2,5     | Fischkutter, Schlepper   | 9–12 × 3–4                   |
      | Bus, Wohnmobil        | 7–9 × 3       | Hausboot                 | 8–12 × 4                     |
      | Lastwagen             | 9–11 × 3      | Personenfähre            | 16–20 × 6                    |
      | Traktor               | 3–4 × 2       | Frachtkahn, Binnenschiff | 24–30 × 5                    |
      | Güterwagen, Waggon    | 8–10 × 3      | Containerschiff          | ≥ 40 × 10, nur angeschnitten |
      | Container 20 / 40 Fuß | 4 × 2 / 8 × 2 | Portalkran (Höhe)        | 10–14                        |

    - **Wasser passt zu den Booten:** Ein Kanal für Frachtkähne hat mindestens 7 Reihen Wasser. Eine
      Schleusenkammer ist mindestens 2 Kacheln länger und 2 breiter als der größte Kahn. Ein Kai für
      eine Fähre ist mindestens so lang wie die Fähre.
    - **Zu kleine Bilder:** Bilder aus Paketen, die zu klein sind (Frachter der Hafenpakete nur gut
      zwei Figuren lang), werden nicht so eingesetzt. Ihr Rumpf wird an einer gleichförmigen Stelle
      geschnitten und das Mittelstück wiederholt, bis die Länge stimmt. Masten, Kräne und Brücken
      werden ebenso verlängert.
    - **Prüfung:** Der Gutachter prüft die Maße gegen diese Tabelle (KARTENPRUEFUNG 3,
      „Wasser, Ufer, Boote“ und „Gleise und Straßen“).
65. **Fahrzeuge in der Richtung ihrer Fläche** (Gutachten Runde 8, Befund j, 10.11.2026). LimeZu
    zeichnet Fahrzeuge auf Straßen von West nach Ost von der Seite und auf Straßen von Nord nach Süd
    von vorn oder hinten. Das bleibt so, aber die Fläche unter dem Fahrzeug muss dazu passen:
    - **Längs geparkt:** An einer West-Ost-Straße parken Autos längs am Rand, von der Seite gezeichnet.
      Die Parkbuchten sind dann lange Rechtecke parallel zur Straße.
    - **Quer geparkt:** Parkbuchten quer zur Straße (Linien von Nord nach Süd) bekommen Autos von
      vorn oder hinten. Ein Auto von der Seite steht nie in einer Bucht, deren Linien es kreuzt.
    - **Busse, Lastwagen, Güterwagen, Traktoren:** Sie stehen längs zu ihrer Fahrbahn, Haltestelle
      oder ihrem Gleis und ragen nicht in den Gehweg. Sie brauchen die Maße aus 10.64.
    - Fehlt ein Bild in der passenden Richtung, wird die Fläche angepasst (Buchten längs), nicht das
      Fahrzeug quer gestellt.
    - **Welches Bild für welche Richtung** (Sichtung des Katalogs, 10.11.2026; Größen in Kacheln,
      Breite × Höhe; Möbel `fz11…` stehen in `moebel/allgemein.json` für alle Orte):

      | Fahrzeug                 | Straße West–Ost (von der Seite)                                                                        | Straße Nord–Süd (von vorn/hinten)                                                                                       | Fehlt                                                            |
      | ------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
      | Auto                     | 26 Wagen, 4 × 3 oder 5 × 3: `wsrAutoLinks1/14/21`, `wsrAutoRechts2/10/17`, `rvAutoBlau`, `rvAutoGruen` | dieselben 26, 2 × 4 bis 3 × 5: nach Süden `wsgAutoAb1/10/14/17/21`, `iw5AutoA/B`; nach Norden `wsgAutoAuf2/11/15/19/22` | nichts                                                           |
      | Linienbus                | 7 × 4: `caBus`, `crBus`, `wsr10Bus` (nach links), `fz11BusRechts`                                      | 3 × 7: `fz11BusAb`, `fz11BusAuf`                                                                                        | nichts                                                           |
      | Schulbus                 | 7 × 4: `heSchulbus` (nach links), `fz11SchulbusRechts`                                                 | 3 × 7: `fz11SchulbusAb`, `fz11SchulbusAuf`                                                                              | nichts                                                           |
      | Traktor                  | 5 × 4: `heTraktor`, `n1Traktor` (nach links), `fz11TraktorRechts`                                      | 4 × 6: `fz11TraktorVorn`, `fz11TraktorHinten`                                                                           | nichts                                                           |
      | Wohnmobil                | 6 × 4: `ca8Wohnmobil` (links), `mf8Wohnmobil` (rechts)                                                 | 2 × 6: `fz11WohnmobilAb`, `fz11WohnmobilAuf`                                                                            | nichts                                                           |
      | Krankenwagen             | 8 × 5: `fz11KrankenwagenLinks/Rechts`                                                                  | 3 × 7: `fz11KrankenwagenAb/Auf`                                                                                         | nichts                                                           |
      | Lastwagen                | 11 × 5: `wsrLkw` (links), `fz11LkwRechts`                                                              | –                                                                                                                       | von vorn und von hinten                                          |
      | Sattelzug                | 10 × 4: `cr7Sattelzug`, `cr7SattelzugBlau` (und `wds6…`, `ws5…`)                                       | –                                                                                                                       | von vorn und von hinten; nach links                              |
      | Eis-, Taco-, Imbisswagen | 7 × 4: `ca8Eiswagen`, `ca8Tacowagen`; mit Markise 7 × 5/6: `n6Eiswagen`, `sbFoodtruck`                 | –                                                                                                                       | von vorn und von hinten                                          |
      | Lieferwagen              | –                                                                                                      | –                                                                                                                       | alle vier Ansichten (bisher steht ein Auto oder Wohnmobil dafür) |
      | Droschke, Planwagen      | 6 × 4: `el7Droschke`; `gt7PlanwagenKaputt`                                                             | –                                                                                                                       | von vorn und von hinten                                          |
      | Bagger                   | 3 × 6: `st5Bagger` (eine Ansicht)                                                                      | –                                                                                                                       | von der Seite                                                    |

      Die Lastwagen der Hafenpakete (`hafen-16/vehicles`, `containerterminal-16/vehicles`) sind nur
      ein bis zwei Kacheln groß und nach 10.64 nicht zu gebrauchen. Ein Silo ist kein Fahrzeug; es
      steht immer von vorn (hoch) am Hof.

    - **Prüfung im Werkzeug:** `kartenbau` druckt einen Hinweis (kein Befund), wenn ein Fahrzeug
      von der Seite auf einer Fahrbahn steht, die dort klar von Nord nach Süd läuft (oder
      umgekehrt), oder wenn eine Buchtlinie quer unter ihm durchläuft
      (`pipeline/abenteuer/fahrzeuge.py`; alle Karten: `python -m pipeline.abenteuer.fahrzeuge`).
      Höfe, Wiesen und Parkplätze ohne Linien prüft es nicht: Dort entscheidet der Gutachter.
66. **Wohnhäuser in Menschengröße** (Gutachten Runde 8, Befund i). Ein Wohnhaus ist mindestens 5
    Kacheln breit und 5 hoch (Grundfläche mit Dach), ein Laden oder Gasthaus mindestens 6 × 5.
    Bilder mit 3–4 Kacheln sind Schuppen, Kioske, Garagen, Hundehütten oder Gartenhäuser, nie
    Wohnhäuser. Häuser in einer Straße dürfen verschieden groß sein, aber nicht um mehr als das
    Doppelte, außer bei Fabrik, Kirche oder Hochhaus.
67. **Winter an Bäumen** (Gutachten Runde 8, Befund k). Im Winterzustand (`"jahreszeit": "winter"`)
    behält jeder Baum einen sichtbaren Stamm. Laubbäume sind kahl gezeichnet (`ntKahl*`, seit 23.12.2026
    auch im Schnee, der Rasenfleck am Stamm wird weiß; Dauertest `test_abenteuer_kahle_baeume.py`),
    Nadelbäume bleiben dunkelgrün mit Schneekappen. Ein weißer Kreis ohne Stamm liest sich als
    Schneeball und ist ein Befund. Herbstlaub (Rot, Orange, Gelb) trägt die Kappe wie Grün; Häuser
    tragen Schnee auf dem Dach bis zur Traufe (RO53.5).
    **Winter ohne Schnee** (`"jahreszeit": "winter_mild"`, RO53.5 vom 24.11.2026): im Süden von
    Akt 3 (Silicon Bay, Pelikaninsel, Weg nach Port Delacroix, Weg von Ironwood, Port Delacroix,
    Bayou). Gras fahl, Laubbäume kahl (eigene Bilder `ntKahl*`, nie gerechnet), Büsche und Hecken gedämpft,
    Schilf fahl; Nadelbäume und Häuser bleiben. Schnee (`winter`) nur im Norden und in den Bergen.
    Zwei Karten, die zu Fuß aneinanderstoßen, springen nicht vom Schnee in den Sommer; Winter ohne
    Schnee darf an beide grenzen. Prüfung: `python -m pipeline.abenteuer.jahreszeit`.
    **Jahreszeit nach dem Stand** (P6 Akt 2, 8.12.2026): Die Grenze gilt zur selben Zeit, je Stand der
    Geschichte und Fassung. Wechselt die Jahreszeit mit der Geschichte, steht sie in orte.json unter
    `jahreszeit_zustaende` der Karte (Bedingung → `winter` oder `winter_mild`), nicht in einer Kopie
    der Szene; `kartenbild` zeichnet den Hintergrund `<name>.<jahreszeit>.png` dazu, die App nimmt
    Blumen und Pfützen fort. Erster Schnee im Norden (Riverton, Kanalweg, Brücke, Ironwood, Lockport,
    Steinbruch) vom Kauf des Werks bis zum Ende von Akt 3, Bahndamm dann Winter ohne Schnee.
    Dialogzeilen mit Regen oder Schnee an solchen Orten fragen nach `wetter`
    (`python -m pipeline.abenteuer.jahreszeit_wetter`).
    **Wasserton** (RO53.4, 24.11.2026): Jede Außenkarte mit Wasser nennt ihre Gewässerart in
    `"wasserton"`: `kanal` (grünlich: Riverton, Ironwood, Lockport, Kanalweg), `meer` (tiefer blau:
    Bucht, Hafen, Deich, Fähre, Pelikaninsel, Port Delacroix, Raststätte), `see` (ruhiges Blau: große
    Seen, Grubensee), `bach` (hell: Bäche und Flüsse in Akt 1, Wege im Wald), `canyon` (dunkler im
    Schatten), `quelle` (milchig: Sinterbecken). Nur das Moor im Bayou behält sein schwarzes Wasser.
    Die Pipeline färbt nur das Wasser selbst (wasserton.py), Ufer und Wellenkämme bleiben.
68. **Übergänge, die ein Spieler trifft** (Befund des Autors beim ersten Spielen, 10.11.2026: vom
    Dachboden kam man nicht herunter). Ein Übergang löst nur aus, wenn der Held AUF einer Kachel
    des Auslösers steht. Deshalb:
    - Der Auslöser deckt den ganzen Durchgang. Unter einer Treppe, Luke oder Leiter trägt ihn jede
      begehbare Kachel des Möbels; unter Tür, Steg, Brücke oder Fußmatte die ganze Reihe; am
      Kartenrand die volle Breite des Wegs oder der Straße; in einer Wandlücke die ganze Lücke.
    - Mehrere Felder bekommt ein Auslöser durch mehrere Einträge gleichen Namens in der Szene
      (`{"name": "treppe", "feld": [1, 4]}, {"name": "treppe", "feld": [2, 4]}`); der Held kommt
      auf dem ersten an.
    - Kein Feld des Auslösers ist gesperrt, auch nicht halb (ein Haus mit Feinschub von 8 Pixeln
      sperrt die Nachbarkachel mit). Am Kartenrand steht dort der Belag des Wegs, nicht „#“.
    - **An der Tür des Bildes** (Befund des Autors: Er ging am Clubhaus vorbei und stand plötzlich
      drinnen). Führt ein Übergang in ein Gebäude, liegt er genau auf den Feldern vor oder in der
      Tür des Gebäudebilds, nie daneben und nie vor der ganzen Fassade. Das Möbel nennt diese
      Felder in `"tuer": [[Spalte, Reihe], …]`, gezählt ab der linken oberen Kachel des Bildes;
      eine Doppeltür hat zwei Felder. Gebäude ohne `tuer` listet das Werkzeug zur Sichtprüfung.
    - **Veranda und Stufen:** Der Held geht die Stufen hinauf bis zur Tür, aber nicht durch
      Geländer oder Wand. Die `maske` des Gebäudes lässt Stufen und Verandaboden bis zur Tür frei
      und sperrt Geländer und Seiten (Schule und Villa in Maple Falls, Hütte in Summit City, Arena,
      Seiteneingang der Bibliothek); der Auslöser liegt dann oben an der Tür.
    - **Ankunft:** Der Held kommt auf dem freien Feld neben dem Durchgang an und schaut von ihm
      weg, nie auf dem Auslöser (`app/src/abenteuer/oberwelt/ankunft.ts`). Vor jedem Durchgang
      muss deshalb ein freies Feld ohne anderen Auslöser liegen.
    - **Auslösen (R060, Wunsch des Autors, 11.11.2026):** Ein Übergang wechselt die Karte erst,
      wenn der Held auf dem Feld steht **und** in den Durchgang geht. Bloßes Darüberlaufen oder
      Stehen wechselt nicht. Der Durchgang ist jede Richtung, in der das Nachbarfeld fest
      gesperrt ist (Hauswand hinter der Tür, Kartenrand; Figuren zählen nicht). Liegt der
      Übergang frei im Raum (Bahnsteig, Haltestelle, Treppe mitten im Raum), nennt die Szene die
      Richtung am Auslöser: `"eigenschaften": {"durchgang": "oben"}` (auch `"oben,links"`). Ohne
      Angabe meldet der Lauftest das Feld. Regel in `app/src/abenteuer/oberwelt/ausloeserebene.ts`
      (`mitDurchgang`, `meldeschritt`).
    - **Abkürzungen (R030, R031, Entscheidung 6 der Runde 11):** Wo die Geschichte einen Weg
      vorgibt, ist er der einzige Weg; Wald, Fels, Zaun und Wasser sperren lückenlos. Die Prüfung
      `python -m pipeline.abenteuer.abkuerzung` vergleicht je Paar von Übergängen am Kartenrand
      den Weg über Wegboden mit dem Weg querfeldein und meldet Abkürzungen, Umgehungen (auf
      Wegen) und Sperren, die sich umgehen lassen (Sturmholz, Gatter). Offenes Gelände ohne
      Sperre der Geschichte bekommt in der Szene `"abkuerzung_ok": "offenesGelaende"` (ein Platz:
      `"platz"`).
    - **Prüfung im Werkzeug:** `python -m pipeline.abenteuer.uebergaenge` (mit
      `pipeline/abenteuer/durchgang.py`, für Grundkarten und Zustände) und der Lauftest
      `app/src/abenteuer/oberwelt/uebergangslauf.test.ts`: Auf jeder gebauten Karte geht der Held
      von jeder Ankunft zu jedem Übergang und muss ihn auslösen; jede Figur und jeder Gegenstand
      muss erreichbar sein (davor stehen genügt).
69. **Kollision der Möbel** (Befund des Autors, 10.11.2026: Er lief durch den Zeitungsstapel).
    Kann ein Mensch darüber laufen? Nur dann hat ein Möbel keine Kollision.
    - **Ohne Kollision:** flache Dinge am Boden (Teppich, Markierung, Bordstein, Fußmatte, Pfütze,
      Kreidezeichnung, Schatten, Trittstein, Belag von Brücke und Steg), niedrige Pflanzen
      (Blumen, Gras, Farn, Schilf), alles an der Wand oder über Kopfhöhe (Bilder, Fenster,
      Schilder, Wimpel, Leitungen) und was im Wasser liegt (Boote, Bojen, Seerosen: Dort läuft
      niemand, und der Kartenbau meldet Kollision auf Wasser als Fehler).
    - **Mit Kollision:** alles mit Höhe: Stapel, Kisten, Körbe, Fahrzeuge, Topfpflanzen, Möbel,
      Felsen, Geräte, Zäune, Leitplanken, Tiere als Schmuck. Auch kleine Dinge, die sonst nur auf
      Tischen stehen (auf einer Unterlage gilt die Kollision ohnehin nicht).
    - **Hohe Dinge sperren nur ihren Fuß**, damit der Held dahinter durchgehen kann: Ohne Angabe
      sperrt ein Möbel alles außer der obersten Kachelreihe; für Masten, Bäume und offene
      Gestelle gibt `maske` die gesperrten Kacheln an (`pipeline/abenteuer/maske.py`).
    - **Ausnahme mit Begründung:** Ein Möbel ohne Kollision, dessen `art` nicht flach ist
      (bordstein, markierung, teppich, boden, boden_teil, schatten, steg, bruecke, gleis, treppe,
      tuer), braucht `"begehbar": true` und einen Satz in `"begehbar_grund"` („hängt an der
      Wand“, „Bühne, auf der Figuren stehen“). Sonst ist es ein Befund
      (`pipeline/tests/test_abenteuer_moebelbilder.py`).
    - Nach jeder neuen Kollision laufen Kartenbau, `uebergaenge` und der Lauftest: Kein Weg, keine
      Tür und keine Figur darf zugestellt sein.
70. **Figuren, Statisten und Tiere halten den Helden auf, versperren aber nie den Weg** (Wunsch des
    Autors, 10.11.2026).
    - Hauptfiguren und Statisten sperren ihren Fußstreifen (12 × 4 px wie der Held, seit
      30.11.2026 abends; der Held geht dicht hinter ihnen vorbei), Statisten auch im Gehen. In
      einer Enge (Kachel darüber nicht frei, unten kein Weg herum) sperren sie ihre ganze Kachel.
      Tiere am Boden sperren ebenfalls (in einer Schar das erste). Fliegende Tiere sperren nie, schwimmende
      liegen im Wasser, folgende (Hund, Katze) bleiben durchlässig, damit sie den Helden nicht in
      einer Sackgasse einsperren.
    - Ein Statist läuft nicht in den Helden hinein. Steht der ihm länger als anderthalb Sekunden
      im Weg, kehrt der Statist um.
    - Stehende Figuren und Statisten stehen nie in einem Durchgang von einer Kachel Breite, nie
      auf einem Auslöser und nie auf dem Feld vor einer Tür. Kein Laufweg führt über einen
      Übergang oder durch die einzige Verbindung zu einem Ort der Karte.
    - **Prüfung im Werkzeug:** Der Lauftest stellt jeden Statisten und jedes Tier einzeln auf
      jede Kachel seines Laufwegs (alle anderen an ihrem Platz); dann muss weiter jeder Übergang,
      jede Figur und jeder Gegenstand erreichbar sein.

### 10.71 Keine Abziehbilder; Rückansichten nur mit Tiefe (Rückmeldung des Autors, 11.11.2026)

- **Abziehbild:** ein von Hand gezeichnetes Bild ohne Tiefe. Es zeigt nur eine Front: kein Dach von
  oben, kein First, keine Oberseite, keine Seitenfläche, keine Schattierung. Solche Bilder kommen aus
  allen Karten heraus (Liste mit Ersatz: `auftraege/gutachten/ABZIEHBILDER.md`).
- **Fehlt ein Bild, in dieser Reihenfolge vorgehen** (Autor, 12.11.2026):
  1. Fertiges Paketbild aus dem Katalog nehmen.
  2. Gibt es keines: aus dem **Baukasten** zusammensetzen. Für Gebäude ist das zuerst
     `topdown-16/` (Topdown Modern: Wände, Dächer mit First, Fenster, Türrahmen, Markisen,
     Vordächer), daneben Paketteile von LimeZu (wie bei `laden_*`, `altstadt_*`, `haus_farm*`). Farben
     des Baukastens an LimeZu angleichen (dämpfen).
  3. Klappt das nicht: Wunsch für Gemini an den Haupt-Chat (Name, Größe in Kacheln, Ansicht, wofür).
     Der Autor erzeugt das Bild.
  4. **Nie selbst zeichnen**, außer Flaches (nächster Punkt).
- **Jeder Zusammenbau wird am Bild kontrolliert, bevor er in eine Karte kommt** (Autor: im ersten
  Probebau lag ein Fenster halb über der Türöffnung). Der Bauer sieht sich das fertige Bild vergrößert
  an und prüft: Kein Teil überdeckt ein anderes (Fenster, Tür, Schild, Markise); die Tür ist ganz und
  hat ein Türblatt; Dach und Wand schließen ohne Lücke und ohne abgeschnittene Kante; Fenster sitzen
  auf einer Höhe; der Maßstab passt zur Figur (Tür etwa 1 × 2 Kacheln). Danach prüft der Gutachter
  das Bild einzeln, erst dann wird es verwendet.
- **Selbst Gezeichnetes** ist nur für Flaches erlaubt: Schilder, Markierungen, Böden, Plakate,
  Etiketten.
- **Rückansichten sind erlaubt, wenn das Bild passt** (Autor, 11.11.2026: „Ich habe nichts gegen
  Gebäude von hinten, sie müssen halt vom Asset her passen“). Ein Haus südlich einer Straße darf seine
  Rückseite zeigen. Die Rückansicht braucht dieselbe Tiefe wie die Pakethäuser: Dach von oben mit
  First und Schattierung, Rückwand mit Fenstern, Hintertür oder Schuppenanbau. Die drei flachen
  `haus_hinten_blau/_braun/_rot` entfallen; die `_b_`-Fassungen gelten als grenzwertig und werden
  durch bessere ersetzt, sobald es sie gibt (Gemini Teil 4, Nr. 11). Wo eine Rückansicht nicht
  überzeugt, das Haus mit Front nach Süden stellen und einen Weg oder eine Gasse zur Tür legen.
- **Prüfung:** `test_abenteuer_moebelbilder.py` soll melden, wenn ein Möbel ein Bild aus der Liste der
  Abziehbilder benutzt (sobald die Liste vollständig ist).

71. **Kein Boden endet mit einer nackten geraden Kante im Gras** (Rückmeldung R041, R042, R049,
    11.11.2026).
    - Der Kartenzeichner säumt jede Kante zwischen befestigtem Boden und Naturboden selbst
      (`pipeline/abenteuer/saum.py`); in der Szene ist nichts zu tun. Welcher Boden welchen Saum
      bekommt, steht in `materialien.json` unter `"saum"`:
      - `randstein` (Pflaster, Platten, Stein): eine Reihe heller Kantensteine mit Fugen;
      - `bankett` (Asphalt): dunkler, ausgefranster Streifen ohne Bordstein, für Landstraßen. Eine
        Stadtstraße bekommt ihren Bordstein durch den Gehweg aus Pflaster daneben;
      - `weich` (Sand, Schotter, Felsboden, Sinter): Das Gras greift unregelmäßig ein bis drei
        Pixel herein.
    - Erde und Sandplatz haben Randkacheln (`rand`) und brauchen keinen Saum. Wasser hat sein Ufer.
    - Ein neuer Boden braucht `rand` oder `saum`; sonst meldet der Kartenbau „endet mit nackter
      Kante im Gras“.
72. **Drei Straßenarten, die man unterscheidet** (Rückmeldung R036, R037, Entscheidung 3 im Auftrag
    Runde 11).
    - **Trampelpfad:** Boden `erde` (braun, mit Grasrand). Nur zu Fuß; kein Fahrzeug, keine
      Haltestelle.
    - **Landstraße:** Boden `landstrasse`: alter, ausgeblichener Asphalt ohne Bordstein, mit Bankett
      und zwei Fahrspuren, ohne Mittellinie; mindestens drei Felder breit. Hier fährt der Bus.
      Das Rasterzeichen kommt **nicht** in `markierung`.
    - **Stadtstraße:** Boden `asphalt` mit `markierung` und Gehweg aus Pflaster (der Randstein des
      Pflasters ist der Bordstein).
    - **Übergang:** Wechselt eine Straße die Art, liegt der Wechsel auf einer Karte, nicht am
      Kartenrand: Beide Beläge stoßen im Raster aneinander, der Kartenzeichner bricht den festeren
      Belag unregelmäßig ab (`pipeline/abenteuer/strassenart.py`). Am Kartenrand hat die Straße auf
      beiden Karten dieselbe Art.

### 10.74 Grundriss der Gebäudebilder im Katalog (Wunsch des Autors, 12.11.2026)

Jedes Gebäudebild hat im Katalog das Feld `grundriss` (öffentlich in
`inhalte/abenteuer/katalog_korrekturen/grundrisse.json`, 361 Bilder). Wer einen Innenraum baut oder
ändert, liest es zuerst: Der Raum folgt der Form des Gebäudes, Tür und Fenster liegen innen dort,
wo sie außen im Bild sind (Form vor Größe; bei mehr als 50 % Abweichung der Fläche anpassen;
Räume, die der Autor schon durchgesehen hat, werden nicht verkleinert, lieber das Gebäude größer).

- `form`: `rechteck`, `L`, `T`, `rund`, `achteck`, `unregelmaessig`; `fassade` heißt Scheinfront
  ohne Dach (Tiefe frei wählbar), `bauteil` und `sonder` sind keine Räume zum Betreten.
- `breite`: Breite des Baukörpers in Kacheln. `tiefe`: sichtbare Dachreihen, also die Tiefe des
  Hauses nach hinten; 0 heißt frei.
- `geschosse`: Zahl der Geschosse an der Front.
- `tueren`: Liste von Spalten (`von`, `bis`), gezählt ab 1 von links im Bild, eine Spalte ist
  16 Pixel. Leer heißt: Im Bild ist keine Tür; der Eingang wird angesetzt oder das Bild ist eine
  Hofseite.
- `fenster`: je Geschoss (`EG`, `OG1`, `OG2`, …, `DG`) die Spalten der Fenster.
- `aufgang` (bei mehreren Geschossen, sonst leer): `art` (`treppe`, `treppenhaus`, `wendeltreppe`,
  `leiter`, `aussentreppe`, `fahrstuhl_und_treppenhaus`), `lage` in Worten (links und rechts wie im
  Bild, hinten heißt von der Tür weg) und ein `hinweis`. Siehe 10.76.
- `hinweis`: Vorbauten, Treppen, Flügel und was daraus für den Innenraum folgt.

Die Angaben sind am Bild mit Kachelraster abgelesen (Hauptchat, 12.11.2026). Farbvarianten mit
gleichem Umriss teilen sich einen Eintrag. Neue Gebäudebilder bekommen das Feld beim Eintragen.

### 10.75 Wie viel größer ein Innenraum sein darf (Entscheidung des Autors, 13.11.2026)

Außenbilder sind gestaucht: Das typische Gebäude ist 6 Kacheln breit und 4 tief, also etwa
5 Türen breit; ein echtes Haus ist etwa 10 Türen breit. Wie in anderen Spielen dieser Art ist der
Innenraum deshalb größer als das Gebäude außen. Übernommen werden Form, Verhältnisse und die Lage
von Tür und Fenstern, nicht das genaue Maß.

| Gebäude außen (Feld `breite`) | Breite innen               | Tiefe innen                 |
| ----------------------------- | -------------------------- | --------------------------- |
| klein, bis 5                  | bis 2,5-fach, mindestens 8 | mindestens 6 Reihen         |
| mittel, 6 bis 11              | bis 2-fach                 | bis 2,5-fach der Dachreihen |
| groß, ab 12                   | 1- bis 1,5-fach            | bis 2-fach                  |

- Die Rangfolge bleibt: Eine Hütte ist innen kleiner als ein Laden, ein Laden kleiner als ein Amt.
- Tür und Fenster liegen innen an derselben Stelle der Breite wie außen (Tür außen im rechten
  Drittel heißt Tür innen im rechten Drittel).
- Mehrere Geschosse außen dürfen innen mehrere Karten sein; jedes Geschoss zählt für sich.
- Liegt ein Raum über dem Faktor: erst das Gebäude vergrößern, sonst den Raum teilen. Räume, die
  der Autor schon durchgesehen hat, werden nicht verkleinert.
- Die 50-Prozent-Regel misst gegen den Grundriss mal Faktor, nicht gegen das rohe Außenmaß. Für
  das Gutachten Innen gegen Außen heißt das: Bis zum Faktor der Tabelle ist ein Raum in Ordnung
  (bisher galt schon 1,5 als zu breit).

### 10.76 Treppe, Leiter oder Fahrstuhl (Wunsch des Autors, 13.11.2026)

Hat ein Gebäude außen mehrere Geschosse und innen mehr als eine Karte, steht der Aufgang dort, wo
das Feld `aufgang` im Grundriss ihn nennt. Die Vorgaben dahinter:

- **Wo außen etwas zu sehen ist, gilt das:** Treppenturm, Glasstreifen, hohes Treppenhausfenster,
  Dachaufbau mit Tür, Außentreppe, Feuertreppe.
- **Wohnhaus und Laden mit Wohnung:** einläufige Treppe an der Seitenwand hinter der Haustür oder
  an der Rückwand, nie vor einem Fenster und nie im Weg zwischen Tür und Tresen. Bei Läden ist
  die Treppe hinten und nicht für Kunden, außer das Obergeschoss gehört zum Laden.
- **Sehr schmale Häuser (bis 5 breit):** steile Treppe an der Rückwand.
- **Öffentliche Gebäude (Schule, Palast, Bahnhof, Hotel):** breites Treppenhaus in der Achse des
  Eingangs oder im Turm.
- **Fahrstuhl** nur in modernen Gebäuden ab vier Geschossen (Bürohaus, Konzernturm) und in der
  Polizei; immer mit Treppenhaus daneben. Altbauten haben keinen.
- **Leiter** nur zu Heuböden, im Rohbau und im Stellwerk. **Wendeltreppe** nur in runden Bauten
  und Türmen.
- Auf jeder Geschosskarte liegt der Aufgang an derselben Stelle.

### 10.77 Bilder an Übergängen passen zu Art, Orten und Lage (Wunsch des Autors, 14.11.2026)

„Bei den Assets von Übergängen (Türen, Treppen usw.) prüfen, dass die Assets wirklich das
darstellen, was sie sollen, und zu den Orten passen, die sie verbinden.“ Prüfung:
`python -m pipeline.abenteuer.uebergangsbilder` (auch in `pipeline.abenteuer.uebergaenge`, Befunde
mit „Bild:“), Kontaktbögen mit `--boegen ORDNER [--privat PFAD] [--ort KENNUNG]`.

- **Art:** Innen nach draußen steht am Auslöser ein Türbild (`art: tuer`), kein Fenster und kein
  Schrank; draußen liegt er an einem Gebäudebild. Zwischen Geschossen eine Treppe, Luke, Leiter oder
  ein Fahrstuhl. Am Kartenrand draußen ein sichtbarer Weg (auf Wiese ein eigener Belag; auf Sand und
  Fels genügt der Boden). Reisen (Fähre, Bus, Seilbahn) haben Steg, Boot, Haltestelle oder Gebäude.
  Stollen haben einen Stolleneingang. Bilder ohne `art` am Übergang werden als „unbekannt, bitte im
  Katalog benennen“ gemeldet.
- **Richtung:** Treppenbilder tragen `richtung` (`hoch`: Stufen führen nach oben, etwa
  `generic_134`; `runter`: Öffnung mit Geländer, Schacht, Luke, U-Bahn-Abgang). Auf der unteren Karte
  zeigt der Aufgang hoch, auf der oberen runter. Die Ebene einer Karte folgt aus ihrem Namen (Keller,
  Archiv, U-Bahnhof, Stollen −1; Zimmer 1; Dachboden 2).
- **Ort:** Eine Kellertreppe führt in einen Keller. Leiter, Fahrstuhl und Wendeltreppe nur nach 10.76.
  Innen nicht mehr Geschosse über dem Erdgeschoss als das Gebäudebild außen (mit Dachgeschoss).
  Die Tür innen hat den Stil des Hauses (modern gegen rustikal).
- **Lage:** Die Tür liegt innen in der Wand, die außen zum Auslöser zeigt (Haustür vorn heißt
  Südwand), im selben Drittel der Breite (10.75), außen an einer Türstelle des Grundrisses (10.74).
  Südwand: flaches Türbild (`tuer_sued_*`), Nordwand: hohes. Die Tür ist innen so breit wie außen
  (Doppeltür ↔ Doppeltür). Aufgänge liegen auf jeder Geschosskarte an derselben Stelle (10.76).
- **Rand:** Ein Weg hat am Kartenrand auf beiden Karten denselben Belag (10.72); der Wechsel liegt
  auf einer Karte.
- **Sichtprüfung:** Die Kontaktbögen zeigen je Übergang beide Seiten (7 × 7 Kacheln, vierfach) mit
  roten Rahmen um den Auslöser. Material und Aussehen (Glastür außen, Holztür innen; Rolltor außen,
  Zimmertür innen; Tür aufgeklebt) sieht nur das Auge: jeden Bogen ansehen.

### 10.78 Bilder stehen in der Richtung, in der sie funktionieren (Wunsch des Autors, 15.11.2026)

„Bei allen verwendeten Assets schauen: In welcher Orientierung funktionieren sie und in welcher
sind sie eingesetzt? […] steht es nicht in Verbindung mit anderen Assets im Raum, die eigentlich
eine andere Orientierung oder Position voraussetzen?“ (Anlass: Kugelfang mit Schacht nach Norden
an der Kegelbahn von West nach Ost im Gasthaus Lockport.) Prüfung:
`python -m pipeline.abenteuer.ausrichtung [--ort KENNUNG] [--bilder ORDNER --privat PFAD]`, im
Kartenbau als Befund „Ausrichtung:“ (seit 15.11.2026, vorher Hinweis); Übersichten aller Karten zum Durchsehen mit
`python -m pipeline.abenteuer.ausrichtungsbilder ORDNER PRIVAT [innen|aussen|alle]`.

- **Katalog:** `lauf` (waagrecht, senkrecht: Achse, entlang der ein Bild weiterläuft oder fährt;
  bei Fahrzeugen und Booten sonst aus `blick`), `ende` (nord, sued, west, ost: Seite, an der das
  Bild abschließt, etwa Kugelfang, Prellbock, Kopfende), `verbund` und `stelle` (Teile einer Anlage
  und wo sie hingehören: Kegel am Ende, Kugelregal am Abwurf), `varianten` (Bilder anderer
  Richtung), `blickziel` (Bühne, Schultafel). Maßgeblich ist das Bild, nicht der Dateiname
  (`leitplanke_laengs` läuft waagrecht). Dasselbe Bild hat überall dieselben Angaben.
- **Anlage:** Teile eines Verbunds, die aneinanderliegen, laufen in dieselbe Richtung; ein Endstück
  liegt an dem Ende, das `ende` nennt (dahinter kein Teil der Anlage); Teile mit `stelle` liegen in
  der passenden Hälfte.
- **Untergrund:** Fahrzeuge laufen mit ihrer Fahrbahn (zusätzlich zu 10.65), Boote mit dem offenen
  Wasser (am Steg oder an Deck frei), Brücken und Schleusentore quer über das Wasser.
- **Betten:** Das Kopfende liegt an einer Wand.
- **Sitze:** Ein Stuhl oder eine Bank direkt am Tisch schaut zu ihm; Stühle und Hocker an einer
  Theke stehen auf der Seite, zu der die Theke schaut (`blick`), der Wirt dahinter. Hocker ohne
  Lehne haben keine Blickrichtung. Stühle ohne Tisch schauen nicht vom Blickziel des Raums weg.
- **Wandbilder:** Frontal gezeichnete Bilder an der Wand (`an_wand`) hängen an der Nordwand.
- **Sichtprüfung:** Je Befund ein Ausschnitt mit roten Rahmen; dazu jede Innenkarte als Übersicht
  ansehen, denn Sessel, die nicht zum Spieltisch schauen, Figuren hinter Bildschirmen oder Bänke
  quer zum Riesenbrett erkennt nur das Auge.

### 10.79 Lage am Tisch (Wunsch des Autors, 15.11.2026)

„Bretter mittig auf die Tische“, „Hocker zu weit weg vom Tresen“, „Stühle mittig vor die
Bildschirme“, dazu allgemein: Schachuhr seitlich neben dem Brett, Tische mittig zwischen den Stühlen.
Prüfung: `python -m pipeline.abenteuer.tischlage [--ort KENNUNG] [--privat PFAD]`, im Kartenbau als
Befund „Tischlage:“; jeder Befund nennt den passenden `versatz`.

- **Katalog:** Ein Tisch, auf dem ein Brett oder eine Uhr liegt oder an dem Stühle mit `zu` stehen,
  trägt `platte`: das Rechteck der Tischplatte im Bild in Pixeln `[links, oben, rechts, unten]`
  (rechts und unten ausschließlich). Dasselbe Bild hat überall dieselbe Platte. `plaetze` nennt bei
  Tischen mit festen Plätzen die Mitten in Pixeln (Bildschirmtisch: `[16, 48]`). Stücke eines
  Langtischs, deren Platten aneinanderstoßen, zählen als eine Platte.
- **Brett:** Liegt ganz auf der Platte; n Bretter teilen sie längs in n gleiche Plätze, jedes liegt
  mittig auf seinem (höchstens 2 Pixel daneben). Die Regel „auf“ des Kartenbauers setzt den Fuß auf
  drei Fünftel der Bildhöhe; das ist auf den meisten Tischen zu hoch, der `versatz` gleicht es aus.
- **Uhr:** Direkt neben einem Brett (höchstens 3 Pixel Lücke), auf der Platte: seitlich auf gleicher
  Höhe oder davor bzw. dahinter in derselben Spalte. Welche Seite für die Spieler „neben“ ist, hängt
  davon ab, wo sie sitzen; das regelt 10.80.
- **Uhr hinter dem Brett (Autor, 16.11.2026):** Das Brett allein liegt mittig auf der Platte, nicht
  Brett und Uhr zusammen. Steht die Uhr hinter dem Brett, steht sie mit ihrem Fuß (unterste 2 Pixel)
  auf der Platte; nach hinten darf sie über die Kante ragen (aufrechte Dinge ragen in der Draufsicht
  nach oben). So hat der Autor die sechs Tische im Clubraum Maple Falls gestellt; geprüft in
  `tischlage.py` (`FUSS_UHR`).
- **Hocker:** Direkt an Tisch, Tresen oder Theke: vorn an der Vorderkante (bei Tischen mit Beinen
  höchstens 4 Pixel unter der Platte), hinten mit dem Fuß hinter der Platte, seitlich höchstens
  3 Pixel weg.
- **Stühle:** Links und rechts gleich weit vom Tisch (der Tisch steht mittig), höchstens 6 Pixel weg;
  oben und unten mittig vor ihrem Platz (passen sie nicht in gleiche Plätze, Seite an Seite mittig).
- Gemessen wird die deckende Fläche der Bilder (mit dem privaten Paket, sonst das ganze Bild); der
  Kartenbau prüft Hocker und Stühle deshalb nur, wenn das Paket neben dem Repository liegt.
- Sitzt oder steht eine Figur auf dem Stuhlfeld (Figuren stehen auf Kachelmitten), wird der Tisch
  verschoben, nicht der Stuhl.

### 10.80 bis 10.87 Anordnung (Kartennotizen des Autors zu Akt 1, 15.11.2026)

Aus den 31 Kartennotizen zu Maple Falls und Cedar Creek. Prüfung:
`python -m pipeline.abenteuer.anordnung [--ort KENNUNG]` (`pipeline/abenteuer/anordnung.py`), im
Kartenbau als Befund „Anordnung:“ (seit 15.11.2026, als alle Orte nachgezogen waren; vorher Hinweis);
für alle Szenen wacht `pipeline/tests/test_abenteuer_anordnung.py`. Gemessen wird die deckende Fläche
der Bilder; ohne privates Paket (GitHub Actions) prüft der Kartenbau nur 10.84, 10.86 und 10.87.

80. **Tisch und Spieler** (Notizen: „Tisch nicht mittig zwischen Stühlen“, Mrs. Calloways Veranda;
    „Jetzt steht die Uhr genau vorm Brett aus der Perspektive eines der Stühle“, Clubraum). Stehen
    links und rechts eines Tischs Stühle, die zu ihm schauen, beginnt die Tischplatte auf Höhe der
    Lehnen (± 10 Pixel, üblich sind 7), und die Schachuhr liegt vor oder hinter dem Brett, nie
    zwischen Brett und Spieler. Waagrechte Mitte von Tisch und Brett regelt 10.79.
81. **Nichts übereinander auf einer Platte** (Notiz: „Auf dem Asset des Tischs liegt schon ein Buch,
    jetzt das Brett auf dem Buch“). Was auf derselben Platte liegt, überdeckt sich nicht, und nichts
    liegt auf dem, was im Tischbild schon gezeichnet ist (Liste `BELEGT`, etwa der grüne Schreibtisch
    mit Buch und Flasche; leere Fassung `mf14SchreibtischLeer`).
82. **Steg über Wasser** (Notiz: „Das Stegasset hat Wasser drunter, das Asset steht aber teilweise auf
    dem Gras“). Ein Steg liegt über Wasser oder Brückenboden; ein Bild mit eingemaltem Wasser (mehr als
    ein Zehntel wasserblaue Pixel) liegt ganz über Wasser. Eine Brücke darf auch über eine Schlucht
    führen. Für Stege am Ufer gibt es Fassungen ohne eingemaltes Wasser (`mf14StegMorsch`). Gemessen
    wird Pixel für Pixel: Teile ohne Wasser dürfen auf dem Ufer stehen (Mauern eines offenen
    Schleusentors an der Schleusentreppe zwischen Riverton und Ironwood).
83. **Theke an der Wand** (Notizen Diner: „Tresen näher an die Wand“, „Zu weit weg vom Tresen“).
    Hinter einer Theke, an der Hocker stehen, liegt höchstens ein Gang von zwei Reihen bis zur
    Rückwand. Sperrt eine Theke im Bild mehr Reihen, als sie zeigt, bekommt sie eine `maske`, damit
    die Hocker direkt an der Vorderkante stehen können (Hocker selbst: 10.79). Gemessen wird ab der
    sichtbaren Oberkante der Theke und die kürzeste Strecke über ihre Breite: Eine Durchreiche oder
    Tür in der Rückwand verlängert den Gang nicht (Raststätte Crossroads).
84. **Loch im Boden** (Notiz: „Es fehlt das Loch im Boden für die Treppe“, Zimmer und Dachboden). Ein
    Aufgang nach unten auf einer oberen Karte (Ebene nach 10.77) zeigt eine Öffnung im Boden mit
    Kante oder Geländer; das Bild trägt `bodenoeffnung: true`. Stufen auf dem Boden mit Geländer
    darum genügen nicht. Seit 16.11.2026 wird die Öffnung nicht mehr als fertiges Bild gesetzt,
    sondern nach 10.89 gebaut (Loch im Raster, Treppe darunter, Geländer).
85. **Häuser in Menschengröße** (Notiz: „Sofern das keine Hundehütte ist, ist das Haus zu klein“;
    Regel 10.66). Ein Wohnhaus draußen ist mindestens 5 × 5 Kacheln groß (deckend gemessen, eine
    halbe Kachel Spiel). Ausgenommen: Schuppen, Kiosk, Garage, Hütte, Gartenhaus, Zelt, Stand,
    Wartehaus, Stall, Anbau und Häuser einer geschlossenen Häuserzeile, außerdem Bilder mit
    `kleinbau` im Katalog (Begründung als Text; Pfahlhütten der Pelikaninsel) und schmale Stadthäuser
    ab drei Geschossen laut Grundriss, die mindestens 3 Kacheln breit sind (Reihenhaus in Capital). Warum 10.66 durchrutschte: Sie
    war nur eine Regel für das Gutachten, ohne Prüfung im Werkzeug, und das kleine Haus mit grünem
    Dach kam als Ersatz für einen flachen Schuppen (R002) in die Birch Lane.
86. **Fußmatte vor jeder Tür** (Notiz: „Die zweite Fußmatte fehlt“, Diner). Innen liegt vor jedem Feld
    einer Tür in der Südwand eine Fußmatte, bei Doppeltüren also zwei. Keine Matte auf einer Treppe
    vor der Tür (U-Bahnhof Capital: Stufen hinauf zum Rollgitter).
87. **Gerade Straßen** (Notiz: „Die Straße ist teilweise nach unten versetzt, nicht gerade“, Cedar
    Creek). Eine Kante eines Straßenzugs (Asphalt, Landstraße) springt nicht um eine Kachel zur Seite
    und nach höchstens 20 Kacheln zurück. Kurven und Straßen, die breiter werden, sind kein Befund,
    auch keine Schlangenlinie, deren Stufen schräg weiterlaufen (dieselbe Kante springt innerhalb von
    4 Kacheln noch einmal in dieselbe Richtung, Landstraße und Flussweg). Dort springt die Unterkante
    drei Spalten vor der Oberkante; der Zeichner macht daraus schräge Ränder. Springen beide Kanten in
    derselben Spalte, zeichnet er harte Treppen (am 15.11.2026 ausprobiert und verworfen).

Dazu aus denselben Notizen, ohne eigene Prüfung (Gutachten, KARTENPRUEFUNG): Regale und Schränke mit
Blick nach Süden stehen mit dem Rücken an der Nordwand, nicht eine Kachel davor; ein Gegenstand auf
einer Bank liegt auf der Sitzfläche, nicht über der Lehne; ein Weg endet an einem Ziel, nicht an
Büschen; ein Teich hat ein rundes Ufer ohne Treppenkante; unter einer Durchreiche bleibt Platz.

### 10.88 Kollision nach Standfläche (Perspektive) (Grundsatz des Autors, 16.11.2026)

„Jedes Möbel soll möglichst fein so sperren, wie es geformt ist.“ Bei Stühlen, Sesseln, Bänken,
Lampen, Bäumen, Schränken und ähnlichem kann man optisch hinter dem Gegenstand entlanggehen: Die
Lehne oder der obere Teil verdeckt dann den Helden, das ist gewollt und wird nicht gesperrt.
Gesperrt wird nur die Standfläche am Boden (unterer Teil, Beine, Sockel). Dass der Held hinter der
Lehne verschwindet, regelt die Zeichenreihenfolge (Tiefe nach der unteren Kante).

- **Katalog:** `maske_fein` je Möbel (Viertelkacheln, Format wie in Kollision fein); die grobe
  `maske` leitet der Kartenbau daraus ab (`objektform.geformt`, App und Editor gleich). Sie gilt
  ohne Maßstab, ohne Zuschnitt und ohne eigene `maske` der Szene, sonst die grobe Regel.
- **Mit Maßstab** (`massstab` am Objekt, `objektmassstab.py`, 17.11.2026): Die grobe Standfläche
  des Katalogs (`maske`, sonst alles unter der obersten Kachelreihe, ohne `frei_unten`) wächst mit
  dem Bild. Im Raster des gesetzten Bildes sperrt eine Kachel, wenn die Standfläche sie zu mehr als
  einem Viertel deckt, auch der angefangene Rest rechts und unten (Fassade 128 × 144 mit 1,2: die
  Reihe mit der Tür sperrt mit). Der Kartenbau schreibt diese Maske als `maske` an das Kartenobjekt,
  damit die App dasselbe sperrt. Eine eigene `maske` der Szene geht vor. Die Türfelder `tuer` des
  Katalogs gelten für das ungeskalierte Bild; die Prüfung der Übergänge rechnet sie mit dem Maßstab
  um (`objektmassstab.skalierte_tuerfelder`).
- **Vorschlag:** `python -m pipeline.abenteuer.feinmasken [--schreiben] [--boegen ORDNER]`. Zellen
  mit mindestens 4 von 16 deckenden Pixeln in einem Band über dem Fuß des Bildes, nie mehr als die
  bisherige Maske. Band je Art: Stühle, Hocker, Sessel, Bänke, Sofas die untere Hälfte; Tische,
  Theken, Betten alles Deckende (hinter einem Tisch steht man nicht); Schränke, Regale, Geräte an
  der Wand die unterste Kachelreihe; Bäume nur der Stamm; Lampen, Pfosten, Schilder der Fuß;
  Fahrzeuge die unteren 60 Prozent (ohne Dach); Zäune die Linie am Fuß (längs laufende ganz); sonst die
  untere Hälfte. Gebäude, Türen, Brücken, Gleise, Teppiche, Möbel mit `frei_unten`, Verbünde und
  Begehbares bleiben, wie sie sind.
- **Gegenprobe:** `python -m pipeline.abenteuer.feinmasken_pruefung`: Öffnet eine feine Maske eine
  Fläche, die vorher abgeschlossen war (Waldrand, Lücke hinter einer Theke), gilt für dieses Möbel
  die grobe Maske (`ohne_maske_fein` mit Grund). Von Hand gesetzte Masken tragen
  `maske_fein_von_hand` mit Grund; das Werkzeug lässt beide unangetastet.

### 10.89 Treppenloch aus Bildern (Autor, 16.11.2026)

Wortlaut des Autors (Antwort zu RO32): „Loch im Boden, darunter ein Ausschnitt von der im unteren
Raum verwendeten Treppe mit 25 % Transparenz, und um das Loch herum an den Stellen, wo man nicht
durchgehen soll, Geländer.“ Die fertigen Lochbilder aus Gemini (`mf12TreppenlochZimmer`,
`mf12TreppenlochDachboden`, `cc12TreppeAb`) fand er unschön und unflexibel; sie tragen im Katalog
„NICHT MEHR VERWENDEN“. Prüfung: `python -m pipeline.abenteuer.treppenloch`, im Kartenbau als Befund
„Treppenloch:“ (jeder Übergang eines Innenraums auf eine tiefere Karte).

- **Loch:** Leere „ “ im Raster, so breit wie die Treppe (mindestens 2 × 2). Die Auslöser liegen auf
  der ersten Reihe des Lochs (der Zugangsreihe), mit Freigabe (grob oder fein, `freigeben_grund`);
  die Ankunft (`ankunft`) liegt davor auf dem Boden.
- **Treppe darunter:** derselbe Katalogeintrag wie die Treppe im unteren Raum, mit `zuschnitt`,
  `massstab` (meist 1,1) und `deckkraft` 25, ohne Kollision, Ebene ≤ 0. Sie steigt in dieselbe
  Richtung wie unten: Zugang ist die Seite, an der die Treppe oben ankommt.
- **Geländer:** an jeder Seite des Lochs, die weder Wand noch Zugang ist, aus einem Reling- oder
  Zaunsatz (`bauteil_ok`), Ecken und Pfosten aus demselben Satz. In Maple Falls die Reling C
  (`sd6RelingC…`, `mf15GelaenderEckeLinks`, `mf15GelaenderPfostenLinks`, `mf15GelaenderPfostenRechts`);
  hat der Ort einen anderen Stil, ein passender Satz (Bibliothek Cedar Creek: dieselbe Holzbalustrade
  als `cc15Gelaender…` im Stil klassisch). Das Geländer steht auf der Kante, innen im Loch.
- **Vorlage:** Zimmer und Dachboden in Maple Falls (Autor), Bibliothek Cedar Creek (Loch (21..22,
  4..6), Zugang von Norden, Geländer links, rechts und unten). Draußen gilt die Regel nicht: Der
  Abgang zur U-Bahn in Capital ist ein Bauwerk mit Treppe (`ca9UbahnSchacht`).

### 10.90 Kollision gehört dem Möbel (Autor, 16.11.2026)

Der Autor hat Kollision mit dem Pinsel gemalt, solange es keine feinen Möbelmasken gab. Seit 10.88
sperrt jedes Katalogmöbel nach seiner Standfläche; die Ersatzlösungen in Maple Falls sind
zurückgebaut (Stühle und Schaukelstuhl auf dem Dachboden, Sessel im Wohnzimmer, Anrichte, Palme und
Jukebox im Diner).

- Ein Möbel darf seine Kollision an den Pinsel abgeben (`kollision: false` oder leere Maske plus
  gemalte Sperre darunter, mit `begehbar_grund`), aber nur als Ausnahme mit Grund.
- Eine unsichtbare Bodenkachel mit Kollision (so stand eine weiße Fliese unter der Jukebox) ist ein
  Hinweis im Kartenbau (`bauweisen.bodenkacheln_mit_kollision`).
- Pinselfelder, die nichts bewirken, entfallen: Der Kartenbau meldet sie als „ohnehin begehbar“ bzw.
  „ohnehin gesperrt“. Achtung bei groben Sperren: „ohnehin gesperrt“ zählt ganze Kacheln; eine grobe
  Sperre kann fein trotzdem wirken (Holm der Dachbodentreppe im Zimmer) und bleibt dann.

### 10.91 Frisches Essen nur an Tischen mit Gast (Autor, 16.11.2026)

Notiz des Autors zum Diner: „An Tischen, wo frisches Essen steht, sollten auch Personen sitzen.
Andernfalls dreckiges Geschirr oder nichts.“ Prüfung: `python -m pipeline.abenteuer.gedeck`, im
Kartenbau als Befund „Gedeck:“.

- Im Katalog tragen Teller mit Essen, Kuchen, Pfannkuchen, ein volles Glas und Kaffee
  `essen: "frisch"`, benutztes Geschirr `essen: "benutzt"` (`mf16TellerBenutzt`).
- Ein Tisch mit frischem Essen braucht eine sitzende Figur oder einen sitzenden Statisten (`sitzt`);
  jede Person gehört zum nächsten Tisch (höchstens eine Kachel entfernt).
- Im Diner stehen an n1, n1_2, n3 und g1 nur noch benutzte Teller oder nichts; an n2 sitzen die
  Rentnerinnen, an der Theke der Lkw-Fahrer. Andere Karten mit Essen auf Tischen gibt es derzeit
  nicht (Kantine, Raststätte und Gasthaus haben Geschirr nur in Regalen und auf dem Tresen).

### 10.92 Türen in Menschengröße (Autor, 16.11.2026)

„Die Tür eines Hauses auf einer Außenkarte ist mindestens so groß wie die Spielfigur (Breite und
Höhe).“ Anlass: Der Autor hat die vier Häuser der hinteren Reihe in Maple Falls auf 125 %
vergrößert, bis ihre Tür groß genug war. Prüfung: `python -m pipeline.abenteuer.tuergroesse
[--offen]`, im Kartenbau als Hinweis „Tür von … ist … kleiner als die Figur“.

- **Figur:** der PixelLab-Held (`figuren-neu/held-0`, von vorn) mit 17 × 30 Figurenpixeln deckend,
  seit Variante B (16.11.2026) mit 2/3 auf der Karte, also 11⅓ × 20 Kartenpixel
  (`app/src/abenteuer/oberwelt/weltmassstab.ts`); vorher die LimeZu-Figur mit 16 × 22.
- **Tür:** Türrahmen außen im ungeskalierten Bild, gemessen in
  `inhalte/abenteuer/katalog_korrekturen/tuermasse.json`; der `massstab` des Eintrags zählt mit. Zu
  kleine Häuser bekommen einen `massstab` (wie der Autor: 1,25), die Umgebung rückt so wenig wie
  nötig nach. Neue Gebäudebilder bekommen ihr Türmaß beim Eintragen.
- **Obergrenze (Autor, 1.1.2027):** Das Türblatt ist höchstens anderthalb Figuren hoch, gemessen an
  einem Erwachsenen (20 Kartenpixel); auch Flügeltüren öffentlicher Häuser und Scheunentore für
  Personen. Nur Tore für Fahrzeuge, Boote und Pferde dürfen bis zwei Figuren hoch sein. Zu große
  Häuser werden im Ganzen verkleinert, nie nur die Tür, sonst passen Fenster und Stockwerke nicht.
  Innenräume bleiben. Prüfung: `python -m pipeline.abenteuer.tuerobergrenze [--alle]`, Türblätter in
  `inhalte/abenteuer/katalog_korrekturen/tuerblatt.json`; Dauertest „0 Befunde“.
- **Kirchen (Autor, 2.1.2027):** dürfen größer sein („bei Kirchen üblich zum Protzen“); ihr Portal hat
  eine eigene Grenze von 1,75 Figuren (Sorte `portal`).
- **Gleiches Maß in jeder Fassung (Autor, 2.1.2027):** Dasselbe Ding hat in allen Fassungen einer Karte
  dieselbe Größe, Gebäude auch dieselbe Lage. Prüfung: `python -m pipeline.abenteuer.fassungsmass
[--liste]`; Dauertest „0 Befunde“.
- **Marktstände (Autor, 2.1.2027):** Die Markise hängt vor den Waren (Teilbereich im Katalog), und jede
  Ware liegt ganz auf der Platte, nicht auf Pfosten oder Kante. Prüfung:
  `python -m pipeline.abenteuer.markise`; Dauertest „0 Befunde“.
- **Skalierte Bilder** behalten ihre Teilbereiche und Bodenbereiche (Geländer, Podest, Treppe) im
  selben Verhältnis (`teilbereiche.ts`, seit 1.1.2027); gedreht, gespiegelt, beschnitten nicht.
- **Stand 16.11.2026:** gemessen sind die Häuser von Maple Falls und Cedar Creek. Zu klein sind die
  Villen in Maple Falls (Tür 18 × 19, nötig 1,16) und die Ladenfassaden aus Gemini mit Glastür
  (Diner, Waschsalon: 29 × 17, nötig 1,29). Sie bleiben vorerst Hinweis: Das Diner und die Villa
  Whitlock haben Eingänge (`tuer` im Katalog rechnet seit 17.11.2026 den Maßstab ein), und 1,16 bzw. 1,29 sprengt
  die Häuserzeile. Rückfrage an den Autor (AUFGABEN_AUTOR RO33).
- **Innenräume (20.11.2026, Entscheidung des Autors):** Auf Karten mit `innen` zeichnet die App
  alle PixelLab-Figuren 4/3-mal so groß (`INNEN_FIGURFAKTOR` in
  `app/src/abenteuer/oberwelt/weltmassstab.ts`), den Helden also 26⅔ Kartenpixel hoch. Grund: Die
  Möbel innen stammen aus LimeZu Modern Interiors und sind für größere Figuren gezeichnet. Nur das
  Bild wächst; Körper (12 px), Fußkachel und damit Durchlass, Kopfkachel und Figurensperre bleiben.
  Auch mit 16 px Körper bleibt jedes Ziel erreichbar. Diese Türregel gilt weiter für Außenkarten;
  LimeZu-Innentüren (21 px) sind jetzt kleiner als die Figur (Rückfrage an den Autor).
- **Durchlässe (19.11.2026):** Was für Türen gilt, gilt für jeden Durchlass zwischen begehbaren
  Bereichen: mindestens eine Kachel (16 px) frei, nicht nur die 12 px des Körpers. Eine Lücke von
  genau Körperbreite trifft ein Spieler mit Steuerkreuz oder Wischen kaum (Spieler-Durchlauf vom
  18.11.2026, Bergstation Summit City: Spind und Gondelbucht ließen 12 px, der Held kam in drei
  von vier Versuchen nicht zur Seilbahn zurück). Prüfung: `python -m pipeline.abenteuer.durchlass
[--hinweise]` rechnet mit derselben Kollision wie die App (Raster, feine Masken und Felder,
  Figuren, stehende Statisten, das Feld über Sitzenden). Befund: Ein Ziel ist nur durch so eine
  Lücke erreichbar. Hinweis: eine leere Nische dahinter (Sackgasse, in die man sich hineinzwängt).

### 10.93 Möbel im Maß der Figur (20.11.2026)

Anlass: Der Autor sah im Karteneditor eine Parkbank, deren Lehne Kettering bis an die Schultern
reichte; innen waren Stühle so hoch wie der Held. Entscheidung des Autors (Vergleichsseite,
20.11.2026): innen die Figur × 4/3 (10.92), außen jedes zu große Möbel auf den Maßstab der Figur.
Regel: Die Bildhöhe eines gesetzten Möbels liegt im Band seiner Art, gemessen an der Figur (außen 20,
innen 26⅔ Kartenpixel). Bänder, Ausnahmen und Begründung stehen in
`pipeline/abenteuer/proportionen.py`; Prüfung `python -m pipeline.abenteuer.proportionen`, Dauertest
in `pipeline/tests/test_abenteuer_proportionen.py`. Zu große Möbel bekommen einen `massstab` je
Platzierung, unten mittig ausgerichtet (`versatz`), und was `auf` ihnen liegt, denselben Maßstab
(Spieltische mit Brett und Uhr den größten Maßstab im Band, damit beides Platz hat). Gebäude und
Türen bleiben. Bildhöhen neuer Katalogeinträge: `--messen PRIVAT`.

### 10.94 Neue Bilder fügen sich an (Autor, 26.11.2026)

Anlass: Die ersten Gemini-Bilder mit den neuen Prompts (Grasböschung, Schleuse, Sand, Acker) passen
für sich, bringen aber eigene Mauern, eigenes Wasser und eigene Erde mit. Regel: Jedes neue Bild,
das an anderes anschließt (Boden, Wand, Ufer, Mauer, Kante, Teil eines größeren Bauwerks), wird
vor dem Einbau an seine Nachbarn angepasst; freistehende Gebäude und Gegenstände brauchen nur
Maßstab und Sicht.

1. **Farben angleichen:** Wasser, Erde, Gras, Stein und Holz eines neuen Bildes werden auf die
   Palette der Karte umgefärbt, in der es steht (Wasser wie die Wasserkacheln der Karte, Erde wie
   die LimeZu-Erde, Gras wie der Rasen daneben). Kein neues Bild bringt einen eigenen Ton für einen
   Stoff mit, den die Karte schon hat.
2. **Übergänge schließen:** Wo ein neues Teil an vorhandene Teile stößt (Schleusenmauer an die
   Kanalmauer, Böschung an den Weg, Acker an den Rasen), entsteht ein Übergang: zuerst aus dem
   neuen Bild selbst (Kacheln herausschneiden, die die vorhandene Mauer fortsetzen), sonst aus
   dem vorhandenen Satz (dessen Mauer bis an das neue Teil führen), erst danach mit einem eigenen
   Prompt für das fehlende Stück. Böden bekommen ihren weichen Rand vom Bodenwerkzeug.
3. **Auf der Karte ansehen:** Nach dem Einbau ein Foto der Karte (Hintergrund und Vorschau aus
   `kartenbild`) neben dem Zustand vorher; fällt das neue Teil aus der Umgebung heraus (Farbe,
   Kontur, Pixelgröße, Kanten), wird nachgebessert, bevor es gemeldet wird. Das Foto gehört zur
   Meldung des Helfers.

### 10.95 Kollision und Zeichentiefe nach der Kontur (Autor, 28.11.2026)

Auftrag des Autors: „Die Kollision der Objekte in allen Karten möglichst genau an ihre Konturen
anpassen […] Die Assets in der Bibliothek pixelweise beurteilen, ob der Held vor oder hinter dem
Pixel sein darf oder nichts von beiden.“ Beispiele: hinter der Lehne eines Stuhls darf der Held
entlanglaufen, hinter der Sitzfläche nicht; an der Laterne sperrt nur der Sockel; die Treppe zum
Dachboden liegt unter dem Helden, wenn er sie betritt. Erweitert 10.88, ersetzt es nicht.

- **Drei Angaben je Katalogeintrag** (Pixel des ungeformten Katalogbilds): `maske_fein` (Sperre,
  Zellen 4 × 4: weder davor noch dahinter), `sortierlinie` (Fuß des Helden darunter: vor dem Bild,
  darüber: dahinter; ohne Angabe die Regel der Maske in `oberwelt/zeichentiefe.ts`) und
  `ebene: "boden"` (das ganze Bild liegt unter den Figuren, die Sperre bleibt: Treppen, Stege,
  Brücken, Matten). Vorrang in der App: Bodenebene, Sortierlinie, Regel der Maske; eine Ebene oder
  Tiefe aus dem Karteneditor geht allem vor. Der Kartenbau legt Bilder der Bodenebene wie flache
  Möbel auf Tiefe 1.
- **Sitzmöbel:** Sitzfläche und Beine sperren ganz (ab 3 Pixeln unter der hinteren Sitzkante), die
  Lehne nicht; Sortierlinie in der Mitte der Sperre (so liegen Stuhl und Tisch nebeneinander nicht
  über Kreuz).
- **Sessel von der Seite (Befund des Autors, 27.12.2026):** `sitzkante` und `vordergrund.seite`
  nennen die Oberkante der vorderen Armlehne. Das Knie der Sitzenden liegt an ihr, der Rücken vor
  der Lehne, die Armlehne vor den Beinen (`sitzkante.ts`, Prüfung `stationslage`).
- **Fahrzeuge (Befund des Autors, 27.12.2026):** Die Sperre reicht bis 16 Pixel unter die Dachkante
  (je Spalte nach der Kontur). Sonst verschwindet eine Figur ganz hinter dem Aufbau, er wird
  durchscheinend, und sie steht scheinbar im Laderaum (Prüfung `fahrzeugsperre`).
- **Von Hand** (`katalog_korrekturen/kontur_hand.json`, Rechtecke in Pixeln mit Grund): Gebäude mit
  Vortreppe oder Veranda, Sockel. Mit `szenen` gilt die Sperre nur an der Stelle in diesen Szenen
  (`maske_fein` am Objekt), wenn dasselbe Bild anderswo anders steht. Optional `sortierlinie` und
  `teilbereiche` (siehe unten); `--schreiben` trägt sie mit der Sperre in den Katalog ein.
- **Werkzeug:** `python -m pipeline.abenteuer.konturkollision [--ort mapleFalls] [--schreiben]
[--boegen ORDNER]`: Befunde („Sitzfläche“, „Boden“, „Linie zu tief/hoch“, „von Hand“) nach
  `katalog_korrekturen/kontur.json`, Kontaktbögen je Art (rot Sperre, gelb Held dahinter, grün Held
  davor oder darauf, blaue Linie die Sortierlinie) nur lokal nach `buch/arbeit/kontur/`.
- **Bauteile zusammengesetzter Bilder (Wunsch des Autors, 28.11.2026):** „Bei den Gebäudeassets muss
  eine Erkennung drübergehen, die die enthaltenen Komponenten zuordnet: Wand, Treppe, Fenster,
  Veranda, Dach usw.“ (Anlass: Treppen und Mauer der Schule vertauscht.) Je Gebäude, Brücke, Stand,
  Bühne, Pavillon eine Bauteilliste (Typ und Rahmen in Pixeln, Treppe mit `richtung` ihrer offenen
  Seite) in `katalog_korrekturen/bauteile.json`, von Claude am vergrößerten Bild bestimmt (alle 598
  Einträge, 28.11.2026; Regel 7a in CLAUDE.md: Gemini nur für Bilderzeugung). Regeln (`bauteilregeln.py`): Wand oder Sockel mit Dach
  (auch Flachdach auf gleicher Höhe) oder eine Wand ab zwei Kacheln Höhe ist ein Körper und sperrt den Grundriss bis eine Kachel unter die Dachoberkante; Dach, Schornstein,
  Markise, Schild, Fenster verdecken nur; freistehende Wand, Mauer, Zaun sperren ihren Fuß (8 px),
  Geländer, Säule, Pflanze 4 px, Geländer und Zaun in die Tiefe ganz; Treppe, Absatz, Veranda, Steg,
  Brücke sind begehbar; eine Treppe sperrt ihre beiden Seiten neben der offenen als Wangen; ein Absatz
  oder eine Veranda hat links, rechts und vorn eine Mauer, wo keine Treppe anschließt; eine Tür im
  Körper ist Zugang von der Schwelle bis zum Fuß. Sortierlinie am Fuß des Körpers; begehbare Teile
  darüber werden `boden_bereiche` (Held steht auf dem Bild); ohne Sperre über begehbarem Grund
  `ebene: "boden"`. Prüfung: `bauteilpruefung.py` (Verdachtsmuster, Nachbesserung
  „Treppe unten zwischen Seitentreppen“ → Mauer), Bögen `bauteil_bogen.py` nach `buch/arbeit/bauteile/`.
- **Lücken geschlossen (Wunsch des Autors, 28.11.2026: Regeln, die nicht vollständig funktionieren,
  verbessern; Grundsatz: „Alles, was begehbar aussieht, sollte auch begehbar sein. Ich bin kein
  Freund von unsichtbaren Wänden.“)** Neue Typen (`bauteiltypen.py`): `sitzstufe` (Tribüne,
  Zuschauerränge; begehbar wie eine Treppe, je Reihe ein Teilbereich mit der Oberkante der Reihe als
  Linie, Angaben `reihen` und `richtung` der tiefen Seite; nur Lehne, Pfosten, Stirnseiten sperren),
  `hoch` (Tank auf Stelzen, Rotor, Umgang, Galerie, Balkon, Kranbrücke, Traverse: sperrt nie,
  verdeckt; Beine und Leitern darunter als `saeule` oder `sonstiges`), `massiv` (Denkmal, Lok auf
  Sockel, Fels, Brunnenbecken von vorn: sperrt die Grundfläche vom Fuß bis `tiefe` Pixel darüber,
  Linie am Fuß), `flaeche` (Becken, Sitzinsel, Brunnen von oben: sperrt den ganzen Rahmen, Linie in
  der Mitte; beide mit `form: "ellipse"` nur die Ellipse), `auslage` (Kasse, Dosenpyramide, Vitrine
  auf der Theke: sperrt nie, die Theke sperrt), `schwelle` (Bodenplatte vor der Tür, Rinne: begehbar,
  ohne Mauer). **Tür:** Zugang nur, wenn ihre Unterkante höchstens eine Kachel über dem Fuß der Wand
  unter ihr liegt oder ein begehbares Teil an ihrer Schwelle anschließt; sonst verdeckt sie nur
  (Obergeschoss, Dach). **Körper:** Ein Dach bestimmt die Oberkante nur in seinen Spalten; Körper mit
  verschiedenem Fuß (zurückgesetzter Seitenflügel) bleiben getrennt (kein Hüllrechteck) und bekommen
  `teilbereiche` mit ihrem Fuß als Linie. **Vordach** (`dach` ohne Wand, `hoch`, `markise` mit Säulen)
  über Stützen: darunter begehbar, das Dach knapp über der vordersten Stütze, jede Stütze mit ihrem
  Fuß als Linie (`bauteiltiefe.py`). **Kanten:** Eine Treppe (oder ein anderes begehbares Teil) an
  einem Teil der Kante eines Absatzes öffnet nur diesen Teil (Pfahlhaus mit Leiter); ein erhöhter
  Absatz (im Körper oder auf einer Wand: Dachterrasse) hat auch hinten eine Mauer, wo kein Körper
  dahinter sperrt. **Abgleich mit dem Bild:** Mit dem Katalogbild sperrt nur eine Zelle, in der
  mindestens ein Viertel der Pixel deckt (Schatten, Giebelecken, zu weit gezogene Rahmen sperren
  nicht). Prüfung „unsichtbare Wand“ (`python -m pipeline.abenteuer.bauteilpruefung`): gesperrte
  Zellen über fast durchsichtigen Pixeln, Ziel 0, Ausnahmen nur mit Grund in `AUSNAHMEN`; dazu die
  Zellen, die die Rahmen ohne Bild sperren würden (Hinweis zum Nachziehen der Rahmen). Flächen, die
  erreichbar aussehen, aber keinen sichtbaren Zugang haben (Bühne ohne Treppe), sind Befunde für die
  Bildwahl, keine unsichtbare Wand.
- **Pilot Maple Falls (28.11.2026):** Dachbodentreppe im Zimmer auf der Bodenebene, Freitreppe der
  Schule begehbar bis zur untersten Stufe mit sperrenden Wangen, Sockel des Fahnenmasts, Laternen
  ohne Zaun mit Sockel (die in der Zaunlinie behalten `vorn`), Sitzflächen der Stühle, Bänke und
  Sessel. Die übrigen Orte folgen in Phase 2.
- **Handangaben erweitert (Phase 2C):** In `kontur_hand.json` stehen neben `sperre` wahlweise
  `kollision: true` (ein Bild ohne Kollision bekommt eine, etwa Felsbogen, Stützrahmen im Stollen,
  Basketballkorb), `sortierlinie` und `ebene`; eine leere `sperre` heißt: mit Kollision gezeichnet
  (Tiefe nach der Linie), aber ohne Sperrzelle (Hausboot im Wasser, das Wasser sperrt schon).
  Gebäude mit Vortreppe oder Veranda: Haus bis zur Fassadenunterkante, Treppe und Veranda frei,
  Wangen, Geländer und Pfosten sperren (Schule Hochebene, Chalets Summit City, Wohnwagen);
  Vordächer sperren nicht, die Zapfinsel darunter schon (Tankstellen).
- **Z-Prüfung** (`python -m pipeline.abenteuer.konturkollision_tiefe [--ort KENNUNG] [SZENE …]`,
  Dauertest „0 Befunde“, ohne Bilder): an jeder erreichbaren Stelle des Helden mit der Tiefe der App
  (Karte, Bodenebene, Sortierlinie, Maske; `heldtiefe.ts`) zwei Fehler: ein Bild, das man betritt
  (Treppe, Steg, Brücke, Teppich, Rampe), liegt über dem Helden, der darauf steht (Saloontreppe
  Ghost Town); ein aufrechtes Bild (Haus, Zaun, Fahrzeug, Boot, Stütze, Kamin …) liegt flach unter
  ihm, obwohl er dahinter steht (geparkte Autos in Crossroads, Kamin an der Wand der Hütte in Summit
  City, Felsbogen am Canyonrand). Bilder mit `vorn` (Überführung über dem Pfad) zählen nicht als
  betreten; geprüfte Ausnahmen mit Grund in `GEPRUEFT` (Glasbrücke: Autos fahren darunter).

- **Phase 2A Katalogarten (28.11.2026, `konturkollision_arten.py`):** Tische und Schreibtische,
  niedrige Schränke, Kommoden, Theken und Tresen (bis 24 Pixel sichtbar) sperren die ganze Platte
  ab der Zelle unter der hinteren Kante (man steht nicht hinter der Tischplatte im Tisch); Buden
  und Stände mit Dach, Schalter mit Rückwand und Einträge mit grober `maske` samt Grund bleiben.
  Betten sperren die Liegefläche, das Kopfteil verdeckt. Zäune und Geländer, die längs laufen
  (höchstens eine halbe Kachel breit, keine Pfosten oder Poller), sperren die ganze Linie. Bänke
  ohne Lehne (bis 18 Pixel sichtbar) und Bänke längs sperren die ganze Sitzfläche. Sitzmöbel von
  hinten (Name mit „Hinten“ oder „Ruecken“, Befund des Autors 28.11.2026) sperren Lehne und Sitz bis
  zum Fuß, ohne die oberste Pixelreihe (`konturkollision_sitz.ganze_flaeche`); Stühle und Hocker
  erst ab ihrer zweiten Kachelreihe, dort steht der Tisch. Masten, Ständer, Stative, das Karussell: nur der Fuß sperrt
  (von Hand). Steht in einer Szene ein Stuhl oder Hocker in der obersten Kachelreihe eines Tisches,
  behält diese Stelle die alte Maske (`maske_fein` am Objekt), der Stuhl sperrt dort ohnehin.

- **Teilbereiche** (`teilbereiche`, Phase 2B, 28.11.2026): Teile eines Bildes mit eigener Tiefe,
  wenn eine Sortierlinie nicht reicht (Veranda: der Held steht vor der Hauswand, aber hinter dem
  Geländer). Format im Katalog oder in `kontur_hand.json`:
  `"teilbereiche": [{"rechteck": [x0, y0, x1, y1], "sortierlinie": n}]` oder statt der Linie
  `"ebene": "boden"` (Teil unter allen Figuren); Pixel des ungeformten Katalogbilds, Ende
  ausschließlich, Bereiche ohne Überlappung. Der Rest des Bildes behält `sortierlinie` des Eintrags.
  Die App (`oberwelt/teilbereiche.ts`) zeichnet jedes Teil als beschnittenes Bild mit eigener Tiefe,
  die Zeichentiefe des Helden (`heldtiefe.ts`) sieht jedes Teil als eigenes Möbel mit den
  Sperrzellen darin. Die Sperre bleibt `maske_fein` des ganzen Bildes. Mit Form aus dem Karteneditor
  (Drehung, Spiegeln, Maßstab, Zuschnitt) oder eigener Tiefe bleibt das Bild ganz. Beispiel: Villa
  in Port Delacroix (`pd7Villa2`, seit der Probe aus den Bauteilen): Linie 170 an der Hauswand,
  Teile Geländer mit Linie 206 und Pfosten mit 184. Daneben liest die App `boden_bereiche`
  (bauteilregeln.py): Rechtecke im Bild, steht der Fuß des Helden darin, wird er über dem ganzen
  Bild gezeichnet (`heldtiefe.ts`, `teilbereiche.ts bodenbereiche`); einfacher, aber ohne Geländer
  vor dem Helden. Teilbereiche, wo der Held vor einem Teil und hinter einem anderen steht.
- **Teilbereiche flacher Bilder** (Befund 2.12.2026): Brücken, Stege und Bühnen der Bodenebene
  (oder ohne Kollision) bekommen vom Kartenbau die Tiefe 1. Sie zählt wie die Vorgabe der
  Bildunterkante (`tiefeIstVorgabe` in `teilbereiche.ts`, `heldtiefe.tiefe_ist_vorgabe`), die
  Teilbereiche gelten also auch hier: Das Deck bleibt unter allen Figuren, das südliche Geländer
  (Teilbereich mit seinem Fuß als Linie) liegt über dem Helden auf dem Deck, das nördliche (Linie an
  seiner Oberkante) unter ihm. Eine Ebene aus dem Karteneditor (Tiefe 1 + Ebene) bleibt eine eigene
  Tiefe, das Bild ganz. Die Z-Prüfung meldet „Geländer darunter“ (`gelaendertiefe.py`): Held auf
  einem Bild, das man betritt, eine Sperrzelle der `maske_fein` (auch ohne Kollision) in den Spalten
  seines Fußkörpers reicht bis eine Kachel unter seine Füße, und ihr Bildteil liegt unter ihm. Und sie
  meldet „Geländer deckt“: Held auf dem Deck (Sperre darüber und darunter), ein quer liegender
  Teilbereich mit Linie über ihm beginnt mehr als 3 Pixel über seiner Fußlinie (6.14).
- **Aufsätze flacher Bilder** (`aufsaetze`, Befund des Autors 2.12.2026: der Held stand auf dem
  Basketballkorb im Park von Maple Falls): Aufrechte Teile in einem flachen, deckenden Bild
  (Körbe im Spielfeld `mf6Basketballplatz`) liegen als eigene, freigestellte Bilder genau auf
  ihren Pixeln darüber, mit Sortierlinie und Sperre am Fuß wie eine Laterne
  (`mf6BasketballkorbLinks`/`Rechts`, privat `werkzeuge/basketballkorb_frei.py`). Teilbereiche
  taugen dafür nicht: Ein Rechteck um den Korb nähme den deckenden Belag mit. Das flache Bild nennt
  sie im Katalog: `"aufsaetze": [{"moebel": NAME, "versatz": [dx, dy]}]` (Pixel ab seiner linken
  oberen Ecke); jede Szene setzt sie genau dorthin. Die Z-Prüfung (`konturkollision_tiefe.py`,
  `aufsaetze.py`) nimmt ein flaches aufrechtes Bild nur mit Aufsätzen oder Grund in `GEPRUEFT` aus
  und meldet fehlende oder verrutschte Aufsätze (Dauertest „0 Befunde“).
- **Probe der Ableitung (28.11.2026, vor dem Ausrollen):** (1) Freistehende sperrende Teile vor
  oder hinter der Linie des Bildes (Geländer und Mauer an der Vorderkante einer Veranda oder eines
  Absatzes, Pfosten, Säulen, Kübel, Zaun vor dem Haus) bekommen einen Teilbereich mit ihrem Fuß als
  Linie (`bauteiltiefe.vorbauten`); nicht Teile im Körper, nicht Geländer, Zäune, Mauern, die in die
  Tiefe laufen, nicht Teile mit dem Fuß auf der Linie. (2) Stützen eines Überdachs, deren Fuß auf
  der Linie des Bildes steht (höchstens eine Zelle daneben), bleiben im Rest des Bildes (Wasserturm:
  Bein und Leiter sonst zwei Teile derselben Tiefe). (3) Heldtiefe (App und Pipeline): steht der Held
  hinter einem Teil und neben einem anderen mit genau derselben Tiefe, liegt er knapp darunter statt
  im Widerspruch (Restteile neben Teilbereichen); die Widersprüche aller Karten fielen damit von
  2797 auf 1434 (Obergrenzen in heldtiefe.obergrenzen.json).
  (4) Eine Treppe, zwischen deren Wangen kein Held (12 Pixel) passt (Leiter
  am Pfahlhaus, Stufen am Wohnwagen), hat keine Wangen. (5) Jede Veranda und jeder Absatz braucht
  einen sichtbaren Zugang (`bauteilpruefung.podeste_ohne_zugang`, Verdacht „ohne Zugang“): fehlt er
  in der Liste, wird er ergänzt (Villa: Schwelle in der Lücke des Geländers); fehlt er im Bild,
  steht der Eintrag mit Grund in `OHNE_ZUGANG` (Befund für die Bildwahl). (6) `--schreiben` setzt
  oder löscht alle abgeleiteten Felder (`maske_fein`, Grund, grobe `maske` passend zur feinen, mehr
  als ein Viertel einer Kachel; `sortierlinie`, `ebene`, `boden_bereiche`, `teilbereiche`;
  `frei_unten` bleibt für die Kartenregeln), entfernt die alte Handangabe aus `kontur_hand.json` und
  setzt an jedem skalierten Szeneneintrag des Bildes die feine Maske aus den Bauteilen
  (`maske_fein` am Eintrag; mit `massstab` gilt die feine Katalogmaske sonst nicht: hellblaues
  Holzhaus in Maple Falls, Befund des Autors 28.11.2026).
- **Container in Draufsicht** (Befund des Autors 28.11.2026, Foto: der Held lief über den
  Müllcontainer in Maple Falls): Müll- und Frachtcontainer zeigen den Deckel von oben, er ist Tiefe;
  die ganze Grundfläche vom Fuß bis zur Oberkante des Deckels sperrt (von Hand in
  `kontur_hand.json`), Linie in der Mitte. Kisten- und Kartonstapel zeigen dagegen Höhe (oben frei:
  dahinter verdeckt).
- **Bauteile** (`katalog_korrekturen/bauteile.json`, Vorgabe des Autors 28.11.2026: „Nur mit diesem
  Wissen lässt sich sinnvoll über die Kollision entscheiden“): je Bild aus mehreren Objekten die
  Bauteile mit Typ (dach, wand, sockel, fenster, tuer, treppe, absatz, veranda, gelaender, saeule,
  markise, schild, schornstein, zaun, pflanze, sonstiges), Rahmen in Bildpixeln und Hinweis (bei
  Treppen die Richtung), dazu `geprueft`. Die Sperren in `kontur_hand.json` folgen daraus (Grund).
- **Gebäude Akt 1 bis 2 (Phase 2B, 28.11.2026):** Cedar Creek, Riverton, Ironwood, Lockport, Port
  Delacroix, Steinbruch, Sternwarte, Goldmine und die Wege dazwischen. Je Gebäude in
  `kontur_hand.json`: Grundfläche von 16 px unter der Oberkante bis zum Fassadenfuß über die ganze
  Bildbreite (seitlich bis an den Rand wie bisher, schmale durchsichtige Ränder öffneten sonst
  Lücken zum Nachbarn und Widersprüche der Zeichentiefe), `sortierlinie` am Fassadenfuß; was unter
  dem Fuß liegt (Vortreppe, Stufen unter dem Vordach), ist begehbar, Wangen, Pfosten, Bänke und
  Laternen davor sperren. Türme (Schlot, Silo, Wasserturm) sperren nur am Fuß und verdecken den
  Helden dahinter. Teilbereiche: Villa und Musikhaus in Port Delacroix, Kirche in Ironwood (Stufen
  zwischen den Pfeilern). Türauslöser vor einer jetzt begehbaren Treppe tragen `durchgang: "oben"`
  (Kantine Ironwood, Musikhaus). Ausgelassen mit Grund:
  Seiteneingang der Bibliothek (eigene Treppenmaske), Pavillon Riverton (Maske der Szene mit
  Maßstab), Stolleneingang, Stellwerk am Bahndamm (Bild 63 px hoch, Fuß im Raster nicht
  darstellbar). Bilder mit Maßstab in der Szene behalten dort die grobe Regel, die Sortierlinie
  gilt skaliert.
