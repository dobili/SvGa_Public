# Was noch zu tun ist (für den Autor)

Stand: 17.11.2026, Version 0.3.55 (Das Buch ist erschienen: Shops und ISBN auf der Startseite).
**Diese Datei ist die einzige, die du brauchst:** Hier steht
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
Einstellungen (Profil › Einstellungen, ganz unten) prüfen, dass „App-Version 0.3.55“ dasteht; sonst die App neu laden.

Reihenfolge nach Wichtigkeit: Teil 1 testen (neueste Nummern zuerst), dann Teil 2: oben „Nur
bestätigen“ mit einem Satz („alle ok außer …“), darunter die Entscheidungen. Alle
Nummern gelten für die aktuelle Version; frühere Versionen musst du nicht mehr getrennt testen.

---

## Teil 1: Testen auf dem Handy

Alle Punkte bis 0.2.115 hast du am 19.10.2026 abgehakt; sie stehen jetzt in
`docs/ENTSCHEIDUNGEN.md`. Deine Notizen und Wünsche aus derselben Rückmeldung arbeitet Claude als
Arbeitsliste R1 bis R26 ab (`docs/FORTSCHRITT.md`). Neue Testpunkte kommen hier hinzu, sobald ein
Teil fertig ist.

### Neu in 0.3.55: Das Buch ist erschienen (17.11.2026)

- [ ] N2607. Startseite schach-von-grund-auf.com öffnen: Unter „Das Buch erhältst du“ stehen jetzt die Knöpfe „bei Thalia“
      und „bei Amazon“; beide öffnen die Seite des Buches im jeweiligen Shop. Darunter steht „In jeder Buchhandlung
      bestellbar: ISBN 978-3-9824715-8-7.“ Stimmt die ISBN, und fehlt ein Shop (etwa der Verlag selbst)?

### Neu: Das Spiel ganz durchspielen – so gehst du vor (Beta 0.3.56, Stand 20.11.2026)

Diese Abschnitte sind deine Spielhilfe für den ganzen Durchgang: Was seit deinem letzten
Spieltest (16.11.) neu ist und worauf du achten sollst. Zuerst das, was überall gilt, dann je Akt
eine Liste „Darauf achten“, am Ende iPhone, Querformat, Dunkelmodus und Ton.

**Starten:** drei Sekunden auf „Profil“, oben die Karte „Schach-Abenteuer“, „Spiel öffnen“, dann
„neues Spiel“. Am besten von vorn beginnen; ein alter Spielstand darf in der Beta verloren gehen.

**Schnell hinkommen:** Monatskarte (Pops in Riverton) oder Fernbus an der Kreuzung in Crossroads.
Im Tagebuch steht die laufende Quest.

**Rückmeldung:** mit der Nummer, etwa „N2643 ok“, „N2648: Hinweis kam zweimal“ oder bei Punkten
mit Unterpunkten „N2646.5: Henri spricht noch von der Eröffnung“, gern mit Ort und
Bildschirmfoto. Du musst nicht alles auf einmal schicken. Fehler im Spiel am schnellsten über
Profil › Einstellungen › Fehler melden.

- [ ] N2647. **Schneller Start des Spiels:** Neues Spiel laden (Admin-Menü › Spiel öffnen). Die
      Welt erscheint nach wenigen Sekunden, Maia (92 MB) und die Geräusche laden im Hintergrund
      weiter; „Spiel geladen“ steht erst da, wenn alles da ist, danach geht es auch offline. Im
      Spiel spielen alle Gegner menschlich mit Maia, egal was in den App-Einstellungen steht (ohne
      Netz startet ein schon geladenes Spiel auch ohne Maia). Bitte am Handy über Mobilfunk grob
      die Sekunden bis zur Welt stoppen (im Test: vorher 95 s, jetzt 11 s bei 10 Mbit/s). Eine
      Partie, die beginnt, bevor Maia fertig ist, spielt einmal ohne Maia (gemessen: höchstens
      etwas leichter, nie schwerer; bei normalem Netz ist Maia vor der ersten Partie auf dem
      Dachboden fertig). Wenn dir das nicht recht ist: „N2647: erste Partie wartet auf Maia“.
      **Rückmeldung:** „N2647 ok, 6 s“ oder eine Notiz.

- [ ] N2648. **Hinweise zur Steuerung beim ersten Gebrauch:** Im neuen Spiel erscheint je eine
      kurze Zeile, wenn du etwas zum ersten Mal brauchst: zum Steuerkreuz („Mit dem Steuerkreuz
      gehst du“), zum Aktionsknopf, sobald du vor etwas stehst, zum Tagebuch mit dem Pfeil und zum
      Menü (Ton, Steuerkreuz, Speichern von selbst). Antippen schließt die Zeile; jede kommt nur
      einmal, auch nach Neuladen. Kommen sie zur richtigen Zeit, sind sie zu viel oder fehlt einer?
      **Rückmeldung:** „N2648 ok“ oder eine Notiz.

- [ ] N2649. **Tagebuchpuls:** Beim Hinweis zum Tagebuch pulsiert der Tagebuchknopf, bis du ihn
      öffnest. Mit „Bewegung reduzieren“ im Handy bleibt er ruhig. Fällt er auf, ohne zu stören?
      **Rückmeldung:** „N2649 ok“ oder eine Notiz.

### Neu: Das Spiel ganz durchspielen – überall im Spiel

- [ ] N2637. **Was überall gilt (Spielhilfe, Teil 1):** Die Hinweise je Akt stehen jetzt in den
      Abschnitten Akt 1 bis Akt 4 darunter (N2654 bis N2658).
      · Karte dreifach, Figuren zweifach vergrößert: Figuren kleiner und schärfer. Alle Türen haben
      Figurgröße (nur das Diner in Maple Falls ist etwas niedrig). Passt die Figur überall durch?
      · Innenräume sind so groß wie ihr Haus außen (Garage, Hütte, Wohnwagen, Bibliothek, Akademie,
      Museum, Turnhalle). Wirkt ein Raum zu groß oder zu eng?
      · Statisten und Tiere sind echte Hindernisse (vorher lief man durch sie hindurch); Figuren
      sperren nur die Kachel unter ihren Füßen. Bleibst du irgendwo hängen?
      · Sitzende sitzen sichtbar auf Stuhl oder Bank (Carla, Dash, Slick in Lockport, Akademie);
      Stehende schauen zum Tresen, Brett oder Gesprächspartner.
      · Nach einer Partie genügt ein Schritt in den Ausgang. Meldungen wie „Neu im Tagebuch“ kommen
      erst nach dem Dialog, nacheinander.
      · Alle Dialoge sind geprüft und lektoriert (über 300 Stellen: erste Treffen, Reihenfolge,
      Rückbezüge, Ausgänge). Nach dem Abschied spricht Ambrose nicht mehr.
      · Fünf Straßenbegegnungen sind kurze Partien statt ganzer: ein erzählter Einstieg über dem
      Brett, dann ein Endspiel oder „Vorteil herausarbeiten in N Zügen“.
      · Bei allen drei Wegsperren (Akt 2 bis 4): Nach dem dritten Fehlversuch lassen sie dich
      durch, Abbruch zählt nicht. Ist dir eine zu schwer, sag welche: Dann senkt Claude zuerst die
      Stärke, nicht die Versuche.
      **Rückmeldung:** „N2637 ok“ oder eine Notiz, etwa „N2637: hänge im Museum fest“.

- [ ] N2638. **Deine Anmerkungen vom 19.11. (Beta):** 1. Lange auf die Pfeiltasten drücken: Es wird kein Text mehr markiert, und kein Menü mit
      Kopieren oder Ausschneiden erscheint. 2. Während einer Partie oder eines Rätsels liegt keine Sprechblase mehr auf dem Brett.
      Ambrose und der Gegner sprechen ober- oder unterhalb. Ist dort zu wenig Platz, rückt die
      Blase direkt über oder unter das Brett, und eine sehr lange Blase lässt sich rollen. 3. Nach jedem Questschritt sagt eine Figur im Dialog, wohin es als Nächstes geht, zum Beispiel
      Juno in Riverton: Slick spielt im Parkpavillon. Neun Stellen hatten das vorher nicht.
      **Rückmeldung:** „N2638 ok“ oder die Nummer mit Notiz, etwa „N2638.2: Blase verdeckt die Uhr“.

- [ ] N2640. **Reaktion nach jeder Partie und jedem Rätsel:** Nach der Ergebniskarte öffnet sich
      von selbst das Gespräch mit dem, der die Partie oder das Rätsel angeboten hat, etwa Ambrose
      nach der ersten Partie auf dem Dachboden („Du hast gewonnen …“). Wo der Ort danach wechselt,
      sagt das Gespräch, wohin. Fehlt eine Reaktion, oder passt sie nicht zum Ergebnis?
      **Rückmeldung:** „N2640 ok“ oder Ort und Notiz.

- [ ] N2641. **Zielpfeil nur auf Wunsch:** Ohne Zutun erscheint kein Pfeil. Im Tagebuch steht vor
      jeder laufenden Aufgabe mit Ziel ein kleines goldenes Dreieck. Antippen zeigt den Pfeil zum
      Ziel (etwa zu Mama), nochmal antippen blendet ihn aus. Geht die Aufgabe einen Schritt
      weiter, wandert der Pfeil mit; ist sie erledigt, verschwindet er. Der Fehler mit dem Pfeil
      auf dem Spiegel ist behoben. Entscheidung von mittel-2 (Pfeil wandert mit), Widerspruch
      genügt.
      **Rückmeldung:** „N2641 ok“ oder eine Notiz.

- [ ] N2643. **Bildausschnitt und Blitzwertung:** Auf großen Karten eilt der Ausschnitt beim Laufen
      etwas voraus und gleitet beim Stehenbleiben zurück, jetzt ohne Ruckeln (vorher Sprünge von
      drei Bildschirmpixeln). Wirkt es noch unruhig, schalte ich das Vorauseilen ganz ab. Eine
      Partie mit Zeitwahl, die du durchrauschst oder als Blitz spielst, zählt im Spiel nur halb
      (Niederlage gegen Clubchef 1 kostet 3 statt 4½ Punkte). Ambrose sagt dir ab dem 10. Zug
      höchstens zweimal je Partie, wenn du viel zu schnell oder zu langsam spielst (erst nach der
      ersten Clubnadel).
      **Rückmeldung:** „N2643 ok“ oder „N2643: Kamera lieber fest“.

- [ ] N2646. **Was in der Nacht zum 20.11. dazukam (nebenbei, mit Akt):** 1. Akt 1: Die Haustür öffnet erst nach der ersten Nacht (vorher hieß es draußen „Guten
      Morgen“). 2. Überall: Rund 95 Textstellen im Lektorat geglättet: keine Namen vor der ersten Begegnung,
      keine doppelten Vorstellungen, Zeit und Ort stimmig (etwa Mira, Lin, Turnierleiterin),
      Henri siezt nicht mehr. 3. Überall: Nach verlorenem Clubkampf sagt auch Ambrose etwas; nach einer Revanche reagiert
      der Clubchef auf den Ausgang; ein Remis in kurzen Partien zählt nicht mehr als Sieg (Sol
      gab nach Remis die Karte „Kühler Kopf“). 4. Akt 4: Neuladen mitten im Abschied von Ambrose: Der Abschied beginnt von vorn, der Abspann
      kommt (vorher war das Spielende verloren). 5. Akt 3: Henris Werkstatt: Zugerraten der Unsterblichen Partie nur bis Zug 11. Im eröffneten
      Musikhaus sprechen Remy, Lou und Henri nicht mehr von der kommenden Eröffnung. 6. Akt 4: Nach Crossroads nennt Juno das Pinewood Camp. 7. Ton im Speicher höchstens 160 MB (vorher wuchs er über lange Sitzungen bis 4 GB, am Handy
      hätte das den Tab beendet). 8. Quer: Umwandlungsauswahl in Kits Runde im Bild, Deckwahl ohne verdeckte Knöpfe. 9. Mit der Tastatur: Leertaste geht in allen Fenstern, Umwandlung hat den Fokus auf der Dame
      (das gilt auch in der App).
      **Rückmeldung:** „N2646 ok“ oder Nummer mit Notiz.

- [ ] N2650. **Münzen nur, wenn sich etwas ändert:** Oben läuft nicht mehr dauernd „0 Münzen“ mit.
      Die Anzeige erscheint nur, wenn sich die Zahl ändert, zählt beim Bekommen hoch und beim
      Ausgeben herunter und blendet nach drei Sekunden aus. Im Laden bleibt sie stehen, solange du
      einkaufst. Wie viele Münzen du hast, steht oben im Tagebuch unter dem Titel. Zum Ausprobieren:
      die Münzkiste am Flussweg, dann ein Einkauf bei Pops.
      **Rückmeldung:** „N2650 ok“ oder eine Notiz.

- [ ] N2651. **Willkommen zurück nach einer Pause:** Spielst du nach mehr als einem Tag weiter,
      kommt einmal je Sitzung „Willkommen zurück!“ mit der Aufgabe und ihrem nächsten Schritt (die
      verfolgte Quest, sonst die zuletzt angenommene Hauptquest). Am Anfang von Akt 2 nennt Juno in
      Riverton jetzt die Nadeln. Prüfen kannst du es, wenn du ohnehin einen Tag Pause machst.
      **Rückmeldung:** „N2651 ok“ oder eine Notiz.

- [ ] N2652. **„Was bisher geschah“ im Tagebuch:** Ein eigener Abschnitt im Tagebuch fasst jeden
      abgeschlossenen Akt in zwei, drei Sätzen zusammen und erzählt den laufenden Akt Satz für
      Satz nach den erledigten Hauptquests, in der Stimme des Tagebuchs („ich“) und nur mit dem,
      was du schon gespielt hast. Ein Akt gilt erst mit seiner letzten Hauptquest als
      abgeschlossen. Liest es sich richtig, verrät es nichts zu früh?
      **Rückmeldung:** „N2652 ok“ oder Akt und Notiz.

- [ ] N2662. **Schnell tippen:** Im Gespräch zweimal schnell auf „Weiter“ tippen. Erscheint gerade
      eine Wahl, wird sie nicht aus Versehen mitgewählt (neue Antworten sind einen Moment
      gesperrt). „Neu im Tagebuch“ wartet, bis kein Fenster mehr offen ist.
      **Rückmeldung:** „N2662 ok“ oder Ort und Notiz.

### Neu: Das Spiel ganz durchspielen – Akt 1 (Maple Falls, Cedar Creek)

- [ ] N2639. **Neue Einleitung (dein Wunsch vom 19.11.):** Ein neues Spiel beginnen (Admin-Menü ›
      Spiel öffnen › neues Spiel). Der Held steht mit Mama vor dem Haus an der Birch Lane. Bilder
      der Fahrt und des Hauses (bis die Gemini-Bilder E1 bis E4 da sind, nur Text), Mama spricht,
      du nimmst einen Karton und gehst mit ihr hinein. Im Wohnzimmer folgt am Abend die Ankunft
      mit der Kiste von Mrs. Whitlock; Mama sagt, wo die Treppe zum Dachboden ist. Im Tagebuch
      steht die neue Quest „Einzug an der Birch Lane“, und auf dem Dachboden beginnt wie bisher
      „Das Brett“. Sprichst du Mama vorher noch einmal an, erinnert sie an die Kiste. Bricht man
      die Einleitung ab, wartet Mama vor dem Haus, bis ihr zusammen hineingegangen seid.
      Entscheidung von mittel-2, schon umgesetzt, Widerspruch genügt: Vom Haus ins Wohnzimmer
      geht es mit einer Wahl statt zu Fuß, damit vor dem Dachboden nicht schon die ganze Stadt
      offen ist. Alte Spielstände bekommen die Einleitung nicht nachgereicht.
      **Rückmeldung:** „N2639 ok“ oder eine Notiz, etwa „N2639: lieber selbst ins Haus gehen“.

- [ ] N2642. **Erzählungen zur richtigen Zeit:** Kommst du nach der ersten Lektion mit dem Brett
      die Treppe herunter, hält das Spiel kurz an: Die neunte Stufe knarrt, und unten sitzt Mama
      zwischen den Kartons. Das Gespräch mit ihr beginnt danach ohne die Treppe. Ebenso beim ersten
      Betreten von Darlenes Raststätte (Akt 3) und Wards Hütte (Akt 4).
      **Rückmeldung:** „N2642 ok“ oder Stellen, an denen noch etwas zur falschen Zeit erzählt wird.

- [ ] N2653. **Schlafen gehen und zur Schule:** Nach dem ersten Abend läuft die Quest „Ein Abend
      im neuen Haus“ weiter: „Schlafen gehen“ (die Treppe hinauf in dein Zimmer, das Brett steht
      jetzt auf deinem Schreibtisch) und am Morgen „Zur Schule“ (die Straße hinunter, das
      Schachteam suchen). Der Dachboden erzählt den Morgen, Mama nennt Schule und Schachteam und
      Coach Delgado. Weißt du nach der ersten Nacht immer, wohin?
      **Rückmeldung:** „N2653 ok“ oder eine Notiz.

- [ ] N2654. **Akt 1, worauf achten (früher Teil von N2637):** Die Haustür bleibt zu, bis Ambrose
      auf dem Dachboden erwacht ist. Juno erzählt auf dem Weg nach Cedar Creek von Carla, auch wenn
      du die Tafel löst. Sternennacht: Mrs. Okafor schickt dich zuerst zu Mae, so kann man sie nicht
      mehr verpassen. Nach dem Aufbruch steht Juno nicht mehr im Clubraum und an der Haltestelle;
      nach dem Ende von Akt 1 ist sie wieder zu Hause.
      **Rückmeldung:** „N2654 ok“ oder eine Notiz.

- [ ] N2644. **Sternennacht in Cedar Creek:** Die Einladung von Mae steht wieder im Tagebuch, und
      die Nacht lässt sich nicht mehr ablehnen (Mae überredet dich zu ein paar Minuten). Bricht man
      mittendrin ab, bietet der Steg sie wieder an. Vorher konnte man sie leicht verpassen.
      Entscheidung von mittel-3, Widerspruch genügt.
      **Rückmeldung:** „N2644 ok“ oder eine Notiz.

### Neu: Das Spiel ganz durchspielen – Akt 2 (Riverton, Ironwood)

- [ ] N2655. **Akt 2, worauf achten (früher Teil von N2637):** Sperre im Zedernwald (Weg Cedar
      Creek nach Riverton): Benji vom Testteam von Perfect Move, Vorteil herausarbeiten in 10
      Zügen. Pavillon Riverton jetzt offen mit Geländer und Fluss, Eingang über die Stufe. Nach
      Slicks Abschied nennt Juno das Turnier; eine Quest führt nach Hause zu Mamas Nein, erst dann
      öffnet der Kanalweg nach Ironwood. Dime am Kanalweg ist kurz. In Ironwood steht Mama in der
      Kantine beim Stahlbrett neben Big Joes Clubtisch (nicht mehr in ihrem alten Zimmer); ihre
      Ankunft läuft beim Betreten der Kantine. Nach dem Kauf ist die Kantine leer, Big Joe räumt.
      **Rückmeldung:** „N2655 ok“ oder eine Notiz, etwa „N2655: Benji zu stark“.

### Neu: Das Spiel ganz durchspielen – Akt 3 (Silicon Bay, Port Delacroix, Desert Springs)

- [ ] N2656. **Akt 3, worauf achten (früher Teil von N2637):** Sperre an der Raststätte vor der
      Glasbrücke: Imani, Russisch vorgegeben, dann Vorteil in 12 Zügen. Der Schiffskoch auf der
      Fähre: Endspiel Remis halten. „Es ist Sommer, und du bist fünfzehn“ kommt jetzt auf der Fahrt
      zum Diner.
      **Rückmeldung:** „N2656 ok“ oder eine Notiz.

- [ ] N2657. **Schwierigkeit ab Akt 3 strenger:** Gemessen über alle Clubchefs mit Lesern von 800,
      1200 und 1600 Punkten: Akt 1 und 2 passten, ab Akt 3 waren die Gegner zu leicht (Miss Odile,
      Mira und Ward so leicht wie Club 3 und 4, das Halbfinale leichter als Victor in Akt 4). Jetzt
      wird es bis zum Finale stetig schwerer: Odile und Mira spielen das Endspiel nicht mehr
      schwächer, Ward und Kade (Halbfinale) spielen ein stärkeres Mittelspiel; Wards schwache
      Eröffnung bleibt. Ein Leser mit 800 schafft Ward und das Finale mit Hilfen trotzdem: gemessen
      im dritten Versuch 35 Prozent bei Ward (Springervorgabe, Ward nach der Studiennacht) und 22
      Prozent im Finale. Das Finale bleibt bei deiner Wertung + 700 (die Werte der Bronze-Liga, die
      Ligen kommen erst mit Staffel 2). Schon umgesetzt, Widerspruch genügt.
      **Rückmeldung:** „N2657 ok“ oder eine Notiz, etwa „N2657: Mira zu schwer“.

### Neu: Das Spiel ganz durchspielen – Akt 4 (Summit City bis Capital Arena)

- [ ] N2658. **Akt 4, worauf achten (früher Teil von N2637):** Sperre am Diner vor der Bergstraße:
      Zoe, Endspiel mit einem Bauern mehr gewinnen; ein Remis zählt hier als Fehlversuch. Kurz sind
      auch Mags im Hinterzimmer des Diners (Kreidespringer an der Seitenwand, dreimal klopfen) und
      Sol auf dem Gipfelfelsen in Summit City. Das Drachenfest am Brunnen ist erst am Abend nach
      Wards Bitte, vorher siehst du die Vorbereitung. Die Kreidenacht im U-Bahnhof der Capital
      (Kreidespringer neben dem Rollgitter) ist erst nach dem Finale. Nach dem Abschied sitzt Juno
      mit dir auf der Treppe und fährt mit nach Hause; vor der Arena steht sie danach nicht mehr.
      **Rückmeldung:** „N2658 ok“ oder eine Notiz, etwa „N2658: hänge am Brunnen fest“.

- [ ] N2659. **Abspann ohne doppelte Namen:** Im Abspann steht jede Figur nur einmal (vorher stand
      „Mama“ dreimal in der Liste und acht Figuren doppelt). Fehlt jemand, oder steht noch jemand
      doppelt?
      **Rückmeldung:** „N2659 ok“ oder Namen.

### Neu: Das Spiel ganz durchspielen – iPhone, Querformat, Dunkelmodus und Ton

- [ ] N2667. **Haus des Helden, Figur vor dem Haus:** Aus der Haustür treten und auf der Veranda
      und den Stufen hin und her gehen. Die Figur muss immer vor dem Haus zu sehen sein, nie
      dahinter (vorher lag das Haus über ihr). Bitte auch an anderen Häusern mit Veranda kurz vor
      der Tür stehen.
- [ ] N2668. **Zäune in Maple Falls:** Die braunen Holztore im dunklen Eisenzaun vor den Häusern
      (Held, Nachbarn, Platz unten rechts) sind weg; dort ist jetzt ein offener Durchgang mit
      Pfosten. Am Bahndamm (Weg Cedar Creek–Riverton, Süden) ebenso. Ein passendes Eisentor gibt es
      im Grafiksatz nicht; es steht als Gemini-Wunsch unten (RO44). Passt der offene Durchgang so
      lange?
- [ ] N2669. **Erste Nacht im Zimmer (geführter Weg):** Die Nacht beginnt mit dem Helden im Bett.
      Nach „Bist du wach?“ steht er von selbst auf und geht zu Ambrose ans Fenster; erst dann geht
      „Weiter“. Vor dem Einschlafen liegt er wieder im Bett, am Morgen steht er daneben. Passt das
      Tempo, und liegt die Figur gut im Bett?
- [ ] N2670. **Einleitung mit Mama und Möbelwagen:** Mama geht zur Haustür, der Held folgt ihr, erst
      dann geht es ins Wohnzimmer (kein Hineinbeamen mehr). Am Bordstein steht der Umzugswagen,
      bis ihr im Haus angekommen seid.
- [ ] N2671. **Figuren kommen sichtbar herüber:** Wo jemand „herüberkommt“, geht die Figur jetzt
      selbst dorthin: Victor zu Nova und Mama vor dem Finale in der Arena, Teague im Museum, Dr. Lin
      in der Akademie, Mama zum Fenster im Wohnzimmer. Während des Wegs ist „Weiter“ gesperrt.
      Einmal mitten im Weg neu laden: Der Held steht danach am Ziel.
- [ ] N2672. **Steuerkreuz wischen:** Finger auf ▶ halten und ohne Loslassen zu ▼ und weiter zu ◀
      wischen. Der Held läuft ohne Halt und wechselt die Richtung, auch in den Lücken zwischen den
      Pfeilen. Erst Loslassen hält ihn an.
- [ ] N2673. **Kleine Symbolknöpfe:** Unter dem Steuerkreuz steht eine Reihe kleiner Knöpfe: ☰ Menü
      außen, daneben 📖 Tagebuch, ♞ Übungspartie und 🎫 Reisen. Quer steht die Reihe links unter dem
      Kreuz, rechts nur der Aktionsknopf. Im Gespräch stehen 📖 und ☰ oben rechts. Das Schild
      „Tagebuch“ oben links ist weg. Lassen sich alle gut treffen, und sind sie groß genug?
- [ ] N2674. **Hinweise nicht über dem Helden:** Im Park ganz nach oben an den Rand laufen: Hinweise
      wie „Mit dem Steuerkreuz gehst du“ und Meldungen wie „Neu im Tagebuch“ stehen dann unten über
      dem Kreuz. Steht der Held weiter unten, stehen sie oben. Sie verdecken weder den Helden noch
      die Knöpfe. Bitte hoch und quer prüfen.
- [ ] N2675. **Figuren sitzen, wo der Text es sagt:** Riverton außen: Mrs. Albescu sitzt vor der
      Werkstatt auf einem Klapphocker, Nova auf der Kante des Podiums. Cedar Creek, Bibliothek: Jonah
      und Dex sitzen sich am Brett gegenüber, Ivy am Nachbartisch. Ironwood, Kantine: Mama sitzt
      beim Clubkampf auf einem Stuhl, nach dem Kauf auch Big Joe. Summit City, Hütte: Ward im
      Ohrensessel am Feuer. Silicon Bay, Akademie: Theo am Bildschirmtisch. Arena, Halle: Juno in
      der Pause nach Runde 2 am Boden. Sieht das natürlich aus, lassen sich alle ansprechen?
- [ ] N2676. **Rennen draußen:** Draußen (etwa vor dem Haus in Maple Falls) einen Pfeil gedrückt
      halten und den Finger ohne Loslassen weit über den Rand des Steuerkreuzes nach außen ziehen:
      Der Held rennt fast doppelt so schnell; zurück nach innen geht er wieder. In einem Haus bleibt
      er beim Gehen, auf dem Fahrrad gilt das Fahrradtempo. Am Rechner rennt er mit gehaltener
      Umschalttaste. Ab Akt 2 erklärt beim ersten Mal draußen ein Hinweis das Rennen. Bis deine
      Rennbilder da sind, laufen die Gehbilder schneller. Ist das Tempo gut, und ist der Abstand
      zum Losrennen gut zu treffen?
- [ ] N2677. **Figuren rennen in der Geschichte:** Arena-Finale nach Sieg oder Niederlage: Victor
      rennt durch den Mittelgang zum Ausgang, Juno rennt zum Helden. Hochebene: Kira kommt beim
      Falken-Geschenk von links herangerannt. Landstraße Maple Falls–Cedar Creek: Die Joggerin Tessa
      rennt heran, keucht am Gatter und rennt weiter. Vor der Arena rennen zwei Kinder zwischen den
      Fahnenmasten. Bis deine Rennbilder da sind, laufen die Gehbilder schneller.
- [ ] N2678. **Sitzen und Liegen mit eigenen Bildern:** Sobald du die Zustände aus PixelLab abgelegt
      hast (Ordner zustaende/sitzstuhl, sitzboden, schlaf je Figur): Der Held liegt nachts im Bett
      (Kopf zum Kissen), Figuren auf Stühlen sitzen richtig, Juno, Lily, Mira und Nova sitzen im
      Schneidersitz am Boden. Ohne Zustand gilt der bisherige Ersatz.
- [ ] N2679. **Tiere im Größenverhältnis zu den Figuren:** Alle Tiere waren zwei- bis dreimal zu
      groß (ein Pferd mehr als doppelt so hoch wie der Held). Jetzt stimmen die Größen, kleine und
      mittlere Tiere sind etwas vergrößert, damit sie ihre Form behalten: Der Hund vor dem Haus
      reicht dem Helden fast bis zur Hüfte, Katze, Enten und Krähen etwa bis zur halben Höhe,
      Tauben kleiner; Pferd, Kuh, Bison und Hirsch sind so groß wie Erwachsene. Wirkt das stimmig,
      und ist jedes Tier gut zu erkennen?
- [ ] N2680. **Figuren schauen dich an:** Eine Figur von der Seite ansprechen (etwa Mama im
      Wohnzimmer von links): Sie dreht sich zum Helden und schaut etwa eine Sekunde nach dem Gespräch
      wieder wie vorher. In Gesprächen mit mehreren schaut, wer gerade spricht. Statisten schauen
      den Helden an, solange er still vor ihnen steht, und gehen danach weiter. Sitzende
      Schachspieler bleiben zum Brett gewandt.
- [ ] N2681. **Figuren fein verschieben im Karteneditor (Editor 1.8, Paket neu holen):** Eine Figur
      anklicken und mit den Pfeiltasten verschieben: 1 Pixel je Druck, mit Umschalt 4 Pixel. Auf
      dem Handy stehen im Eigenschaftenfeld die Pfeile für 1 Pixel und darunter eine Reihe für
      4 Pixel. Höchstens 8 Pixel in jede Richtung; „Versatz zurücksetzen“ stellt die Figur wieder
      genau auf ihr Feld. Sitzende erscheinen wie im Spiel auf ihrem Stuhl. Bitte etwa Sam im
      Clubraum so stellen, dass die Beine über die Sitzfläche ragen, die Änderungen herunterladen
      und zurückschicken; danach im Spiel nachsehen, ob Sam genauso sitzt.
- [ ] N2682. **Spieluhr und Warten:** Neuer Spielstand: Es ist Morgen, draußen leicht dämmrig. Im
      Spielmenü (☰) steht oben „Tag 1, Morgen, 8 Uhr“ mit „Warten … bis Morgen, Mittag, Abend,
      Nacht“. „bis Nacht“ antippen: Die Welt wird kurz dunkel, dann ist es 22 Uhr, draußen
      nachtblau, die Leute vom Tag sind fort. An einer Bank bietet der Aktionsknopf „Ausruhen“
      dieselbe Wahl, am eigenen Bett „Schlafen bis morgen“. Im Tagebuch steht die Tageszeit. Ein
      Spieltag dauert etwa 2 Stunden Spielzeit; in Gesprächen, Partien, Läden und im Tagebuch steht
      die Uhr. Wo die Geschichte „Am Abend …“ oder „Nacht.“ erzählt, springt die Uhr dorthin.
- [ ] N2683. **Räumliche Geräusche:** Im Park von Maple Falls vom Eingang zum Wasserfall gehen: Das
      Rauschen ist am Eingang leise (deutlich unter der Musik) und wird zum Wasserfall hin
      gleichmäßig lauter. Aus dem Diner in den Park: Das Rauschen ist kurz laut und sinkt nach etwa
      4 Sekunden weich. Von der Birch Lane in den Park: kein Anschwellen. Ebenso am Flussweg und am
      Bach in Cedar Creek. Ist der Grundpegel (12 dB unter der Musik) gut?
- [ ] N2684. **Heldin wählbar:** Neues Spiel: Unter dem Namensfeld steht „Wen spielst du?“ mit Held
      und Heldin. „Heldin“ wählen und spielen; bis dein PixelLab-Bild der Heldin da ist, steht im
      Spiel noch der Held. Im Spielmenü ist „Heldin“ markiert; Tippen auf „Held“ wechselt sofort.
      Big Joe und Kerrigan sagen „Kumpel“ zu allen, auch zur Heldin (so belassen, Widerspruch
      genügt).
- [ ] N2685. **Musik in Spuren (sobald die neuen Ortsthemen im Spiel sind):** In Maple Falls drei
      Minuten stehen bleiben: Nach zwei bis drei Durchgängen spielt eine Runde nur die Begleitung,
      gleich laut, dann wieder mit Melodie. Im Diner an die Jukebox gehen: die dritte Spur wird
      lauter. Im Clubkampf kommt nach dem ersten Sieg die Melodie dazu, nach dem zweiten die dritte
      Stimme. Unter Dialogzeilen ist die Musik etwas leiser. An der Naht der Schleife kein Knacken
      (iPhone). Innenräume spielen 2 dB leiser als draußen.
- [ ] N2686. **Neue Musik Akt 1 und 2 im Spiel:** Maple Falls bei Tag und Nacht, das Haus, der
      Clubraum, das Diner mit der Jukebox, die Wege nach Cedar Creek, Cedar Creek bei Tag und Nacht,
      Riverton (Tag, Nacht, Pavillon, Schuppen), Ironwood (Tag, Nacht, Kantine, Feier), die
      Clubkämpfe (mit jedem Sieg kommt eine Stimme dazu). Zum Vergleich alt gegen neu: im privaten
      Repository hoerprobe/akt1/index.html und hoerprobe/akt2/index.html. Passen die Köpfe von
      Riverton (C Es G As, G Es C) und Ironwood (F As C, Des C)? „ok“ oder Notiz je Stück.
- [ ] N2687. **Musik Akt 3:** Silicon Bay (Tag, Nacht, Akademie), Port Delacroix (Tag, Nacht,
      drinnen), Fähre, Desert Springs (Tag, Nacht, drinnen), Wüstenzug, Busfahrt, die beiden
      Clubkämpfe. Erkennst du in Port Delacroix Miss Odiles Lied und in Desert Springs Miras reine
      Quarte? Alt gegen neu im privaten Repository: hoerprobe/akt3/index.html.
- [ ] N2688. **Rivalin wählbar:** Neues Spiel, „Rivalin Victoria“ wählen. Im Clubraum steht „Victoria
      Hale. Zeig mal, was eine Nadel hier wert ist.“, Juno sagt „Die war nicht nett. Aber sie war
      gut.“ Das Bild ist vorerst Victor, bis deine PixelLab-Bilder da sind. Im Spielmenü lässt sich
      die Wahl ändern (gilt ab dem nächsten Gespräch). Drei Sätze sind für beide Fassungen neu
      formuliert: „Und gegen dich.“ statt „gegen meinen besten Gegner“, „dein Gegenüber“ in der
      Kreidenacht, „Die Hales und die Whitlocks an einem Brett.“ im Saloon (Widerspruch genügt).
- [ ] N2689. **Schach am Brett erklärt:** Bei Lily (nach ihrer Springerrunde) erscheint zu „das ist
      die Gabel“ ein kleines Brett mit zwei Pfeilen vom Springer. Bei Mrs. Calloway sind die acht
      Springerziele markiert. Im Wohnzimmer zeigt Mama ihren Spieß in drei Bildern. In der Hütte
      zeigt Ward die Opposition, Kit das Quadrat. Insgesamt 15 Beispiele, wo möglich aus deinem
      Buch (7.1, 7.2, 7.6, 7.37, 8.35); für Fesselung und Opposition einfache Stellungen mit wenigen
      Steinen, weil das Buch dort volle Bretter zeigt. Das Brett verdeckt nie den Text; „Weiter“
      schließt es.
- [ ] N2690. **Tagesabläufe:** Die Figuren haben jetzt einen Tagesablauf nach der Spieluhr. Mit
      „Warten“ zu Abend und Nacht: Coach Delgado sitzt abends im Park, nachts im Diner; Big Joe
      abends auf der Bank vor der Kantine; Kinder sind nachts zu Hause; Mags ist im Diner immer
      da. Wer für den nächsten Schritt einer Aufgabe gebraucht wird, steht immer an seinem Platz.
- [ ] N2691. **Musik Akt 4:** Summit City (Tag, Nacht, Wards Hütte), Hochebene (Tag, Nacht), Fahrt
      zur Hochebene, Pinewood, Staubstraße, Seeufer, Herbst, Arena, Clubkampf gegen Ward und das
      Turnier (mit jedem Sieg eine Stimme mehr). Crossroads, Lagerfeuer und der Abspann zitieren
      jetzt die neuen Köpfe aller Orte: Erkennst du sie wieder? Alt gegen neu im privaten
      Repository: hoerprobe/akt4/index.html.
- [ ] N2692. **Szenenmusik mit gleichmäßiger Lautheit:** Stichproben aus allen Akten, etwa Titel,
      Ambroses Thema, das Nachtstück, Rosies Wagen, Port Delacroix Trauer (neu mit leisem zweitem
      Ansatz auf den langen Tönen), Nova, Abschied an der Treppe, Abspann. Klingt etwas zu platt
      gedrückt, oder fehlt dir ein Unterschied zwischen leise und laut? „ok“ oder Notiz je Stück.
