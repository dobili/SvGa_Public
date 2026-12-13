# Codeführer: Dialog gegen Karte

Ein Dialog erzählt, wo jemand steht, was er tut und wer dabei ist. Die Karte zeigt es. Seit dem
19.11.2026 hat der Autor beim Spielen immer wieder Stellen gefunden, an denen beides nicht
zusammenpasst: Mr. Dunmore sitzt abends auf einer Bank und erzählt von der Drechselbank, Juno
umarmt den Helden außerhalb des Bildes, eine Figur „kommt herein“, steht aber schon da. Für jede
solche Sorte gibt es eine Prüfung in `pipeline/abenteuer/`, die alle Dialoge gegen alle Karten
liest. Die Werkzeuge stehen auf der Seite „Werkzeuge: Dialog gegen Karte“.

## Wie diese Prüfungen arbeiten

1. Sie lesen die Ink-Dialoge Zeile für Zeile mit dem Stand, den die App beim Ansprechen hätte:
   welche Figur spricht, auf welcher Karte, zu welcher Uhrzeit, wo die Figur nach ihrem
   Tagesablauf steht, wo der Held steht und was die Kamera zeigt.
2. Sie vergleichen das mit Szenen (`inhalte/abenteuer/szenen/`), Tagesabläufen
   (`inhalte/abenteuer/tagesablaeufe.json`) und Möbeln.
3. Jeder Fund wird behoben, in der Karte oder im Text, oder mit Grund in der Liste
   `…_geprueft.py` vermerkt. Alle laufen als Dauertest mit, meist mit dem Ziel „0 offen“.

Die App rechnet dieselben Dinge mit denselben Regeln, deshalb nennen die Prüfungen ihre
Gegenstücke im App-Code (etwa `regeln/ortstreue.ts`, `oberwelt/kamera.ts`).

## Ort und Zeit

- **Ortstreue** (`ortstreue.py`, dazu `ortstreue_ink.py`, `ortstreue_schwenk.py`,
  `ortstreue_woerter.py`): Passt, was eine Figur mit Tagesablauf sagt, zu dem Platz, an dem die Uhr
  sie gerade aufstellt? Die App setzt beim Ansprechen `amplatz`, `ablauf` und `tageszeit`; der
  Dialog wählt damit eine Fassung, etwa einen Knoten `…_unterwegs` für die Bank am Abend.
- **Figurenort** (`figurenort.py`): Steht eine Figur dort, wo ihr Dialog sie hinstellt, und ist
  sie nach einem Abschied oder Aufbruch wirklich weg?
- **Sprecherort** (`sprecherort.py`): Haltung und Ort der Sprechenden, etwa Schlaf ohne Bett,
  „ruft von unten“, steht aber daneben.
- **Lageangabe** (`lageangabe.py`, Muster in `lageangabe_muster.py`): „versperrt den Weg“, „an der
  Tür“, „hinter dem Tresen“, „auf der Bank“, „an der Haltestelle“ gegen Feld, Boden und Möbel.
- **Erzählzeit** (`erzaehlzeit.py`): Erzählzeilen vom Weg (Treppe, Tür, Ankommen) gehören an den
  Eingang der Karte, nicht mitten ins Gespräch.
- **Uhr stellen** (`uhrstellen.py`): Wo die Geschichte eine Tageszeit verlangt, stellt ein
  `#uhr`-Tag die Spieluhr.

## Wer da ist und wer kommt

- **Anwesenheit** (`anwesenheit.py`): Wer spricht oder im Text vorkommt, steht auf der Karte,
  kommt als Begleiter mit (Dialogvariable `begleiter`) oder die Szene wechselt dorthin.
- **Auftritt** (`auftritt.py`, `auftritt_vorbei.py`): Wer kommt oder geht, während der Held auf der
  Karte ist, kommt sichtbar durch einen Übergang. Gemeldet wird etwa ein erzählter Auftritt einer
  Figur, die schon dasteht.
- **Gehdauer** (`gehdauer.py`): Ein `#gehe` ohne `>nebenbei` hält „Weiter“ an, bis die Figur da ist.
  Mehr als zwölf Sekunden Warten gilt als Befund; seit 11.12.2026 auch der Rückweg nach Partien.
- **Gehweg** (`gehweg.py`, 7.12.2026): jeder `#gehe`-Moment aller Dialoge (`gehmomente.json`) mit
  der Wegfindung der App auf allen Kartenfassungen: hängt, Umweg, Blick flackert, durch Möbel,
  Wege überlappen (App-Seite `oberwelt/gehwegpruefung.ts`, Test `gehweg.karten.test.ts`).
- **Früher Abgang** (`fruehabgang.py`, 12.12.2026): Eine wartende Figur (`auftritt.wartet` in
  orte.json) mit „nicht X“ in ihrer Bedingung kommt nie herein, wenn der Knoten X setzt, bevor ein
  `#gehe` sie holt ({rivale} fehlte in der Hütte Summit City). Abhilfe: Zuweisung ans Ende.
- **Aufzählung** (`aufzaehlung.py`, 8.12.2026): Namen in Erzählzeilen, die Anwesenheit behaupten
  („Pops, Mr. Harlan, Mrs. Albescu sind gekommen“), stehen auf der Karte oder kommen mit.
