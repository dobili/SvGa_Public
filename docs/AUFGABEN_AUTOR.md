# Was noch zu tun ist (für den Autor)

Stand: 3.12.2026, Version 0.3.84 (aufgeräumt am 3.12.: Überholtes und Doppeltes ist in den
neueren Punkt gewandert, er nennt dann „früher N…“; die wichtigsten stehen vorn, was eine
automatische Prüfung schon bestätigt hat, steht unten unter „Nur noch kurz ansehen“). **Diese Datei ist die einzige, die du brauchst:** Hier steht
alles, was du testen oder entscheiden sollst, mit allen Informationen dazu, und nur, was noch
offen ist. Erledigtes wandert nach `docs/ENTSCHEIDUNGEN.md` (musst du nicht lesen).

**In der App (seit 0.2.75):** Halte „Profil“ unten rechts drei Sekunden gedrückt (am Rechner:
Adresse `/app/#aufgaben`). Dann öffnet sich diese Datei als Seite: Abbildungen, Trainer,
Spielen, Einstellungen und Nachschlagen im Text sind Links, jeder Punkt hat einen Haken und eine
Notiz. „Stand in die Zwischenablage“ legt alles Abgehakte und Notierte als Text ab („N306 ok“,
„N305: Pfeil fehlt“), den du in den Chat einfügst.

**So antwortest du:** im Chat mit den Kürzeln, etwa „N203 ok“, „N205 falscher Pfeil“, „X5: so
lassen“, „T1: Vorschläge übernehmen“. Claude trägt alles ein. Bei Fehlern in der App hilft
**Profil › Einstellungen › Fehler melden**: Den kopierten Text mitschicken (App-Version,
Datenstand, Gerät; mit dem Dashboard sendet das Formular die Meldung direkt), bei allem anderen kurz, **was** du getan hast und **was** passiert ist, gern
mit Bildschirmfoto.

Adresse: <https://schach-von-grund-auf.com/app/> (oder die installierte App). Vorher in den
Einstellungen (Profil › Einstellungen, ganz unten) prüfen, dass die neueste App-Version dasteht; sonst die App neu laden.

Alle Nummern gelten für die aktuelle Version; frühere Versionen musst du nicht mehr getrennt
testen. Teil 1 arbeitest du in Runden ab (siehe „So gehst du vor“), Teil 2 sind die
Entscheidungen, die noch eine Antwort von dir brauchen.

---

## Teil 1: Testen auf dem Handy

### So gehst du vor

1. **Zuerst die wichtigsten Punkte** im nächsten Abschnitt: was Spieler am stärksten merken
   (Start, Spielstände, erste Stunde, Steuerung, iPhone) oder wo eine Entscheidung von dir
   etwas aufhält. Sie stehen in der Reihenfolge, in der du beim Spielen hinkommst.
2. **Dann der Rest nach Ort:** erst „Spiel: Start“ und „überall“ (nebenbei), dann Akt 1 bis 4
   in der Reihenfolge der Geschichte, Gerät und Karteneditor nebenbei, danach die App von vorn
   nach hinten. Ein Akt je Runde genügt.
3. **Zum Schluss „Nur noch kurz ansehen (vorgeprüft)“:** Dort hat eine automatische Prüfung
   die Funktion schon bestätigt; offen ist nur dein Eindruck. Ein kurzer Blick genügt.

**Rückmeldung:** mit der Nummer, etwa „N2647 ok“, „N2648: Hinweis kam zweimal“ oder bei Punkten
mit Unterpunkten „N2645.4: Blase hinter der Insel“, gern mit Ort und Bildschirmfoto. Steht in
einem Punkt „früher N…“, ist der alte Punkt darin aufgegangen. Du musst nicht alles auf einmal
schicken. Proben ohne echten Fortschritt gibt es auf der Aufgabenseite („Orden testen“,
„Abzeichen testen“, „Themen testen“, „Monatsrückblick testen“; „Probe beenden“ stellt alles
zurück). Im Spiel kommst du schnell hin mit der Monatskarte (Pops in Riverton) oder dem Fernbus an
der Kreuzung in Crossroads; im Tagebuch steht die laufende Quest.

### Zuerst: die wichtigsten

- [ ] N3040. **Ergebniskarte sagt, was zählt (dein Wunsch vom 8.12.):** Schon umgesetzt,
      Widerspruch genügt. Unter dem Ergebnis stehen jetzt kurze Hinweise: nach jedem Sieg, der
      keine Münzen bringt, weil du diesen Gegner schon einmal besiegt hast (Straßengegner,
      Herausforderer, Clubspieler, Revanche aus der Gegnergalerie), „Revanche: Diesmal gibt es
      keine Münzen, aber der Sieg zählt für deine Spielstärke.“; nach einem Sieg mit einer
      mittleren oder starken Karte „Weil du eine mittlere oder starke Karte gespielt hast, zählt
      dieser Sieg nicht für deine Spielstärke.“; nach einer Partie gegen einen Bot der App, die zählt, „Diese
      Partie zählt auch für deine Wertung in der App.“ Bitte prüfen: Sind die Sätze für Kinder
      verständlich und stören sie nicht?
      Vorgeprüft am 18.12.: Verständlichkeit für Kinder; Logik der Hinweise in appwertung.test grün.
- [ ] N3503. **Neue Marktstände (18.12.2026, Schach-Abenteuer, deine Wahl):** Jahrmarkt (und Kiosk
      im Pinewood Camp) blau-weiß mit Wimpeln, Riverton dunkelblau, Obstkarren mit Stoffdach. Sie
      sind jetzt etwa 2,2-mal so hoch wie eine Figur statt bis 3,5. Prüfe, dass keine Ware auf der
      Markise liegt (in Riverton liegen die Körbe auf der Theke) und dass du an den Ständen nicht
      hängen bleibst oder hindurchläufst.
- [ ] N3504. **Juno nach der Partie gegen Sam (19.12.2026, Schach-Abenteuer, dein Befund):** Im
      Clubraum von Maple Falls steht Juno nach der Partie gegen Sam beim Coach. Sprich sie dort
      direkt an; früher ging das nur an ihrem alten Platz.
- [ ] N3505. **Kein Zoom im Spiel (19.12.2026, Schach-Abenteuer, dein Wunsch):** Tippe im
      Abenteuer schnell zweimal hintereinander auf die Karte und auf das Brett: Die Seite darf nicht
      mehr vergrößern. Nach dem Verlassen des Spiels zoomt der Browser wieder wie gewohnt.
- [ ] N3507. **Lose Seiten mit Stellung (19.12.2026, Schach-Abenteuer, dein Wunsch):** Finde eine
      lose Seite, etwa im Graben an der Landstraße zwischen Maple Falls und Cedar Creek oder am
      Bahndamm vor Riverton. Beim Fund erscheint die Seite selbst: hochkant im A4-Format, mit
      ausgerissener Bindungskante, unleserlichen verblichenen Zeilen, dem Brett im Spielstil und
      einem Bleistiftvermerk zur Stellung; darunter das Fenster mit „Weiter“ (Grundstellung: „Weiß zieht“; am Bahndamm: der schwarze
      König steht zu früh in der Mitte). Nirgends steht ein Buchtitel, ein Kapitel oder eine
      Abbildungsnummer, und es gibt keinen Knopf „Im Buch nachlesen“. Passen Stellungen und Sätze?
- [ ] N3508. **Der Wanderer kommentiert die Stellung (19.12.2026, Schach-Abenteuer):** Bring dem
      Wanderer am Seeufer vor der Hauptstadt gefundene Seiten. Er sagt zu jeder erst etwas über den
      Fundort und dann einen Satz zum Thema der Stellung, die dabei als Brett erscheint (etwa „Ein
      Springer, König und Dame zugleich …“). Klingen die Sätze nach ihm?
- [ ] N3509. **Altes Buch in der Lobby von Silicon Bay (19.12.2026, Schach-Abenteuer, deine
      Idee):** Rechts neben dem Empfang steht eine schmale Glasvitrine. „Ansehen“ zeigt ein Bild und
      sagt: ein altes Lederbuch über Schach, Besitzer unbekannt, es fehlen Seiten. Hast du schon
      lose Seiten gefunden, sagt Ambrose einmal etwas dazu. Ist die Verbindung leise genug?
- [ ] N3510. **Das Buch als Preis (28.12.2026, Schach-Abenteuer, dein Wunsch):** Bei der Siegerehrung
      gibt dir die Turnierleiterin ein Buch, egal wie das Finale ausging; ein Bild zeigt sie mit dem
      Buch auf der Bühne. Der Text nennt keinen Titel. Wer das Finale schon hinter sich hat, bekommt es,
      wenn er sie in der Halle anspricht. Hast du dem Wanderer alle dreizehn Seiten gebracht, zeigt
      er dir vor der Arena sein eigenes, neu gebundenes Exemplar, und du signierst es. Passt das?
- [ ] N3511. **Autos in echter Größe (19.12.2026, Schach-Abenteuer, deine Wahl):** Fahrende Autos,
      Pickups und Wohnmobile sind jetzt so groß wie echt (ein Auto etwa zweieinhalb Figuren lang) und
      ragen auf engen Straßen etwas über die Spur. Geh in Maple Falls und auf der Landstraße nach
      Cedar Creek neben die Straße. Wirken sie neben Figuren und geparkten Autos richtig? Läufst du
      gegen ein stehendes Auto, bleibst du davor stehen.
- [ ] N3512. **Bus kommt erst an (19.12.2026, Schach-Abenteuer, dein Befund):** Samstagmorgen in
      Cedar Creek steht vor der Ankunft weder Bus noch Mannschaft an der Haltestelle. Der Bus fährt
      ein, Mr. Kettering, Coach und Sam steigen aus. Nach dem Neuladen steht der Bus in der Busbucht.
      Auch in Ironwood, im Park von Maple Falls und in Port Delacroix steht kein fester Bus oder Zug
      mehr; der Zug in Port Delacroix fährt beim Abschied ein und bleibt danach am Bahnsteig.
- [ ] N3513. **Neue Busse und Lastwagen (19.12.2026, Schach-Abenteuer, deine Wahl):** Schulbus
      (in sechs Farben), Fernbus (weiß mit grünem Band) und Lastwagen (grünes Führerhaus) sind
      schlank und lang und passen in die Spur. In Cedar Creek hält der gelbe Schulbus gerade an der
      Haltestelle, in Ghost Town zwei Felder früher als bisher. Am Diner kommst du an wartenden
      Autos vorbei. In Desert Springs steigt Mama am Bahnsteig aus. Passt das im Spiel?
- [ ] N3514. **E-Book-Knopf, nur auf der Beta (19.12.2026, Schach-App):** Tippe auf der
      Beta-Startseite in der Karte „Das Buch erhältst du“ auf das Info-Symbol neben „als E-Book
      direkt beim Autor“ und lies den Absatz „E-Book-Kauf über Payhip“ in der Datenschutzseite
      (deutsch und englisch). Passen Karte und Absatz?
- [ ] N3515. **E-Book mit persönlichem Vermerk, nur auf der Beta (19.12.2026, Schach-App, dein
      Wunsch):** Öffne auf der Beta die Seite /ebook/ und lege mit deiner eigenen E-Mail einen
      Probekauf an. Lade das Buch herunter und öffne es in einer Lese-App: Unter dem Probetext steht
      „Diese Ausgabe ist lizenziert für …“ mit deiner E-Mail und der Bestellnummer. Lade es noch
      viermal herunter; der sechste Versuch zeigt „aufgebraucht“. Probekäufe verschwinden nach zwei
      Tagen. Passt das so?
- [ ] N3516. **Weiter nach einem Neustart (19.12.2026, Schach-Abenteuer):** Starte die App neu, geh
      sofort in eine Runde (etwa Simultan oder Gedächtnis), beende sie und tippe schnell auf
      „Weiter“. Du landest in der Welt, nicht im Hauptmenü.
- [ ] N3517. **Wiki im Dashboard (20.12.2026, dein Auftrag):** schach-von-grund-auf.com/admin/,
      Reiter „Wiki“ (sichtbar nach dem nächsten Schritt auf main). Tippe „Neu hier? Hier anfangen“,
      folge dem Lesepfad, öffne ein Rezept („So änderst du …“), tippe einen Link zu einer anderen
      Seite und dann „Zurück“. Prüfe auf Handy und PC: Seitenleiste als Baum, Inhaltsverzeichnis,
      Brotkrumen, Quellenlink, Diagramme, Tabellen zum Wischen. Entscheidungen und Fortschritt
      stehen zugeklappt unter „Verlauf“. Ist es so verständlich und gut zu bedienen?
- [ ] N3518. **Aufgabentext bei den Buchübungen (20.12.2026, Schach-App):** Öffne eine Übung aus
      dem Buch. Über dem Brett steht jetzt die Aufgabe aus dem Buch (deutsch und englisch), Züge in
      der Notation der Sprache, Verweise auf Abbildungen antippbar. Im Schach-Abenteuer bleiben die
      eigenen Texte. Passt das?
- [ ] N3519. **Karteneditor im Dashboard (20.12.2026, dein Auftrag):** schach-von-grund-auf.com/admin/,
      Reiter „Karten“ → „Editor öffnen“ (auf beta-Bauten). Probiere: eine Karte öffnen, ein Bild
      verschieben, die Prüfampel ansehen (Klick springt zur Stelle), „Probelauf“ (Taste N, Pfeile,
      Esc), Uhrzeit- und Stand-Regler, einen Notiz-Pin setzen, einen Laufweg abspielen, „Verlauf“
      einer Karte mit Schieber, „Was ist das?“ an einem Objekt, dann „An den Chat schicken“. Auf
      dem Handy: Karte mit zwei Fingern zoomen, Pin setzen und lesen. Fehlt im Reiter der Editor
      („Editordaten fehlen“), hat der Cloudflare-Bau kein Python; dann melde ich mich.
- [ ] N3525. **Fahrzeuge: nicht mehr hindurch, Warten am Endpunkt (0.4.13, nur Beta):** Durch
      Autos, Busse und Züge kommst du aus keiner Richtung mehr, egal ob sie fahren oder stehen,
      zu Fuß und auf dem Rad. Gesperrt ist die Fläche, auf der das Fahrzeug steht; hinter einem
      Bus kannst du verdeckt stehen. Ein Auto, das auf dich zufährt, hält an und wartet. Am Ende
      einer Route mitten auf der Karte bleibt es stehen und verschwindet erst, wenn es nicht mehr
      im Bild ist; am Start taucht es nur außer Sicht auf. Der Morgenzug in Desert Springs lässt
      dich am freien Zugende aussteigen. Figuren, die bisher mitten auf Fahrwegen standen, stehen
      am Rand; wer eine Straße nur kreuzt, darf das. Nia (Skateboard) auf der Landstraße hält
      laut Geschichte den Verkehr auf und rollt nach dem Gespräch an den Rand. Bitte ausprobieren:
      Straße queren, gegen einen stehenden und einen fahrenden Bus laufen, einem Auto bis zum Ende
      seiner Route folgen.
- [ ] N3526. **Schach-App: vier Korrekturen (0.4.15, nur Beta):** (1) Bei Bewertungen mit mehreren
      Zügen fehlt kein Zug mehr, statt eines Werts stand manchmal „–“. (2) Tippst du schnell zweimal
      auf „Zurück“, verlässt du die App nicht mehr. (3) Der Taktiktrainer zeigt wechselnde Runden,
      höchstens ein Viertel der Aufgaben kommt aus dem Buch. (4) Die Aufträge der Übungen 35 bis 49,
      Namen wie „Chess.com“ und die große Schrift sind durchgesehen. Bitte ausprobieren: zwei
      Taktikrunden hintereinander, einen Doppeltipp auf „Zurück“, eine Übung ab Nummer 35.
- [ ] N3527. **Deine Befunde vom 22.12., erster Teil (0.4.16, nur Beta):** (1) Läufst du von unten
      auf ein Auto, einen Bus oder einen Zug zu, stehst du davor, dein Kopf verschwindet nicht mehr
      darunter. (2) An den fünf Schleusentoren am Kanalweg zwischen Riverton und Ironwood läuft die
      Mauer glatt durch. (3) An der Stehlampe im Erdgeschoss deines Hauses hältst du vor dem Fuß.
      (4) Dazu gefunden: Auf den Baggern in Port Delacroix und im Steinbruch stehst du nicht mehr
      auf der Kette, und das Geländer der Bergstation in Summit City hat keine Stufe mehr. Bitte
      ausprobieren: von unten an ein Auto, das Tor am Kanalweg, die Lampe von unten.
- [ ] N3528. **Waldwege und Kleinigkeiten in Akt 1 (0.4.17, nur Beta):** (1) Auf dem Zedernpfad und im
      Zedernwald haben die Wege weiche Ränder, die zweite eckige Kante daneben ist weg, und der
      Schatten der Felsen läuft weich über den Weg. (2) In Cedar Creek steht die Laterne vor der
      Bibliothek auf dem Gehweg, und die Tanne verdeckt den Fahrplan nicht mehr. (3) Auf der
      Landstraße steht der Traktor ganz auf der Wiese. (4) Am Bahndamm und am Wohnwagen in Riverton
      wachsen keine Blumen mehr auf dem Weg. (5) Im Park von Maple Falls reicht der Weg bis an den
      neuen Steg. (6) Auf langsamen Handys bleibt am Highway-Diner vor Summit City kein Auto mehr vor
      dir stehen und versperrt den Weg. Passt das so?
