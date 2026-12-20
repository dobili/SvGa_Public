# So änderst du eine Partie oder Begegnung

## Ziel

Eine Begegnung ist eine Partie im Spiel: gegen wen, mit welcher Farbe, aus welcher Stellung, wie
stark und was währenddessen gesagt wird. Du änderst eine davon, etwa die Stärke des Gegners oder
einen Satz mitten in der Partie.

## Dateien

- `inhalte/abenteuer/begegnungen.json`: alle Begegnungen mit `kennung`, `gegner`, `farbe`,
  `format`, `startstellung`, `momente`, `danach`
- `inhalte/abenteuer/gegner.json`: Gegnerprofile mit Zielstärke, Fehlergewichten, Stil
- `inhalte/abenteuer/texte/de.json`, `en.json`: Texte der Momente (`moment.<name>.<feld>`)
- `inhalte/abenteuer/ansagen.json`: messbare Merkmale für Ankündigungen der Gegner
- `inhalte/abenteuer/dialoge/de/*.ink`: Start mit `beginnePartie("ort.name")` und der Dialog danach
- `schemas/abenteuer-begegnungen.schema.json`: Form der Datei

## Schritte

1. Suche die Begegnung über ihre `kennung` (etwa `mapleFalls.ersteLektion`). Ink startet sie mit
   `~ beginnePartie("…")`, Quests warten mit `"art": "partie"` auf ihr Ergebnis.
2. **Farbe:** `white`, `black` oder `zufall`. Bei `zufall` gleicht die App über den Spielstand aus,
   damit der Spieler nicht fast immer Weiß hat.
3. **Stärke:** steht beim Gegner in `gegner.json`; eine Lektion kann in der Begegnung unter
   `lektion` eigene Werte haben (etwa feste Elo und Fehlergewichte).
4. **Momente:** Je Eintrag `wenn` (etwa `zug`, `abZug`, `uhrUnter`, `merkmal`), `sprecher` und
   `text` (Textschlüssel) oder `dialog`. Bei frei gespielten Partien darf ein Moment kein Feld und
   keine bestimmte Lage nennen, denn die Stellung ist jedes Mal anders.
5. **Danach:** `danach` nennt den Dialog, der nach der Partie startet. Er reagiert auf das
   Ergebnis und startet nicht ohne Wahl gleich die nächste Partie.
6. Kündigt der Gegner vorher etwas an („Damengambit“), braucht die Ankündigung ein Merkmal in
   `ansagen.json`.
7. Kurze Partieformen mit eigener Startstellung prüft die Engine.

## Prüfen

```bash
cd app && npm ci && cd ..                       # einmal: Engine und inkjs
python -m pytest pipeline/tests/test_abenteuer.py
python -m pipeline.abenteuer.momentstellung     # Momente frei gespielter Partien bleiben stellungsneutral
python -m pipeline.abenteuer.ansage             # Ankündigungen haben ein Merkmal
python -m pipeline.abenteuer.kurzformate        # Startstellungen kurzer Formate mit der Engine
node pipeline/abenteuer/rueckmeldung.cjs        # nach jeder Partie eine Reaktion
cd app && npx vitest run src/abenteuer/texte    # Texte der Momente auch auf Englisch
```

## Typische Fehler

- Textschlüssel des Moments fehlt in `texte/de.json` oder `en.json`.
- Moment „Die Springer decken einander“ in einer frei gespielten Partie: steht oft nicht auf dem
  Brett (`momentstellung`).
- Variable für eine Stärkeänderung (`staerkeNach`) nicht vor `beginnePartie` zurückgesetzt: Der
  Gegner spielt in jeder Revanche gleich stärker.
- Kennung in Ink, Quest und `begegnungen.json` verschieden geschrieben.

Mehr: [Spielinhalte](../../codefuehrer/14-spielinhalte.md),
[Partiemomente und Runden](../../../../inhalte/abenteuer/README.md),
[Regeln und Spielstand](../../codefuehrer/5-regeln-und-spielstand.md)
