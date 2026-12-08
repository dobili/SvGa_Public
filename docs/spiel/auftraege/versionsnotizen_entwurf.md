# Versionsnotizen: Schach-Abenteuer (Entwurf, 20.11.2026, nachgeführt 3.12.2026 bis 0.3.84 und 8.12.2026 bis 0.3.160)

Entwurf für den Schritt nach main. Er umfasst alles am Spiel seit Beta 0.3.56 (8.11.2026) bis
0.3.160 (8.12.2026), dazu seit dem 8.12. die Neuerungen der Schach-App seit main 0.3.55. Er ist für Leser geschrieben, also für Kinder, Jugendliche und Eltern, und
verrät nichts von der Geschichte. Die Versionsnummer setzt der Hauptchat beim Schritt (Empfehlung
0.4.0, `vor_main_checkliste.md`).

Quellen: `docs/FORTSCHRITT.md` (Stände 8.11. bis 3.12.), `git log` (Versionen 0.3.57 bis 0.3.84),
Testpunkte in `docs/AUFGABEN_AUTOR.md` und die Berichte in diesem Ordner. Am 8.11. war das Spiel
ein technischer Prototyp; deshalb ist fast alles neu, und die Notizen fassen 0.3.56 bis 0.3.84
zu einer Fassung zusammen.

---

## Neu: Chessfare, das Schach-Abenteuer zum Buch

Du ziehst mit deiner Mutter in eine neue Stadt, findest eine geheimnisvolle Kiste und reist mit
Schach quer durchs Land. Du spielst Partien, löst Rätsel und triffst Menschen, die Schach lieben.
Das Spiel öffnest du über den Reiter „Abenteuer“ in der Leiste.

- **Vier Akte mit Ende:** Akt 1 Maple Falls und Cedar Creek, Akt 2 Riverton, Lockport und Ironwood,
  Akt 3 Silicon Bay, Port Delacroix und Desert Springs, Akt 4 Summit City bis zur Capital Arena.
  Dazu kommen Wege und Ausflugsorte, Abspann und Epilog. Spielzeit grob 12 bis 18 Stunden.
- **Held oder Heldin:** Zu Beginn wählst du, ob du als Junge oder Mädchen spielst, und dein
  Rivale oder deine Rivalin wird ausgelost.
- **Mehrere Spielstände:** Im Hauptmenü legst du beliebig viele Spiele an, sicherst sie und lädst
  sie wieder.
- **Gegner, die wie Menschen spielen:** Die Engine Maia spielt wie Menschen deiner Stärke, mit
  eigenen Stärken und Schwächen je Figur.
- **Die Bots der App sind unterwegs:** Alle 84 Gegner aus „Spielen“ wohnen jetzt irgendwo in der
  Welt. Du findest sie draußen und in ihren Häusern und forderst sie zu einer Partie heraus.
- **Mehr als Partien:** kurze Begegnungen auf der Straße, Endspiele, Zugerraten in Erinnerungen,
  Gedächtnisstellungen, Aufgabenrunden aus dem Buch.
- **Schachvarianten:** Zufallsschach (Schach960), Atomschach, Räuberschach, Königsrennen,
  Entenschach, Nebelschach, Tandem und zwei Varianten mit Märchenfiguren (Falke und Bison, der
  Drache). Ein eigener Gegner spielt sie alle, auch offline.
- **Partien besprechen:** Im Tagebuch gehst du mit deinem Mentor eigene Partien durch. Er zeigt
  dir die wichtigsten Momente und auf Wunsch die bessere Fortsetzung am Brett.
- **Antworten auf dein Spiel:** Nach jeder Partie und jedem Rätsel sagt die Figur etwas zu deinem
  Ergebnis.
- **Bedenkzeit nach Wahl:** Du wählst die Uhr. Spielst du viel zu schnell oder zu langsam, gibt
  dein Mentor dir höchstens zweimal pro Partie einen Hinweis.
- **Zielpfeil:** Im Tagebuch schaltest du einen goldenen Pfeil ein. Er zeigt den Weg zur
  laufenden Aufgabe, auch über mehrere Orte.
- **Tagebuch als Buch:** mit Lesezeichen für Aufgaben, Funde, Sammelkarten, Münzen und „Meine
  Partien“ zum Nachspielen.
- **Tag und Nacht:** Das Licht wandert über den Tag, abends leuchten die Laternen, und die Leute
  gehen ihrem Tagesablauf nach: zur Arbeit, auf die Bank, abends nach Hause. Oben links zeigt ein
  kleines Bild, wie spät es ist.
- **Jahreszeit je Gegend:** Schnee gibt es im Norden und in den Bergen, im Süden ist der Winter
  mild.
