# Übergabe: Kollision aus den Bauteilen für Akt 3

Zweig `uebergabe-kontur-akt3`, Grundlage `beta` 4821a43, 28.11.2026. Auftrag: Kollision und
Zeichentiefe aus `katalog_korrekturen/bauteile.json` (Regel 10.95, `bauteilregeln.py`) für die
90 Katalogeinträge von Akt 3 einsetzen. Privates Paket gelesen, dort nichts geändert.

## Geänderte Einträge (alle 90 mit `bauteilregeln --schreiben`)

by9HuetteKrebs by9HuetteTheron dd6Bruecke1879 dd6Felsbogen dd6Wasserturm ds6BahnhofAlt ds6Garage
ds6TankstelleGross ds8Containerhaus ds8Huette ds8WohnwagenKlein fzDeckhausGemini fzKioskGemini
n4Leuchtfeuer n4PfahlhausBlau n4PfahlhausRot n4PfahlhausWeiss pd17Turnhalle pd18MusikhausNeu
pd18MusikhausRuine pd6Gebaeckstand pd6HausGross pd6Rohbau pd6Werkstatt pd6Zelt pd6ZeltFlach
pd7Hausboot pd7Laden1 pd7Laden10 pd7Laden4 pd7Laden7 pd7Markt2 pd7Markt5 pd7Reihenhaus2
pd7Stadthaus pd7Villa2 rv5Kaffeekiosk rv5Schuppen rv8MietshausB sa8Angelladen sa8Baeckerei
sa8Eisdiele sa8Eisenwaren sa8LadenA sa8LadenB sa8Metzgerei sa8Musikladen sa8Polizei2 sa8Postamt3
sa8WohnhausA sa8WohnhausB sa8WohnhausC sa8WohnhausD sa9WohnhausE sb10HotelBayview
sb10KaffeebecherKlein sb18LeuchtturmRotWeiss sb27Faehrkasse sb27Fahrradstaender sb27Sitzinsel
sb5AkademieBau sb5BrunnenWasser sb5Faehrhaus sb5Hafenmeisterei sb5Kurzwaren sb5LabGlas sb8Condo45
sb8Condo52 sb8LadenBimbum sb8LadenCoolies sb8LadenDanger sb8LadenEis sb8LadenFitness
sb8LadenGroove sb8LadenMusik sb8LadenPlume sb8Markt3 sb9KonzernturmHoch sb9TunnelportalFlach
sd6SteglLaengs4 wds6Motelzeile ws5Rasthaus ws5Steg6 ws5TankstelleGross ws5Wartehaus wsgDeck16
wsgDeck4 wsgPlatte wsgRampeOst wsgRampeWest

Geschrieben in `moebel/{bayou,desert-springs,pelikaninsel,port-delacroix,riverton,silicon-bay,
weg-delacroix-desert,weg-desert-summit,weg-ironwood-silicon,weg-silicon-delacroix}.json`; skalierte
Szeneneinträge mit feiner Maske in `szenen/silicon-bay-altstadt.json` und
`szenen/weg-ironwood-silicon-raststaette.json`. `--schreiben` hat die alten Handangaben dieser
Einträge aus `kontur_hand.json` entfernt (19 Stück, alle aus der Liste oben, keine fremden).
Riverton-Einträge (rv5, rv8) stehen in `moebel/riverton.json`, aber nur in Akt-3-Karten.

Alle 90 Bögen angesehen (`bauteil_bogen`, nur lokal in `buch/arbeit/bauteile/`).

## Berichtigungen an bauteile.json

- **pd6Zelt:** Nur Dach und Tür, also kein Körper: Die Ableitung ergab 0 Sperrzellen, der Held
  wäre durch das Zelt gelaufen (vorher grobe Sperre). Neu ein Teil `massiv` [6, 20, 58, 62] mit
  Tiefe 28: Die Grundfläche sperrt, hinter der Spitze steht der Held verdeckt (88 Sperrzellen,
  Linie 60).
- **pd7Hausboot:** Der Rumpf im Wasser (`sonstiges`) sperrte Wasserfelder; der Kartenbau von
  `bayou-steg` meldete „steht auf Wand oder Wasser“. Früher stand dafür eine Handangabe „keine
  eigene Sperre, das Wasser sperrt schon“. Rumpf jetzt `hoch` (verdeckt nur). Folge:
  `bauteilpruefung` zählt einen Verdacht mehr („Teil in der Höhe ohne Stütze“, 9 → 10), der hier
  richtig ist (das Boot schwimmt). Wer will, nimmt den Fall in eine Ausnahmeliste auf.

Sonst nichts berichtigt. Beobachtet, aber gelassen: ds8Huette hat eine zweite „Tür“ an einer
Bretterwand (nur 4 px Zugang am Fuß, harmlos); dd6Bruecke1879 ist als Bahnbrücke begehbar.

## Szenen

Kartenbau aller 21 Szenen mit diesen Einträgen: alle „in Ordnung“ (bayou-steg nach der
Hausboot-Berichtigung). Geänderte Karten: silicon-bay-altstadt, weg-ironwood-silicon-raststaette,
crossroads-aussen, crossroads-aussen-gatter-offen.

**Crossroads, Motelwirtin:** Der Gang vor den Motelzimmern (wds6Motelzeile, Bildfuß) ist jetzt
begehbar. Dadurch lief die Wirtin auf Reihe 33 mitten auf einem 4 Kacheln breiten Streifen
(Dauertest `laufbahn` rot). `laufbahn --beheben` schlug die Wiese darunter vor (Reihe 35); ihr
`tun` lautet aber „fegt den Gang vor den Zimmern“. Sie läuft jetzt auf dem Gang selbst:
`feld` [49, 32], `von` 44,32, `bis` 55,32 (am Rand, unter der Fassade), in beiden Fassungen.
Laufbahn, Figurensperre, Lageangabe und Tagesablauf danach 0.

