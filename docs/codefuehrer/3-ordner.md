# Die Ordner der App (`app/src/`)

Jeder Abschnitt unten beschreibt einen Ordner. Die Konzeptkarte zeigt genau diese Texte, wenn man
einen Ordner antippt. **Die Zeilen mit `## ` und dem Ordnernamen bitte nicht umbenennen**, daran
erkennt das Skript, welcher Text zu welchem Ordner gehört. Alles darunter darf frei geändert werden.

Die Reihenfolge folgt den Ebenen der App: oben die Oberfläche, unten die Grundlagen. Die
Abhängigkeiten zeigen nach unten: Die Oberfläche benutzt alles, die Schachlogik kennt keine
Bildschirme. Das Schach-Abenteuer (`abenteuer/`) hat ein eigenes Wiki und steht hier nicht; wo die
App es berührt, steht es dabei (Stand: Version 0.3.143, 7.12.2026).

## ui/bildschirme

Die ganzen Seiten der App, eine Datei je Bildschirm. Die fünf Startseiten der Leiste: `Buch.tsx`
(Karte „Heute“, Nummernfeld „Abbildung öffnen“, Kapitel), `Training.tsx` (Stapel der fälligen
Wiederholungen, je Buchteil eine Wischreihe mit Trainer-Karten), `Spielen.tsx` (laufende Partie,
„Schnell eine Partie“, Monatsturnier, Kacheln zu den Unterseiten, „Zuletzt gespielt“),
`Nachschlagen.tsx` und `Ich.tsx` (Profil als Übersicht mit Unterseiten). Dazu
`Kapitel.tsx`, `Abbildung.tsx` mit `AbbildungKarten.tsx` (Brett mit Buchmarkierungen, Werkzeugen,
Engine), `Zielpartie.tsx` (eine Abbildung mit Ziel „Gewinne“, „Halte Remis“ oder „Setze matt in N“
gegen die Engine ausspielen), `Kapiteltest.tsx` (zehn gemischte Aufgaben am Ende eines Kapitels),
`Trainer.tsx` und `Uebung.tsx`, `Partie.tsx` (spielen, Uhr, Auswertung), die Varianten (`Varianten.tsx`
als Liste, `Variante.tsx` am Brett, `Variantenkarte.tsx` als ganzer Baum, `VariantenAbfrage.tsx`),
`Druckansicht.tsx` (Arbeitsblatt drucken), `Einstellungen.tsx`, `Lernpfad.tsx` („Dein Weg durchs
Buch“), `Rueckblick.tsx` (Monatsrückblick), `Glossar.tsx`, `Steckbriefe.tsx`, `Checkliste.tsx`,
`Denkroutine.tsx`, `Werkzeuguebersicht.tsx`, `Lernsammlung.tsx`, `Lizenzen.tsx` mit
`lizenzbausteine.ts` und `Lizenztextansicht.tsx` und `AutorAufgaben.tsx` (die Aufgabenseite für
den Autor).

## ui/komponenten

Die Bausteine, aus denen die Bildschirme bestehen, in 39 Unterordnern nach Themen (unten je ein
Abschnitt). Die `use…`-Dateien sind die „Gehirne“
der Bildschirme, etwa `usePartie` (laufende Partie und Zug des Bots) oder `useWerkzeugwahl`
(welches Werkzeug offen ist). Das Aussehen (Farben, Abstände, Schriften) steht daneben in
`ui/stil/` als CSS, rund 70 Dateien.

## ui/komponenten/bausteine

Kleine Teile, die überall vorkommen: Auswahl-Chips (`Auswahl`), Reiter, Segmentleiste,
Aufklapper, Zeichen vor Knöpfen und Überschriften (`Knopfsymbol`, `Titelsymbol`), Ring- und
Balkenanzeigen, Leerzustand (graues Bild mit Knopf statt Erklärsatz), `Ladefehler` (Daten kamen
nicht an, mit „Neu laden“), die Bilder von Orden und Abzeichen, Feuerwerk und die Kombo am
Brettrand („3 in Folge“), das Nummernfeld zum Antippen (`Zahlenleiste`) und die Leiste „Gelöscht.
Rückgängig“ (`useRueckgaengig`, `Rueckgaengigleiste`). Für „Weniger Text“ die zwei Erklärsymbole:
`Infoblase` (ein ⓘ am Ende einer Zeile, ein Tipp öffnet eine Sprechblase) und `InfoKnopf` mit
`MitInfo` (klappt eine Erklärung auf). Dazu Hilfen ohne eigenes Aussehen: `useDaten` lädt Daten
für einen Bildschirm, `useEroeffnungsindex` die Eröffnungen des Buches, `useLangerDruck` erkennt
langes Drücken, `useRueckfrage` und `useFeierdialog` führen den Fokus in Rückfragen und
Gratulationen, `dateiAnbieten` bietet Text oder ein Bild als Datei an.

## ui/komponenten/rahmen

Der feste Rahmen um alle Bildschirme: die Leiste unten mit den fünf Bereichen (`Leiste`, die
Reiter in `leistenreiter.ts`; dort steht auch der Reiter „Abenteuer“, wenn die Fassung das Spiel
zeigt), die Kopfzeile oben (`Kopfzeile`) und die Startanimation mit dem goldenen Springer (dort
erscheint auch ein neu verdienter Orden). Dazu die zwei Teile der Aufgabenseite für den Autor
(`Aufgabenpunkt`, `AufgabenRueckweg`).

## ui/komponenten/start

Was oben auf der Buch-Startseite steht. `startkarten.ts` ist die Liste der Karten (höchstens zwei
zugleich): die Karte **„Heute“** (`Heutekarte`), der Rivale und der Monatsrückblick. „Heute“
zeigt die Tageskette der Woche („3 von 4 Tagen“, Wochenziel), den nächsten Schritt als große
Kachel mit zwei kleinen Vorschlägen (`Vorschlagskacheln`) und darunter Reiter für die Woche:
Aufträge, Übungsplan mit Kalenderdatei, eigene Ziele und die Wochenschwächen (`Wochenreiter`,
`Auftragsabschnitt`, `Planabschnitt`, `Zielabschnitt`, `Schwaechenabschnitt`, `Zielauswahl`,
`Botzielwahl`). Die Rechnung dahinter steht in `training/` (Vorschläge, Wochenziel, Aufträge,
Ziele, `wochenschwaechen.ts`).

## ui/komponenten/lernpfad

Der Lernpfad „Dein Weg durchs Buch“ zeigt die 13 Kapitel als Stationen eines geschwungenen Weges
(`Weg`, `wegform`, `Stationen`), in fünf Etappen nach den Teilen des Buches, je mit einer gemalten
Landschaft dahinter (`landschaftsbilder`, `Landschaft`) und einem Orden am Ende. Die eigene Figur
zeigt, wo man steht (`Wegfigur`). Neben jeder Station liegt ein Bündel Nebenaufgaben
(`nebenaufgaben.ts`, `kapitelaufgaben.ts`): alles, was man im Kapitel noch tun kann. Die Rechnung
steht in `lernpfad.ts`.

