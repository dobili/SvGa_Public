# 34 Nach dem Abspann: kleine Abenteuer zum Wiederentdecken

<!--
Datei: docs/spiel/34_Nach_dem_Abspann.md
Zweck: Konzept für kleine Nachspiel-Abenteuer nach Abschied, Abspann und Epilog (Szene 110,
  Post-Game), auf Wunsch des Autors vom 5.12.2026: „kleine Abenteuer, Locations etc. nach dem
  Abspann … Orte, wo man dann hin kann, Häuser, die noch freigeschaltet werden … mit einer kleinen
  Geschichte dahinter. Also nichts Großes.“
Warum: Nach dem Epilog setzt die Geschichte `akt5.postGame`, aber kein Dialog, keine Karte und
  keine Quest reagiert darauf. Wer weiterläuft, findet die Welt, wie sie am Abend des Finales war.
Grundlagen: 05_Story_Bibel.md (Szenen 109, 110, Abschnitte 30 und 33), 13_Wegenetz.md (7.2 bis
  7.4), 19_Ton_und_Spannungsbogen.md (Leitsätze, Abschnitt 7), 20_Ortsblaetter.md (kleine
  Geschichten), 33_Botbegegnungen.md, ENTSCHEIDUNGEN.md (Q21-5).
Stand: 7.12.2026. Alle sieben Abenteuer sind gebaut und spielbar (selbst geprüft am 6.12.2026, N2972); die Datei beschreibt den Entwurf, nach dem sie entstanden sind.
-->

Stand: 5.12.2026. **Umgesetzt (alle sieben gebaut, Stand 7.12.2026).** Sieben kleine Abenteuer für die Zeit nach dem
Epilog, gereiht nach Spaß im Verhältnis zum Aufwand. Jedes dauert 10 bis 25 Minuten, nutzt
vorhandene Karten, Figuren und Bausteine und schließt einen Faden, den die Geschichte offen gelassen
hat.

## 1. Bestand: Was nach dem Abspann heute passiert

**Ablauf.** Der Abschied auf der Treppe (`capital-arena-aussen.ink`, Quest
`capitalArena.meisterschaft`, Schritt 7) ruft `zeigeAbspann()`; die App zeigt
`app/src/abenteuer/oberwelt/Abspann.tsx` (Figuren, Mitwirkende, Extra-Abspann ohne
`mentorzugFreiGespielt`). Danach reist {held} ins Zimmer; die Quest `mapleFalls.epilog`
(`quests.json`) startet den Epilog am Brett (`maple-falls-dachboden.ink`, Knoten `epilog`,
`epilog_oben`, `epilog_zettel`, `epilog_lily`). Am Ende stehen `epilogGesehen = true` und
`setzeSzene("akt5.postGame")`. Das ist die letzte Wirkung im Spiel.

**Was danach reagiert.** Fast nichts:

- Keine Ink-Datei außer `maple-falls-dachboden.ink` liest `epilogGesehen`; keine Quest setzt
  `akt5.postGame` voraus.
- 75 Ink-Dateien kennen `abschiedGesehen`, aber nur, um Ambrose zu schweigen zu lassen
  (`{not abschiedGesehen: …}`, Entscheidung Q21-5). Das Werkzeug
  `pipeline/abenteuer/ambrose-danach.cjs` geht nach dem Abschied die ganze Welt ab und meldet jede
  übrig gebliebene Ambrose-Zeile („0 Funde“).
- Gebaut ist genau eine Post-Game-Fassung: `desert-springs-antiquariat-leihgabe.json` (Hales Brief
  als Leihgabe, `orte.json`: `abschiedGesehen und briefGelesen`).
- `POST_GAME_AUFSCHLAG = 300` steht in `app/src/abenteuer/regeln/gegnerstaerke.ts` und wird in
  `oberwelt/auftraege.ts` bei `handlung.durchlauf >= 2` angewandt; seit Erweiterung L
  (5.12.2026) setzt „Neues Spiel+“ ihn hoch (`regeln/durchlauf.ts`; seit 6.12.2026 mit Wahl von
  Figur, Rivale und Kartenregel, ab dem dritten Durchlauf +600). Die Karte **Sanduhr**
  („nur im Post-Game“, Dokument 11 und R27) kommt aus Abenteuer 4 („Die übrigen Säcke“).
