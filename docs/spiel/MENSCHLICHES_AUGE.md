# Das menschliche Auge: Fehlertypen und Regeln für den Spieltest

Stand 7.12.2026 (Wunsch des Autors: vor dem Spieltest durch Helfer erst überlegen, worauf ein
Mensch beim Spielen achtet, was ihn stört, und daraus Regeln ableiten).

Zweck: Grundlage für den Spieltest ohne den Autor. Stufe 1 und 2 (Spielprotokoll und Augen-Skripte)
prüfen alles, was hier als **Skript** markiert ist, nur mit Rechenzeit. Stufe 3 (ein Modell sieht
Szenenkarten an) nimmt die Fragen der Spalte **Modell** und die Prüfliste am Ende. Jeder bestätigte
neue Fund wird, wenn es geht, eine Regel hier und ein Skript (Ziel: der nächste Lauf findet ihn ohne
Modell).

Status: **da** = Werkzeug gibt es (Name in Klammern), **Skript** = neu, mit Rechenzeit prüfbar,
**Lauf** = neu, braucht den Spielverlauf (Gesamtsimulation oder Spieler-Durchlauf), **Modell** = nur
mit Urteil prüfbar (Bild ansehen, Text verstehen).

Grundsatz: Ein Mensch prüft nicht Regeln, er bemerkt **Brüche** – etwas passt nicht zu dem, was er
gerade sieht, eben gelesen hat, über die Welt weiß oder vom Schach weiß. Die Fehlertypen sind deshalb
nach der Art des Bruchs geordnet.

## 1. Bild: Passt das Gesehene zusammen?

| Nr. | Fehlertyp | Beispiel | Status |
| --- | --- | --- | --- |
| B1 | Blickwinkel springt | Mietstall frontal, Nachbarn von oben | da (ausrichtung), Modell für neue Bilder |
| B2 | Maßstab falsch | Stuhl größer als die Figur, Haus innen größer als außen | da (proportionen, raumgroesse) |
| B3 | Bildschärfe und Stil gemischt | verpixelter Wagen neben sauberem LimeZu | da (bildqualitaet), Modell |
| B4 | Ding ohne Zweck oder Zusammenhang | Schornsteine ohne Haus, Steg ohne Wasser, Leiter ins Nichts, Briefkasten ohne Haus, Brücke über nichts | **Skript** (A-B4: Katalogfeld `braucht`, Nachbarschaft prüfen) |
| B5 | Tür, die nirgends hinführt | Mensch tippt jede Tür an; nichts passiert, kein Hinweis | **Skript** (A-B5: jede gezeichnete Tür hat Übergang oder Auslöser mit Text „verschlossen“) |
| B6 | Anfassbares ohne Wirkung | Truhe, Schild, Brett, Glocke ohne Auslöser | **Skript** (A-B6: Katalogarten „sieht bedienbar aus“ ohne Auslöser) |
| B7 | Durchdringen und Schweben | Figur im Tisch, Tasse neben der Platte, Fuß im Wasser | da (verdeckung, objektgruppen, untergrund, konturkollision_tiefe) |
| B8 | Wiederholung | dasselbe Haus dreimal, Zwillingsstatisten nebeneinander | da (wiederholung), **Lauf** (A-B8: gleiches Statistenbild zweimal im Bildausschnitt) |
| B9 | Licht und Zeit passen nicht | Nacht, aber Fenster dunkel und Laternen aus; Mittag, aber Text sagt Abend | da (uhrstellen), **Lauf** (A-B9: Licht der Karte gegen Uhr der Simulation) |
| B10 | Jahreszeit und Natur | Schnee neben Sommerwiese, Palme im Nadelwald | da (jahreszeit, natur) |
| B11 | Gesprächspartner sehen sich nicht an | Sprecher dreht dem Helden den Rücken zu | da teilweise (blickrichtung), **Lauf** (A-B11: Blickrichtung je Dialogzeile) |
| B12 | Sprecher außer Bild | Stimme aus dem Off, Umarmung über drei Felder | da (sichtbarkeit) |
| B13 | Porträt passt nicht zur Figur | Haarfarbe oder Kleidung anders als die Laufgrafik | **Skript** grob (A-B13: Hauptfarben vergleichen), Modell |
| B14 | Leere oder tote Ecken | große Fläche ohne Anlass, Weg endet im Gras | da (waldrand, zusammenhang), **Skript** (A-B14: Sackgassen ohne Ziel) |
| B15 | Oberfläche verdeckt oder abgeschnitten | Text läuft über, Knopf unter der Notch, zwei Fenster zugleich offen | **Lauf** (A-B15: Kästen überlappen, Text breiter als Kasten, Abstand zu den Rändern; „zugleich offen“ meldet der Affentest schon) |
| B16 | Tippfläche zu klein | Knopf unter 44 Punkten, Ziel am Rand | **Lauf** (A-B16) |
| B17 | Bewegung wirkt falsch | Figur gleitet, Gehbild läuft rückwärts, Kamera ruckelt | da teilweise (zeitlupe, bildrate), **Lauf** mit Video (A-B17: Bildsprünge, Stillstand) |