- [ ] N2693. **Deine PixelLab-Figuren im Spiel:** Alle 134 Figuren und die Statisten sind
      eingebaut (fehlen noch Owen und der Bauer, bis dahin das alte Bild). Für das Stehen ist je
      Figur der passendste Zustand gewählt: Abe steht mit Teleskop und läuft ohne, der Bläser mit
      Posaune, der Straßenmusiker mit Instrument auf dem Rücken, Celeste mit Skateboard. Die
      Übersicht aller Figuren (Standbilder, Gehen und Rennen als Film, Sitzen, Liegen, Höhenfaktor)
      liegt im privaten Repository unter figurenprobe/index.html. Passt die Wahl?
- [ ] N2694. **Figurengrößen:** Jugendliche (Held, Heldin, Juno, Victor, Victoria …) sind auf etwa
      27,5 Pixel verkleinert, damit Erwachsene sichtbar größer sind; zwölf kleine Erwachsene (Big
      Joe, Darlene, Dr. Lin, Slick …) leicht vergrößert, Kinder bleiben. Stimmen die Größen
      nebeneinander, etwa im Clubraum und in der Kantine? Neue Spielstände beginnen jetzt um 8 Uhr
      (vorher 6), weil Kinder erst ab 7 Uhr draußen sind.
- [ ] N2695. **Deine PixelLab-Tiere im Spiel:** 58 Arten sind eingebaut, jede in der Größe aus der
      Zeichnung auf die Zielhöhe gerechnet (Hund bis zur Hüfte, Kuh knapp unter einem Erwachsenen).
      Für das Stehen ist der passende Zustand gewählt (Vierbeiner auf allen vieren, Präriehund und
      Murmeltier aufrecht als Wächter, Katze schläft, Krähe sitzt). Schwimmer behalten ihre Wellen,
      das Wasser ist in unsere Farbe umgefärbt (im Bayou Moorfarbe, halb durchsichtig). Ansehen:
      Park (Enten, Krähen), vor dem Haus (Hund, Katze), Bayou, Küste (Pelikan), Fähre (Delfin,
      Robbe). Sehr kleine Tiere (Maus, Spatz, Specht, Libelle, Krebs) sind nur etwa 6 Pixel hoch:
      zu klein? Übersicht im privaten Repository unter tierprobe/index.html.
- [ ] N2696. **Möbel verdecken Sitzende und Liegende (23.11.):** Beim Hinsetzen legt das Spiel den
      vorderen Teil des Möbels noch einmal über die Figur, im Bett die Decke bis auf den Kopf.
      Ansehen: Diner-Tresen, Clubraum, Wohnzimmersofa, Parkbank, Wards Sessel, nachts Oma Ruth in
      Ironwood und der Held in der ersten Nacht in seinem Zimmer (Kopf frei, Körper unter der
      Decke). Verdeckt die Vorderkante die Beine richtig, von hinten auch die Lehne? Wer mit dem
      Gesicht zu dir sitzt, bekommt nichts davor (Füße baumeln vorn). Notiz je Möbelart, falls die
      Grenze höher oder tiefer soll.
- [ ] N2697. **Liegebilder für Lucia und Oma Ruth:** Von den Sitz- und Schlafzuständen fehlen nur
      noch zwei (siehe RO51): Lucia und Oma Ruth im Bett. Bis dahin liegen sie mit ihrem Standbild
      gekippt unter der Decke, Kopf auf dem Kissen; bitte nachts in Ironwood ansehen, ob das reicht.
      Wortlaut für PixelLab (New State): „Sleeping, lying on the side in an invisible bed“ (so hat es bei
      den anderen Schlafbildern geklappt; steht auch in Mappe 15 als P2).
- [ ] N2698. **Nachlieferung 23.11. im Spiel:** Die Drohne schwebt, der Saugroboter fährt (eigenes
      Tier, Silicon-Bay-Akademie und Altstadt, etwa 8 × 8 Pixel), der Waschbär läuft auf vier Beinen,
      Owen (deine Lieferung vom Abend, mit Sitzen) und der Bauer sind neu.
- [ ] N2699. **Karteneditor 1.9, Figuren und Markierungen getrennt:** Editor öffnen (neu aus dem
      privaten Repository herunterladen). Oben steht „Figuren“ an und „Markierungen“ aus: Die Karte
      zeigt alle Figuren und Tiere ohne farbige Kreise. P schaltet die Figuren, M die Markierungen,
      der Browser merkt sich die Wahl.
- [ ] N2700. **Karteneditor 1.9, Zustand wählen:** Eine sitzende Figur anklicken, im Feld „Zustand an
      dieser Stelle“ auf „Boden“ tippen: Sie sitzt im Schneidersitz. „Zurück auf Standard“ stellt
      die Regel wieder her, Strg+Z nimmt zurück. Den Straßenmusiker anklicken und das Standbild
      „Idle“ wählen (Instrument in der Hand): Er zeigt es im Editor und nach dem Rückweg im Spiel.
      Tiere haben dort ihre Ruhezustände (sitzen, schlafen, grasen). Tiere in einem Ruhezustand
      bleiben im Spiel auf ihrem Feld, Schwimmer bewegen sich weiter (umgesetzt, Widerspruch genügt).
- [ ] N2701. **Tiere im Spiel (Nacht 23./24.11. geprüft):** Alle 61 Arten wurden an ihren Stellen im
      Spiel fotografiert. Eidechse, Murmeltier, Bisons und ein Hund standen in Kakteen oder auf
      gesperrten Feldern und sind versetzt. Sehr kleine Tiere (Maus, Spatz, Specht, Libelle, Krebs)
      sind jetzt 8 statt 6 Pixel hoch, weil sie mit 6 kaum zu erkennen waren (umgesetzt, Widerspruch
      genügt), ebenso Eichhörnchen, Frosch, Schmetterling und Drohne.
      Gehende Tiere rutschten (ein Gehzyklus trug sie 2,5- bis 3-mal so weit wie ihre Füße); die
      Gehbilder laufen jetzt passend zum Tempo schneller. Bitte ansehen: rutschen Kuh, Hund,
      Waschbär noch, wirkt das schnellere Gehen hektisch? Eule (auf dem Wasserturm in Cedar Creek)
      und Kojote nachts; der Eichelhäher sitzt morgens sichtbar im Baum (Vögel lagen vorher hinter
      Bäumen). Behoben: Die Tageszeit ging beim Neuladen verloren (immer wieder erster Morgen);
      bitte einmal am Abend neu laden, die Uhrzeit bleibt.
- [ ] N2702. **Deine Kartenänderungen vom 20.11. sind drin:** 20 der 24 Karten waren seitdem
      unverändert und sind ganz übernommen. In vier Karten (Maple Falls außen, Bibliothek, Landstraße
      und Landstraße mit offenem Gatter) blieben die Änderungen von später erhalten (Bänke im Maß,
      Zauntore entfernt, Lastwagen, Stuhl für Dex, Flohmarkttisch mit Fahrrad); veraltet waren nur
      die alten Tore und Bänke in Maple Falls außen. Deine Notizen: Carla versperrt den Weg zum Club
      nicht mehr, die Transparenz am Ausgang ist drin, das geschlossene Gatter an der Landstraße
      sperrt jetzt bis zur Tafel, die Fußmatten liegen direkt hinter den Türen. Nachgebessert, damit
      alles begehbar bleibt: Treppe im Dachboden, die drei grünen Häuser in Maple Falls (je eine
      eigene Kollision nach den Wänden, das östliche 7 Pixel nach links, sonst über dem Kartenrand),
      Hocker in der Drechslerei, Buch im Archiv, Kellerausgang im Archiv nur in der Mitte, Matte am
      Umzugstag, Vogelscheuche an der Landstraße stand viermal übereinander. Bitte diese Stellen im
      Spiel ansehen und den neuen Editor laden.
- [ ] N2703. **Fußmatten hinter den Türen, spielweit:** Nach deinem Vorbild im Diner und Clubraum
      liegen jetzt alle 118 Fußmatten in 97 Innenräumen perspektivisch direkt hinter der Tür in der
      Südwand, und die Tür ist dort zu 75 % deckend, damit man die Matte dahinter erkennt (wie deine
      Notiz im Clubraum; umgesetzt, Widerspruch genügt). Ansehen: Laden in Ghost Town, Bahnhofshalle
      Riverton, Arena-Halle, Kantine Ironwood (drei Matten vor zwei Flügeln).
- [ ] N2704. **Bild für Dime fehlt (24.11.2026):** Dime, der Anführer der Blitzspieler unter der
      Brücke am Kanalweg (Weg Riverton–Ironwood, Mann um 40, redet ununterbrochen), hat noch keinen
      Figurenbogen und erscheint als Platzhalterquadrat. Bitte in PixelLab erstellen wie die anderen
      Erwachsenen (4 Richtungen, Gehen, dazu Sitzen auf einem Stuhl, weil er am Brett sitzt), etwa:
      „40 year old street chess hustler, hoodie and cap, lively, talkative“. Hochladen nach ki-roh/,
      dann baue ich ihn ein. Außerdem jetzt behoben: Die Joggerin auf der Landstraße war ebenfalls
      ein Quadrat (sie lud den Bogen nicht), sie ist jetzt richtig zu sehen.
- [ ] N2705. **Ambrose als Begleiter (24.11.2026):** Geh im Park von Maple Falls zu den Skatern
      (nach der ersten Lektion auf dem Dachboden). Ambrose erscheint durchsichtig neben dir, sagt
      etwas, du antwortest in Gedanken (kursiv, Gedankenzeichen), danach ist er wieder weg; an
      derselben Stelle kommt er nicht noch einmal. Auf 86 Karten gibt es 126 solcher Stellen,
      höchstens eine alle 30 Sekunden. In Gesprächen mit anderen steht er bei jeder Zeile neben
      dir, seine Zeilen sind kursiv mit „nur du hörst ihn“. Bitte im Hoch- und Querformat ansehen.
      **Antwort:** „N2705 ok“ oder was stört.
- [ ] N2706. **Kartenwahl vor der Partie (25.11.2026):** Wähle vor einer Partie zwei oder drei
      Karten. Die Kartenreihe bleibt in voller Höhe sichtbar, darunter steht nur die Erklärung der
      zuletzt angetippten Karte; der Knopf „Mit N Karten spielen“ bleibt erreichbar. Hoch und quer.
      **Antwort:** „N2706 ok“ oder was stört.
- [ ] N2707. **Geschlecht nur beim Start (25.11.2026):** Beim Neubeginn wählst du mit dem Namen
      Held oder Heldin und Rivale oder Rivalin; ein Satz sagt, dass die Wahl für das ganze Spiel
      gilt. Im Spielmenü steht die Wahl nur noch zur Ansicht, den Namen kannst du dort weiter ändern.
      Schon umgesetzt; wenn du doch eine kleine Einstiegssequenz Schritt für Schritt möchtest,
      genügt ein Satz.
      **Antwort:** „N2707 ok“ oder was stört.
- [ ] N2708. **Partiebesprechung mit Ambrose (25.11.2026):** Spiele den ersten Clubkampf gegen den
      Coach. Danach kündigt Ambrose an, dass ihr die Partie im Tagebuch besprechen könnt. Im
      Tagebuch bei der Partie „Besprechen“ antippen: Brett mit Zugmarken, Ambrose darüber, ⏮ und ⏭
      springen zu den wichtigen Stellen. Am Anfang sagt er nur, wo ein Fehler oder ein guter Zug
      war; ab Ende Akt 1 nennt er den besseren Zug und Begriffe, die du schon kennst; ab Ende Akt 3
      auch die Folge. Fehlt Ambrose (Tiefpunkt, nach dem Abschied), erscheinen die Sätze als Notiz.
      Hoch und quer.
      **Antwort:** „N2708 ok“ oder was stört.
- [ ] N2709. **Besprechung sofort bereit (26.11.2026):** Spiel im Abenteuer eine Partie zu Ende
      (etwa den Clubkampf gegen Coach Delgado in Maple Falls), öffne gleich danach das Tagebuch,
      „Meine Partien“, und tippe auf „Besprechen“. Erwartet: Ambrose beginnt sofort, ohne den Satz
      „Einen Augenblick …“. Nur wenn du sehr schnell gezogen hast, rechnet er kurz. Eine
      Schach960-Partie hat in der Liste nur „Ansehen“, kein „Besprechen“.
      **Antwort:** „N2709 ok“ oder ob eine Rechenphase kam und wie lange.
- [ ] N2710. **„Soll ich es dir zeigen?“ (26.11.2026):** Spring in einer Besprechung mit ⏭ zu einem
      Fehler oder Patzer. Ambroses Satz endet mit einer Frage wie „Soll ich dir den besseren Weg
      zeigen?“, darunter der Knopf „Zeig es mir.“. Tippe darauf: Das Brett spielt den besseren Weg
      Zug für Zug vor, die Blase nennt die Züge, unten stehen „Zug 1 von …“ und „Zurück zur Partie“
      (zurück an dieselbe Stelle). Früh im Spiel zeigt er nur einen Zug, nach dem Ende von Akt 1 bis
      zu vier, nach Akt 3 bis zu sechs Halbzüge. Ohne Ambrose heißt der Knopf „Besseren Weg zeigen“.
      **Antwort:** „N2710 ok“ oder was stört.
- [ ] N2711. **Genauere Sätze (26.11.2026):** Besprich nach dem Ende von Akt 1 eine Partie mit einem
      Fehler und prüfe am Brett, ob stimmt, was Ambrose sagt: welche Figur auf welchem Feld hing
      oder was gedroht war („Danach stand dein Läufer auf g5 ohne Schutz.“), was es gekostet hat
      (immer als Figur, „Das kostet dich den Läufer.“, nie in Bauern), wie es vorher stand („Dabei
      standest du im Endspiel gut da.“) und beim brillanten Zug, welche Figur geopfert wurde.
      **Antwort:** „N2711 ok“ oder jeden Satz, der nicht zum Brett passt, mit Zug.
- [ ] N2712. **Rückbezüge und Geschichte (26.11.2026):** Spiel eine Aufgabenrunde bei einem Lehrer
      (etwa Sam im Club von Maple Falls) und danach zwei Partien, in denen dir ein ähnlicher Fehler
      passiert. In der zweiten Besprechung sagt Ambrose höchstens zweimal Sätze wie „Genau das war
      Thema bei Sam.“ oder „Das ist dir schon in der Partie gegen … passiert.“ und erzählt höchstens
      eine kurze Geschichte aus seiner Zeit (Kaffeehaus, Dampfer), nur zu einem Begriff, den du schon
      gelernt hast. Ist Ambrose nicht da (Tiefpunkt), gibt es keine Geschichte.
      **Antwort:** „N2712 ok“ oder was stört.
- [ ] N2713. **Hauptfiguren sprechen dich an (25.11.2026):** Nach der ersten Nacht auf dem
      Dachboden zur Bushaltestelle in der Straße von Maple Falls gehen und auf der Straße an Juno
      vorbeilaufen, ohne sie anzutippen. Erwartet: Der Held bleibt stehen, über Juno erscheint kurz
      ein „!“, sie kommt zu ihm, beide schauen sich an, und ihr Gespräch beginnt von selbst („Ein
      Mädchen mit zwei Zöpfen kommt von der Bushaltestelle auf dich zu …“). Danach im selben
      Abschnitt der Geschichte noch einmal vorbeigehen: Sie spricht nicht noch einmal an. Statisten
      und Figuren aus Nebenaufgaben sprechen nie von selbst an. Fühlt es sich zu aufdringlich oder
      zu selten an? Hoch und quer.
      **Antwort:** „N2713 ok“ oder was stört.
- [ ] N2714. **Häuser und Tiere (25.11.2026):** 1. In Maple Falls durch die schmale Lücke
      zwischen den Villen laufen, dann zwischen Diner und Schule hoch: Der Held bleibt ganz
      sichtbar, Zaunpfahl und Hauswand decken ihn nicht mehr. Hinter den Häusern verschwindet er
      wie bisher unter dem Dach. 2. Vor dem Whitlock-Haus sitzt die Katze auf dem Gehweg: direkt
      vor sie stellen, Knopf „Verscheuchen“, sie läuft ein paar Felder weg. Gegen sie laufen: Nach
      etwa einer Sekunde weicht sie von selbst aus. 3. Auf Bänken und an Figuren sitzen keine Tiere
      mehr auf dem Schoß. Fällt dir noch ein Haus auf, hinter dem der Held falsch verschwindet,
      nenne Karte und Stelle.
      **Antwort:** „N2714 ok“ oder was auffällt.
- [ ] N2715. **Alle Schachvarianten spielbar (25.11.2026):** Am schnellsten am Varianten-Tisch
      in der Raststätte von Crossroads: Ambrose bietet dort Schach960, Drei-Schach, Atomschach,
      König der Hügel, Königsrennen, Räuberschach, Nebelschach und Entenschach an; Tandem spielst
      du dort mit Ambrose gegen Slick. Je eine Partie bis zum Ende spielen und auf die Regel achten:
      Drei-Schach endet nach dem dritten Schach, im Atomschach explodiert jeder Schlag mit den
      Nachbarfeldern, bei König der Hügel gewinnt der König auf d4, e4, d5 oder e5, im Königsrennen
      gewinnt, wer zuerst die achte Reihe erreicht (Schach geben ist verboten), im Räuberschach
      muss man schlagen und gewinnt, wer alles verliert, im Nebel siehst du nur, was deine Figuren
      erreichen, im Entenschach setzt du nach jedem Zug die Ente auf ein freies Feld, im Tandem
      kannst du geschlagene Figuren deines Partners einsetzen. Dazu an ihren Orten, mit eigener
      Stimmung und einem Geschenk danach: Drei-Schach bei Juniper (Weg Pinewood–Ghost Town,
      Kreidefels), Atomschach bei Bell (Prärie), König der Hügel bei Abe (Weg Ghost Town–Capital),
      Königsrennen bei Earl (Weg Wüste–Summit), Räuberschach bei Ezra und Tandem am Lagerfeuer
      (Pinewood Camp), Nebelschach bei Theron (Bayou), Entenschach bei Ray im Sturmkeller (Prärie,
      Entenfeld), Falke und Bison bei Kira (Hochebene), Drache bei Sol am Drachenbrunnen (Summit
      City, abends). Besprechen kann Ambrose diese Partien nicht, nur die klassischen.
      **Antwort:** „N2715 ok“ oder Variante und was nicht stimmt.
- [ ] N2716. **Lage im Dialog passt zur Karte (25.11.2026):** Nach dem Park Richtung Cedar Creek
      gehen. Das Mädchen mit dem Stirnband (Nia) steht halb auf der Landstraße, in der oberen Spur;
      unten kommt man an ihr vorbei, und ihr erster Satz „versperrt halb den Weg“ passt zum Bild.
      Der Wanderer mit dem gelben Hut steht am Wegrand im Gras, nicht mehr mitten auf der Straße,
      und der Text sagt „steht am Wegrand“. In Cedar Creek an der Haltestelle (Samstag) steht dein
      Rivale mit dem Tablet in beiden Händen, und der Text sagt „steht“. Am Varianten-Tisch in
      Crossroads gibt es jetzt auch Falke und Bison und den Drachen; nach Nebel, Ente und Tandem dort
      kommt eine Rückmeldung.
      **Antwort:** „N2716 ok“ oder was nicht passt.
- [ ] N2717. **Drechslerei und Waschsalon, wer auf dich zukommt (25.11.2026):** In Cedar Creek steht
      Mr. Dunmore in der Drechslerei vor der Drechselbank (rechts im Raum), nicht mehr mitten im
      Raum; der erste Satz „dreht ein Stück Ahorn auf der Drechselbank“ passt. Im Waschsalon sagt der
      erste Satz „Am Ladentisch neben dem Automaten steht ein alter Mann …, einen Korb voll bunter
      Wäsche im Arm“. Wer auf dich zukommt (Turnierleiterin, Dot, Lou, Tamsin, Ray, Haraldsen), wird
      im ersten Satz als kommend beschrieben, nicht bei der Arbeit an seinem Platz.
      **Antwort:** „N2717 ok“ oder was nicht passt.
- [ ] N2718. **Tiere, Gullys, Bänke (25.11.2026 abends):** 1. Maple Falls, Bushaltestelle: Keine
      Taube steht auf Juno; sitzende Tauben halten dich auf und lassen sich verscheuchen. 2. Park:
      Die Enten bleiben im Teich. 3. Straße: Gullys liegen am Bordstein, nicht unter der gelben
      Linie. 4. Park abends: Coach, Lily, Calloway und Owen sitzen auf den Seitenbänken vor der
      Lehne, nicht auf der Armlehne; Jo auf der Bank an der Hauswand schaut von der Lehne weg;
      Abernathy sitzt tagsüber auf der Schachbank. 5. Capital Arena, Raststätte, Akademie, Hütte,
      Seeufer: Victor, Nova, Kade, Lin, Haraldsen, Kit und der Wanderer sitzen, wo der Text es sagt.
      **Antwort:** „N2718 ok“ oder was auffällt.
- [ ] N2719. **Gefahrenradar (25.11.2026):** In einer Partie mit Karten die Karte „Gefahrenradar“
      ausspielen. Rot umrandet sind jetzt nur noch eigene Figuren, die der Gegner sofort mit
      Gewinn schlagen kann (angegriffen und nicht ausreichend gedeckt, gezählt wie in Kapitel 1),
      dazu der König, wenn Matt droht. In den Feldern steht kein „W1“ mehr. Ein ungedeckter Turm
      auf h1, den nichts angreift, bleibt ohne Markierung. Unter dem Brett sagt eine Zeile, was Rot
      bedeutet, oder dass gerade nichts in Gefahr ist.
      **Antwort:** „N2719 ok“ oder Stellung und was falsch markiert ist.
- [ ] N2720. **Kiosk (25.11.2026):** Bei Mr. Patel etwas kaufen. Unter den Münzen steht danach
      „Gekauft: … Im Rucksack: 1.“, und die Münzzahl blinkt kurz auf. Jede Ware nennt, wie viele
      Stück du schon hast. Eine Karte, die man aufbraucht (etwa ein Joker), kauft das erste Tippen
      nicht noch einmal, wenn du sie schon hast: Der Knopf fragt „Noch eine … ? Zum Kaufen noch
      einmal tippen.“ Erst das zweite Tippen kauft. Dauerhafte Karten und Dinge (Limo, Gegenstände)
      gibt es weiter nur einmal.
      **Antwort:** „N2720 ok“ oder was auffällt.
- [ ] N2721. **Tagebuch, Meine Partien (25.11.2026):** Ein neues Spiel beginnen und eine Partie
      spielen. Im Tagebuch unter „Meine Partien“ stehen nur noch die Partien dieses Spiels, nicht
      die aus einem früheren Durchlauf. „Gegen Ambrose: gewonnen · 0 Züge“ kam von der Testhilfe
      „Gewinnen“, die die Partie ohne einen Zug beendet: Solche Partien zeigen jetzt kein
      „Ansehen“ mehr (es gäbe nichts nachzuspielen). Eine Partie in einer Variante (Ente, Nebel,
      Tandem) zeigt ihre echte Zugzahl statt „0 Züge“, ebenfalls ohne „Ansehen“. „Besprechen“ erscheint wie bisher erst, nachdem der Coach die
      Besprechung nach dem ersten Clubkampf angekündigt hat.
      **Antwort:** „N2721 ok“ oder was auffällt.
- [ ] N2722. **Namensfeld und Eingaben im Dunkelmodus (25.11.2026):** Das Handy auf dunkle
      Darstellung stellen und ein neues Spiel beginnen. Das Namensfeld ist weiß mit dunkler
      Schrift und gut lesbar, ebenso jedes andere Eingabefeld im Spiel. Die Auswahlknöpfe (etwa
      Held oder Heldin) sind cremefarben mit goldenem Rand, der gewählte hebt sich ab.
      **Antwort:** „N2722 ok“ oder Bildschirm und was schlecht lesbar ist.
- [ ] N2723. **Knöpfe Tagebuch und Menü (25.11.2026):** Im Hochformat und im Querformat stehen
      📖 und ☰ weiter vom Rand und vom Steuerkreuz weg, etwas tiefer, und nicht mehr in der runden
      Ecke des iPhones. Beide lassen sich mit dem Daumen treffen, ohne das Steuerkreuz zu
      berühren. Im Gespräch stehen 📖 und ☰ oben rechts nebeneinander auf einer Höhe, die Münzen
      in derselben Zeile links daneben (vorher saß 📖 am iPhone eine Notch-Höhe tiefer und weiter
      links). Auch Meldungen und das Ortsschild rücken oben näher an den Rand.
      **Antwort:** „N2723 ok“ oder Format und was stört.
- [ ] N2724. **Runde Pfeilknöpfe (25.11.2026):** In einer Vorführung oder Zeigefolge (etwa ein
      Brettbeispiel im Dialog) sind die runden ◀ ▶ hell (creme mit goldenem Rand und dunkler
      Schrift) und gut zu sehen, auch auf dunklem Grund.
      **Antwort:** „N2724 ok“ oder wo ein runder Knopf schlecht zu sehen ist.
- [ ] N2725. **Jo spielt nach dem ersten Sieg von vorn (25.11.2026):** Gegen Jo im Park
      gewinnen, dann „Noch eine.“ Jo sagt jetzt „Aber diesmal von vorn, mit allen Figuren“, stellt
      neu auf, und die Partie beginnt aus der Grundstellung als ganze Partie. Dasselbe gilt für
      alle Straßengegner mit fester Stellung (Rosa, Nia, Schaffner, Harlan, Dash, Schiffskoch,
      Batiste, Buck, Sol, Mags, Kreidenacht): nach dem ersten Sieg die Grundstellung. Gleich
      bleiben die Story-Partien (Victor, Fernpartien, 1858, Meisterproblem, Testteams,
      Simultan), der Stream (die Zuschauer wählen den Zug) und Gegner, deren Stellung ohnehin
      jedes Mal wechselt (Gus, Joggerin, Hollis, Dime).
      **Antwort:** „N2725 ok“ oder Gegner und was nicht passt.
- [ ] N2726. **Warten und Schlafen mit Zeitraffer (25.11.2026):** Im Menü „Warten …“ bis Nacht
      wählen, an einer Bank „Ausruhen“ und im eigenen Bett „Schlafen“. Gut zwei Sekunden lang zieht
      die Sonne über einen Bogen über dem Horizont, der Himmel wird golden, rot, dann dunkel, der
      Mond geht auf, Sterne erscheinen, und die Zeiger der Uhr laufen zur Zielzeit (Uhrzeit
      darunter). Beim Schlafen steht „Du schläfst …“, und es wird Morgen. Zum Ende blendet es aus,
      und die Karte steht schon im neuen Licht. Ein Tippen überspringt.
      **Antwort:** „N2726 ok“ oder was zu schnell, zu langsam oder unschön ist.
- [ ] N2727. **Das Brett steht still (25.11.2026):** Eine Partie mit Uhr und Karten spielen,
      im Hoch- und im Querformat, am besten eine Begegnung mit erzähltem Einstieg (etwa Jo im
      Park). Das Brett bleibt an seiner Stelle, wenn der Einstieg nach dem ersten Zug
      verschwindet, Sprechblasen kommen, du eine Karte spielst, „… überlegt“ erscheint und am
      Ende „Weiter“ statt der Knöpfe dasteht. Hoch steht oben die Uhr des Gegners, darunter das
      Brett, und nur der Bereich darunter (eigene Uhr, Karten, Knöpfe) lässt sich rollen. Quer
      steht die Uhr des Gegners rechts oben neben seinem Namen.
      **Antwort:** „N2727 ok“ oder wann das Brett noch springt.
- [ ] N2728. **Fenster mit Weiter-Knopf (25.11.2026):** Einen Fund mit Bild aufheben (etwa auf
      dem Weg von Maple Falls nach Cedar Creek). Das Fenster füllt jetzt fast den ganzen
      Bildschirm, das Bild ist ganz zu sehen, darunter Text und ein goldener „Weiter“-Knopf, ohne
      Rollen, hoch und quer. Steuerkreuz und Aktionsknopf ruhen, solange es offen ist; Tagebuch und
      Menü bleiben unten frei. Auch Ergebnis, Belohnung, Tagebuchseite, Vorführung und
      Gedächtnisstellung zeigen ihren Knopf immer: Ist der Text lang, rollt nur der Text, der Knopf
      bleibt unten stehen.
      **Antwort:** „N2728 ok“ oder Fenster und was nicht passt.
- [ ] N2729. **Porträts für alle (25.11.2026):** Nach einer Partie (etwa gegen Victor) zeigen
      Ambrose („Bin ich das.“) und alle Sprecher wieder ihr Porträt; vorher fehlte es, wenn das
      Spiel nach der Partie eine neue Version nachlud. Figuren ohne eigenes Porträt zeigen ihr
      eigenes Gesicht aus der Figur: der Wanderer auf der Landstraße mit gelbem Hut und grauem
      Bart, Statisten wie der Lkw-Fahrer im Diner in ihrer Sprechblase.
      **Antwort:** „N2729 ok“ oder wo ein Porträt fehlt oder nicht passt.
- [ ] N2730. **Wer spricht, ist da (Akt 1, 25.11.2026):** Mama lädt im Wohnzimmer zum Essen ein,
      ihr geht ins Diner, Mama steht an der Theke, Hector dahinter; danach seid ihr zu Hause. Am
      Morgen nach der ersten Nacht ruft Mama von unten herauf, dann fällt die Haustür zu. Im
      Clubraum nach der ersten Nadel stehen Victor (oder Victoria) und Graham Hale im Raum und gehen
      nach der Partie sichtbar zur Tür. Beim Aufbruch nach Ironwood steht der Held vor dem Haus bei
      Juno und dem Rad. In Cedar Creek spielt die Ankunft nach dem Betreten des Orts (Ivy und Jonah
      sind zu sehen); die Sternennacht hat Mae, Dex und Mrs. Okafor am Steg; Coach und Sam stehen
      an der Haltestelle und beim Clubkampf im Lesesaal; Mrs. Okafor wartet im Archiv. Im Epilog
      schickt das Brett im Zimmer den Helden auf den Dachboden, wo Lily an der Treppe steht.
      **Antwort:** „N2730 ok“ oder wer spricht, ohne da zu sein.
- [ ] N2731. **Juno begleitet dich (25.11.2026):** Juno steht nach dem Aufbruch am Ortsschild im
      Park. Nach dem Gespräch geht sie hinter dir her, über Landstraße und Flussweg; am Obststand
      steht sie neben dir, wenn sie den Dollar in die Dose legt, und sie geht bis zur Busfahrt nach
      Hause mit.
      **Antwort:** „N2731 ok“ oder wo sie zurückbleibt oder im Weg steht.
- [ ] N2732. **Joystick und schräges Laufen (26.11.2026):** Draußen (etwa im Park von Maple
      Falls) den Daumen auf den Joystick unten rechts legen und schräg ziehen. Der Held läuft
      schräg, so schnell wie geradeaus, und zeigt das schräge Laufbild; ganz an den Ring gezogen
      rennt er. Schräg gegen eine Wand oder einen Zaun ziehen: Er rutscht an ihr entlang, statt
      stehen zu bleiben. Mit Juno als Begleiterin (Weg nach Cedar Creek) schräg laufen: Juno folgt
      schräg und geht nicht durch Ecken. Tagebuch 📖 und Menü ☰ liegen unten links nebeneinander,
      hoch und quer. Im Menü „Joystick links“ wählen: Joystick links, Aktionsknopf und Knöpfe rechts.
      Quer liegt der Joystick immer links.
      **Antwort:** „N2732 ok“ oder ob Größe, Lage oder Rennschwelle (80 % Ausschlag) stören.
- [ ] N2733. **Keine Zeitlupe nach dem Kartenwechsel (26.11.2026):** Auf dem iPhone in Maple
      Falls ins Haus und wieder hinaus, in den Park und zurück, einmal reisen. Gleich nach jedem
      Wechsel loslaufen: Der Held läuft sofort in normalem Tempo, auch wenn das erste Bild kurz hakt.
      **Antwort:** „N2733 ok“ oder was auffällt (wie lange es hakt).
- [ ] N2734. **Die Kamera zeigt, was der Text beschreibt (26.11.2026):** Zu Fuß am Fluss entlang
      nach Cedar Creek gehen (oder einen Spielstand vor der Ankunft nehmen). Die Ankunft läuft
      jetzt erst, wenn du in Cedar Creek stehst. Bei „In der Mitte … steht die Bibliothek“ fährt
      die Kamera zur Bibliothek, bei „Auf ihrer Treppe sitzen zwei Kinder“ zu den Zwillingen, bei
      Junos „Hier flüstert sogar die Straße“ zurück zu dir; du bleibst stehen. Die Zeile erscheint
      erst, wenn die Kamera angekommen ist, und die Kamera bleibt dort, bis du weitertippst. Ein
      Tippen während der Fahrt springt ans Ziel. Das Ziel liegt über dem Textfenster (quer links
      daneben). Tempo: das Dreifache des Zurückgleitens der Kamera beim Stehenbleiben, etwa 6,7
      Kacheln je Sekunde, weich an- und abgebremst (je ein Drittel der Strecke); ab 12 Kacheln wird
      die Kamera unterwegs schneller, höchstens dreimal so schnell. 12 Kacheln dauern so 3 s, ein
      Weg über eine ganze große Karte (100 Kacheln) gut 8 s, sehr kurze Wege 0,8 s. Passt das
      Tempo? Die Werte lassen sich leicht ändern (Faktor 3, Schwelle 12 Kacheln, Spitze dreifach). Dasselbe bei allen Ankünften zu Fuß (Riverton, Ironwood,
      Silicon Bay, Port Delacroix, Desert Springs, Summit City, Crossroads, Pinewood Camp, Ghost
      Town, Capital Arena), beim Einzug in Birch Lane, im Wohnzimmer am ersten Abend, im Park bei
      Mr. Abernathy und am Steg, im Clubraum bei Sam und in der Kantine von Ironwood.
      **Antwort:** „N2734 ok“, oder „schneller“/„langsamer“, oder Ort, Zeile und was nicht passt.
- [ ] N2735. **Keine Dialogzeile gestrichen (26.11.2026):** Die Zeilen, die beim Aufräumen der
      Anwesenheit weggefallen waren, sind zurück, jeweils dort, wo die Figuren stehen: Mr. Pratt
      und Mr. Hale im Clubraum, der schwarze Wagen vor dem Haus, das Archiv in Cedar Creek mit der
      Wendeltreppe am Eingang, Mamas Morgen im Wohnzimmer (sie nennt dabei den Coach), „um acht“
      am Abend in Cedar Creek. Bitte diese Stellen anspielen: Passt die Zeile zu dem, was du
      siehst, und fehlt dir eine Zeile, die du von früher kennst?
      **Antwort:** „N2735 ok“ oder Ort und Zeile, die fehlt oder nicht passt.
- [ ] N2736. **Juno und Mama gehen mit (26.11.2026):** Juno folgt dir ab Akt 2 bis zur Arena,
      Mama auf der Fähre und ab Desert Springs. Sie laufen hinter dir her, schräg mit, und stehen
      nach einem Gespräch an der neuen Stelle, wenn sich etwas ändert. Bitte je einen Ort
      ablaufen (Juno etwa in Riverton, Mama in Desert Springs).
      **Antwort:** „N2736 ok“ oder wo sie fehlen, hängen bleiben oder im Weg stehen.
- [ ] N2737. **Deine Lieferung vom 26.11. ist eingebaut:** Das Testteam sind jetzt Zoe (mit
      Weste), Imani und Benji mit eigenen Figuren statt drei gleicher Statisten. Nia, Kira, Theo,
      Victor und Ezra halten, was ihr Dialog erzählt (Buch, Brett, Laptop, Schachuhr). Alle
      sitzenden Figuren haben ein Sitzbild, keine steht mehr neben ihrem Stuhl. Neue Porträts:
      Zoe mit Weste, Kellner im Kaffeehaus London, Ward, Slick, Big Joe, Nova, Mira, Dr. Lin.
      Bitte das Testteam in Ironwood und an der Landstraße ansehen und ein Gespräch mit Ward
      oder Nova führen.
      **Antwort:** „N2737 ok“ oder Figur und was nicht passt.
- [ ] N2738. **Figuren kommen sichtbar herein und gehen sichtbar hinaus (26.11.2026):** Den
      Clubkampf gegen Coach Delgado gewinnen. Nach der Ergebniskarte kommt Mr. Pratt durch die
      Tür herein; Hale und {rivale} stehen noch nicht im Raum. Direkt nach der Nadel und Pratts
      Heimweg erzählt der Dialog den schwarzen Wagen, ohne dass du den Coach noch einmal
      ansprechen musst. Bei „Dann steht er in der Tür und kommt herein“ treten Hale und {rivale}
      in der Tür auf; Hale geht zum Coach, {rivale} ans Fenster. Pratt geht bei „Dann geht er
      wieder.“ hinaus. Nach der Partie gegen {rivale} gehen beide zur Tür und verschwinden dort,
      die Tür ist danach frei. Allgemein: Wer nach einer Partie oder einem Gespräch neu auf eine
      Karte kommt, erscheint am nächsten Eingang und läuft zu seinem Platz; wer geht, geht
      sichtbar hinaus. Außerdem: Beim ersten Clubbesuch kommt Juno bei „Aufstellung! Juno …“ mit
      herein; in Ironwood kommt Mama bei „Als Mama in der Tür steht …“ durch die Tür zu Big Joe;
      nach der Sternennacht in Cedar Creek bringt „Dann geht ihr hinüber in den Lesesaal“ dich in
      den Lesesaal. Hale sagte bisher „Wir haben um vier den Termin“, obwohl es nach Pratts
      Heimweg schon Abend ist; jetzt „Wir haben heute Abend noch einen Termin“ (Widerspruch genügt).
      **Antwort:** „N2738 ok“ oder Ort, Figur und was nicht passt.
