# Codeführer: Ton

Musik, Dauergeräusche, einzelne Klänge und erzeugte Motive. Der Code liegt in
`app/src/abenteuer/ton/`. Die Tondateien liegen im privaten Repository und kommen als
Nachladepaket je Akt; fehlt eine Datei, bleibt es still.

## Schichten

1. **`tonplan.ts`**: reine Logik ohne Web Audio. Was soll klingen? Musik und Dauergeräusch je
   Karte (`musik`, `geraeusch` in `orte.json`), Wechsel durch Dialogtags, einmalige Klänge,
   Lautstärken.
2. **`tonregie.ts`**: hält die Lage und sagt dem Spieler, was klingen soll. Oberwelt, Dialog und
   Ansichten rufen nur diese Funktionen auf.
3. **`tonspieler.ts`**: spielt mit Web Audio, je eine Spur für Musik und Dauergeräusch mit
   Überblenden, dazu einmalige Klänge.
4. **`motive.ts`** und **`motivspieler.ts`**: kurze Motive, die der Browser selbst erzeugt
   (Oszillator, Hüllkurve, Filter), wie die Zugtöne der App.

## Musik in Spuren

Seit dem 22.11.2026 hat jeder Ort ein einprägsames Ortsthema mit Tag- und Nachtfassung, je Akt
ein Kampfthema. Ein Stück kommt in bis zu drei Spuren gleicher Länge (Grund, Melodie, Zusatz),
die die App je Lage mischt:

- `spurenmischung.ts`: welche Spur wie laut klingt (Tag, Nacht, Innenraum, Musiker in der Nähe,
  Steigerung je Sieg, Ausdünnen nach einigen Schleifen).
- `mischregie.ts` führt diese Lage aus dem Spiel nach; `musikspuren.ts` und `spurenspieler.ts`
  spielen die Spuren als ein Stück.
- `useTitelmusik.ts`: eine durchgehende Musik unter Startbild und Hauptmenü.

## Geräusche im Raum

`geraeuschraum.ts` und `raumregie.ts`: Das Dauergeräusch einer Karte liegt leise überall, schwillt
beim Betreten kurz an und wird in der Nähe seiner Quelle lauter (Wasserfall, Fluss, Brunnen). Die
Quellen schreibt der Kartenbau in die Karte (`pipeline/abenteuer/geraeuschquellen.py`).

## Speicher und Dateiformat

- `puffervorrat.ts`: dekodierte Stücke mit festem Speicherbudget; was am längsten nicht gebraucht
  wurde, fliegt zuerst. Sonst wuchs der Speicher in langen Sitzungen auf dem Handy immer weiter.
- `paket/tonfassung.ts`: Neben jeder AAC-Datei (`.m4a`) liegt eine kleinere Opus-Fassung (`.webm`).
  Die App prüft einmal je Sitzung, ob das Gerät Opus wirklich dekodiert, und lädt nur dann Opus,
  sonst AAC. Die Opus-Fassungen legt `python -m pipeline.abenteuer.ton.opusfassung PRIVAT` an.

## Weiteres

- `klangquelle.ts`: Musik mit Reichweite um ein Ding der Karte.
- `tonangaben.ts`: Stücke, die nur einmal spielen, und Anhebung leiser Geräusche.
- `vorabladen.ts`: Musik der Nachbarkarten vorab laden.
- `untertitel.ts`, `untertiteltext.ts`, `Untertitelzeile.tsx`: Geräusche als Text
  („[Tür knarrt]“) für alle, die ohne Ton spielen.
- Nachladen des Tons: `paket/aktton.ts`; Anzeige in `anbindung/Ladestand.tsx` und
  `anbindung/Aktton.tsx`.

## Musik bauen und prüfen

Die Musik setzt die Pipeline selbst (`pipeline/abenteuer/ton/`, Satzpläne in `ton/stuecke/`):
`musikbau.py` baut die Stücke ins private Repository, `lautheit.py` prüft gleichmäßige Lautheit
(Klangplan A0.6), `ortsthemenprobe.py`, `hoerseite.py` und `raumprobe.py` machen Hörproben für den
Autor. Die Liste aller Werkzeuge steht auf der Seite „Werkzeuge: Ton und Musik“.

## Dateinamen

Die Kennung wird zum Dateinamen: camelCase wird kebab-case, ein Punkt bleibt
(`ambrose.lassMich` → `musik/ambrose.lass-mich.m4a`).