- [ ] N3567. **Straßenbahn in Silicon Bay (0.4.26, nur Beta, deine Idee):** Auf dem Campus liegen die Schienen jetzt
      im Asphalt und verschwinden am linken Rand auf einer Rampe unter der Straße. Du kannst an beiden Seiten der Rampe
      vorbeigehen, hinein kommst du nicht. Auch die Autos sollten dort nicht mehr stehen bleiben.
- [ ] N3568. **Weg durch Cedar Creek (0.4.26, nur Beta):** Nach dem Sieg gegen Dex zeigt der Pfeil zu Mae in die
      Bibliothek und erst nach ihrer Einladung auf den Steg.
- [ ] N3569. **Figuren (0.4.26, nur Beta):** In Riverton hat Eli jetzt eine eigene Figur. In der Turnhalle von Port
      Delacroix und in der Arena sitzen andere Spieler an den Brettern. Nach dem Abspann reden alle so, als wüssten sie
      vom Finale.
- [ ] N3570. **App öffnen und neu laden (0.4.26, nur Beta):** Die App sollte auch bei schlechtem Netz nie mehr leer
      bleiben. Klappt das Laden nicht, erscheint ein Hinweis mit dem Knopf „Neu laden“.
- [ ] N3586. **Hängestellen, Reisen, Simultan (0.4.32, nur Beta):** (1) Port Delacroix: Odile schickt dich weiter, Henri
      ist mittags zu finden, Céleste sagt, wo er ist; die Werkbank beginnt beim Herantreten und erzählt mit Bildern. (2) Am
      Zaun des Musikhauses hängt ein allgemeiner Aushang. (3) Wüstenzug: „Ansehen“ am Fahrplan startet die Fahrt; ebenso an
      jeder Haltestelle (mit Monatskarte das Reisefenster). (4) Benefiz-Simultan: drei Uhren, 15, 8 und 3 Minuten. (5) Ambroses
      Probe hat eine dritte Aufgabe und fragt nach deiner Wertung. (6) „Was ist neu“ erscheint auf jedem der fünf Reiter der
      App. (7) Nach „Warten“ und beim zweiten Besuch einer Karte ist der Boden da (war kurz schwarz).
- [ ] N3585. **Karten, Warten, Eingänge (0.4.31, nur Beta):** (1) Eine Spielkarte, die nichts zu sagen hat, sagt
      „Hier nicht“ und kostet nichts. (2) Im Menü unter Warten gibt es „1 Stunde“ und „2 Stunden“; danach steht
      niemand auf dir. (3) Hotel in Silicon Bay: Der Schritt beginnt, wenn du durch die Tür gehst. (4) Pelikane
      fliegen mit Flügelschlag weg. (5) Canyonpfad: Die Felskante ist durchgehend. (6) Ambrose sieht im selben
      Gespräch immer gleich alt aus.
- [ ] N3584. **Ton im Hintergrund (0.4.30):** Je im Safari-Tab und in der installierten App: (1) Handy sperren und
      entsperren, (2) zum Startbildschirm und zurück, (3) dasselbe mit Bluetooth-Kopfhörern. Musik und Geräusche
      schweigen sofort und laufen beim Zurückkommen an derselben Stelle weiter (spätestens mit der ersten Berührung).
      Der Abspielknopf auf dem Sperrbildschirm startet nichts.
- [ ] N3583. **Englisch und schmale Bildschirme (0.4.29, nur Beta):** Auf Englisch bleiben Partie, Aufgabenrunde und
      Besprechung nach „Neu laden“ englisch, und Victoria heißt weiter Victoria. Hauptmenü und Erfolge sind ganz
      englisch, der englische Abspann heißt „Chessfare“. Beim Zugerraten ist die Zugliste lesbar (dunkelblau auf
      Pergament). In der App trennt „Schach-Röntgen-Trainer“ nicht mehr mitten im Wort, der Kursstand steckt in der
      Datensicherung. Rund 130 englische Textstellen sind verbessert.
- [ ] N3581. **Funde der Prüfrunde, zweiter Teil (0.4.28, nur Beta):** Bei der Clubaufnahme in Maple Falls sind Sam
      und Juno auch abends im Clubraum. Im Waschsalon von Cedar Creek, im Bahnhof Riverton (Slick) und an elf weiteren
      Plätzen sitzen nicht mehr zwei Leute auf demselben Platz. Juno sitzt am Bahnhof Riverton müde auf der Bank,
      statt zu „schlafen“. Der Lastkahn in Lockport „liegt vertäut am Kai“. Die Zeilen zum Kaffeehaus kommen erst
      drinnen.
- [ ] N3582. **Ambrose schweigt (0.4.28, nur Beta):** Zwischen dem Tiefpunkt und der Versöhnung sagt Ambrose auch in
      den Orten aus Akt 1 bis 3 nichts mehr. Davor und danach spricht er wie bisher.
- [ ] N3575. **Deine Befunde vom 25.12. (0.4.27, nur Beta):** (1) Sitzende haben einen Kopf so groß wie im Stehen
      (Ruben am Kai in Lockport, Lilly am Straßenrand); am Boden Sitzende sind dadurch etwa 90 % so hoch wie im
      Stand. Wirkt das wie Sitzen oder wie Knien? (2) Kinder sind 24 statt 22 Pixel hoch, bis acht Jahre 23.
      (3) Die Fabrikruine am Kanalweg ist größer. (4) Der Kahn am Kai ist fein gezeichnet. (5) Henrik Dahl sieht im
      Gasthaus aus wie auf seinem Porträt. (6) Das Schild der Bäckerei ist vollständig. (7) Die Gleisbrücke in
      Ironwood liegt auf Gleishöhe zwischen den Kanalmauern. (8) In Ironwood liegt die Markise über den Kisten.
      (9) In der Umkleide verdeckt die Pinnwand die Garderobe nicht mehr.
- [ ] N3576. **Nacht und Verkehr (0.4.27, nur Beta, deine Wünsche):** Autos haben nachts zwei Lichtkegel, die sich
      in der Mitte überlappen, dein Rad hat eine Lampe. Fahrzeuge warten nicht mehr hinter Leuten, die weit weg
      stehen. Auf der Glasbrücke fahren die Autos sichtbar unter dem Glas.
- [ ] N3577. **Nach Niederlagen (0.4.27, nur Beta):** Jeder der acht Clubchefs hat eigene tröstende Sätze, je nachdem,
      wie oft du in Folge verloren hast. Ab der fünften Niederlage wird der Gegner je Partie deutlicher schwächer
      (200 statt 100 Punkte), die Untergrenze bleibt. Im Halbfinale gegen Kade zählt beim gesuchten Zug auch ein fast
      gleich guter; nach drei Fehlversuchen kommt ein Hinweis, nach sechs die Figur mit Feld, nach zehn gilt jeder Zug.
- [ ] N3578. **Rückblick (0.4.27, nur Beta):** Öffnest du das Spiel nach einer längeren Pause, erzählt Ambrose in zwei,
      drei Sätzen, was zuletzt geschah. An drei Aktübergängen gibt es einen kurzen Ausblick.
- [ ] N3579. **Sieg teilen (0.4.27, nur Beta):** Nach einem Clubsieg steht auf der Ergebniskarte „Teilen“. Der Knopf
      erzeugt ein Bild mit Ort, Gegner und Schlussstellung. Öffnet sich auf dem iPhone das Teilen-Menü, und sieht das
      Bild in einer Nachricht gut aus?
- [ ] N3580. **Eilige Finger und Querformat (0.4.27, nur Beta):** Doppeltes Tippen auf „Aufgeben“, „Paket löschen“
      oder „Laden“ löst nichts doppelt aus. Im Querformat passen lange Sätze, „Weiterspielen“ und „Neue Karte!“ ins
      Bild. Die Ziffern 2, 5 und 7 der Pixelschrift sind neu gezeichnet.
- [ ] N3571. **Neu laden und Drehen (0.4.26, nur Beta):** Lädst du die Seite mitten in einem Gespräch neu oder
      legst die App weg, geht das Gespräch danach an derselben Stelle weiter. Drehst du das Handy gleich nach dem
      Start, füllt die Karte sofort das Bild. Nach dem Neuladen im Lebendschach steht deine Figur auf ihrem Feld.
- [ ] N3572. **Niemand bleibt hängen (0.4.26, nur Beta):** In einer Pflichtrunde zählt eine Aufgabe, die du mit
      Hilfe löst, einen halben Punkt. Ab dem vierten Versuch genügt die Hälfte der Punkte, die Karte sagt es dir.
- [ ] N3573. **Freundlicher Einstieg (0.4.26, nur Beta):** Nach einer einzelnen Aufgabe steht „Gelöst!“ oder „Das war
      es noch nicht.“ statt einer Punktzahl. Deine Spielstärke wird dir erst nach einer Partie erklärt, die du nicht
      verloren hast. Vor der ersten Partie nennt die Kartenwahl nur, was du schon kennst. Dex stellt beim ersten Mal
      höchstens fünf Aufgaben.
- [ ] N3574. **Schachübungen in der App (0.4.26, nur Beta):** Die Quadratregel wertet es richtig, wenn der König den
      Bauern sofort schlägt. Zwölf Strukturaufgaben, deren Plan nicht zur Stellung passte, sind entfernt. Zwei
      Taktikaufgaben nehmen jetzt auch die zweite richtige Lösung an.
- [ ] N3563. **Räder, Zug und Feuer (0.4.25, nur Beta, deine Wünsche):** Beim Aufsteigen aufs Rad bleibt dein
      Kopf gleich groß, abgestellte Räder sind kleiner. Am Bahndamm hinter Cedar Creek fährt der Güterzug
      wirklich vorbei. Lagerfeuer flackern, nachts leuchten sie.
- [ ] N3564. **Turnier in Cedar Creek (0.4.25, nur Beta, dein Befund):** Dein Team spielt an drei Brettern: Sam gegen
      Dex, Juno gegen Mae, du gegen Mrs. Okafor. Danach kommt das Ergebnis der Mannschaft.
- [ ] N3565. **Feinere Bilder (0.4.25, nur Beta):** Pferde, Ponys, Kühe und Hirsche, dazu 86 grobe Bilder wie
      Glastüren, Kakteen, Theken und Loren sind neu gezeichnet. Fällt dir etwas auf, das schlechter aussieht?
- [ ] N3566. **Nacht in Akt 3 und 4 (0.4.25, nur Beta):** Auch dort sind nachts nur wenige Leute draußen. Kommst du
      nachts an, sind am Morgen alle da, die du brauchst. Fehlt trotzdem jemand, schreib mir bitte, wo.
- [ ] N3560. **Musik nach Partien und Rätseln (0.4.24, nur Beta, dein Befund):** Spiele mehrere Partien und Rätsel
      hintereinander, ohne die Karte zu wechseln, am besten mit deinen Kopfhörern. Die Musik läuft im Rätsel
      weiter und kommt nach einer Partie in etwa zwei Sekunden zurück. Bleibt sie doch einmal weg: Wechsle
      nicht die Karte, sondern halte „Profil“ drei Sekunden gedrückt, tippe auf dieser Seite beim
      Schach-Abenteuer auf „Tonprotokoll kopieren“ und schick mir den Text.
- [ ] N3561. **Riverton (0.4.24, nur Beta, deine Befunde):** Die Marktstände sind neu gezeichnet. In Slicks
      Wohnwagen stehen drei verschiedene Dosenpokale und ein Umzugskarton, nach dem Packen ist er zugeklebt.
- [ ] N3562. **Schulbeginn und Zurufe (0.4.24, nur Beta, deine Befunde; am Anfang eines neuen Spiels):** Der
      Schulvormittag vergeht jetzt, wenn du nach Juno die Schule betrittst, danach kommt der Coach zu dir.
      Ivy und Jonah in Cedar Creek reden erst mit dir, wenn du in ihrer Nähe bist.
- [ ] N3556. **Erster Besuch, danach ohne Netz (0.4.23, nur Beta, am besten auf einem iPhone):** Öffne die
      Beta-Seite in einem Browser, in dem du sie noch nie geöffnet hattest, tippe auf „Spielen“, lade das
      Schach-Abenteuer herunter und warte, bis es bereit ist. Schalte dann den Flugmodus ein und öffne „Spielen“,
      „Nachschlagen“ und das Abenteuer. Früher kam dort „Hier ist etwas schiefgegangen“.
- [ ] N3557. **Nacht in Akt 2 (0.4.23, nur Beta):** In Riverton, Ironwood und Lockport sind nachts nur wenige Leute
      unterwegs. Brauchst du jemanden, der gerade nicht da ist, sagt das Spiel, ab wann die Person wieder kommt.
      Dein Rivale wartet an der Stahlbrücke bis 23 Uhr, solange ihr verabredet seid.
- [ ] N3558. **Musik nach dem App-Wechsel (0.4.23, nur Beta):** Verlasse das Spiel kurz, etwa für eine Nachricht,
      und komm zurück. Spätestens beim ersten Tippen auf den Bildschirm läuft die Musik wieder.
- [ ] N3554. **Warten auf Bus und Zug (0.4.22, nur Beta, dein Wunsch):** Wartet das Gespräch auf ein Fahrzeug,
      fährt die Kamera zu ihm, begleitet es bis zum Halt, zeigt das Aussteigen und kehrt zu dir zurück. Ist das
      Fahrzeug schon im Bild, bleibt sie ruhig. Zum Ausprobieren: der Bus am Park in Maple Falls.
- [ ] N3555. **Nacht in Akt 1 (0.4.22, nur Beta):** Kinder sind ab 21 Uhr zu Hause. Ab 23 Uhr sind nur Hector,
      Skater-Jo, Mr. Kettering und Erik unterwegs, und am gesperrten Weg stehen Zoe, Benji und Imani. Mama sitzt
      abends am Esstisch, sobald er aufgebaut ist. Fenster und Glastüren in den Räumen sind nachts dunkel, und in
      Ironwood und Lockport leuchten abends die Häuser.
- [ ] N3550. **Deine Figur auf den Bildern (0.4.21, nur Beta):** Auf den Szenenbildern siehst du jetzt deine
      gewählte Figur, als Held oder als Heldin, statt eines Jungen im blauen Pulli. Halte das Handy hoch: Auch
      dann sollte die Person zu sehen sein, um die es im Satz geht.
- [ ] N3551. **Akt 2 und Akt 3 (0.4.21, nur Beta):** Spiel nach Akt 1 einfach weiter. Achte darauf, ob Bild,
      Text und Karte zusammenpassen, ob Figuren dort stehen, wo der Text sie nennt, und ob neue Bilder kommen,
      wenn Zeit vergeht. Victor (oder Victoria) wartet abends an der Stahlbrücke und ist nach dem Gespräch wirklich weg.
- [ ] N3552. **Akt 4 (0.4.21, nur Beta):** In der Hütte über Summit City siehst du Mama jetzt im Sessel sitzen.
      In der Arena stehen die Clubs nach der Szene auf der Tribüne.
- [ ] N3553. **„Was ist neu“ (0.4.21, nur Beta):** Unter „Über die App“ gibt es den Knopf „Was ist neu“ mit dem
      Entwurf für das nächste Update auf main, höchstens acht Sätze. Das Fenster selbst kommt erst beim Update.
- [ ] N3544. **Reisen zu dritt und Zug (0.4.20, nur Beta):** (1) Fahren Mama und Juno mit, steigen beide ein,
      kommen neben dir an oder verabschieden sich mit einem Satz. (2) In Cedar Creek fährt ein Zug nach
      Riverton, aber erst, wenn du einmal dort warst; Züge gibt es nur noch an Orten mit Gleisen, das letzte
      Stück nach Maple Falls fährt der Bus. (3) Nach Mamas Nein zu Ironwood zeigt der Pfeil auf Juno.
      (4) In Ironwood fahren nach Victors Einladung beide Haltestellen zuerst nach Silicon Bay, wie der Pfeil.
- [ ] N3545. **Winter (0.4.20, nur Beta):** Laubbäume sind auf allen Schneekarten kahl und haben sonst Laub.
      Schnee liegt nur auf den Dachflächen, mit weichem Rand. In Silicon Bay sind die Laubbäume immer kahl.
- [ ] N3546. **Figuren (0.4.20, nur Beta):** Zane, Rae, Kip, Ruben und der Junge aus dem Notzelt haben eigene
      Figuren passend zum Porträt. Zanes und Raes Gruppe bleibt am Platz, bis du alle drei besiegt hast; danach
      gehen sie gemeinsam hinaus und sind nachts zu Hause. Wer nach einer Partie geht, spricht erst zu Ende.
      Passanten laufen an den Seiten der Wege.
- [ ] N3547. **Fenster von innen, Ufer und Felsen (0.4.20, nur Beta):** Nachts sind die Fenster in den Räumen
      dunkel, auch die Glastür der Bahnhofshalle in Riverton. Die Ufer in Cedar Creek und im Zedernwald sind
      rund, und an Felskanten am Kartenrand gibt es keine hellen Blöcke mehr. Junos Haus heißt im Text jetzt
      „das Haus mit dem roten Dach“, passend zum Bild.
