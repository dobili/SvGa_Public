# So änderst du eine Dialogzeile in Ink

## Ziel

Du änderst, was eine Figur im Schach-Abenteuer sagt, oder fügst eine Zeile oder Antwort hinzu.
Alle Gespräche sind Ink-Geschichten, eine Datei je Ort oder Szene.

## Dateien

- `inhalte/abenteuer/dialoge/de/*.ink`: die deutschen Dialoge, etwa `maple-falls-dachboden.ink`
- `inhalte/abenteuer/dialoge/en/*.ink`: die englischen, gleich aufgebaut
- `inhalte/abenteuer/README.md`, Abschnitt „Ink-Dialoge“: alle Tags und Funktionen
- `pipeline/abenteuer/inkuebersetzung.cjs`: übersetzt alle Dateien und nennt Fehler mit Zeile
- `pipeline/tests/test_abenteuer_englisch.py`: vergleicht deutsche und englische Fassung

## Schritte

1. Finde die Zeile: Suche den Satz in `dialoge/de/`. Ein Knoten beginnt mit `=== name ===`;
   Quests und Figuren rufen ihn als `datei.knoten` auf.
2. Ändere nur den Text. Die Tags am Zeilenende (`#sprecher:ambrose`, `#gehe:…`, `#uhr:…`) und die
   Sprünge `-> ziel` steuern das Spiel; lass sie stehen, wenn du sie nicht bewusst ändern willst.
3. Platzhalter wie `{held}` und `{rivale}` bleiben stehen. Über den Helden sprichst du
   geschlechtsneutral, den Rivalen nennst du nie fest „Victor“.
4. Ändere die englische Datei gleich mit. Text darf anders sein; Knoten, Sprünge, `VAR` und Tags
   müssen dieselben sein.
5. Soll sich etwas über mehrere Gespräche merken, nimm eine `VAR`. Besuchszähler früherer
   Dialoge gelten nicht, weil die App jeden Dialog neu beginnt.
6. Erzählt die Zeile, wo jemand steht, was er tut oder wer dabei ist, prüft die Gruppe „Dialog
   gegen Karte“ das gegen die Karte. Lies dann die Befunde und passe Text oder Karte an.
7. Die JSON-Fassung der Dialoge erzeugt der Paketbau; sie wird nie von Hand bearbeitet.

## Prüfen

```bash
cd app && npm ci && cd ..                    # einmal: bringt inkjs mit
node pipeline/abenteuer/inkuebersetzung.cjs  # 0 Fehler, 0 Warnungen
python -m pipeline.abenteuer.sprache         # Zeichen, Anrede, Namen
python -m pipeline.abenteuer.heldneutral
python -m pipeline.abenteuer.rivalneutral
python -m pipeline.abenteuer.inkbesuche
python -m pytest pipeline/tests/test_abenteuer_englisch.py pipeline/tests/test_abenteuer_inkuebersetzung.py
node pipeline/abenteuer/gesamtsimulation.cjs --startwert 1   # jeder Knoten erreichbar, keine Sackgasse
```

## Typische Fehler

- „Apparent loose end“: Ein Zweig endet ohne `-> END` oder Sprung. Der Test verlangt 0 Warnungen.
- Zwei gleiche `VAR` in einer Datei: Die Übersetzung bricht ab.
- Nur die deutsche Datei geändert, dabei einen Tag oder Sprung: `test_abenteuer_englisch.py`
  meldet die englische Datei, bis sie nachzieht.
- Eine Zeile behauptet etwas, das die Karte nicht zeigt („sitzt auf der Bank“, „kommt herein“):
  `lageangabe`, `anwesenheit` oder `auftritt` melden es.
- Setzt eine Zeile eine Variable, die eine wartende Figur ausblendet, bevor sie hereinkommt:
  Zuweisung ans Ende des Knotens (`fruehabgang`).

Mehr: [Dialog und Ink](../../codefuehrer/2-dialog-und-ink.md),
[Dialog gegen Karte](../../codefuehrer/10-dialog-gegen-karte.md),
[Ink-Dialoge](../../../../inhalte/abenteuer/README.md)