- [ ] N2739. **Neue Gemini-Bilder (26.11.2026, erstmals über die Schnittstelle):** Im Gespräch
      zeigen Wren, Ike, der Fährmann, Gideon, die Bläserin, Odile, Dot und die Turnierleiterin
      jetzt echte Porträts mit Mienen. In der Raststätte (Akt 4) erscheint bei Novas erstem
      echten Lächeln ein großes Bild. Am Weg Pinewood–Ghost Town zeigen Typenschild Z-1, lose
      Seite und Metallbauer ein Fundbild. Auf den Karten: offene Eisentore an den Pforten in Maple
      Falls, helle Lattentore am Weg Riverton–Ironwood, das Schleusentor in Lockport von der
      Seite, ein Rolltor innen in der Garage von Desert Springs, ein grauer Stolleneingang im
      Steinbruch, ein verstaubtes Regal im Laden von Ghost Town, eine Waage mit Kürbis auf dem
      Kürbishof, Wegweiser ohne Grasfuß auf Sand und Erde. Rasthaus und Flachdach im Schnee (B22,
      K17) sind zurückgezogen: Die Raststätte liegt im milden Winter ohne Schnee (Widerspruch
      genügt). Passt alles, und lassen sich die Pforten durchgehen?
      **Antwort:** „N2739 ok“ oder Notiz je Bild.
- [ ] N2740. **Gehaltener Joystick über den Kartenwechsel und Brett in Safari (26.11.2026):**
      (1) Draußen in Maple Falls den Joystick nach rechts halten und über den rechten Rand in den
      Park laufen, ohne loszulassen: Auf der neuen Karte bleibt der Held einen Augenblick stehen
      (wie bisher, damit niemand gleich in den nächsten Auslöser läuft) und läuft dann von allein
      weiter. Früher musste man loslassen und neu drücken. Mit der Tastatur genauso.
      (2) Auf dem iPhone in Safari (nicht als installierte App) eine Partie beginnen und den
      ersten Zug machen: Das Brett springt nicht mehr nach oben, es steht vom ersten Zug an still.
      **Antwort:** „N2740 ok“ oder was springt oder stockt.
- [ ] N2741. **Weitere Gemini-Bilder auf den Karten (27.11.2026):** Pinewood: vier der acht
      Hütten sind neu (zwei mit Veranda und Bank, zwei mit roter Tür und Steinkamin). Capital
      Innenstadt: ein dunkles Backsteinhaus mit grauer Markise, streng von vorn, ohne Schrift.
      Park Maple Falls: das Wartehäuschen von hinten mit Glasrückwand und Bank. Bergstraße: ein
      Viehgitter quer über die Straße. Seeufer: das Fährhaus mit Uhr im Giebel. Ghost Town: rote
      Steine und Kieshaufen ohne Grasbüschel. Goldmine: die Goldader als Teil der Stollenwand.
      Laden in Ghost Town: das Fenster ist vernagelt. Nicht eingebaut (Widerspruch genügt): die
      neue Kegelbahn (zeigt modernes Bowling mit zehn Kegeln), der Bildschirmtisch (zu klein
      gezeichnet), die Kellertreppe (muss zur Treppe im Archiv passen).
      **Antwort:** „N2741 ok“ oder Ort und was nicht passt.
- [ ] N2742. **Archiv in Cedar Creek und Preise (27.11.2026):** Im Archiv zuerst Mrs. Okafor
      ansprechen, nicht den Karton, dann den Karton öffnen und die Erzählung von 1858 hören. Die
      Quest „Ein Name im Archiv“ ist danach abgeschlossen, und das Programmheft führt zur
      Erinnerung New York; früher blieb sie hängen. Außerdem kosten elf späte Werkzeugkarten je
      20 Münzen mehr (etwa Elementarmatt im Fanshop 150, Erkennungsbild in Crossroads 180), weil
      seit Mitte November mehr Belohnungen dazukamen (Widerspruch genügt). Fühlt sich das Sparen
      in Akt 3 und 4 noch gut an?
      **Antwort:** „N2742 ok“ oder was hängt oder zu teuer wirkt.
- [ ] N2743. **Schnellerer Kartenwechsel, ein Spiel für die ganze Oberwelt (27.11.2026):** Beim
      Wechsel von Karte zu Karte wird nicht mehr das ganze Spiel neu aufgebaut, nur die Karte;
      Figuren, Kacheln und Bilder, die schon da waren, bleiben geladen. Am Rechner war die neue
      Karte etwa doppelt so schnell da (gedrosselt wie ein schwaches Handy 1,8 s → 0,8 s), und der
      Held läuft sofort flüssig. Bitte auf dem iPhone in Maple Falls ein paar Mal Haus, Park und
      Clubraum wechseln, dann eine Partie spielen und zurück in die Stadt: Kommt jede Karte schnell
      und richtig (Hintergrund, Figuren, Winterfarben), stockt oder flackert etwas, oder bleibt ein
      Bild der alten Karte stehen? Nach längerem Spielen (eine halbe Stunde) bitte darauf achten,
      ob Safari die Seite neu lädt (Speicher).
      **Antwort:** „N2743 ok“ oder welche Karte falsch oder langsam kam.
- [ ] N2744. **Hauptmenü, Spielstände und Startbild (27.11.2026):** Abenteuer neu öffnen (App ganz
      schließen oder neuer Tab). Erst läuft das Startbild (knapp 8 s, auf deinen Wunsch doppelt so lang wie der erste Entwurf; Tippen überspringt es; am Ende bleibt das Bild mit dem Titel stehen, bis du auf das blinkende „Weiter“ tippst): Ein
      Schachbrett wird zum Weg, Held und Ambrose ziehen los, Ortsschilder ziehen vorbei, dahinter
      schwenkt ein gemaltes Panorama (Gemini) von Maple Falls bis zur Arena, am Ende steht der
      Titel. Danach kommt das Hauptmenü mit „Fortsetzen“ (Figur, Name, Akt, Ort, Spielzeit), „Neues
      Spiel“, „Spielstand laden“, „Einstellungen“ und „Zurück zur App“. Dein bisheriger Spielstand
      ist der erste Platz. Bitte ein zweites Spiel beginnen, über ☰ → „Hauptmenü“ zurückgehen, in
      „Spielstand laden“ zwischen beiden wechseln und einen davon löschen (mit Rückfrage). Nach
      einer Partie und nach dem Neuladen bleibst du in der Welt; nur ein neuer Start zeigt wieder
      das Hauptmenü. „Von vorn beginnen“ gibt es nicht mehr, ein neues Spiel löscht nichts. Gefallen
      dir Startbild, Panorama und Länge? Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2744 ok“ oder was am Menü, Laden oder Startbild nicht passt.
- [ ] N2745. **Reiter „Abenteuer“ in der Leiste unten (27.11.2026):** Unten steht jetzt hinter
      „Spielen“ ein sechster Reiter „Abenteuer“ mit einer Landkarte. Alle sechs Wörter bleiben
      stehen; „Nachschlagen“ bekommt dafür etwas mehr Platz, die übrigen Spalten sind gleich breit
      (unter 300 Pixeln Breite nur Symbole). Bitte auf dem Handy prüfen: Ist alles lesbar, berührt
      sich nichts? Tippe auf „Abenteuer“: Das Spiel öffnet sich im Vollbild mit Startbild und
      Hauptmenü (ohne Paket zuerst „Spiel herunterladen“). Die Zurück-Taste, „Zurück zur App“ im
      Hauptmenü und im Menü ☰ führen zurück zu dem Bildschirm, von dem du kamst. Schon umgesetzt,
      Widerspruch genügt. Offen: Soll der Reiter auch in der Fassung für die Leser (1.0) erscheinen?
      Dort fehlt er bis zu deiner Antwort.
      **Antwort:** „N2745 ok“, und zur Leserfassung „ja“ oder „nein“.
- [ ] N2750. **Zwei Spielstände abwechselnd (27.11.2026):** Lege im Hauptmenü ein zweites Spiel an
      und spiele es ein paar Minuten, etwa bis ins Haus. Dann ☰ → „Hauptmenü“ → „Spielstand laden“ →
      den ersten Stand. Bleibt vom zweiten Stand etwas sichtbar (Uhrzeit, Licht, Juno als
      Begleiterin, Figuren, die plötzlich hereinkommen, Münzen, Musik)? Danach zurück zum zweiten:
      Steht der Held dort, wo du ihn verlassen hast? Behoben wurden dafür drei Fehler, bei denen ein
      Stand Teile des anderen überschreiben konnte. Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2750 ok“ oder was vom anderen Stand übrig blieb.
- [ ] N2751. **„Weiter“ nach der Partie führt in die Welt (27.11.2026):** Beginne im Abenteuer eine
      Partie. Schließe die App ganz (aus der Liste der offenen Apps wischen) und öffne sie wieder:
      Sie zeigt die Partie. Spiele sie zu Ende oder gib auf und tippe „Weiter“. Du solltest gleich
      in der Welt mit dem Ergebnis stehen, nicht im Hauptmenü und ohne Startbild. Bis heute landete
      man dort im Hauptmenü. Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2751 ok“ oder wo du gelandet bist.
- [ ] N2752. **Hinweis zur Wahl von Figur und Rivale (27.11.2026):** Im Spielmenü ☰ steht jetzt:
      „Anders wählen kannst du in einem neuen Spiel (Hauptmenü, „Neues Spiel“); dieses bleibt
      gespeichert.“ Auf der Startkarte eines neuen Spiels: „Die Wahl gilt für das ganze Spiel.
      Anders wählen kannst du später in einem weiteren Spiel (Hauptmenü, „Neues Spiel“).“ Bisher
      hieß es „wenn du von vorn beginnst“, und diesen Knopf gibt es seit dem Hauptmenü nicht mehr.
      Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2752 ok“ oder ein besserer Satz.
- [ ] N2753. **Zwei Tabs, zwei Spielstände (27.11.2026, am Rechner):** Öffne das Abenteuer in zwei
      Browser-Tabs. Lade im zweiten Tab im Hauptmenü einen anderen Spielstand. Der erste Tab soll
      ins Hauptmenü wechseln und nicht mit fremdem Stand weiterspielen; der Held im zweiten Tab soll
      dort stehen, wo er in seinem Stand stand.
      **Antwort:** „N2753 ok“ oder was passierte.
- [ ] N2754. **Zurück-Taste in der Ladeliste (27.11.2026):** Im Hauptmenü des Abenteuers „Spielstand
      laden“ öffnen und die Zurück-Taste des Handys drücken (oder am iPhone vom Rand wischen): Du
      bist wieder im Hauptmenü, nicht in der App. In der Ladeliste bei einem Stand „Löschen“ tippen
      und dann Zurück: Die Rückfrage schließt wie mit „Nein“, die Liste bleibt. Erst Zurück im
      Hauptmenü verlässt das Abenteuer. Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2754 ok“ oder wo du gelandet bist.
- [ ] N2760. **Lektorat des ganzen Spieltexts (27.11.2026):** Alle vier Akte und die Nebenpfade
      wurden gelesen und kleine Fehler behoben, ohne neue Szenen (Logik, Namen vor der Vorstellung,
      Wiederholungen, Satzbau, ein Schachfehler beim Damengambit). Stichproben: In Cedar Creek
      zuerst zu Mrs. Okafor gehen und spielen, dann zur Haltestelle: Der Coach sagt „Ihr habt schon
      gespielt? Ohne Pfiff?“. Zu Hause nach dem Zettel aus Ironwood lautet die Antwort „Sie hat Nein
      zu Ironwood gesagt. Nicht zum Turnier.“. Am Felsbogen ohne den Postsack aus Ironwood heißt die
      Frage „Erzähl mir von deiner Reise nach Norden.“. In der Klavierwerkstatt heißen Henri und
      Céleste erst nach dem Kennenlernen beim Namen. Mit Rivalin Victoria bei Mrs. Ward: „die
      Begabteste, die ich …“. Gefällt dir die Sprache, stimmt irgendwo etwas nicht mehr?
      **Antwort:** „N2760 ok“ oder die Stelle, die nicht passt.
- [ ] N2761. **Startbild: stehendes Ende, Figuren auf dem Weg (27.11.2026):** Auf deinen Wunsch ist
      das Startbild noch ein Fünftel langsamer (gut 9 s), auf dem Weg stehen verstreut Schachfiguren
      im Stil des Dachbodenbretts und ziehen vorbei, und am Ende bleibt das Bild mit dem Titel
      stehen, bis du auf das blinkende „Weiter“ tippst (hoch unter dem Weg, quer unter dem
      Untertitel). Vorher überspringt ein Tipp wie bisher. Passen Tempo, Figuren und „Weiter“?
      **Antwort:** „N2761 ok“ oder was anders sein soll.
- [ ] N2770. **Maple Falls aufgeräumt für den ersten Eindruck (27.11.2026):** (1) Küche im Whitlock-
      Haus: In der rechten Arbeitsplatte sitzt ein Spülbecken; die Stehlampe steht links neben den
      gelben Sesseln, nicht mehr zwischen Sessel und Fernseher. (2) Dein Zimmer: Am Kopfende des
      Betts steht ein kleiner Nachttisch mit Lampe, die große rote Kommode ist weg. (3) Dachboden:
      Statt der neuen Stehlampe liegt ein alter Koffer da, dazu ein Spinnennetz in der Ecke links
      oben, eine Holztruhe und ein alter Karton unten. (4) Diner: Schachbrettfliesen und in der
      Mitte ein zweiter Tisch mit zwei Stühlen. (5) Clubraum: In den unteren Ecken stehen dieselben
      Pflanzen wie oben, keine Palmen. (6) Park: Am alten Steg ist das Wasser überall gleich blau,
      die Seerosen haben keine Kästchen mehr, die Bänke sind echte Parkbänke mit Eisenseiten (auch
      die von Mr. Abernathy), die Laterne steht am Gehweg statt im Baum. (7) Birch Lane: Auf dem
      Flachdach des Diners stehen Klimagerät, Luke und Lüftungsrohr. Wege und Gespräche sind wie
      vorher.
      **Antwort:** „N2770 ok“ oder Karte und was stört.
- [ ] N2790. **Cedar Creek aufgeräumt, außen (27.11.2026):** Im Ort ankommen und umsehen: Hinter den
      beiden roten Holzhäusern unten liegen Gärten mit Holzzaun, Wäscheleine, Gemüse- und
      Blumenbeet, Sonnenblumen und einem Obstbaum; auf der Wiese Wildblumen, Felsen und Büsche. Auf
      dem Flachdach des Waschsalons stehen Klimagerät, Dachluke und Lüftungsrohre. Der rote Schuppen
      neben dem Fernrohr und der braune Schuppen unten rechts haben Schindeldächer (vorher flach).
      Das Fernrohr (am Sternennacht-Abend) ist so groß wie ein Mensch. Wirkt der Ort belebter, und
      stört etwas beim Laufen?
      **Antwort:** „N2790 ok“ oder was stört.
- [ ] N2791. **Cedar Creek aufgeräumt, innen (27.11.2026):** Bibliothek: am Ende des Flurs rechts
      unten eine Leseecke mit rotem Ohrensessel unter der Stehlampe, im Treppenraum ein Regal. Nacht
      im Lesesaal: vor dem Schachtisch zwei Schlafsäcke mit Kissen, ein Rucksack und eine
      Taschenlampe (vorher zwei Matten). Archiv: ein grüner Lesetisch statt des kleinen runden
      Tischchens. Drechslerei: ein Holzregal mit Schalen und halbfertigen Schachfiguren statt des
      orangen Werkzeugschranks, helle Späne in Locken. Waschsalon: Fenster mit hellem Metallrahmen,
      Mr. Boateng schaut in den Raum. Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2791 ok“ oder Raum und was stört.
- [ ] N2800. **Riverton aufgeräumt (27.11.2026):** Am Bahnsteig hinter dem Bahnhof stehen grüne
      Bänke mit Blick aufs Gleis und zwei blaue Schilder „RIVERTON“; das rote Pumpenhaus am
      Wasserturm hat ein Schindeldach. Im Park haben die sechs Bildschirmtische ein dunkles
      Metallgestell, eine bläulich leuchtende Platte und graue Bänke mit Beinen statt weißer
      Rechtecke. Auf den Flachdächern von Groove, Handyladen, Café und Albescus Werkstatt stehen
      Klimageräte, Luken und Rohre. In der Bahnhofshalle hat Pops einen echten Kioskstand mit
      Vitrine, Kasse und Zeitungen, im Westen steht eine Schließfachwand. Im Pavillon ist die Tafel
      für Elias Odum eine Bronzetafel mit Porträt; nach Perfect Move hängt deren Schild am Geländer.
      Im Schuppen hängt eine Lochwand mit Werkzeug, in Slicks Wohnwagen liegt ein abgetretener
      Läufer. Wirkt Riverton fertig und stimmig, stört etwas?
      **Antwort:** „N2800 ok“ oder was stört.
- [ ] N2801. **Ironwood, Kanalweg und Landstraße aufgeräumt (27.11.2026):** In Ironwood stehen auf
      den Flachdächern der Wohnblocks, der Kneipe und des Eisenwarenladens Klimageräte, Luken und
      Rohre; südlich der Gleise liegen zwei Gemüsebeete mit Kohl statt Fässern auf der Wiese. Im
      Museum stehen zwei pralle Postsäcke auf einem Holzsockel, in der Umkleide zwei Duschkabinen
      mit Vorhang, in Mamas Zimmer hängt das Partieformular von 2001 in einem dunklen Holzrahmen. Am
      Kanalweg stehen die beiden Schornsteine direkt hinter der Werkhalle, die Birken am Rastplatz
      stehen versetzt; an der Brücke ist der Treidelpfad durchgehend drei Kacheln breit. Auf der
      Landstraße zwischen Maple Falls und Cedar Creek hat der braune Schuppen ein Schindeldach.
      Passt das so?
      **Antwort:** „N2801 ok“ oder was stört.
- [ ] N2780. **Mira nach „Atme“ in der Revanche (27.11.2026):** Wer im Clubkampf von Desert Springs
      „Mira. Atme.“ sagt, spielt gegen eine Mira, die für den Rest dieser Partie stärker und ruhiger
      wird. Bisher blieb das für jede weitere Partie gegen sie: Nach einer Niederlage war Mira in
      jeder Revanche vom ersten Zug an eine Stufe stärker (etwa 300 Elo). Jetzt gilt es nur in der
      Partie, in der du es sagst. Bitte prüfen: Clubkampf, „Atme“ sagen, verlieren, „Noch mal.“ –
      spielt Mira in der Revanche wieder wie vor dem „Atme“? Schon umgesetzt, Widerspruch genügt.
      **Antwort:** „N2780 ok“ oder eine Notiz.
- [ ] N2781. **Ausweg bei Miss Odile (27.11.2026):** Der Clubkampf gegen Miss Odile in der Turnhalle
      von Port Delacroix ist Pflicht und ohne Karten; ein Leser mit 1200 gewinnt dort je Versuch
      höchstens etwa jede zehnte Partie. Neu: Nach der dritten Niederlage ohne Nadel stellt Miss
      Odile die Figuren nicht wieder auf und sagt: „Dreimal hast du gegen mich gespielt. Dreimal
      deine eigene Partie, ohne ein Wort aus dem Kasten.“, „Dafür hat der Club diesen Kampf
      angesetzt. Nicht, um zu sehen, wer gewinnt.“ und „Ich schreibe ihn als gespielt ins Buch. Eine
      Nadel gibt es dafür nicht, die holt man am Brett.“ Spricht Ambrose schon wieder, sagt er: „Sie
      hat recht. Gegen sie zu verlieren ist eine Lektion. Keine Schande.“ Zum Schluss: „Der Zug nach
      Westen fährt auch ohne Nadel. Und das Brett hier bleibt aufgebaut, bis du um sie spielen
      willst.“ Die Hauptquest geht weiter wie nach einem Sieg, um die Nadel spielen bleibt möglich.
      Nach der zweiten Niederlage sagt sie: „Du hast schneller gespielt als beim ersten Mal. Das war
      nicht besser.“ Bitte testen: dreimal verlieren (Aufgeben genügt), dann zum Bahnhof. Schon
      umgesetzt, Widerspruch genügt.
      **Antwort:** „N2781 ok“ oder eine Notiz.
- [ ] N2782. **Nachspielregel in der Vorrunde (27.11.2026):** In der Vorrunde der
      Landesmeisterschaft braucht man 2 von 4 Punkten; ein Leser mit 1200 brauchte dafür oft sechs
      bis zehn Partien. Neu: Nach der sechsten verlorenen Vorrundenpartie blättert die
      Turnierleiterin in der Turnierordnung und sagt: „Sechs Partien verloren, und du sitzt immer
      noch am Brett. Dafür gibt es die Nachspielregel.“ und „Ab jetzt reichen dir anderthalb Punkte
      für das Halbfinale.“ Turnierleiterin und Turniertafel nennen danach 1,5 als Schwelle; wer
      schon 1,5 Punkte hat, steht sofort im Halbfinale. Abgebrochene Partien zählen nicht. Bitte
      testen: sechs Vorrundenpartien verlieren, dann einen Sieg und ein Remis holen. Schon
      umgesetzt, Widerspruch genügt.
      **Antwort:** „N2782 ok“ oder eine Notiz.
- [ ] N2810. **Silicon Bay und Desert Springs aufgeräumt (27.11.2026):** Auf den Flachdächern stehen
      jetzt Klimageräte, Lüftungsanlagen, Luken und Rohre, auf manchen Solarmodule oder
      Pflanzkästen. Im Park von Silicon Bay stehen die Bäume frei im Rasen (zwei haben noch ihre
      Steineinfassung), auf dem Platz im Südosten runde Sitzinseln, Infostelen und ein
      Fahrradständer mit Glasdach. In der Altstadt steht ein großer Weihnachtsbaum, hinter den
      Häusern hängt Wäsche. Am Hafen gibt es eine kleine Fährkasse und an der Hafenmeisterei einen
      Mast mit bunten Flaggen. Im Serverraum stehen schwarze Serverschränke mit Lämpchen statt
      Automatenfronten, in Lobby und Akademie ein graublaues Sofa. In Desert Springs liegen rote
      Wüstensteine ohne Gras, der Hof vor dem Motel ist Schotter, ein Schotterpfad führt zum Canyon.
      Im Antiquariat hängt eine große Bahnhofsuhr, an der Südwand steht eine alte Wartebank; in der
      Garage stehen Ölfässer aus Stahl. Wirkt das stimmig, stört etwas?
      **Antwort:** „N2810 ok“ oder was stört.
- [ ] N2811. **Port Delacroix aufgeräumt (27.11.2026):** Auf den Flachdächern (Turnhalle, Läden am
      Kai, Books, Music) stehen Klimageräte und Luken. Der weiße Lieferwagen ist kleiner, das grüne
      Häuschen am Ostkai so groß wie seine Nachbarn, alle Laubbäume sind winterkahl. Im neuen
      Musikhaus steht links ein Regal mit Schachbrettern und Schachuhren, rechts an der Wand hängen
      Gitarre, Geige und Trompete statt des zweiten Fensters, vor dem Klavier steht ein Hocker. In
      der Klavierwerkstatt liegen Späne um Hobelbank und Sägebock, dazu ein hoher Bretterstapel und
      ein Leimkanister. Die Turnhalle hat Spielfeldlinien über die ganze Halle, die Regale tragen
      Schachbretter statt Bücher. In der Ruine des Musikhauses liegen die Holzscheite ohne Grasrand.
      Passt das, und soll im neuen Musikhaus das zweite Fenster zurück?
      **Antwort:** „N2811 ok“, „Fenster zurück“ oder was stört.
- [ ] N2820. **Finale in der Capital Arena (27.11.2026):** Draußen hängt über dem Säulenportal das
      blaue Banner „Landesmeisterschaft“, hinter der Arena stehen Nadelbäume, auf den Flachdächern
      der Läden Klimageräte, Lüftungen und Solarmodule, und links auf dem Platz steht ein Hotdog-
      Karren von vorn wie der Limonadenkarren rechts. In der Halle sitzen auf allen vier Tribünen
      Zuschauer, eine rote Kordel trennt sie vom Spielfeld, die große Tafel zeigt Paarungen, der
      Fanshop ist ein Tresen mit Trikots statt einer Marktbude, der Reporter steht am Pressetisch.
      Wirkt das wie ein Finale? Kommst du weiter überall hin (Tür zur Halle, Turniertafel,
      Pressetisch, Fanshop, Finaltisch)?
      **Antwort:** „N2820 ok“ oder was stört.
- [ ] N2821. **Summit City, Ghost Town, U-Bahnhof (27.11.2026):** In Summit City hängen die Wimpel
      quer über dem Platz, am Nordrand steht eine Festbühne im Aufbau mit zwei Biertischen, auf der
      Alm wachsen Wildblumen statt Blumenkästen und zwischen den Gipfelfelsen flache Latschen. Im
      Bergladen stehen Regale mit Helmen, Seilen und Wanderschuhen, in der Bergstation helle
      Holzbänke, bei Ward dunkelgrüne Ohrensessel. In Ghost Town ist der Friedhofszaun aus altem
      Holz, die Tränke im Westen trocken, die Saloontreppe verwittert. Im stillgelegten U-Bahnhof
      liegen Zeitungen und Laub, die Blitzspieler sitzen auf Flaschenkästen. Passt das, wirkt noch
      etwas fremd?
      **Antwort:** „N2821 ok“ oder was stört.
- [ ] N2830. **Chessfare, Schriftzug und Holz (28.11.2026):** Das Spiel heißt jetzt Chessfare (deine
      Wahl). Auf dem Startbild, im Hauptmenü und auf der Startkarte steht ein Schriftzug: goldener
      Pixel-Bauer, „Chess“ in Gold, „fare“ hell, darunter ein Band aus Schachfeldern; auf dem
      Startbild hüpft der Bauer im Schritt. Das Brett klappt jetzt fließend auf (vorher in 12
      Stufen), Brett und Weg sind aus Ahorn und Nussbaum wie die Brettfarbe der App. Im Querformat
      steht „Weiter“ tiefer. Öffne das Abenteuer in einem neuen Tab: Ruckelt noch etwas, passt der
      Schriftzug, ist das Holz auf dem Weg gut zu erkennen?
      **Antwort:** „N2830 ok“ oder was stört.
- [ ] N2831. **Ahorn & Nussbaum als Standardbrett (28.11.2026, dein Wunsch):** Auf allen Wegen
      und an Orten ohne eigenes Brett (Lockport, Steinbruch, Sternwarte, Goldmine, Pelikaninsel,
      Hochebene, Crossroads, Jahrmarkt, Pinewood Camp, Ghost Town, Bayou, Kürbishof) spielst du
      jetzt auf „Ahorn & Nussbaum“ in den Farben des Holzbretts der App, mit Holzfiguren und
      feiner Maserung. Die Städte behalten ihr Brett. Das abgegriffene Holz bleibt nur dort, wo
      die Geschichte es trägt: Jos zerkratztes Brett im Park, Junos Reisebrett und die
      Kreidespringer (Dime unter der Brücke, Mags im Hinterzimmer des Diners, Kreidenacht im
      U-Bahnhof). Victors Partie im Clubraum hatte das abgegriffene Holz ohne Grund
      und spielt jetzt auf dem Turnier-Vinyl des Clubs von Maple Falls. Bitte eine Partie an einem
      Weg spielen (etwa auf dem ersten Weg nach Cedar Creek): Wirkt das Brett wie das Holzbrett
      der App, sind Figuren und Pfeile gut zu sehen?
      **Antwort:** „N2831 ok“ oder was stört.
- [ ] N2832. **Bretter nach Atmosphäre (28.11.2026, deine Leitidee):** Orte mit eigener Stimmung
      haben jetzt ein eigenes Brett, schon umgesetzt, Widerspruch genügt. Neu: Lockport →
      Kreidetafel (grün, Kreidewischer, Holzrahmen); Sternwarte → Sternenhimmel (Nachtblau mit
      Sternen, Silberfiguren); Goldmine → Grubenlampe (dunkle Schwellen, Ocker, Messingfiguren);
      Crossroads → Resopal (Mint und Creme mit Chromrand wie im Diner); Pinewood Camp → Rotholz
      (helle Kiefer und rotbraunes Holz der Riesenbäume mit Ästen); Bayou → Zypresse
      (graugrünes Holz mit Moos); Kürbishof → Scheune (Scheunenrot und Kalkweiß). Vorhandene
      Bretter: Pelikaninsel → Treibholz, Hochebene → abgegriffenes Holz (Kiras Brett), Ghost Town
      → Sepia; die Fernpartie im Saloon liegt auf Ambroses altem Brett vom Dachboden, Victors
      freie Partie an der Bergstation auf Junos Reisebrett (abgegriffen). Unverändert: alle
      Städte und Clubs, Wards Hütte spielt auf deinen Wunsch auf einem alten Holzbrett am Kamin,
      Steinbruch, Jahrmarkt und alle Wege Ahorn & Nussbaum. Bitte an zwei oder drei Orten
      spielen oder eine Rätselrunde lösen (etwa Lockport-Tafel, Sternwarte, Crossroads): Passt
      das Brett zum Ort, sind Figuren, letzter Zug und Pfeile gut zu sehen?
      **Antwort:** „N2832 ok“ oder was stört.
- [ ] N2843. **Musik bei Startbild und Hauptmenü (28.11.2026, dein Wunsch):** Unter dem Startbild,
      im Hauptmenü und bei der Wahl für ein neues Spiel läuft jetzt das Titelstück, schon
      umgesetzt, Widerspruch genügt. Es ist das Stück „Titel“ aus dem Klangplan (57 s, Schleife):
      zuerst nur die gezupfte Gitarre, nach gut 6 s setzt das Thema von Maple Falls ein (etwa
      dann, wenn „Chessfare“ erscheint), dann Ambroses vier Töne auf dem alten Klavier, zum
      Schluss das Glockenspiel-Aha. Die Musik läuft beim Übergang vom Startbild ins Hauptmenü
      ohne Neubeginn weiter; bei „Fortsetzen“, „Laden“ oder „Spielen“ blendet sie in 1 s aus,
      dann kommt die Musik der Karte. Zurück im Hauptmenü kommt das Titelstück wieder. Es gilt
      dein Regler „Musik“ und der Stummschalter des Abenteuers; auf deinen Wunsch klingt das
      Abenteuer von Anfang an, auch wenn der Ton der App aus ist. Ohne geladenes Spiel (allererster Start) bleibt es still; die Musik
      gehört bewusst nicht in die App selbst, sondern wie alle Musik ins Spielpaket. Startet die
      App direkt im Abenteuer (Neuladen), beginnt die Musik mit dem ersten Tipp, das verlangt der
      Browser. Bitte zweimal starten: über den Reiter „Abenteuer“ und nach dem Schließen der
      App. Passt das Stück zum Startbild, setzt es zur rechten Zeit ein, ist der Übergang ins
      Spiel weich?
      **Antwort:** „N2843 ok“ oder was stört (etwa ein anderes Stück oder lauter/leiser).
- [ ] N2840. **Selbst speichern und laden (28.11.2026, dein Wunsch):** Im Spielmenü der Welt
      gibt es jetzt „Speichern“ und „Laden“, schon umgesetzt, Widerspruch genügt. „Speichern“
      legt eine Sicherung des Stands von genau jetzt an (mit der Stelle, an der dein Held steht)
      und meldet „Gespeichert.“; das Spiel speichert danach wie bisher von selbst weiter. Es geht
      nur in der freien Welt, nicht im Gespräch, während einer Partie oder Rätselrunde (dann ist
      der Knopf grau, und ein Satz sagt warum): Die App hält nur eine laufende Partie, eine
      Sicherung mitten darin hätte sie verdoppelt oder Züge verloren. Je Spiel bleiben höchstens
      10 Sicherungen, bei der elften fällt die älteste weg, und die Meldung sagt es. Eine
      Sicherung ist klein (etwa 30 bis 40 KB am Ende des Spiels). „Laden“ öffnet die Ladeliste:
      Unter jedem Spielstand stehen seine Sicherungen („Gesichert am 28.11.2026, 14:05“ mit Akt,
      Ort, Spielzeit), je mit „Laden“ und „Löschen“. Laden fragt nur nach, wenn seit der letzten
      Sicherung etwas Neues passiert ist („Was du seit der Sicherung vom … gespielt hast, geht
      verloren“); bloßes Herumlaufen zählt nicht. Löschen fragt immer nach; die Zurück-Taste heißt
      in jeder Rückfrage „Nein“. Löschst du einen ganzen Spielstand, fallen seine Sicherungen mit
      weg (die Rückfrage sagt es). Bitte draußen speichern, ein Stück weiterspielen (etwa eine
      Rätselrunde lösen), dann eine Sicherung laden: Stehst du wieder an der gesicherten Stelle?
      **Antwort:** „N2840 ok“ oder was stört.
- [ ] N2841. **Rivale oder Rivalin per Zufall (28.11.2026, dein Wunsch):** Beim Start eines
      neuen Spiels wählst du nur noch Name und Held oder Heldin; ob Victor oder Victoria dein
      Gegenüber ist, entscheidet der Zufall (halb und halb), schon umgesetzt. Das Spielmenü nennt
      nur dich („Du spielst als Kim (Heldin)“), der Rivale bleibt eine Überraschung bis zur
      ersten Begegnung. Bitte zwei oder drei neue Spiele beginnen und bis zur ersten Begegnung
      spielen: Kommen beide vor?
      **Antwort:** „N2841 ok“ oder was stört.
- [ ] N2842. **Name nur beim Start (28.11.2026, dein Wunsch):** Den Namen deines Helden gibst du
      nur noch beim Start eines neuen Spiels ein; das Namensfeld und „Namen speichern“ im
      Spielmenü sind weg, schon umgesetzt. Sonst ließ sich der Name nirgends ändern (Tagebuch und
      Einstellungen zeigen ihn nur). Das Spielmenü zeigt ihn weiter an. Bitte das Spielmenü
      öffnen: Steht dein Name da, und gibt es kein Eingabefeld mehr?
      **Antwort:** „N2842 ok“ oder was stört.
- [ ] N2844. **Juno ansprechen führt zu Juno, Mrs. Calloway ruft vor der Haustür (28.11.2026,
      dein Fehlerbericht):** Wer nach der ersten Nacht Juno ansprach, bekam das Gespräch mit Mrs.
      Calloway und stand danach wieder vor der Haustür. Zwei Ursachen, beide behoben, schon
      umgesetzt, Widerspruch genügt. Erstens der Sprung: Das Gespräch mit Juno setzt „Juno
      getroffen“; davon hängt Juno im Clubraum ab, also baute das Spiel die Karte neu auf und
      stellte den Helden dorthin, wo er die Straße betreten hatte (die Haustür). Jetzt behält
      jeder Neuaufbau nach einem Gespräch oder beim Warten das Feld, auf dem der Held gerade
      steht, überall im Spiel. Zweitens die Reihenfolge: Mrs. Calloway (Pflicht vor Juno) lief
      bisher in Junos Gespräch hinein. Jetzt ruft sie von ihrer Veranda gegenüber, sobald du am
      ersten Morgen aus der Haustür trittst („Kaum stehst du vor der Tür, ruft jemand von
      gegenüber …“, „Kind! Ja, du.“). Sie bleibt sitzen, du bleibst stehen, die Kamera fährt zu
      ihr und am Ende zur Bushaltestelle, wo dir jemand winkt. Wer Juno danach anspricht, redet
      mit Juno. Wer Mrs. Calloway auf anderem Weg verpasst, findet ihr erstes Gespräch später auf
      ihrer Veranda. Bitte: neues Spiel bis zum ersten Morgen, aus der Haustür treten, das
      Gespräch lesen, dann zu Juno an der Haltestelle. Stimmt die Reihenfolge, bleibt der Held
      nach beiden Gesprächen, wo er stand, klingt der Ruf über die Straße natürlich?
      **Antwort:** „N2844 ok“ oder was stört.
