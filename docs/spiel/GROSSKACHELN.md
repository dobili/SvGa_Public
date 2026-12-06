# Großkacheln: Karten in Spielgröße durchsehen

Stand 6.12.2026. Werkzeug `pipeline/abenteuer/grosskacheln.py`, Dauertest
`pipeline/tests/test_abenteuer_grosskacheln.py`.

## Warum

Die acht Funde des Autors vom 6.12.2026 hat keine Prüfung und keine Vorschau der ganzen Karte
gezeigt, wohl aber das Handy. Beispiele: Der Bach über dem Wasserfall war schmaler als der Fall. Das
Brett lag auf der Banklehne. Eine Klippenecke fehlte. Zaunecken trafen sich nicht. Das Finkenschild
war fast so groß wie eine Figur. Vor einer Hüttentür lag Wasser.

In der Vorschau ist eine Kachel 32 Pixel groß, und der Blick geht über die ganze Karte. Im Spiel ist
sie 48 Pixel groß, und man sieht nur einen Ausschnitt.

Die Großkacheln zeigen jede Karte so, wie das Handy sie zeigt. Claude sieht sie Stück für Stück an.

## Was das Werkzeug macht

- Jede Szene wird in Ausschnitte von 390 × 844 Bildschirmpixeln geschnitten. Das ist das Hochformat
  bei ZOOM 3, also 130 × 281 Kartenpixel, wie die Kamera in `app/src/abenteuer/oberwelt/kamera.ts`.
- Die Kacheln überlappen sich, damit die letzte genau am Kartenrand endet. Eine kleinere Karte ergibt
  eine Kachel mit schwarzem Rand.
- Gezeichnet wird wie die Vorschau von `kartenbild.py`: Hintergrund, Möbel und Bauteile, feste
  Figuren, Statisten und Tiere, Tönung. Mit `--doppelt` gibt es jede Kachel zusätzlich in doppelter
  Größe.
- Zu jeder Kachel gibt es eine JSON-Liste mit diesen Angaben:
  - Karte und Ausschnitt in Pixeln und Feldern
  - die sichtbaren Objekte mit Katalogname, Art, Bild, Fußkachel und Rahmen, dazu die Beschreibung
    aus `katalog_korrekturen`
  - die Figuren mit Feld und Tätigkeit
- Bei einem Zustand (Flohmarkt, ausgepackt, Brett weg) vermerkt `uebersicht.json`, welche Kacheln
  von der Grundkarte abweichen. Nur diese brauchen eine Durchsicht.
- Die Ausgabe enthält Paketbilder. Sie gehört nur nach `buch/arbeit/grosskacheln/`, nie ins
  Repository.

Aufruf:

```bash
SVGA_PRIVAT=PRIVAT python -m pipeline.abenteuer.grosskacheln --ort mapleFalls --ziel buch/arbeit/grosskacheln
python -m pipeline.abenteuer.grosskacheln --karte maple-falls-park.json --ziel ORDNER --doppelt
```

Nebenbei ist ein Fehler der Vorschau behoben. `kartenbild.vorschau` zeichnete Möbel nach der Tiefe
der Karte, ihre Auflagen aber nach der Tiefe der App. Brett und Schachuhr lagen dadurch unter ihrem
Tisch und fehlten in jeder Vorschau. Seit dem 6.12.2026 gilt in der Vorschau die Tiefe der App
(`heldtiefe.app_tiefe`).

## Ablauf der Durchsicht (Regel 7a: Claude beurteilt)

1. **Beschreiben.** Je Kachel in wenigen Sätzen festhalten, was zu sehen ist: Gebäude, Wege,
   Wasser, Möbel, Figuren. Die JSON-Liste hilft beim Benennen. Am schnellsten geht es mit zwei
   Kacheln nebeneinander.
2. **Prüfen.** Danach nach Unlogischem suchen:
   - Wege, die ins Nichts führen
   - Türen ohne Zugang oder mit Wasser davor
   - Auflagen neben ihrer Unterlage
   - Zäune und Felsen mit Lücken
   - Größen, die nicht zur Figur passen
   - Gegenstände auf Wegen, die sie versperren
   - Figuren in Wänden
   - Doppeltes, das nicht doppelt sein soll

   Achtung: Ein Gegenstand am Kachelrand erscheint wegen der Überlappung in zwei Kacheln. Das ist
   kein Befund.
3. **Festhalten.** Jeden Befund mit Karte, Feld, Befund, Vorschlag und Schwere (hoch, mittel,
   leicht, Hinweis) nach `buch/arbeit/grosskacheln/befunde_<ort>.md` schreiben.
4. **Beheben oder fragen.**
   - Klare Befunde gleich beheben, danach Kartenbau, Kartenbild und die Dauertests laufen lassen.
   - Was die Szenenbeschreibung ausdrücklich so will, ist eine Rückfrage an den Autor.
   - Befunde im Buch oder in der Geschichte meldet nur der Autor.

## Pilot Maple Falls (6.12.2026)