- Was bleibt: Revanchen der Straßengegner, die 84 Herausforderer (Dokument 33), Läden, Funde, die
  noch fehlen, und das freie Reisen mit der Monatskarte. Die Gesamtsimulation erkundet nach dem
  Epilog höchstens 3000 Schritte (ENTSCHEIDUNGEN, Wirtschaft).

**Geplant, nicht gebaut** (Story-Bibel Szene 110, Abschnitt 30; Wegenetz 7.2, Spalte Post-Game):
Weltmeisterschaft und zweiter Durchlauf (+300), Revanchen mit {rivale}, das „Echo des Ingenieurs“
in Ghost Town (Sammelstück Hales Rechenschieber), Dr. Lins Kellerclub in Silicon Bay, Novas erstes
freies Turnier, Konzert im Musikhaus, Brett im Park von Maple Falls, Kopie von Hales Seite in Cedar
Creek, Pavillon in Riverton wieder beim Club, Rückkauf des Clubs in Ironwood, Wards Endspielkurs.

**Verschlossene Türen und leere Häuser** (Kandidaten für „etwas, das man noch aufmachen kann“):

| Ort                           | Was                                                               | Fundstelle                                             |
| ----------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ |
| `wegRivertonIronwood.bruecke` | Wärterhaus, vernagelt: „Brückenwärter. Bitte klopfen.“            | `weg-riverton-ironwood.ink`, `waerterhaus`             |
| `cedarCreek.archiv`           | Kellertür („Schlüssel beim Hausmeister“), Treppenhaus zum Magazin | `ansehen-cedar-creek.ink`, `kellertuer`, `treppenhaus` |
| `siliconBay.serverraum`       | Hintertür mit Kartenleser                                         | `silicon-bay-serverraum.ink`, `hintertuer`             |
| `siliconBay.hafen`            | Ames leerer Kurzwarenladen, „Coming soon“, „Bald geöffnet“        | `szenen/silicon-bay-hafen.json`                        |
| `ghostTown.hotel`             | Treppe „zu den Zimmern, die noch warten“ (Nora richtet sie her)   | `szenen/ghost-town-hotel.json`, `herausforderer-9.ink` |
| `ghostTown.aussen`            | Stein ohne Namen („Name unleserlich“)                             | `ghost-town-aussen.ink`, `grab_erstes`                 |
| `mapleFalls.park`             | freier Platz für ein öffentliches Brett (Wegenetz 7.4)            | `13_Wegenetz.md`                                       |

**Offene Fäden** (Ortsblätter, letzte Stufe „Offen“, `20_Ortsblaetter.md`): Hector (der Mann im
Anzug fragte nach der Pacht, `maple-falls-diner.ink`), Mr. Teague („Die übrigen Säcke bleiben zu …
Kommst du wieder?“, `ironwood-museum.ink`), Mr. Okoro (jemand aus Silicon Bay rief an, er legte
auf), Eli (spielt mal unter der Brücke, mal am Tisch, `riverton-aussen.ink`), Mr. Kettering
(„Fährt doch.“), Mr. Batiste (hinausgefahren, das Brett auf dem Eimer), Mr. Pruitt (Stufe C: ein
Schild mit Namen am Stein). Dazu aus dem Epilog: Lilys Cousin („Mädchen können nicht richtig
spielen. Nur den Springer.“).

**Bausteine für Aufgaben** (alle als Ink-Funktion vorhanden):