## ui/komponenten/erfolge

Die Karte „Deine Erfolge“ im Profil. Oben das zuletzt verdiente Stück groß (`Glanzstueck`),
darunter Regale mit Orden und Abzeichen („5 von 9“, `Regal`) und „Als Nächstes“ (die Stücke, denen
am wenigsten fehlt). Ein Tipp auf ein Stück öffnet das **Infofenster** (`Infofenster`): Bild,
Bedingung, Stand oder Datum, „Teilen“ und ein Knopf „Los geht's“, der dorthin führt, wo man das
Stück verdient (`stueckziele`). `useErfolge` holt alles aus dem Speicher.

## ui/komponenten/fortschritt

Erfahrung, Orden und Abzeichen und der Fortschritt im Buch. `erfahrung.ts` rechnet die
Erfahrungspunkte und die zehn Stufen (von „Erster Zug“ bis „Meisterplan“), `abzeichen.ts` mit
seinen Teillisten `abzeichen-*.ts` die Abzeichen (seit Dezember auch für Bot-Album und
Monatsturnier), `ringrechnung.ts` und `fortschrittsringe.ts` die Ringe, die voll zu Orden werden.
Alles wird aus den vorhandenen Daten gerechnet, nicht extra gespeichert. Dazu die Karte „Dein
Fortschritt“, die Gratulation bei vollem Ring (`Ringfeier`), die Meldung eines neuen Abzeichens,
die geschätzte Spielstärke je Zeitklasse, das Bild der Wertungskurve und der Maßstab (Lichess,
chess.com, FIDE). Für den Autor: Probekarten, die einen Orden, ein Abzeichen oder einen
Stufenaufstieg zum Test zeigen.

## ui/komponenten/ordenkunst

Die Bilder der Orden und Abzeichen im Stil „Nacht und Gold“, als Zeichnungen im Code (SVG):
Formen und Motive (`zeichnen.ts`, `motive.ts`, `figuren.ts`, `nachtstil.ts`), je Teilliste der
Abzeichen eine Bilderliste (`nachtabzeichen-*.ts`), die Orden der Bot-Bündel (`botorden.ts`), die
Medaillen der Meisterschaft (`themenbilder.ts`) und `entwuerfe.ts`, das jedem Stück sein Bild
zuordnet. Dazu die Startanimation mit einem neuen Stück (`useStartorden`, `Startstueck`).

## ui/komponenten/profilkarten

Die Liste der Karten auf den Unterseiten des Profils (`profilkarten.ts`, Feld `seite`): Themen
(Meisterschaft), Rekorde, erreichte Ziele, Monatsrückblicke, Fundstücke und „Dein
Aussehen“. Jedes Paket trägt seine Karte mit einer Zeile ein.

## ui/komponenten/profilseiten

Das Profil als Übersicht (Umbau 22.12.2026): `Profilzeilen.tsx` mit je einer Zeile und ihrem Stand
(`profilstaende.ts`), `profilseiten.ts` mit der Liste der Unterseiten Wertung, Erfolge, Rekorde, Weg
durchs Buch, Aussehen und Partien (`Seiteninhalte.tsx`), `Wertungsuebersicht.tsx` für die kurzen
Karten oben. Alles, was früher untereinander stand, steht vollständig auf einer dieser Seiten.

## ui/komponenten/themen

Die Meisterschaft je Thema (etwa „Fesselung“ oder „Opposition“): die Profilkarte „Deine Themen“ mit
einer Medaille in Bronze, Silber oder Gold je Thema, die Meldung „Fesselung: Silber!“ am Ende
einer Runde, das Teilen einer Medaille und der Titel unter dem Namen („Taktiker“). Die Rechnung
steht in `training/meisterschaft.ts`.

## ui/komponenten/rekorde

Die Profilkarte „Deine Rekorde“, die Meldung „Neuer Rekord“ am Ende einer Runde und die Prüfung,
ob ein Rekord gefallen ist (`useRekordpruefung`).

## ui/komponenten/rivale

Die Karte „Dein Rivale“ zeigt einen Bot, etwas stärker als man selbst und noch nie gewertet
besiegt, mit Porträt, Spruch, Duellbilanz und Knopf „Revanche“. Wer der Rivale ist, rechnet
`training/rivalen.ts`.

## ui/komponenten/ziele

Die Profilkarte „Erreichte Ziele“ mit den eigenen Zielen, die schon geschafft sind. Ziele anheften
und auswählen geschieht in der Karte „Heute“ (`ui/komponenten/start/`).

## ui/komponenten/extras

Freischaltbare Extras (Brettfarben, Figuren, Rahmen, Hintergründe, Anstecker, Konfetti, Titel)
und die Profilkarte **„Dein Aussehen“** (`ExtrasKarte`, bis 7.11.2026 „Deine Extras“) als
Ankleide: oben „So siehst du gerade aus“ (`Extrabuehne`, `Aussehenskopf`), darunter Kacheln,
gesperrte mit Schloss und Fortschritt (`Extrakachel`, `extrafortschritt.ts`), und der Schalter für
die Koordinaten am Brett. Hier wählt man auch Brett und Figuren; die Einstellungen führen nur
hierher (`aussehenssprung.ts`). Gezeichnete Bilder lädt `extrabild.ts`. Welche Extras es gibt und
wann sie frei werden, steht in `training/extras.ts` mit `extraliste.ts` (aus der App) und
`extraliste-spiel.ts` (aus dem Schach-Abenteuer).

## ui/komponenten/fundstuecke

Fundstücke, kleine Karten zum Sammeln. Selten erscheint am Ende einer Trainerrunde eine kleine
Karte mit einer Schachgeschichte oder einem Merksatz (`Fundstueckmeldung`). Gesammelte Stücke
stehen im Album (`Fundstueckalbum`, eigener Bildschirm) und in einer Profilkarte.

## ui/komponenten/botalbum

Das **Sammelalbum der Bots** (seit 6.12.2026): alle vorgefertigten Bots als Gitter in der Folge
der Gegnerwahl, besiegte farbig, die anderen als Schatten (`Botalbum`, eigener Bildschirm). Ein
Tipp öffnet das Blatt eines Bots (`Botblatt`) mit Porträt, Stärke, Persönlichkeit, Datum des
ersten Siegs, Bilanz je Zeitklasse (`Bilanzzeile`) und „Herausfordern“. Die Zeile
„Bot-Album“ im Profil zeigt, wie viele besiegt sind, `ZuletztBesiegt` im Album die letzten Siege. Die Rechnung steht in
`botalbum.ts`, das Datum des ersten Siegs in `speicher/ersterSieg.ts`.

## ui/komponenten/turnier

