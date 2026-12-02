# Natur der Außenkarten: Nadelbäume, Graskreise, Nadelstreu, Felskanten (2.12.2026)

Befund des Autors (2.12.2026, sinngemäß): Im Spiel gibt es scheinbar nur Laubbäume, auch wo
Nadelwald hingehört (Zedernpfad, Zedernwald, Pinewood Camp, Berge, Summit City). Unter jedem Baum
liegt ein grüner Graskreis, der zum Bild gehört; auf dem braunen Nadelboden wirkt er unecht. Die
Nadelbodenkacheln sind zu braun und zu voll mit Nadeln, der Wald wirkt düster. Oben auf Felsen
hat der begehbare Bereich eine scharfe Kante zum Boden daneben.

## Bestandsaufnahme (Werkzeug `pipeline/abenteuer/natur.py`)

Je Außenkarte: Landschaft (Tabelle `LANDSCHAFT_ORT` und `LANDSCHAFT` im Werkzeug, aus
Ortsprofilen und Szenenbeschreibungen), Böden mit Kachelzahl, jedes Gewächs mit Pflanzenart,
Grasfuß und Boden unter dem Fuß. Der volle Bestand je Karte liegt nur lokal in
`buch/arbeit/natur/bestand.md` (`python -m pipeline.abenteuer.natur --bericht buch/arbeit/natur`).

Gefunden (vor der Arbeit):

| Befund | Zahl | Wo |
| --- | --- | --- |
| Gewächs mit Graskreis auf Nadelstreu | 902 | Zedernpfad 273, Hütten 265, Riesenbäume 263, Zedernwald 70, Pinewood Camp 29 (Bäume, Steine, Pilze, Stümpfe) |
| Graskreis auf Pflaster | 2 | Capital Innenstadt |
| Sumpfzypresse außerhalb des Bayou | 6 | Deich (Weg 5) – dort im Delta richtig, Landschaft jetzt „sueden“ |
| Kaktus auf dem Land | 4 | Schule der Hochebene – Hochebene gehört zur Wüste, Regel angepasst |
| gekaufte Kegelbäume im Nadelwald und Gebirge | 1110 | alle Wald- und Bergkarten (runde Kegel, wirken wie Büsche) |

Ursache „nur Laubbäume“: Die gekauften Nadelbäume (Camping Tree 182, 206, 230, City Tree 5) sind
glatte Kegel und Flammenformen ohne Zweigspitzen, alle mit Graskreis. Der Katalog nannte sie
Tanne, Kiefer, Zeder; im Bild sah man sie nicht als Nadelbäume.

Der Katalog bekam das Feld `graskreis` (gemessen mit `--messen PRIVAT`: grüner Fuß in den
unteren drei Bildreihen) für 28 Laubbäume und Stümpfe ohne `untergrund`, und das Feld `flora`
(nadelbaum, laubbaum, totholz) für die neuen Bilder.

## Neue Bilder (Gemini, Regel 7a)

21 Aufträge (`ki-roh/gemini-api_02-12_natur/auftraege_n.py` im privaten Paket), freigestellt und
zugeschnitten mit `werkzeuge/gemini_natur_0212.py`, jedes Bild vergrößert geprüft (Hintergrund
durchsichtig, kein Graskreis, kein Magentasaum, Stamm unten bündig):

- Nadelbäume: Fichte 32 × 64 (zwei Fassungen), hohe Fichte 48 × 96, Gelbkiefer 48 × 80, hohe
  Gelbkiefer 48 × 96 (die hohen Bäume sind auf der 96-px-Leinwand 86 px hoch, höchstens 4,5
  Figurenhöhen nach `proportionen.py`), junge Tanne und junge Kiefer 32 × 48, rote Zeder 48 × 96, schmale rote
  Zeder 32 × 80 (beide etwas entsättigt), Bergkiefer 48 × 64, verschneite Tanne 32 × 64.
- Ohne Graskreis: Laubbaum 64 × 64, Birke 48 × 80, tote Zeder 48 × 48, Wurzelstock, Waldstein,
  Moosstein.
- Unterholz: Farn, Heidelbeere, Sämling, liegender Baumstamm.

## Umgestellt

- Katalog: `pw7Tanne`, `pw7TanneHoch`, `pw7Kiefer`, `pw7KieferHoch`, `pw7KieferKlein`, `wg4Zeder`,
  `wc5Zeder`, `wg4ZederSchmal`, `wc5ZederSchmal`, `wg4Kegelbaum`, `wc5Kegelbaum`, `wds6Kegelbaum`,
  `wds6Pinie`, `wds6PinieB`, `cc4Nadelbaum`, `cc4NadelbaumB`, `wc5ToteZeder`, `wc5Stumpf`,
  `wg6Stumpf`, `wg6StumpfB` zeigen die neuen Bilder (Sperre am Stammfuß aus dem Bild,
  `untergrund` weg). Neue Einträge in `moebel/natur.json` (`nt…`).
- Szenen: Wo ein Baum größer wurde, bleibt die Mitte seiner Unterkante, wo sie war (Feld und
  Versatz nachgeführt, 1009 Objekte in 16 Szenen). Wo der größere Baum über den Kartenrand ragte
  oder eine Figur verdeckte, steht der gleich große Ersatz (Fichte statt hoher Fichte usw.).
  Jede zweite Bergkiefer ist gespiegelt (sonst wehen alle in dieselbe Richtung).
  Steine und Pilze mit Grasfleck im Zedernpfad und Zedernwald → Waldstein und Pilze ohne Fleck;
  zwei Bäume auf dem Pflaster der Capital-Innenstadt → Laubbaum ohne Graskreis.
- Nadelstreu heller und mit weniger Nadeln (`werkzeuge/nadelstreu_hell_0212.py`, alter Bogen
  gesichert als `ki-roh/nadelstreu_0212_alt.png`): Mittel vorher (102, 62, 51), nachher
  (145, 111, 78), halb so viele Nadeln, Kontrast 60 %.
- Felskanten: Über der gewellten Kante einer Felswand und neben dem Ende eines Bands setzt sich
  der Boden daneben fort (`klippenbild._flaeche_nach_boden`); vorher stand dort der Gras- oder
  Erdstreifen der Kachel (Zedernpfad: oranger Erdstreifen auf Nadelstreu; Gipfel Summit City:
  grüner Streifen am Felsboden). Test `test_flaeche_oben_auf_der_kante_zeigt_den_boden_darueber`.

## Dauerprüfung

`natur` in `pipeline/tests/test_abenteuer_querschnitt.py`, Obergrenze 0 (vorher 912 Befunde und
1110 Kegelbäume). Regel 6.7 und 6.8 in `docs/spiel/KARTENREGELN.md`.

## Offen

- Verschneite Tanne (`ntTanneSchnee`) liegt im Katalog; keine Waldkarte spielt bisher im Schnee.
- Unterholz: begehbares (`ntFarn`, `ntHeidelbeere`, `ntSaemling`) steht bisher nur an 12 freien
  Stellen auf Nadelstreu (Zedernpfad 7, Hütten 5; mit Abstand zu Objekten, Auslösern und
  Figuren). Die übrigen Waldkarten sind so dicht, dass kaum Platz blieb. `ntBaumstamm` und
  `ntMoosstein` (mit Kollision) liegen im Katalog, sind aber noch nicht gesetzt; dafür ist eine
  Sichtprüfung im Karteneditor besser als ein Werkzeug.
- Gekaufte Laubbäume mit Graskreis auf Gras (Städte, Landstraße) bleiben; auf Gras fällt der
  Kreis nicht auf.