- [ ] N3548. **Abendlicht und Antippen (0.4.20, nur Beta):** (1) Auch die übrigen Häuser in Maple Falls und
      weitere Orte haben abends Licht. Wohnhäuser schalten es nach und nach ein und bis spätestens 23 Uhr aus,
      Läden und Häuser mit Innenraum leuchten nur, wenn drinnen jemand wach ist. (2) Auf langsamen Handys ist
      eine angetippte Figur nicht mehr gleich wieder abgewählt, im Spiel und in der Schach-App.
- [ ] N3549. **Kahn und Rays Revanche (0.4.20, nur Beta):** Der Kahn ab Riverton und ab Ironwood lässt sich jetzt
      nehmen. Bisher endete das Gespräch vor der Auswahl. Dasselbe galt für Rays Revanche im Entenschach
      (Sturmkeller zwischen Summit City und Crossroads).
- [ ] N3540. **Akt 1 mit frischem Spielstand (0.4.19, nur Beta):** Fang ein neues Spiel an und spiel bis zur
      Ankunft in Riverton. Achte besonders auf: (1) Drei neue Bilder, wenn Zeit vergeht: Schulvormittag, Abend
      mit Rucksack und Freitagmorgen vor der Fahrt nach Cedar Creek. (2) Niemand steht an zwei Orten zugleich
      oder verschwindet ohne Grund, besonders Mama, Juno, Coach Delgado und Sam. (3) Sprichst du Zwillinge, Mr.
      Dunmore, Mr. Kettering, Carla oder Mrs. Calloway noch einmal an, kommt eine kurze Zeile statt der ganzen
      Szene. (4) Spricht Ambrose über etwas, ist es im Bild. (5) Kinder sind abends ab 21 Uhr zu Hause.
      Nach dem Zeitsprung in den Oktober steht der Weg im Tagebuch unter „Was jetzt?“, dort gibt es keinen
      Pfeil. Bekannt und noch offen: Manche Passanten laufen noch durch
      andere Figuren.
- [ ] N3541. **Licht am Abend (0.4.19, nur Beta, dein Wunsch):** In Maple Falls leuchten Diner, dein Haus und
      die Schule nur, wenn drinnen jemand wach ist. Zedernpfad und Riesenbäume sind nachts dunkel, der Dachboden
      auch, und der Pavillon in Riverton folgt der Uhr. Weitere Häuser und Fenster von innen kommen später.
- [ ] N3542. **Kiefern und Pavillonwasser (0.4.19, nur Beta):** Beide Kiefernarten haben braune Stämme, das
      Wasser am Pavillon in Riverton hat die Farbe des Kanals.
- [ ] N3543. **Neue Webseite und Kurs „Erste Schritte“ (0.4.19, nur Beta):** Schau dir die Startseite an und
      fang in der App den Kurs „Erste Schritte“ an. Neu sind auch die Zeile mit der Aufgabe des Tages und die
      Erinnerung. Webseite und Kurs gehen nur zusammen auf die echte Seite; den Zeitpunkt nennst du.
- [ ] N3535. **Bus und Juno (0.4.18, nur Beta, deine Befunde vom 22.12.):** (1) Steigst du irgendwo
      in Bus oder Zug, gehen alle zur Tür, steigen sichtbar ein, und erst dann wird „Weiter“ frei,
      genau einmal. (2) Nach Akt 1 fährt Juno mit nach Hause und geht mit dir durch Cedar Creek und
      den Zedernwald bis Riverton. (3) Später holt sie dich am Rand des Parks von Maple Falls ein und
      verabschiedet sich dort wieder. In der Halle der Capital Arena bleiben Juno und Mama bis zum
      Abschied.
- [ ] N3536. **Runder Bereich statt durchsichtigem Haus, Probe (0.4.18, nur Beta, dein Wunsch):**
      Geh in Maple Falls hinter das rote Haus unten in der Wohnstraße und in Riverton hinter die
      Bäckerei. Nur ein weicher, runder Bereich um dich ist durchsichtig, das Haus bleibt stehen;
      Juno hat ihren eigenen. Läuft das Spiel dort flüssig? Gefällt es dir, bekommen es alle Häuser.
- [ ] N3537. **Furt im Zedernwald (0.4.18, nur Beta):** Die vier Trittsteine liegen im Wasser, ohne
      grüne Streifen daneben, und du kommst hinüber und zurück.
- [ ] N3538. **Briefe nach dem Epilog (0.4.18, nur Beta):** Hast du eine Person schon besucht, bevor
      du ihren Brief liest, bleibt die Aufgabe nicht mehr offen. Hing sie bei dir schon, löst sie
      sich beim Betreten der nächsten Karte.
- [ ] N3539. **Große Tiere in echter Größe (0.4.18, nur Beta, dein Wunsch):** Kühe, Pferde, Bisons,
      Pony, Hirsch, Reh, Robbe, Alligator, Delfin, Pelikan und Schwan. Gut zu sehen auf der Weide an
      der Landstraße und in Crossroads. Durch die hinteren Tiere einer Gruppe kannst du noch
      hindurchlaufen, und beim Ausweichen überlappen sie sich manchmal; beides ist in Arbeit.
- [ ] N3524. **Kleinigkeiten aus deinen Fotos vom 21.12. (0.4.11, nur Beta):** Am Kanalsteg
      liegt die Seilrolle ganz auf den Bohlen, an der Eisenbrücke Richtung Ironwood ist das weiße
      Stück unter dem Helden weg (es war ein Graffiti am Boden), der Blechfink hängt am Steinfuß
      der Brücke und lässt sich dort ansehen. Ins schwarze Tunnelloch im Bahndamm (und in die
      Felstunnel) kommt man nicht mehr. Über die Gleisbrücke in Cedar Creek laufen sichtbar
      Schienen. Das Banner „State Championship“ in Desert Springs und alle Lichterketten, Wimpel
      und Girlanden hängen vor Bänken und Figuren.
- [ ] N3523. **Porträts der Statisten (0.4.10, nur Beta):** Die zehn Statistentypen, die bisher
      ohne Bild sprachen (Bäckerin, Bürokraft, Einkäuferin, Gärtnerin, Handwerker, Lehrer, Oma mit
      Strickjacke, Opa mit Windjacke, Sportler, Tourist), zeigen im Gespräch jetzt das Porträt
      deiner Wahl. Bitte die beiden Stellen von deinen Fotos (Mann im Hemd, Farmerin) und ein oder
      zwei weitere Statisten ansprechen.
- [ ] N3521. **Fahrrad in der Größe des Helden (0.4.9, nur Beta):** Mit dem Helden und mit der
      Heldin aufs Rad steigen und wieder absteigen. Die Figur darf beim Aufsteigen nicht größer
      werden und auf dem Rad nicht größer wirken als die Heldin. Die abgesegneten PixelLab-Fahrbilder
      bleiben, sie werden nur passend verkleinert.
- [ ] N3522. **Zeitereignisse an passender Stelle (0.4.9, nur Beta):** Ereignisse, die nach einer
      Weile Spielzeit kommen (Anruf von Joe, Sam beim Angeln, Herbstbilder, Abend bei Juno), kommen
      nur noch an Orten, die zur Geschichte passen, und wer spricht, steht im Bild. Beim
      Kartenwechsel in den Wald kommt keine Szene „zu Hause bei Juno“ mehr. In Ghost Town nach dem
      Abschied kein Text mit Juno, an der Fähre nachts ein Hinweis statt des Fährmanns.
- [ ] N3520. **Statisten mit Wegen über mehrere Punkte (20.12.2026, Schach-Abenteuer):** Maple Falls
      morgens: Die Joggerin läuft eine Runde hinter den Gärten, die Schülerin geht zum Park und
      verschwindet. Capital Arena: Der Jogger läuft um den Park. Kanalweg: Die Radfahrerin fährt bis
      zur Brücke und ist weg. In Ironwood geht die Schülerin ins blaue Wohnhaus: Passt das Haus?
      Wirken die Wege natürlich?
- [ ] N3042. **Neue Bilder zu „Text gegen Bild“ (0.3.156):** Bitte ansehen, ob Bild und
      Text jetzt zusammenpassen: Fähre (Kajüte mit Brett, Steuerstand mit Glocke, Kombüse,
      Container mit Hilfsgütern), Felsbogen (Bank und Aussichtspunkt davor), Kantine Ironwood
      (Pokalregal mit Lücke, Stahlbrett), Pavillon Riverton (vier Steintische), Plattenladen
      (Wühlkiste, Plattenspieler), Serverraum (Lämpchen, Kartenleser), Kanalweg (Fabrikruine,
      roter Meilenstein, Schilf an der Bank), Brücke (vernageltes Wärterhaus), Barbier Ghost
      Town (Waschtisch, Frisierstuhl), Canyonpfad (Wanderschild „Desert Springs 4 mi“). Mama
      von hinten trägt jetzt eine dunklere Jacke und längeres Haar: Wirkt sie noch nackt?
      Vorgeprüft am 18.12.: Bildurteil; Dauertest textgegenstand grün; Mama von hinten: Haar länger,
      helle Jackenstellen nahe am Hautton (Vorschlag: dunkler).
      Neu am 18.12.: Mamas Jacke ist nach deiner Wahl B in Kamel dunkel umgefärbt, hinten mit
      Naht, damit sie von hinten nicht mehr hautfarben wirkt (alle Richtungen, Gehen, Sitzen).
- [ ] N3026. **Ein Brocken in jedem Ort, Karten in Herausforderungen (0.3.152):** Schon
      umgesetzt, Widerspruch genügt. In jedem Hauptort steht jetzt ein Bot 550 bis 765 Elo über
      dem Niveau des Orts: Luca (945) in Maple Falls vor dem Diner, Erika (886) in Cedar Creek,
      Johanna (1190) in Riverton, Samira (1457) in Lockport, Elias (1729) in Ironwood, Tanaka
      (2155) in Silicon Bay, Ole (2282) in Port Delacroix, Melek (2294) in Desert Springs, Opa
      Walter (2496) in Summit City. Jeder sagt, warum er hier ist (Ferien, Radtour, Luftkur …).
      Ambrose nennt sie „eine Nummer zu groß“ und rät zu Karten oder zum Wiederkommen. Ghost
      Town und Crossroads haben keinen, weil es keinen stärkeren Bot gibt. In Herausforderungen
      sind Karten jetzt erlaubt; eine eingesetzte Karte macht die Partie ungewertet wie
      Werkzeuge in der App (Münzen und Bilanz zählen). Frei geworden sind Plätze im Pinewood
      Camp, an den Felstürmen, an der Staubstraße, am Treidelpfad und in der Bahnhofshalle.
      Bitte prüfen: Luca in Maple Falls ansprechen. Ist die Warnung deutlich genug?
      Vorgeprüft am 18.12.: Ob die Warnung deutlich genug ist; alle neun Brocken stehen in ihren
      Orten, Warnung in 9 Fassungen.
- [ ] N3025. **Neue Innenräume durchgesehen (0.3.152):** Schon umgesetzt, Widerspruch genügt.
      Nach deinem Befund im Spielwarenladen habe ich alle 40 neuen Räume angesehen. In fast allen
      standen Stühle oder Hocker fern vom Tisch, Wirte und Schalterleute frei im Raum statt
      hinter Theke oder Schalter, kaputt wirkende Kisten, Supermarkt- und Bücherregale, wo Ware
      hingehört. Jetzt stehen Tische bei ihren Figuren, Stühle davor, Läden haben passende Ware
      (Kuchenvitrine, Auslagetisch, Warenregale, Fahrrad in der Werkstatt), acht neue Möbel kann
      man ansehen. Es fehlen noch Bilder, die ich bei Gemini bestellen würde: Spielzeug,
      Plattenspieler und Plattenkiste, Angelzubehör, Fernrohr auf Dreibein, benutzte Kaffeetasse,
      Schlüsselbrett und Tischklingel, Krebsreuse, Pegellatte, Hochdruckreiniger. Bitte prüfen:
      zwei, drei Räume ansehen (Spielwarenladen Riverton, Café Capital Arena, Kaffeeladen Port
      Delacroix). Soll ich die fehlenden Bilder bestellen?
      Vorgeprüft am 18.12.: Fotos im Spiel von Spielwarenladen, Café, Kaffeeladen
      (n3025_raeume_spiel.png) unauffällig; Gemini-Bestellung entscheidet du.
- [ ] N3022. **Musik: weniger Melancholie und Kampfmusik in Partien (0.3.149, Schach-Abenteuer):**
      Schon umgesetzt, Widerspruch genügt. Die Auswertung aller Stücke nach Tonart, Moll-Anteil
      und Tempo ergab zwei Familien, die auf vielen Karten lange laufen und am traurigsten sind:
      das Thema von Cedar Creek (d-Moll, Klavier allein, auf 9 Karten mit Zedernpfad, Zedernwald,
      Bahndamm, Bibliothek und Archiv) und Ironwood (f-Moll, tags und nachts auf je 8 Karten).
      Beide spielen jetzt dorisch: Die Melodie bleibt, aber der vierte Akkord ist Dur, und der
      seufzende Halbton vor dem Schluss ist weg. Dazu etwas schneller (Cedar Creek 66 auf 74,
      Ironwood 76 auf 84, Nacht und Wege entsprechend). Der Abend am Steg und das Finale behalten
      das alte Moll, weil dort die Stimmung gewollt ist. Riverton (Moll, aber schneller Swing) und
      Summit City (Dur, karg) blieben, sie wirkten in der Messung nicht traurig. Neu ist die
      Kampfmusik: Bisher lief in jeder Partie die Musik der Karte weiter, das Kampfthema kam nur
      vor vier Clubkämpfen unter dem Text. Jetzt spielt jede Partie das Kampfthema ihres Akts
      (Akt 1 Maple Falls in Moll, Akt 2 Riverton, Akt 3 Silicon Bay, Akt 4 Summit City), die
      Clubkämpfe ihr eigenes. Jeder Sieg legt wie bisher eine Stimme dazu. Ausnahmen: Übungen mit
      dem Reisebrett und die Partien mit eigener geplanter Musik (Halbfinale, Finale). Bitte
      anhören: eine Weile in Cedar Creek und in Ironwood herumlaufen, dann eine Partie gegen
      einen Herausforderer spielen. Ist die Kampfmusik zu laut, zu hektisch oder sollen ruhige
      Übungspartien sie auch bekommen?
      Vorgeprüft am 18.12.: Klang; kampfmusik.test und Musik-Dauertests grün.
- [ ] N3018. **Wagen, Gatter, Mietstall, Kesselhaus (0.3.145, Schach-Abenteuer, deine Notiz vom
      7.12.):** Schon umgesetzt, Widerspruch genügt. Leiterwagen und Viehgatter (Crossroads, Alte
      Minenstraße) sind von Hand neu gezeichnet, sauber statt verpixelt. Der Mietstall „LIVERY“ in
      Ghost Town zeigt jetzt das Dach von oben wie seine Nachbarn. In Ironwood stehen die zwei
      Schornsteine nicht mehr allein im Gras: Sie gehören jetzt zu einem kleinen Kesselhaus aus
      Ziegeln (dort brennt das Feuer, dessen Rauch sie abführen). Weil die Stadt sonst ein Gebäude
      zu wenig hätte, steht bei Gus' Beeten ein roter Gartenschuppen. Außerdem sind die kahlen
      Bäume, der Felsbogen und die Rampen in Farbe und Umriss näher an den übrigen Bildern. Bitte
      ansehen und sagen, ob es so passt.
      Vorgeprüft am 18.12.: Bildurteil; Kesselhaus, roter Schuppen, Viehgatter stehen in den Szenen.
- [ ] N3017. **Eigenes Profilbild (Schach-App, 0.3.144, dein Wunsch vom 7.12.):** Schon umgesetzt,
      Widerspruch genügt. Profil > „Name und Porträt“ > „Eigenes Bild“ > „Bild wählen“: Foto aus
      der Galerie oder Kamera. Im Fenster mit dem Finger schieben, mit „Größe“ vergrößern; oben
      siehst du es gleich in deinem Rahmen. „Speichern“. Ins Profil kommt nur der Ausschnitt
      (256 × 256, etwa 20 KB), er bleibt auf dem Gerät und steht in der Sicherungsdatei.
      Vorgeprüft: Zuschnitt, Speichern, Neuladen, falsche Datei, Fotos hell und dunkel. Offen nur
      am Handy: Klappt die Fotoauswahl (iPhone auch HEIC), und fühlt sich das Schieben gut an?
      Vorgeprüft am 18.12.: Fotoauswahl und HEIC nur am Handy; e2e Zuschnitt, Speichern, Neuladen,
      falsche Datei grün.
- [ ] N3015. **Deine Kartenbefunde vom 7.12. und PixelLab Mappe 20 (0.3.143, Schach-Abenteuer):**
      Schon umgesetzt, Widerspruch genügt. Alle 19 Punkte sind behoben. Bitte ansehen:
      Crossroads (Weg zur Straße, Parkstreifen vor dem Diner, Viehgatter), Ironwood (Gleis von Rand
      zu Rand mit Brücke über den Kanal und Bahnübergang, Schornsteine), Bahndamm Cedar–Riverton,
      Felsbogen-Brücke, Fähre (Deck neu geordnet), Turnhalle in Hochebene, Rampen im Steinbruch und
      an der Bergstraße, Bühne in der Arena, Felsbogen am Canyonrand, Ghost Town (zwölf neue
      Häuser), kahle Bäume im Süden, Werkhalle. Neu von PixelLab: Kinder mit Westen beim
      Lebendschach, das Kind am Fernrohr der Sternwarte, der Reiher (watet bis zur Mitte der
      Unterschenkel; etwa am Bach in Cedar Creek). Sag, wenn ein Bild oder eine Wassertiefe nicht
      passt.
      Vorgeprüft am 18.12.: Bildurteil; Dauertests zu Wasser, Proportionen, Gleisen im Volllauf
      grün.