## 2. Geschichte: Passt das Gesagte zu dem, was war und was da ist?

| Nr. | Fehlertyp | Beispiel | Status |
| --- | --- | --- | --- |
| G1 | Sprecher nicht anwesend | Mae spricht im Lesesaal ohne Mae | da (anwesenheit), **Lauf** (anwesenheit-lauf.cjs, je geltender Kartenfassung) |
| G2 | Ort im Text falsch | „im Diner“, aber man steht am Steg | da (anwesenheit „ort“, lageangabe, ortstreue) |
| G3 | Vorwissen | Figur nennt einen Namen, ein Ereignis oder einen Gegenstand, den der Held noch nicht kennt | **Lauf** (A-G3: Liste der Namen und Dinge mit ihrem ersten Auftritt; Zeile davor = Fund) |
| G4 | Zweite Erstbegegnung | „Ich bin Mae!“ nach dem Kennenlernen; „Freut mich“ beim dritten Treffen | **Lauf** (A-G4: Vorstellungssätze, wenn die Figur schon gesprochen hat) |
| G5 | Erledigt, aber noch verlangt | Figur bittet um etwas, das der Held längst gebracht hat | da teilweise (naechsterschritt), **Lauf** (A-G5: Auftragssätze nach Questende) |
| G6 | Zeitangaben widersprechen | „Der Bus fährt um sieben“, Uhr zeigt neun; „morgen“ am selben Tag | da teilweise (uhrstellen), **Lauf** (A-G6: Uhrzeiten und Tageswörter gegen die Simulationsuhr) |
| G7 | Gegenstand fehlt oder doppelt | Figur bedankt sich für ein Buch, das der Held nicht hat; Held bekommt etwas zweimal | **Lauf** (A-G7: genannte Gegenstände gegen Besitz) |
| G8 | Eine Person an zwei Orten | Okafor in der Bibliothek und am Steg zur selben Zeit | **Lauf** (A-G8: je Simulationsschritt jede Figur auf höchstens einer Karte) |
| G9 | Wahl ohne Folge oder mit falscher Folge | [Nicken], danach „Du schüttelst den Kopf“; beide Antworten führen zum selben Satz, der nur zu einer passt | **Skript** grob (A-G9: Gegensatzpaare nach einer Wahl), Modell |
| G10 | Gleicher Satz zu oft | Figur sagt bei jedem Ansprechen dasselbe; zwei Figuren erklären dasselbe | **Lauf** (A-G10: Zeile mehr als dreimal gesehen, gleiche Erklärung von zwei Figuren) |
| G11 | Stimmung springt | Trauer, dann sofort Witz; nach der Niederlage „Super gespielt!“ | da teilweise (rueckmeldung), Modell |
| G12 | Figur bleibt sich nicht treu | Ton, Anrede (du/Sie), Name („Grace“ statt „Mrs. Okafor“) wechseln | **Skript** (A-G12: Anrede du/Sie je Figurenpaar, Namensformen je Sprecher) |
| G13 | Warum tut der Held das? | Auftrag ohne Grund, Reise ohne Anlass | da teilweise (auftragslogik), Modell |
| G14 | Große Ereignisse ohne Echo | Nadel gewonnen, niemand sagt etwas; Rivale verschwindet ohne Wort | Modell, **Lauf** grob (A-G14: nach Nadel, Aktende, Tiefpunkt reagieren die nächsten Gespräche der Hauptfiguren) |
| G15 | Weg und Dauer unglaubwürdig | Figur ist vor dem Helden am Ziel; Gespräch erzählt eine lange Fahrt, die nicht stattfand | da (gehdauer, erzaehlzeit, auftritt) |
| G16 | Sprache | Tippfehler, falsches Geschlecht, Anglizismen, englisch–deutsch gemischt | da (sprache, heldneutral, rivalneutral, schildsprache) |
| G17 | Ambrose spricht hörbar oder nach dem Abschied | | da (ambrose-danach) |

