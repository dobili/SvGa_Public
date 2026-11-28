# Übergabe: Auftritte (Tessa läuft vorbei, Juno nie doppelt)

Zweig `uebergabe-auftritte` (von `beta`, Stand 4821a43). Befunde des Autors vom 28.11.2026.

## 1. Tessa, die Joggerin: Vorbeilauf statt Herumstehen und Wegbeamen

**Vorher:** Tessa stand auf der Landstraße herum. Sprach man sie an, sprang sie mit
`#stelle:tessa>62,13` weg und lief dann von oben rechts ins Bild. Bei `tessa_b` (Flussweg) und
`tessa_c` (Zedernpfad) stand sie da, während der Text erzählte, wie sie „entgegenkommt“.

**Allgemeine Lösung „Vorbeilauf“** (orte.json `auftritt.vorbei`, Schema ergänzt):

```json
"auftritt": { "vorbei": { "von": "66,12", "radius": 5, "merker": "tessaLandstrasseGesehen" } }
```

- Die Figur wartet unsichtbar auf dem Feld `von` (außerhalb des Bildes, hoch wie quer).
- Kommt der Held bis auf `radius` Felder (Luftlinie) an ihren Platz, beginnt ihr Gespräch von
  selbst: Die Hülle setzt `merker` und `angesprochen = true` (gleiche Sperren wie „Hauptfiguren
  sprechen an“: 2 s Ruhe nach Kartenwechsel, freie Welt, kein Hinweis, kein Eingangsdialog).
- Das `#gehe:tessa>held>rennt` der ersten Erzählzeile holt sie sichtbar herein.
- Das letzte `#gehe:tessa>zurueckPark>rennt>nebenbei` lässt sie zum Kartenrand weiterlaufen; neu:
  `>nebenbei` – der Dialog wartet nicht auf diesen Weg. Am Übergang blendet sie aus.
- Mit gesetztem Merker steht sie auf dieser Karte nicht mehr (`wennMitVorbei`); das löst keinen
  Neuaufbau aus (nur `wenn` zählt dafür), sie läuft also ungestört hinaus.
- Gesamtsimulation: `stehtZumGespraech` (gesamtsimulation-regeln.cjs) setzt den Merker ebenso.

Dateien: `app/src/abenteuer/regeln/vorbeilauf.ts` (neu, mit Test), `oberwelt/vorbeilauf.ts` (neu),
`oberwelt/useAnsprechen.ts`, `regeln/auftritt.ts`, `oberwelt/auftrittsschicht.ts`,
`oberwelt/weltdaten.ts`, `oberwelt/useWeltladen.ts`, `oberwelt/gefuehrterweg.ts`, `oberwelt/useBuehne.ts`,
`schemas/abenteuer-orte.schema.json`, `inhalte/abenteuer/orte.json` (drei Tessas),
`dialoge/de/weg-maple-cedar.ink` (tessa_a, tessa_b, tessa_c; erste Zeile von tessa_a neu:
„Eine Frau kommt die Straße entlanggelaufen, rot im Gesicht. Neben dir bleibt sie stehen und keucht.“).

Wartefelder (begehbar geprüft gegen die Sperren der Grundkarte): Landstraße 66,12 (Platz 54,13),
Flussweg 70,18 (Platz 58,19), Zedernpfad 107,14 (Platz 95,15). Ausgänge: zurueckPark,
zurueckLandstrasse, zedernZurueckPark (jeweils die Richtung, in die sie weiterläuft).

### Prüfung `pipeline/abenteuer/auftritt.py` erweitert (Teil 2 in `auftritt_vorbei.py`)

- **beamt** (neu, Prüfung 7): `#stelle` versetzt eine Figur der Karte, die sichtbar dasteht.
- **erzaehlt** kennt jetzt auch das Kommen von draußen: „läuft vorbei“, „kommt/läuft … entgegen“,
  „kommt … gerannt“, „kommt … entlanggelaufen“, „kommt gelaufen/angerannt“.
- Figuren mit Vorbeilauf zählen wie Wartende; ihr Merker gilt als Umschlag (kein `kommt_wieder`).

Befunde vorher → nachher (alle Dialoge): 5 → 0.

| Befund | Behebung |
| --- | --- |
| `beamt:kira` hochebene.kira_geschenk („Kira kommt vom Bus gerannt“, `#stelle:kira>34,15`) | Zeile ohne Versetzen: „Kira entdeckt dich und strahlt übers ganze Gesicht.“ |
| `erzaehlt:kira` (dieselbe Zeile) | wie oben |
| `beamt:mamaBahnhof` port-delacroix-aussen.abschied_mama (`#stelle:mamaBahnhof>5,19`) | `#gehe:mamaBahnhof>held` (sie geht die zwei Schritte) |
| `beamt:victor`, `beamt:grahamHale` ironwood-aussen.kauf | GEPRÜFT: Zeitsprung „Es dauert neun Tage“, der Held wird in derselben Szene mit `#stelle:held` umgestellt – ein Schnitt |
| Tessa (vorher `#stelle:tessa`) | Vorbeilauf, siehe oben |

Dauertest `pipeline/tests/test_abenteuer_auftritt.py` („0 Befunde“) um zwei Tests ergänzt.

## 2. Juno doppelt beim Begleiterwechsel