- [ ] N3010. **Bot-Album (Wunsch des Autors 6.12.):** Schon umgesetzt, Widerspruch genügt. Profil > Karte
      „Bot-Album“: „N von 84 Bots besiegt“ und die zuletzt besiegten Porträts. „Album öffnen“: alle Bots wie in
      der Gegnerwahl, besiegte farbig mit „Erster Sieg: Datum“ und S · R · N, die anderen blass mit Stärke. Tipp
      auf einen Bot: großes Porträt, Satz, Bilanz je Zeitklasse, „Herausfordern“ öffnet Spielen mit ihm.
      Vorgeprüft: Oberflächentest, Fotos hell und dunkel. Offen nur: Gefällt dir das Album?
      Vorgeprüft am 18.12.: Gefallen; e2e Bot-Album grün.
- [ ] N3011. **Monatsturnier (Wunsch des Autors 6.12.):** Schon umgesetzt, Widerspruch genügt. Spielen >
      „Monatsturnier“ > Zeitklasse (die meistgespielte ist vorgewählt) > Anmelden: du und 5 Bots nahe deiner
      Wertung, jeder gegen jeden, 5 gewertete Partien mit festen Farben, Tabelle mit Sonneborn-Berger, Paarungen
      Runde für Runde. Platz 1 bringt das Abzeichen „Turniersieg“ und den Titel „Turniersieger“. Vorgeprüft:
      Auslosung, Bot-Ergebnisse, Tabelle, Monatswechsel, Oberflächentest. Offen nur: Spiel eine echte
      Turnierpartie zu Ende – fühlt es sich wie ein Turnier an?
      Vorgeprüft am 18.12.: Turniergefühl; e2e und Unit Monatsturnier grün.
- [ ] N3012. **Kapiteltest (Wunsch des Autors 6.12.):** Schon umgesetzt, Widerspruch genügt. Am Ende jedes
      Kapitels 1 bis 12 die Karte „Kapiteltest“: bis zu 10 Aufgaben nur aus dem Buch (Übungen, Taktik aus
      Abbildungen, Warum-Fragen), ein Versuch je Aufgabe, bestanden ab 80 %. Danach Haken am Kapitel, Doktorhut
      an der Lernpfad-Station, Titel „Prüfling“ (erster Test) und „Buchkenner“ (alle 12). Kapitel 0 hat bewusst
      keinen Test (nur eine Aufgabe mit Zug). Vorgeprüft: Ziehung, Bestehensgrenze, Oberflächentest in Kapitel 12. Offen nur: Sind die Aufgaben für dich eine faire Prüfung des Kapitels?
      Vorgeprüft am 18.12.: Fairness der Aufgaben; e2e Kapiteltest 12 grün.
- [ ] N3013. **Erinnerung an die Datensicherung (Wunsch des Autors 6.12.):** Schon umgesetzt, Widerspruch
      genügt. Wer etwas in der App gemacht und seit 4 Wochen nicht gesichert hat (frühestens 3 Tage nach dem
      ersten Start; Safari ohne Installation schon nach einer Woche), sieht oben auf Buch, Training, Spielen,
      Nachschlagen und Profil das Band „Deine Daten liegen nur auf diesem Gerät. Letzte Sicherung: vor …“ mit
      „Jetzt sichern“ (iPhone: Teilen-Menü, dort „In Dateien sichern“) und „Später“ (eine Woche Ruhe), nie in
      Partie oder Übung. Abstand in Einstellungen > Deine Daten: 2 Wochen, 4 Wochen, nie. Vorgeprüft:
      Fälligkeit, Später, Neuladen, Herunterladen. Offen nur am iPhone: Kommt das Teilen-Menü, und landet die
      Datei in „Dateien“?
      Vorgeprüft am 18.12.: Teilen-Menü am iPhone; e2e Erinnerung, Später, Neuladen, Jetzt sichern
      grün.
- [ ] N2994. **Kartenfunde vom 6.12. und Durchsicht aller Orte (Schach-Abenteuer):** Deine acht
      Funde sind behoben (Wasserfall, Reisebrett auf der Bank, Felsecke, Zaunecken, Finkenschild,
      Bootsschuppen Cedar Creek, Türen, Schaukelstuhl). Zwei Fragen: (1) Die Parkstraße in Maple
      Falls führt über eine Holzbrücke aus Planken; lieber eine Steinbrücke mit Gehwegen?
      (2) Die Durchsicht in Handygröße (Claude sieht jeden Bildschirmausschnitt an) lief in Maple
      Falls; für alle Orte wären es etwa 2300 Ausschnitte, rund 50 Stunden. Soll sie laufen?
      Stört dich die kleine Kerbe an der Felsecke im Park?
      **Antwort:** „N2994 ok“, „Steinbrücke“, „Durchsicht ja/nein“.
      Vorgeprüft am 18.12.: Die drei Fragen beantwortet nur du. Die Behebungen sind auf Fotos
      belegt: Wasserfall, Schaukelstuhl, Bootsschuppen mit Tür zum Land, Finkenzeichen als kleine
      Plakette.
- [ ] N2989. **Neue Bilder der Nachspiel-Abenteuer (0.3.130, Gemini):** Schon umgesetzt,
      Widerspruch genügt. Nach dem Abspann zu sehen: Porträts Caleb („Was hängt?“, Maple Falls)
      und Eli (Wärterhaus); Fundbilder im Tagebuch unter Sammlung (Rechenschieber, Siegelwachs,
      Tischset Nr. 1, Kreide, Novas Plakat); Dankschreiben im Museum Ironwood, Holzschild am Stein
      in Ghost Town, Heizlüfter und Novas Plakat im Kellerclub Silicon Bay. Gefällt dir jedes?
      **Antwort:** „N2989 ok“ oder Bild und was nicht passt.
      Vorgeprüft am 18.12.: „Gefällt dir jedes?“ ist Geschmack. Alle Bilder sind im Paket und an
      ihrem Platz (Bogen und Fotos).
- [ ] N2979. **Druckansicht (0.3.118, C):** Kapitel oder Taktik, „Drucken“, im Druckfenster
      des Handys als PDF sichern: Ist das PDF sauber? Vorgeprüft (6.12.): Vorschau, Druckmodus und
      PDF aus Chromium (A4) sauber, Lösungen am Ende, Mattbilder genannt.
      Vorgeprüft am 18.12.: Das Druckfenster des Handys gibt es nur am Gerät. Oberflächentest
      druckansicht grün.

- [ ] N2971. **Update und offline (0.3.112):** Mit geladenem Spiel und Englisch auf eine neue
      Fassung gehen, danach echter Flugmodus: Spiel (auch eine Partie mit Märchenfiguren) und
      Englisch funktionieren weiter. Vorgeprüft (6.12.): Update mit zwei Tabs (nur der Tab, in dem
      getippt wurde, lädt neu; der andere sagt „bitte neu laden“), Nachladen des englischen Pakets
      beim Update und Spielstart ohne Netz auf Englisch im Browser simuliert.
      Vorgeprüft am 18.12.: Ein echter Flugmodus geht nur am Gerät. Oberflächentests abenteuer-
      offline, abenteuer-update und offline-zusatz grün.
- [ ] N2900. **Chessfare als eigene Web-App einrichten und Adresse der Spielseite (Cloudflare,
      einmalig, etwa 10 Minuten; früher N2899):** (1) Cloudflare › Workers & Pages › „Create“ ›
      „Import a repository“ › dobili/SvGa_Public. (2) Project name „chessfare“, Production branch
      „beta“, Path „app“, Build command „npm ci && npm run build:chessfare“, Deploy command „npx
      wrangler deploy --config wrangler.chessfare.jsonc“; Builds anderer Zweige aus. (3) Unter
      Settings dieselben Variablen und Geheimnisse wie beim Worker „schach-von-grund-auf“
      eintragen, mit denselben Werten: für den Bau NODE_VERSION und GRAFIK_TOKEN, für den Worker
      TURNSTILE_SECRET, RESEND_KEY, MAIL_AN, MAIL_VON, BERICHT_SCHLUESSEL (soweit dort gesetzt).
      (4) Settings › „Domains & Routes“ › „Add“ › „Custom domain“:
      chessfare.schach-von-grund-auf.com. (5) Soll das Spiel noch nicht öffentlich sein: Zero
      Trust › Access › Application für diese Adresse, nur deine E-Mail (wie bei der Beta); vor dem
      Play Store wieder entfernen, sonst kommt die Android-App nicht durch. (6) Prüfen: Die Adresse
      zeigt eine Seite mit dem „C“ und „Spielen“; „Spielen“ startet das Titelbild von Chessfare.
      Am Handy „Zum Startbildschirm“: Name „Chessfare Beta“ (solange sie aus beta baut). Eigener
      Speicher: Spielstände der Beta sind dort nicht. Übertrag: in der Beta Profil › Einstellungen
      › „Deine Daten“ › Sicherung speichern; im Browser
      chessfare.schach-von-grund-auf.com/app/?fassung=voll öffnen, dort Profil › Einstellungen ›
      „Deine Daten“ › einspielen. Jeder Push auf beta aktualisiert die Spielseite wie die Beta.
      **Rückfrage zur Adresse:** chessfare.schach-von-grund-auf.com oder eine eigene Domain?
      Empfehlung: die Unteradresse; sie kostet nichts, ist sofort eingerichtet und braucht keine
      zweite Domainverwaltung. Schon umgesetzt: Spielseite und Android-App Chessfare zeigen
      darauf; Widerspruch genügt. Eine eigene Domain wie chessfare.de geht später (kaufen, bei
      Cloudflare eintragen, eine Zeile im Code). Aber jede Adresse ist für Browser und Handy eine
      eigene App mit eigenem Speicher; wer unter der alten installiert hat, müsste umziehen. Am
      besten festlegen, bevor echte Leser spielen.
      Vorgeprüft (5.12.): abenteuer-chessfare und Fassung „spiel“ (ohne Leiste, ohne „Zurück zur
      App“) grün. Einrichtung und Adresse nur durch dich.
      **Antwort:** „N2900 ok“ (oder was nicht klappt), zur Adresse „Unteradresse“ oder die Domain.
      Vorgeprüft am 18.12.: Der Punkt ist überholt: chessfare.com ist live, die Unteradresse leitet
      mit 301 auf chessfare.com, der Chessfare-Testbau zeigt auf chessfare.com, der Cloudflare-Bau
      „chessfare“ ist grün. Offen sind nur „Zum Startbildschirm“ und der Übertrag der Daten am
      Handy.
- [ ] N2903. **Zwei Android-Apps: ausprobieren und in den Play Store (3.12.2026, dein Wunsch;
      früher N2898 und N2895):** „Schach von Grund auf“ (Buch-App, das Spiel ist darin nirgends
      zu sehen) und „Chessfare“ (startet direkt im Schach-Abenteuer über Titelbild und Hauptmenü,
      ohne Leiste und ohne „Zurück zur App“; die Zurück-Taste schließt die App; Symbol: dein „C“
      aus Holzfeldern mit goldenem Bauern). Die Buch-App zeigt auf schach-von-grund-auf.com,
      Chessfare auf die eigene Spielseite (N2900); beide haben getrennte Spielstände. Beide sind
      „Trusted Web Activity“: eine kleine Android-Hülle, die die Web-App in Chrome ohne
      Adressleiste öffnet; neue Versionen kommen von selbst an, ohne neuen Upload. Schon umgesetzt,
      GitHub baut beide nebeneinander (Actions, „Android bauen“), Widerspruch genügt.
      **Ausprobieren:** Auf GitHub unter Actions › „Android bauen“ › letzter grüner Lauf ›
      Artifacts gibt es „android-buch-testinstallation“ und „android-spiel-testinstallation“. Zip
      am Handy laden, entpacken, die APK antippen, „Aus dieser Quelle zulassen“ erlauben,
      installieren. Die Buch-App öffnet schach-von-grund-auf.com ohne Spiel; Chessfare
      funktioniert erst, wenn die Spielseite eingerichtet ist (N2900). Oben steht vorerst eine
      schmale Adresszeile; die verschwindet erst mit dem Fingerabdruck aus dem Play Store. Ein
      neuer Testbau lässt sich erst nach dem Deinstallieren des alten installieren.
      **Play Store, deine Schritte, wenn du so weit bist:** (1) Play-Console-Konto anlegen (25
      US-Dollar, Ausweisprüfung; bei einem privaten Konto braucht jede App vor dem Start einen
      eigenen geschlossenen Test mit mindestens 12 Testern über 14 Tage). (2) Zwei Apps anlegen:
      „Schach von Grund auf“ und „Chessfare“, Deutsch. (3) Upload-Schlüssel auf deinem
      Rechner erzeugen (Java 17):
      `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`;
      Datei und Passwort an zwei getrennten sicheren Orten aufbewahren, nie ins Repository, nie in
      den Chat. (4) Das Artefakt „android-unsigniert“ aus Actions laden, das AAB signieren
      (`jarsigner -keystore upload.jks -signedjar schach-signiert.aab app-release.aab upload`), im
      internen Test hochladen, Play App Signing annehmen. (5) Je App die beiden
      SHA-256-Fingerabdrücke (App-Integrität, App-Signatur) an Claude schicken; sie sind
      öffentlich. Claude trägt sie ein, danach öffnet die App ohne Adressleiste. (6) Datenschutz:
      Claude ergänzt einen Satz zur Android-App. (7) Datensicherheit: keine Weitergabe; erhoben
      wird nur, was „Fehler melden“ freiwillig sendet. Kein Konto, keine Werbung, kein Standort.
      (8) Store-Eintrag: Kurzbeschreibung, Beschreibung, Symbol 512 × 512, Grafik 1024 × 500,
      zwei Bildschirmfotos vom Handy, Kategorie Lernen. (9) Inhaltseinstufung ausfüllen. (10) Zielgruppe
      eintragen.
      **Rückfrage:** Passen die Paketnamen com.schachvongrundauf.app (Buch-App) und
      com.schachvongrundauf.chessfare (Spiel-App)? Empfehlung: so lassen; nach der ersten
      Veröffentlichung sind sie nicht mehr änderbar.
      Vorgeprüft (5.12.): Nichts vorab prüfbar: Konto, Schlüssel und Paketnamen nur durch dich.
      **Antwort:** „N2903 ok“, was beim Ausprobieren auffällt, oder andere Paketnamen.
      Vorgeprüft am 18.12.: Konto, Schlüssel und Play Store macht nur du. Geprüft: Actions
      „Android bauen“ vom 14.12. grün, beide Testinstallationen da; die Paketnamen in den Manifesten
      sind com.schachvongrundauf.app (Start schach-von-grund-auf.com/app/?fassung=buch) und
      com.schachvongrundauf.chessfare (Start chessfare.com).
- [ ] N2896. **Reiter „Abenteuer“: wer sieht ihn? (27.11. und 3.12.2026; früher N2745):** Unten
      steht hinter „Spielen“ ein sechster Reiter „Abenteuer“ mit einer Landkarte. Alle sechs
      Wörter bleiben stehen; „Nachschlagen“ bekommt dafür etwas mehr Platz, die übrigen Spalten
      sind gleich breit (unter 300 Pixeln Breite nur Symbole). Bitte auf dem Handy prüfen: Ist
      alles lesbar, berührt sich nichts? Tippe auf „Abenteuer“: Das Spiel öffnet sich im Vollbild
      mit Startbild und Hauptmenü (ohne Paket zuerst „Spiel herunterladen“). Die Zurück-Taste,
      „Zurück zur App“ im Hauptmenü und im Menü ☰ führen zurück zu dem Bildschirm, von dem du
      kamst. Schon umgesetzt, Widerspruch genügt.
      **Rückfrage:** Der Reiter steht in jeder Fassung außer der Leserfassung (1.0), also auch in
      dem Bau, den main bei Cloudflare erzeugt. Kommt beta so nach main, sieht jeder Leser das
      Spiel, obwohl es bisher verborgen bleiben sollte. Empfehlung: verborgen lassen (Reiter nur
      auf deinem Gerät, wie die Testleiste), auch in der Leserfassung, bis Sensibilitätslesung und
      Lizenzfragen geklärt sind. Nicht schon umgesetzt, weil es die Veröffentlichung betrifft und
      du auf beta weiter testest.
      **Antwort:** „N2896 verborgen“ oder „N2896 sichtbar“ (dann auch in der Leserfassung, oder
      sag, wenn nur dort nicht).
      Vorgeprüft (5.12.): Oberflächentest grün (sechs Reiter mit Wort bei 320 px, bei 200 % nur
      Symbole, Hin und Zurück). Offen nur verborgen oder sichtbar.
      Vorgeprüft am 18.12.: Verborgen oder sichtbar entscheidet du. Oberflächentest
      abenteuer-reiter grün.
