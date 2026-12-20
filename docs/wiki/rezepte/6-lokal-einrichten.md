# So richtest du das Projekt lokal ein

## Ziel

Du hast eine Arbeitskopie, in der App und Pipeline laufen und alle Tests gehen. Die Buchquellen
holst du nur, wenn du die Daten aus dem LaTeX neu bauen willst.

## Dateien

- `pipeline/requirements.txt`: Python-Pakete der Pipeline (Python 3.12 oder neuer)
- `app/package.json`: Node-Pakete der App (Node 22 oder neuer, Feld `engines`)
- `.gitignore`: was nie ins Repository kommt, etwa `/buch/`, `.venv/`, `node_modules`
- `buch/a1/`: die LaTeX-Quellen des Buches, nur lokal
- `app/public/daten/de/a1/`: die schon gebauten Buchdaten, im Repository

## Schritte

1. Repository klonen und in den Hauptordner wechseln.
2. Python: eine eigene Umgebung anlegen, einschalten, Pakete holen (Befehle unten).
3. App: im Ordner `app/` `npm ci`. Das holt auch Stockfish, das Pipeline-Werkzeuge mit Engine
   brauchen.
4. Starten: `npm run dev` im Ordner `app/`. Vorher läuft von selbst `vorbereiten` (Typen, Engine,
   Trainerdaten, Spielpaket).
5. Buchquellen, nur wenn nötig: Sie liegen im privaten Repository `dobili/schachbuch-quellen` und
   kommen nach `buch/a1/`. Dieser Ordner steht in `.gitignore` und wird **nie** committet: Das
   Repository ist öffentlich, der Buchtext urheberrechtlich geschützt (Regel 2 in
   [CLAUDE.md](../../../CLAUDE.md)). Ohne Buchquellen läuft alles außer dem Neubau der Daten,
   weil die gebauten Daten im Repository liegen.
6. Gekaufte Grafik des Schach-Abenteuers: Ohne Zugang zum privaten Grafik-Repository nimmt der
   Paketbau Platzhalter (`app/skripte/hole-privatgrafik.mjs`). Das Spiel läuft, sieht aber
   schlicht aus. Manche Prüfungen brauchen das Paket über `SVGA_PRIVAT` und überspringen sich
   sonst.
7. Berichte und Prüfhilfen der Pipeline landen in `buch/arbeit/` und bleiben ebenfalls lokal.

## Prüfen

```bash
python3 -m venv .venv && . .venv/bin/activate && pip install -r pipeline/requirements.txt
cd app && npm ci && npm run pruefen && cd ..
python -m pytest -q
git clone https://github.com/dobili/schachbuch-quellen buch/a1     # nur mit Zugang; später: git -C buch/a1 pull
python -m pipeline.bauen --buch buch/a1 --ziel app/public/daten/de/a1
```

## Typische Fehler

- Umgebung nicht eingeschaltet: `python -m pytest` findet `chess` oder `jsonschema` nicht. Erst
  `. .venv/bin/activate`.
- `npm install` statt `npm ci`: Das ändert womöglich `package-lock.json`. `npm ci` hält sich genau
  an die Datei.
- Buchtext oder Berichte aus `buch/` versehentlich ins Repository gelegt: sofort entfernen, nichts
  pushen.
- Keine Zugangsdaten in Dateien oder im Chat (Regel 7). Schlüssel für die Bilderzeugung setzt in
  der Cloud der Netzproxy.
- Alte Python-Version: `pipeline/requirements.txt` verlangt 3.12 oder neuer.

Mehr: [Der Aufbau im Ganzen](../../codefuehrer/2-aufbau.md)