## Obergrenzen der Zeichenwidersprüche (heldtiefe.obergrenzen.json)

| Szene                                   | vorher | nachher | neu erreichbar | an schon freien Feldern |
| --------------------------------------- | ------ | ------- | -------------- | ----------------------- |
| bayou-steg                              | 5      | 18      | 5              | 8                       |
| desert-springs-aussen (+ meisterschaft) | 82     | 152     | 74             | 0 (4 weggefallen)       |
| port-delacroix-aussen (+ musikhaus-neu) | 62     | 96      | 33             | 14 (13 weggefallen)     |
| silicon-bay-aussen                      | 8      | 52      | 33             | 11                      |
| silicon-bay-altstadt                    | –      | 5       | 3              | 2                       |
| silicon-bay-hafen                       | –      | 10      | 1              | 9                       |
| weg-ironwood-silicon-raststaette        | 10     | 46      | 25             | 11                      |

Summe aller Szenen 1394 → 1710 (Obergrenzen-Summe 1434 → 1750). Alle anderen Szenen unverändert.

Gründe:

1. **Neu erreichbare Fläche (die Mehrheit, 174):** Die feine Sperre sperrt nur noch deckende
   Pixel; die durchsichtigen Ränder der Gebäudebilder und Gänge (Motel, Veranden) sind jetzt
   begehbar (Grundsatz: was begehbar aussieht, ist begehbar). Freie Felder z. B. Desert Springs
   18393 → 19133, Port Delacroix 29262 → 31937. Dort steht der Held am Rand eines Gebäudes neben
   einem kleinen Teil (Leiter, Fässer, Holzscheite, Reifen, Kaktus, Motelschild), das die Regel
   nicht zugleich über und unter ihm ordnen kann.
2. **An schon vorher freien Feldern (55):** Systematischer Versatz. Die Sortierlinie aus den
   Bauteilen liegt am Fuß des Körpers, meist am Bildfuß (Tiefe = y + Höhe). Nachbarteile ohne
   Sortierlinie haben die Standardtiefe des Kartenbaus y + Höhe − 8 (`kartenbau.py`, K // 2).
   Ein Teil mit gleichem Fuß direkt neben dem Gebäude (Plakat neben Kurzwaren, Fässer neben der
   Hütte Theron, Imbisswagen neben dem Rasthaus, Leiter an der Werkstatt) liegt damit 8 px
   „dahinter“, der Held in der Lücke bekommt einen Widerspruch. Betrifft alle Akte gleich;
   **Vorschlag für den Hauptchat:** zentral angleichen (Sortierlinie der Bauteile oder
   Standardtiefe), nicht je Szene flicken. Nicht von mir geändert, weil es fremde Katalogeinträge
   und gemeinsame Werkzeuge betrifft. Selbstwiderspruch sb27Sitzinsel (4 Punkte: Pflanzkübel mit
   Linie 30 über dem Ring mit Linie 24) gehört auch hierher.

In der App sieht man die Widersprüche kaum: Die Regel fällt auf den Fußpunkt zurück, und die
Überlappung ist meist nur der durchsichtige Bildrand.

## Offene Fälle

- Versatz Sortierlinie/Standardtiefe (oben, Grund 2), zentral zu lösen.
- Verdacht pd7Hausboot (Rumpf `hoch` ohne Stütze) ist gewollt.
- wsgRampeOst/West, wsgPlatte, wsgDeck: Glasbrücke als Bodenebene ohne eigene Sperre
  (Wasser/Rand sperrt); falls dort seitlich unter die Rampe gelaufen werden kann, im Spiel ansehen.

## Prüfergebnisse (nachher; in Klammern vorher)

- `konturkollision_tiefe`: 0 Befunde (0)
- `konturkollision_tiefe --widersprueche`: siehe Tabelle, alle innerhalb der neuen Obergrenzen
- `bauteilpruefung`: 0 unsichtbare Wandzellen (0); 10 Verdachtsfälle (9, + Hausboot)
- `durchlass`: 0 Befunde, 34 Hinweise (33)
- `figurensperre`: keine Figur versperrt einen Weg (gleich)
- `ansprechziel`: 0 Befunde, 29 Hinweise (gleich)
- `uebergaenge`: 3 Befunde (3, dieselben, Belagwechsel an Kartenrändern, nicht von hier)
- `tagesablauf`: 0 (0); `laufbahn`: 0 (nach der Motelwirtin); `lageangabe`: 0 offen
- `sichtbarkeit`: 34 Funde, 0 offen (gleich); `anwesenheit`: 32 Funde, 0 offen (gleich)
- `SVGA_PRIVAT=… python -m pytest -q -k "not chaos" pipeline/tests`: 2260 bestanden, 22
  übersprungen
- `ABENTEUER_SIMULATION=1 python -m pytest -q pipeline/tests/test_abenteuer_simulation.py`:
  4 bestanden
- `node skripte/erzeuge-typen.mjs && npm run pruefen`: 598 Dateien, 3902 Tests bestanden
- Fotos vorher/nachher an 6 Stellen (Tabakladen Port Delacroix, Eisladen Silicon Bay, Tankstelle
  Desert Springs, Pfahlhaus Pelikaninsel, Rasthaus, Fährhaus Hafen), Stand Akt 4: nur lokal in
  `buch/arbeit/kontur-akt3/` (vorher, nachher, vergleich-*.png); vor den Fassaden unverändert.