- **Musik und Geräusche:** eigene Musikstücke für jeden Ort, am Tag und in der Nacht anders,
  dazu Geräusche, die lauter werden, wenn du dich ihrer Quelle näherst (Brunnen, Fluss,
  Wasserfall). Auf Wunsch mit Untertiteln.
- **Bilder:** neu gezeichnete Figuren und Tiere, Porträts für alle, die sprechen, und große
  Bilder für Fahrten und besondere Momente.
- **Fürs Handy gebaut:**
  - Steuerkreuz links oder rechts, auch zum Wischen, Hoch- und Querformat;
  - viele Brettstile mit Pixelfiguren, als Vorgabe Ahorn und Nussbaum;
  - kurze Hinweise beim ersten Spielen;
  - „Willkommen zurück!“ mit deiner Aufgabe, wenn du länger weg warst.
- **Reisen:** Mit Monatskarte und Fernbus kommst du schnell in Orte, die du schon kennst.
- **Offline:** Einmal geladen, läuft das Spiel ohne Netz. Der Spielstand liegt in deinen
  Nutzerdaten und ist in der Sicherung der App enthalten.

- **Spielkarten:** Vor jeder Partie wählst du bis zu fünf Karten, dieselbe bis zu dreimal. Manche
  wirken über mehrere Züge, andere haben einige Einsätze; ein Tipp schaltet eine Karte an und aus.
  Die Lupe verrät vor der Partie, wie dein Gegner spielt. Dein Mentor erklärt die Karten beim
  ersten Mal an Beispielbrettern aus dem Buch.
- **Nach dem Abspann geht es weiter:** sieben kleine Abenteuer mit Post von alten Bekannten, ein
  Gegner des Tages und „Neues Spiel+“, mit dem du von vorn beginnst und deine Sammlung behältst.
- **Sammlung im Tagebuch:** Karten, Funde und Bekanntschaften zum Durchblättern.
- **Im Buch nachlesen:** Zeigt dir jemand im Gespräch eine Stellung am Brett, öffnet ein Tipp die
  passende Stelle im Buch.
- **Dein Können zählt:** Dein Mentor fragt zu Beginn, wie gut du spielst, und prüft es auch am
  Brett. Fällt es dir schwer, holt das Spiel dich behutsam ein. Herausforderungen im Spiel zählen
  auch für deine Wertung in der App.

## Besser

- **Schneller Start:** Über Mobilfunk erscheint die Welt nach etwa 11 statt 95 Sekunden.
  Geräusche und Maia laden danach im Hintergrund. Der Wechsel zwischen zwei Karten geht ohne
  Wartezeit.
- **Gleichmäßige Schwierigkeit:** Die Gegner werden bis zum Finale stetig stärker. Wer an einer
  Wegsperre dreimal scheitert, darf trotzdem weiter.
- **Klare Wege:** Nach jedem Schritt der Geschichte sagt dir jemand, wohin es als Nächstes geht.
  Wichtige Personen sprechen dich von selbst an, wenn du vorbeikommst.
- **Ruhigere Gespräche:** Sprechblasen liegen nie auf dem Brett. Meldungen wie „Neu im Tagebuch“
  kommen erst nach dem Gespräch, eine nach der anderen. Geht jemand im Gespräch ein paar Schritte,
  folgt ihm das Bild und kehrt danach zu dir zurück.
- **Die Welt fühlt sich echter an:**
  - Leute kommen sichtbar durch die Tür herein und gehen wieder hinaus;
  - wer sitzt, sitzt auf Stuhl oder Bank, wer schläft, liegt im Bett;
  - Leute sind dort, wo ihr Gespräch spielt, und sagen „Guten Abend“, wenn es Abend ist;
  - Innenräume sind so groß wie das Haus von außen, Möbel passen in der Größe zu den Figuren;
  - Felswände, Ufer und Wege sehen natürlich aus, Bäume passen zur Gegend;
  - Schilder tragen englische Namen und deutsche Hinweise.
- **Bewegung:** Du stößt nur noch mit den Füßen an, gehst also dicht an Möbeln und Leuten vorbei,
  und bleibst hinter Geländern, Bäumen und Häusern sichtbar, wo du stehst.
- **Münzen:** Die Anzeige erscheint nur, wenn sich etwas ändert, zählt hoch oder herunter und
  blendet dann aus. Im Laden bleibt sie stehen.
- **Am iPhone:**
  - Ton nach dem ersten Tippen;
  - kein Zoom beim Doppeltippen;
  - Abstand zur Kamera-Aussparung;
  - langes Drücken markiert keinen Text mehr.
- **Dunkelmodus:** Die Fenster des Spiels bleiben hell und gut lesbar.
- **Tastatur:** Die Leertaste bestätigt in allen Fenstern.

