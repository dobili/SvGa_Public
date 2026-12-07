# Hardwaremessung: Welches Gerät braucht das Spiel für ein flüssiges Spielerlebnis?

Stand 7.12.2026 (Wunsch des Autors: die Durchläufe in verschiedenen Leistungsstufen fahren und daraus
eine Empfehlung für Rechenleistung und Arbeitsspeicher ableiten).

## Ziel

Am Ende steht eine Tabelle für die Spielseite und den Play Store:

| Klasse | Erlebnis | Beispielgeräte |
| --- | --- | --- |
| empfohlen | flüssig überall, auch in der Capital Arena und bei Maia | … |
| Mindestens | spielbar, gelegentlich langsamer beim Kartenwechsel | … |
| nicht empfohlen | ruckelt beim Laufen oder lässt den Gegner zu lange denken | … |

Dazu Arbeitsspeicher (Gerät gesamt) und freier Speicherplatz (Paket und Cache).

## Was „flüssig“ heißt (Messgrößen und Schwellen)

Festgelegt, bevor gemessen wird (Empfehlung der Praxis: erst das Budget, dann die Geräte):

1. **Laufen auf der Karte:** Median der Bildzeit höchstens 17 ms (60 Bilder je Sekunde), 99. Perzentil
   höchstens 33 ms. Gleichmäßigkeit zählt mehr als der Spitzenwert: Ein Ruckler pro Sekunde fällt
   mehr auf als 50 statt 60 Bilder.
2. **Tempo des Helden:** Felder je Sekunde gegen das Soll (Zeitlupe-Messung, abenteuer-zeitlupe.spec.ts).
3. **Kartenwechsel:** vom Tippen auf die Tür bis zur ersten Bewegung höchstens 1 s (empfohlen),
   2 s (Mindestens).
4. **Gesprächsfenster und Brett öffnen:** höchstens 300 ms bis sichtbar.
5. **Gegner denkt:** Stockfish und Maia antworten innerhalb ihrer vorgesehenen Bedenkzeit; die Stärke
   darf durch langsame Geräte nicht sinken (Suchtiefe bei fester Zeit).
6. **Speicher:** größter Bedarf der Seite (JS-Speicher und Prozessspeicher des Browsers) über einen
   ganzen Akt und über zwei Stunden Dauerlauf; keine steigende Kurve.

## Stufen

- **Rechenleistung:** Chromium bremst die CPU künstlich (DevTools-Protokoll
  `Emulation.setCPUThrottlingRate`, wie in abenteuer-zeitlupe.spec.ts). Stufen 1, 2, 4, 6, 8, 12, 16.
  Chrome rechnet die Stufen über eine Kalibrierung auf „Mobil, Mittelklasse“ (auf einem typischen
  Entwicklerrechner etwa Faktor 3,6) und „Mobil, untere Klasse“ (etwa Faktor 15) um.
- **Arbeitsspeicher:** Bremsen lässt er sich im Browser nicht; gemessen wird der Höchstbedarf, und
  die Empfehlung rechnet Betriebssystem und Browser dazu.
- **Grafik:** Die CPU-Bremse trifft die Grafikkarte nicht. Deshalb zusätzlich die Bildgröße
  (Hoch- und Querformat, Pixeldichte 2 und 3) und ein Lauf ohne Grafikbeschleunigung als untere
  Schranke.
- **Wärme:** Jede Stufe 10 Minuten am Stück, nicht nur 2 (Bildrate sinkt auf echten Handys nach
  Minuten, wenn sie warm werden; das kann nur ein echtes Gerät zeigen, siehe Eichung).

## Messstrecken (aus dem Spieler-Durchlauf)

Die schwersten Stellen, je Stufe gleich gespielt (Stände aus aktstand.cjs):

1. Maple Falls außen: Laufen quer über die Karte mit allen Statisten und Tieren.
2. Capital Arena außen: größte Karte, viele Figuren.
3. Kartenwechsel Haus ↔ Straße zehnmal hintereinander.
4. Partie gegen Maia und gegen Stockfish (Engine-Zeit je Zug).
5. Langes Gespräch mit Brettbeispielen.
6. Dauerlauf: ein Akt am Stück mit dem Spieler „gründlich“, Speicher- und Bildratenkurve.

## Eichung an echten Geräten

Die Bremsstufen sagen nur „so viel langsamer als der Messrechner“. Um daraus Geräte zu machen:

1. **Leistungsprobe in der App** (verborgen, Einstellungen > Über): ein kurzer fester Rechentest
   (JS) und eine Grafikprobe; Ergebnis als Zahl. Dieselbe Probe läuft im Messrechner bei jeder
   Stufe. Damit wird jede Stufe zu einer Zahl, die auch ein echtes Gerät liefert.
2. **Eichpunkte:** das iPhone 17 Pro des Autors (obere Klasse), ein älteres Android-Gerät, falls
   vorhanden (untere Klasse), dazu die Geräte der Beta-Tester.
3. **Beta (nur mit Zustimmung):** Die Leistungsprobe und die gemessene Bildrate beim Laufen gehen
   anonym mit Geräteklasse ans Dashboard. So prüfen echte Geräte die Tabelle.

## Ergebnis

Je Stufe und Messstrecke: Bildzeit Median und 99. Perzentil, Felder je Sekunde, Zeit des
Kartenwechsels, Engine-Zeit, Speicher. Die Stufe, ab der eine Schwelle reißt, wird über die
Leistungsprobe einer Geräteklasse zugeordnet und ergibt die Tabelle oben. Rohdaten nach
buch/arbeit/hardware/ (nur lokal), Tabelle und Empfehlung hier und auf der Spielseite.

## Umsetzung

1. Messlauf hardware.spec.ts auf der Grundlage von abenteuer-zeitlupe und abenteuer-bildrate:
   Stufen und Messstrecken aus Umgebungsvariablen, Bildzeiten über requestAnimationFrame,
   Speicher über performance.memory und den Prozessspeicher des Browsers.
2. Leistungsprobe in der App (klein, keine Netzverbindung).
3. Läufe verteilt auf die Chats des App-Chats (je Stufe ein Chat, da jeder eigene Kerne hat;
   nie zwei Messläufe im selben Container, sonst stören sie sich).
4. Eichung mit dem iPhone des Autors (ein Tipp in der App, Zahl im Chat nennen).

## Ergebnis der ersten Messung (7.12.2026, Paket P5)

Hochformat (Pixel 7, 412 × 915), Chromium ohne Grafikbeschleunigung (Software-Zeichnen: eher untere Schranke
der Grafik), Spielpaket mit echten Bildern, 90 s Laufen je Karte, 10 Kartenwechsel, 300 s Dauerlauf.
Sieben Läufe (Stufen 1, 4, 6, 8, 12, 16 aus je eigenem Container, dazu Stufe 1 und 2 aus einem weiteren).

| Stufe | Rechnen | Grafik | Bild Median / P99 (ms) | Tempo | Kartenwechsel max (ms) | Engine, 3 Stellungen Tiefe 14 (ms, umgerechnet) | Klasse |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 86 / 77 | 29 / 45 | 16,7 / 16,8 | 1,0 | 276 / 339 | 593 / 610 | empfohlen |
| 2 | 35 | 11 | 16,7 / 16,8 | 1,0 | 955 | 1310 | empfohlen |
| 4 | 18 | 5,9 | 16,7 / 33,4 | 1,0 | 1495 | 2456 | Mindestens |
| 6 | 11,6 | 4,2 | 16,7 / 33,5 | 1,0 | 1838 | 5756 | Mindestens |
| 8 | 8,9 | 2,7 | 33,3 / 83,3 | 1,0 | 3041 | 8071 | nicht empfohlen |
| 12 | 6,5 | 2,9 | 50 / 116,7 | 1,0 | 4076 | 8347 | nicht empfohlen |
| 16 | 5,0 | 1,5 | 33,4 / 100 | 1,0 | 4279 | 8053 | nicht empfohlen |

Zeilen mit zwei Zahlen: zwei Container. **Streuung bei Stufe 1:** Rechnen 10 % (86 gegen 77), Grafik
gut 50 % (29 gegen 45), Kartenwechsel 276 gegen 339 ms. Rechnen taugt als Schwelle, Grafik nur grob.
Tempo: Der Held läuft in jeder Stufe mit dem Solltempo (das Spiel rechnet nach Zeit, nicht nach Bildern); gebremst
wird nur die Bildrate. Speicher: JS-Heap 40 bis 95 MB, alle Chromium-Prozesse zusammen etwa 1,5 GB, in
300 s keine steigende Kurve (JS-Wachstum negativ nach der Karte, also Speicher wird wieder frei).
Gespräch öffnen (Stufe 1 und 2): 52 und 139 ms, Zeile weiter unter 20 ms; die Schwelle 300 ms hält bis Stufe 2.
Brettbeispiele im Gespräch wurden nicht ausgelöst (die gewählten Figuren zeigten keines); offen.

