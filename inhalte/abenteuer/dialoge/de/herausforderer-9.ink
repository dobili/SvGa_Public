// Herausforderer, Gruppe 9: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 7, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 9: Oma Ilse, Tarik, Ole, Herr Yılmaz, Melek, Arjun, Nora, Bastian.
// Wo: Capital Arena (Stadthaus neben dem Café), Ghost Town (Barbier, Post, Hotel), Crossroads (Motel,
// Eisenwaren), Pinewood Camp (Strand), Staubstraße.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botGmNovak`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen (Story-Bibel 5.2).
// Querbezüge (nur im eigenen Dialog, Abschnitt 2a): Oma Ilse und Opa Walter (Capital Arena, Welle 8) sind ein Ehepaar;
// Walter ist seit dem 7.12.2026 als Brocken zur Luftkur in Summit City (33_Botbegegnungen.md, Abschnitt 9).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneGedaechtnis(kennung)
EXTERNAL gibFund(fund)

// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz (regeln/ortstreue.ts).
VAR amplatz = true
VAR held = "Du"
// Aus maple-falls-dachboden.ink, port-delacroix-turnhalle.ink, weg-delacroix-desert.ink und
// capital-arena-aussen.ink: Wann Ambrose da ist. Hier nur gelesen.
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
VAR abschiedGesehen = false
// Die App setzt beim Ansprechen eines Bots (regeln/herausforderer.ts, herausfordererVariablen).
VAR einschaetzung = "ebenbuertig"
VAR einschaetzungGrob = "gleich"
// Ambroses Gespür (Wunsch des Autors, 3.12.2026): Beim ersten Bot, bei dem Ambrose da ist, sagt er
// einmal, woher seine Einschätzung kommt (Ende jedes *_rat). Gilt für alle herausforderer-*.ink.
VAR ambroseGespuerErklaert = false
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotOmaIlse = false
VAR spieltBotOmaIlse = false
VAR ausgangHerausfordererOmaIlse = ""
VAR siegeHerausfordererOmaIlse = 0
VAR partienHerausfordererOmaIlse = 0
VAR remisHerausfordererOmaIlse = 0
VAR getroffenBotTarik = false
VAR spieltBotTarik = false
VAR ausgangHerausfordererTarik = ""
VAR siegeHerausfordererTarik = 0
VAR partienHerausfordererTarik = 0
VAR remisHerausfordererTarik = 0
VAR getroffenBotOle = false
VAR spieltBotOle = false
VAR ausgangHerausfordererOle = ""
VAR siegeHerausfordererOle = 0
VAR partienHerausfordererOle = 0
VAR remisHerausfordererOle = 0
VAR endeHerausfordererOle = ""
VAR getroffenBotHerrYilmaz = false
VAR spieltBotHerrYilmaz = false
VAR ausgangHerausfordererHerrYilmaz = ""
VAR siegeHerausfordererHerrYilmaz = 0
VAR partienHerausfordererHerrYilmaz = 0
VAR remisHerausfordererHerrYilmaz = 0
VAR getroffenBotMelek = false
VAR spieltBotMelek = false
VAR ausgangHerausfordererMelek = ""
VAR siegeHerausfordererMelek = 0
VAR partienHerausfordererMelek = 0
VAR remisHerausfordererMelek = 0
VAR endeHerausfordererMelek = ""
VAR getroffenBotArjun = false
VAR spieltBotArjun = false
VAR ausgangHerausfordererArjun = ""
VAR siegeHerausfordererArjun = 0
VAR partienHerausfordererArjun = 0
VAR remisHerausfordererArjun = 0
VAR endeHerausfordererArjun = ""
VAR getroffenBotNora = false
VAR spieltBotNora = false
VAR ausgangHerausfordererNora = ""
VAR siegeHerausfordererNora = 0
VAR partienHerausfordererNora = 0
VAR remisHerausfordererNora = 0
VAR getroffenBotBastian = false
VAR spieltBotBastian = false
VAR ausgangHerausfordererBastian = ""
VAR siegeHerausfordererBastian = 0
VAR partienHerausfordererBastian = 0
VAR remisHerausfordererBastian = 0
// Nach dem Abspann, Abenteuer 2 „Ein Name für den Stein“ (docs/spiel/34_Nach_dem_Abspann.md):
// steinAuftragGesehen setzt ghost-town-aussen.ink (Mr. Pruitt), gaestebuchGesehen diese Datei.
// Die Gedächtnisstellung ghostTown.gaestebuch (partieformen.json) setzt über die Hülle
// ghostTownGaestebuchVersucht und ghostTownGaestebuchBestanden (regeln/dialogvariablen.ts).
VAR steinAuftragGesehen = false
VAR gaestebuchGesehen = false
VAR gefundenUmschlag = false
VAR ghostTownGaestebuchVersucht = false
VAR ghostTownGaestebuchBestanden = false

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Oma Ilse