Das **Monatsturnier** gegen Bots (seit 6.12.2026): fünf ausgeloste Bots, jeder gegen jeden, in
einer Zeitklasse. `Turnierkarte` zeigt auf „Spielen“ Stand, Platz und den nächsten Gegner mit
„Nächste Partie“, `Turniertabelle` Tabelle, Paarungen und frühere Turniere. `useTurnierpartie`
beginnt eine Turnierpartie, `useTurnierAbgleich` hält das Turnier stimmig (abgebrochene Partie
zählt als Niederlage, im neuen Monat beginnt ein neues). Die Rechnung steht in
`training/monatsturnier.ts`, `turniertabelle.ts` und `turnierfolge.ts`, die Unterseite in
`spielstart/seiten/TurnierSeite.tsx`.

## ui/komponenten/kapiteltest

Der **Kapiteltest** am Ende jedes Buchkapitels (seit 6.12.2026): zehn gemischte Aufgaben aus dem
Kapitel, bestanden ab 80 %. `KapiteltestKarte` steht am Ende der Kapitelseite, `useKapiteltest`
stellt die Aufgaben zusammen und führt durch den Test, `Testzug` (eine Zugaufgabe) und
`Testfrage` (eine Warum-Frage) zeigen die Aufgaben, `Testauswertung` das Ergebnis mit „Fehler als
Wiederholungskarten“. Die Regeln stehen in `training/kapiteltest.ts` und
`training/kapiteltestgrenzen.ts`, die Ergebnisse in `speicher/kapiteltests.ts`.

## ui/komponenten/druck

Die **Druckansicht** für Vereinstrainer und Lehrer (seit 5.12.2026): Abbildungen, Übungen eines
Kapitels oder Taktikaufgaben als Arbeitsblatt mit Lösungsseite. `Druckauswahl` (Inhalt, Kapitel,
Anzahl, Diagramme je Seite), `Arbeitsblatt` (die Seiten), `Druckbrett` (ein Diagramm schwarz-weiß
wie im Buch), `useDruckdaten` (Daten laden) und `Druckeinstieg` (die Karte „Arbeitsblatt
drucken“ im Kapitel und der Link an der Startkarte des Taktiktrainers). Was aufs Blatt kommt,
rechnet der Ordner `druck/`.

## ui/komponenten/teilen

Teilen und Herausfordern. Ein verdientes Stück geht als Bild (1080 × 1350) an das Teilen-Menü
des Handys (`teilbild.ts`, `teileBild.ts`, `Teilenknopf`, `Stueckteilen`); mit „Freunde
herausfordern“ teilt man eine Aufgabe. Der Link „#aufgabe-…“ öffnet die Aufgabe direkt in der App
(`Herausforderung`, `herausforderungslink.ts`, `herausforderungen.ts`). „App weitergeben“
(`AppWeitergeben`, `appweitergeben.ts`) schickt die Adresse über Messenger oder zeigt sie als
QR-Code (`QrBild`).

## ui/komponenten/teilen/qr

Der QR-Code für „App weitergeben“, ganz auf dem Gerät erzeugt (`qrcode.ts`, dazu Muster,
Fehlerkorrektur, Maskenwahl und Tafeln der Norm ISO/IEC 18004 in den übrigen `qr*.ts`-Dateien).

## ui/komponenten/hinweise

Hinweise, die oben in der App oder als Fenster erscheinen: neue Version, Safari löscht Daten,
Speicher nicht lesbar und die **Erinnerung an die Datensicherung** („Deine Daten liegen nur auf
diesem Gerät“ mit „Jetzt sichern“, `SicherungsHinweis`; wann sie kommt, zählen
`useSicherungshinweis` und `app/sicherungshinweis.ts` nach der Übungszeit). Dazu der einmalige
Hinweis auf Maia beim ersten Antippen eines Bots; wann er kommt, rechnet `maiahinweis.ts`.

## ui/komponenten/einstellungen

Der Einstellungen-Bildschirm: oben eine Zeile, die zum Aussehen im Profil führt (`AussehenKnopf`;
Brett und Figuren wählt man seit 7.11.2026 in „Dein Aussehen“), darunter drei Reiter Bedienung,
Anzeige und Hilfe (`EinstellungenKarte`, `einstellungsreiter.ts`, `schalterzeilen`,
`anzeigezeilen`) und die drei **Unterseiten** „Bots und Wertung“ (Maia, Maßstab), „Deine Daten“
(Sicherung mit `sicherungAnlegen.ts`, Löschen, Datenschutz zum Partienabruf) und „Über die App“
(Version, Update, Fehler melden, Lizenzen). Die Liste der Unterseiten steht in
`einstellungsseiten.ts`; jede ist eine Zusatzansicht.

## ui/komponenten/gegner

Bausteine der Gegnerwahl: die vorgefertigten Bots als Porträtgitter je Stufe (`Gegnerstufen`), das
Bild eines Gegners mit Siegmarken (`GegnerBild`), die farbige Stufenmarke, der Gruppenmodus,
die Reihenfolge der Bots (`botfolge.ts`, auch fürs Bot-Album) und kleine Texte wie „etwa 1100“
(`staerkeangabe`).

## ui/komponenten/gegnereditor

Eigene Gegner anlegen und einstellen (`GegnerEditor`, `EigeneStufe`): vier Reiter für Stärke,
Stil, Fehler und blinde Flecken, die Spinnennetze (`Profilnetz`, `Stilnetz`, `Fleckennetz`), die
Regler, feste Eröffnungen (`Eroeffnungsklappe`) und eine Beschreibung des Bots in Worten
(`botbeschreibung.ts`). Das Porträt kommt aus derselben Sammlung wie im Profil (`ui/profil/`). Die
Rechnung ohne Oberfläche steht in `fehlerprofil.ts` und `fehlergruppen.ts`.

## ui/komponenten/spielstart

Der Bereich „Spielen“ vor der Partie. Die Startseite zeigt die Karte „Partie läuft“
(`LaufendeKarte`), die Karte **„Schnell eine Partie“** mit einem passenden Bot (`Vorschlagskarte`,
`vorschlag.ts`), die Karte des Monatsturniers, Kacheln zu den Unterseiten und „Zuletzt gespielt“.
Die **Unterseiten** stehen als Liste in `spielseiten.tsx` und im Ordner `seiten/`. Farbe,
Bedenkzeit, Wertung, Spielhilfen und Eröffnung stehen im **Blatt** „Partie einstellen“ (`Blatt`,
`PartieEinstellen`), das von unten hereinfährt; unten auf den Unterseiten fasst die Startleiste
(`Startleiste`) die Wahl zusammen. `useSpielwahl` hält die Wahl und beginnt die Partie; die Regeln
dazu stehen in `spielwahl.ts`. Dazu der Stellungseditor (`Stellungseditor`) und die Eröffnungswahl
mit „Eröffnungen nach Spielstärke“ (`EroeffnungsWahl`, `Staerkewahl`, `Gambitliste`).

## ui/komponenten/spielstart/seiten

Die Unterseiten von „Spielen“, je eine Datei: „Gegner aussuchen“ (`GegnerAussuchen`, die Bots in
„Zum Spaß“ und den Stufen 1 bis 10), „Eigene Stufe“ (`EigeneStufeSeite`), „Eigene Bots“
(`EigeneBotsSeite`), „Freie Partie“ (`FreiePartie`, Mensch gegen Mensch, Stellung aufbauen) und
„Monatsturnier“ (`TurnierSeite`: Anmeldung mit Zeitklasse, Stand, Tabelle, Paarungen).