- **Spielmenüs im Stil des Spiels,** „Weiterspielen“ ganz oben, nichts mehr abgeschnitten.
- **Feststecken?** Im Spielmenü bringt „Zum Kartenanfang“ dich an den Eingang der Karte.
- **Durchblick:** Baumkronen, Dächer und Möbel werden durchsichtig, wenn du dahinter stehst;
  Bäume und Laternen verschwinden nicht mehr.
- **Neue Karten:** Kommst du an einen neuen Ort, blendet das Spiel kurz seine Karte ein.
- **Gespräche unterwegs:** Wer im Gespräch mit dir geht, nimmt einen ruhigen Weg, ohne an Möbeln
  hängen zu bleiben; Begleiter gehen voraus und machen Platz.
- **Die Geschichte stimmt mit der Uhr:** Tag, Nacht und Winter passen zu dem, was erzählt wird, und
  Gegner halten, was sie vor der Partie ankündigen.
- **Texte und Bilder passen zusammen:** Figuren sehen so aus, wie sie beschrieben werden.
- **Musik:** weniger Melancholie, dafür Kampfmusik in jeder Partie.
- **Die Uhr läuft auch beim Schach:** Jede Partie kostet Spielzeit (eine Minute je Zug), Abende
  werden dunkel, im Winter früher als im Sommer.
- **Mehr Leben:** Wer es eilig hat, rennt jetzt sichtbar; rund 30 neue Bilder zeigen, was die
  Texte erzählen (Fähre, Kantine, Plattenladen, Leuchtturm, Arena …).
- **Gegner, die glaubwürdig schwach spielen:** Die Spaß-Bots ziehen nicht mehr ohne Not den König.
- **Nadeln:** Das Fenster nach dem Clubkampf nennt die Stufe („Clubnadel …, Stufe Gold“), passend
  zu Nadeln aus Glas oder Metall; Turnierpreise werden genannt.

## Behoben

- Wer kurz vor dem Ende neu lud, verpasste den Abspann.
- Neuladen mitten im Gespräch konnte Fortschritt kosten.
- Lange Spielzeiten konnten am Handy den Browser-Tab beenden; der Ton braucht jetzt viel weniger
  Speicher.
- Ein Remis in kurzen Partien zählte als Sieg.
- Nach einer verlorenen Revanche fehlte die Antwort der Figur.
- Doppeltippen auf „Weiter“ konnte eine Antwort wählen, die du nicht gelesen hattest.
- An einigen Stellen kam man nicht mehr weiter, etwa im Keller einer Bibliothek oder in einem
  Pavillon; diese Sackgassen sind beseitigt.
- Im Tandem stürzte das Spiel nach der ersten Umwandlung ab.
- Im Querformat waren Umwandlung und Kartenwahl verdeckt.
- In Partien aus Stellungen des Buches spielte der Gegner die ersten Züge ohne Maia.
- Auf schmalen Stegen und Brücken verschwand die Spielfigur hinter dem Geländer.

- Das Bild wackelte beim Laufen und beim Vorauseilen der Kamera um einen Pixel.
- Der Held lief an einigen Stellen durch Zäune.
- Tiere ließen sich nicht verscheuchen.
- Die Münzmeldung erschien manchmal doppelt; auch „Neu im Tagebuch“ und „Simultan beendet“ kommen
  nur noch einmal.
- Aufgehobene Dinge blieben auf der Karte liegen (Abzeichen im Saloon).
- Die Lupe nannte Eröffnungen mit englischen Namen.

## Schach-App: neu seit der letzten Version (0.3.55)

- **Profil:** eigenes Profilbild oder Pixelporträt, Rahmen, Hintergründe und Anstecker; Karten im
  Profil lassen sich zuklappen; Bot-Porträts als Belohnung und ein Bot-Album.
- **Spielen:** Monatsturnier und Kapiteltest am Ende jedes Kapitels; die Namen der Spielstufen
  passen jetzt zu ihrer gemessenen Stärke, Titel wie GM oder IM tragen nur Bots ab 2400.
- **Deine Wertung:** Schätzung für chess.com und FIDE, auch außerhalb der Vergleichstabelle. Eine
  Partie zählt in der Zeitklasse, die du wirklich genutzt hast: Wer bei Klassisch nur wenige
  Minuten braucht, hat geblitzt (abschaltbar unter Bots und Wertung).
- **Uhr je Zug:** Beim Nachspielen und in der Auswertung siehst du, wie viel Zeit bei jedem Zug
  noch auf der Uhr war und wie lange du überlegt hast; der PGN-Export enthält die Uhrzeiten.
- **Spielstufen:** Stufe 7 bis 9 heißen nach ihrer gemessenen Stärke Erfahrener Vereinsspieler,
  Turnierspieler und Starker Turnierspieler.