=== bot_oma_ilse ===
{
- spieltBotOmaIlse: -> bot_oma_ilse_nachher
- not getroffenBotOmaIlse: -> bot_oma_ilse_erst
- else: -> bot_oma_ilse_wieder
}

=== bot_oma_ilse_erst ===
~ getroffenBotOmaIlse = true
Eine alte Dame mit Perlenkette lächelt dich an, als hätte sie dich erwartet. #sprecher:erzaehler
Ich bin Ilse. Ich spiele seit sechzig Jahren und suche immer noch den schönen Zug. #sprecher:botOmaIlse #stimmung:laechelt
Meistens finde ich ihn. Und wenn nicht, dann träume ich mir einen, der fast so schön ist. #sprecher:botOmaIlse #stimmung:laechelt
Mein Walter zieht schnell wie der Wind, ich nehme mir Zeit. Darum spielen wir seit sechzig Jahren gegeneinander und reden immer noch miteinander. #sprecher:botOmaIlse #stimmung:laechelt
Gerade ist er zur Luftkur oben in Summit City, und wir ziehen per Brief. #sprecher:botOmaIlse #stimmung:laechelt
-> bot_oma_ilse_rat ->
-> bot_oma_ilse_angebot

=== bot_oma_ilse_wieder ===
Ich habe einen schönen Zug gefunden. Möchtest du ihn sehen? #sprecher:botOmaIlse #stimmung:laechelt
{siegeHerausfordererOmaIlse == 0: -> bot_oma_ilse_rat ->}
-> bot_oma_ilse_angebot

=== bot_oma_ilse_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sucht den schönen Zug und übersieht dabei den einfachen. Bleib schlicht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sechzig Jahre am Brett, fünfmal so lange wie meine Briefe übers Land. Sie träumt, aber ihre Träume sind gefährlich. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie findet Züge, die ich in einem ganzen Leben nicht gefunden habe. Schau gut hin, das lohnt sich auch, wenn du verlierst. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_oma_ilse_angebot ===
+ [„Spielen wir.“]
    -> bot_oma_ilse_partie
+ [„Nicht jetzt.“]
    Dann ein andermal. Ich laufe nicht weg. #sprecher:botOmaIlse #stimmung:neutral
    -> END

=== bot_oma_ilse_partie ===
~ spieltBotOmaIlse = true
~ ausgangHerausfordererOmaIlse = ""
~ beginnePartie("herausforderer.omaIlse")
-> END

