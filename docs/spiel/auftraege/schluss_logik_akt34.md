# Schlussrunde: Logik der Akte 3 und 4 (8.12.2026)

Helfer der Schlussrunde, Zweig `schluss/logik-akt34`. Auftrag: alle noch offenen Spieltestfunde aus
Akt 3 und Akt 4 (bis Abspann) zu Logik, Lage, Text, Uhr, Licht, Begleitung, Anwesenheit,
Feldbelegung, Geschichte, Gegnern und Nachsätzen beheben (nicht Bildaufträge, nicht Akt 1 und 2).
Quellen: Spieltestbündel P6 Akt 3 und Akt 4 und Abschnitt „Offen“ des Berichts r155c (nur im
privaten Paket). Englisch (dialoge/en) wird immer mitgezogen.

Ausgangslage: Die Prüfwerkzeuge (anwesenheit, feldbelegung, sichtbarkeit, sprecherort,
lageangabe, ortstreue, auftritt, ansage) meldeten am Stand 0.3.159 je 0 offen.

## Erledigt

| Fund                                                                                               | Behebung                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Akt 3, 082: {rivale} spricht in Silicon Bay bei der Ankunft, steht 41 Felder weit weg              | `#stelle:victor>69,33` hinter dem Helden an der Glasbrücke                                                                                                                                  |
| Lücke im Werkzeug: Dialoge an Übergängen mit `nachher` prüfte `sichtbarkeit` auf der Ausgangskarte | `sichtbarkeit_karte._nachher_einstiege`: Einstieg auf der Zielkarte am Zielauslöser; fand 8 weitere Stellen                                                                                 |
| Akt 4, Ankunft Capital Arena: Treppe mit allen Clubs 29 bis 51 Felder außer Bild                   | Kamera schwenkt Zeile für Zeile zu Coach, Slick, Big Joe, Odile, Ward, dann zurück                                                                                                          |
| Akt 4, Halle: Nova nickt „über die ganze Halle“ außer Bild                                         | `#schwenk:nova`, danach zurück                                                                                                                                                              |
| Akt 2, Ironwood: Mama spricht außer Bild                                                           | ist ein Anruf; GEPRUEFT mit Grund                                                                                                                                                           |
| Akt 3, 165: Ambrose fehlt auf der Fähre, obwohl „Am Bug steht Ambrose“                             | neues Tag `#geist:NAME` (useBuehne.ts): Der Geist erscheint auch in Erzählzeilen; an 18 Zeilen in Akt 3 und 4 gesetzt, Fährenzeile nur im Zweig, der ihn nennt                              |
| Akt 3, 231/234: Lou und Remy zugleich in der Turnhalle und am Bahnhof                              | Am Abend packen beide ein und gehen sichtbar hinaus (`#gehe` in den Ausgang), dann geht der Held zum Zelt                                                                                   |
| Akt 2/3: „Tamsin spielt gegen Mr. Harlan“ in der Bahnhofshalle, Tamsin steht dort nicht            | Harlan erzählt es; auf der Bank steht ein zweites Brett mitten in einer Partie                                                                                                              |
| Akt 3, 269–272: Fiona „Du warst nüchtern und ich zu schön“ (Kinder verstehen es nicht)             | einfacher gesagt („Du hast einfach gut gespielt, und ich wollte zu schön gewinnen“), ebenso Ambroses Rat                                                                                    |
| Nachsätze rufen „Matt!“ auch nach Aufgabe oder Zeit (Tom, Henry, Duarte, Ole, Melek, Arjun, Bodo)  | neue Variable `endeX` (Art des Endes, regeln/dialogvariablen.ts); „Matt“ nur nach einem Matt, sonst „gewonnen/verloren“                                                                     |
| Akt 3, 292: Mira-Moment „Deine Stellung ist noch nicht verloren“, obwohl sie klar verloren war     | stellungsneutral: „Hör auf zu rennen. Guck hin und zähl, dann weißt du, wie es wirklich steht.“                                                                                             |
| Akt 4, 271: Abschied auf der Treppe: „Unten gehen {rivale} und sein Vater“, beide nur in der Halle | `victorAbschied`, `grahamAbschied` warten nach dem Finale vor der Arena (eigene Knoten), gehen bei der Zeile sichtbar über den Platz; Held setzt sich oben auf die Treppe, Ambrose sichtbar |
| Akt 3/4: „19 Uhr im Dezember taghell, keine Laterne an“                                            | Winterlicht (uhrtoenung.ts `WINTERLICHT`: vom Kauf des Werks bis zum Sommer): Abend 2 Stunden früher, Morgen 1 Stunde später; Laternen brennen früher (Lampenschein folgt dem Licht)        |
| Akt 4, 268/271: Halbfinale „Keine Rettung“ und „Untergang“, obwohl der Held glatt gewann           | `zugerratenVorne` (Material aus der FEN) im Zugerraten-Moment, gemerkt als `halbfinaleVorne`; Texte verzweigen                                                                              |
| Akt 4, 085: Ward „bis zum letzten Bauern“, „im Endspiel“ nach einem Matt im Mittelspiel            | nach `endeSummitCityClubkampf` verzweigt                                                                                                                                                    |
| Akt 4, 245: Abe „Im Hafen“ nach einem Sieg durch Matt                                              | nach `endeWegGhostCapitalKoenigDerHuegel` verzweigt, ebenso der Logbuchsatz                                                                                                                 |

## Offen (mit Grund)

(wird fortgeschrieben)
