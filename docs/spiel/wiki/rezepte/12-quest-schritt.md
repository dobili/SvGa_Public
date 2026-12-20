# So änderst du einen Questschritt

## Ziel

Eine Quest ist eine Folge von Schritten. Jeder Schritt wartet auf ein Ereignis (Dialog, Partie,
Aufgabenrunde, Ort) und hat ein Ziel für den Pfeil im Tagebuch. Du änderst, was ein Schritt
verlangt, wohin er zeigt oder was er bewirkt.

## Dateien

- `inhalte/abenteuer/quests.json`: alle Quests mit `kennung`, `start`, `schritte`
- `inhalte/abenteuer/texte/de.json`, `en.json`: Titel und Schritttexte (`quest.<name>.schritt1`)
- `inhalte/abenteuer/dialoge/de/*.ink`: die Knoten, auf die Schritte warten
- `schemas/abenteuer-quests.schema.json`: Form der Datei
- `app/src/abenteuer/regeln/quests.ts`, `regeln/bedingung.ts`: so rechnet die App

## Schritte

1. Suche die Quest über ihre `kennung` (`ort.name`, etwa `mapleFalls.einzug`).
2. Ein Schritt hat `text` (Textschlüssel), `ereignis` und meist `ziel`:
   - `ereignis.art` ist `dialog` (Knoten `datei.knoten`), `partie` (mit `begegnung` und erlaubtem
     `ausgang`), `aufgaben` (mit `runde`) oder `ort` (mit `karte`).
   - `ziel` nennt `karte` und `objekt`, auf das der Pfeil zeigt.
   - `wirkungen` (etwa eine neue Szene der Handlung) und `umwege` sind optional.
3. Neuer Text: Schlüssel in `texte/de.json` und `en.json` anlegen.
4. Der Hauptweg muss ohne Pfeil auffindbar sein: Der Dialog am Ende eines Schritts nennt Raum oder
   Karte des nächsten Ziels oder eine Person mit Ort (Regel R43 im
   [Regelwerk](../../06_Regelwerk.md)).
5. Zeigt der Pfeil auf eine Figur, die nur weiterschickt, trag `umwege` ein.
6. Prüfe danach mit der Gesamtsimulation, dass die Quest zu Ende kommt und keine Sackgasse
   entsteht.

## Prüfen

```bash
cd app && npm ci && cd ..                      # einmal: bringt inkjs für die Simulation
python -m pytest pipeline/tests/test_abenteuer.py   # Schemas, Kennungen, Verweise
node pipeline/abenteuer/gesamtsimulation.cjs --startwert 1
node pipeline/abenteuer/pfeilziel.cjs --startwert 1
python -m pipeline.abenteuer.naechsterschritt
python -m pipeline.abenteuer.hauptweg --akt 1
python -m pipeline.abenteuer.auftragslogik
python -m pipeline.abenteuer.questverfehlen
```

## Typische Fehler

- Knoten im Schritt heißt anders als in der Ink-Datei: Die Quest wartet für immer.
- Begegnung oder Runde gibt es nicht in `begegnungen.json` oder `runden.json`.
- Nur `de.json` ergänzt: `cd app && npx vitest run src/abenteuer/texte` meldet den fehlenden
  englischen Schlüssel, weil Englisch als fertige Sprache gilt.
- Ziel steht auf keiner Karte oder ist nicht erreichbar (`auftragslogik`, `ansprechziel`).
- Bedingung macht die Quest für immer verpassbar (`questverfehlen`).
- Eine Hauptquest wird in der Simulation nicht fertig: `gesamtsimulation` gibt 1 zurück.

Mehr: [Regeln und Spielstand](../../codefuehrer/5-regeln-und-spielstand.md),
[Simulation und Lesefassung](../../codefuehrer/8-simulation-und-lesefassung.md),
[Dialog gegen Karte](../../codefuehrer/10-dialog-gegen-karte.md)