| Baustein                          | Aufruf und Daten                                                                                                                | Bestand                                                                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Partie und Kurzformen             | `beginnePartie(begegnung)`, `begegnungen.json`                                                                                  | 165 Begegnungen: 138 Partien, 19 Stellungsduelle (R13), 4 Endspiele (R13a), 4 Vorteil (R13b); Start aus Grundstellung, Buchabbildung, FEN, Vorrat, Eröffnung; 13 Varianten |
| Aufgabenreihe, Zugerraten, Rätsel | `beginneAufgaben(runde)`, `runden.json`                                                                                         | 57 Runden mit Buchübungen und Themen (R30, R30a)                                                                                                                           |
| Simultan                          | `beginneSimultan(kennung)`, `partieformen.json`                                                                                 | 1 (Seeufer, fünf Bekannte, mindestens 3)                                                                                                                                   |
| Gedächtnisstellung                | `beginneGedaechtnis(kennung)`, `partieformen.json`                                                                              | 1 (Seilschaft, 5 Sekunden)                                                                                                                                                 |
| Erinnerung                        | `reise(karte, ausloeser)` in `erinnerungLondon.*`, `erinnerungSiedlung.huette`                                                  | London 1851, Siedlung; mit Zugerraten                                                                                                                                      |
| Wegsperre                         | Übergang mit `wenn`, Figuren mit `wenn` (Dokument 32)                                                                           | S15 bis S17                                                                                                                                                                |
| Belohnungen                       | `gibFund`, `gibKarte`, `zahle`, `schreibeTagebuch`, `setzeZustand`; Quest-Wirkungen `muenzen`, `karte`, `gegenstand`, `zustand` | 113 Funde, Album, Fensterbank (`zeigeFensterbank`)                                                                                                                         |
| Bühne                             | Kartenzustände (`zustaende` in `orte.json`), `#brett`, `#gehe`, `#schwenk`, `#uhr`                                              | Brettbeispiele geprüft (`brettbeispiel.py`)                                                                                                                                |

## 2. Leitplanken für alle Nachspiel-Abenteuer

1. **Ambrose schweigt** (Q21-5). Kein Satz von ihm, keine Erinnerung aus seiner Sicht, kein zweiter
   Zettel. Er ist nur in Dingen da (Handschrift, Stein, Brett). `ambrose-danach.cjs` bleibt bei
   „0 Funde“.
2. **{held} ist jetzt der, der fragt.** Der Leitsatz des Epilogs („Was hängt?“) trägt alles:
   {held} gibt weiter, was Ambrose gegeben hat, und stellt Fragen statt Züge vor.
3. **Kein Spuk.** Das „Echo des Ingenieurs“ widerspricht dem Ortsblatt Ghost Town („Nicht hier:
   Schauer und Spuk“) und dem leisen Abschied. Empfehlung: das Echo durch Abenteuer 3 ersetzen;
   das Sammelstück aus Hales Nachlass bleibt. (Rückfrage R1 unten.)
4. **Klein und abgeschlossen.** Zwei bis vier Schritte, ein Ort plus höchstens ein Botengang, jede
   Quest als `hilfe`, `raetsel` oder `begegnung`, nie `haupt` (Hauptpfeil und `pfeilziel.cjs`
   bleiben unberührt).
5. **Sprache:** {held} ohne Pronomen nach Geschlecht (`heldneutral.py`), {rivale} ohne festes
   „Victor“ und ohne Pronomen (`rivalneutral.py`, `{rv_Er}` nur, wo nötig). Schilder: Namen
   englisch, Hinweise deutsch (`schildsprache.py`).
6. **Zeit und Jahreszeit:** Das Post-Game spielt „ein Jahr später, im Herbst“. Die Karten behalten
   ihre feste Jahreszeit (`jahreszeit` je Karte, RO53.5); die Texte nennen deshalb keine Jahreszeit,
   die einer Karte widerspricht. Tageszeiten mit `#uhr`.
7. **Freischaltung über einen Poststapel.** Ein Knoten `post_nach_epilog` in
   `maple-falls-wohnzimmer.ink`: Am Tag nach dem Epilog legt Mama einen Stapel auf den Tisch
   („Ein Jahr Post. Ich hab nichts aufgemacht.“). Je Brief eine Zeile, eine Variable und eine
   gestartete Quest; das Tagebuch zeigt sie als Nebenquests. Wer den Stapel liegen lässt, kann
   alle Abenteuer trotzdem direkt bei den Figuren beginnen. Abenteuer 1 braucht keinen Brief.

## 3. Die Abenteuer

### Abenteuer 1: „Was hängt?“ – Lily und ihr Cousin (Aufwand S)