- [ ] N2647. **Schneller Start des Spiels:** Neues Spiel laden (unten der Reiter „Abenteuer“). Die
      Welt erscheint nach wenigen Sekunden, Maia (92 MB) und die Geräusche laden im Hintergrund
      weiter; „Spiel geladen“ steht erst da, wenn alles da ist, danach geht es auch offline. Im
      Spiel spielen alle Gegner menschlich mit Maia, egal was in den App-Einstellungen steht (ohne
      Netz startet ein schon geladenes Spiel auch ohne Maia). Bitte am Handy über Mobilfunk grob
      die Sekunden bis zur Welt stoppen (im Test: vorher 95 s, jetzt 11 s bei 10 Mbit/s). Eine
      Partie, die beginnt, bevor Maia fertig ist, spielt einmal ohne Maia (gemessen: höchstens
      etwas leichter, nie schwerer; bei normalem Netz ist Maia vor der ersten Partie auf dem
      Dachboden fertig). Wenn dir das nicht recht ist: „N2647: erste Partie wartet auf Maia“.
      Vorgeprüft (5.12.): Spiel lädt im Hintergrund, die Welt meldet „Spiel geladen“. Offen nur die
      Messung am Handy über Mobilfunk.
      **Rückmeldung:** „N2647 ok, 6 s“ oder eine Notiz.
      Vorgeprüft am 18.12.: Die Messung über Mobilfunk geht nur am Handy. Oberflächentest abenteuer-
      hintergrund grün.
- [ ] N2830. **Chessfare, Startbild und Schriftzug (28.11.2026):** Abenteuer in einem neuen Tab
      öffnen: Startbild (gut 9 s, Figuren ziehen vorbei, Panorama von Maple Falls bis zur Arena,
      am Ende blinkendes „Weiter“), Schriftzug mit goldenem Bauern, Brett und Weg aus Ahorn und
      Nussbaum. Ruckelt etwas, passen Tempo, Panorama und Schriftzug?
      **Antwort:** „N2830 ok“ oder was stört.
      Vorgeprüft am 18.12.: Ruckeln und Tempo am Gerät. Oberflächentest abenteuer-hauptmenue grün.
- [ ] N2878. **Erste Nacht (1.12.2026, 0.3.71):** Schon umgesetzt, Widerspruch genügt. Mama
      schickt dich ins Bett; die Nacht beginnt im Bett, nach „Bist du wach?“ steht der Held auf
      und geht zu Ambrose ans Fenster, zum Einschlafen liegt er wieder im Bett. Ablauf ist
      geprüft. Offen nur: Passt das Tempo, liegt die Figur gut im Bett?
      **Antwort:** „N2878 ok“ oder was stört.
      Vorgeprüft am 18.12.: Tempo und Liegen im Bett sind Geschmack. Komponententest bettszene grün.
- [ ] N2732. **Joystick und schräges Laufen (26.11.2026):** Im Park von Maple Falls schräg ziehen:
      Läuft der Held flüssig schräg, rennt er am Ring, rutscht er an Wänden entlang, folgt Juno
      (Weg nach Cedar Creek) ohne durch Ecken zu gehen? Fühlt sich „Joystick links“ (im Menü)
      richtig an? Automatisch geprüft: schräges Laufen und Blickrichtung.
      **Antwort:** „N2732 ok“ oder was stört.
      Vorgeprüft am 18.12.: Gefühl am Joystick. Oberflächentest abenteuer-joystick sowie
      Komponententests joystick und steuerrichtung grün.
- [ ] N2645. **Am iPhone (nur mit echtem Gerät prüfbar, mittel-2, 20.11.):** 1. Ton an, Spiel neu öffnen, als Allererstes mit dem Steuerkreuz laufen: Erklingt die Musik
      nach dem ersten Loslassen? 2. Während Musik läuft kurz eine andere App öffnen oder anrufen lassen, zurück, einmal
      tippen: Kommt die Musik wieder? 3. Im Dialog schnell zweimal auf „Weiter“, im Laden zweimal auf eine Ware: Die Seite darf
      sich nicht vergrößern. 4. Hochkant in einer Partie: Liegen Partiemoment und obere Sprechblase ganz unter der
      Statusleiste (nicht hinter Notch oder Dynamic Island)? 5. Quer, Handy in beide Richtungen gedreht: Steuerkreuz, Aktionsknopf, Blasen und Knöpfe
      frei von der Kamera-Aussparung? 6. Im Browser (nicht als App): Bleibt das Steuerkreuz im Bild, wenn Safari die Leiste ein-
      und ausblendet? 7. Daumen auf ▼, auf ▶ gleiten, dann vom Rand ins Kontrollzentrum wischen: Bleibt der Held
      danach stehen? 8. Langer Druck auf Steuerkreuz und Dialogtext: kein Markieren, kein Kopiermenü, keine Lupe. 9. Name des Helden eingeben: Springt die Seite größer? Verdeckt die Tastatur das Feld? 10. Quer in der Partie: Porträts oben und in den Blasen scharf und richtig gesetzt? 11. Die Musik läuft an der Naht der Schleife ohne Klicken weiter, der Wasserfall rauscht ohne Bruch, und nach einer Erinnerung (Archiv in Cedar Creek) hört die Musik auf, statt sich zu wiederholen (früher N2631). 12. Langer Druck auf die Pfeiltasten: kein markierter Text, kein Menü mit Kopieren oder
      Ausschneiden (früher N2638.1).
      **Rückmeldung:** „N2645 ok“ oder die Nummern, die nicht passen, etwa „N2645.4: Blase hinter
      der Insel“.
      Vorgeprüft (5.12.): In Chromium grün: kein Doppeltipp-Zoom, kein Markieren, Welt rollt nicht.
      Safari, Notch und Kontrollzentrum nur am echten iPhone.
      Vorgeprüft am 18.12.: Nur am echten iPhone (Safari, Notch, Kontrollzentrum, Ton).
      Oberflächentests abenteuer-ios und abenteuer-doppeltipp grün.
- [ ] N2743. **Schnellerer Kartenwechsel, ein Spiel für die ganze Oberwelt (27.11.2026):** Beim
      Wechsel von Karte zu Karte wird nicht mehr das ganze Spiel neu aufgebaut, nur die Karte;
      Figuren, Kacheln und Bilder, die schon da waren, bleiben geladen. Am Rechner war die neue
      Karte etwa doppelt so schnell da (gedrosselt wie ein schwaches Handy 1,8 s → 0,8 s), und der
      Held läuft sofort flüssig. Bitte auf dem iPhone in Maple Falls ein paar Mal Haus, Park und
      Clubraum wechseln, dann eine Partie spielen und zurück in die Stadt: Kommt jede Karte schnell
      und richtig (Hintergrund, Figuren, Winterfarben), stockt oder flackert etwas, oder bleibt ein
      Bild der alten Karte stehen? Nach längerem Spielen (eine halbe Stunde) bitte darauf achten,
      ob Safari die Seite neu lädt (Speicher).
      Gleich nach jedem Wechsel loslaufen: Der Held läuft sofort in normalem Tempo, auch wenn das erste Bild kurz hakt (früher N2733).
      Vorgeprüft (5.12.): Schnelles Reisen zwischen Karten im Test grün. Offen Gefühl und Speicher
      am iPhone.
      **Antwort:** „N2743 ok“ oder welche Karte falsch oder langsam kam.
      Vorgeprüft am 18.12.: Speicher und Gefühl am iPhone. Oberflächentest abenteuer-kartenwechsel
      grün. Messlauf (ABENTEUER_KARTENWECHSEL): Laufen 56 bis 60 Bilder/s auch bei 4× Drosselung,
      Gegnerzug 56 bis 61/s; der Hauswechsel braucht ohne Steuerkreuz 3,9 bis 4,2 s, bei 1× wie bei
      4× gleich. Das ist also die feste Anzeige von Ortskachel und Ankunft, keine Rechenzeit. Reisen
      kamen im Lauf nicht zustande (Reiseknopf nicht erreicht).
- [ ] N2897. **Vor und hinter Häusern (0.3.85):** Nebenbei beim Spielen melden: Läufst du durch
      eine Wand, bleibst du vor etwas Begehbarem hängen, oder steht der Held sichtbar falsch vor
      oder hinter einem Haus, Dach, Zaun oder Turm? Ort und Haus genügen.
      **Antwort:** „N2897 ok“ oder Ort und Haus.
      Vorgeprüft am 18.12.: Läuft nebenbei beim Spielen. Werkzeuge konturkollision_tiefe,
      kronenhoehe, wandobjekte und aufrecht ohne Befund; auf 42 Fotos stand kein Held sichtbar
      falsch vor oder hinter einem Haus.
- [ ] N2657. **Schwierigkeit ab Akt 3 strenger:** Gemessen über alle Clubchefs mit Lesern von 800,
      1200 und 1600 Punkten: Akt 1 und 2 passten, ab Akt 3 waren die Gegner zu leicht (Miss Odile,
      Mira und Ward so leicht wie Club 3 und 4, das Halbfinale leichter als Victor in Akt 4). Jetzt
      wird es bis zum Finale stetig schwerer: Odile und Mira spielen das Endspiel nicht mehr
      schwächer, Ward und Kade (Halbfinale) spielen ein stärkeres Mittelspiel; Wards schwache
      Eröffnung bleibt. Ein Leser mit 800 schafft Ward und das Finale mit Hilfen trotzdem: gemessen
      im dritten Versuch 35 Prozent bei Ward (Springervorgabe, Ward nach der Studiennacht) und 22
      Prozent im Finale. Das Finale bleibt bei deiner Wertung + 700 (die Werte der Bronze-Liga, die
      Ligen kommen erst mit Staffel 2). Schon umgesetzt, Widerspruch genügt.
      Vorgeprüft (5.12.): Nichts Neues; die Schwierigkeit beurteilst nur du.
      **Rückmeldung:** „N2657 ok“ oder eine Notiz, etwa „N2657: Mira zu schwer“.
      Vorgeprüft am 18.12.: Die Schwierigkeit beurteilt nur du. Keinen neuen Messlauf
      gemacht.

### Spiel: Start, Hauptmenü und Spielstände

- [ ] N2843. **Musik bei Startbild und Hauptmenü (28.11.2026, Ton):** Unter Startbild, Hauptmenü
      und der Wahl für ein neues Spiel läuft das Titelstück (57 s, Schleife): erst gezupfte
      Gitarre, nach gut 6 s das Thema von Maple Falls, dann Ambroses vier Töne, zum Schluss das
      Glockenspiel. Beim Übergang ins Hauptmenü läuft es weiter, bei „Fortsetzen“, „Laden“ oder
      „Spielen“ blendet es in 1 s aus. Der Test dazu ist grün, nur der Klang ist offen. Bitte
      zweimal starten (Reiter „Abenteuer“ und nach dem Schließen der App): Passt das Stück, setzt
      es zur rechten Zeit ein, ist der Übergang ins Spiel weich?
      **Antwort:** „N2843 ok“ oder was stört (anderes Stück, lauter, leiser).
      Vorgeprüft am 18.12.: Klang; e2e „Titelmusik unter Startbild und Hauptmenü“ grün.

### Spiel: überall, nebenbei beim Durchspielen

- [ ] N2864. **Knöpfe oben links mit dem Daumen (30.11.2026, iPhone):** ☰, 📖 und der Sonnenstand
      stehen oben links, die Münzen oben rechts; Licht und Satz beim Tipp auf die Sonne sind
      geprüft. Offen nur am Gerät: Triffst du ☰, 📖, ♞ Übungspartie und 🎫 Reisen hoch und quer
      gut mit dem Daumen, sind sie groß genug und liegen sie frei von der runden Ecke? Dazu
      gern „heller“ oder „dunkler“ zum Abendlicht.
      **Antwort:** „N2864 ok“ oder was stört.
      Vorgeprüft am 18.12.: Daumen, runde Ecke und Abendlicht lassen sich nur am iPhone beurteilen.
      Geprüft: Oberflächentests leistenknoepfe und knopffenster grün (hoch und quer, gleich hoch, im
      Dialog keine fremden Knöpfe).
- [ ] N2643. **Kamera beim Laufen (Gerät):** Auf großen Karten eilt der Ausschnitt beim Laufen
      etwas voraus und gleitet beim Stehenbleiben zurück, ohne Ruckeln. Die Blitzwertung ist
      geprüft. Wirkt die Kamera auf dem Handy unruhig, schalte ich das Vorauseilen ab.
      **Antwort:** „N2643 ok“ oder „N2643: Kamera lieber fest“.
      Vorgeprüft am 18.12.: Ob die Kamera unruhig wirkt, ist ein Gefühl am Gerät. Gemessen: Unruhe
      beim Laufen im Mittel 0,01 px, höchstens 0,18 px; Kamera-Komponententests grün.
- [ ] N2867. **Porträts von Victoria, Ada und Greta (6.12.2026, Bildwunsch):** Alle Porträts wurden
      mit ihren Spielfiguren verglichen, fast alle passen. Drei weichen ab: Victoria (Rivalin) hat
      im Porträt einen blonden Pferdeschwanz, als Spielfigur silbergraues Haar; Ada hat im Porträt
      kupferrotes Haar, als Figur einen grauen Dutt; Greta wirkt im Porträt älter als die Figur.
      Ein Umfärben des Victoria-Porträts sah unsauber aus. Soll das Porträt neu gemalt werden
      (passend zur Figur) oder die Figur zum Porträt?
      **Antwort:** „N2867: Porträts neu“ oder „N2867: Figuren neu“ oder „N2867 so lassen“.
      Vorgeprüft am 18.12.: Entscheidung von dir. Der Vergleichsbogen zeigt alle drei
      Abweichungen unverändert (Victoria blond/silbergrau, Ada kupferrot/grauer Dutt, Greta älter).
- [ ] N2701. **Tiere in Bewegung (Gerät):** Die Gehbilder der Tiere laufen jetzt passend zum Tempo
      schneller, damit sie nicht rutschen. Standorte und die Tageszeit nach dem Neuladen sind
      geprüft. Offen nur der bewegte Eindruck: Rutschen Kuh, Hund oder Waschbär noch, wirkt das
      schnellere Gehen hektisch?
      **Antwort:** „N2701 ok“ oder Tier und was stört.
      Vorgeprüft am 18.12.: Der bewegte Eindruck lässt sich nur am Gerät sehen. Geprüft: Tiertests
      (Komponenten und Oberfläche) grün.
- [ ] N2832. **Bretter nach Atmosphäre am Ort (28.11.2026, Geschmack):** Orte mit eigener Stimmung
      haben ein eigenes Brett: Lockport Kreidetafel (grün), Sternwarte Sternenhimmel (Nachtblau,
      Silberfiguren), Goldmine Grubenlampe (Ocker, Messing), Crossroads Resopal (Mint und Creme),
      Pinewood Rotholz, Bayou Zypresse (graugrün mit Moos), Kürbishof Scheune (Scheunenrot und
      Kalkweiß); auf Wegen „Ahorn & Nussbaum“ wie das Holzbrett der App. Kontrast von Feldern,
      Figuren, letztem Zug und Pfeilen ist für jedes Brett geprüft. Bitte an zwei oder drei Orten
      spielen (etwa Lockport, Sternwarte, Crossroads) und einmal an einem Weg: Passt das Brett zum Ort?
      **Antwort:** „N2832 ok“ oder Ort und was stört.
      Vorgeprüft am 18.12.: Geschmack. Geprüft: Kontrasttest brettstile grün.
- [ ] N2692. **Musik und Geräusche aller Akte (Ton):** Die Lautheit aller 39 Stücke ist gemessen
      (etwa −18 bis −22 LUFS, keine Ausreißer). Offen nur das Hören: (1) Klingt etwas platt
      gedrückt? (2) Akt 1 und 2: Maple Falls, Cedar Creek, Riverton, Ironwood, Clubkämpfe; passen
      die Köpfe von Riverton (C Es G As, G Es C) und Ironwood (F As C, Des C)? (3) Akt 3: Erkennst
      du in Port Delacroix Miss Odiles Lied und in Desert Springs Miras reine Quarte? (4) Akt 4:
      Erkennst du in Crossroads, Lagerfeuer und Abspann die Köpfe aller Orte? (5) In Maple Falls
      drei Minuten stehen: eine Runde nur Begleitung, gleich laut; im Diner an der Jukebox wird die
      dritte Spur lauter. (6) Im Park von Maple Falls zum Wasserfall gehen: Rauschen erst leise,
      dann gleichmäßig lauter; ist der Grundpegel 12 dB unter der Musik gut? Alt gegen neu im
      privaten Repository unter hoerprobe/akt1 bis akt4.
      **Antwort:** „N2692 ok“ oder Unterpunkt mit Notiz, etwa „N2692.3: Odiles Lied nicht erkannt“.
      Vorgeprüft am 18.12.: Hören. Geprüft: Oberflächentest musikspuren grün. Nebenbefund: Der Test
      partiemusik ist rot (siehe unten).

### Spiel, Akt 1: Maple Falls (Einzug, Haus, Park, Club)

