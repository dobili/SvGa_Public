# Codeführer: Karteneditor

Der Autor rückt Karten selbst zurecht, ohne Code. Die Szenendateien bleiben die einzige Quelle;
der Editor ändert sie über einen Rücklauf mit Bericht. Anleitung für den Autor:
`docs/spiel/KARTENEDITOR.md`.

## Teile

- **Editorseite**: `werkzeuge/karteneditor/` (öffentlich, reines HTML und JavaScript).
- **Paket**: `python -m pipeline.abenteuer.editorpaket PRIVAT PRIVAT/editor` baut die Seite mit
  `daten.js`: alle Szenen, die Möbelbibliothek (`editorkatalog.py`), jedes Bild als data-URL,
  Hintergründe, Boden- und Wandkacheln, Übergänge aus `orte.json` und Standbilder der Figuren
  (`editorpersonen.py`). Das Paket liegt nur im privaten Repository, weil die Bilder gekauft
  sind; es läuft offline per Doppelklick.
- **Rücklauf**: `python -m pipeline.abenteuer.editorrueck PRIVAT/editor/rueck/DATEI.json --privat
PRIVAT` schreibt die Änderungen in die Szenen, berichtet je Karte, was verschoben, gedreht,
  hinzugefügt oder gelöscht wurde, und baut die Karten neu. Bericht und Vorschauen gehen nach
  `buch/arbeit/editor/` (nur lokal).

## Rücklauf im Einzelnen

- `editoruebergaenge.py`: neue, geänderte und gelöschte Übergänge nach `orte.json`.
- `editorfiguren.py`: Warnung, wenn ein Ink-Knoten oder eine Quest eine gelöschte Figur braucht.
- `editorzuschnitt.py`: Zuschnitte im Bericht und Vorschläge für eigene Katalogeinträge.
- `kollisionspinsel.py`: Kacheln unabhängig von Bildern sperren oder freigeben.
- `objektform.py`, `objektzuschnitt.py`, `objektkollision.py`, `objektmassstab.py`: was der
  Editor an einem Objekt ändern kann, so wie der Kartenbau und die App es lesen.
- `editordreiweg.py`: Ändert sich eine Szene, während der Autor im Editor arbeitet, legt der
  Rücklauf seine Änderungen Merkmal für Merkmal auf den heutigen Stand. Nur wo beide Seiten
  dasselbe Merkmal verschieden geändert haben, meldet der Bericht einen Konflikt.
- `editorvorschau.py`: Vorschau der Karte mit den geänderten Objekten rot umrandet.

## Zeichentiefe und Zustände (Editor 1.9 und 2.0)

- Seit Editor 2.0 (29.11.2026) stellt der Autor im Editor auch die Zeichentiefe ein: Sortierlinie,
  Teilbereiche und Bodenebene, für einen Katalogeintrag oder nur für ein Objekt einer Karte.
  `editortiefe.py` schreibt das in die Möbeldateien und vermerkt es als Handarbeit, damit
  spätere Ableitungen es nicht überschreiben; `objekttiefe.py` gilt für einzelne Objekte. In der
  App liest `oberwelt/editortiefe.ts` diese Angaben. Eine „Heldenprobe“ im Editor zeigt, wo der Held
  davor und dahinter steht.
- Seit Editor 1.9 wählt der Autor je Figur, Statist oder Tier den Zustand an einer Stelle (sitzt
  auf dem Stuhl, am Boden, liegt), `figurzustand.py`; `editorzustaende.py` bringt die passenden
  Bilder ins Paket.

## Sicherheit

Weicht eine Szene auf der Platte vom „vorher“ der Änderungsdatei ab, wird sie nicht überschrieben;
der Bericht nennt sie als Konflikt (`--erzwingen` schreibt trotzdem).

## Regeln aus dem Editor

Was der Autor im Editor wiederholt ändert, wird eine Regel in `docs/spiel/KARTENREGELN.md`, damit
der Kartenbau es künftig selbst richtig macht (Entscheidung RO32).