- **Umfang:** 81 Kacheln aus 15 Szenen, nämlich 7 Grundkarten mit 49 Kacheln und 8 Zustände mit 32
  Kacheln. Von den Zustandskacheln weichen 20 von ihrer Grundkarte ab.
- **Durchgesehen:** 69 Kacheln in etwa anderthalb Stunden, also rund 45 Kacheln je Stunde.
- **Befund „hoch“:** Bretter und Uhren fehlten in der Vorschau. Das ist behoben (siehe oben).
- **Leichte Befunde und Rückfragen (offen):**
  - Holzbrücke auf der Parkstraße (laut Beschreibung gewollt)
  - Parkbank am Fuß der Schultreppe
  - Gartenhaus dicht am Dachfirst der Villa Whitlock
- **Hinweise:** zwei.

## Schätzung für alle Orte

Gezählt sind die Szenen ohne `varianten/` mit dem Werkzeug. Bei den Zuständen ist mit 60 Prozent
abweichenden Kacheln gerechnet (im Pilot 20 von 32). Die Zeit beruht auf 45 Kacheln je Stunde,
ohne die Zeit zum Beheben.

| Ort | Grundkarten | Kacheln | Zustände | Kacheln | zu prüfen | Stunden |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| wegMapleCedar | 3 | 120 | 3 | 90 | 174 | 3,9 |
| siliconBay | 10 | 117 | 0 | 0 | 117 | 2,6 |
| capitalArena | 10 | 112 | 0 | 0 | 112 | 2,5 |
| wegRivertonIronwood | 3 | 107 | 2 | 105 | 170 | 3,8 |
| wegIronwoodSilicon | 4 | 80 | 0 | 0 | 80 | 1,8 |
| wegSummitCrossroads | 2 | 80 | 0 | 0 | 80 | 1,8 |
| wegDesertSummit | 3 | 80 | 1 | 38 | 103 | 2,3 |
| wegDelacroixDesert | 3 | 78 | 0 | 0 | 78 | 1,7 |
| wegPinewoodGhost | 3 | 78 | 0 | 0 | 78 | 1,7 |
| wegCrossroadsPinewood | 2 | 78 | 0 | 0 | 78 | 1,7 |
| wegSiliconDelacroix | 3 | 78 | 0 | 0 | 78 | 1,7 |
| wegGhostCapital | 3 | 76 | 0 | 0 | 76 | 1,7 |
| wegCedarRiverton | 2 | 74 | 0 | 0 | 74 | 1,6 |
| ironwood | 9 | 65 | 3 | 90 | 119 | 2,6 |
| summitCity | 8 | 59 | 0 | 0 | 59 | 1,3 |
| riverton | 7 | 56 | 8 | 162 | 153 | 3,4 |
| portDelacroix | 6 | 54 | 2 | 43 | 80 | 1,8 |
| hochebene | 3 | 53 | 1 | 24 | 67 | 1,5 |
| mapleFalls (Pilot) | 7 | 49 | 8 | 32 | 69 | 1,5 |
| steinbruch | 3 | 39 | 0 | 0 | 39 | 0,9 |
| lockport | 4 | 37 | 2 | 60 | 73 | 1,6 |
| cedarCreek | 5 | 34 | 4 | 34 | 54 | 1,2 |
| ghostTown | 6 | 32 | 1 | 21 | 45 | 1,0 |
| crossroads | 4 | 31 | 1 | 24 | 45 | 1,0 |
| desertSprings | 4 | 31 | 2 | 27 | 47 | 1,0 |
| pinewoodCamp | 1 | 24 | 0 | 0 | 24 | 0,5 |
| pelikaninsel | 2 | 23 | 0 | 0 | 23 | 0,5 |
| bayou | 2 | 20 | 0 | 0 | 20 | 0,4 |
| jahrmarkt | 1 | 18 | 0 | 0 | 18 | 0,4 |
| kuerbishof | 1 | 12 | 0 | 0 | 12 | 0,3 |
| sternwarte | 2 | 12 | 0 | 0 | 12 | 0,3 |
| goldmine | 1 | 10 | 0 | 0 | 10 | 0,2 |
| erinnerungLondon | 2 | 8 | 0 | 0 | 8 | 0,2 |
| erinnerungSiedlung | 1 | 2 | 0 | 0 | 2 | 0,0 |
| **Summe (34 Orte)** | **130** | **1827** | **38** | **750** | **etwa 2280** | **etwa 50** |

**Empfehlung:**

- Ein Helfer übernimmt einen Ort oder einen Weg in einer Sitzung von etwa zwei Stunden. Das sind
  rund 25 Sitzungen, und mehrere Orte können gleichzeitig laufen.
- Dazu kommt die Zeit zum Beheben. Im Pilot war sie klein, weil die meisten Befunde leicht waren.
- Die Wege bringen die meisten Kacheln, weil sie lange Außenkarten sind. Sie lohnen sich zuerst,
  weil dort Zäune, Felsen und Ufer am häufigsten Lücken haben.