**Ort:** `mapleFalls.aussen` (Lily vor dem Nachbarhaus, Figur `mapleFalls.lily`) und
`mapleFalls.park` (der freie Platz für das öffentliche Brett, Wegenetz 7.4: „Ein Brett im Park, an
dem jeder spielen darf“). **Freischaltung:** `epilogGesehen`; Lily steht am nächsten Tag wieder vor
dem Nachbarhaus.

**Geschichte.** Lilys Cousin Caleb kommt am Samstag zu Besuch, derselbe, der gesagt hat, Mädchen
könnten nur den Springer. Lily will ihn schlagen, und zwar am neuen Brett im Park, das Mr. Pratt
aufgestellt hat („Für Pokale baue ich alles.“). Sie hat eine Woche. {held} merkt beim Erklären, dass
es keine Züge vorsagen darf, nur fragen, und dass das schwerer ist als Spielen. Am Samstag sieht
{held} zu und sagt nichts. Lily nimmt im zwölften Zug einen Turm, der hängt, und schaut kurz herüber.

**Ablauf.**

1. Lily ansprechen: „Bringst du mir bei, was hängt? Richtig?“
2. Aufgabenreihe als Lehrer (Runde `mapleFalls.lilyLektion`): Thema `haengend` und
   `ueb:zaehlen-vorstoss` (Kapitel 1, Zählen von Angreifern und Verteidigern); Lily kommentiert jede
   gelöste Stellung in der Rückmeldung.
3. Caleb fordert zuerst {held} heraus („Wenn du so gut bist“): Stellungsduell aus einer Abbildung
   von Kapitel 1 (Figurenwerte), 8 Züge, Mindestvorteil 1,0.
4. Lily gegen Caleb, erzählt (keine Partie für den Spieler): ein Moment mit `#brett`, der hängende
   Turm; danach Lily am Parkbrett als dauerhafte, leichte Gegnerin (Revanche jederzeit).

**Belohnung:** Album-Foto „Das Brett im Park“, Tagebucheintrag (`schreibeTagebuch`), 15 Münzen;
das Parkbrett bleibt als Ort, an dem Statisten spielen.

**Bilder:** keine neuen. Parkbrett aus dem Katalog (Spieltisch draußen wie Kreidebrett Ironwood
oder Parktisch), Caleb mit einem vorhandenen Kinderbild der Statisten (`statistenrollen.json`).

### Abenteuer 2: „Ein Name für den Stein“ – Ghost Town (Aufwand S bis M)

**Ort:** `ghostTown.aussen` (Stein am Friedhof, Mr. Pruitt) und `ghostTown.hotel` (Nora).
**Freischaltung:** Brief im Poststapel, Absender Ghost Town. Mama: „Aus Ghost Town? Da wohnt doch
niemand.“ Darin: „Ich bin die Einwohnerzahl. Ich brauche einen Namen. Pruitt.“

**Geschichte.** Mr. Pruitt (Ortsblatt, Stufe C seines Bogens) will endlich ein Schild an den Stein
ohne Namen nageln. Aber im Kirchenbuch steht „Name unleserlich“, und Pruitt schreibt nichts, was
er nicht belegen kann. {held} trägt seit Ironwood den leeren Umschlag „An Mr. A. Whitlock, Esq., New
Orleans“. Nora hat beim Ausräumen des Hotels das Gästebuch von 1866 gefunden: ein Eintrag „A. W.,
New Orleans, mit Brett“, daneben eine kleine Stellung in Tinte. Zusammen reicht es Pruitt. Er fragt,
was unter den Namen soll.

**Ablauf.**

1. Pruitt am Stein: was er braucht (Wahl, den Umschlag zeigen, wenn `umschlag` im Besitz ist).
2. Im Hotel: Nora schlägt das Gästebuch auf; die Tinte ist blass, die Stellung verschwindet fast
   im Licht: Gedächtnisstellung (`beginneGedaechtnis`, 8 Sekunden), eine Springerstellung zu
   Kapitel 1 (Gangart, „eins, zwei, und eins“, wie Gideon zählte).
3. Zurück am Stein: Pruitt nagelt das Schild an. {held} wählt die zweite Zeile: „Er kam an.“ /
   „Spieler.“ / „Guter Zug.“ Stille, keine Musik (Klangplan Ghost Town).