- **Unbestimmt** (`unbestimmt.py`, 12.12.2026): „Jemand reicht dir eine Leiter“ wird zu einer
  Figur, die auf der Karte steht.
- **Feldbelegung** (`feldbelegung.py`): nie zwei Figuren auf einem Feld.

## Was man sieht

- **Sichtbarkeit** (`sichtbarkeit.py`, dazu `sichtbarkeit_kamera.py`, `sichtbarkeit_karte.py`): Wer
  spricht oder handelt, steht im Bild; wer den Helden umarmt oder ihm die Hand gibt, steht höchstens
  zwei Felder neben ihm. Der Kameraausschnitt ist der eines Handys hochkant (390 × 844), gerechnet
  wie in der App.
- **Schwenkstellen** (`schwenkstellen.py`): Erzählzeilen, die etwas Sichtbares beschreiben, mit
  Vorschlag für einen Kameraschwenk (`#schwenk:ZIEL`).
- **Blickpunkte** (`blickpunkte.py`): Jeder Blickpunkt Ambroses hat seinen Knoten in
  `ambrose-blick.ink`, ein erreichbares Feld und liegt nicht im Eingang der Karte.
- **Text gegen Bild** (`textgegenstand.py`, Muster in `textgegenstand_muster.py`, 8.12.2026):
  Dinge der Erzählzeilen (Schild, Plakat, Mikrofon, Bus …) stehen auf der Karte und im Ausschnitt,
  Handlungen („ins Mikrofon“, „spielt am Tisch“) geschehen am Möbel. `fassungsding.py`: Ein Ding,
  von dem ein Auslöser erzählt, steht in jeder Kartenfassung mit diesem Auslöser.
  `gegenstandswechsel.py`: Was zwischen zwei Fassungen erscheint oder verschwindet, erzählt der
  Text.
- **Ereignisfolge** (`ereignisfolge.py`, 8.12.2026): Setzt eine Zeile eine Variable, die auf der
  Karte etwas umschaltet, folgen keine Zeilen mehr, bevor Szenenbild oder Reise die Karte decken.
  Die App baut die Karte in diesem Fall gleich neu auf (`oberwelt/fassungswechsel.ts`).
- **Ansehen oder Person** (`ansehenperson.py`, 10.12.2026): Ein Auslöser, dessen Dialog eine Figur
  daneben meint oder in dem eine Person spricht, die nicht dasteht, gehört auf die Figur.

## Wohin als Nächstes

- **Nächster Schritt** (`naechsterschritt.py`): Nennt der Dialog nach jedem Questschritt das
  nächste Ziel?
- **Ansprechziel** (`ansprechziel.py`): Die Figur, die den Helden im laufenden Hauptquestschritt
  anspricht, steht auf ihrer Karte und ist erreichbar.
- **Ansprechzeile** (`ansprechzeile.py`): Erste Zeilen, die voraussetzen, dass der Held die Figur
  angesprochen hat („An der Haltestelle steht …“), bekommen eine zweite Fassung für den Fall, dass
  die Figur ihn angesprochen hat (`{angesprochen: …|…}`).
- **Auftragslogik** (`auftragslogik.py`): Ergibt jeder Auftrag Sinn? Etwa: Das Gesuchte liegt nicht
  sichtbar neben dem Auftraggeber, und ein Bote geht nicht zu jemandem, der drei Felder weiter
  steht.
- **Auftragsherkunft** (`auftragsherkunft.py`, 9.12.2026): Je Questbeginn die Stelle, die ihn
  erzeugt, und ob die ersten Zeilen Person, Ort oder Aufruf des ersten Schritts nennen. Dazu meldet
  die App das Ereignis „Ort“ eines Auslösers mit Dialog erst beim Öffnen (`regeln/ortsereignis.ts`).
- **Hauptweg ohne Pfeil** (`hauptweg.py` mit `hauptweg_flaeche.py`, Grundsatz des Autors
  11.12.2026, Regel R43): Die Hauptgeschichte findet man ohne die Pfeile im Tagebuch. Jeder
  Abschluss eines Schritts nennt Raum oder Karte des Ziels oder eine Person mit ihrem Ort; ein Ding
  als Ziel hat mindestens 3 Felder Auslösefläche. Obergrenze je Akt, Ziel 0. Im Browser prüft das
  der Spieler-Durchlauf mit `DURCHLAUF_OHNE_PFEIL=1`.
- **Zeitbrücken** (`zeitbruecken.py`): Einträge in `zeitbruecken.json` passen zu ihren Dialogen.

## Was die App dazu tut

Die Prüfungen finden die Stellen; damit sie sich beheben lassen, hat die App seit November
Werkzeuge für die Bühne bekommen: geführte Wege (`#gehe`, `#stelle`), Kameraschwenk
(`#schwenk`), sichtbare Auftritte (`regeln/auftritt.ts`), Begleiter (`regeln/gefolge.ts`) und
Fassungen je Ort und Zeit (`regeln/ortstreue.ts`). Siehe Codeführer „Oberwelt“ und „Dialog und
Ink“.
