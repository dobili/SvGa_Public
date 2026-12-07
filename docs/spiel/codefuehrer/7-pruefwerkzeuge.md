# Codeführer: Prüfwerkzeuge

Für die Welt des Spiels gibt es sehr viele kleine Prüfungen in `pipeline/abenteuer/`. Jede hat eine
Regel aus `docs/spiel/KARTENREGELN.md` oder eine Rückmeldung des Autors als Grund; der Kopf jeder
Datei nennt sie mit Datum. Diese Seite erklärt, wie die Prüfungen arbeiten, und nennt die
wichtigsten. Die vollständige Liste mit Aufruf steht auf den Seiten „Werkzeuge: …“, nach Gruppen
geordnet.

## Wie eine Prüfung arbeitet

- **Befund oder Hinweis.** Ein Befund ist ein Fehler, der behoben werden muss; ein Hinweis ist
  etwas zum Ansehen. Bei Befunden geben die meisten Werkzeuge Rückgabewert 1.
- **Dauertest.** Fast jede Prüfung läuft zusätzlich als Test in `pipeline/tests` mit, meist mit
  dem Ziel „0 Befunde“. Ein neuer Fehler fällt so beim nächsten Testlauf auf, nicht erst beim
  Spielen.
- **Obergrenze.** Wo noch nicht alles behoben ist, erlaubt der Dauertest eine Zahl von Befunden,
  die nur sinken darf (Querschnitt in `pipeline/tests/test_abenteuer_querschnitt.py`).
- **Angesehen mit Grund.** Was eine Prüfung meldet, aber so stimmt, steht mit Grund in einer
  eigenen Liste (`…_geprueft.py`, Abschnitt `GEPRUEFT`) oder als Ausnahme im Werkzeug. `GEMELDET`
  heißt: als Bild- oder Kartenwunsch weitergegeben.
- **Berichte und Bilder bleiben lokal.** Mit `--bericht` oder `--bild` schreiben viele Werkzeuge
  nach `buch/arbeit/`. Prüfungen, die die gekaufte Grafik brauchen, lesen das private Paket über
  `--privat PRIVAT` oder die Umgebungsvariable `SVGA_PRIVAT` und laufen sonst nicht mit.

## Übergänge und Türen

- `python -m pipeline.abenteuer.uebergaenge`: Gegenstücke, Ränder und Türen passen zusammen.
- `python -m pipeline.abenteuer.uebergangsbilder [--ort KENNUNG]`: Tür, Treppe oder Weg passen
  zur Art und zu beiden Orten (Regel 10.77); mit `--boegen ORDNER --privat PRIVAT` Kontaktbögen
  beider Seiten.
- `durchgang.py`, `ankunftsfeld.py`, `uebergangstueren.py`, `tuergroesse.py`,
  `tuermessung.py`: der ganze Durchgang ist gedeckt, die Ankunft frei, Türen in Menschengröße.
- `durchgangsmitte.py`: Der Fuß des Helden passt mit etwas Luft auf jeden Durchgang.
- `tuerschwelle.py`: Vor einer Haustür bleiben die Füße außerhalb der Tür, und vor der Tür liegt
  kein Wasser. `fussmatte.py`: Fußmatten liegen direkt hinter ihrer Tür.

## Räume und Anordnung

- `python -m pipeline.abenteuer.raumgroesse`: Innenraum gegen Gebäude außen (Regel 10.75).
- `python -m pipeline.abenteuer.ausrichtung`: Bilder stehen in ihrer Richtung (Regel 10.78).
- `python -m pipeline.abenteuer.anordnung`, `tischlage`, `gedeck`: Möbelanordnung, Lage am Tisch,
  Essen nur bei Gästen.
- `kronenhoehe.py`: Nichts ragt in die weiße Mauerkrone über einer Nordwand.
- `proportionen.py`: Möbel und Außenteile im Maß der Figur (Regel 10.93).
- `zusammenhang.py`, `stadtgroesse.py`, `abkuerzung.py`, `varianten.py`, `fahrzeuge.py`.

## Draußen: Natur und Gelände

Seit Ende November prüfen eigene Werkzeuge, ob Außenkarten wie Landschaft wirken:

- `natur.py`: Nadelbäume, wo Nadelwald oder Gebirge ist, Pflanzen passend zum Klima.
- `jahreszeit.py`: Jahreszeit passt zum Ort und springt an Kartengrenzen nicht.
- `felsgerade.py`, `klippenband.py`: Felswände laufen nicht zu lange gerade und wirken wie Gelände.
- `waldrand.py`: kein Rasen, der offen ins Leere läuft; Felder reichen bis zum Rand.
- `uferart.py`, `treppenrand.py`: Ufer passen zum Nachbarboden; Ufer und Wegränder zeigen keine
  Kacheltreppen.
- `bodenflaeche.py`: Kein Boden zeigt das Kachelraster.
- `untergrund.py`: Bilder mit sichtbarem Fuß stehen auf dem passenden Boden.
- `wiederholung.py`: dasselbe Gebäude oder Kleinteil nicht zu oft nebeneinander.
- `zauntor.py`: Tore schließen bündig an den Zaun an.

## Figuren, Wege und Kollision

- `figurensperre.py`, `engstelle.py`, `feinmasken_pruefung.py`, `durchlass.py`: Niemand und nichts
  versperrt den Weg; Ziele, die nur durch eine Lücke genau in Körperbreite erreichbar sind, werden
  gemeldet.
- `kopfkachel.py`, `fussstreifen.py`: Seit Figuren nur noch ihren Fußstreifen sperren, kann der
  Held dicht hinter ihnen vorbei. Die Prüfungen melden Bereiche, die dadurch erst erreichbar
  wurden.
- `stationslage.py`, `verdeckung.py`, `bankblick.py`, `tunplatz.py`, `blickrichtung.py`: Figuren
  sitzen, stehen und blicken an ihren Plätzen richtig.
- `laufbahn.py`, `schwimmweg.py`: Statisten laufen nicht mitten auf einem schmalen Pfad, Enten und
  andere Schwimmer bleiben im Wasser.
- Kollision und Zeichentiefe der Bilder: Codeführer „Kollision und Tiefe“.

## Texte und Dialoge

- `python -m pipeline.abenteuer.sprache [--woerterbuch]`: Zeichen, Anrede, Namen, Tippfehler der
  Spieltexte.
- `python -m pipeline.abenteuer.inkbesuche [--alle]`: Besuchszähler in Bedingungen, die einen
  früheren Dialog voraussetzen (dafür `VAR` nehmen).
- `heldneutral.py`, `rivalneutral.py`: Die Texte sprechen geschlechtsneutral über den Helden und
  sagen nie fest „Victor“.
- `schildsprache.py`: Namen auf Schildern englisch, Hinweise des Spiels deutsch.
- `brettbeispiel.py`, `kartenlehre.py`: Erklärungen zeigen ein Brett, und die Beispiele stimmen
  schachlich.
- Ob ein Dialog zur Karte passt: Codeführer „Dialog gegen Karte“.

## Daten und Spielverlauf

`pipeline/abenteuer/__init__.py` und `pipeline/tests/test_abenteuer*.py` prüfen die Spieldaten
gegen die Schemas und untereinander (Kennungen, Verweise, Quests). `questverfehlen.py` sucht
Quests, die ein Spieler für immer verpassen kann. Den ganzen Spielverlauf prüfen die Simulationen
(Codeführer „Simulation und Lesefassung“) und der Spieler-Durchlauf im Browser (Codeführer „Proben
und Spieler-Durchlauf“).