**Ursache:** Nach dem Gespräch mit Juno am Ortsschild (`maple-falls-park.landstrasse`,
`~ begleiter = "juno"`) baut sich der Park neu auf. Die Sichtsperre (`regeln/sichtsperre.ts`) nahm
Begleiter nur unter ihrem Kurznamen („juno“) aus, die gemerkte Aufstellung kennt aber das Objekt
„junoLandstrasse“. Also stellte sie diese Juno wieder hin und ließ sie zum Ausgang gehen, während
die Begleiterin schon hinter dem Helden stand.

**Behebung:**
- `gefolgedaten.ts`: `begleitendeObjekte` (Kurzname und Objekt am Platz sind ausgenommen),
  `begleiterStart` (die Begleiterin beginnt auf dem Feld, auf dem sie bis eben stand, und folgt
  dann; gilt nur auf derselben Karte). `gefolgeschicht.ts` nimmt das Startfeld.
- `useDialogende.ts`: Folgt nach dem Dialog ein Kartenwechsel am Übergang, baut sich die alte Karte
  nicht erst neu auf (der Übergang „landstrasse“ hat denselben Dialog; sonst kurz zwei Junos).
- Gilt für jeden Begleiter (auch Mama über `begleiter` in orte.json), weil die Zuordnung über den
  Namen der Figur (`figur.<kurz>.name`) läuft.

**Nachweis (Playwright):** `app/tests/durchlauf/auftrittsprobe.spec.ts` (in
playwright.durchlauf.config.ts). Stand: `node pipeline/abenteuer/aktstand.cjs --bis aufbruchGesehen`.
- Juno: `PROBE_KARTE=mapleFalls.park PROBE_DING=junoLandstrasse PROBE_VARIABLEN='{"begleiter":""}'`.
  Alter Code: scheitert (Begleiterin `juno@41,14` und `junoLandstrasse` zugleich sichtbar, bis zum
  Ende der 4 s). Neu: 335 Proben, 0 doppelt, Juno geht mit.
- Tessa: `PROBE_KARTE=wegMapleCedar.landstrasse PROBE_FELD=36,15,rechts PROBE_DING=tessa
  PROBE_VARIABLEN='{"begleiter":"juno"}'`: unterwegs nie zu sehen, Gespräch beginnt von selbst,
  danach im Bild. Besteht.
- Für die Proben schreibt die Gefolgeschicht `data-figuren-sichtbar` an die Leinwand (wie `data-gefolge`).

## Offene Fälle

- Umgekehrte Richtung (Begleiter endet auf einer Karte, auf der die Figur einen Platz hat): Die
  Begleiterin verschwindet, die Figur am Platz käme über den allgemeinen Auftritt durch den nächsten
  Übergang. Heute kommt das nur mit einer Reise vor (`ende_akt1_bus`), deshalb nicht umgebaut.
- `tessa_d` („Von der Joggerin ist heute nichts zu sehen“) erreicht keine Figur (keine Tessa ab
  nadelIronwood > 0); unverändert.
- Privates Paket (`dobili/schach-abenteuer-inhalte`) konnte in dieser Sitzung nicht angehängt werden
  (Freigabe verweigert); Prüfungen liefen ohne `SVGA_PRIVAT`, die Proben mit Platzhaltergrafik.
- Tessa im Querformat: Wartefeld 12 Felder neben ihrem Platz, Auslösen bei 5 Feldern; quer sieht man
  etwa ±9 Felder, sie läuft also am Bildrand herein (gewollt). Nicht mit Foto geprüft.

Dazu angepasst: `app/tests/e2e/abenteuer-rennen-gefuehrt.spec.ts` prüfte Tessas altes Verhalten
(Aktionsknopf, `#stelle`). Neu: Der Held geht von links heran, ihr Gespräch beginnt von selbst,
„Weiter“ wartet, bis sie da ist, und ist am Ende gleich frei (`>nebenbei`).

## Prüfergebnisse (lokal, ohne privates Paket)

- `python -m pytest -q -k "not chaos" pipeline/tests`: 2055 bestanden, 82 übersprungen
  (die meisten brauchen `SVGA_PRIVAT`).
- `ruff check pipeline`, `ruff format --check pipeline`: sauber.
- `node pipeline/abenteuer/inkuebersetzung.cjs`: 72 Dateien, 0 Warnungen, 0 Fehler.
- `ABENTEUER_SIMULATION=1 python -m pytest pipeline/tests/test_abenteuer_simulation.py`: 4 bestanden.
- `node skripte/erzeuge-typen.mjs && npm run pruefen`: Typen, Stil, 600 Testdateien, 3915 Tests bestanden.
- Werkzeuge: auftritt 0 Befunde (vorher 5), sichtbarkeit 0 offen, anwesenheit 0 offen,
  figurenort 0 offen, sprecherort 0 offen.
- e2e Abenteuer (Chromium, `--workers=1`): 198 bestanden, 19 übersprungen, 5 gescheitert. Davon
  4 auch auf `beta` in CI (Lauf 46189834118, Stand 4821a43), also nicht durch diesen Zweig:
  Haustür hinaus/hinein (taste, tippen; Mrs. Calloway spricht den Helden vor der Tür an und
  hält den Rückweg auf) und Varianten Atomschach/Königsrennen. Der fünfte war der alte
  Tessa-Test; neu geschrieben, besteht 3 von 3 (`--repeat-each 3`).
- Auftrittsprobe (Durchlauf-Config): Juno 0 doppelt in 335 Proben (alter Code: doppelt),
  Tessa besteht.
