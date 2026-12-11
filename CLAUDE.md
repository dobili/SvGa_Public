# CLAUDE.md – Arbeitsregeln für dieses Repository

Diese Datei liest jede Sitzung zuerst. Danach `docs/FORTSCHRITT.md` lesen und genau dort weitermachen.

## ⚠ Verbot

Das Repository `garnas/einrad.hockey` gehört nicht dem Autor. Es wird unter keinen Umständen
angeschaut, geklont, an eine Sitzung gehängt oder verändert. Für diese App gibt es ausschließlich
`dobili/SvGa_Public` (öffentlich, seit 16.10.2026) und die privaten Buchquellen
`dobili/schachbuch-quellen`. Das frühere private Repository mit der ganzen Arbeitsgeschichte bleibt
als Archiv; dorthin wird nichts mehr gepusht, und nichts aus seiner Geschichte kommt hierher.

## Ziel der App

Die App begleitet das Buch „Schach von Grund auf – Ein Handbuch für Einsteiger und leicht
Fortgeschrittene“ (Kapitel 0 bis 12, Einsteiger bis etwa 2000 Elo). Sie zeigt jede Abbildung des
Buches als lebendiges Brett, wendet die Werkzeuge des Buches automatisch an und trainiert mit
Aufgaben, Wiederholung und einer Engine auf acht Stufen. Sie läuft als Progressive Web App unter
schach-von-grund-auf.com, nach der Installation vollständig offline.

Grundlagen (Claude Docs, nur lesen):

- Pflichtenheft: https://claude.ai/code/artifact/1955fac6-aa03-4618-badb-a66ea9573317
- Technisches Konzept: https://claude.ai/code/artifact/edd39725-5d7d-49cd-b1a6-2878e64abe86
- Bildschirmentwürfe: https://claude.ai/artifact/WHJfmWo59UrnDRQnkLnaBu
- Kurzfassung im Repository: `docs/ARCHITEKTUR.md`, Entscheidungen: `docs/ENTSCHEIDUNGEN.md`

## Feste Regeln

1. **Das Buch ist die einzige Quelle.** FEN, Pfeile, Feldmarkierungen und Bildunterschriften kommen
   aus dem LaTeX. Nie stillschweigend ändern: Abweichungen und Fehler werden als Befund an den
   Autor gemeldet (Bericht der Pipeline).
2. **Buchquellen nie ins Repository.** Die LaTeX-Dateien liegen nur lokal in `buch/a1/`
   (in `.gitignore`). Sie kommen aus dem privaten Repository `dobili/schachbuch-quellen`:
   zu Beginn einer Sitzung `git clone https://github.com/dobili/schachbuch-quellen buch/a1`
   (oder `git -C buch/a1 pull`). Ins Repository kommen nur die erzeugten App-Daten.
   Grund: Das Repository wird wegen der GPL öffentlich, der Buchtext ist urheberrechtlich geschützt.
3. **Kommentare auf Deutsch**, Regeln aus Konzept Abschnitt 12: Dateikopf in jeder Datei, jede
   öffentliche Funktion mit Zweck, Warum, Eingaben, Ausgabe, Beispiel aus dem Buch, Sonderfällen.
   Jede Schachregel mit Buchbezug („Regel: Kapitel 1, Zählen von Angreifern und Verteidigern“).
4. **Code:** sprechende Namen, Fachbegriffe wie im Buch ohne Umlaute, Funktionen möglichst unter
   40 Zeilen, Dateien unter 400 Zeilen, keine nackten Zahlen, kein `any`, keine verschluckten Fehler.
5. **Tests vor jedem Speichern.** Jeder gespeicherte Stand ist lauffähig und besteht alle Tests.
6. **Alles auf Deutsch:** Oberflächentexte (über `src/i18n/de.json`), Kommentare, Commit-Texte mit
   dem Warum.
7. **Keine Zugangsdaten** im Chat oder im Repository. Verknüpfungen bestätigt der Autor selbst.
7a. **Gemini nur für Bilderzeugung** (Wunsch des Autors, 28.11.2026): Die Gemini-Schnittstelle
   erzeugt ausschließlich Bilder. Analyse, Erkennung und Beurteilung von Bildern (Bauteile,
   Kollision, Prüfungen) und alles andere, was Claude kann, machen Claude und seine Helfer selbst.
8. **Eine Datei für den Autor:** Alles, was der Autor testen oder entscheiden soll, steht
   vollständig in `docs/AUFGABEN_AUTOR.md` (Teil 1 Tests, Teil 2 Rückfragen), mit allen nötigen
   Informationen im Text, ohne Verweise auf andere Dateien, und nur Offenes (Wunsch des Autors,
   17.10.2026: Er liest auf dem Handy). Erledigtes wird dort gelöscht und in
   `docs/ENTSCHEIDUNGEN.md` festgehalten. Eine eigene Testanleitung gibt es nicht mehr. Die App
   zeigt die Datei als Aufgabenseite (drei Sekunden auf das Zahnrad, seit 0.2.75) und liest dafür
   die Punkte im Format „- [ ] N307. Text“ mit eingerückten Folgezeilen: Dieses Format bleibt.
   Der Autor schickt seinen Stand als Text („N306 ok“, „N305: Notiz“); den einarbeiten wie
   jede Antwort.
9. **Empfehlungen gleich umsetzen** (Wunsch des Autors, 17.10.2026 nachmittags, auch an Opus):
   Zu jeder Rückfrage eine fundierte Empfehlung erarbeiten, sie in `docs/AUFGABEN_AUTOR.md`
   festhalten und dann sofort umsetzen („Schon umgesetzt in …, Widerspruch genügt“). Widerspricht
   der Autor später, wird es zurückgebaut. Nur warten, wenn Umsetzen und späterer Rückbau
   verwickelte Probleme machen könnten (etwa Datenformate im Speicher der Leser, Löschen von
   Buchdaten, Veröffentlichung). Ausnahme für die Beta (Wunsch des Autors, 6.11.2026): Solange es
   keine echten Leser gibt, darf das Speicherformat jederzeit geändert werden, wenn es sinnvoll
   ist, auch wenn dabei Speicherstände verloren gehen; dafür nicht mehr fragen. Ergänzung (Wunsch des Autors, 17.10.2026 nachts): Texte, die der
   Autor absegnen soll (Entwürfe von Erklärungen, Fragen, Sätzen in der App), gelten vorerst als
   abgesegnet und kommen in die App; er liest sie später. Buchbefunde (Fehler oder Widersprüche
   im Buch) bleiben Rückfragen, weil nur er das Buch ändert.

## Aufbau

| Ordner        | Inhalt                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `app/`        | TypeScript-App (React 19, Vite, vite-plugin-pwa, chessops)                                     |
| `pipeline/`   | Python-Pipeline: LaTeX lesen, prüfen, Daten bauen                                              |
| `schemas/`    | JSON-Schemas, Vertrag zwischen Pipeline und App                                                |
| `inhalte/de/` | Zugfolgen als PGN (Entwürfe der Pipeline, Freigabe durch den Autor), später Texte              |
| `docs/`       | Architektur, Entscheidungen, Fortschritt, Aufgaben des Autors (Tests und Rückfragen), Lizenzen |
| `buch/a1/`    | nur lokal, nie committen (siehe Regel 2)                                                       |

## Befehle