- **Partien holen:** eigene Partien von Lichess und Chess.com laden und auswerten.
- **Üben:** Wochenrückblick mit deinen Schwächen, Abweichungen von deiner Eröffnung als
  Wiederholungskarten, Blindschach im Trainer, Druckansicht für Kapitel und Taktik.
- **Webseiten:** eigene Seiten für chessfare.com (das Spiel) und chess-from-the-ground-up.com (die
  englische Buchseite, die App startet dort auf Englisch).
- **Sicher:** Erinnerung an die Datensicherung; der Speicher löscht nie bei Fehlern oder in einem
  zweiten Tab.

## Gut zu wissen

- **Größe:** Zum Start lädt das Spiel nur einen kleinen Teil. Ganz offline sind es mit Maia, aller
  Musik und allen Geräuschen rund 300 MB, deshalb am besten im WLAN laden.
- **Maia kommt kurz nach dem Start:** Beginnst du eine Partie, bevor Maia ganz geladen ist,
  spielt dein Gegner diese eine Partie ohne Maia.
- **Speicher am iPhone:** Safari kann Daten von Seiten löschen, die du lange nicht besucht hast.
  Füge die App zum Home-Bildschirm hinzu und mach ab und zu eine Sicherung (Profil ›
  Einstellungen › Deine Daten).

---

## Notizen für den Hauptchat (nicht für Leser)

- Weggelassen sind Wendungen der Geschichte, Personen außer Mutter und Mentor, Namen der Wegsperren
  und alles, was Spieler nicht bemerken (Tests, Werkzeuge, Kartenprüfungen, Codepflege). Der
  Mentor als Begleiter neben dem Helden (Blickpunkte, Flüstern) ist bewusst nicht erwähnt, weil es
  die Geschichte vorwegnimmt; der Hauptchat entscheidet.
- **Der Satz „über den Reiter Abenteuer in der Leiste“** gilt nur, wenn das Spiel mit dem Schritt
  sichtbar wird (F1 in `vor_main_checkliste.md`). Bleibt es verborgen, den Satz streichen; dann
  ist aber der Reiter selbst noch zu verbergen (A2 dort).
- **Größe:** Am 20.11. hieß es „gut 200 MB“; das Paket ist seither auf 361 MB gewachsen (Musik in
  zwei Formaten, ein Gerät lädt nur eines). Die Zahl „11 Sekunden bis zur Welt“ stammt vom 18.11.;
  nach dem Wachstum der Startgruppe einmal neu messen, bevor sie in die Notizen geht. Die Zahl
  der Startdaten (früher „etwa 13 MB“) ist deshalb weggelassen.
- **Brettstile:** Am 20.11. waren es zwölf, seit dem 28.11. sieben mehr für Nebenorte; die
  genaue Zahl steht nicht in den Notizen.
- **Spielzeit:** FORTSCHRITT nannte 12 bis 17 Stunden, `ausdauer_19-11.md` 13 bis 18; hier „grob
  12 bis 18“. Mit den 84 Bots und 37 neuen Innenräumen kann mehr dazukommen.
- **Noch offen:** ein Gerätetest am echten iPhone (`ios_20-11.md`), das Durchspielen des Autors.
- **Nachtrag 0.3.160 (8.12.2026, Schlussrunde):** Pruitt rennt (neue Rennreihe), Wertung nach
  genutzter Zeit und Uhrstand je Zug (App-Chat), Webseiten chessfare.com und
  chess-from-the-ground-up.com, Inhalte der Schlussrunde (Logik Akt 1 bis 4, Bilder „Text gegen
  Bild“, Bündel H, Wirtschaft, Stufennamen, Lupe, Spaß-Bots). Größenbudget mit 0.3.160: 33,0 von
  35 MB vorab (24,6 MB höchstens vorab geladen); vor dem nächsten großen Bildzuwachs im Auge
  behalten.
- **Nachtrag 8.12.2026 (0.3.85 bis 0.3.159):** Quellen waren die Versionscommits und die Punkte
  N2897 bis N3042 in `docs/AUFGABEN_AUTOR.md`. Neu ist der Abschnitt zur Schach-App, weil main
  noch 0.3.55 ist und Leser beim Schritt beides zugleich bekommen. Größe am 8.12.: Paket 362 MB
  mit beiden Musikformaten, vorab geladen höchstens 22,9 MB (Größenbudget 31,4 von 35 MB);
  „rund 300 MB“ im Abschnitt „Gut zu wissen“ bleibt als Schätzung je Gerät. „Neues Spiel+“ und die
  Nachspiel-Abenteuer verraten nichts von der Geschichte, nur dass es nach dem Abspann weitergeht.