## 3. Schach: Stimmt es am Brett?

| Nr. | Fehlertyp | Beispiel | Status |
| --- | --- | --- | --- |
| S1 | Stellung im Gespräch falsch | Text sagt Gabel, Brett zeigt keine | da (brettbeispiel) |
| S2 | Rätsel mit zweiter Lösung | Spieler findet ein anderes Matt, das Spiel sagt „falsch“ | **Skript** (A-S1: jede Aufgabe und Wegsperre mit Stockfish MultiPV; zweite Lösung gleich gut = Fund) |
| S3 | Gegner spielt nicht wie angekündigt | „Großmeisterin“ stellt die Dame ein; „Anfänger“ spielt wie eine Maschine | da teilweise (Messläufe), **Skript** (A-S3: Fehlerquote je Gegner gegen seine Stufe, Hauptweg wird nicht leichter) |
| S4 | Besprechung sagt Falsches | Ambrose lobt einen Fehler, nennt ein Motiv, das es nicht gibt | da (besprechung.messung), Modell |
| S5 | Karte zeigt Falsches | Gefahrenradar markiert eine gedeckte Figur | da (Komponententests), **Lauf** (A-S5: jede Kartenanzeige in Stellungen der Durchläufe gegen eine zweite Rechnung) |
| S6 | Ergebnis falsch erkannt oder erklärt | Patt nicht erklärt, Zugwiederholung nicht erkannt, Remis als Niederlage | **Skript** (A-S6: Partieenden der Durchläufe gegen chessops und Text der Rückmeldung) |
| S7 | Begriffe uneinheitlich | „Bishop“, „Laeufer“, Notation englisch | da teilweise (sprache), **Skript** (A-S7: Figurennamen und Notation in Spieltexten) |
| S8 | Schwierigkeitskurve | Akt 3 leichter als Akt 2; ein Gegner bremst alles | da teilweise (Messläufe), **Lauf** (A-S8: Versuche je Begegnung beim schwachen Spieler über alle Akte) |

## 4. Spielgefühl: Komme ich voran, und ist es angenehm?

| Nr. | Fehlertyp | Beispiel | Status |
| --- | --- | --- | --- |
| F1 | Verlaufen | lange ohne Fortschritt, Pfeil zeigt auf Unerreichbares | da (pfeilziel, ansprechziel), **Lauf** (A-F1: Kartenwechsel und Wegstrecke je Questschritt; Ausreißer melden) |
| F2 | Warten | „Weiter“ gesperrt, lange Fahrt ohne Überspringen | da (gehdauer) |
| F3 | Hängen bleiben nach Niederlage | Partie verloren, kein Weg weiter | da (Spieler „schwach“, Notausgang) |
| F4 | Fortschritt verloren | Neuladen mitten im Gespräch, Spielstand weg | da (neuladeprobe, Chaos-Spieler) |
| F5 | Belohnung unpassend | Laden zu teuer, Münzen wertlos | da (wirtschaft) |
| F6 | Ton stört | Musik bricht ab, zu laut, Geräusch ohne Quelle, Stille | da (lautheit, geraeuschquellen), **Lauf** (A-F6: Wechsel der Musik je Kartenwechsel ohne Überblendung) |
| F7 | Zu viel auf einmal | drei Fenster nach einer Partie, Erklärung über Erklärung | **Lauf** (A-F7: Fenster und Meldungen je Minute nach Ereignissen) |