## ui/komponenten/partie

Die laufende Partie: der Zustand (`usePartie`), der Zug des Bots (`botzug`, `botNotmodus`, in
Schachvarianten `variantenbotzug`), der Zug des Lesers (`useLeserzug`), Uhr (`Partieuhr`, mit
Sofortsicherung beim Verlassen in `uhrNotsicherung`), Zugliste, Kopf mit Porträt, Statuszeile und
das Ergebnis groß auf dem Brett. Nach dem Ende der Ergebniskopf und der Abschluss mit „Neue
Partie“ und „Teilen“ (PGN). Dazu der Engine-Knopf während der Partie (`SpielEngine`), die
Werkzeuge am Brett (`PartieWerkzeuge`) und der Schalter für die ruhige Ansicht.

## ui/komponenten/partienliste

Die Liste der gespielten Partien im Profil: eine Zeile je Partie (`Partiezeile`), Filter und
Sortierung, der Löschmodus und das Einlesen einer Partie aus PGN (`PgnImport`). Dazu **„Von
Lichess oder Chess.com holen“** (`PartienAbruf`, `Abrufliste`, seit 5.12.2026): Nur auf Knopfdruck
holt die App die eigenen Partien zu einem Benutzernamen und nimmt die gewählten in die Liste auf.
Die Abfrage steht in `app/partienabruf.ts`, das Lesen der Antworten in `spiel/abrufpartien.ts`.

## ui/komponenten/auswertung

Die Auswertung nach der Partie. `useAuswertung` lässt die Engine jede Stellung bewerten, schon
während der Partie und mit einer eigenen Engine, damit sie nicht abbricht; `nachlauf.ts` rechnet
eine beendete Partie zu Ende, auch wenn ihre Ansicht schon zu ist. `Auswertung` zeigt zuerst die
**Zeitleiste**: die Phasen der Partie mit ihren wichtigen Momenten als Karten (`momente.ts`,
`Zeitleiste`), dazu Karten für Mittelspiel und Endspiel mit Sprung ins Buch (`Phasenverweise`);
ein Tipp springt an die Stelle aufs Brett. An den Schlüsselzügen lädt **„Nochmal versuchen“**
(`Nochmalversuch`, `useNochmal`) ein, den eigenen Fehler selbst besser zu spielen. Die Zeilen
„Fehler mit Buchbezug“ (`Buchzeilen`) sagen, warum ein Zug schlecht war und mit welcher Idee des
Buches der bessere zu finden war; „Hier verlässt du das Buch“ (`Buchabweichung`) zeigt die erste
eigene Abweichung von einer Buch-Eröffnung. Darunter „In Zahlen“ (`Zahlen`): Spielstärke,
Genauigkeit, „Deine Züge“ und die Verlaufskurve. `Blatt` ist das Fenster für „Teilen“ und
„Merken“.

## ui/komponenten/rueckblick

Zwei Arten Rückblick. **Nach einer Partie**: das Nachspielen einer ausgewerteten Partie mit der
Karte zum gezeigten Zug (`Rueckblickkarte`, `Urteilskopf`), besserem Zug, Nebenzweig „Besser war
…“, Findezeile (`Findehinweis`), Zugmarke am Brett, Bewertungsbalken und „Merken“ (in
Lernsammlung oder Fehlerdatenbank). `useTheorie` erkennt Theoriezüge. **Monatsrückblick** („Dein
Oktober“): Abschnitte als Liste (`rueckblickabschnitte.ts`) mit Kalender, Zahlen, Wertung, neu
Verdientem, Themen und einem Bild zum Teilen; die Startkarte erscheint in den ersten Tagen des
neuen Monats.

## ui/komponenten/wertung

Die Karte „Deine Wertung“ im Profil mit je Zeitklasse eine Kachel mit Zahl, darunter die Kurve der
gewählten Zeitklasse mit Ausschnitten (letzte 10, 25, 50 Partien), die Stärke je Phase als Balken
und Kurve und die Zeile „Aus deinen Zügen: etwa …“.

## ui/komponenten/werkzeugkarten

Die Karten unter dem Brett, die ein Werkzeug oder die Engine zeigen: `Werkzeugkarte` mit Befunden
und Fazit, `EngineKarte`, die Engine-Teile einzelner Werkzeuge (etwa `FalleKarte`,
`KandidatenKarte`, `RuheKarte`, `GegnerKarte`, `ErzwingendKarte`), die Waage der Faktorenbilanz
und „So prüft die App“ (`SoPrueft`).

## ui/komponenten/werkzeugwahl

Welches Werkzeug gerade offen ist und wie man es wählt: die Werkzeugleiste mit den Bündeln, die
Symbole am Brett, die Ordnung der Werkzeuge je Kapitel (`werkzeugordnung`) und das Ergebnis des
gewählten Werkzeugs (`werkzeugergebnis`).

## ui/komponenten/brettbedienung

Das Brett mit seinen Knöpfen (`Brettbereich`) und was ein Tipp aufs Brett bedeutet
(`useBrettbedienung`): ziehen, zählen, Bauern umwandeln (`Umwandlung`). Dazu die Zugleiste, die
vier Zugknöpfe (`Zugknoepfe`), die auch die Trainer benutzen, das Nachspielen der Zugfolgen einer
Abbildung (`useNachspielen`) und die Wahl eines Zusatzes bei Märchenfiguren (`Zusatzwahl`).

## ui/komponenten/abbildung

Teile des Abbildung-Bildschirms: die Bildunterschrift aus dem Buch (`Unterschrift`), Pfeile und
Felder des Buches (`buchmarkierungen`), Warum-Fragen (`WarumFrage`), das Merken als „angesehen“
nach 30 Sekunden (`useGesehen`) und der Sprung zu einer anderen Abbildungsnummer
(`Nummernsprung`).

## ui/komponenten/kapitel

Die Kapitelübersicht: die Galerie der Abbildungen, „Dein Fortschritt“ im Kapitel, die
Kapitelnummer im Ring, die Zeichen für Zusatzinhalte und die Übungen eines Kapitels mit ihrem
Ablauf (`useUebung`). Am Ende der Seite stehen der Kapiteltest (`ui/komponenten/kapiteltest/`)
und „Arbeitsblatt drucken“ (`ui/komponenten/druck/`).

## ui/komponenten/training

Teile des Bereichs Training: oben die Karte „Dein Stapel für heute“ mit den fälligen
Wiederholungen (`Stapelkarte`), je Teil des Buches eine Wischreihe mit Trainer-Karten
(`Trainerreihe`, `trainerreihen.ts`), jede mit einem kleinen Brett einer typischen Stellung
(`trainerbilder.ts`) und einem Symbol (`trainersymbole.ts`), unten Kacheln für Lernsammlung,
Fehlerdatenbank, Varianten und „Alle Kapitel“ (`trainingskacheln.ts`). Dazu `Trainerkarte`, die
kompakte Zeile eines Trainers in der Kapitelübersicht.