**Belohnung:** Kartenzustand `ghostTown.aussen` mit Schild am Stein (Aufschrift über
`schildbild.py`), Album-Eintrag, Pruitts Bogen erreicht Stufe D (Detektor in der Ecke, er führt
Besucher). Keine Münzen: Es soll sich nicht wie ein Auftrag anfühlen.

**Bilder:** Schild aus vorhandener Schildgrafik mit Aufschrift; Gästebuchseite als `#brett`.

### Abenteuer 3: „Kiste sieben“ – Okoro, {rivale} und Hales Nachlass (Aufwand S bis M)

**Ort:** `desertSprings.antiquariat` (Mr. Okoro; der Keller wird erzählt wie in Kapitel 44,
`okoro_kiste`), {rivale} vor der Tür auf `desertSprings.aussen`. **Freischaltung:** Brief von
{rivale} im Poststapel: „Ich fahre nach Desert Springs. Der Mann legt auf, wenn ich anrufe. Kommst
du mit?“

**Geschichte.** Der Anrufer aus Silicon Bay, bei dem Mr. Okoro aufgelegt hat (Ortsblatt, offene
Stufe), war {rivale}. Okoro hielt es für die Firma. {rivale} will nichts kaufen, nur sehen, was der
Urgroßvater hinterlassen hat. Okoro lässt niemanden in den Keller, „der wie ein Vertrag redet“, und
will sie erst spielen sehen. In Kiste sieben liegt Hales Ingenieursheft: Brückenrechnungen und
dazwischen Endspielstudien, sauber wie mit dem Lineal. {rivale} liest die letzte Seite und sagt
lange nichts.

**Ablauf.**

1. {rivale} vor dem Antiquariat; Okoro brummt hinter dem Tresen.
2. Revanche-Partie gegen {rivale} an Okoros Tisch (Grundstellung, Karten erlaubt; die in der
   Story-Bibel versprochene Revanche im Post-Game). Jeder Ausgang führt weiter („Ihr spielt wie
   Leute, nicht wie Firmen.“).
3. Im Keller: eine Studie aus Hales Heft als Zugerraten (Runde aus einer Abbildung von Kapitel 10,
   Studien und Kuriositäten), {held} und {rivale} lösen sie gemeinsam.
4. Okoro gibt {rivale} das Heft („Ein Nachlass gehört dem, der weiterspielt.“), {held} bekommt das
   Sammelstück.

**Belohnung:** Fund „Hales Rechenschieber“ aus dem Konzept des Echos (in der Kiste, nicht von einem
Geist), Steckbriefzeile von {rivale}, 20 Münzen.

**Bilder:** Fundbild Rechenschieber (klein, eines). Sonst keine.

### Abenteuer 4: „Die übrigen Säcke“ – Mr. Teague und die Post von 1866 (Aufwand M)

**Ort:** `ironwood.museum`, dazu drei Botengänge an vorhandene Figuren. **Freischaltung:** Postkarte
im Stapel mit Teagues Satz aus dem Ortsblatt: „Die übrigen Säcke bleiben zu. Ich bin zu alt für
Rätsel. Kommst du wieder? – T.“

**Geschichte.** Drei Säcke sind noch versiegelt, jeder mit einer Stellung im Wachs; der alte
Postmeister war ein Schachnarr. Teague will die Briefe endlich zustellen, an die Familien von
heute. Der erste Sack hatte eine Fesselung; dieser hat etwas Gemeineres. Drin liegen drei Briefe,
deren Empfänger {held} kennt, ohne es zu wissen.

**Ablauf.**

1. Siegel lösen: Aufgabenreihe Spieß und Abzug (Kapitel 7, Taktik; Club Ironwood: Fesselung, Spieß),
   wie `ironwood.siegelStellung`.
2. Drei Briefe zustellen (je ein Questschritt `dialog`): an Mrs. Calloway in Maple Falls (eine
   Urgroßtante schreibt vom Schach auf der Veranda; Calloway sieht auf ihre zwei Stühle), an
   Mr. Kettering (der Urgroßvater hat die Strecke vermessen; „Fährt doch.“), an Opa Heinz in
   Lockport (Schifferpost, eine Fracht Schachfiguren aus Holz). Reihenfolge frei.
