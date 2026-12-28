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
- Seit 8.12.2026: `eingangstuer.py` und `tuerbild.py` (der Eingang in einen Innenraum liegt an
  einer gezeichneten Tür, nicht an einem Fenster), `tueroeffnung.py` (keine dunkle Öffnung in einem
  Gebäude ohne Auslöser davor, braucht `SVGA_PRIVAT`).
- `uebergangssicht.py` (10.12.2026): Jeder Übergang ist zu sehen. Am Rand führt ein Weg, Steg,
  eine Brücke oder ein Gleis hin, innen steht eine Tür, Treppe, Gangway oder Haltestelle daneben;
  auf einem Schiff gibt es keinen Übergang, sondern den Kapitän oder „Ansehen“.

## Räume und Anordnung

- `python -m pipeline.abenteuer.raumgroesse`: Innenraum gegen Gebäude außen (Regel 10.75).
- `python -m pipeline.abenteuer.ausrichtung`: Bilder stehen in ihrer Richtung (Regel 10.78).
- `python -m pipeline.abenteuer.anordnung`, `tischlage`, `gedeck`: Möbelanordnung, Lage am Tisch,
  Essen nur bei Gästen.
- `kronenhoehe.py`: Nichts ragt in die weiße Mauerkrone über einer Nordwand, seit 9.12.2026 auch
  nicht in ihre Lippe.
- `wandobjekte.py` (9.12.2026): Türen, Bilder, Garderoben, Spiegel, Plakate und Tafeln hängen mit
  der Oberkante in einer Wand. Dauertest Wandfuß (`test_abenteuer_wandfuss.py`, 12.12.2026): Kein
  Möbel steht mit seinem Fuß auf Wand oder Wasser (Meldung des Kartenbaus für alle Szenen bei 0).
- `stuhlblick.py`: Ein Stuhl am Tisch blickt zum Tisch, und der Katalogblick passt zur Lehne im
  Bild (`katalog_korrekturen/lehnen.json`).
- `tafelflaeche.py` (27.12.2026): Kreide und Zettel auf einer Tafel liegen ganz auf ihrer dunklen
  Fläche, nicht auf dem Rahmen.
- `proportionen.py`: Möbel und Außenteile im Maß der Figur (Regel 10.93).
- `zusammenhang.py`, `stadtgroesse.py`, `abkuerzung.py`, `varianten.py`, `fahrzeuge.py`.

## Draußen: Natur und Gelände

Seit Ende November prüfen eigene Werkzeuge, ob Außenkarten wie Landschaft wirken:

- `natur.py`: Nadelbäume, wo Nadelwald oder Gebirge ist, kein Baum mit dem Stamm im Wasser, Pflanzen passend zum Klima.
- `jahreszeit.py`: Jahreszeit passt zum Ort und springt an Kartengrenzen nicht.
- `felsgerade.py`, `klippenband.py`: Felswände laufen nicht zu lange gerade und wirken wie Gelände.
- `waldrand.py`: kein Rasen, der offen ins Leere läuft; Felder reichen bis zum Rand.
- `uferart.py`, `treppenrand.py`: Ufer passen zum Nachbarboden; Ufer und Wegränder zeigen keine
  Kacheltreppen.
- `bodenflaeche.py`: Kein Boden zeigt das Kachelraster.
- `untergrund.py`: Bilder mit sichtbarem Fuß stehen auf dem passenden Boden.
- `wiederholung.py`: dasselbe Gebäude oder Kleinteil nicht zu oft nebeneinander.
- `zauntor.py`: Tore schließen bündig an den Zaun an.
- Seit 9.12.2026: `jahreszeit_wetter.py` (Wetterwörter im Dialog haben eine Fassung je Wetter),
  `ackerlage.py` (Äcker nicht übereinander, kein Gebäude im Acker, Pflanzen sichtbar im Feld),
  `randkacheln.py` (keine harten geraden Nähte auf dem Kachelraster am gezeichneten Hintergrund),
  `felskante.py` (Seitenwände der Felsen brechen nicht ab und stehen nicht als einzelne Spalte),
  `windbaeume.py` (12.12.2026: vom Wind gekrümmte Bäume einer Karte neigen sich alle in dieselbe
  Richtung, Katalogfeld `wind`).
- Seit 27.12.2026: `zaunende.py` (jedes Zaunende schließt an Rand, Fels, Wasser, Tor oder Möbel an),
  `untergrund.py` meldet auch Pflanzen, die aus Pflaster oder Asphalt wachsen (erlaubt mit Beet,
  Kübel oder Baumscheibe), `tierbild.py` (kein Tier steht als flaches Möbelbild in der Karte).