- [ ] N2845. **Hale und Victor oder Victoria kommen nach dem Clubkampf herein, der Coach bleibt da (28.11.2026,
      dein Fehlerbericht mit Foto):** Nach dem Sieg gegen Coach Delgado sprach Graham Hale, aber
      weder er noch {rivale} (noch Mr. Pratt) waren im Clubraum zu sehen. Ursache: Nach jeder
      Partie baute das Spiel die Welt auf, bevor das Ergebnis im Spielstand war, also ohne die neue
      Nadel. Ohne Nadel gibt es Hale, {rivale} und Pratt im Clubraum nicht; ihr „kommt herein“ fand
      niemanden. Jetzt wartet die Welt nach Partien und Aufgabenrunden, bis das Ergebnis
      eingetragen ist (überall im Spiel). Zweitens der Coach nach der Partie gegen {rivale}: Mitten
      in der Szene stellt Pratts Heimweg die Uhr auf den Abend, und der Neuaufbau nach der Partie
      schickte den Coach nach ihrem Tagesablauf in den Park. Die Spieluhr stand während der Partie
      schon still (sie läuft nur in der freien Welt); jetzt gilt zusätzlich: Solange du auf
      derselben Karte bleibst, stellt ein Neuaufbau (nach Partie, Runde oder Gespräch) die Figuren
      nach der Stunde des letzten Aufbaus auf, erst beim Kartenwechsel oder Warten nach der neuen
      Uhrzeit; Licht und Tönung folgen trotzdem der Uhr. Drittens, deine allgemeine Regel: Wer
      gerade im Bild steht, springt nie und verschwindet nie durch einen Neuaufbau (Tagesablauf,
      Ende einer Festhaltung durch die Geschichte, Bedingung). Fällt er aus der Aufstellung, geht
      er sichtbar durch die nächste Tür hinaus; hätte er woanders stehen sollen, bleibt er, bis du
      ihn nicht mehr siehst. Wer außerhalb des Bildes steht, darf springen. Schon umgesetzt,
      Widerspruch genügt. Bitte: Clubkampf gewinnen, dann ansehen: Pratt kommt und geht, Hale und
      {rivale} kommen durch die Tür herein und stellen sich hin (Hale zum Coach, {rivale} ans
      Fenster); nach der Partie gegen {rivale} stehen Coach, Hale und {rivale} noch da, und nach dem
      Nachgespräch gehen Hale und {rivale} durch die Tür hinaus.
      **Antwort:** „N2845 ok“ oder was stört.
- [ ] N2846. **Sätze im Kopf der Partie statt Fenster über dem Brett (28.11.2026, dein Wunsch):**
      Was während einer Partie gesagt wird, steht jetzt oben rechts neben dem Porträt, wo sonst
      Name und Ort stehen: der Name klein darüber, der Satz darunter, sanft eingeblendet. Spricht
      der Gegner, bleibt sein Porträt (in der Stimmung des Satzes); spricht jemand anderes, etwa
      Ambrose, steht für diesen Satz dessen Porträt da (Ambrose leicht durchsichtig wie im
      Dialog), danach wieder der Gegner und der Ort. Erzählzeilen („Jo dreht das Brett …“) stehen
      kursiv neben dem Gegner; deine eigenen Sätze (Sprüche) ohne Porträt mit „Du“. Kommen mehrere
      Sätze kurz hintereinander, kommen sie nacheinander dran, keiner geht verloren. Ein Satz
      bleibt so lange, wie man zum Lesen braucht, oder bis du ziehst (frühestens nach zwei
      Sekunden); Tippen auf den Satz springt zum nächsten. Die Höhe des Kopfs bleibt fest (hoch
      vier Zeilen, quer drei), ein sehr langer Satz blättert weiter, das Brett rückt nie. Die
      Fenster über und unter dem Brett gibt es in der Partie nicht mehr (in der Rätselrunde noch).
      Bitte: gegen Skater Jo mit „Großes Maul“ spielen und die Karte ausspielen (du, dann Jo,
      dann Ambrose), hoch und quer. Passt die Lesezeit, ist der Wechsel der Porträts ruhig genug?
      **Antwort:** „N2846 ok“ oder was stört (etwa länger stehen lassen, Ort ganz weglassen).
- [ ] N2847. **Wer im Dialog spricht oder dich berührt, steht im Bild (28.11.2026, deine Befunde
      „Juno umarmt mich, ist aber nicht im Bild“ und „Victoria etc. sind nicht im Bild, wenn sie
      hereinkommen und jedem die Hand geben“):** Die bisherige Prüfung fragte nur, ob eine Figur
      auf der Karte steht. Die neue Prüfung rechnet für jede Dialogzeile den Bildausschnitt wie das
      Spiel auf dem Handy hoch (390 × 844, Kamera folgt dir, hält am Kartenrand, Dialogfenster
      unten, Schwenks) und meldet zwei Fälle: Wer spricht oder handelt, steht außerhalb des
      Ausschnitts; wer dich umarmt, dir die Hand gibt, etwas ansteckt, reicht oder zuflüstert, steht
      mehr als zwei Felder weg. Vorher 112 solche Stellen, jetzt keine offene mehr. Behoben im Text:
      Die Figur kommt zu dir (etwa Juno beim Apfel und beim Abklatschen, {rivale} vor der
      Herausforderung, Hale und {rivale} nach der Partie, Kade beim Händeschütteln, Mama mit der
      Holzkiste, Remy beim Vorwurf, Odile mit der Karte, Zoe, Abe, Tomás), du gehst zu ihr (Juno vom
      Nebentisch, Mae und Dex am Steg, Mr. Kettering am Bus, Big Joes Stahlbrett, Marian Shaw, Remy
      beim Simultan, Kade nach dem Halbfinale), oder die Kamera schwenkt kurz hin (Coach „Fast
      immer“, Mr. Pratt an der Tür, Turnierleiterin und Nova bei der Aussage, Hale im Gang, Rosa am
      Steg, Mr. Teague, Henrik, Pops, Tamsin, Oma Ruth an der Tür). Darlenes Satz am Varianten-Tisch
      ist jetzt Erzählung (sie steht zwölf Felder weit am Tresen). Offen als Kartenbefund (die
      Figur steht zu weit weg, um im Gespräch herzulaufen): Rangerin Bell (46 bis 48 Felder vom
      Geysir), Sol (26 Felder von den Drachentischen), Silas (der Auslöser „rast“ liegt 30 Felder
      vom Fährstein), Earl am Diner (13 und 21 Felder), Pops (16 Felder vom Zeitungsausschnitt),
      Delphine am Leuchtfeuer (27 Felder). Schon umgesetzt, Widerspruch genügt. Bitte: Clubkampf
      gewinnen (Juno kommt zum Umarmen, Sam gratuliert), danach Hale und {rivale} (Hale gibt dir die
      Hand im Bild, {rivale} kommt herüber), die Partie gegen {rivale} und das Nachgespräch; dazu
      eine Stelle nach Wahl aus der Liste. Sag mir bei den Kartenbefunden, ob die Figur an die
      Stelle des Gesprächs ziehen soll.
      **Antwort:** „N2847 ok“ oder was stört.
- [ ] N2666. **Figurengröße (deine Wahl vom 20.11.):** Innen sind alle PixelLab-Figuren (Held, Mama,
      Ambrose, alle Personen und Statisten) um ein Drittel größer, die Möbel unverändert. Bitte im
      Wohnzimmer, Clubraum, Diner und in einer Kantine ansehen: Passen die Figuren neben Stühlen,
      Tischen und Theken, und sind die Gesichter scharf genug? Eine Figur, die matschig wirkt, bitte
      nennen, dann wird sie in PixelLab neu erstellt. Außen sind Parkbänke, Picknicktische und der
      Rundtisch auf der Fähre kleiner (39 Karten): Passt die Bank im Park jetzt zu Abernathy, der
      Picknicktisch in Cedar Creek zu Kettering?
- [ ] N2645. **Am iPhone (nur mit echtem Gerät prüfbar, mittel-2, 20.11.):** 1. Ton an, Spiel neu öffnen, als Allererstes mit dem Steuerkreuz laufen: Erklingt die Musik
      nach dem ersten Loslassen? 2. Während Musik läuft kurz eine andere App öffnen oder anrufen lassen, zurück, einmal
      tippen: Kommt die Musik wieder? 3. Im Dialog schnell zweimal auf „Weiter“, im Laden zweimal auf eine Ware: Die Seite darf
      sich nicht vergrößern. 4. Hochkant in einer Partie: Liegen Partiemoment und obere Sprechblase ganz unter der
      Statusleiste (nicht hinter Notch oder Dynamic Island)? 5. Quer, Handy in beide Richtungen gedreht: Steuerkreuz, Aktionsknopf, Blasen und Knöpfe
      frei von der Kamera-Aussparung? 6. Im Browser (nicht als App): Bleibt das Steuerkreuz im Bild, wenn Safari die Leiste ein-
      und ausblendet? 7. Daumen auf ▼, auf ▶ gleiten, dann vom Rand ins Kontrollzentrum wischen: Bleibt der Held
      danach stehen? 8. Langer Druck auf Steuerkreuz und Dialogtext: kein Markieren, kein Kopiermenü, keine Lupe. 9. Name des Helden eingeben: Springt die Seite größer? Verdeckt die Tastatur das Feld? 10. Quer in der Partie: Porträts oben und in den Blasen scharf und richtig gesetzt?
      **Rückmeldung:** „N2645 ok“ oder die Nummern, die nicht passen, etwa „N2645.4: Blase hinter
      der Insel“.

- [ ] N2660. **Deckwahl quer:** Vor einer Partie mit Karten steht im Querformat die Bedenkzeit
      ganz im Bild. Nur der Inhalt rollt, die Knöpfe („Ohne Karten spielen“ und Start) stehen
      darunter nebeneinander und verdecken keine Bedenkzeit-Knöpfe mehr. Die Lupe steht in einer
      Zeile, die Karten sind ohne Rollen zu sehen. Der Hinweis „Neue Version“ liegt über dem Spiel
      und schiebt das Steuerkreuz nicht mehr unter den Rand.
      **Rückmeldung:** „N2660 ok“ oder eine Notiz.

- [ ] N2661. **Dunkelmodus:** Handy auf dunkel stellen und spielen. Menü, Tagebuch, Deckwahl,
      Laden, Kartenknöpfe und Namensfeld bleiben hell mit dunkler Schrift (vorher Knöpfe ohne
      sichtbare Schrift, wie auf deinem Foto vom 20.11.), Ort und Ziel in der Spielhülle stehen
      hell auf Dunkelblau. Ist überall alles lesbar?
      **Rückmeldung:** „N2661 ok“ oder Ort und Notiz.

- [ ] N2663. **Gespräche quer:** Handy quer halten und mit jemandem sprechen. Das Gespräch steht
      rechts als Spalte in voller Höhe, gegenüber dem Steuerkreuz; Held und Gesprächspartner
      stehen links im Bild. Langer Text und viele Antworten lassen sich mit dem Finger rollen,
      alle Antworten sind erreichbar. Ein Großbild steht daneben in der freien Fläche.
      **Rückmeldung:** „N2663 ok“ oder Ort und Notiz.

- [ ] N2664. **Tagebuch, Laden und Abspann quer:** Das Tagebuch nutzt quer die volle Höhe und rollt
      mit dem Finger. Im Laden und im Abspann rollt nur der Inhalt, „Fertig“ und „Schließen“
      stehen darunter und verdecken nichts.
      **Rückmeldung:** „N2664 ok“ oder eine Notiz.

- [ ] N2665. **Bretter quer:** In Partie, Aufgabenrunde, Vorführung und Gedächtnisstellung ist das
      Brett quer ganz zu sehen, kein Steuerkreuz liegt darüber. Vor „Ans Brett“ ist das Ziel ganz
      lesbar.
      **Rückmeldung:** „N2665 ok“ oder Ort und Notiz.

### Neu in 0.3.55: Schach-Abenteuer, technischer Prototyp (7.11.2026)

Das Spiel ist noch kein Spiel, sondern der Durchstich: Zusatzpaket laden, ein Raum, laufen, ein
Dialog, eine Partie der App, zurück. Platzhaltergrafik. Einstieg nur über die Adresse, damit es
sonst niemand findet: schach-von-grund-auf.com/app/#abenteuer (oder in der installierten App die
Adresse mit „#abenteuer“ öffnen).

- [ ] N2616. Tagebuch im Abenteuer: Unter den offenen Aufgaben steht „Meine Spielstärke im Abenteuer: N“; N ist beim
      Start deine Wertung der App (klassisch) oder 600 ohne Wertung. Schon geprüft (Claude, 15.11.2026): 600 ohne
      App-Wertung, nach einer Niederlage gegen Ambrose 584, ein Wiedereinstieg ändert nichts, ein Sieg in der
      Übungspartie (Reisebrett) +16 (zählt fürs Abenteuer, nicht für die Wertung der App). Offen für dich: Verlierst du
      zweimal gegen Coach Delgado, steht in der dritten Partie in der Leiste unter dem Brett „Coach Delgado ist
      überheblich geworden.“, und er spielt spürbar lockerer (mehr Fehler). Die gelbe Trainerleiste gibt es in der
      Spielhülle nicht mehr; die Zeile steht im Pixelrahmen unter dem Brett, auch ohne Karten im Deck.
- [ ] N2620. Neue Karten (16 Stück): Die Läden hat Claude am 15.11.2026 geprüft (Kiosk Maple Falls: Ablenkung 10,
      Röntgenblick 30, Farbwahl 10; Pops in Riverton: Waage, Schmeichelei, Remisangebot, Monatskarte 80; Eisenwaren
      Ironwood: Auszeit, Was droht? 60, Kartentasche 450, danach passen vier Karten ins Deck). Offen für dich, in
      einer Partie: Werkzeugkarten nutzen die Werkzeuge des Buches auf der Partiestellung: Abzählen (sucht deine
      meistbedrohte Figur und zählt), Röntgenblick, Zielkompass, Faktorenwaage, Bauernkompass, Planfinder,
      Taktikspürnase, Endspielkompass, Turmregel, Phasenblick. „Was droht?“ zeigt als roten Pfeil, was der Gegner
      spielen würde, wenn er dran wäre (nur Schläge und Schachs zählen als Drohung). „Waage“ sagt, wer besser steht.
      „Remisangebot“ (nicht im Clubkampf): Der Gegner nimmt bei ausgeglichener Stellung an, sonst lehnt er ab.
      „Schmeichelei“ vor der Partie macht einen Straßengegner überheblich.
      Lernkarten gibt es seit 15.11.2026 nicht mehr für Buchkapitel, sondern im Spiel nach der passenden Lektion:
      Sam gibt Abzählen (nach der Runde „Todsünden“, wenn du ihn wieder ansprichst), Juno-Quest Gefahrenradar, Mama
      in der Kantine Ironwood die Faktorenwaage (nach eurer Partie, beim nächsten Ansprechen), Theo den Zielkompass
      und Nova „Was droht?“ (Akademie Silicon Bay, nach ihren Reihen), Batiste den Bauernkompass, Lou den Planfinder
      (Turnhalle Port Delacroix), Tomás die Taktikspürnase (Garage Desert Springs), Kit den Endspielkompass,
      Haraldsen die Turmregel und Ward nach Hastings 1895 den Phasenblick (Hütte Summit City). Wer die Karte schon
      gekauft hat, bekommt keine zweite. Bitte prüfen: Kommt nach Sams Todsünden-Runde seine Karte, und steht
      Abzählen danach in der Kartentasche? Sprüche erscheinen in der Deckwahl nur vor Partien gegen Straßengegner.
- [ ] N2621. Limo für Jo und Steckbriefe: Nach dem ersten Duell mit Skater Jo spricht sie dich noch einmal an und will
      eine Zitronenlimo. Am Kiosk von Mr. Patel kostet die Limo 5 Münzen (Patel: „Die trinkt nur Zitrone.“). Bring
      sie Jo: Sie verrät ihre Schwäche („Rückwärts zieh ich nicht gern“), die Limo ist weg. Neu seit 15.11.2026:
      Was Gegner verraten, steht je Gegner (bisher je Club, Jo und Sam teilten sich einen Eintrag). Im Tagebuch gibt
      es den Abschnitt „Gegner“: „Jo (vorbereitet)“ mit der Zeile „Blinder Fleck: übersieht Rückzüge“; vor
      dem nächsten Duell zeigt die Deckwahl dieselbe Zeile unter „Was du über den Gegner weißt“, auch ohne die Lupe
      des Uhrmachers (mit Lupe heißt der Kasten „Was die Lupe verrät“ und nennt die Zeile nur einmal). Nach Sams
      Runde „Todsünden“ steht Sam mit seiner Schwäche dort und Coach Delgado als „vorbereitet“. Schon geprüft
      (Claude): Limo 5 Münzen, Patels Satz, Jos Satz, zweiter Straßensieg am selben Tag nur +2. Bitte prüfen: Ist
      der Abschnitt „Gegner“ verständlich, und stört dich, dass „vorbereitet“ sonst noch nichts bewirkt?
- [ ] N2628. Einmal einrichten, damit die gekaufte Grafik auch in der App bei Cloudflare ankommt (sonst siehst du dort
      weiter die farbigen Platzhalter). Am Rechner: github.com › oben rechts dein Bild › Settings › Developer settings ›
      Personal access tokens › Fine-grained tokens › „Generate new token“. Name „Grafik für Cloudflare“, Ablauf ein
      Jahr, Repository access „Only select repositories“ › `schach-abenteuer-inhalte`, Permissions › Repository
      permissions › Contents › „Read-only“, dann „Generate token“ und den Schlüssel kopieren (nicht in den Chat).
      Dann dash.cloudflare.com › Workers & Pages › `schach-von-grund-auf` › Settings › Build › „Variables and
      secrets“ › Add: Typ „Secret“, Name `GRAFIK_TOKEN`, Wert einfügen, speichern. Danach einen neuen Bau auslösen
      (oder auf meinen nächsten Push warten). Prüfen: In der Beta-App im Schach-Abenteuer siehst du echte Böden,
      Möbel und Figuren statt farbiger Kacheln; die Startkarte lädt dann „Spiel herunterladen“ mit etwa 45 MB.
      Der Schlüssel kann nur lesen und nur dieses eine Repository.
- [ ] N2629. Schach-Abenteuer mit echter Grafik (nach N2628, Beta-App): Maple Falls mit Möbeln, Figuren laufen mit
      Animation, im Dialog steht das Porträt neben dem Namen und bewegt beim Sprechen die Lippen (in Erinnerungen
      der junge Ambrose), Fenster und Knöpfe haben Pixelrahmen in Navy und Gold. Sag, was dir nicht gefällt (Figur, Möbel, Farbe der Rahmen); alles schnell änderbar. Hinweis: Die
      dunkelste Hautfarbe der Grafik ist nur mittelbraun; ein dunklerer Ton ist schon nachgefärbt (Okafor, Okoro,
      Nia, Odile, Marcus, Pops). Widerspruch genügt.
- [ ] N2630. Schach960 (Zufallsschach) bei der Bläserin Mabel, die nach dem Wiederaufbau vor dem Musikhaus in Port
      Delacroix steht, und bei Ambrose am Varianten-Tisch in Crossroads. Schon geprüft (Claude, 15.11.2026): Mabel
      erklärt die Regeln, das erste Set startet mit gemischter Grundreihe, ungewertet; am Varianten-Tisch startet
      „Schach960 gegen Ambrose“. Offen für dich: Zur Rochade tippst du erst den König an, dann den eigenen Turm;
      klappt das auf dem Handy? Die Engine spielt mit; Varianten zählen nicht für Nadeln oder Wertung.
- [ ] N2602. Partie auswerten, in der Zeitleiste eine Fehlerkarte (oder die erste klare Abweichung) suchen: Unter „Besser
      war …“ steht eine Zeile mit Glühbirne, etwa „Guter Schlag ausgelassen (Kapitel 1)“. Antippen klappt den Satz mit
      der ganzen Fundstelle auf, „Üben“ öffnet den passenden Trainer. Bei „Verpasst“ steht nur diese Zeile. Sagen Warum-
      und Glühbirnen-Zeile dasselbe (gleicher Trainer, gleiches Thema), steht nur die Warum-Zeile da.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Karte „Verpasst“ nur mit dieser Zeile.
- [ ] N2603. Im Rückblick Zug für Zug zu einem Zug mit „?!“ oder „?“ gehen: Unter „Besser war …“ steht die Glühbirnen-
      Zeile mit Kapitel; aufgeklappt gibt es einen eigenen Knopf „Üben“. Bei „gut“ und „sehr gut“ erscheint sie nie.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (an 8. Sc3? „Guter Schlag ausgelassen (Kapitel 1)“ mit eigenem „Üben“; am Theoriezug keine Zeile; neuer Test); nicht geprüft: „?!“.
- [ ] N2604. Nach mindestens 5 ausgewerteten Partien, in denen in 3 oder mehr derselbe Fehler vorkam, zeigt die Karte
      „Heute“ eine Kachel wie „Drohung stehen gelassen · 3 von 5 Partien · Kapitel 1“. Der Knopf öffnet den Trainer; nach
      dem Üben verschwindet die Kachel bis zur nächsten Partie. (Ältere Partien bekommen die Kürzel im Leerlauf
      nachberechnet.)
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Kachel verschwindet nach dem Üben.

### Neu in 0.3.53: Aussehen nur noch im Profil, Fehler mit Buchbezug (7.11.2026)

- [ ] N2600. Profil → Einstellungen: Oben gibt es keine Brettvorschau mehr, nur die Zeile „Aussehen (Brett, Figuren,
      Rahmen) im Profil wählen“. Ein Tipp führt zur Profilkarte „Dein Aussehen“ (bisher „Deine Extras“), Reiter
      „Brett“ offen. Dort stehen alle Bretter, die freischaltbaren mit Schloss und Bedingung („Nacht und Gold“: „Mit
      allen Orden der Buchteile“). „Grün“ antippen: Vorschau und jede Abbildung im Buch werden grün. Reiter „Figuren“
      ebenso (etwa „Merida“; „Gold“ mit Schloss „Ab Stufe 5“). Der Schalter „Koordinaten“ steht unter den Brettern.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2601. Auswertung einer Partie mit Fehler oder Patzer: Auf der Fehlerkarte der Zeitleiste steht unter „Besser war“
      eine Zeile mit Buchsymbol, etwa „Drohung stehen gelassen (Kapitel 1)“. Tipp klappt den Satz mit der ganzen
      Fundstelle auf; „Üben“ neben „Zur Stellung“ öffnet den passenden Trainer (bei Taktik mit dem Motiv). Passt der Grund zum Zug?
      Fehlt die Zeile, wo ein klarer Grund erkennbar ist? Bei „Verpasst“ gibt es nur die Zeile zum besseren Zug.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); offen für dich: Passt der Grund zum Zug, fehlt die Zeile irgendwo?

### Neu in 0.3.52: Linienknöpfe in der Zugfolgenleiste (7.11.2026)

- [ ] N2599. Eine ausgewertete Partie auf dem Handy öffnen und mit Vor/Zurück (oder den Pfeiltasten) ganz durchgehen,
      einmal einzeilig und einmal aufgeklappt. Über der Zugnavigation steht immer die Zeile „Linie:“ mit drei
      Symbolen (Partie, Glühbirne, Schwerter) in einer Zeile; Glühbirne und Schwerter sind nur an Fehlern
      antippbar, sonst ausgegraut. Brett und Weiter-Knopf bleiben genau an ihrem Platz. Unter dem Brett gibt es
      keine Knöpfe „Besserer Zug“ und „Bestrafung“ mehr. An einem Fehler spielt ein Tipp auf Glühbirne oder
      Schwerter die Folge Zug für Zug vor (nochmal tippen hält an); danach geht man mit Vor/Zurück selbst durch,
      „Partie“ (erstes Symbol) führt zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).

### Neu in 0.3.51: Deine Meldungen vom 6.11.2026

- [ ] N2585. Zug eingeben: Läufer antippen (Zielfelder erscheinen), dann eine eigene Figur ganz am Rand zu
      einem Zielfeld des Läufers antippen (etwa den Springer direkt neben einem Läuferziel). Jetzt ist
      die neue Figur gewählt, der Läufer zieht nicht. Ein Tipp knapp neben ein Zielfeld auf ein leeres
      Feld zieht weiter dorthin.
- [ ] N2586. Röntgentrainer, Schritt 1 (Schachs): Ein Schach übersehen, das zugleich ein Verlustschlag ist (wie
      Lxf7+ auf deinem Bildschirmfoto). Unter „Übersehen“ steht jetzt „Lxf7+ gibt Schach und gehört deshalb
      dazu, auch wenn der Schlag Material kostet (Lxf7+ …: −2 Bauerneinheiten).“ In Schritt 2 (Schläge)
      musst du diesen Schlag nicht markieren. Zu deiner Frage: Die Markierung war richtig verlangt, aber
      als Schach, nicht als Schlag; nur der Satz war irreführend.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Meldung „Lxf7+ gibt Schach und gehört deshalb dazu, auch wenn der Schlag Material kostet (Lxf7+ Kxf7: −2 Bauerneinheiten).“; in Schritt 2 nicht verlangt). Gefunden durch Durchspielen zufälliger Runden, deshalb kein dauerhafter Test.
- [ ] N2587. 10-Minuten-Partie gegen einen Bot zu Ende spielen: Die Auswertung danach ist nach wenigen
      Sekunden fertig (vorher etwa 20 Sekunden). Grund: Jeder Zug hat die gerade rechnende Stellung
      verworfen und neu angefangen; jetzt wird das Ergebnis behalten und eine laufende Rechnung
      weiterverwendet.
- [ ] N2588. Auswertung, Zeitleiste: Kacheln „Absichtlicher Fehler der Engine“ erscheinen nur noch, wenn der Zug
      wirklich ein Fehler, Patzer oder verpasster Gewinn war, nicht bei kleinen Ungenauigkeiten.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (nur der echte Patzer der Engine 12... Td8 hat eine Kachel, die zwei Kleinigkeiten nicht).
- [ ] N2589. Kapitelseite (etwa Kapitel 0), Karte „Dein Fortschritt“: Tipp auf den Ring Abbildungen oder
      Warum-Fragen rollt zu den Abbildungen, Tipp auf den Ring Lernziele öffnet die Checkliste mit der
      aufgeklappten Karte dieses Kapitels, Tipp auf Übungen rollt zu den Übungen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (geprüft an Kapitel 1).
- [ ] N2590. Startseite, Karte „Heute“: Wer schon Aufgaben am Brett lösen kann, sieht unter den Vorschlägen
      jetzt auch „Kurzplan“ (etwa 15 Minuten, fertig zusammengestellt); Tipp öffnet die Kurzpläne.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Kurzplan unter den Vorschlägen, Tipp öffnet die Kurzpläne; neuer Test).
- [ ] N2591. Einstellungen › Bedienung, ganz unten „Was zuerst kommt“: Buch / Spielen / Umsehen. Auf „Spielen“
      stellen: Die Karte „Heute“ schlägt nach fälligen Wiederholungen zuerst Partie, Taktikthema und
      Kurzplan vor. Die Startwahl der ersten Tour (Einstellungen › Hilfe › Rundgang) stellt das
      ebenfalls ein.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für „Spielen“: Partie steht vorn, danach Kurzplan; neuer Test. Nicht geprüft: Startwahl der Tour.
- [ ] N2593. Lernpfad „Dein Weg durchs Buch“: Unter dem Balken stehen jetzt auch „… Warum-Fragen“ und
      „… Lernziele“. In Kapitel 1 eine Warum-Frage richtig beantworten und in der Gesamt-Checkliste ein
      Lernziel von Kapitel 1 abhaken: Beide Zahlen sinken um eins, die Station füllt sich. Golden wird
      sie erst, wenn auch Warum-Fragen und Lernziele erledigt sind. Ein Orden, den du schon hast, bleibt
      golden (im ⓘ: „Den Orden „Teil …“ hast du schon.“); er zählt weiter nur Abbildungen und Übungen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Kapitel 1: eine Warum-Frage und ein Lernziel, „18 Warum-Fragen“ → 17, „6 Lernziele“ → 5, die Station steigt; neuer Test); nicht geprüft: goldene Station und Orden.
- [ ] N2596. Ausgewertete Partie: einen Fehler (?) antippen, unter der Zugliste „Besserer Zug“ oder „Bestrafung“
      wählen. Die Folge steht in Klammern hinter dem Fehler, darunter „Linie: Partie / Besserer Zug /
      Bestrafung“. Vor/Zurück und die Pfeiltasten gehen Zug für Zug durch die Folge, Brett und
      markierter Zug passen immer zusammen; Zurück am ersten Zug oder „Zurück zur Partie“ führt in
      die Partie zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Linie heute über die Knöpfe aus N2599).
- [ ] N2597. Karte „Heute“ › „Wann übst du?“ › Übungszeit planen: Wochentage und Dauer wählen (10 bis 60
      Minuten), keine Uhrzeit mehr. An einem Plantag steht beim Öffnen „Heute ist dein Übungstag: 0 von
      20 Minuten geschafft“ mit Balken und „Jetzt üben“. Ein paar Minuten in der App üben (lesen,
      ziehen, lösen): Die Zahl steigt etwa jede Minute; wer drei Minuten nichts antippt, zählt nicht
      weiter. Im Reiter der Karte steht „7/20 Min“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Minuten zählen beim Üben, „7/20 Min“ im Reiter.
- [ ] N2598. Mindestens 5 gewertete Partien gegen Bots in derselben Zeitart spielen und auswerten lassen. Liegt eine
      Phase deutlich (mindestens etwa 150 Punkte) unter deiner Schätzung, steht auf der Karte „Heute“
      die Kachel „Aus deinen Partien“: „Ein Hinweis aus deinen letzten 8 Partien: Im Endspiel spielst
      du etwa 250 Punkte schwächer als sonst …“ mit Kapitel und Trainer (Eröffnung: Kapitel 2,
      Repertoire; Mittelspiel: Kapitel 7, Taktik; Endspiel: Kapitel 8, Endspieltrainer). Bei weniger
      Partien oder ausgeglichenen Phasen kommt kein Hinweis.
      Vorgeprüft: Abweichung. Für die Eröffnung bestanden (zehn gewertete Partien mit schwacher Eröffnung: „Aus deinen Partien“, Kapitel 2, Repertoire-Trainer; neuer Test). Für das Endspiel kann der Hinweis nie kommen und im Blitz für keine Phase: Das Elo-Modell gibt dort auch nach zehn Partien eine zu breite Spanne (Endspiel Schnellschach ±954, Grenze 460). Frage an dich: so lassen (Endspiel nur als Eindruck) oder die Grenze fürs Endspiel lockern?
- [ ] N2592. Karte „Heute“ › Ziel wählen: Mit einer Wertung um 900 stehen keine Engine-Bots und keine Orden der
      Stufen 6 bis 10 mehr unter den Vorschlägen, wohl aber Bots bis etwa 1200 und Kapitelziele. Ohne
      Wertung zählt der stärkste besiegte Bot.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (zehn Wertungspunkte bei 900: Bots bis Stufe 4–5 und „Teil Grundlagen“, keine Engine-Bots, keine Stufe 6 bis 10; neuer Test); nicht geprüft: ohne Wertung.

### Neu in 0.3.51: Taktiktrainer – mehrere Motive und gleich schnelle Matts (6.11.2026)

Deine Frage: „Können mehrere Motive gleichzeitig zutreffen?“ Ja, bei gut der Hälfte der Aufgaben
(574 von 1067 mit Motiv). Bei „Welches Motiv war es?“ zählt jetzt jedes zutreffende Motiv; die
Meldung nennt die anderen. Gleich gute andere Züge gibt es laut Engine fast nie (Lichess-Aufgaben
sind so ausgesucht); angenommen wird jetzt zusätzlich jedes Matt, das genauso schnell ist.

- [ ] N2594. Training → Taktiktrainer, Motiv „Hinlenkung“ oder gemischt: Aufgabe lösen (etwa Abb. 7.14:
      Th8+ Kxh8 Sxf7+), dann bei „Welches Motiv war es?“ „Doppelangriff“ wählen. Erwartet: „Richtig.
      Ebenfalls dabei: Hinlenkung.“ Bei einer anderen Aufgabe ein falsches Motiv wählen: „Falsch.
      Zutreffend waren: …“ mit allen passenden Motiven.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Abb. 7.14 lösen, „Doppelangriff“: „Richtig! Ebenfalls dabei: Hinlenkung.“; neuer Test). Wortlaut bei falschem Motiv mit nur einem zutreffenden: „Nicht ganz. Das Motiv: Doppelschach.“ (bei mehreren „Zutreffend waren: …“).
- [ ] N2595. Abb. 7.60 (Damiano-Matt, gemischt oder Mattbilder): nach 1. Th8+ Kxh8 statt 2. Dh5+ den Zug 2. Dh1+
      spielen. Erwartet: kein „falsch“, Schwarz antwortet Kg8, 3. Dh7# löst die Aufgabe. Ein
      langsameres Matt (Abb. 7.11: Sc5+ statt Sd6+) bleibt falsch.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Abb. 7.60: 2. Dh1+ Kg8 3. Dh7# löst die Aufgabe; Abb. 7.11: Sc5+ bleibt falsch mit „laut Engine schwächer“; neuer Test).

### Neu in 0.3.50: Marken ohne Nummer (1.11.2026)

- [ ] N2582. Variante → Stift: drei goldene Felder nebeneinander (je zweimal antippen) und ein roter Pfeil. In der
      Legende „Nummern von Gold“ aufklappen: Jede Nummer hat „ohne Nummer“. Zweimal antippen (an 2 und 3) → am
      Brett nur noch Gold 1, die Felder bleiben markiert; die beiden stehen in der Liste als „– Feld e4“ mit
      „Nummer geben“. Beschriftete Nummern behalten ihren Text, auch wenn sie dadurch eine neue Nummer
      bekommen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2583. „Nummern von Rot“ aufklappen, Haken „Nummern“ weg: Alle roten Marken der ganzen Variante sind ohne
      Nummer, der Text bei „Rot“ in der Legende gilt für alle. Haken wieder an: Die Nummern sind zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2584. PGN der Variante sichern und wieder einlesen: Marken ohne Nummer bleiben ohne Nummer.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).

### Neu in 0.3.49: Goldener Pfeil in Varianten wie in der Auswertung (1.11.2026)

- [ ] N2581. Analysierte Variante: Steht ein Zug am Brett, der nicht der beste war (etwa 3... Sf6?? im Schäfermatt),
      zeigt ein goldener Pfeil den besseren Zug, wie in der Partieauswertung. Der grüne Pfeil für den
      besten nächsten Zug ist weg. Der Schalter „Engine-Pfeil“ blendet den goldenen Pfeil aus und ein.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).

### Neu in 0.3.48: Bearbeiten und Löschen auffindbar (1.11.2026)

- [ ] N2574. Training › Varianten: Neben jeder Variante stehen ein Stift und ein Papierkorb. Der Stift öffnet
      Name und Kommentar („Speichern“ übernimmt, „Abbrechen“ nicht), der Papierkorb fragt „„…“ endgültig
      löschen?“. In einer geöffneten Variante steht hinter dem Titel ein goldener Stift; Antippen öffnet
      Name, Kommentar, Teilen und Löschen. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2576. **Engine-Folgen vorab an:** Eine ausgewertete Partie mit mindestens einem eigenen Fehler, Patzer oder
      verpassten Gewinn öffnen → Gabel-Knopf am Brett: Der Schalter „Engine-Folgen übernehmen („Besser
      war …“, „So wird bestraft“)“ ist jetzt schon angehakt → „Öffnen“. An jedem eigenen Fehler zweigt
      „Besser war (Engine)“ ab, bei Fehler und Patzer zusätzlich nach deinem Zug „So wird bestraft
      (Engine)“. Ungenauigkeiten bekommen keine Folgen. Ebenso unter Varianten › Neue Variante ›
      Partie. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Haken vorab an); nicht geprüft: Abzweige an den Fehlern einer ausgewerteten Partie.
- [ ] N2577. **Fehler des Gegners:** Am Gabel-Knopf einer ausgewerteten Partie steht unter „Engine-Folgen
      übernehmen“ der Haken „Auch an Fehlern des Gegners“ (vorab an). Mit beiden Haken bekommen auch die
      Fehler des Gegners „Besser war (Engine)“ und „So wird bestraft (Engine)“. Ebenso unter Neue Variante ›
      Partie. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Haken vorab an).
- [ ] N2578. **Engine-Folgen nach der Analyse einer Variante:** Variante mit einem Fehler (etwa PGN „1. e4 e5 2. Dh5 Sc6 3. Lc4 Sf6 4. Dxf7#“ einlesen) → „Analyse“ → wenn sie fertig ist, erscheint oben „Engine-
      Folgen übernehmen (+… Züge)“. Antippen legt an Fehlern, Patzern und verpassten Gewinnen beider Seiten
      „Besser war“ und „So wird bestraft“ als Abzweige an (Züge mit Chip-Zeichen „Engine“); danach
      verschwindet der Knopf. Ungenauigkeiten bekommen nichts.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2579. **Karte:** Rechts neben dem letzten Zug jeder Linie steht ihre Endstellung als kleines Brett.
      Nach der Analyse steht neben jedem Brett der Karte (Abzweige und Endstellungen) ein schmaler
      Bewertungsbalken (unten Weiß, oben Schwarz): So sieht man beim Scrollen, welche Linie wem liegt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2580. **Baumansicht:** Nach der Analyse steht links an jedem kleinen Brett der Abzweig-Karten der
      Bewertungsbalken mit Zahl.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (nach der Analyse drei Balken mit Zahl, etwa +1,6, an den Abzweig-Karten; neuer Test).
- [ ] N2575. Touren (Kompass): Die Tour der Variante beginnt mit dem Titel (Bearbeiten, Löschen), die Tour der
      Liste nennt Stift und Papierkorb, die Touren von Lernsammlung und Fehlerdatenbank sagen, dass ein
      aufgeklappter Eintrag „Bearbeiten“ und „Löschen“ (mit „Rückgängig“) hat.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Texte und Durchlauf aller Touren).

