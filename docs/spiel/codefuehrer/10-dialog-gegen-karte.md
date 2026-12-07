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
  Mehr als zwölf Sekunden Warten gilt als Befund.

## Was man sieht

- **Sichtbarkeit** (`sichtbarkeit.py`, dazu `sichtbarkeit_kamera.py`, `sichtbarkeit_karte.py`): Wer
  spricht oder handelt, steht im Bild; wer den Helden umarmt oder ihm die Hand gibt, steht höchstens
  zwei Felder neben ihm. Der Kameraausschnitt ist der eines Handys hochkant (390 × 844), gerechnet
  wie in der App.
- **Schwenkstellen** (`schwenkstellen.py`): Erzählzeilen, die etwas Sichtbares beschreiben, mit
  Vorschlag für einen Kameraschwenk (`#schwenk:ZIEL`).
- **Blickpunkte** (`blickpunkte.py`): Jeder Blickpunkt Ambroses hat seinen Knoten in
  `ambrose-blick.ink`, ein erreichbares Feld und liegt nicht im Eingang der Karte.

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

## Was die App dazu tut

Die Prüfungen finden die Stellen; damit sie sich beheben lassen, hat die App seit November
Werkzeuge für die Bühne bekommen: geführte Wege (`#gehe`, `#stelle`), Kameraschwenk
(`#schwenk`), sichtbare Auftritte (`regeln/auftritt.ts`), Begleiter (`regeln/gefolge.ts`) und
Fassungen je Ort und Zeit (`regeln/ortstreue.ts`). Siehe Codeführer „Oberwelt“ und „Dialog und
Ink“.