## 5. Welt: Verhält sich die Welt wie eine Welt?

| Nr. | Fehlertyp | Beispiel | Status |
| --- | --- | --- | --- |
| W1 | Laden nachts offen, Leute nachts auf der Straße ohne Grund | | da teilweise (tagesablauf), **Lauf** (A-W1: Öffnungszeiten und Anwesenheit gegen Uhr) |
| W2 | Tür mal offen, mal zu ohne Grund | | **Lauf** (A-W2: Zustand einer Tür wechselt ohne Variable) |
| W3 | Figur taucht auf, ohne zu kommen | | da (auftritt) |

## 6. Abgeleitet aus vorhandenen Regeln

Jede vorhandene Prüfung beantwortet eine Frage für eine Art von Dingen. Dieselbe Frage für eine
andere Art ist oft noch offen.

| Nr. | Vorbild | Erweiterung | Status |
| --- | --- | --- | --- |
| X1 | anwesenheit (Sprecher da?) | Angesprochene da? „Ihr beide“, „alle zusammen“, „Danke, Coach“, wenn nur einer da ist | **Lauf** |
| X2 | sichtbarkeit (Sprecher im Bild?) | Gezeigtes im Bild? „Sie zeigt auf das Plakat“, „Siehst du den Turm?“ ohne Plakat oder Turm im Ausschnitt | **Lauf** |
| X3 | auftritt (Figuren kommen sichtbar) | Gegenstände erscheinen und verschwinden sichtbar: Brett liegt plötzlich auf dem Tisch, Kiste weg ohne Erzählung | **Skript** (Kartenfassungen vergleichen, Unterschied ohne Erzählzeile) |
| X4 | figurenort, ortstreue (Figur am richtigen Ort) | Tiere am richtigen Ort: Ente auf der Straße, Hund im Laden, Möwe in der Wüste | **Skript** (Tierart gegen Untergrund und Ort) |
| X5 | jahreszeit, natur (Landschaft passt) | Kleidung passt: Winterjacke in der Wüste, kurze Hose im Schnee | **Skript** grob (Figurenmerkmal im Katalog), Modell |
| X6 | uhrstellen (Uhr folgt Erzählung) | Licht innen folgt der Uhr: Lampen nachts an, Schlafende im dunklen Zimmer | **Lauf** |
| X7 | gehdauer (Weg im Gespräch) | Reisedauer zwischen Orten gegen erzählte Zeit: „zwei Stunden Busfahrt“, Uhr springt eine | **Lauf** |
| X8 | rueckmeldung (Reaktion nach Partie) | Reaktion nach Kauf, Fund, Kartengewinn, Nadel: Wer gibt, sagt etwas; wer zusieht, nimmt es wahr | **Lauf** |
| X9 | brettbeispiel (Stellung im Gespräch legal) | Jede Stellung der Begegnungen, Runden und Rätsel legal, Seite am Zug passt zum Text („Weiß zieht“) | **Skript** |
| X10 | schildsprache (Sprache der Schilder) | Schrift in Bildern lesbar und richtig geschrieben (Gemini schreibt gern falsch) | **Skript** mit Texterkennung, Modell |
| X11 | durchlass, kopfkachel (Wege frei) | Held eingesperrt: Nach `#stelle`, `#gehe` oder einer neuen Figur in einer Enge führt kein Weg mehr zu einem Ausgang | **Lauf** (Wegsuche nach jedem Dialog) |
| X12 | wiederholung (Bilder) | Wiederholung von Musik: dasselbe Stück an drei Orten hintereinander, Jingle zu oft | **Lauf** |
| X13 | stationslage (Sitzende) | Liegende und Schlafende: Kopf am Kopfende, Decke über dem Körper | da teilweise (verdeckung), **Skript** |
| X14 | heldneutral, rivalneutral (Text) | Bilder und Porträts zur gewählten Fassung (Rivalin hat eigenes Porträt überall) | **Skript** |
| X15 | naechsterschritt (Ziel genannt) | Tagebuch passt zum Stand: Eintrag nennt, was gerade zu tun ist, nicht schon Erledigtes | **Lauf** |
| X16 | anwesenheit (Fassungen zusammengelegt) | Figur der Grundfassung fehlt in einer Kartenfassung (Fund von anwesenheit-lauf, 7.12.2026: Mama, Pruitt, Coach) | **da** (fassungsfiguren.py, Dauertest) |