```bash
# App (im Ordner app/)
npm ci                 # Abhängigkeiten
npm run dev            # lokal starten
npm run pruefen        # Typen, Stil, Komponententests (Vitest, auch mit echter Engine)
npm run test:e2e       # Playwright (Chromium und WebKit)
npm run build          # Auslieferung nach app/dist/
WEGSPERRE=S17 WEGSPERRE_E=1200 npx vitest run --config vitest.messung.config.ts src/abenteuer/wegsperren.messung.ts   # Messlauf Wegsperre (S15 bis S17) oder jeder kurzen Begegnung (WEGSPERRE=summitCity.sol) gegen einen Bot in Lesestärke 800, 1200 oder 1600; Ergebnis nach buch/arbeit/wegsperren/ (nie zwei Läufe zugleich)
KARTENWERT=… KARTENWERT_E=800 KARTENWERT_CHANCEN=0,3,6 npx vitest run --config vitest.messung.config.ts src/abenteuer/kartenwert.messung.ts   # Messlauf Kartenwert: Clubkampf mit 0, 3, 6 Rücknahmen gegen den echten Clubchef (Bot in Lesestärke E), Grundlage für Deckgröße und Elo-Steigerung (6.12.2026)
BESPRECHUNG_HTML=DATEI npx vitest run --config vitest.messung.config.ts src/abenteuer/besprechung.messung.ts   # Messlauf Partiebesprechung: 40 Besprechungen echter Partien (Stockfish, Stufen 1 bis 3, alle Stimmen) nach buch/arbeit/besprechung/, mit BESPRECHUNG_HTML eine Seite mit Brett und Satz je Moment (nur lokal)
ANSAGE=alle ANSAGE_PARTIEN=10 [ANSAGE_E=1200] [ANSAGE_ZIEL=DATEI] npx vitest run --config vitest.messung.config.ts src/abenteuer/ansagen.messung.ts   # Messlauf Ansagen (Spieltest 8.12.2026): spielt je Gegner aus inhalte/abenteuer/ansagen.json Partien gegen einen Leser der Stärke ANSAGE_E (Vorgabe 800) und meldet je Ankündigung „erfüllt“ oder „VERFEHLT“; ANSAGE=herausforderer.clara für einen Gegner; Ergebnis nach buch/arbeit/ansagen/ (nie zwei Läufe zugleich)

# Pipeline (im Hauptordner)
python -m pipeline.bauen --buch buch/a1 --ziel app/public/daten/de/a1   # alle Kapitel, Glossar, PGN-Entwürfe, Bericht
python -m pipeline.bauen --buch buch/a1 --ziel app/public/daten/de/a1 --zugzeichen   # dazu Engine-Prüfung
python -m pipeline.bauen ... --mit-entwuerfen   # PGN-Entwürfe als „Entwurf“ in die App (bis AP 17, nach Wunsch des Autors)
python -m pipeline.bauen ... --text-entwuerfe   # nur Entwürfe der vorbereiteten Texte (AP 14) in die App, zur Durchsicht
python -m pytest pipeline/tests
python -m pipeline.pruefen.daten app/public/daten/de/a1   # Daten gegen Schemas, ohne Buchquellen
python -m pipeline.wartung   # Wartungsprüfungen des Dashboards (R57): Live-Seite, Links, CI, Abhängigkeiten; läuft wöchentlich in Actions
python -m pipeline.eroeffnungsliste   # Eröffnungsnamen von Lichess (inhalte/lichess) für das Werkzeug „Eröffnung“
python -m pipeline.zugfolgen.konstruieren --engine PFAD   # konstruierte Partien zu Abbildungen ohne Zugfolge (schnelle UCI-Engine, nur lokal)
python -m pipeline.pruefen.tablebase   # Endspielabbildungen bis 7 Steine gegen die Lichess-Tablebase (Netz, Zwischenspeicher in buch/arbeit)
python -m pipeline.trainer.abbildungsziele   # Ziele „Gewinne“, „Halte Remis“, „Setze matt in N“ je Abbildung (Q5-1c): Tablebase bis 7 Steine (Netz), sonst Stockfish; nach inhalte/de/trainer/abbildungsziele.json
python -m pipeline.praxisbuch.baender app/public/daten/eroeffnungsbaender.json buch/arbeit/praxisbuch/voll.tsv buch/arbeit/praxisbuch/voll2.tsv   # Eröffnungen je Elo-Band (Zählungen nur lokal)
python -m pipeline.trainer.falle_praxis [--trocken]   # Praxisfallen für „Falle oder Köder“ (Q3-2): Köderzüge im Praxisbuch, auf die 600er bis 1600er häufig (ab 20 %) mit einem verlierenden Schlag antworten, Stockfish prüft (etwa 15 Minuten), schreibt inhalte/de/trainer/falle.json
python -m pipeline.abenteuer.weltpuzzle --bild /tmp/welt.png   # Schach-Abenteuer: Außenkarten über ihre Zugänge aneinanderlegen (Überlappungen, offene Ringe, Randbrüche); --ort KENNUNG grenzt ein
python -m pipeline.abenteuer.weltkarte PRIVAT ZIEL --orte mapleFalls,cedarCreek   # Weltkarte: Kartenbilder, daten.json und weltkarte.html mit Ausgängen und Reisen (nichts ins private Paket)
python -m pipeline.abenteuer.portraetblatt EINGABE.png AUSGABE.png --raster 3x2   # Porträtblatt aus einem Gemini-Blatt (grüner Grund): Felder, Pixelraster, 3×2 à 64
python -m pipeline.abenteuer.brettbilder BRETT.png FIGURENBLATT.png --stil schiefer PRIVAT   # Gemini-Brett und -Figurensatz zuschneiden, prüfen, nach spiel/brett/<stil>/ legen ("-" für einen fehlenden Teil)
python -m pipeline.abenteuer.uebergangsbilder [--ort KENNUNG] [--boegen ORDNER --privat PRIVAT]   # Übergangsbilder prüfen (Regel 10.77), Kontaktbögen beider Seiten
python -m pipeline.abenteuer.ausrichtung [--ort KENNUNG] [--bilder ORDNER --privat PRIVAT]   # Ausrichtung der Bilder und Bauteile (Regel 10.78)
python -m pipeline.abenteuer.sprache [--woerterbuch]   # Sprachprüfung der Spieltexte (Zeichen, Anrede, Namen; Wörterbuch braucht pyspellchecker)
python -m pipeline.abenteuer.inkbesuche [--alle]   # Besuchszähler in Ink-Bedingungen, die einen früheren Dialog voraussetzen (die App beginnt jeden Dialog neu; dafür VAR nehmen)
python -m pipeline.abenteuer.naechsterschritt [--alle]   # nennt der Dialog nach jedem Questschritt das nächste Ziel (Person oder Ort)? Ausnahmen im Werkzeug, Bericht docs/spiel/auftraege/naechster_schritt_19-11.md
python -m pipeline.abenteuer.auftragsherkunft [--alle] [--bericht DATEI]   # Auftragsherkunft (Befund des Autors 9.12.2026, Lockport-Tafel, Brief zum Kapitän): je Questbeginn die erzeugende Stelle (Startdialog, Dialog des Auslösers, Eingang der Karte) und ob die ersten 40 gesagten Zeilen Person, Ort oder Aufruf des ersten Schritts nennen; Befunde ohne_herkunft, ziel_ungenannt, eintrag_ohne_ort (Ziel in anderem Ort, Tagebuchtext nennt ihn nicht); App-Regel regeln/ortsereignis.ts (Auslöser mit Dialog melden das Ort-Ereignis erst beim Öffnen); GEPRUEFT mit Grund; Dauertest mit Obergrenze, die nur sinkt (Ziel 0); Probe im Spiel: ortsereignisprobe (Kopf von tests/durchlauf/ortsereignisprobe.spec.ts)
python -m pipeline.abenteuer.erzaehlzeit [--alle]   # Erzählzeilen im Gespräch mit einer Figur, die vom Weg erzählen (Treppe, Tür, Ankommen): an den Eingang der Karte verlegen oder als passend eintragen; Bericht docs/spiel/auftraege/erzaehlzeit_19-11.md
python -m pipeline.abenteuer.schwenkstellen [--alle]   # Kameraschwenk (#schwenk:ZIEL, oberwelt/schwenk.ts): Erzählzeilen in Ankunfts- und Eingangsknoten, die Sichtbares beschreiben, mit Vorschlag (Figur, Auslöser, Kartenobjekt der Karte, auf der der Dialog spielt; `nachher` in orte.json zählt die Zielkarte); prüft gesetzte Tags; Dauertest „0 offen“ in Ankünften, --alle mit Obergrenze
python -m pipeline.abenteuer.figurenort [--alle]   # Kartenbelegung gegen Dialoge: Figur steht nicht an dem Ort, den ihr Dialog erzählt, oder steht nach Abschied/Aufbruch noch da; beheben oder in figurenort_geprueft.py mit Grund; Bericht docs/spiel/auftraege/figurenort_19-11.md
python -m pipeline.abenteuer.sprecherort [--alle]   # Dialog gegen Haltung und Ort der Sprechenden: Schlaf ohne Bett (#stelle), Figur kommt ohne #gehe, sitzt im Text/steht auf der Karte, ruft von unten und steht daneben; beheben oder in sprecherort_geprueft.py (GEPRUEFT passt, GEMELDET Kartenbefund); Bericht docs/spiel/auftraege/sprecherort_20-11.md
python -m pipeline.abenteuer.lageangabe [--alle] [--bericht DATEI]   # Lage- und Handlungsangaben im Dialog gegen die Karte (versperrt den Weg, an der Tür, hinter dem Tresen, auf der Bank, sitzt/liegt, „unter dem Arm“, seit 28.11.2026 benannte Orte: an der Haltestelle, unter dem Plakat, auf der Treppe, am Steg, an der Tafel, am Gatter; Muster in lageangabe_muster.py) für anwesende Figuren: Feld, Untergrund, Möbel in der Nähe, Szene und Tagesablauf; beheben (Karte oder Text) oder in lageangabe_geprueft.py (GEPRUEFT passt, GEMELDET Bildwunsch oder Sitzplatz, Obergrenze nur senken); Bericht docs/spiel/auftraege/lageangabe_26-11.md
python -m pipeline.abenteuer.ereignisfolge [--bericht DATEI]   # Ereignisfolge (Befund des Autors 8.12.2026 abends, Riverton-Pavillon): eine Ink-Zeile setzt eine Variable, die auf der Karte des Dialogs eine Fassung, Figur oder ein Möbel umschaltet, und der Dialog zeigt danach noch Zeilen, bevor Szenenbild oder Reise die Karte decken (unter_den_fuessen, vor_dem_sprung, je mit Art); Abstand im Text („noch einmal hin“, „inzwischen“) ohne Sprung (zeit_fehlt), Ankündigung „morgen“ direkt vor dem Setzen (zu_frueh); GEPRUEFT in ereignisfolge_geprueft.py; Dauertest mit Obergrenze, die nur sinkt
python -m pipeline.abenteuer.aufzaehlung [--bericht DATEI]   # Anwesenheit in Aufzählungen (Befund S2, Spieltest 8.12.2026 abends, Riverton-Pavillon „Pops, Mr. Harlan, Mrs. Albescu, Mr. Quinn“): Namen in Erzählzeilen, die Anwesenheit behaupten („sind gekommen“, „stehen“, „sehen zu“), gegen die Figuren der Karte und die Begleiter; anwesenheit.py prüft nur Zeilenanfang und Handlungsverb; GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt
python -m pipeline.abenteuer.ackerlage   # Äcker und Beete (Fotos des Autors 9.12.2026, Kanalweg): keine zwei Ackerbilder übereinander (Leiste mitten im Feld), kein Gebäude mit seiner untersten Reihe im Acker, Feldpflanzen am Acker sichtbar in seinem Inneren (deckrahmen.json); Acker und Pflanze nach Größe; GEPRUEFT mit Grund im Werkzeug; Dauertest „0 offen“
python -m pipeline.abenteuer.fassungsding   # Dinge am Auslöser in jeder Kartenfassung (Foto des Autors 9.12.2026, Blechschild am Anleger fehlte im Nachspiel): erzählt ein Auslöser ein Ding (Muster aus textgegenstand_muster.py), das in der Grundkarte bis 3 Felder neben ihm steht, muss es in jeder Fassung mit diesem Auslöser dort stehen (textgegenstand.py legt die Fassungen zusammen); GEPRUEFT mit Grund im Werkzeug; Dauertest „0 offen“
python -m pipeline.abenteuer.textgegenstand [--alle] [--bericht DATEI]   # Text gegen Bild (Befund des Autors 8.12.2026, Spieltest abends): Dinge der Erzählzeilen (Schild, Plakat, Mikrofon, Tafel, Bus …) nicht auf der Karte oder nicht im Ausschnitt, Menge („an jeder Laterne ein Plakat“), Handlung fern vom Möbel („ins Mikrofon“, „auf der Bühne“, „spielt am Tisch“, nach #gehe), Haltung (sitzt schon, bevor der Text sie setzt), Juno spricht nach dem Ende der Akt-1-Begleitung ohne Platz, Bühnen ohne Kollision; GEPRUEFT mit Grund in textgegenstand_geprueft.py; Dauertest mit Obergrenze, die nur sinkt
python -m pipeline.abenteuer.ortstreue [--alle] [--bericht DATEI]   # Ortstreue (Befund des Autors 28.11.2026, Dunmore erzählt auf der Bank von der Drechselbank): je Person mit Tagesablauf und Block, an dem sie ansprechbar ist, die gesagten Zeilen ihres Dialogs gegen Karte, Möbel und Tageszeit (App setzt beim Ansprechen `amplatz`, `ablauf`, `tageszeit`, regeln/ortstreue.ts; Ink wählt mit `{not amplatz: -> X_unterwegs}` oder `{amplatz: …|…}` die Fassung, ortstreue_ink.py rechnet sie aus); Befunde einstieg (Szenenbeschreibung abseits), ort (Werkstatt, Tresen, Treppe, Steg, Haltestelle …), zeit (Guten Morgen …), haltung, schwenk (fremder Dialog schwenkt auf eine Figur, die die Uhr woanders hinstellt: `fest_wenn` im Tagesablauf); Abseits-Knoten `…_unterwegs` prüft nur dieses Werkzeug; beheben oder GEPRUEFT in ortstreue_geprueft.py; Dauertest „0 offen“
python -m pipeline.abenteuer.anwesenheit [--alle] [--bericht DATEI]   # wer spricht oder im Text vorkommt, ist anwesend: Sprecher nicht auf der Karte des Einstiegs, Erzählzeile mit dem Namen einer abwesenden Figur, Schauplatz im Text passt nicht zur Karte, Tagebuch erzählt eine Begleitung ohne Begleiter (Begleiter: Dialogvariable `begleiter`, app/src/abenteuer/regeln/gefolge.ts, folgen dem Helden und zählen als anwesend); Behebung (Figur mit Bedingung auf die Karte, Szene mit reise und Eingang dorthin, Text) oder GEPRUEFT/GEMELDET in anwesenheit_geprueft.py; Dauertest mit Obergrenze, die nur sinkt; Bericht docs/spiel/auftraege/anwesenheit_25-11.md
python -m pipeline.abenteuer.gehdauer [--alle]   # Gehdauer im Gespräch (Spieler-Durchlauf 2.12.2026): je `#gehe` ohne `>nebenbei` Weglänge auf der Karte des Dialogs (Kachelsuche um Sperren, sonst Manhattan; wartende Figuren aus ihrem Übergang) mal Tempo der App (Figur 260 ms, rennend 130 ms, Held 286 ms je Feld, Umwegfaktor 1,25); Befund ab 12 s gesperrtem „Weiter“ (die Kamera begleitet wartende Figuren, begleitkamera.ts), Hinweis ab 8 s; beheben (Startplatz näher, `>nebenbei` und erst sprechen, wenn sie da ist, näheres Ziel) oder GEPRUEFT mit Grund im Werkzeug; Dauertest „0 Befunde“; zweiter Durchgang „Rückweg nach Partien“: nach beginnePartie, beginneAufgaben, beginneSimultan geht er den Dialog danach (begegnungen.json, runden.json `danach`) von der Lage des Helden am Brett ab
python -m pipeline.abenteuer.gehweg [--pruefen] && (cd app && GEHWEG_ZEIGEN=1 npx vitest run src/abenteuer/oberwelt/gehweg.karten.test.ts)   # Gehwege im Gespräch (Befund des Autors 7.12.2026, Spieltest P7): jeder `#gehe`-Moment aller Dialoge (gehmomente.json, Lage von Held und Figuren aus dem Dialogdurchlauf) mit der Wegfindung der App auf allen Kartenfassungen, alt und neu; Befunde haengt (kein Weg, stößt an), umweg, flackert (Blick kehrt), durch_moebel, ueberlappt (Wege einer Zeile zugleich); GEPRUEFT mit Grund im Test, Dauertest „0 Befunde“; Probe im Browser: GEHWEG_MESSUNG=1 … npx playwright test --config playwright.durchlauf.config.ts gehwegprobe (Kopf von tests/durchlauf/gehwegprobe.spec.ts)
python -m pipeline.abenteuer.auftritt [--alle] [--bericht DATEI]   # Auftritte (Befund des Autors 26.11.2026): wer kommt oder geht, während der Held auf der Karte ist, kommt sichtbar (App: regeln/auftritt.ts, neue Figuren durch den nächsten Übergang herein, Gehende hinaus; orte.json `auftritt.wartet`: unsichtbar in der Tür bis zum `#gehe` der Erzählzeile; `#gehe` in einen Übergang blendet dort aus); Befunde: erzählter Auftritt einer Figur, die schon dasteht, `#gehe` vor die Tür statt hinein, `#gehe` hinaus ohne Umschlag der Bedingung, Figur spricht nach dem Umschlag ohne hereinzukommen, Karte ohne Übergang; beheben oder GEPRUEFT in auftritt_geprueft.py; Dauertest „0 Befunde“; Bericht docs/spiel/auftraege/auftritt_26-11.md
python -m pipeline.abenteuer.sichtbarkeit [--alle] [--bericht DATEI]   # Sichtbarkeit im Gespräch (Befund des Autors 28.11.2026, Juno umarmt außer Bild): je Dialogzeile Lage von Held (vor Figur, auf Auslöser, an der Ankunft; #gehe:held, #stelle) und Figur (alle Kartenfassungen, #gehe:FIGUR>held) und Kameraausschnitt wie die App (390 × 844 hoch maßgeblich, 844 × 390 quer nur Bericht; kamera.ts, kameraregie.ts, schwenk.ts mit #schwenk bis #schwenk:held); Befunde: Sprecher oder handelnde Figur außer Sicht, Nähe (umarmt, gibt die Hand, steckt dir an …) mehr als 2 Felder; beheben (#gehe:FIGUR>held, #gehe:held>FIGUR, #schwenk) oder GEPRUEFT/GEMELDET in sichtbarkeit_geprueft.py; Dauertest „0 offen“
(cd app && ABENTEUER_ZEITLUPE=1 [ABENTEUER_DROSSELUNG=1,4,6] CHROMIUM_PFAD=… npx playwright test abenteuer-zeitlupe)   # Messlauf Tempo nach dem Kartenwechsel bei gedrosselter CPU (Felder je Sekunde gegen das Soll, Phasen und Speicher); ohne ABENTEUER_ZEITLUPE nur der Dauertest
node pipeline/abenteuer/inkuebersetzung.cjs [--ordner ORDNER]   # alle Ink-Dateien übersetzen, Fehler mit Datei und Zeile (läuft auch als pytest-Dauertest)
node pipeline/abenteuer/lesefassung.cjs --ziel DATEI.md [--akte]   # Lesefassung: ganzer Spielverlauf als Lesetext aus der Gesamtsimulation (Sprecher, Ort, Questschritt, gewählte Antwort)
node pipeline/abenteuer/ambrose-danach.cjs [--startwert 1] [--spieler gruendlich,eilig,launisch] [--hinweise] [--abdeckung]   # Ambrose nach dem Abschied (Q21-5): spielt bis nach dem Abschied, geht die Welt ab, meldet jede Zeile, Partie und jeden Moment von ihm („0 Funde“; pytest mit ABENTEUER_SIMULATION=1)
node pipeline/abenteuer/rueckmeldung.cjs [--startwerte 1,2,3]   # Rückmeldung nach dem Ergebnis: Jede Partie, Runde, jedes Rätsel, Simultan und jede Gedächtnisstellung aus Ink bekommt danach eine Reaktion, die das Ergebnis aufgreift und nicht ohne Wahl neu startet („0 Funde“; pytest mit ABENTEUER_SIMULATION=1)
node pipeline/abenteuer/pfeilziel.cjs [--startwert 1] [--zeige]   # Hauptpfeil: Bringt das Pfeilziel jedes Hauptquestschritts den Schritt voran oder schickt es nur weiter? Spricht es mit dem Stand der Gesamtsimulation an; Abhilfe: `umwege` in quests.json („0 Funde“; pytest mit ABENTEUER_SIMULATION=1)
node pipeline/abenteuer/farbzaehlung.cjs [--startwerte 1,2,3] [--sekunden 300] [--alle]   # Farbzählung (Befund des Autors 10.12.2026, „fast immer Weiß“): Anteil Weiß je Akt über die Gesamtsimulation, bisher (reines Würfeln) und mit dem Ausgleich der App (regeln/farbausgleich.ts, Spielstand `farbbilanz`), feste Farben zählen mit; jede Begegnung beim ersten Mal, mit --alle auch die Wiederholungen der Simulation
node pipeline/abenteuer/uhrfolge-lauf.cjs [--startwerte 1,2] [--spieler gruendlich,eilig,launisch]   # Uhr und Reihenfolge (Spieltest P6, 7.12.2026): Gesamtsimulation mit mehreren Spielern; Befunde sprung (Tageswechsel, den der Text nicht erzählt), reihenfolge (Knoten mit #uhr mal vor, mal nach einem Aktende) und zeitwort (Abend, Nacht, Morgen, Wochentag, „N Tage“, Monat im Text passt nicht zur simulierten Uhr; uhrfolge-zeitwort.cjs); `#uhr:ZIEL+N` stellt auf ZIEL am N-ten Tag danach; GEPRUEFT mit Grund im Werkzeug, etwa 30 Minuten („0 Funde“; pytest mit ABENTEUER_SIMULATION=1)
python -m pipeline.wiki --zeigen   # Seiten beider Wikis im Dashboard (Paket D): „app“ (Schach-App) und „spiel“ (Schach-Abenteuer, pipeline/wiki_spiel.py aus docs/spiel/, Codeführer in docs/spiel/codefuehrer/); --senden schickt sie (nur in Actions mit BERICHT_SCHLUESSEL)
python -m pipeline.abenteuer.editorpaket PRIVAT PRIVAT/editor   # Karteneditor-Paket (Seite + daten.js mit Szenen, Bildern, Kacheln) fürs private Repo; Anleitung docs/spiel/KARTENEDITOR.md
python -m pipeline.abenteuer.editorrueck PRIVAT/editor/rueck/DATEI.json --privat PRIVAT   # Änderungen des Editors zurück in die Szenen, Bericht und Vorschauen nach buch/arbeit/editor/, Kartenbau
python -m pipeline.abenteuer.proportionen [--alle] [--messen PRIVAT]   # Möbel im Maß der Figur (Regel 10.93): Bildhöhe je Art gegen die Figur (außen 20, innen 26⅔ px), Befunde mit vorgeschlagenem Maßstab; Dauertest „0 Befunde“, Ausnahmen mit Grund im Werkzeug
python -m pipeline.abenteuer.proportionen [--alle]   # dazu seit AP8a: Außenteile (Bäume, Zäune, Büsche, AUSSEN_BAENDER) und „unscharf“ (Maßstab unter 0,7)
python -m pipeline.abenteuer.kronenhoehe [--alle]   # Innenräume: Objekt ragt in die weiße Mauerkrone über einer Nordwand, seit 9.12.2026 auch in ihre Lippe (obere 6 px der Wandfläche, ab 3 px; Türen und Treppen nur Krone) (deckende Bildränder aus deckrahmen.json); Dauertest 0
SVGA_PRIVAT=PRIVAT python -m pipeline.abenteuer.portraetfigur   # Statist mit eigenem Porträt braucht eine eigene Figur oder ein gesetztes `bild` (Befund 38, Henrik Dahl); Dauertest „0 Befunde“
SVGA_PRIVAT=PRIVAT python -m pipeline.abenteuer.tueroeffnung   # dunkle Öffnung in einem Gebäude ohne Auslöser davor (Befund 39, Hütte im Schnee); Ausnahmen GEPRUEFT mit Grund; Dauertest „0 Befunde“
python -m pipeline.abenteuer.wandobjekte [--alle]   # Wandobjekte (Befund des Autors 9.12.2026: Tür mitten im Raum, Garderobe in der Luft): Türen, Bilder, Garderoben, Spiegel, Plakate, Tafeln in Innenräumen mit der Oberkante in einer Wand, Nordtüren unten höchstens 4 px auf dem Boden, Türen in einer Wandöffnung; Ausnahmen mit Grund im Werkzeug; Dauertest „0 Befunde“
python -m pipeline.abenteuer.stuhlblick [--messen PRIVAT]   # Stuhl an Tisch blickt zum Tisch, Katalogblick passt zur Lehne im Bild (gemessen nach katalog_korrekturen/lehnen.json, danach prettier; Befund des Autors 9.12.2026, Clubraum Ironwood); Dauertest „0 Befunde“
python -m pipeline.abenteuer.deckrahmen PRIVAT   # deckende Bildränder je Katalogeintrag nach katalog_korrekturen/deckrahmen.json (braucht Pillow; Grundlage für kronenhoehe, untergrund, proportionen)
python -m pipeline.abenteuer.waldrand [--alle]   # Außenkarten: Rasen mehr als 10 Felder offen bis an den Bildrand ohne Baum, Hecke, Feld, Wasser; Feld endet 1 bis 2 Felder vor dem Rand statt bis an ihn (Regel 6.3: Felder reichen bis zum Rand)
python -m pipeline.abenteuer.wiederholung [--alle]   # gleiches Gebäude mehr als 2-mal oder 2-mal in einer Reihe, Kleinteil mehr als 3-mal in Sichtweite (12×8), Blickfänger (Teppich, Rundtisch, Schulstuhl) in mehr als 2 Karten eines Orts
python -m pipeline.abenteuer.natur [--alle] [--bericht buch/arbeit/natur] [--messen PRIVAT]   # Natur je Außenkarte (Befund des Autors 2.12.2026): Nadelbäume, wo Nadelwald, Gebirge, Canyonrand ist (keine gekauften Kegelbäume), kein Graskreis (Katalogfeld graskreis) auf Nadelstreu, Erde, Pflaster, Pflanzen passend zum Klima (Katalogfeld flora); Dauertest „0 Befunde“
python -m pipeline.abenteuer.jahreszeit [--alternativen]   # Jahreszeit je Außenkarte (RO53.5): Pflichtkarten im Süden winter_mild, Schnee nur Norden und Berge, Herbst nur im Epilog in Maple Falls (`epilogHerbst`, 8.12.2026), kein Sprung Schnee–Sommer oder Schnee–Herbst an Kartengrenzen zu Fuß, je Stand der Geschichte und Fassung (orte.json `jahreszeit_zustaende`: erster Schnee im Norden vom Kauf des Werks bis Ende Akt 3; kartenbild zeichnet dazu `<name>.<jahreszeit>.png`, --alternativen listet sie)
python -m pipeline.abenteuer.jahreszeit_wetter   # Wetterwörter (Regen, Schnee …) in den Dialogen von Orten mit wechselndem Wetter: Fassung je Wetter mit `{wetter == "schnee": …|…}` (App setzt `wetter` draußen, oberwelt/kartenjahreszeit.ts), `#teilchen:` oder GEPRUEFT mit Grund; Dauertest „0 Befunde“
python -m pipeline.abenteuer.ansage   # Ansagen der Gegner (Dame, Schach, tauschen, Eröffnung …) in den Herausforderer- und Vorgesprächsknoten gegen inhalte/abenteuer/ansagen.json (Merkmal mit Grenze für den Messlauf) oder GEPRUEFT mit Grund in ansage_geprueft.py; jedes Stichwort aus ansagen.json steht noch in einer Ansage; Dauertest „0 Befunde“
python -m pipeline.abenteuer.maerchenfaelle app/src/abenteuer/regeln/maerchenfaelle.json --partien 3   # Testfälle Falke und Bison (seirawan) und Drache aus Fairy-Stockfish (braucht pyffish), danach prettier; die App prüft ihre Regelschicht dagegen
python -m pipeline.abenteuer.untergrund [--alle] [--messen PRIVAT]   # Katalogfeld „untergrund“ (Fuß auf Gras oder Wasser gezeichnet) gegen den Boden unter dem Fuß; --messen setzt das Feld aus den Bildfarben
python -m pipeline.abenteuer.zusammenhang [--alle]   # Gleise enden nur am Rand, Prellbock, Bahnhof oder Tunnel; Wege enden direkt an Tür oder Tor (zusammenhang_enden.py)
python -m pipeline.abenteuer.bodenflaeche [--privat PRIVAT] [--alle] [SZENE …]   # Kein Boden zeigt das Kachelraster (Kartenblick M01): gemessen am gezeichneten Hintergrund (Bretterverband, Streuung); Dauertest „0 Befunde“ mit SVGA_PRIVAT
python -m pipeline.abenteuer.randkacheln [--privat PRIVAT] [SZENE …]   # Randkacheln an Übergängen (Befund des Autors 9.12.2026, Nr. 25): harte gerade Nähte auf dem Kachelraster am gezeichneten Hintergrund aller Außenkarten (Füllung an Füllung zweier Naturböden, Naturboden an Wand-, Damm- oder Klippenfläche, Wasser ohne Uferecke); gebaute Beläge und Randkacheln zählen nicht, gewollte Stellen in GEPRUEFT, bekannte Fehler mit Ursache in OFFEN (nur kürzer); Dauertest je Karte mit SVGA_PRIVAT
python -m pipeline.abenteuer.uferart [--alle] [--muster M]   # Ufer nach Nachbarboden (Holz ohne Rand, Pflaster mit Kaimauer, Sand mit Saum); Dauertest „0 Befunde“
python -m pipeline.abenteuer.treppenrand [--hinweise] [--muster M]   # Ufer und Wegränder ohne Kacheltreppen und Pfeilspitzen, Stichwege enden gerade an Tür und Tor; Dauertest „0 Befunde“
python -m pipeline.abenteuer.klippenband [--alle] [--muster M]   # Klippen als Gelände (Band, Seitenwand, Fuß nach Boden, Böschung/Stützmauer); offene Liste OFFEN für die Szenen, schrumpft nur
python -m pipeline.abenteuer.felsgerade [--alle]   # natürliche Felswände (Befund des Autors 2.12.2026): längste gerade Strecke je Felsband (Fuß mit höchstens 1 Reihe Spielraum), Ziel höchstens 8 Felder, Ausnahmen mit Grund in OBERGRENZEN (nur sinken); Dauertest
python -m pipeline.abenteuer.felsumlegen SZENE [FASSUNG …] [--trocken] [--zeigen]   # Felsbänder einer Szene natürlich umlegen (schräg, vor und zurück), schont Wege, Wasser, Auslöser, Figuren, Kartenränder; danach kartenbau und kartenbild
python -m pipeline.abenteuer.statistenrolle [--alle] [--privat PRIVAT] [--probe]   # Statistenbild nach Rolle (statistenrollen.json, gleiche Wahl in App und Vorschau), Bauhelm nur bei Bauarbeit; Dauertest „0 Befunde“
python -m pipeline.abenteuer.tunplatz [--muster MUSTER] [--bericht DATEI]   # Statisten, deren `tun` Sitzen sagt, ohne Eigenschaft `sitzt`; Obergrenze schrumpft nur
# Querschnitt AP8a: Obergrenzen je Prüfung in pipeline/tests/test_abenteuer_querschnitt.py, dürfen nur sinken (Ziel 0)
python -m pipeline.abenteuer.proportionsvergleich PRIVAT ZIEL   # Vergleichsseite Figurengröße für den Autor (Varianten A bis D an 8 Stellen, Zahlen); enthält Paketbilder, nie ins öffentliche Repo
python -m pipeline.abenteuer.figurstil PRIVAT/spiel/figuren-neu buch/arbeit/figurstil [--limezu PRIVAT/spiel/figuren]   # Figurstil chibi oder realistisch (Kopfanteil von Hand in GEMESSEN, Kontur, Sättigung): Kontaktbogen, Tabelle, Lineal-Bild für neue Figuren, dazu plan.html/plan.md: Neubau im Stil des Coachs (Vergleich, Alter und Höhe, Animationen je Figur, Reihenfolge, fertige Prompts; Ziel Kopfanteil 0,45 bis 0,50)
python -m pipeline.abenteuer.heldneutral   # Held oder Heldin: Pronomen nach {held}, Anreden und Bezeichnungen mit Geschlecht in Ink und Spieltexten; Dauertest „0 Befunde“, Ausnahmen mit Grund im Werkzeug
python -m pipeline.abenteuer.rivalneutral   # Rivale Victor oder Rivalin Victoria: kein festes „Victor“, keine Pronomen nach {rivale}, Platzhalter erklärt (Story-Bibel 5.2a); Dauertest „0 Befunde“; Simulation der Rivalin-Fassung mit ABENTEUER_RIVALIN=1
python -m pipeline.abenteuer.uhrstellen   # Spieluhr: Erzählzeilen mit Tageszeit und #licht:abend|nacht|tag ohne #uhr (Ink-Tag stellt die Uhr); Ausnahmen mit Grund im Werkzeug, Dauertest „0 Befunde“
python -m pipeline.abenteuer.brettbeispiel [--liste] [--bericht DATEI]   # Brettbeispiele im Dialog: Erklärstellen (Glossarbegriffe, Erklärmuster) mit #brett oder Grund (brettbeispiel_ohne.py), Beispiele schachlich geprüft (python-chess); Dauertest „0 Befunde“
python -m pipeline.abenteuer.geraeuschquellen [--ort KENNUNG] [--alle] [--schreiben] [--bild DATEI]   # Quellen des Dauergeräuschs je Karte (Wasser, Wasserfall, Brunnen …), Vorschau mit Ringen; der Kartenbau schreibt sie als Eigenschaft in die Karte
python -m pipeline.abenteuer.ton.raumprobe TONORDNER ZIEL   # Hörprobe räumliche Geräusche (Park Maple Falls, vorher/nachher): Video, Seite mit Pegelkurve, Pegelprotokoll; nur lokal
python -m pipeline.abenteuer.raumgroesse   # Innenräume gegen ihr Gebäude außen (Regel 10.75, R065), Bericht nach docs/spiel/auftraege/rueckmeldung/
python -m pipeline.abenteuer.blickrichtung   # Blickrichtung stehender Figuren zu Tresen, Brett, Gesprächspartner (R008)
python -m pipeline.abenteuer.ton.lautheit DATEI_ODER_ORDNER …   # gleichmäßige Lautheit der Musik (Klangplan A0.6): LUFS, LRA, Ausreißer mit Zeitpunkt, Spitze, Naht der Schleife; Einmal-Stücke nach einmal.json (braucht numpy, scipy, ffmpeg)
python -m pipeline.abenteuer.ton.opusfassung PRIVAT [--pruefen]   # Opus-Fassung (.webm) neben jede .m4a im privaten Paket, Vermerk spiel/opusquellen.json (Prüfsumme der AAC-Quelle); die App nimmt Opus nur, wenn das Gerät es dekodiert (RO41, sonst AAC), der Paketbau nur Fassungen mit passendem Vermerk
python -m pipeline.abenteuer.ton.ortsthemenprobe PRIVAT   # Probestück einprägsame Ortsthemen (A0) mit Spuren und Lautheitskurven nach PRIVAT/hoerprobe/ortsthemen/ (Proben über musikbau --laden)
python -m pipeline.abenteuer.ton.hoerseite PRIVAT --akt N [--sichere-alt]   # Hörseite für den Autor mit allen neuen Stücken eines Akts (Spuren, Mischpult, Lautheit) nach PRIVAT/hoerprobe/aktN/; --sichere-alt vor dem Musikbau kopiert die bisherigen Fassungen
python -m pipeline.abenteuer.geminibilder liste|probe|stapel|abholen MAPPE VORLAGEN [NR] --ziel ORDNER [--nur B14,K20] [--schritt 2] [--modell M]   # Gemini-Aufträge der Bildauftragsmappe über die Schnittstelle (AI Studio): probe sofort, stapel zum halben Preis (Batch API), Porträtblätter in zwei Schritten; Schlüssel setzt der Proxy (x-goog-api-key) oder GEMINI_API_KEY; Ergebnisse NR_schrittN.png nach ki-roh
python -m pipeline.abenteuer.pixellabimport PRIVAT [--nur NAME …]   # PixelLab-Sammelexporte (ki-roh/selected_characters*.zip, Zuordnung ki-roh/zuordnung_23-11.json) nach spiel/figuren-neu/<name>/: 4 Richtungen, Gehen/Rennen vom Zustand, an dem sie hängen, Standbild nach pixellabtabelle.py, Zustände Stuhl/Boden/Schlaf, alte statist-NN als Kopie ihres Typs; Bericht buch/arbeit/pixellab/import.md
python -m pipeline.abenteuer.pixellabhoehen PRIVAT   # sichtbare Höhe je Figur und Höhenfaktor auf die Zielhöhe der Altersgruppe (Erwachsene 30,5, Alte 29,5, Jugendliche 27,5, Kinder 22; höchstens ×1,1) nach app/src/abenteuer/oberwelt/figurhoehen.json (braucht Pillow)
(cd app && node skripte/figurenboegen-ordner.mjs PRIVAT/spiel/figuren-neu ZIEL) && python -m pipeline.abenteuer.pixellabuebersicht ZIEL buch/arbeit/pixellab   # Bögen als PNG und Übersichtsseite aller Figuren für den Autor (Standbilder, Gehen und Rennen als Film, Zustände, Faktor)
python -m pipeline.abenteuer.pixellab_tiere PRIVAT [--tierarten]   # PixelLab-Tiere: Bögen aus ki-roh/selected_characters*.zip nach spiel/tiere/<art>.png (Wahl der Zustände mit Grund in pixellab_tierwahl.py, Wasser auf unsere Palette in pixellab_wasser.py); --tierarten schreibt Maße und Maßstab nach tierarten.json (danach prettier)
python -m pipeline.abenteuer.pixellab_tierseite PRIVAT buch/arbeit/tiere/pixellab   # Übersichtsseite aller PixelLab-Tiere: Standbilder, Bewegung als Filmstreifen, Zustände, Wasser vorher/nachher (nur lokal)
python -m pipeline.abenteuer.pixellab_tierfotos stellen ORDNER && (cd app && PROBE_STAND=DATEI.json TIERFOTO_LISTE=ORDNER/stellen.json TIERFOTO_ORDNER=ORDNER CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts tierfoto) && python -m pipeline.abenteuer.pixellab_tierfotos seite ORDNER   # Tierfotos im Spiel: je Art eine Stelle (Uhr nach „wann“), Vergleiche kleine Tiere 6/8 px und Hund 9/13 px, Seite ORDNER/index.html (Paketbilder, nur lokal oder privat); nach npm run build, Stand aus aktstand.cjs --akt 4; einzeln: TIERFOTO_STELLE="karte,x,y,name" mit TIERFOTO_ABSTAND, TIERFOTO_STUNDE, TIERFOTO_SERIE, TIERFOTO_BEWEGT=1
python -m pipeline.abenteuer.verdeckung [--bericht DATEI]   # Vordergrund über Sitzenden und Liegenden (vordergrund.ts): alle Sitz- und Liegestellen aus Szenen, Tagesabläufen und Ink mit Möbel und Art; Befund ohne Sitzart oder Bett mit Kopfseite (Name oder Katalog `ende`); Dauertest „0 Befunde“, Ausnahmen mit Grund im Werkzeug
python -m pipeline.abenteuer.stationslage [--bericht DATEI]   # Figuren an ihren Stationen (Befund des Autors 1.12.2026: überstehend auf Bänken, hinter Assets): jede Station der Tagesabläufe in jeder Fassung, Sitzende der Szenen, Ink-Endpunkte (`#stelle`, `#gehe` auf ein Feld); Sitzende ganz auf der sichtbaren Sitzfläche (lange Bänke in Plätze geteilt, sitzplatz.ts bankplatz), Füße auf dem Möbel, Zeichentiefe wie die App (Stehende nach der Regel des Helden, stehtiefe.ts), Fußstreifen nicht in einer Sperre; Ausnahmen mit Grund in stationslage_geprueft.py; Dauertest „0 Befunde“
(cd app && VERDECKUNG_STELLEN=STELLEN.json VERDECKUNG_STAENDE=ORDNER VERDECKUNG_ORDNER=../buch/arbeit/verdeckung/fotos/vorher CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts verdeckungsfoto)   # Verdeckungsfotos im Spiel: je Stelle {karte,x,y,stunde,stand,datei} Stand (akt2/akt3/akt4/ende.json aus aktstand.cjs), Uhr, Held auf freiem Feld daneben, Foto ganz und Ausschnitt (nach npm run build mit ABENTEUER_PRIVAT; Fotos nur lokal)
python -m pipeline.abenteuer.fussmatte [--messen PRIVAT] [--beheben]   # Fußmatten perspektivisch direkt hinter der Tür (Notiz des Autors 20.11.2026): sichtbare Unterkante 6 px (±1) unter der Türoberkante, ebene -2; Ränder in fussmatte_masse.json (--messen braucht Pillow und das Paket), --beheben setzt Versatz und Ebene; Dauertest „0 Befunde“, Ausnahmen mit Grund im Werkzeug
python -m pipeline.abenteuer.figurenzustaende [--privat PRIVAT]   # welche Figur welche PixelLab-Zustände braucht (Stuhl, Boden, Liegen) aus Szenen, Tagesabläufen und Ink; mit --privat PRIVAT/spiel zusätzlich: was fehlt (Seite fehlende.html für den Autor, häufigstes zuerst, mit Wortlaut für PixelLab), app/src/abenteuer/regeln/ohnesitzbild.json (Tagesablauf: ohne Stuhlbild neben dem Stuhl stehen), Dauertest gegen WARTET_AUF_BILD; Liste und Seite mit Vorschaubildern nach buch/arbeit/zustaende/ (Ablage der Zustände: docs/spiel/24_Figuren_und_Portraets.md, Punkt 6)
python -m pipeline.abenteuer.schildsprache [--privat PRIVAT]   # Sprache der Schilder (RO53.6): Namen englisch, Hinweise deutsch; jede Aufschrift aus schildbild.py und PRIVAT/werkzeuge/*.py in NAMEN, HINWEISE oder KEIN_TEXT eingeordnet; Dauertest „0 Befunde“
python -m pipeline.abenteuer.spiegelduelle [--schreiben]   # Spiegelbare Stellungsduelle (Befund „fast immer Weiß“, 10.12.2026): Duelle aus Buch- oder FEN-Stellung mit kurzer Form, ohne Kandidaten, Buchlinie und Momente, deren Start- und Rückmeldungsknoten (de, en) kein Farbwort und keinen Feldnamen nennen; die App bietet sie bei jeder zweiten Wiederholung gespiegelt an (anbindung/spiegelung.ts); --schreiben erneuert inhalte/abenteuer/spiegelduelle.json, Dauertest: Datei passt zur Rechnung
python -m pipeline.abenteuer.ansehenperson   # Ansehen oder Person (Befund 37 des Autors, 10.12.2026): Auslöser mit Dialog, deren Knoten eine Figur in höchstens 2 Feldern meint (spricht dort, wird genannt) oder in dem eine Person spricht, die nicht als Figur daneben steht (ohne_figur, Kai in Lockport); Liste für S2 (Figur bekommt denselben Dialog oder Auslöser auf die Figur), GEPRUEFT mit Grund im Werkzeug; Dinge lösen seit demselben Tag im Umkreis eines Feldes aus (ausloeserebene.ts, dingInDerNaehe)
python -m pipeline.abenteuer.uebergangssicht [--alle] [SZENE …]   # Übergänge sichtbar (Befund 14 des Autors, 10.12.2026): je Übergang jeder Karte in jeder Fassung; am Rand ein Weg (Wegboden oder Steg, Brücke, Gleis auf dem Feld und 2 Feldern davor), im Inneren ein sichtbares Ziel daneben (Tür, Tor, Treppe, Gangway, Luke, Tunnel, Gebäude, Haltestelle), aufs Schiff eine Gangway, Steg oder Boot, auf dem Schiff kein Übergang (Kapitän ansprechen oder „Ansehen“); Innenräume gehen am unteren Rand durch die Südwand; GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.felskante [--alle] [SZENE …]   # Seitenwände der Felsen (Befund 13 des Autors, 10.12.2026): der schmale Felsstreifen einer Seitenkante (klippenbild, Regel 10.74) darf nicht neben einer Felswand von Süden stehen (vor_suedwand), nicht abbrechen und versetzt wieder ansetzen (unterbrochen, Lücke bis 2 Reihen), nicht als einzelne Spalte im Sand stehen (leiste) und nicht nur eine Reihe hoch über einer tieferen Kante enden (stummel, Foto 11); gleiche Regel wie der Zeichner, ohne Pillow; GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.gleishoehe [--alle] [SZENE …]   # Gleishöhen (Befund des Autors 11.12.2026, Wüste/Canyon): je Spalte eines waagrechten Gleises (cc4Gleis) auf Felskarten die Reihe südlich davon: offen, Felskante (Band bis 6 Reihen mit Boden dahinter, das Gleis wirkt erhöht), Einschnitt, Brücke (Katalog art bruecke); Befund „sprung“, wenn offen und Felskante nebeneinanderliegen (nur über Brücke, Rampe oder Tunnel plausibel; Spalten unter einem Tunnelportal und die Randspalte zählen nicht); GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.gleisnaht [--alle]   # Gleisnähte (Befund des Autors 11.12.2026, Wüstenstrecke „das Gleis verbindet nichts“): jede Gleisspur, die den Kartenrand erreicht (gerades Stück in Rand- und Nachbarspalte), trifft auf der Nachbarkarte des Weltpuzzles in derselben Weltreihe (Nord/Süd: Spalte) ein Gleis, auch einen Bogen; Befunde „kein Gleis“, „trifft neben“, „keine Nachbarkarte“; GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.tunnelportal [--alle]   # Tunnelportale (Befund des Autors 11.12.2026, Fotos 13:41/13:42: Portal frei auf Sand, über der Felskante, waagrechtes Gleis seitlich in ein Frontportal): 3 Reihen Fels über dem Bild und Fels links und rechts daneben (Kartenrand zählt als Fels); Frontportal (von vorn gezeichnet, Liste PORTALE im Werkzeug) nur mit Gleis, das unten mittig hineinfährt (Bogen nach Norden davor), kein waagrechtes Gleis seitlich; Seitenportal nur mit waagrechtem Gleis; GEPRUEFT mit Grund im Werkzeug; Dauertest mit Obergrenze, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.hauptweg [--alle] [--akt N]   # Hauptweg ohne Pfeil (Grundsatz des Autors 11.12.2026, Regel R43 in docs/spiel/06_Regelwerk.md): je Hauptquest in der Reihenfolge der Geschichte (HAUPTFOLGE) jeder Übergang Schritt → Schritt und von der vorigen Hauptquest in den Start der nächsten; Befunde ohne_wegweisung (Abschlusstext nennt weder Raum oder Karte des Ziels noch Person mit Ort, startet es nicht, man steht nicht dort; nach Partien zählt der Dialog des Gegners), zielflaeche_klein (Ding als Ziel mit weniger als 3 Auslöserfeldern ohne sichtbare Figur daneben, hauptweg_flaeche.py; Türen und `vorbei` ausgenommen), aktende_ohne_ziel; GEPRUEFT mit Grund in hauptweg_geprueft.py; Dauertest mit Obergrenze je Akt, die nur sinkt (Ziel 0)
python -m pipeline.abenteuer.blickpunkte   # Blickpunkte (ambrose_blickpunkte.json): Eintrag und Knoten in ambrose-blick.ink paarweise, Feld auf der Karte, erreichbares Feld im Radius, nicht im Eingang der Karte; Dauertest „0 Befunde“
python -m pipeline.abenteuer.zeitbruecken   # Zeitbrücken (Auftrag 9.12.2026): Einträge in inhalte/abenteuer/zeitbruecken.json (kennung, wenn, dialog, sekunden, klang, karte) gegen die Dialoge: Knoten da, Dialog setzt eine Variable, die `wenn` mit „nicht X“ beendet, Karte in orte.json, Klang im Paket (SVGA_PRIVAT); die App zählt freie Spielzeit und startet den Dialog an der Stelle des Helden (regeln/zeitbruecken.ts); Dauertest „0 Befunde“
python -m pipeline.abenteuer.ansprechziel [--hinweise] [--liste]   # Hauptfiguren sprechen an (regeln/ansprechen.ts): Zielfigur jedes Hauptquestschritts (mit Umwegen und „Was jetzt?“) steht auf ihrer Karte und ist erreichbar; Hinweise: Ziel ist keine Figur, kein erreichbares Feld im Kegel; Dauertest „0 Befunde“
python -m pipeline.abenteuer.auftragslogik [--liste]   # Auftragslogik (Befund des Autors 1.12.2026, Brett lag neben Abernathy): je Questschritt aller Quests Auftraggeber (Startdialog, sonst Figur des vorigen Schritts) und Ziel in Szenen und Tagesablauf; Befunde „suche“ (Gesuchtes im Kameraausschnitt des Auftraggebers), „bote“ (Empfänger höchstens 3 Felder vom Auftraggeber), „fehlt“ (Ziel auf keiner Karte); beheben oder GEPRUEFT mit Grund im Werkzeug; Dauertest „0 Befunde“
python -m pipeline.abenteuer.ansprechzeile [--alle]   # erste Zeilen der ansprechenden Figuren, die das Ansprechen durch den Helden voraussetzen („An der Haltestelle steht …“) oder die Figur bei der Arbeit an ihrem Platz zeigen („dreht ein Stück Ahorn“, „sortiert Muscheln“, seit 26.11.2026): Fassung mit {angesprochen: …|…} oder in GEPRUEFT mit Grund; Dauertest „0 offen“
python -m pipeline.abenteuer.schwimmweg [--alle]   # Schwimmer (Enten, Alligator, Nutria) bleiben auf ihrem Weg im Wasser: Start, von–bis und zurück wie die App; Dauertest „0 Befunde“
python -m pipeline.abenteuer.bankblick   # Sitzstellen auf Bänken und Sitzmöbeln: Blick von der Lehne weg (gespiegelt, gedreht), Sitzpunkt auf der Sitzfläche; Dauertest „0 Befunde“
python -m pipeline.abenteuer.bauteilregeln NAME … [--schreiben]   # aus den Bauteilen (katalog_korrekturen/bauteile.json, von Claude am vergrößerten Bild bestimmt, Regel 7a) Sperre (maske_fein), Sortierlinie, Zugänge, boden_bereiche, ebene ableiten (Körper sperrt den Grundriss, Dach verdeckt, Treppe nur von ihrer offenen Seite, Absatz ohne Treppe mit Mauer); --schreiben nur für die genannten Einträge
python -m pipeline.abenteuer.bauteilpruefung [NAME …]   # Bauteillisten prüfen: Verdachtsmuster (Treppe ohne Anschluss, Absatz ohne Treppe, Teil in der Höhe ohne Stütze, Auslage ohne Theke …) und „unsichtbare Wand“ (gesperrte Zellen ohne deckende Pixel; Grundsatz des Autors 28.11.2026: was begehbar aussieht, ist begehbar); Dauertest mit SVGA_PRIVAT
python -m pipeline.abenteuer.katalogeinstellung [--liste]   # Kollision und Tiefe neuer Bilder (Wunsch des Autors 2.12.2026): jeder Gemini- und neue Katalogeintrag (nicht in katalog_korrekturen/altbestand.json) hat mit Kollision maske_fein und Sortierlinie, Teilbereiche oder ebene, ohne Kollision ebene "boden" oder einen Grund; Ausnahmen mit Grund im Werkzeug; Dauertest „0 Befunde“
python -m pipeline.abenteuer.objektgruppen [--alle] [--beheben]   # zusammengesetzte Objekte (Wunsch des Autors 3.12.2026): Spülen und Auflagen über Tresen, Theke, Küchenzeile mit `auf` (Befund `ohne_auf`), Spüle mit dem Fuß an der Vorderkante der Platte (Befund `zu_hoch`, 9.12.2026, objektgruppen_spuele.py); Auflage `auf` Tisch, Theke, Schrank … steht mit dem Fuß auf der Platte (Katalog `platte` oder katalog_korrekturen/platten.json, von Claude am Bild abgelesen), liegt in der Tiefe knapp über der Unterlage und unter Figuren davor (heldtiefe.auflagetiefe); --beheben schiebt hängende Auflagen per `versatz` auf die Platte; Dauertest mit Obergrenze, die nur sinkt
python -m pipeline.abenteuer.aufrecht [--alle]   # aufrechte Gegenstände (Fahrzeug, Fahrrad, Bank, Schild, Kiste …) am Boden sperren in der fertigen Karte ihren Fuß (Katalog, `kollision` am Eintrag, Pinselfreigaben); Befund „durchlaufbar“; Dauertest mit Obergrenze, die nur sinkt
python -m pipeline.abenteuer.bauteil_bogen [NAME …] [--ziel buch/arbeit/bauteile]   # Kontaktbögen: Bauteilrahmen beschriftet, daneben rot Sperre, grün begehbar, gelb verdeckt, blau Sortierlinie (nur lokal)
python -m pipeline.abenteuer.konturkollision [--ort mapleFalls] [--schreiben] [--boegen buch/arbeit/kontur]   # Kollision und Zeichentiefe nach der Kontur (Regel 10.95): Sperre, Sortierlinie, Bodenebene je Katalogeintrag, Befunde nach katalog_korrekturen/kontur.json, Handangaben in kontur_hand.json (sperre, kollision, sortierlinie, ebene), Bögen nur lokal
python -m pipeline.abenteuer.konturkollision_tiefe [--ort KENNUNG] [SZENE …]   # Z-Prüfung aller Karten wie die App (zeichentiefe.ts, heldtiefe.ts): Bild, das man betritt, liegt über dem Helden; aufrechtes Bild liegt flach unter ihm, obwohl er dahinter steht; Ausnahmen GEPRUEFT mit Grund; Dauertest „0 Befunde“
python -m pipeline.abenteuer.feldbelegung [--alle]   # zwei Figuren auf einem Feld (Spieltest P6 Akt 2, 8.12.2026): Szenen in jeder Kartenfassung, Stationen der Tagesabläufe zur selben Stunde, `#gehe`/`#stelle` auf ein besetztes Feld (Durchlauf wie sichtbarkeit); Ausnahmen mit Grund in GEPRUEFT; Dauertest „0 Befunde“
python -m pipeline.abenteuer.kopfkachel [--alle]   # Kacheln über Figuren, die begehbar wurden (Figuren sperren seit 18.11.2026 nur die Fußkachel): neue Bereiche (Befund), Abkürzungen (Hinweis)
python -m pipeline.abenteuer.fussstreifen   # Figuren sperren nur ihren Fußstreifen (12 × 4 px, in einer Enge die Kachel): neue Bereiche hinter Figuren; Befund mit Ziel darin, leere Nischen als Hinweis (Obergrenze im Dauertest)
python -m pipeline.abenteuer.durchlass [--hinweise] [SZENE …]   # pixelgenaue Durchlässe (Regel 10.92): Ziele, die nur durch eine Lücke von Körperbreite (12 px) erreichbar sind; leere Nischen als Hinweis
python -m pipeline.abenteuer.durchgangsmitte   # Übergänge und Durchgangsauslöser: Der Fußkörper (12 × 4 px) muss mit 4 px Luft auf einem Feld des Auslösers stehen können (Befund Spieler-Durchlauf 2.12.2026, Pavillon Riverton); Dauertest „0 Befunde“
python -m pipeline.abenteuer.laufbahn [--beheben] [--muster MUSTER]   # Statisten mit Laufweg mitten auf einem schmalen Pfad (höchstens 4 Kacheln, Kanalweg 24.11.2026): Befund ab 3 Feldern in der Mitte, --beheben verschiebt die Strecke an den Rand (nur diese Textstellen); Dauertest „0 Befunde“ für alle Szenen, Ausnahmen mit Grund im Werkzeug
python -m pipeline.abenteuer.tuerschwelle [--alle]   # Türschwellen (Befund des Autors 6.12.2026): Füße des Helden vor jeder Tür bleiben außerhalb der Tür (feine Masken bis zur angefangenen untersten Kachel), kein Wasser direkt vor einer Haustür; Ausnahmen mit Grund im Werkzeug; Dauertest „0 Befunde“
python -m pipeline.abenteuer.tuerbild [--szene NAME …] [--alle]   # Tür statt Fenster (Befund des Autors 8.12.2026, Bahnhof Riverton): über jedem Türauslöser in einen Innenraum Glasanteil und Brüstung im Vorschaubild; Verdacht ab Glas 0,25 und Brüstung 22 px, echte Türen mit Grund in GEPRUEFT (von Claude am Bild geprüft); Dauertest „0 ungeprüfte“ mit SVGA_PRIVAT
python -m pipeline.abenteuer.grosskacheln --ort KENNUNG --ziel buch/arbeit/grosskacheln [--doppelt]   # Kartendurchsicht in Bildschirmausschnitten (390 × 844 bei Zoom 3, überlappend) mit Objekt- und Figurenliste je Kachel, Zustände nur mit abweichenden Kacheln; Ablauf (erst beschreiben, dann beurteilen) in docs/spiel/GROSSKACHELN.md (nur lokal)
python -m pipeline.abenteuer.schriftglyphe   # großes Z der Pixelschrift neu zeichnen (sah aus wie die 2); nur nach einem Tausch der Schriftdatei nötig
(cd app && DURCHLAUF_ORDNER=/tmp/durchlauf DURCHLAUF_MINUTEN=30 CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts)   # Spieler-Durchlauf: das Spiel nur mit Spielereingaben spielen, je Akt messen (nach npm run build; Etappen über das Profil im Ordner; DURCHLAUF_FORMAT=quer, DURCHLAUF_STAND=DATEI für einen Aktbeginn, DURCHLAUF_SPIELER=schwach verliert jede Partie und Runde beim ersten Versuch, S17 bis zum Notausgang; DURCHLAUF_NUR_HAUPTQUEST=1 geht nach dem Zielhinweis gleich zur nächsten Hauptquest statt Nebenquests nachzulaufen; DURCHLAUF_NACH_ABSPANN=1 spielt nach dem Abspann in der Welt danach weiter; DURCHLAUF_NUR_ORT=desertSprings folgt nur Zielen in diesem Ort (ortssperre.ts); DURCHLAUF_OHNE_PFEIL=1 steuert Ziele der Hauptquest nur an, wenn gelesene Zeilen sie nennen, sonst Fund „verloren“ (ohnepfeil.ts); DURCHLAUF_REISEPLAN=portDelacroix,summitCity mit DURCHLAUF_REISE_MINUTEN=8 reist mit der Monatskarte der Reihe nach in diese Städte (reise.ts, sonst reist der Durchlauf nur bei langem Fußweg in eine besuchte Stadt); DURCHLAUF_SPIELER=eilig tippt doppelt, nimmt die erste Antwort, bricht Läden und Tagebuch ab, dreht nach Kartenwechseln um, Wettlaufwache in wache.ts; nie in CI)
(cd app && PROBE_STAND=DATEI.json PROBE_KARTE=portDelacroix.musikhaus PROBE_VARIABLEN='{"musikhausOffen":true}' CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts ansprechprobe)   # Ansprechprobe: auf einer Karte jede Figur und jeden Dialog-Auslöser aufsuchen, Aktionsknopf prüfen (nach npm run build)
(cd app && PROBE_STAND=DATEI.json PROBE_KARTE=capitalArena.aussen PROBE_DING=treppe PROBE_NEULADEN_BEI="Ich muss dir etwas sagen" PROBE_ZIEL=abenteuer-abspann CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts neuladeprobe)   # Neuladeprobe: Ding ansprechen, bei einer Zeile mitten im Gespräch neu laden, wieder ansprechen, bis zum Ziel (Stand: aktstand.cjs --bis finaleBesprochen)
node pipeline/abenteuer/blickstaende.cjs --ziel ORDNER && (cd app && BLICK_STAENDE=ORDNER BLICK_FOTOS=FOTOORDNER [BLICK_TEIL=1/3] [BLICK_NUR=park_skater] [BLICK_FORMAT=quer] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts blickprobe)   # Blickprobe: Stand der Simulation je Blickpunkt, dann jeden im Spiel ablaufen (löst im Vorbeigehen aus, Geist neben dem Helden, Gedanken, danach weg, nicht doppelt), Foto und Ausschnitt je Stelle; Ergebnis FOTOORDNER/ergebnis-N.jsonl (nach npm run build mit Paket; Fotos nur lokal)
(cd app && PROBE_STAND=DATEI.json PROBE_KARTE=mapleFalls.aussen PROBE_DING=calloway PROBE_VARIABLEN='{"nadelMapleFalls":1}' GESPRAECH_FOTOS=ORDNER [PROBE_FORMAT=quer] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts gespraechsprobe)   # Gesprächsprobe: Gespräch mit einer Figur, jede Zeile von Ambrose fotografiert (geflüstert, Geist neben dem Helden)
node pipeline/abenteuer/aktstand.cjs --akt 2|3|4 --ziel DATEI.json   # Stand der Gesamtsimulation zu Beginn eines Akts (oder --bis VARIABLE: sobald sie gesetzt ist), für den Spieler-Durchlauf (DURCHLAUF_STAND; dazu DURCHLAUF_OHNE=ort.karte.ding,…, DURCHLAUF_BIS_ORT, DURCHLAUF_BIS_QUEST)
(cd app && DURCHLAUF_PROTOKOLL=ORDNER DURCHLAUF_ORDNER=/tmp/durchlauf CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts durchlauf.spec) && (cd app && node skripte/szenenkarten.mjs ORDNER/hoch ZIEL [--akt N])   # Spielprotokoll (Spieltest P1, 7.12.2026): je Dialogzeile Foto 390 × 844, Sprecher, Karte, Figuren im Ausschnitt (Feld, Blick), Uhr, Licht, Questschritt, Antwort; je Partie Stellung und Züge; je Kartenwechsel Dauer; `szenenkarten` macht daraus je Szene eine Markdown-Karte mit 2 bis 3 Fotos, Zeilen, Anwesenden und den letzten 3 Szenen in einem Satz (Fotos nur lokal oder im privaten Repository)
```

## Arbeitsumgebung (Stand 13.10.2026, abends)

Netzzugang der Cloud-Umgebung: „Voll“. npm und PyPI sind erreichbar, es gilt der normale Ablauf:

- Python: `python3 -m venv .venv && . .venv/bin/activate && pip install -r pipeline/requirements.txt`
- App: `cd app && npm ci`
- Playwright lokal: In der Cloud-Umgebung liegt ein Chromium unter `/opt/pw-browsers`, das nicht zur
  Playwright-Version passt. Deshalb lokal nur Chromium und mit festem Pfad:
  `CHROMIUM_PFAD=/opt/pw-browsers/chromium-1194/chrome-linux/chrome PLAYWRIGHT_NUR_CHROMIUM=1 npm run test:e2e`
  (vorher `npm run build`). Der Ordner unter `/opt/pw-browsers` wechselt je Umgebung (auch
  `chromium-1243/chrome-linux64/chrome` kam vor); vorher mit `ls /opt/pw-browsers` nachsehen.
  WebKit läuft nur in GitHub Actions.
- GitHub Actions (`.github/workflows/pruefen.yml`) prüft bei jedem Push und Pull Request Pipeline,
  App und Oberfläche (Chromium und WebKit). Im öffentlichen Repository kostet das nichts. Ergebnisse
  über die GitHub-Werkzeuge lesen, alle 2 Minuten nachsehen (Wunsch des Autors, 15.10.2026); ein
  Lauf dauert etwa 9 Minuten.
- **Öffentlich:** Alles, was gepusht wird, ist sofort für alle lesbar. Keine Buchtexte über kurze
  Regelzitate mit Fundstelle hinaus (Regel 3), keine Prüfhilfen oder Berichte (die schreibt die
  Pipeline nach `buch/arbeit/`, nur lokal), keine Zugangsdaten, keine privaten Angaben des Autors.
- Zweige löschen geht über den Proxy nicht; der Autor räumt sie bei Bedarf auf GitHub auf.

## Arbeitsablauf

1. Je Arbeitspaket ein eigener Zweig (`ap1-durchstich` usw.).
2. Jeder Push löst die Prüfungen aus. Der Autor testet auf `main` (schach-von-grund-auf.com/app/);
   die App ist fertig, bevor das Buch erscheint, deshalb bleibt das so (Entscheidung V2,
   19.10.2026).
3. Der Autor prüft nach `docs/AUFGABEN_AUTOR.md` (Teil 1) auf dem Handy und gibt frei.
4. Nach der Freigabe wird der Zweig in `main` übernommen. `main` ist die veröffentlichte App.
   Der Autor erlaubt ausdrücklich (14.10.2026), jederzeit nach `main` zu pushen, wenn es sinnvoll
   ist (etwa Testversionen). Vorher immer alle Prüfungen bestehen lassen und die Versionsnummer
   erhöhen.
5. Schutz vor Arbeitsverlust: Teilschritte, die in eine Sitzung passen. Nach jedem Teilschritt
   committen und pushen, spätestens nach etwa 30 Minuten. `docs/FORTSCHRITT.md` hält fest, was fertig
   ist, was offen ist und den genauen nächsten Schritt. Im claude.ai-Projekt hält
   `claude/App_Fortschritt.md` denselben Stand.

6. **Helfer liefern, der Hauptchat baut zusammen** (Wunsch des Autors, 14.11.2026): Helfer (Unteragenten
   und Nebenchats) committen und pushen nicht selbst. Sie lassen ihre fertigen, geprüften Änderungen
   liegen oder übergeben sie und melden Dateien und Prüfergebnis. Der Hauptchat führt alles zusammen,
   prüft das Ganze und pusht.

## Wann Fable sinnvoll ist

Den Autor vor diesen Arbeitspaketen an den Wechsel erinnern:

- **AP 3** Zugfolgen-Verfahren (Zugfolgen aus Fließtext den Diagrammen zuordnen)
- **AP 7** Analyse-Grundbausteine (Abtausch, Drohungen, Strahlen tragen alle Werkzeuge)
- **AP 9** Werkzeuge Kapitel 5 bis 7 mit Kalibrierung
- **AP 11** Engine, Stufen und Fehlerprofile
- zusätzlich bei hartnäckigen Fehlern nach zwei erfolglosen Anläufen

Alles andere: Opus.