### Neu in 0.3.47: Meisterpartien statt Studien, gespeicherte Werte (1.11.2026)

- [ ] N2570. Varianten → Neue Variante: Statt „Studie (Kapitel 10)“ steht jetzt die Kachel „Meisterpartie“
      (Krone). Oben „Quelle“: „Aus dem Buch“ listet die Meisterpartien aus Kapitel 11 (etwa Morphys
      Opernpartie) und öffnet sie wie die Abbildung, mit den Varianten des Buches. „Berühmte Partien“
      und „Aktuelle Turniere“ listen die Zusatzpartien von „Zug erraten“ (Hinweis „Zusatzinhalt“);
      „Anderssen – Kieseritzky, Freie Partie, London 1851“ öffnet die Unsterbliche Partie als Variante ab der
      Grundstellung. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: „Aktuelle Turniere“.
- [ ] N2572. **Speichern nur per Abfrage:** Neue Variante aus der Grundstellung, 1. e4 ziehen: oben steht
      „Geändert · nicht gespeichert“ mit dem Knopf „Speichern“; in der Liste „Varianten“ ist noch nichts.
      „Zurück“ (oben, Zurück-Taste oder untere Leiste) fragt „Variante speichern?“ mit Speichern, Nicht
      speichern, Abbrechen. „Karte“, „Von hier spielen“ und „Abfragen“ fragen vorher „Dafür muss die
      Variante gespeichert sein“. An einer Abbildung mit eigenen Zügen fragt der Gabel-Knopf „Deine
      Züge … speichern?“ (oder „Nur das Buch öffnen“); „Als Variante speichern“ in der Zugleiste und
      „Einlesen und speichern“ bei PGN sind selbst die Antwort. Eine gespeicherte Variante speichert
      Änderungen weiter von selbst. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Nachfrage bei Karte, Von hier spielen, Abfragen und am Gabel-Knopf einer Abbildung.
- [ ] N2573. **Bretter in der Karte:** Abb. 2.40 als Variante → „Karte“: Unter „3. Sxe5“ und „4. De2!“ steht je
      ein kleines Brett mit der Stellung am Abzweig und den blauen gepunkteten Pfeilen (Stern am
      Hauptzug, „2“, „3“ …); die Nebenäste beginnen darunter. Ein Tipp aufs Brett springt zu diesem
      Abzweig. Zoomen macht die Bretter größer. Schon umgesetzt, Widerspruch genügt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2571. Eine ausgewertete Partie → Moment „Als Variante“ (oder Gabel in der Auswertung) → in der
      Variante „Analyse“ einschalten: Die Partiezüge haben sofort ihre Symbole und Werte (aus der
      Auswertung übernommen); gerechnet wird nur, was neu dazukommt (eigene Abzweige). Der Zähler
      „läuft … von …“ zählt nur diese.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Zugarten sofort da; „Analyse“ rechnet nur die 3 neuen Stellungen der Abzweige; neuer Test).

### Neu in 0.3.46: Variationsbrowser, Zurück-Taste (1.11.2026)

- [ ] N2500. Training: Kachel „Varianten“ (noch leer) öffnen; „Neue Variante“ zeigt sieben Kacheln.
      Vorgeprüft: Abweichung, nur im Text: „Neue Variante“ zeigt heute neun Kacheln (dazu „Ganze Eröffnung“ und „Meisterpartie“); sonst wie beschrieben.
- [ ] N2501. Abb. 2.40 → Brettschalter „Variante“: Zugleiste mit Gabel „2“ nach 3. Sxe5, Chips „★ 3... d6!“ und „2 3... Sxe4?!“, auf dem Brett zwei blaue gepunktete Pfeile mit Stern und „2“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2502. Dort 3... De7 ziehen: Status „Gespeichert unter Varianten“, Gabel zeigt „3“, De7 in Gold.
      Vorgeprüft: Abweichung, nur im Text: Seit N2572 steht nach dem Zug „Geändert · nicht gespeichert“, erst „Speichern“ legt die Variante an; danach Gabel „3“ und De7 in Gold wie beschrieben.
- [ ] N2503. Langer Druck auf einen Zug öffnet das Menü (Zugzeichen, Zur Hauptvariante machen, Kommentar, Ab hier löschen); nach „Ab hier löschen“ holt „Rückgängig“ die Züge zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: langer Druck selbst (geprüft über den Knopf „Menü am Zug“), Zugzeichen.
- [ ] N2504. „+ Notiz zu diesem Zug“: Text schreiben, App schließen und neu öffnen – der Kommentar ist da, der Zug hat einen goldenen Punkt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Neuladen statt App schließen); nicht geprüft: goldener Punkt.
- [ ] N2505. Titel antippen: umbenennen, Kommentar zur Variante (erscheint eingeklappt oben), PGN in Lichess als Studie einfügen (Varianten, Kommentare, Zeichen kommen an), Variante löschen mit Rückfrage.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für Umbenennen und Löschen; nicht geprüft: Kommentar oben, Einfügen in Lichess.
- [ ] N2506. Abb. 2.2 mit „Ziehen“ eigene Züge spielen, in „Deine Züge“ „Als Variante speichern“: Variante öffnet am letzten eigenen Zug; an der Abbildung steht danach „1 eigene Variante ›“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (neuer Test).
- [ ] N2507. Liste: „PGN“ → eine Lichess-PGN mit Varianten einfügen → Variante öffnet mit allen Abzweigen; FEN einfügen öffnet die Stellung.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2508. Neue Variante aus Partie, Fehlerdatenbank, Lernsammlung und „Stellung aufbauen“ ausprobieren (Titel, Kommentare aus Satz bzw. Plan).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2509. Ausgewertete eigene Partie mit Patzer: Gabel im Rückblick → Schalter „Engine-Folgen übernehmen“ → Abzweige „Besser war (Engine)“ und „So wird bestraft (Engine)“ (kursiv mit Chip-Zeichen), einzeln löschbar.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Abzweige „Besser war (Engine)“ an 8. Sc3? und 12. O-O-O??, dazu am Patzer der Engine; neuer Test); nicht geprüft: einzeln löschen.
- [ ] N2510. Partienliste und Auswertung zeigen die Zahl eigener Varianten einer Partie.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Chip „1 eigene Variante“ in der Auswertung, Marke in der Partienliste; neuer Test).
- [ ] N2511. „Von hier spielen“ in einer Variante: Spielen zeigt „Probepartie: zählt nicht“, Partie gegen einen Bot, „Probepartie beenden“ → „Als Variante speichern“ → Züge als Abzweig mit Kommentar; Partienliste, Wertung, Rekorde und Tagesziel unverändert.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Wertung, Rekorde und Tagesziel bleiben unverändert (geprüft nur die Partienliste).
- [ ] N2512. „Von hier spielen“ aus dem Gabel-Blatt der Auswertung: Farbe wie in der Partie; nach „Verwerfen“ bleibt nichts gespeichert.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Probepartie mit Weiß wie in der Partie; nach „Verwerfen“ keine Variante; neuer Test).
- [ ] N2513. Datensicherung mit Varianten: Rückfrage nennt „Varianten: n“; Einspielen auf einem zweiten Gerät bringt sie mit.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Einspielen einer Sicherung mit Varianten).
- [ ] N2514. Tour auf beiden neuen Bildschirmen (Kompass oben rechts).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2515. Englisch: beide Bildschirme in englischer Sprache ansehen.
- [ ] N2516. Abb. 2.40 → „Variante“ → Schalter „Stift“: Gold wählen, d8 und h4 antippen (Pfeil mit „1“), e5 zweimal antippen
      (goldener Rahmen mit „2“ in der Ecke), Rot f6–e4 (rot „1“). Status „Gespeichert unter Varianten“, die blauen Pfeile sind
      weg, solange der Stift an ist.
      Vorgeprüft: Abweichung, nur im Text: Der Status heißt zuerst „Geändert · nicht gespeichert“, „Gespeichert“ erst nach „Speichern“ (seit N2572); Pfeil, Rahmen, Nummern und Ausblenden der blauen Pfeile wie beschrieben.
- [ ] N2517. Denselben Pfeil noch einmal setzen nimmt ihn weg, die Nummern rücken nach. Radierer leert die Stellung,
      „Rückgängig“ holt alles zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2518. Legende: Goldzeile beschriften („Druck“), Rot aufklappen und „Rot 1“ beschriften; „Fertig“ – die Legende zeigt
      nur das Beschriftete; App schließen und neu öffnen, alles ist noch da.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Neuladen statt App schließen).
- [ ] N2519. Eigenen Zug 3... De7 ziehen, „Baum“: Karte „nach 3. Sxe5“ mit Mini-Brett, Pfeilen ★/2/3 und drei Knöpfen
      (Hauptvariante, „7 Züge · 1 Abzweig“, „1 Zug · eigene“), darunter eingerückt „in 3... Sxe4?!“. Tipp auf „3... Sxe4?!“
      springt dorthin.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2520. „Karte“: ganze Variante als Karte, Hauptvariante oben gold, De7 in Gold; mit einem Finger in alle Richtungen
      schieben, mit zwei Fingern zoomen, −/+/„Alles zeigen“/„Zur Stellung“ ausprobieren.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2521. Auf der Karte einen Zug antippen: Die Variante öffnet genau an dieser Stellung; „Zurück“ in der Variante führt
      zur Abbildung (kein zweiter Entwurf).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2522. Karte „Als Liste“: alle Züge, Abzweige eingerückt; mit VoiceOver/TalkBack bedienbar.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für die Liste; nicht geprüft: VoiceOver/TalkBack.
- [ ] N2523. Titel antippen → „PGN kopieren“ und in Lichess als Studie einfügen: Pfeile und Rahmen erscheinen (Gold als
      Gelb, Grau als Blau), die Texte „Gold 2: …“ und „Legende Gold: …“ stehen im Kommentar. Dieselbe PGN in der App unter
      „Varianten → PGN“ einlesen: genaue Farben, Nummern und Texte kommen zurück.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für das Einlesen in der App; nicht geprüft: Einfügen in Lichess.
- [ ] N2524. Eine Lichess-Studie mit Pfeilen als PGN einlesen: Pfeile und Felder in Gold/Rot/Grün/Blau sind da; Englisch
      einstellen und Stift, Legende, Baum und Karte ansehen; Tour auf Variante und Karte (Kompass).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für Pfeile und Felder; nicht geprüft: Englisch und Tour.
- [ ] N2560. Varianten → PGN: „1. e4 e5 2. Sf3 Sf6 3. Sxe5 Sxe4 4. De2 Sf6 5. Sc6+“ einlesen, „Analyse“ antippen: oben
      läuft „Analyse … von … Stellungen“, du kannst dabei weiter blättern und ziehen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2561. Nach der Analyse: hinter jedem Zug ein Symbol (4... Sf6 rotes „??“, 5. Sc6+ grüner Stern), am Brett
      dieselbe Marke am Zielfeld, links der Balken mit Zahl, ein grüner Pfeil zeigt den besten Zug der gezeigten Stellung.
      Vorgeprüft: Abweichung, nur im Text: Statt des grünen Pfeils zeigt seit 0.3.49 ein goldener Pfeil den besseren Zug (N2581); Symbole, Marke und Balken wie beschrieben.
- [ ] N2562. Die Chips „Symbole“, „Balken“, „Engine-Pfeil“ blenden je ihr Teil aus und ein; App schließen und neu öffnen:
      die Wahl ist gemerkt, die Werte sind noch da (keine neue Analyse).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2563. In der analysierten Variante einen neuen Zug ziehen: nur er wird nachgerechnet („Analyse 1 von 1“), danach
      hat er Symbol und Balken.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2564. Analyse einer langen Variante starten und „Abbrechen“ tippen: Der Knopf ist wieder aus, fertige Stellungen
      behalten ihre Symbole; „Analyse“ noch einmal rechnet nur den Rest.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: zweite Analyse rechnet nur den Rest.
- [ ] N2565. Analyse starten und die Variante verlassen (etwa ins Buch): später zurück – die Analyse ist im Hintergrund
      fertig geworden.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Analyse gestartet, ins Buch gewechselt, später zurück: fertig, mit Zugarten; neuer Test).
- [ ] N2566. Titel → „Als PGN-Datei sichern“ und in Lichess als Studie einfügen: Lichess zeigt die Bewertungen
      (`[%eval]`). Dieselbe Datei in der App einlesen: Symbole und Balken sind sofort da.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für das Einlesen in der App; nicht geprüft: Lichess zeigt die Bewertungen.
- [ ] N2567. Eine Lichess-Studie mit Engine-Bewertungen als PGN einlesen: Balken sofort; Symbole erst nach „Analyse“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (PGN mit „[%eval]“: Balken sofort, Zugarten erst nach „Analyse“; neuer Test).
- [ ] N2568. „Von hier spielen“, ein paar Züge, dann über die Leiste zu „Spielen“: oben die Karte „Probepartie läuft“
      („zählt nicht · gegen …“); „Weiterspielen“ führt zurück, „Beenden“ bietet „Als Variante speichern“ und „Verwerfen“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2569. Englisch einstellen und Analyse, Chips, ⓘ und die Probekarte ansehen; Tour der Variante (Kompass) zeigt den
      Schritt „Analysis“.
- [ ] N2525. Varianten → Neue Variante → „Ganze Eröffnung“: Italienische Partie, „Aus der Praxis“ anhaken, Band
      wählen, Vorschau „Buch … · Praxis … Züge“ → Öffnen: Variante öffnet nach 3. Lc4 mit vielen Fortsetzungen; nach
      3... Lc5 stehen auch 4. Sg5 (Übung 8) und 4. b4 (Evans); erster Praxiszug hinter dem Buch mit „Praxis (Lichess)“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2526. Steckbrief (z. B. Spanische Partie) → „Ganze Eröffnung als Variante“; außerdem „Nur Praxis“ (z. B.
      Wiener Partie) ausprobieren.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Steckbrief Spanische Partie › „Ganze Eröffnung als Variante“; „Nur Praxis (Lichess)“ › Wiener Partie: „Buch 0 · Praxis … Züge“; neuer Test).
- [ ] N2527. Übung 8 (Abb. 2.148): vor dem Lösen kein „Als Variante öffnen“, nach „Lösung zeigen“ schon; die
      Variante steht nach 4. Sg5, dahinter 4... Dxg5. Ebenso nach einer Taktik- oder Repertoire-Aufgabe (mit Lösung).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für Übung 8; nicht geprüft: Taktik- und Repertoire-Aufgabe.
- [ ] N2528. Variante (etwa aus Abb. 2.40) → „Abfragen“: Seite wählen, „Ab dem Anfang“, falscher Zug zeigt den
      Pfeil, ein Zug aus einem anderen Abzweig gilt nicht als Fehler, Linien nacheinander, Ergebnis am Ende.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2529. Lernsammlung: beim Anlegen (oder Bearbeiten) unter „Notiz“ eine Variante wählen bzw. „Neue Variante
      aus dieser Stellung“; am Eintrag „Varianten abfragen (1)“; in „Abfragen“ nach „Plan zeigen“ „Varianten abfragen“.
      Dasselbe beim Bearbeiten eines Fehlereintrags; „lösen“ nimmt die Verknüpfung wieder weg.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für die Lernsammlung; nicht geprüft: Fehlereintrag und „lösen“.
- [ ] N2555. Buch › „Dein Weg durchs Buch“ › ein Bündel „Nebenaufgaben“ antippen, dann die
      Zurück-Taste (Android) oder die Zurück-Geste: Nur das Fenster schließt sich, der Lernpfad
      bleibt. Ein zweites Zurück führt zum Buch.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2556. Profil › ein Abzeichen antippen › Zurück-Taste: Das Fenster schließt sich, die App
      bleibt offen. Dasselbe mit „Teilen“ unter einer ausgewerteten Partie und mit „Partie
      einstellen“ auf Spielen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2557. Einen Link `schach-von-grund-auf.com/app/#aufgabe-taktik-` (abgeschnitten) öffnen:
      Es erscheint „Dieser Link ist ungültig oder unvollständig.“ (nicht still das Buch). Ein Link mit
      angehängtem `?fbclid=abc` hinter der Kennung öffnet die Aufgabe normal.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2558. Eine Partie aus dem Profil öffnen › „Neue Partie“: Spielen öffnet, unten ist
      „Spielen“ golden markiert. Training › 30-Minuten-Plan › Partietag › „Zum Spielen“: ebenso.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für die Partie aus dem Profil; nicht geprüft: 30-Minuten-Plan.
- [ ] N2559. Während einer Tour (Einstellungen › Hilfe › Rundgang) die Zurück-Taste drücken: Die
      Tour endet, die Seite darunter bleibt stehen (früher ging die App zusätzlich zurück).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).

### Neu in 0.3.45: Zeitleiste, Repertoire, Sammlungen bearbeiten, Fehlertest Teil 3 (1.11.2026)

- [ ] N2480. Nach dem Ende kein Zurücknehmen: Spiele eine ungewertete Partie mit erlaubter
      Rücknahme bis zum Ende (etwa aufgeben). Unter dem Brett steht kein „Zurücknehmen“ mehr, auch
      nicht, wenn du die Partie später im Profil unter „Deine Partien“ wieder öffnest. Während der
      Partie ist der Knopf wie bisher da.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für das Ende durch Matt; nicht geprüft: Aufgeben und Wiederöffnen aus „Deine Partien“.
- [ ] N2481. Bester Zug ohne „?“: Öffne die Auswertung einer Partie, in der du schon klar
      verloren standest. Züge mit dem Stern „Bester Zug“ tragen nirgends „?!“, „?“ oder „??“ (Zugliste,
      Momente, Zahlen „Deine Züge“), auch wenn die Gewinnchance dabei weiter fällt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Partie, in der Weiß klar verloren stand und nur beste Züge spielte: kein „?“, „Gut gespielt!“; neuer Test).
- [ ] N2482. Die Partie in Momenten wischen: In der Auswertung stehen die Momente nebeneinander.
      Wische mit dem Daumen nach links: Die Karten rasten ein, rechts schaut die nächste heraus, oben
      zählt „2 von 7“ usw. mit. Jede Phase beginnt mit einer schmalen Karte „Mittelspiel · Zug … · %“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Einrasten, nächste Karte schaut heraus, „1 von 5“); nicht geprüft: Phasenkarte „Mittelspiel · Zug … · %“, Wischen mit dem Daumen.
- [ ] N2483. Blättern mit Knöpfen: Die Pfeile neben „1 von 7“ gehen einen Moment weiter oder
      zurück, auch bei zwei schnellen Tipps; am Anfang ist der linke Pfeil grau, am Ende der rechte.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: zwei schnelle Tipps.
- [ ] N2484. Phasenknöpfe: Tippe unter der Kurve auf „Mittelspiel“: Kurve zoomt wie bisher und die
      Reihe rückt die Karte „Mittelspiel“ nach vorn; „Ganze Partie“ springt an den Anfang.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2485. Zur Stellung: Tippe in einer Karte auf „Zur Stellung“. Das Brett oben ist danach ganz
      zu sehen (auf kleinem Handy samt „Merken“ darunter), nicht mehr unten angeschnitten.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (393 × 851 und 320 × 568).
- [ ] N2486. Bewegung reduzieren: Stelle am Handy „Bewegung reduzieren“ ein. Blättern in den
      Momenten und „Zur Stellung“ springen ohne Gleiten.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Bewegung reduzieren nachgestellt).
- [ ] N2487. Hell und dunkel, Querformat, Tablet: Die Momente sehen in hellem und dunklem Design
      gut aus; im Querformat steht das Brett links und „Zur Stellung“ scrollt nicht unnötig.
- [ ] N2530. Repertoire-Trainer (Training › Repertoire-Trainer): Unter „Deine Runde“ steht die Zeile
      „Aus“. Tippe sie an und wähle „Gambits (Kapitel 3)“. Unter „Eröffnung“ stehen jetzt die Gambits des
      Buches mit kurzem Namen (Königsgambit, Evans-Gambit, Dänisches Gambit, …, Damengambit). Wähle
      „Königsgambit“, Seite Weiß, „Runde starten“: Nach 1. e4 e5 ziehst du 2. f4, die App antwortet exf4.
      Stimmen die Varianten mit Kapitel 3 überein?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Gambits mit kurzem Namen, Königsgambit 2. f4 exf4); offen für dich: Stimmen die Varianten mit Kapitel 3 überein?
- [ ] N2531. Zurück zur Auswahl, „Aus“ auf „Eröffnungen (Kapitel 2)“: Die zuletzt gewählte Eröffnung aus
      Kapitel 2 ist noch da, und beim Wechsel auf Gambits das zuletzt gewählte Gambit.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Kapitel 2 und Gambits behalten je ihre zuletzt gewählte Eröffnung; neuer Test).
- [ ] N2532. Der Repertoire-Trainer steht jetzt auch bei Kapitel 3 unter „Die Trainer zu diesem
      Kapitel“. Passt das so?
- [ ] N2533. Hake „Auch Eröffnungen aus der Praxis (Lichess)“ an: „Aus“ springt auf „Praxis (Lichess)“,
      darunter der Hinweis, dass die Züge nicht aus dem Buch stammen, „Noch nichts gewählt.“ und ein
      gesperrter Knopf „Runde starten · keine Variante“; darunter die offene Klappe „Eröffnungen nach
      Spielstärke“. Öffne bei „Italienische Partie“ die „Varianten“ und tippe „Die häufigsten 3“: Über dem
      Knopf steht „3 gewählt“, der Knopf heißt „Runde starten · 3 Varianten“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2534. Starte die Runde als Weiß: Über dem Brett steht der Name der Variante, „wie echte Spieler
      sie auf Lichess am häufigsten spielen“ und „Aus der Praxis, Lichess (nicht aus dem Buch)“. Ein falscher
      Zug zeigt „Nicht der Zug dieser Variante“ und den richtigen Zug als Pfeil.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2535. Schließe die App und öffne den Trainer wieder: Schalter, Quelle und die gewählten Varianten
      sind noch da. Haken weg: zurück auf „Eröffnungen (Kapitel 2)“, die Lichess-Liste verschwindet.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Neuladen statt App schließen).
- [ ] N2536. Rundgang im Repertoire-Trainer (Kompass oben rechts): Ein Schritt erklärt die Zeile „Aus“,
      ein weiterer den Schalter „Praxis“; der Schritt zum Ziehen erwähnt keine Warum-Fragen mehr.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Texte der Tour).
- [ ] N2540. Training öffnen: Direkt unter „Dein Stapel für heute“ stehen drei Kacheln: Lernsammlung, Fehlerdatenbank (Datenbank-Symbol) und Alle Kapitel. Die Kachel Fehlerdatenbank zeigt „noch leer“ bzw. die Zahl der Einträge und öffnet die Fehlerdatenbank.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für die Kachel Fehlerdatenbank („noch leer“, öffnet sie); nicht geprüft: Reihenfolge der drei Kacheln.
- [ ] N2541. Eine Partie spielen, in der Auswertung auf einen Zug gehen, „Merken“, dann „Fehler“, dann „In die Fehlerdatenbank“: Es erscheint „In der Fehlerdatenbank gespeichert. Zur Fehlerdatenbank“. Der Link führt hin, und der Eintrag steht dort.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2542. Dasselbe mit „Lernen“ und „Speichern“: „In der Lernsammlung gespeichert. Zur Lernsammlung“ führt in die Lernsammlung.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2543. Lernsammlung: einen Eintrag aufklappen. Hat er keinen Plan, heißt der Knopf „Plan ergänzen“, sonst „Bearbeiten“. Die Felder Plan, Notiz und Eröffnung sind beschriftet wie beim Anlegen. Plan ändern und „Änderung speichern“: Der neue Plan steht in der Zeile, und „Abfragen“ zeigt ihn.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2544. Lernsammlung: Eine geänderte Eröffnung verschiebt den Eintrag in die passende Gruppe.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2545. Lernsammlung: „Löschen“ entfernt den Eintrag sofort. Unten schwebt „Gelöscht. Rückgängig“; ein Tipp holt ihn an dieselbe Stelle zurück. Nach etwa 10 Sekunden verschwindet die Leiste.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); nicht geprüft: Leiste verschwindet nach etwa 10 Sekunden.
- [ ] N2546. Fehlerdatenbank: einen Eintrag aufklappen, „Bearbeiten“, Fehlerart und Satz ändern, „Änderung speichern“. Die Zeile und die Auswertung je Fehlerart zählen den Fehler jetzt beim neuen Kapitel.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2547. Fehlerdatenbank: „Eintrag löschen“, dann „Rückgängig“: Der Eintrag ist wieder da, die Auswertung zählt ihn wieder.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2548. Tour im Training (Kompass oben rechts): Nach der Lernsammlung kommt ein Schritt zur Fehlerdatenbank.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Schritt „Fehlerdatenbank“ folgt in der Tour auf die Lernsammlung).
- [ ] N2490. Geteilten Link bei offener App öffnen: App offen lassen, dann im selben Browser-Tab
      die Adresse schach-von-grund-auf.com/app/#aufgabe-taktik-l-1Vybh eingeben. Die Aufgabe
      „Herausforderung“ öffnet sich sofort; „Training“ oben links führt zur Trainingsübersicht.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2491. Profil › Einstellungen › Hilfe › „Rundgang durch die App“ › „Ich will spielen und
      Partien auswerten“: Die Tour läuft auf „Spielen“, unten ist „Spielen“ golden markiert (nicht
      mehr „Profil“).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2492. Rundgang aus den Einstellungen öffnen und, solange die Frage „Wie möchtest du
      starten?“ zu sehen ist, die Zurück-Taste (Android) drücken: Die Frage schließt sich.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2493. Profil › Abzeichen „Erste Partie“ antippen › „Los geht's“: Spielen öffnet, unten ist
      „Spielen“ markiert. Profil › Orden „Teil Endspiel“ › „Los geht's“: Kapitel 8 öffnet.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für „Erste Partie“; nicht geprüft: Orden „Teil Endspiel“.
- [ ] N2494. Ohne Internet (Flugmodus) Profil › Einstellungen › Bots und Wertung › „Maia laden“:
      Es erscheint „Ohne Internetverbindung lässt sich Maia nicht laden …“ (kein „Failed to fetch“).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2495. Datensicherung von einem Gerät mit verdienten Abzeichen auf einem zweiten Gerät (oder
      nach „Alle Daten löschen“) einspielen: Es kommen keine Gratulationen zu alten Ringen oder
      Abzeichen.
      Vorgeprüft: Abweichung gefunden und behoben. Nach dem Einspielen kam „Neue Stufe erreicht“ zur alten Stufe der Sicherung (die Stufe merkte sich das Gerät, nicht die Sicherung). Seit dieser Fassung vergisst die App nach dem Einspielen die gemerkte Stufe; keine Gratulation zu Ringen, Abzeichen oder Stufe mehr (neuer Test).
- [ ] N2496. Orden-Probe (Aufgabenseite › Orden testen › ein Ring auf 100 %): Die Gratulation hat
      den Fokus auf „Weiter“ (Tastatur am Rechner: Tab bleibt in der Karte, Esc schließt sie).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2497. Handy auf Englisch stellen, App-Daten löschen, App über den QR-Code des Buches
      (…/app/?start=buch) öffnen: Zuerst kommt die Frage nach der Sprache, die Tour „Mit dem Buch
      starten“ erst danach.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2498. App am Abend auf „Buch“ offen lassen, am nächsten Morgen wieder nach vorn holen:
      „Heute“ zeigt den neuen Tag (am 1. eines Monats steht „Dein … ist fertig“), ohne etwas
      anzutippen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2550. Repertoire-Trainer, Haken „Auch Eröffnungen aus der Praxis (Lichess)“: Unter dem
      Hinweis „nicht aus dem Buch“ steht jetzt ein Satz: „Nach dem Namen geht jede Variante mit den
      häufigsten Zügen von Spielern um 1200 weiter …“. Hast du schon gewertete Partien gegen die Bots
      gespielt, steht dort dein Band („dein Band nach deiner Wertung“). Ist der Satz verständlich?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für den Satz „um 1200“; nicht geprüft: „dein Band“ mit Wertung; offen für dich: Ist der Satz verständlich?
- [ ] N2551. Wähle bei „Sizilianische Verteidigung“ unter „Varianten“ nur „Old Sicilian“, Seite
      Weiß, „Runde starten“. Die Variante endet nicht mehr nach 2… Sc6, sondern geht weiter: 3. Lc4 e6 4. O-O d5 5. exd5 exd5 6. Lb5 Ld7 7. Te1+ (ohne Wertung, Band 1200). Fühlt sich die Länge
      richtig an?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße); offen für dich: Fühlt sich die Länge richtig an?
- [ ] N2552. Dasselbe als Schwarz mit „Englische Eröffnung“ (1. c4): Früher gab es als Schwarz
      keine Aufgabe, jetzt ziehst du die häufigsten Antworten (etwa 1… e5 …). Startknopf: „1 Variante“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (King's English Variation als Schwarz, Knopf „1 Variante“, die App zieht 1. c4).
- [ ] N2553. Ohne Netz (Flugmodus, App schon installiert): Die Runde aus der Praxis ist trotzdem
      verlängert.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Flugmodus: Old Sicilian aus der Praxis geht über 2... Sc6 hinaus; neuer Test).
- [ ] N2549. **„Zur Stellung“ an einem Fehler:** In der Auswertung am Moment eines Patzers „Zur
      Stellung“ tippen. Das große Brett zeigt die Stellung nach dem Fehlerzug (der Zug ist in der
      Zugliste markiert); „Merken“ trägt genau diesen Zug in die Fehlerdatenbank ein.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Brett nach 12. O-O-O??, „Merken“ trägt genau diesen Zug ein).

### Neu in 0.3.44: Lizenzen, Wiki und großer Fehlertest (Nacht 31.10./1.11.2026)

- [ ] N2440. Karte „Heute“ mitten im Buch: Lies in Kapitel 6 ein paar Abbildungen (Kapitel 0 bis
      5 abgehakt, Übungen offen). Die Übungskachel nennt jetzt Kapitel 5 (das zuletzt gelesene
      fertige Kapitel), nicht mehr Kapitel 0.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Kapitel 0 bis 5 gelesen, Kapitel 6 begonnen: Übungskachel „Kapitel 5“; neuer Test).
- [ ] N2441. Karte „Heute“ mit eigenem Ziel: Hefte unter „Ziele“ das Ziel „Übungen von Kapitel 3“
      an. Die Übungskachel nennt jetzt Kapitel 3, auch wenn du dort noch nicht fertig gelesen hast.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (angeheftetes Ziel Kapitel 3; neuer Test).
- [ ] N2442. Karte „Heute“ mit sehr vielen fälligen Karten (über 20): Statt „etwa 134 Minuten“
      steht „Fang mit 20 an, das dauert etwa 14 Minuten“; die Kachel zeigt „200 fällig · 20 in etwa
      14 Min“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (200 fällige Karten: „200 fällig · 20 in etwa 14 Min“, Vorlesetext „Fang mit 20 an, das dauert etwa 14 Minuten“; neuer Test).
- [ ] N2443. Karte „Heute“, alles erledigt (Tagesaufgabe gelöst, Kapitel gelesen): Als letzte
      Kachel steht „Partie · Gegen die Engine“; ein Tipp öffnet Spielen. Neulinge vor Kapitel 0
      sehen sie nicht.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (alles erledigt: letzte Kachel „Partie · Gegen die Engine“; neuer Test).
- [ ] N2444. Zähltrainer: Unter dem Brett steht immer die Seite am Zug, die auf dem rot
      markierten Feld schlagen würde (fünf Aufgaben durchtippen).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (fünf Aufgaben: Die Rechnung nennt jeweils die Seite unter dem Brett als angreifende Seite; neuer Test).
- [ ] N2445. Nachschlagen › Werkzeuge des Buches: Die Bilder zeigen die neue Oberfläche (Leiste
      mit Symbolen, Bündel als Chips).
- [ ] N2446. Kapitelseite bei großer Schrift (Einstellungen › Schriftgröße 150 %) auf dem Handy:
      nichts ragt über den Rand, „Alle abhaken“ und „Alle zurücksetzen“ stehen bei Platzmangel
      untereinander.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Kapitel 0 bei 150 %: nichts breiter als das Fenster, beide Knöpfe im Bild; neuer Test).
- [ ] N2460. Auswertung einer Partie gegen einen Bot: Unter „In Zahlen“ auf „Schwarz (Botname)“
      tippen. Die Karte heißt jetzt „Züge von Botname“ statt „Deine Züge“; auf der eigenen Seite
      weiter „Deine Züge“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2461. Spielen → Eigene Bots ohne eigenen Gegner: Über „Eigene Bots verwalten“ steht keine
      leere Fläche mit Trennlinie mehr.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Bildschirmfoto: über „Eigene Bots verwalten“ keine leere Fläche).
- [ ] N2462. Profil → Partie einlesen (PGN): „1. e4 e5 2. Lc4 Sc6 3. Dh5 Sf6 4. Dxf7# 1-0“
      einfügen (deutsche Notation) und doppelt auf „Einlesen und auswerten“ tippen. Erwartet: Schäfermatt
      wird erkannt, in der Partienliste steht die Partie genau einmal.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2463. Partie einlesen mit einer Crazyhouse- oder Chess960-PGN von Lichess: Meldung „Das ist
      eine Schachvariante …“ statt einer kaputten Partie.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2464. Zwei Tabs (oder installierte App und Browser-Tab) offen: im einen den Namen im Profil
      ändern, im anderen eine Übung lösen oder Partie einlesen; danach beide neu laden. Erwartet: Name
      und die andere Änderung sind beide da.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (zwei Tabs, beide Änderungen bleiben).
- [ ] N2465. Datensicherung → „Sicherung einspielen“: Die Rückfrage nennt jetzt auch die Zahl der
      Partien.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Rückfrage nennt „Partien: 1“; neuer Test).
- [ ] N2466. Blitzpartie 3 + 2 bis kurz vor 0:00 laufen lassen und genau beim Ablauf ziehen:
      Die Partie endet auf Zeit, der Zug wird nicht mehr ausgeführt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Blitz 3 + 2, Zug nach Ablauf der Zeit: „Deine Zeit ist abgelaufen“, der Zug wird nicht ausgeführt; neuer Test).
- [ ] N2467. Nach Mitternacht (0–1 Uhr) eine Partie als PGN herunterladen bzw. eine Sicherung
      anlegen: Datei- und PGN-Datum zeigen den heutigen Tag, nicht gestern.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Ortszeit Berlin, 0:30 Uhr: Sicherung „…-2026-11-18.json“, PGN mit Datum 2026.11.18; neuer Test).
- [ ] N2420. Einstellungen (Zahnrad) › Lizenzen: Neu sind „In onnxruntime-web enthalten:
      protobuf.js, long.js, FlatBuffers, guid-typescript“, „Bibliotheken in der
      WebAssembly-Laufzeit von onnxruntime“, „Schrift Source Serif 4 (Adobe)“, „Häufige
      Eröffnungszüge ‚Aus der Praxis‘ …“ und „Hilfscode der Bauwerkzeuge …“. Bei jedem öffnet
      „Lizenztext“ einen lesbaren Text (der für die WebAssembly-Laufzeit nur mit Internet).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für die Lizenztexte der onnxruntime-Bausteine und der Bauwerkzeuge; nicht geprüft: Source Serif 4, „Aus der Praxis“, Text der WebAssembly-Laufzeit.
- [ ] N2421. Lizenzen, Eintrag „Zusatzpartien für ‚Zug erraten‘“: „Lizenztext“ öffnet den Text
      der CC BY-SA 4.0, auch im Flugmodus.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Lizenztext CC BY-SA 4.0 liegt in der App); nicht geprüft: Flugmodus.
- [ ] N2422. Impressum (Startseite unten): Abschnitt „Quelltext und Rechte“ nennt „Version 3
      oder (nach deiner Wahl) jeder späteren Version“, den Link zum Quelltext und „Einstellungen ›
      Lizenzen“; der Link „Lizenzen“ unten führt zur Lizenzseite der App.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für „GNU GPL 3.0 oder neuer“, Link zum Quelltext und Lizenzseite; nicht geprüft: genauer Wortlaut im Impressum.
- [ ] N2423. Eine Trainingsseite (schach-von-grund-auf.com/training/) und die Datenschutzseite
      zeigen unten den Link „Lizenzen“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Fußzeile von /training/ und /datenschutz/ mit „Lizenzen“; neuer Test).