- [ ] N3487. **Ambrose erklärt die Regeln (16.12.2026, Schach-Abenteuer, dein Wunsch „Wer die
      Regeln nicht kennt, soll trotzdem spielen können“):** Schon umgesetzt, Widerspruch genügt.
      Fang ein neues Spiel an (Hauptmenü › Neues Spiel) und geh auf den Dachboden. Wenn Ambrose
      erwacht ist, fragt er zuerst: „Kennst du die Regeln? Weißt du, wie die Figuren ziehen?“ mit den
      Antworten „Ja.“, „Ein bisschen.“, „Nein.“. 1. Wähle **„Nein.“**: Neben dem alten Brett erscheint ein Brett aus Licht, und ein Menü: „Wie
      ziehen die Figuren?“ (dann jede Figur einzeln oder „Alle der Reihe nach“), „Was ist das
      Ziel?“ (Schach, Schachmatt, Patt), „Was ist die Rochade?“, „Was ist en passant?“ und „Das
      reicht, lass uns weitermachen.“ Geh jede Erklärung durch: Zu jeder Zeile zeigt das Brett die
      Stellung. Erst erscheinen Punkte auf den Feldern, auf die die Figur ziehen darf, mit der
      nächsten Zeile gleitet sie sichtbar auf ihr Feld (beim Bauern auch Doppelschritt, Schlagen
      und Umwandlung, bei der Rochade König und Turm, bei en passant verschwindet der geschlagene
      Bauer). Beim Matt sieht man den König, der nicht mehr wegkann (rot markiert). 2. Nach „Das reicht“ fragt er: „Willst du es selbst versuchen?“ Mit „Lieber gleich spielen.“
      geht es direkt zur ersten Partie; deine Startstärke ist dann 400 (bei „Ein bisschen.“ 500). 3. Neues Spiel mit **„Ja.“**: Ambrose fragt nach Rochade und en passant (bei „Nein“ erklärt er
      sie am Brett), dann wie bisher nach deinen Gegnern und lässt dich zwei Matt-Aufgaben lösen. 4. Später kannst du ihn im Gespräch auf dem Dachboden oder am Brett im Zimmer jederzeit mit
      „Erklär mir die Regeln noch mal.“ fragen; im Neuen Spiel+ gibt es beim Wiedersehen „Erklär
      mir erst die Regeln.“.
      Prüfe: Sind die Erklärungen für ein Kind verständlich und kurz genug? Stimmt jede Bewegung
      auf dem Brett zum Satz? **Antwort:** „N3487 ok“ oder Unterpunkt mit Notiz, etwa „N3487.1:
      Springer zu schnell“.
      Vorgeprüft am 18.12.: Ob es für ein Kind verständlich ist, muss du beurteilen;
      selbsteinschaetzung.test grün (Ja / Ein bisschen / Nein, Startstärke 400/500), alle 13 Regel-
      Bretter schachlich geprüft (brettbeispiel 0).

- [ ] N2616. **Coach Delgado wird überheblich:** Verlierst du zweimal gegen Coach Delgado, steht in
      der dritten Partie unter dem Brett „Coach Delgado ist überheblich geworden.“ Er macht dann
      etwa ein Drittel mehr Fehler. Merkst du, dass er lockerer spielt?
      **Antwort:** „N2616 ok“ oder „N2616: kaum zu merken“.
      Vorgeprüft am 18.12.: Ob du lockerer spielt, ist Spielgefühl; der Hinweis kommt schon nach der
      ersten Niederlage (Faktor 1,15), nach zwei steht du bei 1,30.
- [ ] N2721. **Ambrose bespricht deine Partien: stimmt es am Brett? (25. und 26.11.2026):** (1)
      Nach dem Ende von Akt 1 eine Partie mit einem Fehler besprechen und am Brett prüfen, ob
      stimmt, was Ambrose sagt: welche Figur auf welchem Feld hing oder was gedroht war, was es
      gekostet hat (immer als Figur, nie in Bauern), wie es vorher stand und beim brillanten Zug,
      welche Figur geopfert wurde. (2) Eine Aufgabenrunde bei einem Lehrer (etwa Sam) und danach
      zwei Partien mit einem ähnlichen Fehler: In der zweiten Besprechung sagt Ambrose höchstens
      zweimal Sätze wie „Genau das war Thema bei Sam.“ und erzählt höchstens eine kurze Geschichte
      aus seiner Zeit.
      **Antwort:** „N2721 ok“ oder jeden Satz, der nicht zum Brett passt, mit Zug.
      Vorgeprüft am 18.12.: Ob die Sätze zu seiner Partie passen, sieht nur du am Brett; die
      Besprechungstests in vitest sind grün.

### Spiel, Akt 2: Riverton, Kanalweg, Ironwood

- [ ] N2655. **Akt 2, Schwierigkeit:** Sperre im Zedernwald (Benji vom Testteam, Vorteil
      herausarbeiten in 10 Zügen; nach dem dritten Fehlversuch lassen sie dich durch). Ist sie zu
      schwer? Dann senkt Claude zuerst die Stärke, nicht die Versuche.
      **Rückmeldung:** „N2655 ok“ oder „N2655: Benji zu stark“.
      Vorgeprüft am 18.12.: Ob es zu schwer ist, ist Spielgefühl; Benji (wegCedarRiverton.testteam)
      lässt nach dem dritten Fehlversuch durch (begegnungen.json).

### Spiel, Akt 3: Silicon Bay, Port Delacroix, Desert Springs

- [ ] N2656. **Akt 3, Schwierigkeit:** Sperre vor der Glasbrücke (Imani, Russisch vorgegeben, dann
      Vorteil in 12 Zügen) und der Schiffskoch auf der Fähre (Endspiel Remis halten): zu schwer?
      **Rückmeldung:** „N2656 ok“ oder eine Notiz.
      Vorgeprüft am 18.12.: Schwierigkeit ist dein Urteil.
- [ ] N2811. **Silicon Bay, Port Delacroix, Desert Springs, Rest (27.11.2026):** Das meiste hat
      Claude im Spiel angesehen. Offen: im neuen Musikhaus das Regal mit Brettern und Uhren, die
      Instrumente an der Wand (statt des zweiten Fensters, Claude empfiehlt so zu lassen,
      Widerspruch genügt) und der Hocker; der Platz im Südosten von Silicon Bay (Sitzinseln,
      Infostelen, Fahrradständer); im Antiquariat Bahnhofsuhr und Wartebank.
      **Antwort:** „N2811 ok“, „Fenster zurück“ oder Ort und was stört.
      Vorgeprüft am 18.12.: Geschmack; im Spiel gesehen: Antiquariat mit Wartebank und Uhr,
      Musikhaus mit Hocker (bogen_d).
- [ ] N3480. **Akt 3, neue Musik ohne Hörprobe (15.12.2026, Schach-Abenteuer):** Schon eingebaut,
      Widerspruch genügt. Wie bei Akt 1 und 2 hat Akt 3 einen eigenen Klang, deutlich anders als
      Akt 2 (Blech, Polka, Marsch) und Akt 1 (Walzer, 6/8, Flöte). Neu vertont: Silicon Bay (Stadt,
      Nacht, Akademie, Clubkampf) im 5/4-Takt mit FM-Piano, die ♯4 liegt oben; der Bus nach
      Silicon Bay als Bossa nova; Port Delacroix als Second Line aus New Orleans mit Kneipenklavier
      und Tuba, nachts als Ballade mit Violinen, innen als Calypso mit Orgel; die Fähre als
      Barkarole mit Cello und Schiffsglocke; Desert Springs als Western mit Hufschlag und E-Gitarre,
      nachts ein Cowboy-Walzer mit Bratschen, innen Boom-Chick mit Fagott; der Clubkampf in Desert
      Springs im 5/4; der Wüstenzug in Moll; dazu Rosies Wagen als Calypso und Miss Odiles Tanz als
      Second Line. Hör beim Durchspielen: Erkennst du die Köpfe der Orte noch? Wird dir etwas auf
      Dauer zu viel (5/4, Hufschlag)? Klingt irgendwo etwas zu traurig, wo man länger bleibt?
      **Antwort:** „N3480 ok“ oder Ort und was stört.
      Vorgeprüft am 18.12.: Hören; geprüft: alle Stücke von Akt 3 liegen im Paket.

### Spiel, Akt 4: Summit City bis Capital Arena

- [ ] N3482. **Ghost Town: keine Musik, aber Wind (15.12.2026, Schach-Abenteuer, dein Befund „In
      Ghost Town keine Musik mehr“):** Schon umgesetzt, Widerspruch genügt. Ghost Town bleibt mit
      Absicht ohne Musik (so will es die Geschichte), war aber ganz still. Jetzt hörst du draußen
      Wind in den Brettern, eine schlagende Tür und den rollenden Busch, nachts dazu Grillen; im
      Saloon Wind durchs Dach und Stimmen hinter der Wand; in den übrigen Häusern leisen Wind. Dazu
      bekamen 23 weitere stille Karten die Musik ihres Orts oder ein Geräusch (etwa Steinbruch,
      Sternwarte, Pelikaninsel, Jahrmarkt, die Läden in Silicon Bay). Hör hin: Ist Ghost Town so
      richtig leer und unheimlich? **Antwort:** „N3482 ok“, „Ghost Town mit Musik“ oder Ort und was
      stört.
      Vorgeprüft am 18.12.: Hören; geprüft: Ghost Town ohne Musik, Wind draußen (Tag und Nacht),
      Saloon und Häuser mit Geräusch, Test kartenton grün.
- [ ] N3485. **Keine Hauptfigur als Passant, Juno sitzt kleiner (18.12.2026, deine Befunde B10 und
      B14):** Schon umgesetzt, Widerspruch genügt. Statisten tragen nie mehr das Bild einer Figur, die
      selbst spricht (vorher etwa die Mutter, der Kapitän, der Kellner als Passanten). Wer am Boden
      sitzt, ist höchstens drei Viertel so hoch wie im Stehen; Juno im Finale ist jetzt deutlich
      kleiner als der stehende Held. Kinder auf Stühlen sind etwas kleiner geworden. Schau im Finale
      und auf belebten Plätzen: Passt es? **Antwort:** „N3485 ok“ oder Ort und was stört.
      Vorgeprüft am 18.12.: Urteil über Größen im Finale; Juno sitzend im Finale nicht erreicht.
- [ ] N3483. **Startstärke für Leser, die die Regeln nicht kennen (16.12.2026, Schach-Abenteuer,
      dein Nachtrag zur Regelerklärung):** Schon umgesetzt, Widerspruch genügt. Sagt der Leser bei
      Ambrose auf dem Dachboden, er kenne die Regeln gar nicht, startet er mit 400 statt mit dem
      bisher schwächsten Wert der Selbsteinschätzung; „ein bisschen“ ergibt 500. Tiefer geht es
      nicht sinnvoll: Unter 400 spielt die Engine nicht mehr erkennbar schwächer, und Gegner mit
      Abschlag (Zane, Juno) stehen dann schon an der untersten Stufe. Die Frage im Dialog schreibt
      die Sitzung, die Ambroses Regelerklärung baut. Probier es mit einem neuen Spielstand: Sind
      Zane, Juno und Ambroses erste Partie für jemanden, der gerade die Gangart lernt, schaffbar?
      **Antwort:** „N3483 ok“, „tiefer“ oder „höher“ mit Gegner.
      Vorgeprüft am 18.12.: Schwierigkeit; geprüft: 400 und 500 in selbsteinschaetzung.ts
      (`schaetzeEinsteiger`).
- [ ] N2658. **Akt 4, Schwierigkeit:** Sperre am Diner vor der Bergstraße (Zoe, Endspiel mit einem
      Bauern mehr gewinnen, Remis zählt als Fehlversuch): zu schwer?
      **Rückmeldung:** „N2658 ok“ oder eine Notiz.
      Vorgeprüft am 18.12.: Schwierigkeit ist dein Urteil.
- [ ] N2715. **Schach960 auf dem Handy:** Bei Mabel vor dem Musikhaus in Port Delacroix oder am
      Varianten-Tisch in Crossroads Schach960 spielen und rochieren: erst den König, dann den
      eigenen Turm antippen. Klappt das?
      **Antwort:** „N2715 ok“ oder was nicht klappt.
      Vorgeprüft am 18.12.: Antippen auf dem Handy; geprüft: Test „rochiert im Schach960 als König
      auf Turm“ grün.

### Spiel: iPhone, Querformat, Dunkelmodus und Bedienung

- [ ] N2740. **Brett in Safari (26.11.2026, iPhone):** Auf dem iPhone in Safari (nicht als
      installierte App) eine Partie beginnen und den ersten Zug machen: Das Brett soll vom ersten
      Zug an stillstehen, ohne nach oben zu springen.
      **Antwort:** „N2740 ok“ oder was springt oder stockt.
      Vorgeprüft am 18.12.: Nur iPhone Safari; abenteuer-brettruhe in Chromium grün.

### App: Website, erster Start und Rundgang

- [ ] N3043. **Drei Webseiten (8.12.2026):** Die Adressen sind eingerichtet (22.12.).
      Auf dem Handy nacheinander öffnen:
      chessfare.com: Logo, ein Satz, „Bald bei Google Play“, Geschichte, Merkmale, Fotos aus dem
      Spiel, das Buch mit Thalia, Amazon und ISBN (kein Link auf schach-von-grund-auf.com), „Für
      Eltern und Lehrkräfte“, ganz unten „Jetzt schon spielen“; oben „English“ wechselt auf
      chessfare.com/en/.
      chess-from-the-ground-up.com: englische Buchseite mit englischem Cover, bei den Shops
      Platzhalter („link to follow“), Vorzüge von App und Spiel mit Fotos; „Open the app“ startet
      die App auf Englisch.
      schach-von-grund-auf.com: nach den Shops neu „Was die App kann“ und „Chessfare: das
      Schach-Abenteuer in der App“ mit Fotos, oben „English“.
      Stimmen Texte und Reihenfolge? Gibt es einen Satz, den du anders willst?
      Vorgeprüft am 18.12.: Alle drei Seiten antworten, Gliederung, „Bald bei Google Play“, Thalia,
      Amazon, ISBN, /en/ und Cover sind da; den Wortlaut beurteilst du.
- [ ] N2156. **Website, Shops:** Fehlt auf schach-von-grund-auf.com neben „bei Thalia“ und „bei
      Amazon“ ein Shop (etwa der Verlag)? Vorgeprüft: Links, ISBN, Lizenzen-Link, Wortlaut im
      Impressum (GPL „oder jeder späteren Version“) und Absatz zum Teilen im Datenschutz.
      Vorgeprüft am 18.12.: Amazon antwortet, Thalia sperrt Programme (die Seite selbst ist in
      Ordnung); Impressum und Datenschutz-Absatz zum Teilen sind da. Ob ein Shop fehlt, entscheidest
      du.
- [ ] N924. **Querformat in der installierten App (Android):** Dreht sich die installierte App
      mit dem Handy, und erscheint quer das Brett links? (Notfalls die App neu installieren.)
      Vorgeprüft: Das Manifest erlaubt jede Ausrichtung.
      Vorgeprüft am 18.12.: Quer liegt das Brett links, das Manifest erlaubt jede Drehung; das
      Drehen der installierten App siehst nur du am Android-Gerät.

### App: Training und Trainer

„Training“ (unten in der Leiste) und die Gesamt-Checkliste (Nachschlagen) sind nach deinen
Entwürfen C2 und D1 neu gebaut. Alle Trainer mit Runden beginnen mit derselben Startkarte (Entwurf
G1): oben ein kleines Beispielbrett mit einem Satz, darunter „Deine Runde“ als antippbare Zeilen
mit den Werten der letzten Runde, ein großer Knopf „Runde starten“, weitere Modi als kleinere
Knöpfe; die frühere Beschreibung steht hinter „So funktioniert dieser Trainer“. Hell und dunkel
ansehen.

- [ ] N2141. **Ton beim Üben:** Mit Ton an: Ist der helle Ton ab der dritten richtigen Antwort
      (jedes Mal einen Halbton höher, bis eine Oktave) angenehm oder zu viel? Vorgeprüft: Schild
      „3 in Folge“ gut sichtbar und unaufdringlich, Rekordmeldung höchstens einmal am Tag.
      Vorgeprüft am 18.12.: Ob der Ton angenehm ist, lässt sich nur hören; Schild und Logik sind
      vorgeprüft.

### App: Spielen und Auswertung

„Spielen“ ist nach deinem Entwurf J3 „Schnell eine Partie“ neu gebaut (oben ein Vorschlag mit
großem Knopf „Spielen“, darunter Rivale, Spielstärke, vier Kacheln und „Zuletzt gespielt“), die
Auswertung nach Entwurf F2 „Zeitleiste der Partie“ (Ergebnis, die Partie in Momenten, „In
Zahlen“, unten „Neue Partie“ und „Teilen“). Hell und dunkel ansehen. Zu einer Auswertung kommst
du so: „Spielen“, einen schwachen Bot wählen (etwa Derya, Gruppe „Neuling“ oder „Einsteiger“),
„Partie beginnen“, 15 bis 20 Züge spielen, gern mit einem absichtlich schlechten Zug, dann
aufgeben („Aufgeben“ unter dem Brett, „Ja, aufgeben“) oder gewinnen. Die Engine rechnet danach
einige Sekunden.

- [ ] N935. **Dauer der Auswertung:** Wie lange dauert die Auswertung einer Partie mit etwa 40
      Zügen auf deinem Handy, und stört die Wartezeit?
      Vorgeprüft: Balken mit Prozent läuft bis zum Ende (Chromium, Handygröße); am Rechner unter
      Last etwa 70 s für 20 Züge.
      Vorgeprüft am 18.12.: Die Dauer auf deinem Handy misst nur du; hier waren 22 Züge nach etwa
      100 s ausgewertet.