**Vorschlag der Klassen** (Schwellen über die Leistungsprobe, Rechenpunkte als Hauptzahl):

| Klasse | Rechnen | Grafik (nur grob) | Erlebnis |
| --- | --- | --- | --- |
| empfohlen | ab 30 | ab 10 | 60 Bilder je Sekunde, Kartenwechsel unter 1 s |
| Mindestens | 10 bis 30 | 4 bis 10 | gelegentlich ein langes Bild (P99 33 ms), Kartenwechsel 1 bis 2 s |
| nicht empfohlen | unter 10 | unter 4 | Median 33 ms und mehr, Kartenwechsel 3 s und länger |

Einordnung nach Chrome (Stufe 4 etwa „Mobil, Mittelklasse“, Stufe 15 „Mobil, untere Klasse“): Eine
Mittelklasse-Handy liegt demnach im Bereich **Mindestens**, ein Gerät der unteren Klasse ist
**nicht empfohlen**; empfohlen sind Geräte, die höchstens doppelt so langsam sind wie der Messrechner
(obere Mittelklasse und Spitzenklasse, etwa iPhone der letzten Jahre). Das ist eine Umrechnung über
Chromes Eichwerte, keine Messung an Handys: Die **Eichung mit dem iPhone 17 Pro des Autors und einem
älteren Android-Gerät steht aus** (fünf Tipps auf die Versionsnummer, Leistungsprobe, Zahl nennen).

**Bedenkzeit-Regel:** Stockfish läuft im Worker und wird von der Bremse nicht erfasst; umgerechnet über die
Rechenpunkte braucht Tiefe 14 in drei Stellungen bei Stufe 6 gut 5 s, je Stellung etwa 2 s. Die Bots rechnen
aber nach festem Zeitbudget (die App zieht die Bedenkzeit nach Menschenmodell ab, engine/bedenkzeit.ts),
nicht nach fester Tiefe: Ein langsames Gerät erreicht in derselben Zeit eine geringere Tiefe, die Zeit reißt
nicht, die Stärke sinkt leicht (grob eine Tiefenstufe bei Stufe 6, etwa zwei bis drei bei Stufe 16; Schätzung,
nicht gemessen). Nachzumessen wäre die Stärke bei Stufe 8 und höher mit festem Zeitbudget.

## Messlauf und Auswertung (Stand 7.12.2026, Paket P5)

Bau: `cd app && ABENTEUER_PRIVAT=<Paket> npm run build` (Paket = Ordner `spiel/` des privaten
Repositorys; ohne ihn läuft das Spiel mit Platzhaltergrafik, und `npm run pruefen` überschreibt das
Paket in `public/abenteuer`, danach neu bauen). Eine Stufe, ein Container, nie zwei Läufe zugleich:

```bash
cd app && HARDWARE_STUFE=4 CHROMIUM_PFAD=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  npx playwright test --config playwright.durchlauf.config.ts hardware --trace off
node skripte/hardware-auswertung.mjs ../buch/arbeit/hardware     # Tabelle und Klassenvorschlag
```

Angaben: `HARDWARE_STRECKEN` (leistung, maple, arena, wechsel, engine, gespraech, dauer), `HARDWARE_FORMAT=quer`,
`HARDWARE_DPR`, `HARDWARE_LAUF_SEKUNDEN` (90), `HARDWARE_DAUER_SEKUNDEN` (300), `HARDWARE_WECHSEL` (10),
`HARDWARE_STAND` und `HARDWARE_KARTE` (Strecke Gespräch), `HARDWARE_ORDNER`. Ergebnis je Stufe:
`buch/arbeit/hardware/stufe-<N>.json`.

Grenzen der Messung: Die CPU-Bremse trifft nur den Hauptfaden; **Stockfish im Worker läuft ungebremst**
(gemessen: gleiche Zeit bei Stufe 1 und 8). Die Auswertung rechnet die Engine-Zeit deshalb über das
Verhältnis der Rechenpunkte der Leistungsprobe um. Kartenwechsel gemessen zwischen Maple Falls und Park
(zwei große Außenkarten), nicht Haus ↔ Straße. Maia-Partie und Akt-Dauerlauf fehlen; die Strecke
„dauer“ läuft hin und her mit Speicherkurve. Die Strecke „gespraech“ misst das Öffnen des Fensters und die Zeit je Zeile
(Seitenuhr), Brettbeispiele löste sie bisher nicht aus.