3. Zurück zu Teague: An der Wand hängt ein Dankschreiben; er bindet den letzten Sack wieder zu.
   „Den heben wir auf. Für das nächste Kind.“

**Belohnung:** Karte **Sanduhr** (heute nirgends zu bekommen, R27), Fund „Siegelwachs“,
Kartenzustand `ironwood.museum` mit Dankschreiben (Wandbild aus dem Katalog), 30 Münzen.

**Bilder:** keine neuen außer einem kleinen Fundbild; Siegelstellung als `#brett`.

### Abenteuer 5: „Die Pacht“ – Hector und der Schachabend im Diner (Aufwand M)

**Ort:** `mapleFalls.diner` (Hector; die Fassung `maple-falls-diner-tischset.json` gibt es).
**Freischaltung:** `epilogGesehen` und `dinerAbendGesehen`: Hector erzählt beim nächsten Besuch das
Ende des Fadens. Dazu ein Aushang im Diner.

**Geschichte.** Der Mann im Anzug kam wegen der Pacht: Der Eigentümer des Hauses ist alt und will
verkaufen, eine Burgerkette hat geboten. Niemand ist böse, aber Hector hat das Geld nicht. Maple
Falls macht einen Schachabend: Wer gegen {held} verliert, zahlt einen Dollar in die Dose, wer
gewinnt, zwei. „Wer gewinnt, ist froh genug, um zu zahlen“, sagt Mrs. Calloway. Am Ende reicht es
knapp, und Hector rahmt sein zweites Tischset.

**Ablauf.**

1. Hector ansprechen; den Aushang lesen.
2. Die drei ungelösten Tischsets für das Plakat lösen: Aufgabenreihe Matt in 2 und Mattbilder
   (Kapitel 7; Club Cedar Creek: Matt in 1 und 2).
3. Simultan gegen fünf Bekannte (`beginneSimultan`, mindestens 3 von 5): Mrs. Calloway, Abernathy,
   Carla, Mr. Pratt, Sam, je auf ihrer bekannten Stärke.
4. Hector zählt die Dose; das zweite gerahmte Tischset (Ortsblatt, Stufe Epilog) hängt.

**Belohnung:** Kartenzustand mit zweitem Rahmen, Fund „Tischset Nr. 1“, Freigetränk-Zeile, 25 Münzen.

**Bilder:** keine; Rahmen aus dem Katalog (`wzBild`-ähnlich).

### Abenteuer 6: „Bitte klopfen“ – das Wärterhaus an der Brücke (Aufwand M, mit Innenraum L)

**Ort:** `wegRivertonIronwood.bruecke`, das vernagelte Wärterhaus (`waerterhaus`). **Freischaltung:**
`epilogGesehen`: Die Bretter sind ab, ein neuer Zettel: „Bitte klopfen. Wirklich.“

**Geschichte.** Eli aus Riverton, der allein am Bildschirmtisch saß, richtet mit seinem Großvater,
dem letzten Brückenwärter, das Häuschen her. Der Großvater hat dreißig Jahre lang mit den
Lokführern eine Fernpartie gespielt, einen Zug je Durchfahrt, mit Kreide ans Fenster. Seit die
Linie seltener fährt, steht die Partie. Eli will sie zu Ende spielen, traut sich aber nicht, weil
dann jemand gegenübersitzt.

**Ablauf.**

1. Klopfen (Wahl). Eli öffnet.
2. Die Stellung am Fenster zu Ende spielen: Stellungsduell aus FEN, 12 Züge (Kapitel 5 und 6,
   Bauernstruktur und Plan; die Partie dreht sich um einen schwachen Bauern).
3. Eli gegen {held}, ganze Partie, seine erste mit jemandem gegenüber (Rolle `strasse`, leicht).

**Belohnung:** Fund „Kreide vom Wärterfenster“, Album, 15 Münzen; Eli steht danach mal am Haus,
mal unter der Brücke (Tagesablauf).