- [ ] N2424. Sprache Englisch: Die Lizenzseite zeigt auch die neuen Einträge auf Englisch.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (die fünf neuen Einträge auf Englisch; neuer Test).
- [ ] N2430. Dashboard › Wiki (nach dem Zusammenführen und dem nächsten Push nach main):
      Seite „Die Ordner der App“ öffnen und nach „Lernpfad“ suchen. Erwartet: ein Abschnitt
      „ui/komponenten/lernpfad“ mit Stationen, Landschaften und Nebenaufgaben.
      Von Claude vorgeprüft am 17.11.: bestanden (Inhalt der Wikiseite aus der Pipeline, Abschnitt „ui/komponenten/lernpfad“ mit Stationen, Landschaften, Nebenaufgaben); nicht geprüft: Anzeige im Dashboard.
- [ ] N2431. Dashboard › Wiki: Seite „Acht Wege durch den Code“ öffnen. Erwartet: acht Abläufe,
      darunter „Belohnungen“ und „Der erste Start: Startwahl und Touren“. Verständlich ohne
      Programmierkenntnisse? Notiz, was unklar ist.
      Von Claude vorgeprüft am 17.11.: Die Seite enthält „Belohnungen“ und „Der erste Start: Startwahl und Touren“; offen für dich: Ist sie ohne Programmierkenntnisse verständlich?
- [ ] N2432. Dashboard › Wiki: Suche nach „Buchbefund B7“ und nach „Zeit-Zählhilfe“. Erwartet:
      kein Treffer (Buchbefunde bleiben aus dem Wiki).
      Von Claude vorgeprüft am 17.11.: bestanden (keine der 336 Wikiseiten enthält „Buchbefund B7“ oder „Zeit-Zählhilfe“).
- [ ] N2433. Konzeptkarte (docs/konzeptkarte.html auf GitHub über „Raw“ oder lokal) auf dem
      Handy öffnen. Erwartet: neue Kreise wie „lernpfad“, „erfolge“, „start“; ein Tipp zeigt einen
      kurzen Text ohne abgeschnittenes „:“ am Ende.
- [ ] N2434. Codeführer „Woher die Zahlen kommen“: Stimmen die Zahlen in „Die App in Zahlen“ mit
      deinem Eindruck überein (765 Abbildungen, 16 Trainer, 84 Bots)?

### Neu in 0.3.43: Startwahl, Kennzahlen, Karte „Heute“, Orden und Nebenaufgaben (31.10.2026)

- [ ] N2370. **Startwahl:** Am besten in einem privaten Browserfenster schach-von-grund-auf.com/app/
      öffnen (wie eine frische Installation). Nach der Startanimation fragt die App „Willkommen! Wie
      möchtest du starten?“ mit drei Knöpfen: „Ich lese das Buch“, „Ich will spielen und Partien
      auswerten“, „Erst einmal umsehen“, darunter „Später“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2371. **Buch-Weg:** „Ich lese das Buch“: Die Tour zeigt Willkommen, die Karte „Heute“, das
      Weg-Symbol („Dein Weg durchs Buch“), das Nummernfeld, die Kapitel (mit „Schon weiter? Hake
      Gelesenes ab“), die Leiste, das Toursymbol, im Browser den Tipp zum Installieren und am Ende
      „Los: Kapitel 0“. Der Knopf öffnet Kapitel 0. Nimmt dich das an die Hand?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Schritte und „Los: Kapitel 0“); offen für dich: Nimmt dich das an die Hand?
- [ ] N2372. **Spielen-Weg:** In einem neuen privaten Fenster „Ich will spielen …“ wählen: Die App
      wechselt zu Spielen und zeigt „Schnell eine Partie“, die Kacheln, die Auswertung und das
      Einlesen einer Partie von Lichess oder chess.com mit dem Knopf „Partie einlesen“ (springt ins
      Profil zu „Deine Partien“).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2373. **QR-Adresse:** schach-von-grund-auf.com/app/?start=buch in einem privaten Fenster:
      Die Frage entfällt, die Buch-Tour beginnt gleich. Profil › Einstellungen › Hilfe › „Rundgang
      durch die App“ öffnet die Startwahl jederzeit wieder.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2374. **Kennzahlen im Profil:** Unter Stufe und Erfahrung stehen drei Kacheln: ✓ Übungen
      gelöst, Hantel Trainer-Durchgänge, Sprechblase Warum-Fragen, je mit großer Zahl. Eine Null
      steht blass. Die alten Zeilen unter den Orden sind weg.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (drei Kacheln, die Null blass; neuer Test).
- [ ] N2375. **Karte „Heute“ für Neue:** Frisch installiert steht dort „Anfangen · Kapitel 0 ·
      Abb. 0.1“, auch wenn du vorher kurz in eine andere Abbildung geschaut hast. Eine Abbildung,
      die nur kurz offen war, wird selbst vorgeschlagen statt übersprungen. Die Tagesaufgabe
      (Taktik) erscheint erst, wenn Kapitel 0 zu 80 % gelesen oder ein Trainer geschafft ist. Gibt
      es keine Alternativen, steht das Kreuz „Nicht jetzt“ rechts neben der großen Kachel.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für „Anfangen · Kapitel 0 · Abb. 0.1“ ohne Tagesaufgabe; nicht geprüft: kurz geöffnete Abbildung, 80-%-Grenze, Lage des Kreuzes.
- [ ] N2400. **Infofenster der Orden:** Profil › „Deine Erfolge“: Tippe auf einen Orden oder ein
      Abzeichen. Ein Fenster geht von unten auf: Bild, ein Satz, was man dafür tun muss, und der
      Stand („3 von 10“) oder „Geschafft am …“ mit „Teilen“. Ein offenes Stück zeigt das Bild blass
      in Farbe („so sieht es aus, wenn du es hast“). Kreuz oder Tipp daneben schließt.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße).
- [ ] N2401. **Ringe:** Profil, „Dein Fortschritt“: Ein Tipp auf einen Ring (Abbildungen, Übungen,
      Lernziele, Trainer) öffnet dasselbe Fenster mit der Bedingung des Ordens. Auch Glanzstück und
      „Als Nächstes“ öffnen es. Bei einem offenen Abzeichen wie „Erste Partie“ führt „Los geht's“
      direkt dorthin.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für Ringe und „Los geht's“; nicht geprüft: Glanzstück und „Als Nächstes“.
- [ ] N2404. **Nebenaufgaben auf dem Weg:** Dein Weg durchs Buch: Neben jeder Station steht ein
      kleines Feld mit Stern oder Bild und „0/5“. Nichts ragt über den Rand. Wirkt der Weg noch
      ruhig?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, 360 px breit): 13 Felder, keines ragt über den Rand; offen für dich: Wirkt der Weg noch ruhig?
- [ ] N2405. **Liste je Kapitel:** Tippe auf ein Feld: „Nebenaufgaben · Kapitel N“ mit Übungen,
      Lernzielen, Trainern des Kapitels und passenden Abzeichen und Orden. Passen die Stücke vom
      Niveau her zu den Kapiteln (etwa „Kurzer Prozess“ bei Kapitel 4, Kapitel 12 mit 11 Stücken)?
- [ ] N2406. **Los geht's:** In der Liste „Übungen Kapitel 1“ → „Los geht's“ öffnet die erste
      ungelöste Übung; „Trainer Kapitel 0“ den Koordinatentrainer (nach einer Runde 1/1 mit Haken,
      das Feld an Station 0 wird farbig); „Lernziele Kapitel 2“ die Checkliste.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für „Trainer Kapitel 0“ (öffnet den Koordinatentrainer); nicht geprüft: Übungen Kapitel 1, Lernziele Kapitel 2, Feld nach der Runde.
- [ ] N2409. **Neue Abzeichen:** Im Regal „Abzeichen“ stehen „Kurzer Prozess“ (Matt in höchstens
      15 eigenen Zügen aus der Grundstellung) und „Neue Dame“ (eigenen Bauern umgewandelt).
      Gefallen dir Name, Bild und Bedingung? „Kurzer Prozess“ zählt auch gegen Stufe 1 (als
      Einsteigerziel); sag, falls nur gewertete Partien oder Bots ab Stufe 3 zählen sollen.
- [ ] N2410. **Dunkel:** Felder, Liste und Fenster der Nebenaufgaben sind im Dunkelmodus gut lesbar.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (axe dunkel ohne schweren Befund); offen für dich: Lesbarkeit nach Gefühl.
- [ ] N2412. **Trainer-Orden:** Der Ring „Trainings erstmalig absolviert“ zählt jetzt bis 17 (ohne
      Fehlerdatenbank, die keine Runde hat). Vorher war der Orden unerreichbar; wer alle 17 schon
      hat, bekommt nach dem Update die Gratulation.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) („Trainings erstmalig absolviert: 0 von 17“; neuer Test); nicht geprüft: Gratulation nach dem Update.

### Neu in 0.3.42: Erklärungen und Tour geprüft (31.10.2026)

- [ ] N2361. **Tour im Profil:** Profil öffnen, Toursymbol oben rechts. Die Tour zeigt jetzt auch
      Erfolge (Orden und Abzeichen), den Weg durchs Buch, Themen, Rekorde und Extras; der Schritt
      zur Wertung spricht von Kacheln je Zeitklasse und dem „i“, nicht mehr von Reitern.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Tour nennt Erfolge, Weg, Themen, Rekorde und Aussehen, Wertung „als Kacheln“ mit ⓘ; neuer Test).
- [ ] N2362. **Tour bei Spielen:** Auf der Startseite von Spielen und auf jeder Unterseite (Gegner
      aussuchen, Eigene Stufe, Eigene Bots, Freie Partie) das Toursymbol antippen: Jeder Schritt
      zeigt auf etwas, das auf dieser Seite zu sehen ist. Im Blatt „Partie einstellen“ stehen die
      Erklärungen zu Spielhilfen und Eröffnung jetzt hinter einem „i“ an ihrer Überschrift, die zu
      Bedenkzeit und Wertung im „i“ bei „Gewertete Partie“.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (jeder Schritt auf Spielen und den vier Unterseiten hebt ein Ziel hervor; neuer Test); nicht geprüft: ⓘ im Blatt „Partie einstellen“.
- [ ] N2363. **Texte nennen nur, was es gibt:** Kapitel- und Denkroutine-Tour sprechen vom „i“ und
      von den Phasenkacheln; der Hinweis zu Maia verweist auf Profil › Einstellungen › „Bots und
      Wertung“; das Abzeichen „Zehn Ziele“ auf Buch › Karte „Heute“ › Ziele. Wenn dir irgendwo noch
      ein Text begegnet, der einen Knopf oder Reiter nennt, den es nicht gibt: bitte melden.

### Neu in 0.3.42: Weniger Text – Seiten (Arbeitschat, 31.10.2026)

Nach deiner Wahl („alle 15 Punkte umsetzen“) stehen auf vielen Seiten weniger Sätze: Bildzeichen
sagen dasselbe, und die Erklärungen stehen vollständig hinter einem ⓘ (Kreis mit kleinem i). Ein
Tipp auf ⓘ öffnet darunter eine Sprechblase, ein zweiter Tipp schließt sie. Bitte jeden Punkt im
dunklen und im hellen Modus ansehen und darauf achten, dass auf dem Handy nichts seitlich übersteht.

- [ ] N2350. **Leere Abschnitte (Wertung, Themen, Partien):** Im Profil ohne Daten: Wirken die
      gestrichelten Kacheln (Blitz, Stoppuhr, Tasse), die grauen Medaillenumrisse und die leere
      gestrichelte Liste klar als „hier ist noch nichts“? (Texte und Knöpfe sind vorgeprüft.)
- [ ] N2352. **Wertungsregeln hinter ⓘ:** Im Profil das ⓘ neben „Deine Wertung“: Fehlt dir in den
      beiden Sätzen etwas?
- [ ] N2353. **Partiekopf:** Starte unter „Spielen“ eine Partie gegen einen Bot (etwa Frau
      Schulz). Unter dem Titel „gegen Frau Schulz“ steht jetzt nur eine Zeile: rundes Porträt mit
      kleiner Stufennummer unten rechts, ein Chip mit König und „Weiß“ (oder „Schwarz“), ein Chip
      mit Buch und einem Wort für die Eröffnung („Praxis“, „Buch“ oder „Gewählt“) und rechts ⓘ.
      Tipp aufs Porträt: Der Satz des Bots erscheint als Sprechblase in Anführungszeichen, ein
      zweiter Tipp schließt sie. Tipp auf ⓘ: die frühere Zeile „Frau Schulz (Stufe 1 · Neuling) ·
      du spielst Weiß · Eröffnung wie Menschen dieser Stärke“. Nach dem Ende der Partie steht
      derselbe Kopf über der Auswertung. Zu zweit oder gegen eine eigene Stufe ohne Bot bleibt die
      alte Textzeile.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) für Porträt, Farbchip und Sprechblase, hell und dunkel; nicht geprüft: Text hinter ⓘ, Kopf über der Auswertung.
- [ ] N2356. **Denkroutine als Karten:** Nachschlagen, „Denkroutine“: Treffen die fünf Kurzzeilen
      („Was hat sich verändert?“, „Schach, Schlag, Drohung zuerst“, „Nicht die bequemste“, „Bis zur
      Ruhe, dann zählen“, „König sicher? Figur gedeckt?“) den Schritt, und sind die Titel die des
      Buches?

### Neu in 0.3.42: Weniger Text – Werkzeuge und Trainer (Arbeitschat, 31.10.2026)

Nach deiner Wahl „Umsetzen“ für alle Punkte der Runde „Weniger Text“ zeigen die Werkzeugkarten
und drei Trainer weniger Sätze und mehr Bildzeichen. Was vorher als Satz dastand, steht jetzt
hinter dem runden Fragezeichen-Knopf (ⓘ) rechts in der Zeile; ein Tipp klappt es auf, ein zweiter
zu. Bitte jeden Punkt im dunklen und im hellen Modus ansehen und darauf achten, dass auf dem
Handy nichts seitlich übersteht. Werkzeuge öffnest du so: unten „Buch“, die genannte Abbildung
antippen, dann in der Werkzeugleiste unter dem Brett das Werkzeug wählen (manche stecken in einem
Bündel des Kapitels, etwa „Denkroutine“ oder „Planfindung“; ein Tipp öffnet die Reiter).

- [ ] N2341. **Legende bei weiteren Werkzeugen:** Sicherheitsblick, Planbilanz und Warnsignale sind
      vorgeprüft. Wenn dir bei einem der übrigen Werkzeuge ein Stichwort der Legende nicht zu dem
      passt, was am Brett markiert ist: bitte mit Werkzeug melden.
- [ ] N2344. **Kandidaten als Zeilen:** Abb. 12.1, Werkzeug „Kandidaten“: Bekommen nach einigen
      Sekunden alle drei Zeilen eine Zahl (in der Prüfung stand bei Db1 einmal noch „–“)?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (alle Kandidaten bekommen eine Bewertung).

### Neu in 0.3.41: Einstellungen neu (Arbeitschat, 31.10.2026)

Die Einstellungen sind nach deiner Wahl des Entwurfs K2 „Brettvorschau oben“ neu gebaut: oben ein
großes Brett in deinen Farben und Figuren, darunter Farbfelder und Figurenkacheln zum Antippen,
dann drei Reiter (Bedienung, Anzeige, Hilfe) mit je einer Zeile pro Einstellung, ganz unten genau
einmal die Zeilen „Bots und Wertung“, „Deine Daten“ und „Über die App“. Öffnen: unten „Profil“,
dann oben „Einstellungen“. Bitte im dunklen und im hellen Modus ansehen.

- [ ] N2300. **Brettvorschau:** Profil › Einstellungen: Wirkt das große Brett oben ruhig genug, und
      passt der Hintergrund (dunkel Nachtblau, hell Creme)?
      Vorgeprüft: Abweichung, nur im Text: Die Brettvorschau gibt es seit 0.3.53 nicht mehr (N2600); das Aussehen wählt man im Profil.
- [ ] N2304. **Reiter „Bedienung“:** Lassen sich die fünf Schalter mit dem Finger gut treffen?
- [ ] N2308. **Unterseiten:** „Bots und Wertung“, „Deine Daten“, „Über die App“: Fehlt dir etwas,
      das es vorher gab?
- [ ] N2309. **Tour der Einstellungen:** Kompass oben rechts: Stimmen die sieben Texte zu dem, was
      du siehst?

### Neu in 0.3.40: Eigene Engine für die Auswertung (31.10.2026)

- [ ] N2317. **Auswertung schneller fertig:** Eine Partie gegen einen Bot spielen und dabei
      zwischendurch das Engine-Symbol oder ein Werkzeug am Brett benutzen. Nach dem letzten Zug
      steht die Auswertung (Zeitleiste, Genauigkeit) schneller da als bisher, meist sofort; die
      Engine-Hilfe und der Bot antworten so schnell wie vorher. Auf Handys mit mindestens vier
      Kernen (auch dein Redmi) rechnet sie jetzt die ganze Partie über, auch während der Bot
      nachdenkt, auf eigenem Kern. Auf dem älteren Handy darauf achten,
      ob es dabei spürbar wärmer wird oder der Akku schneller sinkt; dann melden.

### Neu in 0.3.39: Maia rechnet in einem eigenen Thread (31.10.2026)

- [ ] N2316. **Kein Stocken mehr beim Rechnen des Bots:** Auf dem älteren Handy (Redmi) mit
      eingeschaltetem Maia eine Blitzpartie gegen einen Bot spielen und schnell ziehen. Deine
      Figur gleitet ohne Hänger, und auch die Uhr zählt gleichmäßig weiter, während der Bot
      nachdenkt (vorher konnte sie kurz stehen bleiben). Der Bot spielt so stark wie vorher.
      Danach einmal den Flugmodus einschalten, die App neu öffnen und wieder gegen einen Bot mit
      Maia spielen: Es geht auch ohne Netz.

### Neu in 0.3.38: Spielen neu (Arbeitschat, 31.10.2026)

Der Bildschirm „Spielen“ ist nach deiner Wahl neu gebaut (Entwurf J3 „Schnell eine Partie“):
oben ein Vorschlag mit großem Knopf „Spielen“, darunter Rivale, Spielstärke, vier Kacheln zu
eigenen Seiten und „Zuletzt gespielt“. Die Einstellungen von Stärke, Stil, Fehlern und Flecken
sehen aus wie bisher, nur der Weg dorthin ist neu. Öffnen: Tipp auf „Spielen“ unten in der Leiste.
Am besten einmal hell und einmal dunkel prüfen (Profil › Einstellungen › Anzeige).

- [ ] N2339. **Zuletzt gespielt und Revanche:** Nach ein, zwei Partien gegen Bots stehen sie
      unten (höchstens drei) mit Porträt, Name, „heute · 10 + 0“ und der Ergebnismarke (Pokal,
      Händedruck oder Kreuz). Tipp auf den Namen öffnet die Partie. „Revanche“ zeigt sofort oben
      „Schnell eine Partie“ mit genau diesem Bot (Satz „dein gewählter Gegner“) und einer Zeit
      derselben Zeitklasse. Genauso wirken „Revanche“/„Herausfordern“ auf der Rivalenkarte und
      „Spielen“ an einem angehefteten Ziel („Besiege Lotte in Schnellschach.“).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (zwei Partien: „Zuletzt gespielt“ mit Name, „heute · 10 + 0“ und Ergebnis; „Revanche“ schlägt Derya als „dein gewählter Gegner“ mit 10 + 0 vor; neuer Test); nicht geprüft: Rivalenkarte und angeheftetes Ziel.

### Neu in 0.3.38: Auswertung neu (Arbeitschat, 31.10.2026)

Die Auswertung nach einer Partie ist nach deiner Wahl neu gebaut (Entwurf F2 „Zeitleiste der
Partie“): Ergebnis oben, die Partie als Zeitleiste in Momenten, darunter „In Zahlen“, ganz unten
„Neue Partie“ und „Teilen“. So kommst du zu einer Auswertung: „Spielen“ unten in der Leiste, einen
schwachen Bot wählen (etwa Derya, Gruppe „Neuling“ oder „Einsteiger“), „Partie beginnen“ und
etwa 15 bis 20 Züge spielen, gern mit einem absichtlich schlechten Zug; dann aufgeben („Aufgeben“
unter dem Brett, „Ja, aufgeben“) oder gewinnen. Die Engine rechnet danach einige Sekunden.

- [ ] N2321. **Die Partie in Momenten:** Wirkt die neue Zeitleiste weniger wie ein Formular als
      vorher?
- [ ] N2325. **Verlaufskurve:** Finger auf der Kurve halten und fahren zeigt den Zug, Loslassen
      springt dorthin, zwei Finger zoomen: alles wie vor dem Umbau?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (ein Finger zeigt den Zug über der Kurve, Loslassen springt dorthin, zwei Finger zoomen; neuer Test).
- [ ] N2329. **Nichts verloren:** Zugliste mit Zeichen und „Alle Züge zeigen“, Pfeile zum Blättern,
      Uhren, Bewertungsbalken links am Brett, Drehen, Ruhige Ansicht (blendet die Auswertung aus,
      Ergebnis und „Neue Partie“ bleiben), „Besserer Zug“/„Bestrafung“ abspielen, Nebenzweig,
      „Zurücknehmen“ nach dem Ende (nur in ungewerteten Partien), die Meldung „Gruppenmodus frei“ und während der Rechnung
      „Die Engine wertet die Partie aus …“ mit Balken: alles noch da?
      Vorgeprüft: Abweichung, nur im Text: „Zurücknehmen“ nach dem Ende gibt es seit 0.3.45 nicht mehr (N2480), „Besserer Zug“/„Bestrafung“ wählt man über die Linienknöpfe (N2599). Zugliste mit Zeichen, Balken, ruhige Ansicht, Nebenzweig und Folgen sind in Tests grün; nicht geprüft: Uhren, Drehen, „Gruppenmodus frei“, Rechenmeldung.

### Neu in 0.3.38: Buchseite und Lernpfad neu (Arbeitschat, 31.10.2026)

Die Startseite „Buch“ und „Dein Weg durchs Buch“ sind nach deiner Wahl der Entwürfe neu gebaut:
A2 „Heute“ und B1 „Fünf Landschaften“. Weniger Text, mehr Bild; die Kapitel beginnen weiter oben.
Bitte jeweils im dunklen und im hellen Modus ansehen (Profil › Einstellungen › Darstellung).

- [ ] N2254. **Woche als Reiter:** Unten in der Karte „Heute“ drei runde Reiter „Aufträge 1/3“,
      „Plan“ und „Ziele“, ein Tipp klappt auf, ein zweiter zu. Ist „Reiter nebeneinander“ statt
      drei Zeilen für dich gut bedienbar?
- [ ] N2257. **Lernpfad, Landschaften:** Weg-Symbol oben rechts im Buch. Fünf Bänder: Grundlagen
      auf Schachbrettmuster, Eröffnung in der Morgendämmerung, Mittelspiel über Hügeln mit Türmen,
      Endspiel unter Nachthimmel, Praxis im Turniersaal. Gefallen dir die Bilder, hell wie dunkel?

### Neu in 0.3.37: Trainer-Startseiten neu (Arbeitschat, 31.10.2026)

Alle Trainer mit Runden beginnen jetzt mit derselben Startkarte (dein Entwurf G1): oben ein
kleines Beispielbrett mit einem Satz, worum es geht; darunter „Deine Runde“ als antippbare Zeilen
mit den Werten deiner letzten Runde; ein großer Knopf „Runde starten“; darunter weitere Modi als
kleinere Knöpfe. Die frühere Beschreibung steht hinter „So funktioniert dieser Trainer“. Öffnen:
unten „Training“, beim Trainer „Trainieren“. Am besten im dunklen und im hellen Modus ansehen
(Einstellungen › Farbschema).

- [ ] N2280. **Taktiktrainer:** Startkarte mit Brett, „Finde den Zug, der gewinnt“, „Deine Runde“
      mit drei Zeilen, großem Knopf und „Serie ohne Fehler“. Wirkt das ruhiger als vorher, und
      liest sich alles ohne Erklärung?
- [ ] N2284. **So funktioniert:** Unten auf der Startkarte „So funktioniert dieser Trainer“
      antippen. Reicht das, oder fehlt dir etwas, das vorher sichtbar war?

### Neu in 0.3.36: Steckbriefe und Glossar neu (Arbeitschat, 31.10.2026)

Steckbriefe und Glossar sind nach deiner Wahl der Entwürfe neu gebaut: Die Steckbriefe zeigen die
Eröffnungen als Baum ihrer ersten Züge (Entwurf H2), das Glossar sieht aus wie eine Lexikonseite
(Entwurf I3). Weg: „Nachschlagen“ unten in der Leiste, dann „Steckbriefe“ bzw. „Glossar“. Bitte
hell und dunkel ansehen (Einstellungen, Farbschema).

- [ ] N2290. **Eröffnungsbaum:** Nachschlagen › Steckbriefe: die zwei Stämme 1. e4 und 1. d4 mit
      13 Karten. Passt die Ordnung so?
- [ ] N2291. (unverändert lassen; Frage an dich)
- [ ] N2292. **Karten im Baum:** Ist auf deinem Handy alles lesbar, auch „Zweispringerspiel und
      Läuferspiel“ ganz rechts (bricht das Wort sauber um)? Die Unterzeilen enden fast alle mit
      „…“; stört dich, dass „Abschnitt …“ dadurch meist fehlt?
- [ ] N2295. **Glossar als Lexikonseite:** Nachschlagen › Glossar, Tipp auf „F“. Wirkt es wie
      ein Lexikon?
- [ ] N2296. (unverändert lassen; Frage an dich)

### Neu in 0.3.34: Profil – Zurückgeholt, was bei der Neugestaltung wegfiel (Arbeitschat, 31.10.2026)

Bei der Neugestaltung des Profils waren ein paar nützliche Dinge weggefallen; sie sind zurück,
ohne die neuen Karten zu überladen. Profil: Tipp auf „Profil“ unten in der Leiste.

- [ ] N2310. **Verlauf je Phase:** Erst nach einigen ausgewerteten gewerteten Partien: In „Deine
      Wertung“ unter „Nach Phasen“ einen Balken antippen: Die Kurve dieser Phase erscheint mit
      „Spanne …“; ein zweiter Tipp schließt sie.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Balken „Eröffnung“ öffnet die Kurve mit „Spanne …“, zweiter Tipp schließt sie; neuer Test).

### Neu in 0.3.33: Training und Checkliste neu (Arbeitschat, 31.10.2026)

Der Bereich „Training“ und die Gesamt-Checkliste sind nach deiner Wahl der Entwürfe neu gebaut
(Training C2, Checkliste D1): weniger Text, mehr Bild, am Handy im dunklen Modus gut lesbar.
Training: Tipp auf „Training“ unten in der Leiste. Checkliste: „Nachschlagen“ › „Gesamt-Checkliste“.

- [ ] N2261. **Durchgehen:** Unter „Dein Stapel für heute“ steht kurz, wann Gelöstes wiederkommt;
      ein Tipp zeigt die ganze Erklärung. Passt das so?
- [ ] N2263. **Trainer-Karte:** Unten „Training“: Jede Karte zeigt ein kleines Brett mit einer
      typischen Stellung. Erkennst du die Trainer an den Bildern?
- [ ] N2266. **Link zur Trainingsseite:** Der Link „Training zu diesem Kapitel (Website)“ steht
      jetzt im Buch in jedem Kapitel in der Karte „Training und Übungen“. Ist der Platz recht?

### Neu in 0.3.32: Deine Extras neu – „Ankleide“ (Arbeitschat, 31.10.2026)

Die Profilkarte „Deine Extras“ ist nach deiner Wahl neu gebaut (Entwurf E1 „Ankleide“): oben eine
Vorschau, wie du gerade aussiehst, darunter Reiter je Art mit Kacheln, die du antippst statt
Knöpfe zu drücken. Profil: Tipp auf „Profil“ unten in der Leiste, dann nach unten bis „Deine
Extras“. Zum Prüfen ohne echten Fortschritt: Aufgabenseite (drei Sekunden auf das Zahnrad bzw.
„Profil“) › „Abzeichen testen (nur für dich)“ › mehrmals „Nächste Stufe erreichen“; „Probe
beenden“ stellt alles zurück.

- [ ] N2270. **Extras, Vorschau:** Profil › „Deine Extras“: Kasten „So siehst du gerade aus“ mit
      Porträt, kleinem Brett und Konfetti im Hintergrund. Wirkt das einladend, nicht wie ein
      Formular?
- [ ] N2274. **Gesperrte Extras:** Abgedunkelt mit Schloss, Bedingung und kleinem Balken. Ist
      klar, was man tun muss?

### Neu in 0.3.31: Profil neu – Orden, Wertung, Rekorde (Arbeitschat, 31.10.2026)

Drei Karten im Profil sind neu gebaut, nach deiner Wahl der Entwürfe: „Deine Erfolge“ (Orden und
Abzeichen mit Glanzstück und Regalen), „Deine Wertung“ (drei Kacheln) und „Deine Rekorde“
(Erreichtes und Herausforderung). Jede zeigt am Anfang nur, was schon etwas bedeutet; Leerstellen
werden zu einem nächsten Schritt. Profil: Tipp auf „Profil“ unten in der Leiste. Proben über die
Aufgabenseite (drei Sekunden auf das Zahnrad bzw. „Profil“): „Orden testen“ und „Abzeichen
testen“; „Probe beenden“ stellt alles zurück.

- [ ] N2240. **Erfolge, Glanzstück:** Profil › „Deine Erfolge“: Der flache Streifen „Zuletzt
      verdient“ ist etwa halb so hoch wie im Entwurf. Passt die Höhe so?
- [ ] N2241. **Erfolge ohne verdientes Stück:** Auf einem frischen Gerät steht „Dein erstes Stück
      wartet: Erste Partie. …“ mit Silhouette. Freundlich genug?
- [ ] N2243. **Regale:** Die Regale in „Deine Erfolge“ (Buch, Teile, Bots, Abzeichen) seitlich
      wischen. Lässt es sich gut wischen?
- [ ] N2246. **Wertung, Schätzung:** Eine Kachel mit „≈ 1460 geschätzt“ antippen: Ist der Satz
      darunter verständlich?

### Neu in 0.3.29: Meisterschaft je Thema (Arbeitschat, 31.10.2026)

Jedes Thema, das du in einem Trainer übst (die zwölf Taktikmotive, Endspielthemen, Bauernstrukturen,
Falle oder Köder), bekommt eine Medaille: Bronze für 5 richtige Antworten, Silber für 15 richtige
mit mindestens 70 % der letzten 20 Antworten richtig, Gold für richtige Antworten an mindestens
3 verschiedenen Tagen, zwei davon mindestens 7 Tage auseinander. Einmal erreicht, bleibt die
Stufe. Zum Prüfen ohne echten Fortschritt: Aufgabenseite (drei Sekunden auf das Zahnrad) ›
„Themen testen (Meisterschaft)“ › etwa „Fesselung zur Probe auf Silber“; die Probe zählt nur für
die Karte „Deine Themen“ und die Titel, nicht für Erfahrung und Abzeichen. Danach „Probe beenden“.

- [ ] N2181. **Erste echte Medaille:** Fünf Aufgaben eines Motivs richtig lösen. Gefällt dir die
      Meldung „Fesselung: Bronze!“ mit kurzem Glanz am Rundenende?
- [ ] N2184. **Teilen:** Profil › Deine Themen, Thema mit Medaille antippen, „Teilen“. Gefällt dir
      das Bild „Meisterschaft“?
- [ ] N2185. **Medaillenbilder:** Probe für mehrere Themen auf Bronze, Silber und Gold
      (Aufgabenseite › Themen testen). Sind die drei Stufen gut zu unterscheiden?
- [ ] N2186. **Abzeichen der Meisterschaft:** Profil › Deine Erfolge › Regal „Abzeichen“: „Erstes
      Gold“, „Fünf Themen in Silber“, „Alle Taktikmotive in Gold“. Passen Namen und Bilder?
- [ ] N2188. **Erfahrungspunkte:** Bronze bringt 10, Silber weitere 25, Gold weitere 50 Punkte
      (geprüft). Passt die Gewichtung?

### Neu in 0.3.28: Wochenaufträge (Arbeitschat, 31.10.2026)

Neu in der Karte „Deine Woche“ oben im Buch (erscheint nach dem ersten Lerntag; erst ein
Wochenziel wählen): der Abschnitt „Aufträge dieser Woche“ mit drei Aufträgen, fest von Montag bis
Sonntag. Jeder zeigt „1 von 3“, hat einen Knopf, der direkt hinführt, und einmal „Tauschen“.
Erledigt: Haken und „+15 Erfahrung“. Nicht Erledigtes verschwindet am Sonntag ohne Hinweis.
Mögliche Aufträge: neue Abbildungen ansehen, Übungen lösen, eine Runde in einem Trainer, der lange
nicht dran war, einen Bot eine Stufe über deinem stärksten besiegten schlagen, Warum-Fragen, ein
Lernziel abhaken, fällige Karten wiederholen, einen Fehler eintragen, Partien spielen, die
Tagesaufgabe an mehreren Tagen. Noch nicht auf der Testseite: Zweig `gami-p6-wochenauftraege`.

- [ ] N2190. **Wochenaufträge:** Buch › Karte „Heute“ › Reiter „Aufträge“. Klingen die Sätze
      freundlich und freiwillig genug?
- [ ] N2195. **Tauschen:** Jeden Auftrag kann man einmal tauschen (geprüft). Genügt das?
- [ ] N2196. **Bot besiegen:** Der Auftrag „Besiege einen Bot der Stufe N“ nennt eine Stufe über
      deinem stärksten besiegten Bot. Passt diese Stufe für dich?
- [ ] N2198. **Abzeichen „Acht Aufträge“:** Profil › Deine Erfolge › Regal „Abzeichen“ (Raute mit
      8). Gefällt Bild und Bedingung?

### Neu in 0.3.27: Monatsrückblick (Arbeitschat, 31.10.2026)

Am Anfang jedes Monats schaut die App ruhig auf den Vormonat zurück: Kalender mit deinen
Lerntagen, was du gemacht hast, Wertung, neu verdiente Orden und Abzeichen, neue Rekorde, dein
sicherstes Thema und eins zum Üben, dazu ein nächster Schritt für den neuen Monat. Ab morgen
(1. November) siehst du den Oktober echt. Vorher als Probe: Aufgabenseite (drei Sekunden auf
„Profil“ bzw. das Zahnrad) › „Monatsrückblick testen“ › „Rückblick dieses Monats öffnen“ zeigt den
laufenden Monat; die Probe ändert nichts.

- [ ] N2212. **Rückblick, Kalender:** Ab 1. November den echten Oktober öffnen. Stimmen die
      goldenen Lerntage mit deinem Gefühl überein?
- [ ] N2218. **Rückblick teilen:** „Rückblick teilen“ am Handy. Öffnet sich das Teilen-Menü, und
      gefällt dir das Bild?

### Neu in 0.3.26: Rivalen unter den Bots (Arbeitschat, 31.10.2026)

Ein Bot als Rivale: etwas stärker als du (50 bis 150 Punkte über deiner Wertung in der Zeitart
deiner letzten gewerteten Partie) und noch nie gewertet von dir besiegt. Ohne Wertung ist es ein
Bot der niedrigsten Stufe, in der du noch nicht jeden besiegt hast. Das Duell ist gewonnen, wenn
du ihn zum ersten Mal in einer gewerteten Partie besiegst; dann gratuliert er, und ein neuer
Rivale stellt sich vor. Die Karte steht oben im Buch (höchstens zwei Karten zugleich: „Dein
nächster Schritt“ und „Deine Woche“ kommen vorher; „Nicht jetzt“ bzw. „Später“ dort machen Platz).
Im Bereich Spielen erscheint sie erst, wenn der Haupt-Chat sie dort einträgt.

- [ ] N2207. **Abzeichen der Rivalen:** Profil › Deine Erfolge › Regal „Abzeichen“: „Drei Rivalen
      besiegt“ und „Zehn Rivalen besiegt“. Gefallen die Bilder?
- [ ] N2208. **Sprüche lesen:** Es gibt je Charakter vier Sprüche (Begrüßung, nach Sieg des Bots,
      Remis, nach seiner Niederlage), zwölf Charaktere. Klingen sie freundlich und ohne Druck?
      Wünsche zu einzelnen Sätzen einfach als Text schicken („N2208: Materialist …“).

### Neu in 0.3.26: Eigene Ziele (Arbeitschat, 31.10.2026)

Du heftest dir bis zu drei eigene Ziele an, etwa „Besiege Lotte in Schnellschach“ oder „Noch 2 Bots
für den Orden …“. Sie stehen in der Wochenkarte oben im Buch („Deine Woche“) als Abschnitt „Deine
Ziele“, unter Wochenziel und Übungsplan. Die Wochenkarte zeigt ihre Abschnitte erst, wenn ein
Wochenziel gewählt ist; wähle also zuerst in „Deine Woche“ ein Wochenziel (etwa „3 Tage“). Kein
Ablaufdatum, nicht erreichte Ziele zählt die App nirgends.

- [ ] N2230. **Zielvorschläge:** Buch › Karte „Heute“ › Reiter „Ziele“. Klingt jeder Vorschlag
      natürlich?
- [ ] N2238. **Abzeichen „Zehn eigene Ziele“:** Profil › Deine Erfolge › Regal „Abzeichen“
      (Banner mit 10, hellblau). Gefällt das Bild?