## ui/komponenten/nachschlagen

Teile des Bereichs Nachschlagen: das Glossar als Lexikon mit Buchstaben-Reitern (`Lexikon`), die
Steckbriefe als Baum der ersten Eröffnungszüge (`Eroeffnungsbaum`), kleine Diagramme aus dem Buch
(`Stellungsbild`) und der Kopf der Gesamt-Checkliste („14 von 77 Punkten“).

## ui/komponenten/denkroutine

Die Denkroutine zum Nachschlagen: die drei Phasen als Zeichen mit „Du bist hier“ (`Phasenwahl`)
und die Schritte als nummerierte Karten zum Aufklappen (`Schrittkarten`).

## ui/komponenten/lernsammlung

Die Lernsammlung: Stellungen mit einem Plan-Satz speichern (`SammelFormular`), einen Eintrag
zeigen (`Sammeleintrag`) und später abfragen (`SammelAbfrage`).

## ui/komponenten/varianten

Der **Variationsbrowser**: eigene Varianten als Zugbäume mit Kommentaren, Pfeilen und
Feldrahmen (nicht zu verwechseln mit den Schachvarianten in `spiel/varianten/`). Am Brett
(`VarianteBrett`, `useVariante`) legt Ziehen Abzweige an, der Stift (`Markierstift`,
`useMarkierstift`) setzt Pfeile und Rahmen, Zugleiste und Menü am Zug (`Variantenleiste`,
`Zugmenue`) führen durch den Baum. Den ganzen Baum zeigen `Abzweigkarten` und die verschiebbare
Karte (`Kartenflaeche`, `Kartenliste` für Bildschirmleser). Neue Varianten entstehen aus
Abbildung, Partie, Fehler, Lernsammlung, Übung, Eröffnung oder Meisterpartie (`NeuBlatt`,
`entwurfAusDaten.ts`, `eroeffnungsentwurf.ts`) und werden erst nach Rückfrage gespeichert
(`useSpeicherfrage`, `useVariantenspeicher`). Dazu die Analyse mit der Engine
(`useVariantenanalyse`), die Abfrage Zug für Zug (`Variantenabfrage`), Probepartien „von hier“
(`Probekarte`, `Probeabschluss`) und PGN zum Teilen (`PgnTeilen`). Die Rechnung ohne Oberfläche
steht in `training/variationen.ts` und den Nachbardateien `variations*.ts`.

## ui/trainer

Die Oberfläche der Trainer. Jeder Trainer beginnt mit einer **Startkarte** (Ordner `startkarte/`).
Danach je Trainer ein „Bereich“ (etwa `TaktikBereich.tsx`, `BlindschachBereich.tsx`) und eine
„Aufgabe“ am Brett (etwa `Taktikaufgabe.tsx`). Gemeinsam: der Ablauf einer Runde (`useRunde.ts`,
`Rundenablauf.tsx`, `Rundenrahmen.tsx`), die Meldungen am Rundenende (`nachDerRunde.ts`: neuer
Rekord, Fundstück, Meisterschaft) und Hilfen wie Notationstastatur, Bewertungsbalken
(`useBalkenwert.ts`) und Vergleichspfeile. Der Trainer **Blindschach** hat drei Übungen ohne
Brett (`BlindFelder`, `BlindMerken`, `BlindZiehen`, dazu `Merkbrett`). Läuft eine Runde im
Schach-Abenteuer, blenden `imSpiel.ts` und `taktikImSpiel.tsx` alles aus, was die Geschichte
nicht braucht, und loben kindgerecht.

## ui/trainer/startkarte

Die Startkarte eines Trainers (`Startkarte.tsx`): Beispielstellung (`trainerstarts.ts`), Zeilen
„Deine Runde“ zum Einstellen (`Einstellzeile.tsx`, Bausteine in `einstellung.ts`) und der
Startknopf. Die zuletzt gewählten Einstellungen merkt sich das Gerät (`useGemerkt.ts`).

## ui/brett

Das Schachbrett selbst: Zeichnen (`Brett.tsx`), Figuren (`Figur.tsx`), Holzfelder, Pfeile und
Marken wie im Buch (`Brettmarken.tsx`, `geometrie.ts`, `umriss.ts`, `versatz.ts`), Antippen und
Wischen (`useZiehen.ts`, `treffer.ts`), die unsichtbaren Knöpfe für Tastatur und Bildschirmleser
(`Knopfschicht.tsx`, `tastatur.ts`), das Gleiten der Figuren (`Zuganimation.tsx`) und die Zugtöne
(`useZugton.ts`).

## ui/profil

Name und Porträt des Lesers und die Profilkarte oben auf der Profilseite (`ProfilKarte`,
`ProfilEditor`). Seit 6.12.2026 wählt man das Porträt aus einer **Porträtsammlung**
(`Portraetwahl`, `portraetwahlZustand.ts`): erst die Altersgruppe, dann eines ihrer 24 Bilder,
oder kein Bild; sie ersetzt den früheren Porträt-Baukasten. Dazu als Belohnung die Gruppe
„Besiegte Bots“ (`Botbildgitter`): Wen man in einer gewerteten Partie besiegt hat, dessen Porträt
darf man tragen. Dieselbe Wahl gilt für eigene Bots (`gegnerbildwahl.ts`). `Spielerbild` zeigt das
Porträt, `extraportraet.ts` ein Porträt aus dem Schach-Abenteuer, `spieler.ts` den Namen.

## ui/werkzeuge

Kleine Teile der Werkzeugkarten: Legende als Bildzeichen, der graue Statuschip, wenn ein Werkzeug
nicht greift („⊘ Nur bei Angebot“), der Wertpfeil („▲ 0,67“) und die Texte der Leerfälle.

## tour

Die Touren durch die App: die Schritte als Daten (`touren.ts`, `variantentouren.ts`), das
Hervorheben der Ziele auf dem Bildschirm (`TourEbene`), das Toursymbol oben rechts (`TourKnopf`).
Beim ersten Start fragt die **Startwahl** (`TourAngebot`) „Wie möchtest du starten?“: „Ich lese
das Buch“, „Ich will spielen und auswerten“ oder „Erst umsehen“; die ersten beiden Wege stehen in
`starttouren.ts`. Mit `?start=buch` in der Adresse (QR-Code im Buch) beginnt der Buch-Weg ohne
Frage.

## abenteuer

Das Schach-Abenteuer „Chessfare“: Spielwelt mit Karten und Figuren, Dialoge, Partien und Rätsel
im Spiel, Ton und der eigene Spielstand. Es ist der größte Ordner der App und hat ein eigenes Wiki
„Spiel“ mit eigenem Codeführer (`docs/spiel/codefuehrer/`); dort steht, welche Datei was tut. Die
App öffnet das Spiel über `app/zusatzansichten.ts` und lädt es erst bei Bedarf
(`app/nachladen.tsx`); in der Buch-Fassung bleibt es ganz draußen (`pwa/fassung.ts`).

## start

