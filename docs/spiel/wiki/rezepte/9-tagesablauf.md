# So änderst du den Tagesablauf einer Figur

## Ziel

Eine benannte Figur ist zu jeder Stunde der Spieluhr an einem passenden Platz: arbeiten,
Freizeit, nachts wach, schlafen. Du änderst, wo und wann sie ist. Die App stellt die Figuren beim
Betreten einer Karte nach der Uhr auf.

## Dateien

- `inhalte/abenteuer/tagesablaeufe.json`: je Figur `ort` und eine Liste `bloecke`; das Feld
  `erklaerung` ganz oben beschreibt alle Angaben
- `inhalte/abenteuer/szenen/<datei>.json`: Karten, auf denen die Plätze liegen
- `app/src/abenteuer/regeln/tagesablauf.ts`, `app/src/abenteuer/oberwelt/tagesaufstellung.ts`:
  so liest die App die Abläufe
- `pipeline/abenteuer/tagesablauf.py`, `ortstreue.py`, `tagesvielfalt.py`: die Prüfungen

## Schritte

1. Suche die Figur unter `figuren` in `tagesablaeufe.json` (Name wie ihr Bild, etwa `abernathy`).
2. Jeder Block hat `art` (`arbeit`, `freizeit`, `nacht`, `schlaf`, `zuhause`), `von` und `bis`
   (Stunden 0 bis 23, `bis` zählt nicht mehr mit, über Mitternacht geht), dazu `karte`, `feld`
   und `tut` (`steht`, `sitzt`, `sitzt am Boden`, `liegt`), beim Stehen `blick`.
3. Die Blöcke decken jede Stunde genau einmal. Schlaf dauert genau drei Stunden, `schlaf` und
   `zuhause` haben keine Karte (die Figur ist dann unsichtbar).
4. Wähle ein Feld, das begehbar und vom Eingang erreichbar ist; zum Sitzen ein echtes Sitzmöbel,
   zum Liegen ein Bett, mit freiem Feld daneben zum Ansprechen.
5. Mindestens drei verschiedene Plätze am Tag und, wenn der Ort mehrere Karten hat, mindestens zwei
   Karten. Sonst einen Grund in `vielfalt_ausnahme` schreiben.
6. Braucht die Geschichte die Figur an einem festen Platz, hält `fest_wenn` (Bedingung) oder
   `fest_auf` (nur auf einer Karte) sie dort fest.
7. Erzählt ihr Dialog vom Arbeitsplatz, passt er abends auf der Bank nicht mehr. Dafür setzt die
   App beim Ansprechen `amplatz`, `ablauf` und `tageszeit`; der Dialog wählt damit eine Fassung,
   etwa `{not amplatz: -> X_unterwegs}`.

## Prüfen

```bash
python -m pipeline.abenteuer.tagesablauf     # Form, Platz, Doppelbelegung, Wege, Questfiguren
python -m pipeline.abenteuer.ortstreue       # Dialog passt zu Platz und Uhrzeit
python -m pipeline.abenteuer.tagesvielfalt   # genug Plätze und Karten
python -m pipeline.abenteuer.feldbelegung    # nie zwei Figuren auf einem Feld
python -m pytest pipeline/tests/test_abenteuer_tagesablauf.py pipeline/tests/test_abenteuer_ortstreue.py pipeline/tests/test_abenteuer_tagesvielfalt.py
```

## Typische Fehler

- Eine Stunde fehlt oder zählt doppelt: `tagesablauf` meldet die Form.
- Platz in einer Wand, hinter der Theke oder unter einer Baumkrone.
- Sitzen ohne Stuhlbild: Dann steht die Figur neben dem Stuhl
  (`app/src/abenteuer/regeln/ohnesitzbild.json`), bis das Bild da ist.
- Zu viele Figuren eines Orts schlafen gleichzeitig (Geisterstadt in der Nacht).
- Questfigur schläft, wenn der Spieler sie braucht: Questort im Ablauf oder `fest_wenn`.
- `tagesvielfalt` hat eine Obergrenze, die nur sinken darf; ein neuer Befund lässt den Test scheitern.

Mehr: [Regeln und Spielstand](../../codefuehrer/5-regeln-und-spielstand.md),
[Dialog gegen Karte](../../codefuehrer/10-dialog-gegen-karte.md)