### Neu in 0.3.25: Serienmodus im Taktiktrainer (Arbeitschat, 31.10.2026)

Neu im Taktiktrainer neben „Runde starten“: der Knopf „Serie ohne Fehler“. Die Aufgaben werden
immer schwerer (je drei Aufgaben der Stufen 1 bis 5, danach die schwersten zuerst), es läuft keine
Uhr. Der erste Fehler beendet die Serie; auch eine Hilfe oder „Lösung zeigen“ zählt als Fehler.
Das Ergebnis heißt etwa „12 in Folge“ und steht als Rekord „Taktikserie ohne Fehler“ in Profil ›
Deine Rekorde. Außerdem wählt der Taktiktrainer jetzt das Motiv vor, wenn „Dein nächster Schritt“
ein unsicheres Taktikthema vorschlägt.

- [ ] N2221. **Serie wird schwerer:** Taktiktrainer › „Serie ohne Fehler“, einige Aufgaben lösen.
      Steigt die Schwierigkeit ab Stufe 2 spürbar?
- [ ] N2224. **Serie beenden:** Ab der ersten gelösten Aufgabe gibt es „Serie beenden“. Brauchst du
      den Knopf, oder lieber weglassen?

### Neu in 0.3.21: Rekordtafel (Arbeitschat, 31.10.2026)

Wettbewerb mit dir selbst statt Bestenliste: Im Profil steht die Karte „Deine Rekorde“ mit acht
Rekorden (Taktik auf Zeit, beste Tagesserie, richtige Trainerantworten an einem Tag, Lerntage in
einer Woche, Trefferquote „Zug erraten“, höchste Wertung, stärkster besiegter Bot, längste Partie
ohne Patzer), je mit Wert, Datum und Knopf „Versuchen“. Ein neuer Rekord erscheint als Meldung.

- [ ] N2141. **Rekord am Rundenende:** Jede Trainerrunde, die die Tagessumme erhöht, meldet einen
      neuen Rekord „richtige Antworten an einem Tag (vorher …)“. Zu oft oder genau richtig?
- [ ] N2145. **Partie-Rekorde:** Eine gewertete Partie gegen einen Bot gewinnen und auswerten
      lassen. Zählt sie ohne Patzer für „Längste Partie ohne Patzer“ (in Halbzügen)?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (30 Halbzüge ohne Patzer stehen in „Deine Rekorde“; neuer Test).
- [ ] N2147. **Abzeichen „Drei Rekorde“:** goldener Stern mit der 3. Gefällt das Bild?

### Neu in 0.3.21: Kombo und Fundstücke (Arbeitschat, 31.10.2026)

Kleine Momente beim Üben, in jedem Trainer mit Runde (Feld finden, Taktik, Endspiel, Struktur und
alle übrigen mit „Aufgabe 1 von …“). Die Kurzpläne (Taktik auf Zeit, Tagesaufgabe) zeigen die
Kombo nicht, weil sie ohne diesen Rundenrahmen laufen.

- [ ] N2160. **Kombo:** Feld finden, drei richtige in Folge: Schild „3 in Folge“. Gut sichtbar,
      aber nicht störend?
- [ ] N2163. **Ton:** Mit Ton an (Einstellungen) klingt ab der dritten richtigen Antwort in Folge
      ein kurzer heller Ton, jedes Mal einen Halbton höher (höchstens eine Oktave). Ein Fehler
      bleibt still. Angenehm oder zu viel?
- [ ] N2165. **Selten und höchstens eins am Tag:** Danach kommt ein Fundstück nur noch etwa jede
      zwölfte Runde, nie zweimal am selben Tag und nie nach einer Runde ganz ohne richtige
      Antwort; keins kommt doppelt. Fühlt sich das selten genug, aber nicht zu selten an?
      (Empfehlung, schon umgesetzt: das erste sicher, damit jeder das Album kennenlernt, ohne
      dass es angekündigt wird; Widerspruch genügt.)
- [ ] N2166. **Album im Profil:** Nach dem ersten Fund steht im Profil unter „Dein Fortschritt“
      die Karte „Fundstücke“ mit „1 von 83 gefunden“ und „Album öffnen“. Das Album zeigt alle 83
      Plätze in fester Reihenfolge: gefundene als Karte, die übrigen gestrichelt als „Nr. 12 ·
      Noch nicht gefunden“. Vor dem ersten Fund gibt es die Karte nicht (Überraschung statt
      Versprechen). Passt das?
- [ ] N2167. **Texte lesen:** 83 eigene Texte, 30 aus der Geschichte, 22 Kuriositäten,
      31 Merksätze. Die Merksätze geben den Gedanken eines Kapitels sinngemäß wieder (etwa
      „Merksatz · Kapitel 7: Wo zwei Figuren ungedeckt stehen, lohnt sich der Blick nach einer
      Gabel.“), keine wörtlichen Buchsätze. Sie gelten nach Regel 9 vorerst als abgesegnet; bitte
      beim Lesen melden, wenn ein Kapitel nicht passt oder ein Satz anders klingen soll
      (Kennung steht im Katalog inhalte/de/fundstuecke.json, Text in den Sprachdateien unter
      fundstueck.text.…).

### Neu in 0.3.20: Teilen ohne Server (Arbeitschat, 31.10.2026)

- [ ] N2150. **Abzeichen teilen am Handy:** Aufgabenseite › „Abzeichen testen“ › „Erster Sieg:
      verdienen“, in der Meldung „Teilen“. Öffnet sich das Teilen-Menü, und gefällt dir das Bild?
- [ ] N2156. **Datenschutz:** schach-von-grund-auf.com/datenschutz/ › „Speicher auf deinem
      Gerät“: Ein neuer Absatz erklärt das Teilen (Bild entsteht auf dem Gerät, Link enthält nur
      die Kennung der Aufgabe, sonst verschickt die App nichts). Stand: 31. Oktober 2026. Passt
      der Text für dich?

### Neu in 0.3.20: Wochenziel und Übungsplan (Arbeitschat, 31.10.2026)

Neu oben im Buch: die Karte „Deine Woche“. Du wählst selbst, an wie vielen Tagen pro Woche du
üben willst; die Karte zeigt deine Lerntage von Montag bis Sonntag, einen Ring „2 von 3 Tagen“ und
wie viele Wochen du dein Ziel schon erreicht hast. Darunter planst du, wann du übst, und trägst den
Plan in deinen Kalender ein. Als Lerntag zählt ein Tag mit einer Abbildung, einer Übung, einer
Trainerfrage, einer Karte oder einer Partie (bloßes Öffnen nicht).

- [ ] N2136. **Wochenabzeichen:** „Vier gute Wochen“ (Sechseck mit 4) und „Zwölf gute Wochen“
      (Strahlenkranz mit 12) im Regal „Abzeichen“. Gefallen Namen und Bilder?
- [ ] N2137. **Übungsplan ändern:** Buch › Karte „Heute“ › Reiter „Plan“: einen gespeicherten Plan
      ändern und dann „Plan entfernen“. Klappt beides?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße): Plan ändern (Freitag dazu) und „Plan entfernen“ (neuer Test).
- [ ] N2138. **Kalender auf dem iPhone:** „In meinen Kalender“ (und, wo es angeboten wird,
      „Teilen“) gibt die Datei „schach-ueben.ics“ weiter. Lässt sich der Termin übernehmen, mit
      Wiederholung an deinen Tagen, 20 Minuten lang, Erinnerung zur Startzeit, Titel „Schach üben“
      und deinem Satz in der Beschreibung? Bitte in der installierten App und in Safari.
- [ ] N2139. **Kalender auf Android:** Dasselbe auf einem Android-Handy (Google Kalender oder der
      Kalender des Herstellers). Wird der Termin übernommen und erinnert er dich?

### Neu in 0.3.18: Gamifizierung, Grundlage (Welle 0, Opus, 31.10.2026)

Unsichtbar für dich, aber die Grundlage aller folgenden Spielelemente: Die App merkt sich jetzt je
Tag, was du getan hast, und je Thema, wie viele Trainerantworten richtig waren. Beim ersten Start
werden deine bisherigen Daten in das neue Format 7 umgewandelt; aus dem, was schon ein Datum hat
(angesehene Abbildungen, Übungen, Partien), wird das Tagesprotokoll nachgetragen.

- [ ] N2100. **Update ohne Verlust:** Nach dem Aktualisieren auf deinem Handy ist alles wie
      vorher: Fortschritt im Buch, Orden, Abzeichen, Partien, Wertung, eigene Bots, Lernsammlung,
      Fehlerdatenbank. Stimmt alles?

### Neu in 0.3.16: Trainer-Feinschliff (Nebenchat, 30.10.2026)

- [ ] N2002. **Zähltrainer, Stufen:** Passen „leicht“ (höchstens drei beteiligte Figuren) und
      „schwer“ (viele Figuren, Batterie oder Fesselung)? Zu wählen in der Zeile „Stufe“.
- [ ] N2006. **Röntgen-Trainer:** Sind Aufgaben der Stufe „schwer“ (7 bis 10 Pfeile) schwer genug?
- [ ] N2007. **Strukturerkenner:** Passen die Pläne jetzt zum Buch (107 Aufgaben; Abb. 5.28, 5.7,
      5.12, 5.19, 5.31, 5.37 sind keine Aufgaben mehr)?
- [ ] N2012. **Abweichungsmodus:** Wählt die Engine Abweichungen, auf die du reagieren musst, und
      hilft „Hinweis: Was will … mit …?“?

### Neu in 0.3.15: Phasen in eigenen Partien wie bei Schachexperten (Opus, 30.10.2026)

- [ ] N1044. **Mittelspiel beginnt später:** Spiele eine Partie gegen einen Bot und öffne danach
      den Rückblick. Der Hinweis „Mittelspiel“ kommt jetzt erst, wenn beide Seiten entwickelt sind
      und rochiert haben (Glossar), oder vorher, wenn schon viel passiert ist: vier Figuren
      getauscht, eine Grundreihe fast leer, oder die Figuren beider Seiten stehen eng
      ineinander. Bei Lichess-Partien liegt der Wechsel jetzt im Mittel um Zug 10 (vorher um
      Zug 5 bis 6). Wirkt der Wechsel in deinen Partien richtig?
- [ ] N1045. **Grund des Wechsels:** Im Rückblick steht beim Wechsel ins Mittelspiel „Neue Phase
      ab hier.“ mit einem Satz zum Grund. Sind die Sätze verständlich?
- [ ] N1046. **Endspiel nur mit wenig Material:** Tauscht in einer Partie früh die Damen, bleiben
      aber Türme und Leichtfiguren am Brett, nennt der Rückblick das jetzt „damenloses
      Mittelspiel“. Endspiel ist es in eigenen Partien erst, wenn jede Seite höchstens 13 Punkte
      Figuren hat (etwa Turm, Turm und Läufer) oder nur noch sechs Figuren am Brett stehen, wie bei
      Speelman und Lichess. Passt das zu deinem Gefühl?
- [ ] N1048. **Bots neu geeicht:** Die Fehlerraten der Bots je Phase, das Elo-Modell der
      Partiebewertung und die Zugwahl sind mit der neuen Phasenregel neu gerechnet (dieselben
      Partien, nur die Phase je Stellung neu). Weil die Eröffnung jetzt länger dauert, verteilen
      sich die Fehlerarten etwas anders auf die Phasen (die meisten kommen in der Eröffnung jetzt
      etwas öfter vor, weil die späteren Eröffnungszüge schwerer sind). Die Spielstärke bleibt
      gleich: 78 Paarungen mit je 24 Partien, alt gegen neu mit denselben Zufallszahlen, ergaben +0,2 Prozentpunkte (Messgenauigkeit ±1,1). Fällt dir beim Spielen
      etwas auf?

### Neu in 0.3.14: Erfahrungspunkte und Abzeichen (Opus-Arbeitschat, 30.10.2026)

- [ ] N1090. **Namen der Stufen:** Erster Zug, Entwicklung, Zentrum, Rochade, Offene Linie,
      Vorposten, Freibauer, Kombination, Zugzwang, Meisterplan. Passen Namen und Reihenfolge?
- [ ] N1091. **Gewichte der EP:** Profil › Deine Erfolge › „So bekommst du Orden, Abzeichen und
      EP“. Passen Gewichte und Schwellen (100, 250, 500, 900, 1400, 2000, 2800, 3800, 5000)?
- [ ] N1095. **Nichts verfällt:** Eine Pause nimmt dir kein Abzeichen und keine Stufe. Ein
      einmal gemeldetes Abzeichen bleibt, auch wenn die Partie dazu später aus der Liste der
      letzten 50 Partien fällt. Es gibt keine Bestenliste, nichts verlässt das Gerät. Passt
      dir der ruhige Ton, oder wünschst du dir bei Abzeichen doch Feuerwerk und Ton wie bei den
      Orden?

### Neu in 0.3.14: Feste Eröffnungen für eigene Bots (Opus-Arbeitschat, 30.10.2026)

- [ ] N1083. **Abweichung:** Ist die Vorgabe 0 % richtig, oder lieber etwa 20 %?
- [ ] N1084. **Beschreibung:** „Eröffnet gern: Italienische Partie oder London-System.“, ab drei
      „Eröffnet gern: A, B (und 1 weitere).“ Gefällt dir der Satz?
- [ ] N1087. **Abweichung im Spiel:** Denselben Bot auf 100 % stellen: Er eröffnet dann wie ohne
      Festlegung (meist 1. e4). Bei 50 % verlässt er die Linie im Mittel nach ein bis zwei
      Buchzügen. Fühlt sich das richtig an?

### Neu in 0.3.14: Zusatzaufgaben von Lichess im Taktiktrainer (Opus-Arbeitschat, 30.10.2026)

- [ ] N1072. **Lichess-Themen:** Passen die 20 Themennamen zu deinen Begriffen („Röntgenangriff“
      bewusst nicht dabei)?
- [ ] N1073. **Stufen:** Stufe 1 bis 5 wählen (Stufe 1: Lichess-Wertung unter 1000, Stufe 5:
      1900 bis 2200). Je Thema und Stufe gibt es zehn Aufgaben. Fühlen sich Stufe 1 leicht und
      Stufe 5 schwer an?
- [ ] N1074. **Gegnerzug vorgespielt:** Ist die Pause von 0,7 Sekunden vor dem Zug des Gegners
      angenehm?
- [ ] N1075. **Lichess-Aufgabe, falscher Zug:** Roter Pfeil und Verlust laut Engine wie bei den
      Buchaufgaben?
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Lichess-Zusatzaufgabe, falscher Zug: „Nicht ganz“, roter Pfeil, „laut Engine“; neuer Test).
- [ ] N1076. **Motivfrage:** Einverstanden mit der Zuordnung der Lichess-Themen zu den zwölf
      Grundmotiven (Räumung zur Hinlenkung, Ablenkung zur Überlastung)?
- [ ] N1078. **Offline:** Die App einmal online öffnen, dann im Flugmodus den Taktiktrainer und
      „Zusatzaufgaben (Lichess)“ öffnen. Die Themen erscheinen und die Runde läuft.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Flugmodus: Zusatzaufgaben von Lichess, Runde startet; neuer Test).

### Neu in 0.3.14: Mehr Meisterpartien für „Zug erraten“ (Opus-Arbeitschat, 30.10.2026)

- [ ] N1061. **Berühmte Partien:** Bitte ein paar Kurztexte lesen: Stimmen sie, klingen sie gut?
- [ ] N1064. **Offline:** Ohne Netz „Berühmte Partien“ und „Aktuelle Turniere“ öffnen: Die Listen
      kommen.
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Flugmodus: „Berühmte Partien“ und „Aktuelle Turniere“ zeigen ihre Listen; neuer Test).

### Neu in 0.3.14: Webverweise, Trainer der App neben Lichess (Opus-Arbeitschat, 30.10.2026)

- [ ] N1052. **Linkprüfung im Dashboard:** Nach dem nächsten Wartungslauf (schach-von-grund-auf.com/admin/,
      Übersicht, Gruppe „Links“) prüft „App-Texte und Lizenzen“ jetzt auch die Quellen der
      Lizenzseite, die ohne „https://“ dastehen (etwa github.com/niklasf/chessops). Neu ist
      außerdem: Leitet eine Adresse auf eine andere Domain weiter (so sieht eine abgelaufene,
      geparkte Domain aus), wird der Punkt gelb mit „umgeleitet nach …“. Heute sollte alles grün
      sein. Ist es das?

### Neu in 0.3.12: Wiki im Dashboard (Opus, 30.10.2026)

- [ ] N1040. **Wiki:** schach-von-grund-auf.com/admin/ öffnen (wie immer mit dem Einmalcode).
      Oben stehen jetzt zwei Knöpfe, „Übersicht“ (alles wie bisher) und „Wiki“. Im Wiki:
      „Projekt“ mit Arbeitsregeln, Architektur, Fortschritt (die 40 neuesten Stände), Lizenzen
      und je Entscheidung eine Seite; „Code“ mit dem Codeführer, den Begriffen und je Ordner
      der App einer Seite mit allen Dateien (Zweck, Rolle, was sie anbietet). Oben sucht „Im Wiki
      suchen“ im ganzen Text und zeigt die Fundstelle; „Titel filtern“ kürzt die Liste. Ein Tipp
      öffnet die Seite. Die Seiten kommen nach jedem Push nach main mit dem Lauf „Wartung“ neu
      (etwa 15 bis 20 Minuten nach dem Push); Buchbefunde sind ausgenommen, Buchtexte stehen
      ohnehin nicht in diesen Unterlagen. Gespeichert wird nur in der Datenbank des Dashboards
      hinter Cloudflare Access, nie als Datei im Repository. Steht dort „Noch keine Seiten“, ist
      der Lauf noch nicht durch. Ist das Wiki so brauchbar?

### Neu in 0.3.9: Bilder im Nachschlagen (Opus, 30.10.2026)

- [ ] N1036. **Werkzeuge mit Bildschirmfoto:** Nachschlagen › Werkzeuge des Buches, ein
      Werkzeug aufklappen (etwa LAP). Unter Erklärung und Regel steht ein Foto aus der App an
      einer Abbildung deines Buches: Gold mit Nummer ist, was du antippst, in dieser
      Reihenfolge (Bündel in der Leiste, dann der Reiter; bei „Zählen“ der Knopf am Brett und
      das Feld), gold ohne Nummer sind Brett und Karte mit dem Ergebnis. Lange Karten blenden
      unten weich aus. Der Knopf „An Abb. 6.20 ausprobieren“ öffnet dieselbe Abbildung. Die
      Fotos macht der Browser-Test automatisch (34 Werkzeuge, zusammen 1,7 MB, auch offline);
      ändert sich die Oberfläche, werden sie mit einem Befehl neu gemacht. Auf Englisch zeigen
      die Fotos vorerst die deutsche Oberfläche. Sind die Fotos verständlich?

### Neu in 0.3.8: eigene Bots stellen sich vor (Opus, 30.10.2026)

- [ ] N1034. **Bot stellt sich vor:** Klingen die Sätze unter „So stellt er sich vor:“ gut?

### Neu in 0.3.6: ein Knopf „Merken“ für Lernsammlung und Fehlerdatenbank (Opus, 30.10.2026)

- [ ] N1030. **Fehlerarten:** Passt die Zuordnung der Fehlerarten zu den Kapiteln im Blatt
      „Merken“ (hängende Figur → Kapitel 1, Taktik → 7, Schlagreflex → 4, Bauernzüge → 5)?
- [ ] N1031. **Aufleuchten:** „Merken“ leuchtet nur bei ?? und verpasstem Gewinn. Soll es auch
      bei einem Fehler (?) leuchten?

### Neu in 0.3.3: Kurzpläne und „Keine Fehlerneigung“ (Sonnet, 26.10.2026)

Nach deinen Beschlüssen im Chat umgesetzt; Widerspruch genügt.

- [ ] N1023. **Taktik auf Zeit:** „Zeitrunde starten“: drei Minuten leichte Taktikaufgaben, Ende
      nach drei Fehlern oder wenn die Zeit um ist; am Ende „X richtig, Y falsch“ und deine beste
      Runde. Prüfe, ob sich die Aufgaben auf dem Handy flott bedienen lassen und ob das Ende
      auch mitten in einer Aufgabe sauber kommt.

### Neu in 0.3.2: kleine Korrekturen aus der Ideensammlung (Sonnet, 26.10.2026)

Alles nach deinem Wunsch umgesetzt; Widerspruch genügt, dann baue ich es zurück.

- [ ] N1013. **Zügeraten, Pfeile:** Trainer „Zug erraten“: Hast du den Partiezug selbst
      gefunden (auch mit Hinweis), erscheint kein Pfeil. Bei einem falschen Zug bleiben der
      goldene (Partiezug) und der rote Pfeil (dein Zug).
      Von Claude vorgeprüft am 17.11.: bestanden (Chromium, Handygröße) (Treffer: kein Pfeil; falscher Zug: roter und goldener Pfeil; neuer Test).

### Neu in 0.2.144: Feiern, Gruppenkreis, Maia-Hinweis, einfachere Texte (Opus, Nacht 25./26.10.2026)

- [ ] N990. **Gruppenbild als Kreis:** Spielen › Vorgefertigte Bots, eine Stufe aufklappen. Unter
      den Porträts steht der Knopf „Gruppenmodus“; rechts daneben sitzen die acht Gesichter der
      Gruppe klein auf einem Kreis, zusammen so groß wie ein Porträt. Dasselbe in der
      Sprechblase, wenn du den Gruppenmodus wählst, und im Glückwunschfenster. Gut erkennbar?
- [ ] N993. **Nach der Partie:** Gewinnst du eine Partie, leuchtet das Brett golden auf, über dem
      Schild „Gewonnen!“ sprühen ein paar Funken, dazu ein kurzer Dreiklang (bei Ton an). Bei
      Remis kommt nur das Schild, bei einer Niederlage wird das Brett kurz grau und das Schild
      sinkt etwas ab, ohne Ton. Passt das Maß?

### Neu in 0.2.131 und 0.2.132: Nutzungsprüfung (DS46 bis DS57, V1 bis V9, T1 bis T4) und deine Ergänzungen (Opus, 25.10.2026)

Deine Freigabe vom 25.10.2026 („Ja“ zu allem außer T5) und deine drei Ergänzungen dazu. Die
Vorschaubilder stehen im Artifact „Nutzungsprüfung“.

- [ ] N924. **Querformat in der installierten App (Android):** Die installierte App dreht sich mit
      dem Handy; quer erscheint das Querformat mit dem Brett links. (Wirkt erst nach dem
      nächsten Update der Installation; notfalls die App neu installieren.)
- [ ] N935. **„Spielen“ schneller:** Unten auf „Spielen“ tippen: Wechsel und Partiebeginn spürbar
      flott?

- [ ] N2631. **Ton im Schach-Abenteuer am iPhone (14.11.2026):** Abenteuer starten, auf dem Dachboden
      warten, bis Ambrose erscheint, dann in Maple Falls herumlaufen. Hören: Läuft die Musik ohne
      Klicken weiter, wenn sie von vorn beginnt (nach etwa 1 bis 2 Minuten)? Rauscht der Wasserfall
      ohne Bruch? Hört die Musik nach einer Erinnerung (Archiv in Cedar Creek) auf, statt sich zu
      wiederholen? Rückmeldung etwa „N2631 ok“ oder „N2631: Klick beim Wasserfall“.
- [ ] N2632. **Spiel mit dem Daumen, hoch und quer (14.11.2026):** Hochkant steht das Steuerkreuz rechts unten und
      der Aktionsknopf („Ansehen“, „Sprechen“) links; im Spielmenü lässt sich „Steuerkreuz links, Aktionsknopf
      rechts“ wählen. Im Abenteuer herumlaufen, dann das Handy quer drehen: Steuerkreuz links unten halb
      durchsichtig, rechts Aktionsknopf und runde Knöpfe für Tagebuch, Übungspartie, Reisen und Menü. Wieder hoch
      drehen: nichts darf verloren gehen. Spielt es sich mit einer Hand gut, in beiden Lagen des Steuerkreuzes? Eine
      Partie quer: Brett links in voller Höhe, rechts Porträt, Uhren, Karten und Knöpfe. Erreichst du alles mit dem
      Daumen? Rückmeldung etwa „N2632 ok“ oder „N2632: Menü zu weit oben“.
- [ ] N2633. **Farben, Pixelknöpfe und Brettstile (14.11.2026):** Navy, Pergament und Gold überall,
      Knöpfe im Pixelrahmen, Überschriften in Pixelschrift. Das Brett hat je Ort ein eigenes Aussehen
      (Dachboden altes Holz, Schulclub grünes Vinyl, Riverton Steintisch …). Über der Partie steht ein Kopf mit
      Gegner und Ort (etwa „Ambrose / Dachboden“), unten der Knopf „Weiter“. Ein Rätsel lösen: Die Aufgabe steht
      auf Pergament (bei Buchübungen mit ihrer eigenen Frage, etwa bei Sams erster Aufgabe „Dein Springer auf b5
      wird vom Bauern a6 angegriffen …“), Ambrose antwortet in einer Sprechblase, der Fortschritt ist eine Reihe
      kleiner Figuren, am Ende „Das war die Runde. N von M“. Gefällt dir das, ist etwas schwer lesbar? Rückmeldung
      etwa „N2633 ok“.
- [ ] N2635. **Karteneditor am PC (16.11.2026):** Im privaten Repository den Ordner `editor`
      herunterladen (auf GitHub: Code, Download ZIP, dann entpacken) und `editor/index.html` mit
      Doppelklick in Chrome oder Edge öffnen. Links eine Karte wählen, zum Beispiel „Maple Falls –
      Diner“. Ausprobieren: Klick wählt ein Bild, Ziehen verschiebt es (rastet auf Kacheln ein, mit
      gedrückter Alt-Taste pixelgenau), Pfeiltasten 1 Pixel, Umschalt+Pfeil eine Kachel; Strg+Klick
      wählt mehrere; Strg+D dupliziert (auch eine Gruppe), Entf löscht, R dreht, Spiegeln,
      Maßstab, Ebene nach vorn oder hinten; liegen mehrere Bilder übereinander, erscheint eine
      Auswahlliste. Rechts die Bibliothek mit Kategorien, Vorschau und Suche, Bilder per Ziehen
      in die Karte. Oben die Schalter „Nur Umgebung“ und „Umgebung sperren“, Raster, Kollision,
      Vorher/Nachher, Strg+Z, „?“ zeigt alle Tastenkürzel. Am Ende „Änderungen herunterladen“
      und die Datei im privaten Repository in `editor/rueck/` hochladen; Claude baut sie ein,
      vergleicht mit dem alten Stand und leitet daraus neue Prüfregeln ab. Ein Notizfeld „warum“
      je Änderung hilft dabei sehr. Noch nicht möglich: Figuren und Auslöser löschen (nur
      verschieben), die Fassungen aus dem Ordner „varianten“. Rückmeldung: „N2635 ok“ oder was
      fehlt oder hakt.
      Neu in Fassung 1.1: „Sperrt / Durchgehbar“ für das ausgewählte Bild (mit kurzem Grund), „Kollision
      bearbeiten“ schaltet einzelne Kacheln, Bodenkacheln (Dielen, Fliesen, Teppich, Stein, Gras,
      Erde und mehr) liegen in der Bibliothek unter „Boden und Straße“, „Übergang hier“ setzt einen
      Übergang wie einen vorhandenen, Entf löscht ihn. Damit lässt sich ein Treppenabgang selbst
      bauen: Treppe legen, obere Kacheln mit Dielen abdecken, Treppe auf „Durchgehbar“, mit
      „Kollision bearbeiten“ die Ränder des Lochs sperren, „Übergang hier“ auf die Lochkachel. Achtung: Bei „Umgebung sperren“ sind die Bodenkacheln
      nicht anklickbar.
      Der Schalter „Kollision“ oben (Taste K) zeigt alle Stellen, an denen man nicht durchgehen kann,
      transparent gelb mit gelbem Rand, auch unter Bildern, die „Nur Umgebung“ ausblendet.
      Neu in Fassung 1.3: der Kollisionspinsel, unabhängig von einzelnen Bildern. Taste S malt
      Sperren (gelb mit Kreuz), O gibt frei (grüner Rand, sticht jedes Bild darunter), X radiert
      (danach gilt wieder, was Bilder und Boden sagen); mit gedrückter Maus malen, Umschalt+Ziehen
      für ein Rechteck, Esc beendet. Eine Freigabe durch Wand oder Wasser braucht einen kurzen Grund.
      „Kollision bearbeiten“ am einzelnen Bild gibt es weiter.
      Fassung 1.3.1: Der Bodenpinsel (B) kennt „Leer (schwarz, nicht begehbar)“ und malt jetzt auch
      bei eingeschaltetem „Umgebung sperren“.
      Fassung 1.3.2: „Änderungen laden“ oben öffnet eine heruntergeladene Änderungsdatei wieder
      (auch aus 1.2). Ohne Datei: Im selben Browser übernimmt die neue Fassung den Zwischenstand
      der alten von selbst.
      Fassung 1.3.3 (dein Fehlerbericht): Steht ein Möbel nach dem Verschieben ein paar Pixel neben
      dem Raster, zeigt die gelbe Anzeige seine Sperrfläche jetzt pixelgenau wie im Spiel, und das
      Gitter von „Kollision bearbeiten“ liegt genau auf dem Bild.
      Fassung 1.4: Übergänge frei anlegen. Im Feld „Übergänge“ Zielkarte und Zielauslöser wählen
      oder „neuen Gegenauslöser anlegen“ (dann öffnet sich die Zielkarte, ein Klick setzt die
      Gegenseite). Unter jedem Übergang steht sein Ziel, „Zum Ziel“ springt hin. Ein Fußsymbol zeigt,
      wo der Held ankommt (weiß automatisch, türkis festgelegt, rot fehlerhaft); „Ankunft
      festlegen“ und ein Klick setzen es selbst. Jede Seite eines Übergangs hat ihren eigenen
      Ankunftsort; „start“ gilt nur für Reisen und den Spielbeginn.
      Fassung 1.5: Zuschneiden und Deckkraft. Im Bereich „Zuschnitt“ des ausgewählten Bildes vier
      Zahlenfelder (links, oben, rechts, unten; −/+ je 1 Pixel, mit Umschalt 16) oder „Zuschneiden“
      und die orangen Griffe ziehen (mit Alt in Kachelschritten); „Zuschnitt aufheben“ stellt das
      ganze Bild wieder her. Beispiel: aus einem Zaun nur den Pfosten stehen lassen, mit Strg+D
      vervielfältigen oder „Als eigenes Bild merken“ (Bibliothek, „Eigene Zuschnitte“). Die
      Kollision wird mitbeschnitten. Deckkraft 25, 50, 75 oder 100 Prozent für die ganze Auswahl;
      die Kollision bleibt dabei, wie sie ist.
      Fassung 1.6: Kollision fein. Im Kollisionspinsel und bei „Kollision bearbeiten“ schaltet
      „Fein“ (Taste F) auf ein Gitter aus Viertelkacheln (4 Pixel); so lassen sich ein Viertel, die
      Hälfte oder drei Viertel einer Kachel sperren, waagrecht und senkrecht getrennt. Der Held ist
      12 Pixel breit und passt durch eine Lücke von drei Vierteln einer Kachel gerade noch. Kacheln,
      auf denen er nicht mittig stehen kann, tragen einen braunen Punkt: Dort setzt ihn das Spiel nach
      einem Übergang nie ab, Tiere laufen nicht hin, ein kurzes Antippen endet davor. Wird ein Ziel
      durch feine Sperren unerreichbar, meldet die Prüfung das.
- [ ] N2636. **Deine Gemini-Bilder in den Karten (16.11.2026):** Ansehen: Maple Falls Dachboden
      und Zimmer (Treppenloch mit Geländer), Park (Wasserfall zwischen Felsen), Clubraum und
      Bibliothek Cedar Creek (Doppeltüren, Bankerlampen), Drechslerei (Drehbank), Flussweg
      (Stein mit Brett an der Fährstelle), Landstraße (Ehrlichkeitskasse am Apfelstand),
      Zedernpfad (Nadelstreu unter den Bäumen, ausgefranste Übergänge zum Gras), Schleusentreppe
      bei Lockport (Schleusentore, das letzte offen mit Wasserfluss in der Mitte stärker und den
      Planken des geschlossenen Tores, Lastkahn in der Kammer), Riverton (achteckiger Pavillon),
      Steinbruch (Stolleneingang), Fähre nach Port Delacroix (Deckhaus, Kiosk), Starlight Motel
      am Weg nach Summit City (leerer Pool), Wards Hütte (Thermometer), Seeufer vor der Capital
      (Seefähre, Fährhaus), Halle der Capital Arena (Fanshop, dreiflügelige Glastür), Port
      Delacroix (Regen, nasses Pflaster, Pfützen). Sand hat jetzt überall diesen ausgefransten
      Rand. Rückmeldung je Ort, etwa „N2636 Pavillon: Dach zu groß“.

## Teil 2: Entscheiden

Bei den Wünschen der Arbeitsliste nimmt Claude zunächst die eigene Empfehlung und stellt sie dir
hier zur Prüfung („Schon umgesetzt, Widerspruch genügt“). Buchbefunde bleiben Rückfragen, weil
nur du das Buch änderst.

Antworten des Autors zu Fragen der App über die Entscheidungsseite (8.11.2026, für den App-Chat;
der Spiel-Chat ändert an der App nichts): Q10-1 ja (Notiz: Farbwahl im Spiel als Karte, ist im
Spiel umgesetzt), Q10-2 Rückfrage „Betrifft das die Anzeige im Spiel oder unter Profil?“, Q10-3 ja,
Q10-4 ja, Q10-5 ja, Q11-1 Rückfrage „Erläuter mir das bitte“, Q12-4 ja, Q16-1 ja.

Zum Abhaken gibt es die Fragen zum Schach-Abenteuer auch als Seite mit „Empfehlung folgen“, „Nein“
und Notiz (Wunsch des Autors, 8.11.2026): https://claude.ai/artifact/Kumk513LwSbbDJ3wJ2aJC3 (privat,
nur für dich). Der Spiel-Chat liest die Antworten von dort und arbeitet sie hier ein.

### Q22 Schach-Abenteuer: Runde 7 (10.11.2026, schon umgesetzt, Widerspruch genügt)

Die Karten dazu siehst du auf der Revisionsseite: https://claude.ai/artifact/XBUfFuwYQgovXvu7HWt5k1
(privat, nur für dich). Dort wählst du je Karte eine Variante; über jeder Karte steht, was dort
passiert.

- [ ] Q22-1. **Der Wanderer mit dem gelben Rucksack:** - Wer: Auf jeder Route liegt eine Seite aus seinem Manuskript, Kapitel 0 bis 12. Er ist ein
      stiller Gruß an dich und dein Buch und hat keinen Namen. In Capital schenkt er nach dem
      Finale das fertige Buch. - Was zu tun ist: Bitte schreib je Kapitel einen Satz, warum du es geschrieben hast; den
      sagt er, wenn man ihm die Seite zurückgibt. - Bis dahin: Die Seiten zeigen nur den Kapiteltitel. - Wenn du den Gruß nicht möchtest, wird er ein gewöhnlicher Wanderer.
- [ ] Q22-2. **Buchseiten:** Eine Seite zeigt Kapitelnummer, Titel, einen Satz und die erste
      Abbildung des Kapitels, ohne Lösungen. Ist dir das zu viel, bleibt nur der Titel.
- [ ] Q22-3. **Finch-Jagd:** - Die Erfinderin von Schachproblemen Odette Finch hat 16 weiße Figuren entlang der Wege
      versteckt. - Am Leuchtturm stellt sie damit ihr Meisterproblem: die Falle von Légal (1750). - Weiß zieht und gewinnt mit 5.Sxe5!, das die eigene Dame hängen lässt. - Wer die Dame nimmt, wird matt: 5…Lxd1 6.Lxf7+ Ke7 7.Sd5#. - Alle 16 weißen Figuren stehen dabei noch auf dem Brett. - Der Fährmann in Silicon Bay hieß bisher auch Finch; er heißt jetzt Silas Pike.
- [ ] Q22-4. **Englische Schilder:** Nicht jetzt. Wie gewünscht, bleibt alles auf Deutsch, bis
      das Spiel fertig ist. Dokument 17 führt die Bilder mit Schrift für später.
- [ ] Q22-5. **Motel:** Damit die Türen eine volle Kachel breit sind, hat das Motel an der
      Wüstenstraße vier Zimmer statt fünf.
- [ ] Q22-6. **Silicon Bay hat Tiere:** Nach der alten Weltbeschreibung war die Stadt tierfrei.
      Jetzt laufen dort Möwen, Tauben, Hunde an der Leine und eine Katze, weil du mehr Tiere
      wolltest. Die Stadt wirkt trotzdem steril.
- [ ] Q22-7. **Größere Karten:** - Cedar Creek ist nach Süden auf 60 × 50 gewachsen; das gewählte Bild oben bleibt. - Mittlere Städte sind jetzt bis 80 × 60 groß. - Die Größenregel ist entsprechend angepasst.