Die Dateien direkt in `app/src/`: `main.tsx` ist der allererste Startpunkt (Schriften, Aussehen,
Speicher laden), `sw.ts` der Service Worker, der alle Dateien für den Offline-Betrieb bereithält.

## app

Die Hülle: `App.tsx` zeigt den aktuellen Bildschirm, die Leiste unten und die Hinweise.
`navigation.tsx` und `stapel.ts`: Die App hat keine Adressen wie eine Website, sondern einen
Stapel von Ansichten; „Zurück“ nimmt die oberste weg (offene Blätter zuerst, `blattstapel.ts`).
`seitenhoehe.ts` lässt neue Seiten oben beginnen und findet beim Zurück die alte Stelle.
`zusatzansichten.ts` ist eine Liste weiterer Bildschirme (Lernpfad, Rückblick, Fundstücke,
Bot-Album, Kapiteltest, Druckansicht, Varianten, Unterseiten der Einstellungen …), die man
eintragen kann, ohne die Navigation zu ändern; `spruenge.ts` versteht Sprünge in der Adresse wie
„#abb-6.20“. Dazu `stapelMerker.ts` (weitermachen, wo man war), Einstellungen, Farbschema,
Schriftgröße, Töne, Feiereffekte und Konfetti, Sprache und Sprachpakete, Offline und Updates
(`offline.ts`, `offlineKern.ts`), Installieren, `maiapaket.ts` (Maia laden und löschen), Fehler
melden mit Warteschlange ohne Netz, Daten löschen, `uebungszeit.ts` (aktive Übungszeit, Grundlage
der Sicherungserinnerung in `sicherungshinweis.ts`), `partienabruf.ts` (Partien von Lichess und
Chess.com holen) und `Fehlergrenze.tsx` mit `Bildschirmgrenze.tsx` (fangen Abstürze ab und zeigen
eine Meldung statt einer leeren Seite). **Anschluss an das Schach-Abenteuer:** `fassungsstapel.ts`
legt je Fassung fest, womit die App beginnt und ob sie das Spiel zeigt; `nachladen.tsx` lädt
Bildschirme des Spiels erst, wenn man sie öffnet.

## pwa

Was die App als installierbare Web-App beschreibt: `manifest.ts` ist das Web-App-Manifest (Name,
Symbole, Farben) an einer Stelle. `fassung.ts` erkennt beim Start die **Fassung**: „buch“ (die
Buch-App ohne Spiel), „spiel“ (Chessfare, das Schach-Abenteuer allein) oder „voll“ (Buch-App mit
Reiter „Abenteuer“, im Browser und in der installierten Web-App). Alle drei kommen aus demselben
Code.

## android

Die zwei Android-Apps im Play Store sind schmale Hüllen um die Web-App (Trusted Web Activity),
eine für die Buch-App, eine für Chessfare. `twabeschreibung.ts` rechnet ihre Beschreibung aus dem
Manifest der App und der Version, damit beide Hüllen immer zur Web-App passen.

## bau

Hilfen für den Bau der App (`npm run build`), die nicht im Gerät laufen. `startpfad.ts` prüft beim
Bau der Buch-Fassung, dass beim Start kein Code des Schach-Abenteuers mitgeladen wird, und bricht
sonst ab; begründete Ausnahmen stehen in `startpfadAusnahmen.ts`. `bausteinnamen.ts` gibt den
gebündelten Dateien Namen, an denen der Service Worker Zusatzpakete erkennt.

## training

Die Logik der Trainer und der Belohnungen, ohne Oberfläche.

- **Trainer**, je Trainer eine Datei: `koordinatentrainer.ts`, `roentgentrainer.ts`,
  `zaehltrainer.ts`, `repertoiretrainer.ts` (mit Eröffnungen aus der Praxis,
  `praxisrepertoire.ts`), `zielbilanztrainer.ts`, `abweichungstrainer.ts`, `faktorentrainer.ts`,
  `fallentrainer.ts`, `strukturtrainer.ts`, `planbilanztrainer.ts`, `taktiktrainer.ts`,
  `endspieltrainer.ts` mit `endspieldrills.ts`, `studientrainer.ts`, `kurzplaene.ts`,
  `fehlerdatenbank.ts`, `denkroutinetrainer.ts`, `dreissigminuten.ts` (30-Minuten-Plan),
  `lernsammlung.ts` und Blindschach (`blindfelder.ts`, `blindstellung.ts`, `blindzuege.ts`). Dazu
  `trainer.ts` (Verzeichnis aller 19 Trainer), `wiederholung.ts` (fünf Kästen für
  Wiederholungen), `buchstellungen.ts` (alle Abbildungen als Aufgabenvorrat), `stufen.ts`
  (leicht, mittel, schwer), `eignung.ts` (welche Stellung zu welchem Trainer passt),
  Zusatzaufgaben von Lichess und Zusatzpartien für „Zug erraten“.
- **Rund ums Buch:** `kapiteltest.ts` und `kapiteltestgrenzen.ts` (Kapiteltest), `zielpartie.ts`
  (Abbildung mit Ziel ausspielen), `eigeneabweichungen.ts` (eigene Abweichungen von einer
  Buch-Eröffnung als Wiederholungskarten), `wochenschwaechen.ts` und `musterausPartien.ts`
  (häufigste Fehler mit Buchbezug).
- **Varianten** (Variationsbrowser): `variationen.ts` (eigene Zugbäume), `variationsquellen.ts`,
  `variationsmarken.ts`, `variationswerte.ts`, `variantenabfrage.ts`, `enginefolgen.ts` („Besser
  war …“, „So wird bestraft“), `eroeffnungsvariante.ts`, `probevariante.ts`.
- **Belohnungen und Ziele** (Gamifizierung): `naechsterSchritt.ts` und `vorschlagsarten.ts`
  (Vorschläge der Karte „Heute“), `wochenziel.ts`, `wochenauftraege.ts` und `auftragsarten.ts`,
  `uebungsplan.ts` (Plan mit Kalendererinnerung), `ziele.ts` mit `zielarten.ts` und
  `zielvorschlaege.ts` (eigene Ziele), `rivalen.ts` und `duelle.ts`, `rekorde.ts` mit
  `rekordarten.ts`, `extras.ts`, `fundstuecke.ts`, `kombo.ts`, `taktikserie.ts`,
  `meisterschaft.ts` und `themenstand.ts` (Bronze, Silber, Gold je Thema), `rueckblick.ts` und
  `rueckblickinhalt.ts` (Monatsrückblick), `monatsturnier.ts`, `turniertabelle.ts` und
  `turnierfolge.ts` (Monatsturnier). Die meisten davon sind Listen, in die man später eine Zeile
  einträgt.
- **Für das Schach-Abenteuer:** `buchraetsel.ts` (fällige Taktikkarten als Rätsel im Spiel),
  `extraliste-spiel.ts` und `extramerkmale.ts` (Extras, die man im Spiel verdient).

## spiel