## 7. Aus der Praxis der Spieletests

Recherche (7.12.2026) in Leitfäden zu Spiel- und Mobiltests und in Plattformregeln. Was die
Fachleute prüfen, ordnet sich in Funktion, Leistung, Gerät und Plattform, Sprache,
Barrierefreiheit, Unterbrechung, Dauerlauf. Für erzählende Spiele gilt der festgefahrene Auftrag
(ein Merker wird nicht gesetzt) als der typische Fehler der Gattung.

| Nr. | Fehlertyp aus der Praxis | Bei uns | Status |
| --- | --- | --- | --- |
| P1 | Festgefahren (Softlock): Merker fehlt, Auftrag geht nicht weiter | Gesamtsimulation, Chaos-Spieler, Notausgang | da |
| P2 | Reihenfolge gebrochen: Ort früh besucht, Gespräch übersprungen, Wahl doppelt getippt | launischer und eiliger Spieler | da teilweise, **Lauf** (Spieler „vorneweg“: geht zuerst dorthin, wo er noch nicht hin soll) |
| P3 | Wahl vergessen: frühere Entscheidung wird später falsch erzählt | | **Lauf** (Wahlen mit Merker, spätere Zeilen mit Bezug) |
| P4 | Speicherstand: kaputt, zwei Tabs zugleich, Neuladen | Neuladeprobe, Chaos | da teilweise, **Lauf** (zwei Tabs schreiben zugleich) |
| P5 | Unterbrechung: Anruf, App im Hintergrund, Drehen mitten im Gespräch, Sperrbildschirm | abenteuer-hintergrund.spec | da teilweise, **Lauf** (Drehen hoch/quer in jedem Fenster) |
| P6 | Offline und Update mitten im Spiel, Speicher voll | Update und offline (N2971) | **Lauf** (Netz weg während des Paketladens) |
| P7 | Speicher wird gelöscht: Safari löscht Daten einer Webseite nach 7 Tagen ohne Besuch, wenn sie nicht auf dem Home-Bildschirm liegt | | **Prüfen**: Hinweis zum Installieren oder zur Datensicherung (N3013) |
| P8 | Barrierefreiheit: Kontrast (WCAG 4,5:1), Tippfläche (Apple 44 pt für häufige Knöpfe, 28 pt Minimum; Google meldet zu kleine Flächen), Beschriftung für Vorleseprogramme, Farbe allein trägt keine Bedeutung (Rot/Grün im Gefahrenradar), reduzierte Bewegung, große Schrift | teilweise (Vorleser in der App) | **Lauf** (axe-Prüfung je Fenster, Farbsehschwäche-Filter auf Fotos) |
| P9 | Sprache: Englisch vollständig, längere Texte laufen über, Platzhalter wie {held} sichtbar, Sonderzeichen | englische Fassung | **Lauf** (B15 je Sprache, Platzhalter im sichtbaren Text) |
| P10 | Browser: Firefox (Android) und Samsung Internet neben Chromium und WebKit | | **Lauf** (Firefox in Playwright) |
| P11 | Dauerlauf (Soak): Speicher und Bildrate über Stunden | Ausdauer-Tests | da teilweise, **Lauf** (zwei Stunden, Kurve von Speicher und Bildrate) |
| P12 | Leistung und Wärme: Bildrate sinkt nach 10 Minuten, Gleichmäßigkeit wichtiger als Spitzenwert | Bildrate, Zeitlupe | da teilweise, siehe docs/spiel/HARDWAREMESSUNG.md |
| P13 | Ausnutzen: Belohnung zweimal durch Neuladen, Kaufen und Verkaufen im Kreis | Chaos-Spieler (Neuladen) | da teilweise, **Lauf** (Münzen und Karten vor und nach jedem Neuladen) |
| P14 | Ton am Gerät: Stummschalter, Kopfhörer ab, andere App spielt Musik | | nur Gerät (Autor oder Tester) |
| P15 | Uhr des Geräts: Datum verstellt, Zeitzone, Sommerzeit (Monatsturnier, Tagesziele) | | **Skript** (Uhr in der Testumgebung verstellen) |