**Bilder:** Ohne Innenraum spielt alles am Fenster draußen (Aufwand M). Mit Innenraum eine kleine
Karte 8 × 6 aus dem Katalog (Außenbau steht, R065), Großvater mit einem Statistenbild „alt“.

### Abenteuer 7: „Unter dem Heizlüfter“ – Dr. Lins Kellerclub (Aufwand L)

**Ort:** Silicon Bay. Vorschlag: der leere Laden von Mr. Ames in `siliconBay.hafen` („Bald
geöffnet“), mit neuer Innenkarte Laden und Kellertreppe; der Keller selbst als zweite Innenkarte.
Das spart eine neue Außentür (Wegenetz 7.4 sah einen Kellereingang am Stadtrand vor und den Laden
ausdrücklich nicht als Club, Rückfrage R2). **Freischaltung:** Postkarte von Theo im Stapel:
„Acht Kinder, ein Heizlüfter, kein Bildschirm. Komm vorbei.“

**Geschichte.** Der Keller aus dem Epilog, jetzt besuchbar (Story-Bibel Szene 110). Dr. Lin
unterrichtet acht Kinder; die lieben Fallen und stellen sie jedem Gast. Nova kommt jeden Tag, sie
„hatte früher zwei Titel“. Sie bittet {held} um eine Partie ohne alles: keine Karten, keine Uhr,
niemand schaut zu. Es ist die erste Partie seit Jahren, deren Ausgang sie nicht kennt.

**Ablauf.**

1. Simultan gegen fünf Kinder des Kellerclubs, Fallen aus Kapitel 4 (Fallenkabinett) als
   Eröffnungen (`startstellung` `eroeffnung`).
2. Partie gegen Nova (vorhandenes Profil, Karten aus, Uhr aus, R28 sinngemäß).
3. Kurzes Nachgespräch mit Lin; Novas erstes freies Turnier als Plakat an der Kellertür.

**Belohnung:** Bretthintergrund „Kellerclub“, Album, 30 Münzen.

**Bilder:** zwei Innenkarten aus dem Katalog; Szenenbild `epilogKeller` gibt es schon als Vorlage;
Kinder aus Statistenbildern. Kein neues Porträt.

## 4. Reihenfolge nach Spaß zu Aufwand

| Rang | Abenteuer                | Ort                                    | Freischaltung         | Aufwand | Neue Bilder                   |
| ---: | ------------------------ | -------------------------------------- | --------------------- | ------- | ----------------------------- |
|    1 | „Was hängt?“             | Maple Falls, Birch Lane und Park       | `epilogGesehen`, Lily | S       | keine                         |
|    2 | „Ein Name für den Stein“ | Ghost Town, Friedhof und Hotel         | Brief von Pruitt      | S–M     | keine (Schild über Werkzeug)  |
|    3 | „Kiste sieben“           | Desert Springs, Antiquariat            | Brief von {rivale}    | S–M     | 1 Fundbild                    |
|    4 | „Die übrigen Säcke“      | Ironwood, Museum, dazu drei Botengänge | Postkarte von Teague  | M       | 1 Fundbild                    |
|    5 | „Die Pacht“              | Maple Falls, Diner                     | Hector, Aushang       | M       | keine                         |
|    6 | „Bitte klopfen“          | Brücke Riverton–Ironwood               | Zettel am Wärterhaus  | M (L)   | keine (mit Innenraum 1 Karte) |
|    7 | „Unter dem Heizlüfter“   | Silicon Bay, Ames-Laden und Keller     | Postkarte von Theo    | L       | 2 Karten aus dem Katalog      |

Empfehlung: zuerst 1 bis 3 mit dem Poststapel (zusammen etwa ein Arbeitstag), dann 4 und 5. 6 und 7
nur, wenn die ersten gut ankommen. Zusammen ergeben 1 bis 5 etwa 75 bis 100 Minuten Spielzeit nach
dem Epilog, fast ohne neue Grafik.

## 5. Welche Dateien je Abenteuer

Für alle gemeinsam (einmal): `maple-falls-wohnzimmer.ink` (Knoten `post_nach_epilog`, Mama im
Wohnzimmer mit `wenn` nach `epilogGesehen`), `orte.json` (Eingang oder Figur dafür), `texte/de.json`
(Quest-Titel und -Schritte), `quests.json` (je Abenteuer eine Quest, `voraussetzung`
`mapleFalls.epilog`).