Die Partie gegen die Engine. Während der Partie: `partie.ts` (Einstellung, Züge, Rücknahme,
Ende), `ablauf.ts` (Zug spielen, Uhr drücken), `uhr.ts`, `botzeit.ts` (Uhr der Bots),
`notmodus.ts` (Vorzüge in Zeitnot), `enginezug.ts` (Zug der Engine ablegen), `boteroeffnung.ts`
(feste Eröffnungen eigener Bots), `ergebnis.ts` (Matt, Patt, 50 Züge, Wiederholung, Zeit),
`zugton.ts`. Nach der Partie: `auswertung.ts` (Zugklassen wie „bester Zug“, „Theoriezug“,
„Fehler“), `phasen.ts` und `phasenkarte.ts` (Eröffnung, Mittelspiel, Endspiel), `genauigkeit.ts`
und `zuggenauigkeit.ts` (Genauigkeit und geschätzte Spielstärke), `elomodell.ts` (Elo-Zahl je
Zeitklasse), `wertung.ts` (deine Wertung über viele Partien), `umrechnung.ts` („entspricht etwa
chess.com …“), `erklaerung.ts` (warum ein Zug ein Fehler war), `buchbezug.ts`, `buchkuerzel.ts`,
`warumkategorie.ts` und `findetext.ts` („Fehler mit Buchbezug“: zehn Warum- und zehn
Finde-Kategorien), `eroeffnungsabweichung.ts` (wo man das Buch verließ), `nebenzweig.ts` und
`rueckblick.ts` (Nachspielen), `zugklassenvergleich.ts` („so viele Fehler wie üblich bei deiner
Stärke“). Rund um Partien: `pgn.ts` und `pgnimport.ts`, `abrufpartien.ts` (Partien von Lichess und
Chess.com lesen), `probepartie.ts` („von hier“ weiterspielen), `variationspgn.ts` und
`variationsformen.ts` (Varianten als PGN mit Pfeilen), `stellungsbau.ts`, `partienfilter.ts`,
`eroeffnungsbaender.ts`. Für das Schach-Abenteuer: `besprechbar.ts` (nur Partien nach normalen
Regeln werden ausgewertet), `ansage.ts` (Partie nach Gehör) und `vorgabezug.ts` (vorgegebene Züge
eines Gegners).

## spiel/varianten

Die **Schachvarianten** als offene Liste (seit 26.11.2026): Jede Variante meldet sich in
`variante.ts` mit Regeln, Engine, Startstellung und dem, was das Brett zusätzlich zeigt, und wird
in `alle.ts` mit einer Zeile eingetragen. `standardvarianten.ts` bringt Blindschach, Schach960,
nach Gehör, Drei-Schach, Atomschach, König der Hügel, Königsrennen und Räuberschach;
`regelschicht.ts` holt deren Regeln aus der Bibliothek chessops. Varianten mit Märchenfiguren
(Falke und Bison, Drache) stehen in `maerchenfiguren.ts`, ihre Regeln rechnet Fairy-Stockfish
(`maerchenregeln.ts`, `freieregeln.ts`). `variantenengine.ts`, `enginebefehle.ts` und
`variantenstaerke.ts` lassen Bots in den Varianten spielen. Gebraucht werden sie vor allem im
Schach-Abenteuer.

## spiel/messung

Rechnung der Eichung: wie Genauigkeit und Spielstärke aus den Messpartien zusammenhängen
(`genauigkeitsmodell.ts`, `eichungsrechnung.ts`). Nur die Messläufe benutzen diese Dateien.

## druck

Die Rechnung der Druckansicht ohne Oberfläche: `druckwahl.ts` hält die Auswahl (Inhalt, Kapitel
oder Motiv, Anzahl, Diagramme je Seite, Lösungsseite), `arbeitsblatt.ts` macht aus Abbildungen,
Übungen oder Taktikaufgaben eine einheitliche Liste mit Stellung, Aufgabentext und Lösung. Die
Seiten selbst zeichnet `ui/komponenten/druck/`.

## speicher

Was sich die App merkt: alles in einer Datenbank im Browser (IndexedDB), nur auf deinem Gerät.
`speicher.ts` lädt und speichert, `datenbank.ts` spricht mit der Datenbank, `format.ts` kennt die
Versionen des Datenformats (heute Version 12) und wandelt alte Stände um (`format0.ts`,
`format7.ts`, `stufenskala.ts` und die `…Lesen.ts`-Dateien, die je einen Teil aus alten oder
gesicherten Daten lesen); darum gehen bei Updates keine Daten verloren. `notstand.ts` und
`dauerhaft.ts` schützen davor, dass beim Schließen oder durch den Browser etwas verloren geht.
Einzelteile: `partien.ts`, `fortschritt.ts`, `gegner.ts` (eigene Bots), `besiegt.ts` und
`ersterSieg.ts` (Bot-Album), `kapiteltests.ts`, `turnierLesen.ts` (Monatsturnier), `profil.ts`,
`trainerverlauf.ts`. Für die Belohnungen: `gamifizierung.ts` (die neuen Felder), `aktivitaet.ts`
(Tagesprotokoll: was an welchem Tag getan wurde), `themenprotokoll.ts` (richtige und falsche
Antworten je Thema), `verdient.ts` (wann ein Stück zuerst gefeiert wurde) und `partieprotokoll.ts`
(was nach jeder Partie eingetragen wird). `sicherung.ts` ist die Datensicherung als Datei. Für das
Schach-Abenteuer liegen Spielstand, Speicherplätze und Erfolge in derselben Datenbank
(`abenteuer…Lesen.ts`); `zurueckstellen.ts` stellt eine offene App-Partie zurück, wenn im Spiel
eine Partie beginnt.

## autor

Die Aufgabenseite für den Autor: liest `docs/AUFGABEN_AUTOR.md` in Abschnitte und Punkte
(`aufgabendatei.ts`), merkt Haken und Notizen (`abhakstand.ts`) und macht aus Stellen wie „Abb.
1.26“ Links in die App (`verweise.ts`). `autorgeraet.ts` merkt sich, dass ein Gerät dem Autor
gehört.

## startseite

Die Website des Buches außerhalb der App: Startseite und Installieren (`startseite.ts`, Baustein
in `teile/`), die Trainingsseiten je Kapitel (`trainingsseiten.ts`, `trainingsrahmen.ts`), Impressum
und Datenschutz (`rechtliches.ts`), die Sicherheitsregel (CSP) der Seiten (`csp.ts`) und die
eigene Spielseite Chessfare (`chessfare.html`, `spielbau.ts`).

## admin

Das Dashboard unter /admin/: Meldungen der Leser, die Ampel der Prüfungen (`Pruefungen.tsx`), der
Knopf „Aufgabe für Claude“ und das **Wiki** (`Wiki.tsx`, `Markdown.tsx`, `markdown.ts`): zwei
Wikis, „app“ (diese Codeführer-Seiten, die Module der Konzeptkarte, die Entscheidungen und der
Fortschritt) und „spiel“ (das Schach-Abenteuer), mit Suche; `wikiadresse.ts` merkt in der
Adresse, welche Seite offen ist.

## sw