- [ ] N993. **Nach der Partie:** Ist der Dreiklang beim Sieg angenehm (Ton an)?
      Vorgeprüft: Goldenes Aufleuchten mit Funken beim Sieg, nur das Schild beim Remis, graues
      Brett und sinkendes Schild bei einer Niederlage; das Maß wirkt passend (Chromium, Handygröße).
      Vorgeprüft am 18.12.: Ob der Dreiklang angenehm ist, lässt sich nur hören.
- [ ] N2482. **Wischen in der Zeitleiste:** Fühlt sich das Wischen mit Einrasten am Handy und am
      Tablet gut an?
      Vorgeprüft: Karten lesbar, die nächste schaut rechts hervor, wirkt nicht wie ein Formular;
      Zähler, Pfeile, Phasenkarten, hell, dunkel, quer (Chromium, Handygröße).
      Vorgeprüft am 18.12.: Wie sich das Wischen mit Einrasten am Finger anfühlt, lässt sich nicht
      nachstellen.

- [ ] N3502. **Wertung in den ersten zehn Partien (18.12.2026, Schach-App, dein Befund):** Schon
      umgesetzt, Widerspruch genügt. Öffne nach dem Update Profil › Blitz. Die Wertung liegt jetzt
      nahe an „aus deinen Zügen“ (bei dir etwa 1350) statt bei fast 3000. In den ersten zehn
      gewerteten Partien einer Zeitklasse rechnet sie sich nach jeder Partie neu aus den Zügen aller
      dieser Partien und den Ergebnissen gegen die Gegner; „vorläufig · N von 10“ zählt mit. Ab der
      elften Partie gilt der gewohnte Elo-Schritt. Liegen mehr als sechs Monate zwischen zwei
      gewerteten Partien derselben Zeitklasse, beginnen die zehn Partien von vorn.
- [ ] N3506. **Englische Seite (19.12.2026, Schach-App):** Öffne chess-from-the-ground-up.com.
      Die App heißt „Chess from the Ground Up“ (Kopf, Titel, Name beim Installieren) und fragt beim
      ersten Start nicht mehr, ob sie Englisch zeigen soll. Unten öffnen „Legal notice“ und
      „Privacy“ die englischen Seiten, mit Hinweis, dass die deutsche Fassung maßgeblich ist, und
      einem Link zur deutschen Fassung. Stimmt die Übersetzung von Impressum und Datenschutz?

### App: Varianten

Varianten öffnest du über Training › Kachel „Varianten“ oder an einer Abbildung mit dem
Brettschalter „Variante“.

- [ ] N2503. **Langer Druck auf einen Zug (iPhone):** In einer Variante lange auf einen Zug
      drücken: Fühlt sich der Druck richtig an, und markiert Safari dabei keinen Text?
      Vorgeprüft: Menü öffnet nach 0,5 s und bleibt nach dem Loslassen offen (nachgestellter
      Fingerdruck), Tipp auf den Rand schließt, Zugzeichen und Notiz bleiben nach Neustart.
      Vorgeprüft am 18.12.: Safari auf dem iPhone (Textauswahl beim langen Druck) gibt es nur dort.
- [ ] N2505. **PGN in Lichess:** „PGN kopieren“ einer Variante mit Pfeilen in eine Lichess-Studie
      einfügen: Kommen Abzweige, Kommentare, Zeichen, Pfeile und Rahmen an (Gold als Gelb, Grau als
      Blau, „Gold 2: …“ und „Legende Gold: …“ im Kommentar)? Eine analysierte Variante als
      PGN-Datei: Zeigt Lichess die Bewertungen?
      Vorgeprüft: Kommentar oben, PGN mit Pfeilen, Legende und Bewertungen hin und zurück.
      Vorgeprüft am 18.12.: Das Einfügen in eine Lichess-Studie braucht dein Lichess-Konto; Export
      und Einlesen sind durch Tests abgedeckt.
- [ ] N2522. Karte „Als Liste“ mit VoiceOver (iPhone) oder TalkBack (Android) bedienen: alle Züge,
      Abzweige eingerückt, jeder Zug vorgelesen und antippbar?
      Vorgeprüft: Liste mit Einrückung (Chromium, Handygröße).
      Vorgeprüft am 18.12.: VoiceOver oder TalkBack braucht das Gerät; Listenaufbau und Einrückung
      sind vorgeprüft.

### App: Schachvarianten spielen

Spielen › Kachel „Varianten“ (neu, 14.12.2026).

- [ ] N3453. **Varianten ohne Spiel:** Spielen › „Varianten“ öffnen. Blindschach und Schach960 sind
      frei, die anderen sieben tragen ein Schloss mit „So wird sie frei: …“ (Ziel in der App) und,
      wenn das Spiel da ist, „oder im Schach-Abenteuer“ (ein Sieg in dieser Variante im Spiel,
      bleibt frei, auch wenn du den Spielstand löschst). Gegen die Engine: Stärke Leicht, Mittel,
      Stark, Sehr stark (etwa 600, 900, 1200, 1600 auf der Skala der Variante), Farbe, Uhr. Eine
      Partie Schach960 und eine Blindschach spielen: Fühlt sich die Stärke richtig an? Die Partien
      zählen nicht für Wertung, Abzeichen, Rekorde und Statistik.
      Vorgeprüft: Oberflächentest (Schlösser, Blindschach verbirgt die Figuren), Komponententests.
      Vorgeprüft am 18.12.: alles wie beschrieben, ein Textfehler („Oder“ mitten im Satz) ist
      behoben. Offen für dich nur das Gefühl für die Stärke.

### App: Profil, Erfolge und Aussehen

Profil: unten in der Leiste. Viele Erklärungen stehen hinter einem ⓘ (ein Tipp öffnet die
Sprechblase, ein zweiter schließt sie). Neu gebaut nach deinen Entwürfen: „Deine Erfolge“ (Orden
und Abzeichen mit Glanzstück und Regalen), „Deine Wertung“ (drei Kacheln) und „Deine Rekorde“
(acht Rekorde mit Wert, Datum und „Versuchen“; ein neuer Rekord erscheint als Meldung). Proben
ohne echten Fortschritt auf der Aufgabenseite: „Orden testen“, „Abzeichen testen“, „Themen testen
(Meisterschaft)“, „Monatsrückblick testen“; „Probe beenden“ stellt alles zurück. Hell und dunkel
ansehen; nichts darf seitlich überstehen.

- [ ] N2905. **App teilen am Handy:** Öffnet „App weitergeben“ › „Teilen“ im Profil das Teilen-Menü deines Handys
      mit Link und kurzem Satz?
      Vorgeprüft: Knopf, Satz und Platz unter Einstellungen (Chromium, Handygröße).
      Vorgeprüft am 18.12.: Im Browser übergibt „App weitergeben“ › „Teilen“ Titel, Satz und Link;
      das Menü des Handys siehst nur du.
- [ ] N2906. **Installieren am Handy:** Klappt der Hinweis zum Installieren auf deinem Handy, und
      steht die App danach auf dem Startbildschirm?
      Vorgeprüft: Text und Knopf (Chromium, Handygröße).
      Vorgeprüft am 18.12.: Installieren auf dem Startbildschirm geht nur auf dem echten Gerät.
- [ ] N2951. **Extras aus dem Schach-Abenteuer:** Mit einem Spielstand (etwa Akt 2) im Reiter
      „Porträt“ ein Porträt anlegen: Sind die Pixel scharf, im Profil und an der Uhr? Spielpaket
      löschen: Steht wieder dein eigenes Porträt da? Passen Namen und Bedingungen der Spiel-Extras?
      Vorgeprüft: alle 7 Rahmen, 6 Hintergründe, 9 Titel und 10 Porträts erscheinen nur mit
      Spielstand und schalten genau nach Funden, Akt, Liga, Nadeln und Gesprächen frei; ohne
      Porträtbild bleibt das eigene Porträt stehen.
      Vorgeprüft am 18.12.: Schärfe der Pixel und Porträt nach dem Löschen des Spielpakets brauchen
      deinen Spielstand und den Bildschirm des Geräts.
- [ ] N2150. **Teilen-Bilder am Handy:** Öffnet „Teilen“ bei Abzeichen, Thema und Rückblick das
      Teilen-Menü, und sieht das Bild in WhatsApp oder Mail gut aus?
      Vorgeprüft: Bilder für Abzeichen, Thema und Rückblick sauber gezeichnet (Chromium).
      Vorgeprüft am 18.12.: Teilen-Menü und Aussehen in WhatsApp oder Mail gibt es nur am Gerät; die
      Bilder selbst sind vorgeprüft.

### App: Einstellungen, Daten und Lizenzen

Öffnen: unten „Profil“, dann oben „Einstellungen“: drei Reiter (Bedienung, Anzeige, Hilfe) mit
je einer Zeile pro Einstellung, ganz unten die Zeilen „Bots und Wertung“, „Deine Daten“ und „Über
die App“. Bitte im dunklen und im hellen Modus ansehen.

- [ ] N2420. **Lizenztexte live:** Nach der nächsten Veröffentlichung auf main einen Lizenztext
      öffnen (Einstellungen > Lizenzen, etwa Maia): Stehen Anführungszeichen und Umlaute richtig?
      Vorgeprüft: Korrektur in _headers wirkt lokal; live noch alte Fassung 0.3.55.
      Vorgeprüft am 18.12.: Live läuft noch main 0.3.59 ohne die neue Lizenzregel; prüfbar erst nach
      dem nächsten main.

## Teil 2: Entscheiden

Bei den Wünschen der Arbeitsliste nimmt Claude zunächst die eigene Empfehlung und setzt sie um
(„Schon umgesetzt, Widerspruch genügt“); was du nicht beantworten musst, steht nicht mehr hier.
Das Buch ist erschienen; Buchbefunde stehen deshalb nicht mehr hier.

Offen aus deinen Antworten über die Entscheidungsseite (8.11.2026): deine Rückfragen zu Q10-2
(„Betrifft das die Anzeige im Spiel oder unter Profil?“: gemeint ist die Karte „Deine
Spielstärke“ unter Profil > Wertung in der App, nicht das Spiel).

Zum Abhaken gibt es die Fragen zum Schach-Abenteuer auch als Seite mit „Empfehlung folgen“, „Nein“
und Notiz (Wunsch des Autors, 8.11.2026): https://claude.ai/artifact/Kumk513LwSbbDJ3wJ2aJC3 (privat,
nur für dich). Der Spiel-Chat liest die Antworten von dort und arbeitet sie hier ein.

### W2 Varianten in der App: Freischaltziele und Gegner (14.12.2026)

Schon umgesetzt, Widerspruch genügt. Die sieben gesperrten Varianten werden frei durch das Spiel
oder durch ein Ziel in der App (wichtig für die Fassung im App-Store ohne Spiel):

- Drei-Schach: Abzeichen „Erstes Matt“ (Jagd auf den König, wer mattsetzen kann, kann Schach
  geben).
- König der Hügel: Gold in einer Runde des Trainers „Endspiel“ (der König läuft in die Mitte wie im
  Endspiel).
- Königsrennen: Abzeichen „Umwandlung“ (ein Wettlauf zur letzten Reihe wie ein Freibauer).
- Räuberschach: Gold in einer Runde des Trainers „Falle oder Köder“ (Köder geben und nehmen).
- Atomschach: Gold in drei Runden „Taktik“ (jeder Schlag ist eine Kombination).
- Falke und Bison: drei bestandene Kapiteltests (solide Grundlagen vor neuen Figuren).
- Drache: Abzeichen „Sieg gegen einen Stärkeren“ (stärkste Figur, zuletzt).

Gegner: vier Stärken (600, 900, 1200, 1600) auf der gemessenen Skala jeder Variante, auch für
Schach960; Blindschach spielt gegen die App-Stufen 2 bis 5. Dazu Spiel zu zweit am selben Gerät.
**Antwort:** „W2 ok“ oder „W2: Notiz“.

### Q22 Schach-Abenteuer: Runde 7 (10.11.2026)

- [ ] Q22-1. **Der Wanderer mit dem gelben Rucksack:** Seit „Das Spiel steht für sich“ (13.11.2026)
      ist er kein Gruß an dein Buch mehr, sondern ein Sammler alter Schachblätter. Statt deines
      Satzes je Kapitel sagt er zu jeder Seite, die du ihm zurückgibst, einen eigenen Satz, wo sie
      lag oder was ihm an ihr gefällt (etwa „Salz am Rand. Die ist mit der Fähre gefahren, weiter
      als ich je gekommen bin.“), höchstens drei je Besuch. Schon umgesetzt, Widerspruch genügt.
      Möchtest du doch einen persönlichen Satz je Kapitel, schreib ihn; dann ersetzt er den Satz
      des Wanderers.

### Q16 Aussehen im Profil (7.11.2026)

- [ ] Q16-2. Weitere Ideen für „Dein Aussehen“ (nicht gebaut): freischaltbare Farbe der Pfeile
      und Feldmarkierungen, Farbe der Hervorhebung des letzten Zugs, ein Klangset (Holz, Klick).
      Hintergrund und Anstecker gibt es seit 4.12. Empfehlung: erst nach dem Erscheinen, weil
      andere Pfeilfarben die Buchpfeile schlechter lesbar machen können. Sag Bescheid, was du
      willst.

### Q6 Webverweise der App (30.10.2026)

Dein Wunsch vom 26.10.: prüfen, auf welche Webinhalte die App und die Trainingsseiten verweisen
und ob sich davon etwas direkt in die App holen lässt. Kurz: Kein Verweis ist tot, keiner leitet
auf eine fremde Domain um (925 Adressen, fast alle Herkunftslinks der Lichess-Aufgaben; die
Trainingsseiten haben 32 Links auf 28 Ziele; die Buchdaten keine). Frei und schon eingebaut sind
Lichess-Puzzles, -Partiedatenbank und -Eröffnungsnamen (CC0) und die Lichess-Übertragungen
(CC BY-SA 4.0, für „Zug erraten“). Die Lichess-Programmteile (AGPL) abzuschreiben lohnt nicht,
weil die App eigene Trainer hat; Studien und Lichess Practice haben keine freie Lizenz, andere
Seiten werden nur verlinkt; die Tablebase passt offline nicht in die App (bis fünf Steine knapp
1 GB).

- [ ] Q6-5. **Später: Tablebase online im Endspieltrainer?** Ein Knopf „Tablebase“ schlüge eine
      Stellung mit bis zu sieben Steinen bei der freien Lichess-Tablebase nach (nur mit Netz);
      dafür geht die Stellung an Lichess, die Datenschutzerklärung ändert sich. Empfehlung:
      vorerst nicht, nach dem Erscheinen des Buches neu entscheiden. Möchtest du es trotzdem?

### R57 Dashboard: Einrichtung und Empfehlungen (24.10.2026)

- [ ] DB4. **Mailversand (optional, jederzeit):** Für eine Mail bei jeder neuen Meldung und die
      Wochenübersicht montags: Konto bei resend.com, Domain hinzufügen, die angezeigten
      DNS-Einträge in Cloudflare › DNS eintragen, einen API-Schlüssel erzeugen und in Cloudflare
      (wie bei DB1) drei Secrets anlegen: `RESEND_KEY` (der Schlüssel), `MAIL_AN` (deine Adresse),
      `MAIL_VON` (etwa `Dashboard <dashboard@schach-von-grund-auf.com>`). Ohne Mailversand meldet
      GitHub rote Prüfungen trotzdem per Mail.

### Q27 Name des Spiels und Fragen aus dem Lektorat (27.11.2026)

- [ ] Q27-4. **Ambroses Fernpartien:** Ambrose sagt „Zwölf Jahre habe ich Partien in Briefen
      gespielt“, die Fernpartie mit Hale lief nur 1865/66. Lösung: Er spielte seit 1854 Fernpartien
      mit Gegnern im ganzen Land, die mit Hale war die letzte (so jetzt in der Story-Bibel). Der
      Roman sagt jetzt wie das Spiel „hundertsechzig Jahre lang darauf gestarrt“ statt „seit New
      York“. Schon umgesetzt, Widerspruch genügt.

### Schlussrunde 8.12.2026 (Helfer, Zweig `schluss/release`)

Test- und Entscheidungspunkte aus der Schlussrunde. Sie gehören inhaltlich zu Teil 1 (N34xx) und
Teil 2 (Q-CF3, Q-REL1) und stehen hier am Dateiende, damit sich parallele Zweige nicht stören.

- [ ] Q-EB1. **E-Book für main (19.12.2026):** Bitte liefere den Produktlink und deine Freigabe.
      Technisch dazu: im Cloudflare-Dashboard unter R2 einen privaten Speicher „svga-ebook“
      anlegen und das EPUB als „schach-von-grund-auf.epub“ hochladen; im EPUB auf der
      Impressumsseite den Kommentar <!-- lizenzvermerk --> setzen; in Payhip als Datei nur eine
      kurze Abholanleitung hochladen und unter Settings › Developer die Webhook-Adresse
      https://schach-von-grund-auf.com/api/ebook/payhip eintragen; den API-Schlüssel von dort im
      Cloudflare-Dashboard beim Worker als Secret PAYHIP_SCHLUESSEL speichern (nie im Chat);
      danach ein Testkauf.
      **Antwort:** etwa „Q-EB1: Link …, frei für main“.