### Q17 Grafik für das Schach-Abenteuer (8.11.2026; deine Antworten vom 8.11. abends eingearbeitet)

- [ ] Q17-1. **Kacheln und Figuren kaufen:** Deine Antwort: ja. Offen ist nur der Kauf: die Pixelpakete
      „Modern Interiors“ und „Modern Exteriors“ von LimeZu auf itch.io (zusammen etwa 20 bis 30 Euro, Lizenz für
      kommerzielle Spiele, Weitergabe der Bilddateien verboten) und ein privates Repository
      `dobili/schach-abenteuer-inhalte` für die Bilder. Sag Bescheid, wenn beides da ist; dann richte ich den
      Paketbau und den Lesezugang des GitHub-Baus ein (Q20-11, von dir bestätigt).
- [ ] Q17-2. **Porträts:** Deine Frage, ob ich sie selbst erstellen kann: ja. Die Pixel-Porträts entstehen per
      Skript aus einer Beschreibung je Figur (Haar, Hautton, Kleidung, Brille, Bart, Alter) mit dem Stil
      „Pixel Art“ von DiceBear (frei, CC0, wie schon die Porträts der Bots der App mit DiceBear entstehen); für
      Ambrose zusätzlich eine junge Fassung. Bilder aus dem Netz umzuwandeln empfehle ich nicht: Auch verfremdet
      bleiben sie urheberrechtlich geschützt. Schon beauftragt, Widerspruch genügt.

### Q16 Aussehen im Profil (7.11.2026, schon umgesetzt, Widerspruch genügt)

- [ ] Q16-1. Die Karte heißt jetzt „Dein Aussehen“ statt „Deine Extras“, der Zähler „4 von 8 Extras“ bleibt.
- [ ] Q16-2. Weitere Ideen für die Karte (nicht gebaut, sag Bescheid, was du willst): Farbe der Pfeile und
      Feldmarkierungen (freischaltbar wie Konfetti), Farbe der Hervorhebung des letzten Zugs, Porträt-Hintergrund,
      später „Zubehör“ aus der Meisterschaft als eigener Reiter, ein freischaltbares „Klangset“ (Holz, Klick). Nachtmodus,
      Schriftgröße und Sprache bleiben in den Einstellungen, weil sie die ganze App betreffen.

### Q15 Deine Ideen vom 6.11.2026: Phasenkarten, Training planen, Empfehlungen

- [ ] Q15-1. **Karten für Mittelspiel und Endspiel (wie die Eröffnungskarte).** Was sich zuverlässig
      algorithmisch einordnen lässt:
      Endspiele nach Material, das ist eindeutig: Bauernendspiel, Turmendspiel, Leichtfigurenendspiel
      (Läufer gegen Läufer gleich- oder ungleichfarbig, Springer gegen Springer, Läufer gegen Springer),
      Damenendspiel, Turm gegen Leichtfigur, Qualität mehr. Dazu Merkmale mit sicherer Erkennung:
      Freibauer, entfernter Freibauer, Mehrbauer, Opposition im Bauernendspiel, bis 7 Steine das
      genaue Ergebnis aus der Tablebase (nur online).
      Mittelspiele nach der Bauernstruktur, auch das ist eine reine Rechnung: Isolani, hängende Bauern,
      Karlsbader Struktur (Minoritätsangriff), Maroczy-Aufbau, Igel, Stonewall, französische und
      königsindische Bauernkette, offenes oder geschlossenes Zentrum, dazu entgegengesetzte Rochaden
      (Bauernsturm), Läuferpaar und ungleichfarbige Läufer. Nicht zuverlässig sind Einordnungen nach
      Plänen („Angriff am Damenflügel“), die lasse ich weg.
      Empfehlung: In der Auswertung je eine Karte dort, wo die Phase beginnt (die App bestimmt die Phasen
      schon), mit Name, kurzem Satz („Typischer Plan: …“, aus dem Buch, wo das Buch das Thema hat) und
      Link ins Kapitel. Ich baue das nach dem Umbau der Auswertung (Punkt „besserer Zug“), weil beide
      dieselben Dateien berühren. Widerspruch genügt.
- [ ] Q15-2. **Plan statt Kalender.** Schon umgesetzt in 0.3.51 (N2597, deine Antwort vom 6.11.2026:
      Format frei in der Beta). Vorher speicherte der Plan Wochentage und Uhrzeit für den
      Kalendertermin. Dein Vorschlag: Wochentage und Dauer planen, das Training zählt automatisch mit,
      und beim Öffnen der App an einem Plantag erinnert die Karte „Heute“ an das anstehende Training
      („Heute 20 Minuten geplant, 5 erledigt“). Empfehlung: genau so, Uhrzeit und Kalenderdatei
      entfallen; gezählt wird die Zeit in Trainern, Übungen, Wiederholungen und Partien, die die App
      neu misst (aktive Minuten).
- [ ] Q15-3. **Ziele und Aufträge passend zur Spielstärke.** Schon umgesetzt in 0.3.51 (N2592): Ziele
      schlagen nur Bots und Bot-Orden vor, die höchstens 300 Punkte über deiner Zahl liegen (Wertung,
      sonst stärkster besiegter Bot, sonst 700). Die Wochenaufträge verlangten schon vorher nur die
      Stufe über deinem stärksten besiegten Bot. Selbst angeheftete Ziele bleiben, wie sie sind.
      Widerspruch genügt. Plan, Ziele und Aufträge auf einer Karte zusammenzuführen hängt an Q15-2.
- [ ] Q15-4. **Kurzpläne in den Empfehlungen:** Schon umgesetzt in 0.3.51 (N2590), Widerspruch
      genügt.
- [ ] Q15-5. **Vorschläge nach der Startwahl (Buch, Spielen, Umsehen)** und in den Einstellungen änderbar:
      Wer „Spielen“ gewählt hat, bekommt Partie und Taktik zuerst, wer „Buch“ gewählt hat, Weiterlesen
      und Übungen. Die Wahl liegt nur auf dem Gerät (wie andere Merker), kein neues Speicherfeld.
      Dazu dezent Schwächen aus den eigenen Partien je Phase („In deinen letzten 10 Partien gingen die
      meisten Punkte im Endspiel verloren → Kapitel 9 und Endspieltrainer“), erst ab 5 ausgewerteten
      Partien und nur als Vorschlag, ohne Versprechen. Der erste Teil (Startweg, Einstellung, Reihenfolge)
      ist schon umgesetzt in 0.3.51 (N2591), die Schwächen je Phase ebenfalls (N2598). Widerspruch
      genügt.

### Q14 Variationsbrowser und Zurück-Taste (1.11.2026, schon umgesetzt, Widerspruch genügt)

- [ ] Q14-1. **Pfeile in den Abzweig-Karten:** Bild c zeigte Gold für die Hauptfortsetzung und Blau
      für die anderen. Nach deinem Wunsch zu Frage b („nur blau mit Nummer, gepunktet, Stern“)
      zeigen die Karten dieselben blauen Pfeile mit ★/2/3 wie das große Brett und die Chips.
      Empfehlung: so lassen (ein Zeichensystem für Fortsetzungen, kein Gold, das mit eigenen
      goldenen Pfeilen verwechselt wird).
- [ ] Q14-2. **Bedienung des Stifts:** „Feld zweimal antippen = Rahmen, Feld dann Ziel = Pfeil“
      (kein Wischen). Wischen würde die Figur mitziehen und das Scrollen über dem Brett sperren.
      Empfehlung: so lassen; Wischen später als Zusatz, falls gewünscht.
- [ ] Q14-3. **Fortsetzungspfeile im Stift-Modus ausgeblendet**, Ziehen aus (getrennte Modi, Entwurf
      Abschnitt 8). Empfehlung: so lassen.
- [ ] Q14-4. **Karte:** Ein Knoten je Halbzug (auch ohne Abzweig), jeder Ast in eigener Zeile unter
      allem Bisherigen (kreuzungsfrei, dafür bei vielen Ästen hoch). Empfehlung: so lassen; eine
      Verdichtung (Ketten zu einem Knoten) wäre später möglich.
- [ ] Q14-5. **PGN-Texte:** Nummerntexte und Legende stehen als lesbare Zeilen im Kommentar (Lichess
      zeigt sie), statt in einem unsichtbaren Befehl. Eine eigene Kommentarzeile, die zufällig „Rot
      1: …“ heißt, würde beim Einlesen zum Nummerntext, wenn es Rot 1 gibt. Empfehlung: so lassen.
- [ ] Q14-6. **Grüner Pfeil = bester Zug in der gezeigten Stellung** (was die Engine jetzt spielen
      würde), nicht „was statt des letzten Zuges besser gewesen wäre“. Bild A zeigt den Pfeil so.
      Empfehlung: so lassen; „Besser war …“ bleibt Sache der Engine-Folgen.
- [ ] Q14-7. **Abbrechen schaltet die Analyse aus** (kein automatisches Nachrechnen neuer Züge mehr,
      bis „Analyse“ wieder an ist). Empfehlung: so lassen – wer abbricht, will die Engine nicht im
      Hintergrund.
- [ ] Q14-8. **Die Analyse läuft weiter, wenn man die Variante verlässt** (Bild A: „im
      Hintergrund“). Empfehlung: so lassen.
- [ ] Q14-9. **Eigener PGN-Befehl `%svgb`** für besten Zug und Abstand (Lichess überliest ihn). Ohne
      ihn müsste jede eingelesene App-PGN neu analysiert werden. Empfehlung: so lassen.
- [ ] Q14-10. **Chips standardmäßig alle an.** Bild B zeigte den Engine-Pfeil aus; Bild A alle drei.
      Empfehlung: an lassen (sonst sucht man nach der Analyse den Pfeil).
- [ ] Q14-11. **Kein Code-Splitting** (siehe oben): bringt fürs Budget nichts, der Start wird kaum
      schneller.
- [ ] Q14-12. **Verknüpfen hängt die Variante um:** Ohne Formatänderung kann eine Variante nur eine
      Quelle haben. Verknüpfen mit einem Lernsammlungs-/Fehlereintrag setzt deshalb ihre Quelle auf
      den Eintrag; der Hinweis „n eigene Varianten“ an der früheren Quelle (z. B. Abb. 2.40) zählt
      sie danach nicht mehr, Lösen macht sie zur „Stellung“ (nicht zurück zur Abbildung).
      Empfehlung: so lassen (eine Variante, ein Ort, Änderungen gelten überall). Alternative ohne
      Formatänderung: beim Verknüpfen eine Kopie anlegen (dann zwei getrennte Varianten). Eine echte
      Mehrfachverknüpfung bräuchte ein neues Feld (Format 9) – bewusst nicht gebaut.
- [ ] Q14-13. **Praxiszüge als Herkunft „partie“:** Lichess-Züge tragen die vorhandene Herkunft
      „partie“ (Züge echter Partien) plus Kommentar „Praxis (Lichess)“ am ersten Praxiszug hinter
      dem Buch; eine eigene Herkunft „praxis“ wäre eine Formatänderung (ältere Format-8-Leser
      machten daraus eigene goldene Züge). Empfehlung: so lassen.
- [ ] Q14-14. **Trainer-Lösungen:** Nur Taktik und Repertoire melden ihre Lösung; die anderen
      Trainer öffnen nur die Stellung. Empfehlung: so lassen, bei Bedarf weitere Trainer nachziehen
      (je eine Zeile `useSammelstellung`).
- [ ] Q14-15. **Kerne bei kurzen Steckbriefen:** Königsindisch hat den Kern 1. d4 Sf6 2. c4 g6
      (Lichess), Sizilianisch 1. e4 c5; dadurch kommen zu Sizilianisch auch Smith-Morra und andere
      Systeme. Empfehlung: so lassen (gewollt: „alle Abzweigungen“).
- [ ] Q14-16. **Tour und Zurück-Taste:** Zurück beendet jetzt nur die Tour; die App geht nicht mehr
      zusätzlich zurück. Empfehlung: so lassen, weil es dieselbe Regel ist wie bei allen Fenstern.
      Schon umgesetzt in acbc60f, Widerspruch genügt.
- [ ] Q14-17. **„Neue Partie“:** Zurück führt danach nicht mehr zur Auswertung. Empfehlung: so
      lassen, weil die Leiste stimmt und die Auswertung im Profil bleibt. Schon umgesetzt,
      Widerspruch genügt.

### Q13 Kleinigkeiten vom 1.11.2026 (schon umgesetzt, Widerspruch genügt)

- [ ] Q13-1. **Genauigkeit:** Der beste Zug zählt in der angezeigten Genauigkeit mit 100 (sonst
      drückt ein Messsprung die Zahl, obwohl der Zug „Bester Zug“ heißt). Die Schätzung deiner
      Spielstärke rechnet weiter mit den gemessenen Werten.
- [ ] Q13-2. **Phasen in der Zeitleiste:** eigene schmale Karte je Phase und der Phasenname oben auf
      jeder Moment-Karte.
- [ ] Q13-3. **Gambitnamen** kurz ohne Artikel („Königsgambit“), auch im Abweichungsmodus.
- [ ] Q13-4. **Praxis-Runde:** bis zu sechs der gewählten Varianten, gemischt.
- [ ] Q13-5. **Training:** Die Kacheln Lernsammlung, Fehlerdatenbank und Alle Kapitel stehen oben
      direkt unter dem Stapel statt ganz unten.
- [ ] Q13-6. **Löschen** in Lernsammlung und Fehlerdatenbank ohne Rückfrage, dafür zehn Sekunden
      „Rückgängig“.

### Q12 Aus den Nachtaufträgen (1.11.2026)

- [ ] Q12-4. **Brett bis 8 px an den Rand:** Die Vorprüfung meinte, das Brett im Zähltrainer und bei
      „Falle oder Köder“ wirke bei schmalen Handys angeschnitten. Im Browser fehlt nichts; Brett
      und Marke „am Zug“ liegen wie überall 8 px vom Rand. Empfehlung: so lassen. Ist auf deinem
      Handy wirklich etwas abgeschnitten (gerundete Ecken), schick ein Foto, dann rücke ich alle
      Bretter auf 16 px ein.
- [ ] Q12-5. **Karte „Heute“, Partie als letzte Kachel:** Ist alles erledigt, schlägt die Karte
      eine Partie gegen die Engine vor, statt leer zu bleiben (nicht für Neulinge vor Kapitel 0).
      Schon umgesetzt, Widerspruch genügt.

### Q11 Startwahl und Nebenaufgaben (31.10.2026)

- [ ] Q11-1. **QR-Code im Buch:** Die App versteht jetzt die Adresse
      `schach-von-grund-auf.com/app/?start=buch`: Wer sie öffnet, landet ohne Frage im Buch-Weg der
      ersten Tour. Empfehlung: Den QR-Code im Buch auf diese Adresse setzen (wer nur den Link der
      Website weitergegeben bekommt, sieht dann die Startwahl). Das musst du im Buch ändern.
- [ ] Q11-2. **Stern auf leeren Feldern:** Ein Feld neben einer Station ohne verdientes Stück zeigt
      einen goldenen Stern statt einer grauen Silhouette (die wirkte wie ein leerer Platzhalter).
      Schon umgesetzt, Widerspruch genügt.

### Q10 Kleinigkeiten aus der Gestaltungsrunde (31.10.2026)

Empfehlungen, so belassen oder kleine Änderungen; Widerspruch genügt:

- [ ] Q10-1. **Auswertung, Seitenwahl:** Die Wahl „Weiß (du) / Schwarz“ steht zweimal (über der
      Zeitleiste und unter „In Zahlen“), beide immer gleich gestellt. Empfehlung: so lassen, weil
      man beim Lesen der Zahlen sonst nach oben scrollen müsste.
- [ ] Q10-2. **Spielen, „Deine Spielstärke“:** Die Karte zeigt wie bisher Zahl, Spanne und den
      Maßstab Lichess / chess.com / FIDE als ganze Zeile; im Entwurf war der Maßstab klein oben
      rechts. Empfehlung: so lassen, bis du sie auf dem Handy gesehen hast; ist sie dir zu wuchtig,
      wird sie kompakter.
- [ ] Q10-3. **Spielen, „Zuletzt gespielt“:** Zwei Partien hintereinander gegen denselben Bot
      stehen als zwei Zeilen da. Empfehlung: so lassen (jede Zeile zeigt ihr eigenes Ergebnis).
- [ ] Q10-4. **Steckbriefe:** „Zweispringerspiel und Läuferspiel“ hängt im Baum nur bei 3… Sf6
      unter Italienisch, nicht zusätzlich bei 2. Lc4. Empfehlung: so lassen (keine doppelten
      Einträge). **Glossar:** kleines Diagramm bei allen 197 Begriffen mit Abbildung; Empfehlung:
      so lassen (immer nur ein Buchstabe sichtbar, etwa 20 Bretter).
- [ ] Q10-5. **Trainer mit nur einer Übung** (Zielbilanz, Faktorenbilanz, Denkroutine, Studien)
      zeigen jetzt auch die Startkarte: ein Tipp mehr, dafür überall dieselbe Form. Empfehlung: so
      lassen; wenn dich der zusätzliche Tipp stört, starten sie wieder sofort.

### Q9 Cloudflare baut nicht mehr (31.10.2026, dringend)

- [ ] Q9-1. **Vorschau-Builds bei Cloudflare ausschalten.** Von etwa 13:20 bis 16:45 Uhr brach
      der Cloudflare-Build bei jedem Push in derselben Sekunde ab, ohne zu bauen; die Seite blieb
      bei 0.3.31. Dein Neustart um 16:45 hat 0.3.32 sauber gebaut und ausgeliefert, am Code lag es
      also nicht. Der Vorschau-Build eines Arbeitszweigs, der zur selben Zeit kam, brach wieder
      sofort ab. Das spricht für eine Grenze bei Cloudflare (ein Build zur selben Zeit oder die
      Build-Minuten des Monats), die die vielen Arbeitszweige heute ausschöpfen. Empfehlung: im
      Cloudflare-Dashboard unter Workers › schach-von-grund-auf › Settings › Build die Builds für
      andere Zweige als `main` ausschalten (du testest ohnehin auf main). Bis dahin prüfe ich nach
      jedem Push nach main, ob die Seite die neue Version zeigt, und sage dir Bescheid, falls du
      den Build neu starten musst.

### Q8 Gamifizierung: Entscheidungen E2 bis E11 (31.10.2026)

Die Vorrecherche schlägt zu jeder offenen Frage eine Lösung vor. E1 (Speicherformat) hast du
entschieden: neue Felder mit neuer Formatversion. Die übrigen setze ich nach der Empfehlung um,
Widerspruch genügt:

- [ ] Q8-1. **Startseite (E2):** Die neuen Karten (nächster Schritt, Wochenziel, Rivale,
      Monatsrückblick, eigene Ziele) stehen oben auf der Buch-Startseite, höchstens zwei
      zugleich, statt auf einer eigenen sechsten Seite „Heute“. Schon vorbereitet in 0.3.18.
- [ ] Q8-2. **Lernpfad (E3):** eigener Bildschirm „Dein Weg durchs Buch“ mit einem Knopf über
      der Kapitelliste; die Kapitelliste bleibt.
- [ ] Q8-3. **Meisterschaft (E4):** Bronze, Silber, Gold je Thema bleiben, einmal erreicht, für
      immer; nach 60 Tagen ohne richtige Antwort steht leise „Zum Auffrischen“ daneben.
- [ ] Q8-4. **Wochenziel (E5):** Du wählst selbst 2 bis 7 Tage je Woche (vorgeschlagen 3); die
      Tagesserie bleibt im Trainer „Kurzpläne“. Verpasste Wochen werden nicht erwähnt.
- [ ] Q8-5. **Rivalen (E6):** Duell gewonnen beim ersten gewerteten Sieg; die Sprüche gibt es je
      Charakter der Bots, nicht je Bot (84 Bots wären zu viele Texte).
- [ ] Q8-6. **Teilen (E7):** nur Bilder deiner Orden, Abzeichen, Rekorde und Aufgaben aus freien
      Quellen, keine Abbildungen des Buches.
- [ ] Q8-7. **Extras (E8):** freischaltbar sind nur neue Dinge (Porträtrahmen, Brett „Nacht und
      Gold“, Figurensatz „Gold“, Zubehör, Titel, Konfettifarben); nichts, was heute frei ist,
      wird gesperrt.
- [ ] Q8-8. **Fundstücke (E9):** etwa 80 eigene kurze Texte (Schachgeschichte, Kuriositäten,
      Merksätze mit Fundstelle im Buch), Entwurf durch Claude; du liest sie später.
- [ ] Q8-9. **Feiereffekte (E10):** Schalter in den Einstellungen, Vorgabe an. Schon umgesetzt in
      0.3.18.
- [ ] Q8-10. **Eigene Ziele (E11):** höchstens drei angeheftet, ohne Ablaufdatum; Vorschläge nur
      aus echten Lücken (fehlende Bots, Übungen, Themen), sortiert nach Nähe zum Orden.

### Q7 Buchbefund Kapitel 8: Wann beginnt das Endspiel? (30.10.2026)

- [ ] Q7-1. **Endspiel ohne Materialgrenze:** Das Buch erkennt das Endspiel an vier Fragen
      (Damen vom Brett, Könige vor Mattangriff sicher, König kann ins Zentrum, Bauern entscheiden);
      überwiegt das Ja, ist es Endspiel. Danach wäre eine Stellung mit je zwei Türmen und zwei
      Leichtfiguren ohne Damen schon Endspiel. Schachexperten nennen das ein „damenloses
      Mittelspiel“: Speelman zählt erst ab höchstens 13 Punkten Figuren je Seite (ohne Bauern,
      etwa Turm, Turm und Läufer) zum Endspiel, Lichess ab höchstens sechs Figuren am Brett. In
      deinen eigenen Partien rechnet die App schon so (Entscheidung 12). An den Abbildungen gilt
      weiter das Buch. **Empfehlung:** In Kapitel 8 nach den vier Fragen einen Satz ergänzen, etwa:
      „Ohne Damen, aber mit vielen Figuren ist es noch ein damenloses Mittelspiel; zum Endspiel
      wird es, wenn je Seite höchstens etwa Turm, Turm und Leichtfigur übrig sind.“ Sag „Q7-1 ja“
      (dann gilt die Grenze auch an den Abbildungen) oder „Q7-1 nein“ (alles bleibt, wie es ist).

### Q6 Webverweise der App (30.10.2026)

Dein Wunsch vom 26.10.: prüfen, auf welche Webinhalte die App und die Trainingsseiten verweisen,
und ob sich davon etwas direkt in die App holen lässt. Ergebnis:

- **925 verschiedene Webadressen** stehen in den Daten und Texten der App. 876 davon sind Links
  auf die Lichess-Partien, aus denen die Aufgaben im Taktiktrainer, in „Falle oder Köder“ und im
  Endspieltrainer stammen. Die App speichert sie nur als Herkunft und zeigt sie nicht an. Eine
  Stichprobe von 25 war vollständig erreichbar.
- **Trainingsseiten** (13 Kapitel und der Werkzeugkasten): 32 Links auf 28 Ziele, davon 20 auf
  lichess.org. Dazu kommen syzygy-tables.info, schachbund.de, chessgames.com, 365chess.com,
  stockfishchess.org, encroissant.org, Lucas Chess, listudy.org, schach-tipps.de und
  schachtraining.de.
- **Texte der App:** Hier steht keine Adresse mit „https://“, nur Quellenangaben auf der
  Lizenzseite (13 GitHub-Projekte, dazu Lichess, chess.com, chessgoals.com, DiceBear, Draftbit,
  itch.io und ambientCG).
- **Buchdaten** (Abbildungen, Glossar, Kapiteltexte): keine einzige Webadresse.
- **Tot ist kein Verweis.** Alle 12 GitHub-Projekte gibt es noch. Harmlos umgeleitet werden
  365chess.com, chessgames.com und schachbund.de (jeweils auf „www.“), listudy.org (auf die
  englische Seite) und die Lichess-Aufgabenübersicht (ohne Anmeldung auf die Aufgabenseite).
  Auf eine fremde Domain wird nichts umgeleitet.
- **Doppelt:** syzygy-tables.info steht auf vier Seiten (Kapitel 8, 9, 10 und im
  Werkzeugkasten). Das ist gewollt, weil jedes Kapitel für sich steht.

Was frei ist und was sich einbauen lässt:

- Lichess-**Puzzles** und -**Partiedatenbank**: CC0 (database.lichess.org: „Database exports are
  released under the Creative Commons CC0 license.“). Ist schon eingebaut: Taktiktrainer,
  „Falle oder Köder“, Endspieltrainer, Eröffnungen nach Spielstärke.
- Lichess-**Eröffnungsnamen**: CC0, auch schon eingebaut.
- Lichess-**Übertragungen**: CC BY-SA 4.0 (database.lichess.org, Abschnitt Broadcasts:
  „Broadcast games are released under the Creative Commons Attribution-ShareAlike 4.0
  license.“). Von dir am 30.10. angenommen (Entscheidung 7), kommt mit „Zug erraten“.
- **Lernen, Koordinatentraining, Analysebrett, Stellung aufbauen, Puzzle Storm, Streak und
  Racer** sind Programmteile von Lichess unter AGPL-3.0 (github.com/lichess-org/lila: „Lila is
  licensed under the GNU Affero General Public License 3 or any later version“). Abschreiben
  wäre rechtlich möglich, lohnt sich aber nicht: Die App hat für das Wichtigste eigene Trainer.
- **Lichess Practice und Studien:** Dafür gibt es keine ausdrückliche Lizenz, die Studien gehören
  ihren Autoren. Also nur verlinken.
- **Tablebase** (syzygy-tables.info): Die Tafeln bis fünf Steine sind zusammen knapp 1 GB groß,
  offline passt das nicht in die App.
- **Andere Seiten** (Partiedatenbanken, Programme, Schachbund, Trainingsseiten): nur verlinken.

- [ ] Q6-1. **„In der App“ neben Lichess.** Wo eine Übung ein Lichess-Werkzeug nennt, für das
      die App einen eigenen Trainer hat, steht hinter dem Lichess-Link jetzt „In der App: …“ mit
      einem direkten Sprung in diesen Trainer. Das betrifft drei Fälle: Koordinatentraining →
      Koordinatentrainer, Aufgabenthemen → Taktiktrainer, Lichess Practice (Mattvarianten,
      Turmendspiele) → Endspieltrainer. Der Text der Übungen bleibt, wie er im Buch steht.
      Schon umgesetzt, Widerspruch genügt.
- [ ] Q6-2. **Linkprüfung schärfer.** Die wöchentliche Prüfung im Dashboard prüft jetzt auch die
      Quellen auf der Lizenzseite und meldet gelb, wenn eine Adresse auf eine fremde Domain
      umleitet (etwa eine abgelaufene Domain mit Parkseite, die sonst als „erreichbar“ durchgeht).
      Die 876 Partielinks prüft sie absichtlich nicht jede Woche, das wären zu viele Abrufe bei
      Lichess. Schon umgesetzt, Widerspruch genügt.
- [ ] Q6-3. **Keine Änderung an den Adressen.** Die Umleitungen auf „www.“ und die englische
      Seite von listudy.org schaden nicht, deshalb lasse ich die Adressen, wie sie im Buch stehen.
      Schon so entschieden, Widerspruch genügt.
- [ ] Q6-4. **Buchbefund, klein:** Der Trainingskasten in Kapitel 0 schreibt
      „www.schachbund.de“, der Werkzeugkasten in Kapitel 12 „schachbund.de“. Beide Adressen
      funktionieren. Willst du die Schreibweise im Buch vereinheitlichen? Kein toter Link im Buch.
- [ ] Q6-5. **Später, nur Empfehlung: Tablebase online im Endspieltrainer.** Ein Knopf
      „Tablebase“, der eine Endspielstellung mit bis zu sieben Steinen bei der freien
      Lichess-Tablebase nachschlägt (nur mit Netz). Das ändert die Datenschutzerklärung, weil die
      Stellung an Lichess geht. Deshalb baue ich es erst nach deinem Ja. Möchtest du das?

### Q5 Weitere Ideen aus der Recherche (30.10.2026, noch nicht beschlossen)

Beschlossen und in Arbeit sind schon: Lichess-Aufgaben als Zusatzaufgaben, berühmte Partien und
Turnierpartien für „Zug erraten“, Erfahrungspunkte und Abzeichen, die Tagesserie, die nicht mehr
verfällt. Übrig aus der Recherche bei Lichess, chess.com und Chessly:

- [ ] Q5-1. **Zwei weitere Trainingsformen (Empfehlung, noch nicht gebaut):** (a) „Nochmal
      versuchen“ an den Schlüsselzügen der Partieauswertung, mit einem Hinweis aus der
      Denkroutine statt einer KI (wie bei chess.com). (c) Eine Abbildung mit Ziel gegen die
      Engine ausspielen („halte Remis“, „setze matt“). Die beiden anderen Ideen von damals sind
      inzwischen gebaut: die Serie ohne Uhr (Serienmodus im Taktiktrainer, 0.3.25) und der
      Monatsrückblick (0.3.27) mit Stärken und Schwächen je Thema (Meisterschaft, 0.3.29). Sag,
      welche du willst („Q5-1 a, c“), dann baue ich sie.

### Q3 Eröffnungspaket, Stufe 1: die Datenfrage (30.10.2026)

Ergebnis: Wir brauchen keine neue Quelle. Die App hat seit dem Praxisbuch (0.2.128) einen ganzen
Monat der Lichess-Datenbank ausgezählt (September 2026, rund 37 Millionen gewertete Partien in
Blitz, Schnellschach und Klassisch). Lizenz CC0, also frei ohne Bedingungen; die Namen der
Eröffnungen kommen aus der freien Lichess-Liste (ebenfalls CC0). Gezählt sind die ersten 20
Halbzüge je Zeitklasse und je 200er-Band von 400 bis 2800. Daraus ist jetzt eine Liste mit 46
Eröffnungen entstanden: je Band die häufigsten zwölf für Weiß und für Schwarz, jede mit Anteil
je Band, den 20 häufigsten Varianten und den Marken „Gambit“ und „im Buch (Abschnitt …)“, dazu
die 40 häufigsten Gambits. Ein paar Zahlen (Anteil an allen Partien des Bandes):

- Weiß um 600: Läuferspiel 3,1 %, Wayward Queen (frühes Dh5) 2,3 %, Italienisch 1,7 %. Um 1200:
  Italienisch 2,9 %, Läuferspiel 2,0 %, London 2,0 %. Um 1800: Damengambit 2,3 %, Englisch
  2,0 %, London 1,7 %. Um 2400: Englisch 2,9 %, Damengambit 2,7 %, Spanisch 1,4 %.
- Schwarz um 600: Skandinavisch 3,4 %, Russisch (Petroff) 2,1 %, Französisch 1,7 %. Um 1200:
  Skandinavisch 3,4 %, Sizilianisch 3,2 %, Französisch 2,7 %. Ab 1800 führt Sizilianisch klar
  (6,8 %, um 2400 8,6 %), dann Französisch und Caro-Kann.
- Gambits um 800: Englund-Gambit, Busch-Gass-Gambit, Königsgambit; um 1800: Königsgambit,
  Englund-Gambit, Smith-Morra-Gambit.

- [ ] Q3-1. **Festlegungen (schon umgesetzt, Widerspruch genügt):** Eine „Eröffnung“ ist die
      Familie nach Lichess (Name vor dem Doppelpunkt, etwa „Sizilianische Verteidigung“). Bei
      Sammelnamen, die nur den ersten Zug beschreiben („Damenbauernspiel“, „Königsbauernspiel“),
      zählt der Teil danach, also „London-System“ oder „Wayward Queen“; bloße „Normal
      Variation“ zählt nicht. London mit 2. Lf4 („Accelerated London“) ist London (Buch 2.8).
      Verteidigungen (auch „abgelehnt“, „angenommen“, „Gegengambit“) wählt Schwarz, sonst die
      Seite des letzten Zuges. Das Damengambit gilt nicht als Gambit, wie im Buch. Gezählt wird
      im Band dessen, der zieht; beide Spieler einer Partie liegen meist im selben Band.
- [ ] Q3-2. **Rest des Eröffnungspakets:** Fertig sind Eröffnungen nach Spielstärke (0.3.10),
      Variantenbaum und Gambits (0.3.11) und feste Eröffnungen für eigene Bots mit Schnellwahl
      und Regler „Abweichung“ (0.3.14). Offen bleiben weitere Fallen für „Falle oder Köder“. Sie
      brauchen zuerst eine Definition, die du freigibst. Empfehlung: Eine Falle ist ein
      Köderzug, der nicht der beste ist und die Stellung deutlich verschlechtert, es sei denn,
      der Gegner antwortet mit dem naheliegenden falschen Zug (Schlagreflex, übersehene Gabel);
      „naheliegend“ heißt: Menschen seiner Stärke spielen ihn laut Lichess häufig.
      Einverstanden? Der Repertoire-Trainer fragt weiter nur die Varianten des Buches ab
      (Kapitel 2); Varianten von Lichess kämen dort nur auf deinen Wunsch dazu.

### Q2 Eigene Bots: freie Beschreibung? (30.10.2026)

- [ ] Q2-1. **Eigener Text statt Vorschlag:** Die Beschreibung eigener Bots entsteht jetzt bei
      jedem Zeigen aus den Einstellungen und wird nicht gespeichert. Ein Feld, in dem du den
      Vorschlag selbst umschreibst, bräuchte ein neues Feld im Speicher deiner Leser; deshalb
      warte ich damit auf dich. Empfehlung: erst einmal ohne freies Feld, weil der Text sich
      sonst nicht mehr mit den Reglern ändert. Möchtest du das Feld trotzdem?

### R57 Dashboard: Einrichtung und Empfehlungen (24.10.2026)

- [ ] DB4. **Mailversand (optional, jederzeit):** Für eine Mail bei jeder neuen Meldung und die
      Wochenübersicht montags: Konto bei resend.com, Domain hinzufügen, die angezeigten
      DNS-Einträge in Cloudflare › DNS eintragen, einen API-Schlüssel erzeugen und in Cloudflare
      (wie bei DB1) drei Secrets anlegen: `RESEND_KEY` (der Schlüssel), `MAIL_AN` (deine Adresse),
      `MAIL_VON` (etwa `Dashboard <dashboard@schach-von-grund-auf.com>`). Ohne Mailversand meldet
      GitHub rote Prüfungen trotzdem per Mail.

### Q27 Name des Spiels und Fragen aus dem Lektorat (27.11.2026)

- [ ] Q27-2. **Clubkampf in Cedar Creek vor dem Bus:** Man kann den Clubkampf bei Mrs. Okafor am
      Morgen spielen, bevor das Team mit dem Bus ankommt. Schon umgesetzt: Der Coach reagiert darauf
      („Ihr habt schon gespielt? Ohne Pfiff?“). Empfehlung: so lassen, weil eine erzwungene
      Reihenfolge mehr Wartezeit bringt. Alternative: Mrs. Okafor wartet auf das Team.
      **Antwort:** „so lassen“ oder „warten“.
- [ ] Q27-3. **Doppelte Vornamen:** Es gibt zwei Earls (den Lokführer bei Marian Shaw und Earl
      Dubois am Diner) und zwei Ruths (Oma Ruth und Ruth Keene, „Mama Bear“). Empfehlung: den
      Lokführer in „Walt“ umbenennen und Ruth Keene nur noch „Mama Bear“ nennen; noch nicht
      umgesetzt, weil Namen auch in Porträts und Tagebuch stehen.
      **Antwort:** „ja“, andere Namen oder „so lassen“.
- [ ] Q27-4. **Ambroses Fernpartien:** Ambrose sagt „Zwölf Jahre habe ich Partien in Briefen
      gespielt“, die Fernpartie mit Hale lief aber nur etwa 1859 bis 1866. Empfehlung: so lassen und
      so verstehen, dass er mehrere Fernpartien spielte (vor Hale mit anderen). Im Spiel heißt es
      jetzt außerdem „hundertsechzig Jahre lang“ statt „seit New York“ auf das Brett gestarrt; der
      Romantext (akt4_teil1) sagt noch „seit New York“. Soll der Roman angeglichen werden?
      **Antwort:** „so lassen“ oder die Zahl; zum Roman „ja“ oder „nein“.
- [ ] Q27-5. **Münzen in Akt 1 und 2:** Die Messung zeigt: Wer sparsam spielt, hat nach Maple Falls
      alles gekauft, Cedar Creek hat keinen Laden und Riverton ist billig; so kommt man mit etwa 470
      Münzen nach Ironwood, und Münzen sind in Akt 1 und 2 kaum etwas wert. Wer verschwenderisch
      spielt, ist ab Akt 2 fast immer bei null, hängt aber nirgends fest. Empfehlung: ein kleiner
      Stand in Cedar Creek (etwa Flohmarkt oder Bibliotheksbasar mit einer Schachuhr, einem Buch
      oder einem Glücksbringer) und eine dauerhafte Karte mittlerer Stufe schon in Riverton oder
      Ironwood. Noch nicht umgesetzt, weil es neue Gegenstände und Texte braucht.
      **Antwort:** „ja“, „so lassen“ oder eine Idee für den Stand.