| Abenteuer | Ink                                                                                                                                                         | Daten                                                                                                 | Szenen und Karten                                                                 |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1         | `maple-falls-aussen.ink` (Lily, Caleb), `maple-falls-park.ink` (Parkbrett, Samstag)                                                                         | `runden.json`, `begegnungen.json`, `gegner.json` (Caleb, Lily), `tagesablaeufe.json`                  | `maple-falls-park.json` (Brett mit `wenn`), Figuren in `orte.json`                |
| 2         | `ghost-town-aussen.ink` (`grab`), `herausforderer-9.ink` oder neuer Knoten Nora                                                                             | `partieformen.json` (`gedaechtnis`), `funde.json` falls Album                                         | Zustand `ghostTown.aussen` (Schild), `schildbild.py`                              |
| 3         | `desert-springs-antiquariat.ink`, `desert-springs-aussen.ink`                                                                                               | `begegnungen.json` (Revanche), `runden.json` (Studie), `funde.json` (Rechenschieber)                  | {rivale} als Figur mit `wenn` in `orte.json`                                      |
| 4         | `ironwood-museum.ink`, `maple-falls-aussen.ink` (Calloway), `cedar-creek-aussen.ink` oder `maple-falls-park.ink` (Kettering), `lockport-aussen.ink` (Heinz) | `runden.json`, `funde.json`; Quest-Wirkung `karte` (`sanduhr`)                                        | Zustand `ironwood.museum` (Dankschreiben)                                         |
| 5         | `maple-falls-diner.ink`                                                                                                                                     | `runden.json`, `begegnungen.json` (5 Simultanbretter), `partieformen.json` (`simultan`), `funde.json` | Zustand `mapleFalls.diner` (zweiter Rahmen)                                       |
| 6         | `weg-riverton-ironwood.ink` (`waerterhaus`), `riverton-aussen.ink` (Eli)                                                                                    | `begegnungen.json` (FEN, Partie), `gegner.json` (Eli), `tagesablaeufe.json`                           | Zustand `weg-riverton-ironwood-2.json`; mit Innenraum neue Szene, Karte, Übergang |
| 7         | neue `silicon-bay-kellerclub.ink`, `silicon-bay-aussen.ink` (Theo)                                                                                          | `begegnungen.json`, `partieformen.json`, Bretthintergrund                                             | zwei neue Szenen, Karten, Übergänge in `orte.json`, Tür im Ames-Laden             |

Prüfungen danach (Dauertests): `inkuebersetzung.cjs`, `ambrose-danach.cjs`, `rueckmeldung.cjs`,
`heldneutral`, `rivalneutral`, `anwesenheit`, `ortstreue`, `auftragslogik`, `sichtbarkeit`,
`auftritt`, `gehdauer`, `brettbeispiel`, `schildsprache` (Abenteuer 2), `stationslage` (neue
Figuren), bei neuen Karten die Kartenprüfungen aus `KARTENPRUEFUNG.md`. Die Gesamtsimulation
braucht nach dem Epilog mehr als 3000 Schritte; die Grenze steigt mit.

## 6. Rückfragen an den Autor

- **R1 Echo des Ingenieurs:** ersetzen durch „Kiste sieben“ (Empfehlung: ja; kein Spuk in Ghost
  Town, Ambroses Abschied bleibt der einzige Geist). Das Sammelstück Hales Rechenschieber bleibt.
- **R2 Ort des Kellerclubs:** Ames-Laden im Hafen (spart eine Außentür) oder wie im Wegenetz ein
  Kellereingang am Stadtrand nahe Rosies Truck (neue Tür außen).
- **R3 Zweiter Durchlauf und Weltmeisterschaft:** bleiben außen vor; diese Abenteuer brauchen sie
  nicht. Die Sanduhr kommt dafür aus Abenteuer 4.
- **R4 Poststapel:** ein Stapel bei Mama (Empfehlung) oder Briefe einzeln im Briefkasten vor dem
  Haus.