- [ ] Q-REL1. **Version 0.4.4 ist auf main (19.12.2026), live mit echter Grafik:** Das Spiel ist
      dort mit dem Reiter „Abenteuer“ sichtbar. Bitte am Handy: installierte App öffnen, „Neue
      Version“ antippen, Nummer 0.4.4 (Einstellungen › Über die App), Daten und Lernstand noch da;
      Reiter „Abenteuer“, Spiel laden, eine Partie und ein Rätsel, im Flugmodus neu öffnen.
      **Antwort:** etwa „Q-REL1 ok“.

### Schlussrunde: Logik in Akt 1, Akt 2 und Nachspiel (8.12.2026)

- [ ] Q-CF3. **Cloudflare: zweiter, roter Bau bei jedem Push auf beta (ersetzt Q-CF1 und Q-CF2):**
      Die Beta selbst ist in Ordnung: Ihre Vorschau baut bei jedem Push grün („Ready“, wie du
      gesehen hast). Seit dem 7.12.2026, 18 Uhr, startet derselbe Push auf beta aber einen
      zweiten Bau von `schach-von-grund-auf`, der keine Vorschau ist und scheitert; GitHub zeigt
      unter „Workers Builds: schach-von-grund-auf“ den zuletzt fertigen, also den roten. Andere
      Zweige bekommen diesen zweiten Bau nicht, main baut grün. Es liegt also an einer Einstellung
      für den Zweig beta, nicht am Code. Beispiel 0.3.162 (fcdb22b2): grün die Vorschau
      0bf2157f, rot der Bau 9e753d16.
      **Bitte nachsehen:** Workers & Pages › `schach-von-grund-auf` › Deployments, oben „View
      build history“ (alle Bauten, nicht nur die Vorschau „beta“): den roten Bau 9e753d16 öffnen.
      Dort stehen Zweig, Build command, Deploy command und unten das Protokoll. Die letzten
      30 Zeilen bitte in den Chat. **Empfehlung:** Steht dort ein eigener Auftrag für den Zweig
      beta (etwa unter Settings › Build ein zweiter Eintrag, eine zweite Git-Verbindung oder ein
      Deploy command `npx wrangler deploy` für beta), diesen Eintrag entfernen; für beta reicht
      die Vorschau. Löschen musst du sonst nichts. **Antwort:** „Q-CF3: …“ mit den Zeilen.
- [ ] N3414. **Spielkarten in der Werbung:** Schon umgesetzt, Widerspruch genügt. Auf
      chessfare.com steht als zweiter Punkt unter „Was dich erwartet“ ein neuer Absatz „Deine
      Karten, dein Vorteil“ (Deck aus bis zu fünf Karten, Zweite Chance, Ambroses Flüstern,
      Mentor-Zug, damit auch Stärkere schlagen, Ambrose erklärt jede Karte, Gold nur ohne Karten).
      Der Spieltext auf der Buchseite nennt die Karten jetzt als „Ass im Ärmel“. In der Bilderreihe
      stehen zwei neue Fotos: die Deckwahl vor einer Partie und Ambrose, der „Ambroses Flüstern“ am
      Brett mit den goldenen Pfeilen erklärt. Die englische Seite zeigt vorerst die deutschen Fotos.
      Gefallen dir Texte und Fotos?
      Vorgeprüft am 18.12.: Ob Texte und Fotos gefallen, ist Geschmack; der Absatz „Deine Karten,
      dein Vorteil“ steht in de.json, die Werbebilder wurden in den Bau kopiert.
- [ ] N3413. **Chessfare als Kachel:** Auf „Spielen“ steht Chessfare jetzt als Kachel mit einem
      Geist rechts neben dem Monatsturnier („Dein Abenteuer wartet, …“), statt als breite Karte
      darunter. Ein Tipp öffnet das Spiel wie bisher. Passt das?
      Vorgeprüft am 18.12.: Ob es passt, ist Geschmack; die Kachel ist die letzte nach „Varianten“,
      steht also allein in einer Reihe unter dem Monatsturnier (nicht rechts daneben) und erscheint
      nur mit Paket oder Spielstand.
- [ ] N3412. **Tour auf allen Seiten:** Starte auf einigen Seiten das Toursymbol (Fragezeichen
      oben): Buch, Kapitel (neu: Kapiteltest und Drucken), Abbildung und Übung (neu: Variante),
      Training und mehrere Trainer (Taktik: neu Serie und Drucken; Fehlerdatenbank,
      30-Minuten-Plan), Spielen (neu: Rivale, Monatsturnier, Abenteuer), eine beendete Partie (neu:
      Merken, Variante, Buchabweichung, Entscheidungszug mit Schloss), Profil (neu: Karten
      zuklappen, App weitergeben, Ziele, Rückblicke, Fundstücke, Bot-Album) und Einstellungen. Neu
      haben eine Tour: Drucken, Steckbrief, Kapiteltest und Bot-Album. Zeigt jeder Schritt auf das
      richtige Element, und stimmt der Text mit dem überein, was du siehst?
      Vorgeprüft am 18.12.: Ob der Text jedes Schritts zum Bild passt, muss du lesen; tour.spec
      grün: Jede Tour läuft bis zum Ende, auch Teil B (Spielen, Partie).
- [ ] N3309. **Herbst im Epilog:** Nach dem Zeitsprung in den Herbst sind in Maple Falls (Straße und
      Park) die Laubbäume rot, orange und gelb, das Gras etwas gelber; Nadelbäume, Häuser und
      Blumen bleiben. Gefällt dir die Farbe, oder soll es weniger kräftig sein?
      Vorgeprüft am 18.12.: Ob die Farbe gefällt, ist Geschmack; die Laubbäume in Park und Straße
      sind im Herbst orange, Nadelbäume und Häuser unverändert (b_herbst).
- [ ] N3311. **Sitzende sitzen vorn auf der Sitzfläche:** Wer auf einem Stuhl, Hocker oder einer
      Bank zu dir schaut, sitzt jetzt mit dem Knie an der vorderen Kante, die Unterschenkel hängen
      davor herunter (etwa im Turnier, auf der Parkbank, im Diner, im Bus). Sieht es richtig aus,
      oder sitzt noch jemand zu weit hinten oder schon zu weit vorn?
      Vorgeprüft am 18.12.: Ob die Haltung stimmt, ist Augenmaß; stationslage 0; Fotos: Jo im Diner,
      Okafor auf der Bahnhofsbank, Ivy im Waschsalon.

- [ ] N3420. **Ambrose sagt beim Auswerten, wo er ist (Schach-Abenteuer, Partiebesprechung):**
      Schon umgesetzt, Widerspruch genügt. Öffne im Tagebuch bei „Meine Partien“ eine Partie, die
      noch nicht ausgewertet ist, mit „Besprechen“. Solange die Auswertung läuft, sagt Ambrose
      alle 3,5 Sekunden einen neuen Satz: abwechselnd, wo er gerade ist, und eine Floskel. Die
      Partie wird nach Fortschritt gedrittelt (Eröffnung, Mittelspiel, Endspiel); Partien unter 50
      Halbzügen haben kein Endspiel und werden halbiert. Kein Satz wiederholt sich, solange es
      andere gibt. Der Kasten bleibt dabei gleich hoch. Ist er fertig, geht es weiter wie bisher.
      Die Sätze (englisch gleichwertig):
      Eröffnung: „Ich sehe mir noch die Eröffnung an. Der Rest kommt danach.“ / „Erst die Eröffnung. Wie man anfängt, sagt viel.“ / „Ich bin noch bei den ersten Zügen. Geduld, mein Lehrling.“ / „Die Eröffnung lese ich langsam. Da wird der Tisch gedeckt.“ / „Noch in der Eröffnung. Wer hat seine Figuren zuerst geweckt?“ / „Ich schaue, wie ihr ins Spiel gekommen seid. Das Weitere folgt.“
      Mittelspiel: „Jetzt bin ich im Mittelspiel. Einen Moment noch.“ / „Das Mittelspiel. Hier wird es meistens spannend.“ / „Ich bin mitten im Getümmel. Gleich habe ich es.“ / „Mittelspiel. Viele Figuren, viele Möglichkeiten, viel zu lesen.“ / „Ich folge den Figuren durchs Mittelspiel. Nicht mehr lange.“ / „Hier im Mittelspiel stecken die Geschichten. Ich lese sie noch.“
      Endspiel: „Das Endspiel noch, dann reden wir.“ / „Ich bin beim Endspiel. Wenige Figuren, aber jede zählt.“ / „Fast fertig. Nur noch die letzten Züge.“ / „Das Endspiel. Hier zeigt sich, wer geduldig war.“ / „Noch ein Blick aufs Ende, dann setzen wir uns.“ / „Die letzten Züge. Gleich bin ich bei dir.“
      Floskeln: „Ich suche die Stelle, an der die Partie gekippt ist.“ / „Ich zähle die Patzer. Keine Sorge, nicht laut.“ / „Ich schaue, wo es besser gegangen wäre.“ / „Ungenauigkeiten sammle ich wie Briefmarken.“ / „Ich suche auch die guten Züge. Die gibt es immer.“ / „Manche Züge lese ich zweimal. Das ist kein schlechtes Zeichen.“ / „Ich merke mir, was du gut gemacht hast. Das vergisst man so leicht.“ / „Ein alter Mann braucht etwas länger. Dafür sieht er mehr.“
      Prüfe: Klingen die Sätze nach Ambrose? Passt der Takt? Antwort etwa „N3420 ok“ oder
      „N3420: Takt langsamer“ oder einzelne Sätze ändern.
      Vorgeprüft am 18.12.: Ob es nach Ambrose klingt, muss du hören; Takt 3500 ms, Drittelung und
      Halbierung, keine Wiederholung: besprechungswarten.test (7) grün.
- [ ] N3421. **Sechs Figurenbilder für PixelLab (Schach-Abenteuer, Akt 1, Spieltest 8.12.2026):**
      Bis die Bilder da sind, erzählen die Texte die Szenen ohne sie (Tom ohne Klappbrett, Silas
      steht, Mae setzt sich nicht, Juno schläft als Szenenbild). In PixelLab je Figur „Create
      State“ mit diesem Wortlaut, ein Export je Zustand: 1. Victor und Victoria (beide Fassungen des Rivalen, auch die Pullover-Fassungen): „Standing,
      holding a tablet computer with both hands in front of the chest, looking down at it“
      (die Tablet-Szene in Cedar Creek). 2. Silas: „Sitting on an invisible chair, eyes open, hands on lap“ (Klappstuhl am Steg). 3. Mae: „sitting down cross-legged on the floor“ (auf der Decke am Fernrohr). 4. Heldin: „sitting down cross-legged on the floor“ (der Held hat das Bild schon). 5. Juno: „Sleeping, lying on the side in an invisible bed“ (Schlafsack im Lesesaal).
      Ablage wie bisher: die Exporte nach ki-roh im privaten Paket, dann ordnet sie Claude zu.
      **Antwort:** „N3421 geliefert“ (mit Dateinamen) oder „N3421: ohne Nr. X“.
      Vorgeprüft am 18.12.: Lieferung der PixelLab-Zustände durch den Autor; geprüft: Die Texte
      erzählen die Szenen ohne die Bilder (Dauertest figurenzustaende grün).

- [ ] N3422. **Treppe im Dachboden sichtbarer? (Schach-Abenteuer, Maple Falls):** Wenn du auf
      dem Dachboden ankommst, sieht das Treppenloch schwarz aus. Die Treppe ist da, wird aber nach
      deiner Vorgabe RO32 nur mit 25 % Deckkraft gezeichnet (die Prüfung treppenloch hält das
      fest). Mit 80 % sähe man die Stufen deutlich, und die Ankunft wirkte nicht wie ein Loch.
      Empfehlung: 80 %, die Prüfung entsprechend anpassen. Noch nicht umgesetzt, weil es deine
      ausdrückliche Vorgabe ändert.
      **Antwort:** „N3422 80 %“ oder „N3422 so lassen“.
      Vorgeprüft am 18.12.: Entscheidung 25 % oder 80 %; Stand: `DECKKRAFT_LOCH = 25` in
      treppenloch.py, also noch 25 %.

- [ ] N3423. **Weitere Figurenbilder für PixelLab (Schach-Abenteuer, Akt 3 und 4, strenge Prüfung
      9.12.2026):** Gleicher Weg wie N3421. Bis die Bilder da sind, erzählen die Texte das Stehen.
      Sitzen auf Möbeln geht im Spiel inzwischen (`#stelle:wer>x,y>sitzt`), sobald die Figur ein
      Stuhlbild hat. Mira hat es schon, für Mira auf dem flachen Stein (Canyon) und auf dem
      Reifenstapel (Garage) braucht es also nichts Neues. In PixelLab je Figur „Create State“ mit
      diesem Wortlaut, ein Export je Zustand: 1. Ambrose: „Sitting on an invisible chair, eyes open, hands on lap“ (Stein am Felsbogen,
      Ölfass in der Garage). Am Fenster steht er mit dem Rücken zum Betrachter, dafür reicht
      das vorhandene Bild nach Norden. 2. Ambrose: „Standing, crying, one hand covering the mouth“ (Antiquariat Desert Springs). 3. Tomás: „Lying on the back on the floor, arms raised as if working on something above“
      (unter dem Auto in der Garage). 4. Graham Hale und Victor, je: „Standing, hugging someone in front, both arms wrapped
      around“ (Umarmung nach dem Finale). Dazu für Graham Hale, dessen Bild das Telefon am
      Ohr hat: „Standing, arms relaxed at the sides, hands empty, no phone“ (Finale). 5. Mama im Kittel, als neue Figur aus Mama („Create Character“ mit ihrem Bild als
      Vorlage): „same woman, wearing a light blue work smock over her clothes“ (Notzelt Port
      Delacroix). 6. Bote, neue Figur: „Man in his forties, plain grey suit, white shirt, no tie, short dark
      hair, carrying a thin envelope“ (Summit City, Hütte).
      Das stehende Publikum auf der Tribüne der Capital Arena ist kein PixelLab-Bild, sondern
      ein Kartenbild; das zeichnet Claude.
      Ablage wie bisher: die Exporte nach ki-roh im privaten Paket, dann ordnet sie Claude zu.
      **Antwort:** „N3423 geliefert“ (mit Dateinamen) oder „N3423: ohne Nr. X“.
      Nachtrag 9.12.2026: 7. Gideon: „Sitting on an invisible chair, eyes open, hands on lap“
      (Erinnerung Siedlung, er setzt sich ans Bett). Bis dahin steht er neben dem Bett.
      Nachtrag 9.12.2026: 8. Victoria (Rivalin, nicht die Pullover-Fassung): „Sitting on an invisible
      chair, eyes open, hands on lap“ (Hütte, Saloon, Finale). Bis dahin steht die Rivalin dort.
      Vorgeprüft am 18.12.: Lieferung der PixelLab-Zustände durch den Autor; geprüft wie N3421.

- [ ] N3445. **Vorführung: Weiter deckt die Pfeile nicht mehr zu (Schach-Abenteuer):** Öffne eine
      Partievorführung (etwa die Goldmünzen-Partie). ◀, ▶ und „Weiter“ stehen jetzt in einer Reihe
      unten, „Weiter“ rechts. Die Reihe bleibt am unteren Fensterrand stehen, auch wenn du rollst,
      und nichts deckt die runden Knöpfe zu.
      **Antwort:** „N3445 ok“ oder „N3445: Notiz“.
      Vorgeprüft am 18.12.: Die Vorführung öffnet nur nach dem gelösten Meisterproblem am Seeufer;
      das konnte die Probe nicht lösen, im Spiel also nicht gesehen.
- [ ] N3450. **„Im Buch nachlesen“ im Dialog (Schach-Abenteuer):** Sprich mit Ambrose an einer
      Stelle mit Brettbeispiel (etwa „Wie viele Angreifer am König …“). Passt der Knopf „Im Buch
      nachlesen“ nicht neben Porträt und Namen, steht er jetzt in der Zeile darunter rechts. Das
      Fenster rollt nie mehr seitlich, Text und „Weiter“ sind ganz zu sehen.
      **Antwort:** „N3450 ok“ oder „N3450: Notiz“.
      Vorgeprüft am 18.12.: Die Lage des Knopfs neben oder unter dem Namen hat Claude nicht im Spiel
      erreicht; Test ImBuchKnopf (Inhalt) grün.
- [ ] N3452. **Dunmore weiß vom Pavillon (Schach-Abenteuer, Rückfrage):** In Cedar Creek erzählt
      Mr. Dunmore in der Drechslerei vom Pavillon in Riverton, der Slick genommen wurde. Bisher
      wusste er das ohne Quelle. Neu erfunden, damit es einen Grund gibt: Der alte Odum aus
      Riverton, Slicks Lehrer, hat seine Schachfiguren immer bei Dunmore drechseln lassen; Slick hat
      Dunmore deshalb geschrieben („Jetzt hat mir sein Junge geschrieben, Slick … Dach hat er,
      schreibt er“). Schon umgesetzt, Widerspruch genügt; dann suche ich einen anderen Anlass.
      **Antwort:** „N3452 ok“ oder „N3452: Notiz“.
      Vorgeprüft am 18.12.: Die Zeile steht so im Spiel; offen ist nur deine Meinung dazu.