- Verkehr und Gleise (`verkehrsweg.py`, `verkehrsbreite.py`, `strassenecke.py`, `fahrbahn.py`,
  `gleisnaht.py`, `gleishoehe.py`, `tunnelportal.py`, `reisestelle.py`): Codeführer „Verkehr und
  Fahrzeuge“.

## Figuren, Wege und Kollision

- `figurensperre.py`, `engstelle.py`, `feinmasken_pruefung.py`, `durchlass.py`: Niemand und nichts
  versperrt den Weg; Ziele, die nur durch eine Lücke genau in Körperbreite erreichbar sind, werden
  gemeldet.
- `bitreihen.py`, `fusspunkte.py`: Rechenhilfen dazu. Eine Kartenreihe ist eine Ganzzahl (Bit x =
  Spalte x), freie Plätze und erreichbare Flächen entstehen reihenweise; die Regeln stehen weiter in
  `engstelle.py`. `inkfluss.py` zerlegt jede Dialogdatei nur einmal, das Ergebnis ist unveränderlich.
- `kopfkachel.py`, `fussstreifen.py`: Seit Figuren nur noch ihren Fußstreifen sperren, kann der
  Held dicht hinter ihnen vorbei. Die Prüfungen melden Bereiche, die dadurch erst erreichbar
  wurden.
- `stationslage.py`, `verdeckung.py`, `bankblick.py`, `tunplatz.py`, `blickrichtung.py`: Figuren
  sitzen, stehen und blicken an ihren Plätzen richtig.
- `laufbahn.py`, `schwimmweg.py`: Statisten laufen nicht mitten auf einem schmalen Pfad, Enten und
  andere Schwimmer bleiben im Wasser. `tierort.py`: Tierart passt zu Ort, Raum und Untergrund;
  Verhalten passt zur Art (`tierverhalten.test.ts` in der App, `natuerlich` in `tierarten.json`).
- `feldbelegung.py` (8.12.2026): nie zwei Figuren auf einem Feld, auch nicht zur selben Stunde nach
  Tagesablauf oder nach `#gehe`/`#stelle`. `ansprechfeld.py`: Jede sitzende Figur hat ein Feld, von
  dem der Held sie anspricht.
- `feuersperre.py` (28.12.2026): Feuerstellen, Öfen, Brunnen, Tränken und Geysire sperren ihren ganzen
  Grundriss, keine stehende Figur ist darin. Der Grundriss steht je Bild in der Tabelle `GRUNDRISSE`.
- `ausloeserort.py` (28.12.2026): Wo „Ansehen“ oder „Sprechen“ erscheint, steht höchstens ein Feld weiter
  auch das Ding. Die offenen Stellen stehen unter einer Obergrenze, die nur sinkt.
- `portraetfigur.py`: Ein Statist mit eigenem Porträt braucht eine eigene Figur.
- `fahrzeugsperre.py` (27.12.2026): Zwischen Dachkante und Sperre eines Fahrzeugs bleiben höchstens
  20 Pixel frei, sonst stünde der Held im Laderaum. Ältere Prüfungen fragten nur, ob der Fuß
  überhaupt sperrt.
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
- `ansage.py`: Ankündigungen der Gegner haben ein messbares Merkmal in `ansagen.json`;
  `spiegelduelle.py`: welche Stellungsduelle gespiegelt wiederholt werden dürfen.
- Ob ein Dialog zur Karte passt: Codeführer „Dialog gegen Karte“.

## Daten und Spielverlauf

`pipeline/abenteuer/__init__.py` und `pipeline/tests/test_abenteuer*.py` prüfen die Spieldaten
gegen die Schemas und untereinander (Kennungen, Verweise, Quests). `questverfehlen.py` sucht
Quests, die ein Spieler für immer verpassen kann. `zeitbruecken.py` prüft die Einträge von
`zeitbruecken.json` gegen die Dialoge. Die Prüfungen aus dem Spieltest vom 7.12.2026 (Prüfliste
`docs/spiel/MENSCHLICHES_AUGE.md`: Türen ohne Ziel, Anfassbares, Anrede, Zweitlösungen, legale
Stellungen, Schachbegriffe) stehen auf der Seite „Werkzeuge: Spieltest (menschliches Auge)“ und im
Codeführer „Proben und Spieler-Durchlauf“. Den ganzen Spielverlauf prüfen die Simulationen
(Codeführer „Simulation und Lesefassung“) und der Spieler-Durchlauf im Browser (Codeführer „Proben
und Spieler-Durchlauf“).