## Reihenfolge der neuen Skripte

Nach Nutzen für den Spieler und Aufwand (zuerst, was oft vorkommt und viel stört):

1. **G1 im Lauf** (anwesenheit-lauf.cjs, begonnen 7.12.2026)
2. **G3 Vorwissen** und **G4 zweite Erstbegegnung** (Lauf, häufig, stört sofort)
3. **S2 Rätsel mit zweiter Lösung** (Skript, wenige Fälle reichen für großen Ärger)
4. **B5 Türen** und **B6 Anfassbares** (Skript, jeder Mensch tippt alles an)
5. **G8 Doppelgänger**, **G6 Zeitangaben**, **G7 Gegenstände** (Lauf)
6. **G10 Wiederholung**, **G12 Anrede und Namen** (Lauf und Skript)
7. **B4 Ding ohne Zweck** (Katalogfeld `braucht`, dann Skript)
8. **B15, B16 Oberfläche** (Spieler-Durchlauf mit Kastenmessung)
9. Aus Abschnitt 6 und 7: X11 eingesperrt, X9 Stellungen legal, P8 Barrierefreiheit, P9 Sprache,
   P13 Ausnutzen, P2 Spieler „vorneweg“
10. Der Rest der Tabellen nach Funden des Modells

## Prüfliste für das Modell (Stufe 3, je Szenenkarte)

Die Szenenkarte zeigt zwei oder drei Fotos, die Zeilen der Szene, wer laut Karte da ist und was in
den letzten Szenen geschah. Dazu die Funde der Skripte zu dieser Szene. Das Modell spielt einen
Menschen, der das Spiel zum ersten Mal spielt (Rolle der Szenenkarte: Kind etwa 10 Jahre und 600 Elo,
erwachsener Einsteiger oder Vereinsspieler 1600), und beantwortet knapp:

1. Was kommt mir hier merkwürdig vor, im Bild, im Text oder am Brett?
2. Was fehlt mir? (eine Reaktion, eine Erklärung, eine Figur, ein Weg)
3. Was widerspricht sich – mit dem Bild, mit früheren Szenen, mit dem Schach?
4. Welche Frage stelle ich mir als Spieler hier? (Wohin jetzt? Warum? Wer ist das?)
5. Funktioniert etwas nicht so, wie ich es erwarte? (Tippen, Tür, Knopf, Karte)
6. Stört mich etwas? (zu lang, zu klein, zu viel, zu schwer, zu leicht, langweilig)
7. Die Funde der Skripte: bestätigt, verworfen (mit Grund) oder unklar?

Antwortformat je Fund: Fehlertyp aus diesem Dokument (oder „neu“), Stelle, Satz in der Sprache des
Spielers, Gewissheit (sicher, wahrscheinlich, Frage). Funde „neu“ prüft der Hauptchat und leitet
daraus eine Regel ab.