=== bot_oma_ilse_nachher ===
~ spieltBotOmaIlse = false
{
- ausgangHerausfordererOmaIlse == "sieg":
    {
    - siegeHerausfordererOmaIlse >= 3:
        Du hast mehr schöne Züge gefunden als ich in einem Jahr. Ich freue mich darüber. #sprecher:botOmaIlse #stimmung:laechelt
    - siegeHerausfordererOmaIlse == 2:
        Schon wieder so schön. Walter bekommt einen langen Brief. #sprecher:botOmaIlse #stimmung:ueberrascht
    - else:
        Ach, das war schön von dir. Das erzähle ich Walter. #sprecher:botOmaIlse #stimmung:ueberrascht
    }
- ausgangHerausfordererOmaIlse == "niederlage":
    {
    - partienHerausfordererOmaIlse >= siegeHerausfordererOmaIlse + remisHerausfordererOmaIlse + 2:
        Schon wieder so ein Zug. Sechzig Jahre gesucht, und jetzt finde ich sie bei dir. #sprecher:botOmaIlse #stimmung:lacht
    - else:
        Hast du den Zug gesehen? Den habe ich sechzig Jahre gesucht. #sprecher:botOmaIlse #stimmung:lacht
    }
- ausgangHerausfordererOmaIlse == "remis":
    {remisHerausfordererOmaIlse >= 2:Schon wieder remis. Walter würde sagen: weiterspielen. Ich sage: schön so.|Remis. Walter würde sagen: weiterspielen. Ich sage: schön so.} #sprecher:botOmaIlse #stimmung:laechelt
- else:
    Dann ein andermal. Ich laufe nicht weg. #sprecher:botOmaIlse #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_oma_ilse_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Tarik

=== bot_tarik ===
{
- spieltBotTarik: -> bot_tarik_nachher
- not getroffenBotTarik: -> bot_tarik_erst
- else: -> bot_tarik_wieder
}

=== bot_tarik_erst ===
~ getroffenBotTarik = true
Ein Mann mit einer Schere in der Brusttasche wischt sorgfältig den Staub von seinen Schuhen. #sprecher:erzaehler
Tarik. Ich bin Barbier. Hier kommt selten jemand vorbei, deshalb habe ich viel Zeit für Endspiele. #sprecher:botTarik #stimmung:laechelt
Ich tausche gern ab. Was du mir in der Eröffnung nimmst, hole ich mir im Endspiel zurück. #sprecher:botTarik #stimmung:laechelt
Ein Endspiel ist wie eine Rasur: ruhig, Zug um Zug, und am Ende bleibt nichts übrig. #sprecher:botTarik #stimmung:laechelt
-> bot_tarik_rat ->
-> bot_tarik_angebot

=== bot_tarik_wieder ===
Rasur oder Endspiel? Ich biete beides. #sprecher:botTarik #stimmung:laechelt
{siegeHerausfordererTarik == 0: -> bot_tarik_rat ->}
-> bot_tarik_angebot

=== bot_tarik_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er räumt das Brett ab wie ein Barbier den Bart. Lass genug stehen, dann fehlt ihm sein Endspiel. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein geduldiger Mann mit scharfem Messer. Vermeide den Abtausch, wo du kannst. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel schneidet er sauberer als der Barbier meiner Jugend. Halt die Figuren auf dem Brett, so lange es geht. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_tarik_angebot ===
+ [„Spielen wir.“]
    -> bot_tarik_partie
+ [„Nicht jetzt.“]
    Gut. Ich schärfe solange die Schere. #sprecher:botTarik #stimmung:neutral
    -> END

=== bot_tarik_partie ===
~ spieltBotTarik = true
~ ausgangHerausfordererTarik = ""
~ beginnePartie("herausforderer.tarik")
-> END

=== bot_tarik_nachher ===
~ spieltBotTarik = false
{
- ausgangHerausfordererTarik == "sieg":
    {
    - siegeHerausfordererTarik >= 3:
        Du rasierst sauberer als ich. Komm, ich schneide dir umsonst die Haare. #sprecher:botTarik #stimmung:laechelt
    - siegeHerausfordererTarik == 2:
        Schon wieder nicht glatt. Ich schärfe die Schere nach. #sprecher:botTarik #stimmung:ueberrascht
    - else:
        Nicht glatt geworden. Das kommt bei mir selten vor. #sprecher:botTarik #stimmung:ueberrascht
    }
- ausgangHerausfordererTarik == "niederlage":
    {
    - partienHerausfordererTarik >= siegeHerausfordererTarik + remisHerausfordererTarik + 2:
        Wieder sauber ausrasiert. Bis nichts mehr übrig war. #sprecher:botTarik #stimmung:lacht
    - else:
        Zug um Zug, bis zum letzten Stoppel. Sauber ausrasiert. #sprecher:botTarik #stimmung:lacht
    }
- ausgangHerausfordererTarik == "remis":
    {remisHerausfordererTarik >= 2:Schon wieder remis. Ein halber Schnitt.|Remis. Ein halber Schnitt.} #sprecher:botTarik #stimmung:laechelt
- else:
    Gut. Ich schärfe solange die Schere. #sprecher:botTarik #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_tarik_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Ole

=== bot_ole ===
{
- spieltBotOle: -> bot_ole_nachher
- not getroffenBotOle: -> bot_ole_erst
- else: -> bot_ole_wieder
}

=== bot_ole_erst ===
~ getroffenBotOle = true
Ein Mann mit nassen Hosenbeinen trägt ein Paddel über der Schulter. #sprecher:erzaehler
Ole! Sonst verleihe ich Kanus im Pinewood Camp. Außerhalb der Saison fahre ich Gäste durch die Kanäle von Port Delacroix. Eine Partie gibt es gratis dazu. #sprecher:botOle #stimmung:laechelt
Ich gehe nach vorn und greife den König an. Nicht wild, genau. Wie beim Paddeln: Jeder Schlag sitzt. #sprecher:botOle #stimmung:laechelt
Mein Mut ist gerechnet, nicht geraten. #sprecher:botOle #stimmung:laechelt
-> bot_ole_rat ->
-> bot_ole_angebot

=== bot_ole_wieder ===
Das Wasser ist ruhig. Eine Runde am Brett? #sprecher:botOle #stimmung:laechelt
{siegeHerausfordererOle == 0: -> bot_ole_rat ->}
-> bot_ole_angebot

=== bot_ole_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er paddelt stürmisch auf deinen König zu. Halte die Ufer dicht, dann treibt er ab. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er greift an wie ein Ruderer im Wettrennen, Schlag um Schlag. Bring deinen König früh in Sicherheit. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Jeder seiner Schläge sitzt, wie bei den Ruderern auf der Themse. Heute holt er dich ein, aber lerne seinen Takt. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_ole_angebot ===
+ [„Spielen wir.“]
    -> bot_ole_partie
+ [„Nicht jetzt.“]
    In Ordnung! Ich bin hier, falls du ein Kanu brauchst. #sprecher:botOle #stimmung:neutral
    -> END

=== bot_ole_partie ===
~ spieltBotOle = true
~ ausgangHerausfordererOle = ""
~ beginnePartie("herausforderer.ole")
-> END

=== bot_ole_nachher ===
~ spieltBotOle = false
{
- ausgangHerausfordererOle == "sieg":
    {
    - siegeHerausfordererOle >= 3:
        Du paddelst ruhiger als ich. Willst du im Camp aushelfen? #sprecher:botOle #stimmung:laechelt
    - siegeHerausfordererOle == 2:
        Schon wieder gekentert! Das Wasser ist kalt heute. #sprecher:botOle #stimmung:ueberrascht
    - else:
        Gekentert. Ich trockne mich, und dann noch mal. #sprecher:botOle #stimmung:ueberrascht
    }
- ausgangHerausfordererOle == "niederlage":
    {
    - partienHerausfordererOle >= siegeHerausfordererOle + remisHerausfordererOle + 2:
        {endeHerausfordererOle == "matt":Schon wieder Schlag, Schlag, Matt! Jeder Schlag hat gesessen.|Schon wieder Schlag, Schlag, gewonnen! Jeder Schlag hat gesessen.} #sprecher:botOle #stimmung:lacht
    - else:
        {endeHerausfordererOle == "matt":Schlag, Schlag, Matt! Hab ich doch gesagt.|Schlag, Schlag, gewonnen! Hab ich doch gesagt.} #sprecher:botOle #stimmung:lacht
    }
- ausgangHerausfordererOle == "remis":
    {remisHerausfordererOle >= 2:Schon wieder remis. Beide im Kreis gepaddelt.|Remis. Beide im Kreis gepaddelt.} #sprecher:botOle #stimmung:laechelt
- else:
    In Ordnung! Ich bin hier, falls du ein Kanu brauchst. #sprecher:botOle #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_ole_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Herr Yılmaz

=== bot_herr_yilmaz ===
{
- spieltBotHerrYilmaz: -> bot_herr_yilmaz_nachher
- not getroffenBotHerrYilmaz: -> bot_herr_yilmaz_erst
- else: -> bot_herr_yilmaz_wieder
}

=== bot_herr_yilmaz_erst ===
~ getroffenBotHerrYilmaz = true
Ein Mann mit Schnurrbart rückt seinen Kragen zurecht und lächelt verschmitzt. #sprecher:erzaehler
Yılmaz, Portier. Ich wache, wenn die Gäste schlafen. Dann habe ich Zeit für schöne Züge. #sprecher:botHerrYilmaz #stimmung:laechelt
Ich spiele alles, aber am liebsten den Zug, den die Maschine erst beim zweiten Blick findet. #sprecher:botHerrYilmaz #stimmung:laechelt
Meine Fehler sind die eines Träumers. Ich verzeihe sie mir, du darfst sie ausnutzen. #sprecher:botHerrYilmaz #stimmung:laechelt
-> bot_herr_yilmaz_rat ->
-> bot_herr_yilmaz_angebot

=== bot_herr_yilmaz_wieder ===
Willkommen zurück. Ein Zimmer oder eine Partie? #sprecher:botHerrYilmaz #stimmung:laechelt
{siegeHerausfordererHerrYilmaz == 0: -> bot_herr_yilmaz_rat ->}
-> bot_herr_yilmaz_angebot

=== bot_herr_yilmaz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Träumer, der dem schönen Zug nachläuft. Spiel einfach und fest, dann träumt er ins Leere. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er sucht die Schönheit wie die Dichter in meinem Club. Pass auf deine Figuren auf, wenn er lächelt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine schönen Züge sehe ich selbst erst beim zweiten Blick. Heute bist du der Gast und er der Gastgeber. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_herr_yilmaz_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_yilmaz_partie
+ [„Nicht jetzt.“]
    Gut. Die Tür steht offen. #sprecher:botHerrYilmaz #stimmung:neutral
    -> END

=== bot_herr_yilmaz_partie ===
~ spieltBotHerrYilmaz = true
~ ausgangHerausfordererHerrYilmaz = ""
~ beginnePartie("herausforderer.herrYilmaz")
-> END

=== bot_herr_yilmaz_nachher ===
~ spieltBotHerrYilmaz = false
{
- ausgangHerausfordererHerrYilmaz == "sieg":
    {
    - siegeHerausfordererHerrYilmaz >= 3:
        Ich halte dir die Tür immer auf. Gern geschehen. #sprecher:botHerrYilmaz #stimmung:laechelt
    - siegeHerausfordererHerrYilmaz == 2:
        Schon wieder schöner geträumt als ich. Bravo. #sprecher:botHerrYilmaz #stimmung:ueberrascht
    - else:
        Bravo. Diesmal hast du geträumt, und es war schöner. #sprecher:botHerrYilmaz #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrYilmaz == "niederlage":
    {
    - partienHerausfordererHerrYilmaz >= siegeHerausfordererHerrYilmaz + remisHerausfordererHerrYilmaz + 2:
        Wieder der zweite Blick. Er lohnt sich. #sprecher:botHerrYilmaz #stimmung:lacht
    - else:
        Hast du den Zug gesehen? Der zweite Blick lohnt sich. #sprecher:botHerrYilmaz #stimmung:lacht
    }
- ausgangHerausfordererHerrYilmaz == "remis":
    {remisHerausfordererHerrYilmaz >= 2:Schon wieder remis. Ein Gleichgewicht wie eine gute Rechnung.|Remis. Ein Gleichgewicht wie eine gute Rechnung.} #sprecher:botHerrYilmaz #stimmung:laechelt
- else:
    Gut. Die Tür steht offen. #sprecher:botHerrYilmaz #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_yilmaz_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Melek

=== bot_melek ===
{
- spieltBotMelek: -> bot_melek_nachher
- not getroffenBotMelek: -> bot_melek_erst
- else: -> bot_melek_wieder
}

=== bot_melek_erst ===
~ getroffenBotMelek = true
Eine Frau mit Brille und rotem Haarband klopft den Staub von ihrem Helm. #sprecher:erzaehler
Melek. Ich fahre, und ich greife an. Beides am liebsten auf freier Strecke. #sprecher:botMelek #stimmung:laechelt
Ich bin auf großer Tour durchs Land. Hier mache ich Rast, bis der Motor abgekühlt ist. #sprecher:botMelek #stimmung:laechelt
Sobald eine Linie offen ist, bin ich durch. Turm, Dame, egal, Hauptsache vorwärts. #sprecher:botMelek #stimmung:laechelt
Ich weiß vorher, wo ich bremsen muss. Gegen eine ruhige Verteidigung muss ich mich trotzdem anstrengen. #sprecher:botMelek #stimmung:laechelt
-> bot_melek_rat ->
-> bot_melek_angebot

=== bot_melek_wieder ===
Motor warm. Noch eine Runde? #sprecher:botMelek #stimmung:laechelt
{siegeHerausfordererMelek == 0: -> bot_melek_rat ->}
-> bot_melek_angebot

=== bot_melek_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie rast los, sobald ein Weg frei ist. Halte die Linien zu, dann bleibt sie im Staub stecken. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Schnell wie eine Lokomotive auf gerader Strecke. Mach die Linien zu, bevor sie Fahrt aufnimmt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie fährt schneller als jeder Zug, den ich kannte. Heute siehst du nur ihre Staubwolke. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_melek_angebot ===
+ [„Spielen wir.“]
    -> bot_melek_partie
+ [„Nicht jetzt.“]
    Dann fahre ich weiter. Vielleicht. #sprecher:botMelek #stimmung:neutral
    -> END

=== bot_melek_partie ===
~ spieltBotMelek = true
~ ausgangHerausfordererMelek = ""
~ beginnePartie("herausforderer.melek")
-> END

=== bot_melek_nachher ===
~ spieltBotMelek = false
{
- ausgangHerausfordererMelek == "sieg":
    {
    - siegeHerausfordererMelek >= 3:
        Gegen deine Verteidigung komme ich nicht durch. Ich fahre einen Umweg. #sprecher:botMelek #stimmung:laechelt
    - siegeHerausfordererMelek == 2:
        Schon wieder ausgebremst. Mein Motor braucht eine Pause. #sprecher:botMelek #stimmung:ueberrascht
    - else:
        Ausgebremst. Respekt. #sprecher:botMelek #stimmung:ueberrascht
    }
- ausgangHerausfordererMelek == "niederlage":
    {
    - partienHerausfordererMelek >= siegeHerausfordererMelek + remisHerausfordererMelek + 2:
        Wieder Vollgas. Die Strecke war frei. #sprecher:botMelek #stimmung:lacht
    - else:
        {endeHerausfordererMelek == "matt":Freie Linie, Vollgas, Matt.|Freie Linie, Vollgas, Ziel.} #sprecher:botMelek #stimmung:lacht
    }
- ausgangHerausfordererMelek == "remis":
    {remisHerausfordererMelek >= 2:Schon wieder remis. Kopf an Kopf ins Ziel.|Remis. Kopf an Kopf ins Ziel.} #sprecher:botMelek #stimmung:laechelt
- else:
    Dann fahre ich weiter. Vielleicht. #sprecher:botMelek #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_melek_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Arjun

=== bot_arjun ===
{
- spieltBotArjun: -> bot_arjun_nachher
- not getroffenBotArjun: -> bot_arjun_erst
- else: -> bot_arjun_wieder
}

=== bot_arjun_erst ===
~ getroffenBotArjun = true
Ein junger Mann mit braunem Dutt und großer Brille im grünen Karohemd tippt mit dem Finger einen schnellen Takt {amplatz:auf die Theke|in die Luft}. #sprecher:erzaehler
Arjun. Ich funke. Kurz, lang, kurz. Ich spiele Fernpartien mit Leuten, die ich nie gesehen habe. #sprecher:botArjun #stimmung:laechelt
Ich rechne Taktik wie eine Maschine. Fast nie ein Fehler. #sprecher:botArjun #stimmung:laechelt
Meine einzige Schwäche: Ich mag es, wenn es scharf wird. Dann rechne ich manchmal einen Zug zu weit. #sprecher:botArjun #stimmung:laechelt
-> bot_arjun_rat ->
-> bot_arjun_angebot

=== bot_arjun_wieder ===
Neue Nachricht empfangen: Du willst spielen? #sprecher:botArjun #stimmung:laechelt
{siegeHerausfordererArjun == 0: -> bot_arjun_rat ->}
-> bot_arjun_angebot

=== bot_arjun_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er rechnet wie ein Telegraf, aber er liebt den Funkenflug. Spiel ruhig, dann verpufft seine Spannung. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Fernspieler wie ich, nur schneller als jede Post. Halte die Stellung geschlossen, dann hat er nichts zu rechnen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet schneller als jeder Telegraf meiner Zeit. Heute kommen seine Züge an, bevor deine abgeschickt sind. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_arjun_angebot ===
+ [„Spielen wir.“]
    -> bot_arjun_partie
+ [„Nicht jetzt.“]
    Verstanden. Ende. #sprecher:botArjun #stimmung:neutral
    -> END

=== bot_arjun_partie ===
~ spieltBotArjun = true
~ ausgangHerausfordererArjun = ""
~ beginnePartie("herausforderer.arjun")
-> END

=== bot_arjun_nachher ===
~ spieltBotArjun = false
{
- ausgangHerausfordererArjun == "sieg":
    {
    - siegeHerausfordererArjun >= 3:
        Du sendest klarer als ich. Ende und aus. #sprecher:botArjun #stimmung:laechelt
    - siegeHerausfordererArjun == 2:
        Schon wieder ein Fehler im Signal. Ich prüfe die Antenne. #sprecher:botArjun #stimmung:ueberrascht
    - else:
        Fehler im Signal. Gut empfangen. #sprecher:botArjun #stimmung:ueberrascht
    }
- ausgangHerausfordererArjun == "niederlage":
    {
    - partienHerausfordererArjun >= siegeHerausfordererArjun + remisHerausfordererArjun + 2:
        Wieder kurz, lang, kurz. Empfang gut. #sprecher:botArjun #stimmung:lacht
    - else:
        {endeHerausfordererArjun == "matt":Kurz, lang, kurz: Matt.|Kurz, lang, kurz: Sieg.} #sprecher:botArjun #stimmung:lacht
    }
- ausgangHerausfordererArjun == "remis":
    {remisHerausfordererArjun >= 2:Schon wieder remis. Rauschen auf beiden Seiten.|Remis. Rauschen auf beiden Seiten.} #sprecher:botArjun #stimmung:laechelt
- else:
    Verstanden. Ende. #sprecher:botArjun #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_arjun_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Nora

=== bot_nora ===
{
- spieltBotNora: -> bot_nora_nachher
- steinAuftragGesehen and not gaestebuchGesehen: -> nora_gaestebuch
- not getroffenBotNora: -> bot_nora_erst
- else: -> bot_nora_wieder
}

=== bot_nora_erst ===
~ getroffenBotNora = true
Eine Frau mit Farbspritzern auf den Ärmeln wischt sich die Hände an einem Lappen ab. #sprecher:erzaehler
Nora. Ich richte das alte Hotel wieder her, Zimmer für Zimmer. Erst das Dach, dann die Fenster, dann die Gäste. #sprecher:botNora #stimmung:laechelt
So spiele ich auch. Erst steht alles sicher, dann greife ich an. Vorher nie. #sprecher:botNora #stimmung:laechelt
Meine Fehler kann man an einer Hand abzählen. Ich zähle sie trotzdem nach. #sprecher:botNora #stimmung:laechelt
-> bot_nora_rat ->
-> bot_nora_angebot

=== bot_nora_wieder ===
Ein Zimmer ist fertig. Zeit für eine Partie. #sprecher:botNora #stimmung:laechelt
{siegeHerausfordererNora == 0: -> bot_nora_rat ->}
-> bot_nora_angebot

=== bot_nora_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie baut sicher, aber langsam wie ein Maurer im Regen. Greif an, bevor ihr Haus steht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie greift erst an, wenn das Dach dicht ist. Lass ihr keine Ruhe zum Bauen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie baut so sorgfältig wie die besten Baumeister meiner Zeit. Da findest du heute keinen Riss. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_nora_angebot ===
+ [„Spielen wir.“]
    -> bot_nora_partie
+ [„Nicht jetzt.“]
    Gut. Ich streiche weiter. #sprecher:botNora #stimmung:neutral
    -> END

=== bot_nora_partie ===
~ spieltBotNora = true
~ ausgangHerausfordererNora = ""
~ beginnePartie("herausforderer.nora")
-> END

=== bot_nora_nachher ===
~ spieltBotNora = false
{
- ausgangHerausfordererNora == "sieg":
    {
    - siegeHerausfordererNora >= 3:
        Bei dir halten meine Mauern nicht. Ich baue dicker. #sprecher:botNora #stimmung:laechelt
    - siegeHerausfordererNora == 2:
        Schon wieder ein Riss. Ich hole den Mörtel. #sprecher:botNora #stimmung:ueberrascht
    - else:
        Da war ein Riss im Mauerwerk. Den finde ich. #sprecher:botNora #stimmung:ueberrascht
    }
- ausgangHerausfordererNora == "niederlage":
    {
    - partienHerausfordererNora >= siegeHerausfordererNora + remisHerausfordererNora + 2:
        Wieder gehalten. Erst sicher, dann Angriff. #sprecher:botNora #stimmung:lacht
    - else:
        Erst sicher, dann Angriff. Hat gehalten. #sprecher:botNora #stimmung:lacht
    }
- ausgangHerausfordererNora == "remis":
    {remisHerausfordererNora >= 2:Schon wieder remis. Der Rohbau steht.|Remis. Der Rohbau steht.} #sprecher:botNora #stimmung:laechelt
- else:
    Gut. Ich streiche weiter. #sprecher:botNora #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_nora_partie
+ [„Gleich.“]
    -> END

// Abenteuer 2 nach dem Abspann: Nora hat beim Ausräumen das Gästebuch von 1866 gefunden. Die Tinte
// ist blass, die kleine Stellung neben dem Eintrag verschwindet fast im Licht: Gedächtnisstellung
// (8 Sekunden), eine Springerstellung zu Kapitel 1 (Gangart des Springers). Ohne `danach` öffnet die
// App nach der Stellung wieder bot_nora; der Verteiler führt hierher zurück.
=== nora_gaestebuch ===
{
- ghostTownGaestebuchBestanden: -> nora_gaestebuch_ende
- ghostTownGaestebuchVersucht: -> nora_gaestebuch_nochmal
}
{getroffenBotNora:
    Nora legt den Farbroller weg, als sie dich sieht. #sprecher:erzaehler
- else:
    ~ getroffenBotNora = true
    Eine Frau mit Farbspritzern auf den Ärmeln legt den Farbroller weg. Nora, sagt sie, sie richtet das alte Hotel wieder her. #sprecher:erzaehler
}
Mr. Pruitt schickt dich? Dann geht es um das Buch. #sprecher:botNora #stimmung:laechelt
Sie holt ein schweres Buch mit Ledereinband unter einer Plane hervor. Auf dem Rücken: Gästebuch, 1865 bis 1867. #sprecher:erzaehler
Lag hinter der Wandverkleidung in Zimmer vier. Februar 1866, hier. #sprecher:botNora #stimmung:nachdenklich
Ein Eintrag in schräger Schrift: „A. W., New Orleans, mit Brett.“ Daneben eine kleine Stellung in Tinte. #sprecher:erzaehler
// Er starb im Zimmer über dem Laden (goldmine.logbuch, erinnerung-siedlung); der Vermerk erklärt den Eintrag im Hotel.
Darunter hat der Wirt notiert: „Krank. Liegt jetzt drüben über dem Laden.“ #sprecher:erzaehler
Die Tinte ist so blass, dass sie im Licht fast verschwindet. Ich halte die Seite schräg. Merk sie dir schnell. #sprecher:botNora #stimmung:nachdenklich
-> nora_gaestebuch_runde

=== nora_gaestebuch_runde ===
* [Genau hinsehen]
    ~ beginneGedaechtnis("ghostTown.gaestebuch")
    -> END
* [„Gleich.“]
    Das Buch läuft nicht weg. Es lag hundertsechzig Jahre in der Wand. #sprecher:botNora #stimmung:laechelt
    -> END

// Rückmeldung nach einem Fehlversuch (rueckmeldung.cjs): Ergebnis aufgreifen, neu nur mit Wahl.
=== nora_gaestebuch_nochmal ===
Nora sieht auf deine Stellung und dann auf die Seite. Etwas steht noch woanders. #sprecher:erzaehler
Die Tinte trickst. Noch einmal? Ich halte die Seite ruhiger. #sprecher:botNora #stimmung:nachdenklich
+ [Noch einmal hinsehen]
    ~ beginneGedaechtnis("ghostTown.gaestebuch")
    -> END
+ [„Später.“]
    Gut. Ich streiche weiter. #sprecher:botNora #stimmung:neutral
    -> END

=== nora_gaestebuch_ende ===
~ gaestebuchGesehen = true
Nora vergleicht deine Stellung mit der Seite und nickt. Drei Springer, wie ein Schmied sie zum Üben stellt. #sprecher:erzaehler #brett:gaestebuch
Da stand einer, der Springerzüge geübt hat. Mit einem Schmied, nehme ich an. #sprecher:botNora #stimmung:laechelt
Nora trennt die Seite vorsichtig aus der Bindung und gibt sie dir. #sprecher:erzaehler
~ gibFund("gaestebuchseite")
Die ist für dich. Das Buch bring ich Mr. Pruitt gleich rüber, er legt es neben das Kirchenbuch. #sprecher:botNora #stimmung:laechelt
{gefundenUmschlag:„A. W., New Orleans.“ Dazu der Umschlag aus Ironwood: „Mr. A. Whitlock, Esq.“|„A. W., New Orleans, mit Brett.“ Ein Name, ein Ort, eine Zeit.} Das reicht für ein Schild. #sprecher:erzaehler
Jetzt zum Stein: die Hauptstraße hinunter, ganz hinten auf dem Friedhof. Mr. Pruitt kommt mit dem Hammer nach. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Bastian

=== bot_bastian ===
{
- spieltBotBastian: -> bot_bastian_nachher
- not getroffenBotBastian: -> bot_bastian_erst
- else: -> bot_bastian_wieder
}

=== bot_bastian_erst ===
~ getroffenBotBastian = true
Ein Mann mit einem Bleistift hinter dem Ohr murmelt Zugnummern wie eine Bestellliste. #sprecher:erzaehler
Bastian, Eisenwaren. Jede Schraube hat ihr Fach, und jede Variante auch. #sprecher:botBastian #stimmung:laechelt
Ich kenne die Theorie bis in die Nebenvarianten. Wer mich aus der Theorie locken will, braucht eine sehr seltene Schraube. #sprecher:botBastian #stimmung:laechelt
Das gelingt selten. Aber wenn, dann freue ich mich fast mehr als über einen Sieg. #sprecher:botBastian #stimmung:laechelt
-> bot_bastian_rat ->
-> bot_bastian_angebot

=== bot_bastian_wieder ===
Neue Lieferung Theorie. Schauen wir rein? #sprecher:botBastian #stimmung:laechelt
{siegeHerausfordererBastian == 0: -> bot_bastian_rat ->}
-> bot_bastian_angebot

=== bot_bastian_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hat für jede Variante ein Fach. Greif in eins, das er nicht kennt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Händler mit gut sortiertem Lager. Spiel etwas Abseitiges, dann muss er suchen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sein Lager ist größer als jede Eisenhandlung meiner Zeit. Heute findet er für jeden Zug das passende Stück. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_bastian_angebot ===
+ [„Spielen wir.“]
    -> bot_bastian_partie
+ [„Nicht jetzt.“]
    Gut. Ich räume weiter ein. #sprecher:botBastian #stimmung:neutral
    -> END

=== bot_bastian_partie ===
~ spieltBotBastian = true
~ ausgangHerausfordererBastian = ""
~ beginnePartie("herausforderer.bastian")
-> END

=== bot_bastian_nachher ===
~ spieltBotBastian = false
{
- ausgangHerausfordererBastian == "sieg":
    {
    - siegeHerausfordererBastian >= 3:
        Ich lege dir ein eigenes Fach an. Beschriftet mit deinem Namen. #sprecher:botBastian #stimmung:laechelt
    - siegeHerausfordererBastian == 2:
        Schon wieder eine Schraube, die ich nicht habe. Wunderbar, schon wieder. #sprecher:botBastian #stimmung:ueberrascht
    - else:
        Diese Schraube hatte ich nicht im Fach. Wunderbar. #sprecher:botBastian #stimmung:ueberrascht
    }
- ausgangHerausfordererBastian == "niederlage":
    {
    - partienHerausfordererBastian >= siegeHerausfordererBastian + remisHerausfordererBastian + 2:
        Wieder im Katalog. Fach zwölf. #sprecher:botBastian #stimmung:lacht
    - else:
        Nebenvariante zwölf. Stand im Katalog. #sprecher:botBastian #stimmung:lacht
    }
- ausgangHerausfordererBastian == "remis":
    {remisHerausfordererBastian >= 2:Schon wieder remis. Passt wie die Mutter auf die Schraube.|Remis. Passt wie die Mutter auf die Schraube.} #sprecher:botBastian #stimmung:laechelt
- else:
    Gut. Ich räume weiter ein. #sprecher:botBastian #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_bastian_partie
+ [„Gleich.“]
    -> END
