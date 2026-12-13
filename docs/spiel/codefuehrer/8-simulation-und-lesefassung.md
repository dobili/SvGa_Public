# Codeführer: Simulation und Lesefassung

Werkzeuge in Node spielen das ganze Spiel ohne Oberfläche durch, mit echtem inkjs und den Regeln
der App. Die Gesamtsimulation ist der Kern; die übrigen Werkzeuge hängen sich über Haken an sie und
prüfen jeweils eine Frage.

## Gesamtsimulation

`node pipeline/abenteuer/gesamtsimulation.cjs --startwert 1 [--sekunden 300]`

Ein Spieler im Programm geht vom Dachboden in Maple Falls bis zum Abspann alles ab und wählt in
Dialogen nach Zufall (wiederholbar über den Startwert). Am Ende stehen hängende und nie begonnene
Quests, nie erreichte Knoten, Figuren ohne Karte und nie besuchte Orte. Rückgabewert 1, wenn eine
Hauptquest nicht fertig wird, der Abspann fehlt oder Daten fehlen.

Warum ein Simulator statt einzelner Tests: Sackgassen entstehen aus der Reihenfolge, und die zeigt
nur ein ganzer Durchlauf.

Teile:

- `gesamtsimulation-regeln.cjs`: Welt laden, Stand anlegen, Regeln wie in der App.
- `gesamtsimulation-dialoge.cjs`, `-rueckkehr.cjs`, `-sammlung.cjs`: Dialoge, Rückwege, Funde.
- `gesamtsimulation-bericht.cjs`: der Bericht.
- `gesamtsimulation-wirtschaft.cjs` (`--wirtschaft`): Münzen je Ort für einen sparsamen und einen
  verschwenderischen Spieler; was sie kaufen, steht in `gesamtsimulation-einkauf.cjs`.
- Wiederholbar: Gleicher Startwert, gleicher Lauf (auch der Ink-Zufall kommt aus dem Startwert).
  Der Lauf endet nach Schritten; `--sekunden` ist nur ein Sicherheitsnetz.
- `gesamtsimulation-chaos.cjs`, `-chaoslauf.cjs`: ein Spieler, der alles in falscher Reihenfolge
  versucht.
- `bedingung.cjs`: dieselben Bedingungen wie `regeln/bedingung.ts`.
- `gesamtsimulation-uhr.cjs`: Spieluhr und Tagesabläufe wie in der App. Mit `SIM_STUNDE` beginnt
  der Lauf zu einer bestimmten Stunde, so zeigt sich, ob jeder Questschritt zu jeder Tageszeit
  erreichbar bleibt.
- `gesamtsimulation-blickpunkte.cjs`: Blickpunkte Ambroses wie in der App.
- `gesamtsimulation-aktkasse.cjs`: Münzen je Akt für die Wirtschaftsauswertung.
- `gesamtsimulation-welt.cjs`: lädt Spieldaten und Ink für die Simulation.
- `gesamtsimulation-ergebnis.cjs` (8.12.2026 ausgelagert): Partie, Runde, Partieform und Einkauf
  mit den Variablen, die die App danach setzt, und dem Knoten der Rückmeldung.
- `gesamtsimulation-zeitbruecken.cjs`: Die App startet Zeitbrücken erst nach einer Minute freiem
  Spiel; die Simulation kennt keine Spielzeit und löst sie über diesen Haken aus.
- Die Ebene `verkehr` der Karten überspringt die Simulation (Fahrzeuge sind keine Auslöser).
- Mit `ABENTEUER_RIVALIN=1` spielt die Simulation die Fassung mit der Rivalin Victoria.
- Lange Läufe laufen in `pipeline/tests` nur mit `ABENTEUER_SIMULATION=1`.

## Prüfungen auf der Simulation

- `node pipeline/abenteuer/rueckmeldung.cjs`: Nach jeder Partie, Runde, jedem Rätsel, Simultan und
  jeder Gedächtnisstellung aus einem Dialog reagiert die Figur auf das Ergebnis und startet nicht
  ohne Wahl gleich neu.
- `node pipeline/abenteuer/pfeilziel.cjs`: Bringt das Ziel des Hauptpfeils den Questschritt
  wirklich voran, oder schickt die Figur nur weiter? Abhilfe sind `umwege` in `quests.json`.
- `node pipeline/abenteuer/ambrose-danach.cjs`: Nach dem Abschied spricht Ambrose nicht mehr. Das
  Werkzeug spielt bis dorthin (gründlich, eilig oder launisch), geht die Welt danach ab und meldet
  jede übrig gebliebene Zeile von ihm.
- `node pipeline/abenteuer/farbzaehlung.cjs`: Anteil Weiß je Akt, mit reinem Würfeln und mit dem
  Farbausgleich der App (`regeln/farbausgleich.ts`).
- `node pipeline/abenteuer/uhrfolge-lauf.cjs` (Spieltest P6): Tageswechsel, die der Text nicht
  erzählt, Knoten mit `#uhr` mal vor, mal nach einem Aktende, und Zeitwörter, die nicht zur
  simulierten Uhr passen (`uhrfolge-zeitwort.cjs`).
- Spieltest vom 7.12.2026 (Prüfliste `docs/spiel/MENSCHLICHES_AUGE.md`): `spielverlauf.cjs` mit
  den Teilen `spielverlauf-*.cjs` (G7 Gegenstände, G5 erledigt aber verlangt, G10 Wiederholung, X1
  Angesprochene, X8 Reaktion nach Kauf und Fund, P13 Belohnung durch Neuladen), `namenzeit-lauf.cjs`
  mit `namenzeit-pruefer.cjs` (Namen und Zeit, G3, G4, G6, G8) und `anwesenheit-lauf.cjs`
  (spricht nur, wer auf der gerade gültigen Kartenfassung steht). Mehrere Spieler und Startwerte
  laufen als getrennte Prozesse.
- `questverfehlen.py` mit `questverfehlen-aufschieber.cjs`: Kann ein Spieler eine Quest für immer
  verpassen? Die Python-Prüfung findet verdächtige Bedingungen, der „Aufschieber“ lässt die Quest
  so lange liegen wie möglich und zeigt, ob es wirklich geschieht.

## Stände für den Browser

- `node pipeline/abenteuer/aktstand.cjs --akt 2|3|4 --ziel DATEI.json` spielt bis zum Beginn eines
  Akts (oder mit `--bis VARIABLE`, bis sie gesetzt ist) und schreibt den Stand. Kein Wert wird von
  Hand gesetzt; der Spieler-Durchlauf und die Proben im Browser beginnen damit.
- `node pipeline/abenteuer/blickstaende.cjs --ziel ORDNER` schreibt je Blickpunkt einen Stand, in
  dem er gerade fällig ist, für die Blickprobe.

Wie diese Stände im Browser gespielt werden, beschreibt der Codeführer „Proben und
Spieler-Durchlauf“.

## Lesefassung

`node pipeline/abenteuer/lesefassung.cjs --ziel DATEI.md [--akte]`

Statt des zufälligen Spielers spielt ein Leser mit festen Entscheidungen
(`lesefassung-spieler.cjs`) und schreibt jeden Dialog mit: Sprecher, Ort, Questschritt und
gewählte Antwort. Von jedem Gespräch bleibt nur der erste Durchlauf. Das Ergebnis ist die ganze
Geschichte als Lesetext für Lektorat und Durchsicht; mit `--akte` je Akt eine Teildatei.
Die Lesefassung bleibt lokal und kommt nicht ins Repository.
