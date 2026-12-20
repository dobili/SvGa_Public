# So ergänzt du Aufgaben im Training

## Ziel

Du bringst neue Aufgaben in einen Trainer (Taktik, „Falle oder Köder“, Strukturerkenner,
Endspiel). Aufgaben trägt man nicht von Hand ein: Die Pipeline baut sie und prüft jede mit der
Engine.

## Dateien

- `inhalte/de/trainer/taktik.json`, `falle.json`, `struktur.json`, `endspiel.json`: die Aufgaben
  der Trainer, erzeugt von der Pipeline
- `pipeline/trainer/taktik.py`, `falle.py`, `falle_praxis.py`, `struktur.py`, `endspiel.py`: die
  Bauwerkzeuge je Trainer
- `pipeline/trainer/zusatzaufgaben.py` → `app/public/daten/zusatzaufgaben.json`: Lichess-Aufgaben
  je Buchthema, klar als „nicht aus dem Buch“ gekennzeichnet
- `schemas/trainer-*.schema.json`: Form jeder Datei
- `app/skripte/kopiere-trainerdaten.mjs`: kopiert die Dateien beim Bauen in die App
- `app/public/daten/de/a1/kapNN.json`: die Buchdaten (Abbildungen, Übungen) aus dem LaTeX

## Schritte

1. Kläre die Herkunft. **Buchaufgaben** (Abbildungen mit freigegebener Zugfolge, Übungen mit
   Lösungszug) kommen aus dem LaTeX; Stellung, Lösung und Motiv änderst du nie von Hand (Regel 1
   in [CLAUDE.md](../../../CLAUDE.md)). Ist im Buch etwas falsch, geht ein Befund an den Autor.
   **Lichess-Aufgaben** kommen aus der freien Lichess-Datenbank (CC0); die Rohdaten liegen nur
   lokal in `buch/arbeit/lichess/`. **Praxisfallen** sind Köderzüge aus dem Praxisbuch.
2. Lies [Trainerdaten](../../TRAINERDATEN.md): Dort steht je Trainer, nach welchem Maßstab eine
   Aufgabe aufgenommen wird.
3. Mehr Lichess-Aufgaben: Bauwerkzeug mit größerer Zahl je Gruppe laufen lassen, etwa
   `--je-gruppe` beim Taktiktrainer. Das braucht die lokale Lichess-Stichprobe und die Engine.
4. Praxisfallen: `python -m pipeline.trainer.falle_praxis` (etwa 15 Minuten).
5. Eine neue Buchaufgabe entsteht von selbst, wenn der Autor eine Zugfolge freigibt
   ([Zugfolgen](../../../inhalte/de/README.md)) und danach die Pipeline läuft.
6. Die neue JSON-Datei ansehen, Tests laufen lassen, dann die App bauen.

## Prüfen

```bash
cd app && npm ci && cd ..                                          # bringt die Engine mit
python -m pipeline.trainer.taktik --lichess buch/arbeit/lichess/passende.pkl --je-gruppe 8
python -m pytest pipeline/tests/test_trainer_daten.py pipeline/tests/test_trainer_aufgaben.py
cd app && npx vitest run src/training
```

## Typische Fehler

- „Engine fehlt: cd app && npm ci“: Die Bauwerkzeuge brauchen Stockfish aus `app/node_modules`.
- Eine Aufgabe von Hand in `taktik.json` eingetragen: Der nächste Bau schreibt die Datei neu, und
  der Eintrag ist weg.
- Lichess-Stichprobe fehlt: Sie entsteht aus der großen Datenbank (`pipeline/trainer/lichess.py`,
  Funktion `lies_datenbank`) und liegt nie im Repository.
- `test_trainer_daten.py` schlägt an: Eine Stellung ist nicht lesbar, ein Zug geht nicht, oder eine
  Kennung kommt doppelt vor.