Teile des Service Workers: welche Dateien vorab geladen werden (`dateiliste.ts`), wie die
Sprachpakete (etwa Englisch) nachgeladen werden (`sprachpakete.ts`, `nachladen.ts`), die
gezeichneten Extrabilder (`extrabilder.ts`) und die Engine der Schachvarianten
(`variantenengine.ts`, `variantenfassungen.ts`), die erst beim ersten Gebrauch offline abgelegt
werden.

## analyse

Die Werkzeuge des Buches, 34 Stück, eine Datei je Werkzeug mit dem Kapitel im Namen:
`k1-zaehlen.ts` (Angreifer und Verteidiger zählen), `k1-todsuenden.ts`, `k2-zielbilanz.ts`,
`k3-faktorenbilanz.ts`, `k4-warnsignale.ts`, `k5-felder.ts` bis `k5-richtung.ts`
(Skelett-Röntgen), `k6-wo.ts` (Planfragen), `k7-motiv.ts`, `k8-opposition.ts`, `k8-quadrat.ts`,
`k9-erkennungsbilder.ts`, `k11-phase.ts`, `k12-kandidaten.ts` (Denkroutine) und so weiter.

Alle Werkzeuge haben dieselbe Form (`werkzeug.ts`): Stellung rein, Sätze in der Sprache des Buches
und Brettmarken raus. `register.ts` ist das Verzeichnis, in dem jedes Werkzeug angemeldet ist.
`stellungsprofil.ts` rechnet je Stellung einmal die gemeinsamen Grundlagen. Die Werkzeuge rechnen
ohne Engine, nur mit den Regeln des Buches; darum stimmen sie mit dem Buch überein und sind auch
offline sofort da. Daneben die Warum-Fragen (`warumfragen.ts`, `warumfalle.ts`) und die
Finde-Kategorien der Auswertung (`findekategorien*.ts`): mit welcher Idee des Buches ein besserer
Zug zu finden war.

## engine

Stockfish, die Stufen, die Bots und Maia.

- Stockfish anbinden: `engineDienst.ts` (Engine im Hintergrund). Es gibt zwei: eine gemeinsame
  für Werkzeuge, Hinweise und den Zug der Bots und eine eigene für die Auswertung der Partie
  (`auswertungsEngine`), damit diese auf einem anderen Kern weiterrechnet. Dazu
  `wertInWorten.ts` („Weiß steht besser“) und `letzterzug.ts` (Zeichen ?!, ?, ??, !).
  `fairyEngine.ts` bindet Fairy-Stockfish für die Schachvarianten an.
- Die Stufen: `stufen.ts` (zehn Stufen mit Ziel-Elo), `grundschicht.ts` (Spiel ohne menschliche
  Fehler).
- Wie ein Bot seinen Zug wählt: `zugwahl.ts` ist der Einstieg, `menschenwahl.ts` mischt
  menschliche Fehler hinein, `wahlmodell.ts` und `wahlschritt.ts` wählen wie Menschen dieser
  Wertung, `fehlerart*.ts` erkennen die typischen Fehler des Buches, `blindeFlecken.ts`,
  `bedenkzeit.ts`, `stile.ts`, `praxisbuch.ts` (Eröffnungszüge echter Menschen).
- Maia: `maia.ts` fragt Maia, wie wahrscheinlich ein Mensch einen Zug spielt. Das Netz rechnet in
  einem eigenen Hintergrund-Thread (`maiaWorker.ts`), `maia-web.ts` schickt ihm die Aufträge, damit
  die Oberfläche dabei nicht ruckelt.
- Die Bots: `gegnerliste0.ts` (4 Spaß-Bots), `gegnerliste1.ts` und `gegnerliste2.ts` (je 40 Bots,
  acht je Stufe), `gegnerbau.ts` (Bauplan und Persönlichkeit), `gegner.ts`, `gruppe.ts` und
  `gruppenwahl.ts` (Gruppenmodus). Die Porträtsammlung für Profil und eigene Bots (120 Bilder,
  je 24 in fünf Altersgruppen) steht in `portraetwahl.ts`, die Kennung eines gewählten Bildes in
  `bildkennung.ts`.
- Die gemessenen Zahlen: `botstaerke.ts` mit den Tabellen `botstaerke-daten.ts` (ohne Maia) und
  `botstaerke-maia-daten.ts` (mit Maia), `zahlensatz.ts`, `wahlkorrektur.ts` und
  `zeitklassenabstand.ts` (Blitz und Klassisch).
- Die Messläufe selbst (`*.messung.ts`) stehen neben dem Code, den sie messen; ihre Hilfsdateien
  liegen in `engine/messung/`.

## engine/messung

Hilfsdateien der Messläufe, mit denen die Bots ausgewählt und gemessen wurden: Kandidaten
(`botkandidaten*.ts`), alte Bots (`botarchiv.ts`), die Elo-Leiter (`eloleiter.ts`) und die
Spieler der Messpartien. Die App lädt keine dieser Dateien.

## schach

Schachlogik in den Begriffen des Buches; jede Datei beantwortet eine Schachfrage, rund 65 Dateien,
etwa `stellung.ts` (Stellung aus FEN), `angreifer.ts` und `angriffskarte.ts`, `abtausch.ts`,
`bauernprofil.ts`, `bauernschwaechen.ts`, `drohungen.ts`, `fesselungen.ts`, `gabeln.ts`,
`mattbilder.ts`, `taktikmotive.ts`, `opposition.ts`, `quadrat.ts`, `schluesselfelder.ts`,
`turmendspiel.ts`, `kpk.ts` (Endspieldatenbank König und Bauer), `phase.ts`,
`eroeffnungsindex.ts`, `eroeffnungsnamen.ts`, `theorie.ts`, `notation.ts`, `chess960.ts`. Für den
Variationsbrowser die Zugbäume (`variationsbaum.ts`, `variantenbaum.ts`, `baumlayout.ts`). Die
eigentlichen Zugregeln kommen aus der Bibliothek chessops; dieser Ordner baut darauf die Begriffe
des Buches.

## daten

Die Buchdaten laden (`laden.ts`, eine Datei je Kapitel), die Daten der Trainer laden
(`trainerdaten.ts`), eingetippte Abbildungsnummern verstehen (`finde.ts`), im Glossar suchen
(`glossarsuche.ts`), die Zugfolgen des Buches eines Kapitels (`buchbeispiele.ts`), die Übungen je
Kapitel (`uebungsliste-daten.ts`). `daten/generiert/` sind die Datentypen, automatisch aus den
Schemas erzeugt.

## i18n

Alle Texte der Oberfläche in `de.json` und `en.json` (je rund 6 200 Texte mit denselben
Schlüsseln); `sprache.ts` holt den Text zu einem Schlüssel (`t("spielen.titel")`). Kein sichtbarer
Satz steht direkt im Code. Englisch lädt erst, wenn man es wählt (`sprachpaket-en.ts`).

---

Zurück zur [Übersicht](README.md) · Diese Seite bearbeiten: auf GitHub oben rechts das Stift-Symbol.
