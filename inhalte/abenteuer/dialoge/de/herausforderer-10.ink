// Herausforderer, Gruppe 10: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 8 und 9, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots
// Mats, Opa Walter, FM Duarte, GM Ivanova, IM Kraft, Frau Hoffmann, GM Berglund, WIM Okafor.
// Aufbau je Bot wie in herausforderer-1.ink: beim ersten Treffen Erzählzeile und Vorstellung
// (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann das Angebot.
// Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das Ergebnis
// noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und `siegeHerausforderer…`
// (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): `einschaetzung` und `einschaetzungGrob`
// setzt die App beim Ansprechen; Ambrose spricht nur, wenn er da ist (`ambroseFehlt`) und nennt
// {held} hier nicht beim Namen. Die Zeilen nennen keine Uhrzeit und keine Möbel (Ortstreue).

EXTERNAL beginnePartie(begegnung)

VAR zuegeHerausfordererGmBerglund = 0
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
// Die App setzt beim Ansprechen (regeln/ortstreue.ts), ob die Figur an ihrem Platz steht
// (amplatz): Seit dem 7.12.2026 steht Opa Walter als Brocken den ganzen Tag in Summit City
// (Luftkur, 33_Botbegegnungen.md Abschnitt 9); die Variable bleibt für die Ortstreue.
VAR amplatz = true
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotMats = false
VAR spieltBotMats = false
VAR ausgangHerausfordererMats = ""
VAR siegeHerausfordererMats = 0
VAR partienHerausfordererMats = 0
VAR remisHerausfordererMats = 0
VAR getroffenBotOpaWalter = false
VAR spieltBotOpaWalter = false
VAR ausgangHerausfordererOpaWalter = ""
VAR siegeHerausfordererOpaWalter = 0
VAR partienHerausfordererOpaWalter = 0
VAR remisHerausfordererOpaWalter = 0
VAR getroffenBotFmDuarte = false
VAR spieltBotFmDuarte = false
VAR ausgangHerausfordererFmDuarte = ""
VAR siegeHerausfordererFmDuarte = 0
VAR partienHerausfordererFmDuarte = 0
VAR remisHerausfordererFmDuarte = 0
VAR endeHerausfordererFmDuarte = ""
VAR getroffenBotGmIvanova = false
VAR spieltBotGmIvanova = false
VAR ausgangHerausfordererGmIvanova = ""
VAR siegeHerausfordererGmIvanova = 0
VAR partienHerausfordererGmIvanova = 0
VAR remisHerausfordererGmIvanova = 0
VAR getroffenBotImKraft = false
VAR spieltBotImKraft = false
VAR ausgangHerausfordererImKraft = ""
VAR siegeHerausfordererImKraft = 0
VAR partienHerausfordererImKraft = 0
VAR remisHerausfordererImKraft = 0
VAR getroffenBotFrauHoffmann = false
VAR spieltBotFrauHoffmann = false
VAR ausgangHerausfordererFrauHoffmann = ""
VAR siegeHerausfordererFrauHoffmann = 0
VAR partienHerausfordererFrauHoffmann = 0
VAR remisHerausfordererFrauHoffmann = 0
VAR getroffenBotGmBerglund = false
VAR spieltBotGmBerglund = false
VAR ausgangHerausfordererGmBerglund = ""
VAR siegeHerausfordererGmBerglund = 0
VAR partienHerausfordererGmBerglund = 0
VAR remisHerausfordererGmBerglund = 0
VAR getroffenBotWimOkafor = false
VAR spieltBotWimOkafor = false
VAR ausgangHerausfordererWimOkafor = ""
VAR siegeHerausfordererWimOkafor = 0
VAR partienHerausfordererWimOkafor = 0
VAR remisHerausfordererWimOkafor = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Mats

=== bot_mats ===
{
- spieltBotMats: -> bot_mats_nachher
- not getroffenBotMats: -> bot_mats_erst
- else: -> bot_mats_wieder
}

=== bot_mats_erst ===
~ getroffenBotMats = true
Ein junger Mann mit oranger Basecap und gelbem T-Shirt reibt sich die Augen und schraubt eine Thermoskanne auf. #sprecher:erzaehler
Mats. Ich halte hier nachts Wache, damit Abe schlafen kann. Einer muss aufs Licht achten. #sprecher:botMats #stimmung:laechelt
Auf dem Brett mache ich es genauso: jede Figur gedeckt, jeder Bauer bewacht. Dann kann nichts passieren. #sprecher:botMats #stimmung:laechelt
Gelernt hab ich das in langen Wachen. Wer wach bleibt, während andere schlafen, sieht jede Lücke. #sprecher:botMats #stimmung:laechelt
-> bot_mats_rat ->
-> bot_mats_angebot

=== bot_mats_wieder ===
Noch wach? Ich auch. Eine Partie hält die Augen offen. #sprecher:botMats #stimmung:laechelt
{siegeHerausfordererMats == 0: -> bot_mats_rat ->}
-> bot_mats_angebot

=== bot_mats_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er deckt alles und wartet. Wer nur wartet, rechnet nicht mit einem Plan. Mach einen und zieh ihn durch. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Wächter wie die Männer auf den Leuchttürmen meiner Zeit. Er lässt nichts hängen; bring ihn mit Geduld aus der Ruhe. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Jede seiner Figuren ist bewacht wie ein Hafen bei Nacht. Mit einem schnellen Angriff kommst du da nicht hinein. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_mats_angebot ===
+ [„Spielen wir.“]
    -> bot_mats_partie
+ [„Nicht jetzt.“]
    Dann schaue ich wieder nach dem Licht. #sprecher:botMats #stimmung:neutral
    -> END

=== bot_mats_partie ===
~ spieltBotMats = true
~ ausgangHerausfordererMats = ""
~ beginnePartie("herausforderer.mats")
-> END

=== bot_mats_nachher ===
~ spieltBotMats = false
{
- ausgangHerausfordererMats == "sieg":
    {
    - siegeHerausfordererMats >= 3:
        Du findest jede Lücke. Abe sagt, das spricht für dich, nicht gegen mich. #sprecher:botMats #stimmung:laechelt
    - siegeHerausfordererMats == 2:
        Zweimal durchgerutscht. Ich muss meine Wache besser einteilen. #sprecher:botMats #stimmung:ueberrascht
    - else:
        Da ist mir eine Figur ohne Deckung durchgerutscht. Das passiert mir sonst nie. #sprecher:botMats #stimmung:ueberrascht
    }
- ausgangHerausfordererMats == "niederlage":
    {
    - partienHerausfordererMats >= siegeHerausfordererMats + remisHerausfordererMats + 2:
        Wieder alles gedeckt. Die Nacht ist ruhig geblieben. #sprecher:botMats #stimmung:lacht
    - else:
        Alles gedeckt, nichts verloren. So mag ich das. #sprecher:botMats #stimmung:lacht
    }
- ausgangHerausfordererMats == "remis":
    {remisHerausfordererMats >= 2:Schon wieder remis. Zwei Wächter, kein Einbruch.|Remis. Zwei Wächter, kein Einbruch.} #sprecher:botMats #stimmung:laechelt
- else:
    Dann schaue ich wieder nach dem Licht. #sprecher:botMats #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_mats_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Opa Walter

=== bot_opa_walter ===
{
- spieltBotOpaWalter: -> bot_opa_walter_nachher
- not getroffenBotOpaWalter: -> bot_opa_walter_erst
- else: -> bot_opa_walter_wieder
}

=== bot_opa_walter_erst ===
~ getroffenBotOpaWalter = true
Ein alter Mann mit weißem Bart und Brille tritt ungeduldig von einem Fuß auf den anderen. #sprecher:erzaehler
Walter! Opa Walter für alle, die schnell genug fragen. Ich ziehe, bevor du ausgeatmet hast. #sprecher:botOpaWalter #stimmung:laechelt
Ich bin zur Luftkur hier oben in den Bergen. Meine Ilse hütet derweil unser Stadthaus in Capital Arena. #sprecher:botOpaWalter #stimmung:laechelt
Sie sucht seit sechzig Jahren den schönen Zug. Ich finde den schnellen. #sprecher:botOpaWalter #stimmung:laechelt
Zu Hause spielen wir jeden Tag eine Partie, jetzt ziehen wir per Brief. Meistens gewinne ich. Sie sagt, ihre Züge seien schöner. Stimmt sogar. #sprecher:botOpaWalter #stimmung:laechelt
Fehler mache ich kaum. Nur wenn ich zu sehr hetze, dann wackelt es. #sprecher:botOpaWalter #stimmung:laechelt
-> bot_opa_walter_rat ->
-> bot_opa_walter_angebot

=== bot_opa_walter_wieder ===
Schnell, schnell, noch eine? Die Bergluft macht mich nur noch flinker. #sprecher:botOpaWalter #stimmung:laechelt
{siegeHerausfordererOpaWalter == 0: -> bot_opa_walter_rat ->}
-> bot_opa_walter_angebot

=== bot_opa_walter_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hetzt. Lass dir Zeit und stell ihm ruhige Fragen; er beantwortet sie zu schnell. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Flink wie ein Telegrafist und fast so genau. Spiel ruhig und lange; in der Eile übersieht er etwas. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet schneller als ein Kontor voller Buchhalter. Heute holst du ihn nicht ein, aber du siehst, was Tempo heißt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_opa_walter_angebot ===
+ [„Spielen wir.“]
    -> bot_opa_walter_partie
+ [„Nicht jetzt.“]
    Dann eben nicht. Ich hab noch was vor. #sprecher:botOpaWalter #stimmung:neutral
    -> END

=== bot_opa_walter_partie ===
~ spieltBotOpaWalter = true
~ ausgangHerausfordererOpaWalter = ""
~ beginnePartie("herausforderer.opaWalter")
-> END

=== bot_opa_walter_nachher ===
~ spieltBotOpaWalter = false
{
- ausgangHerausfordererOpaWalter == "sieg":
    {
    - siegeHerausfordererOpaWalter >= 3:
        Du bist schneller als ich. Das hat noch keiner geschafft, nicht mal der Wind. #sprecher:botOpaWalter #stimmung:laechelt
    - siegeHerausfordererOpaWalter == 2:
        Schon wieder zu schnell! Ilse bekommt einen langen Brief. #sprecher:botOpaWalter #stimmung:ueberrascht
    - else:
        Zu schnell gewesen! Ilse wird lachen, wenn ich ihr das erzähle. #sprecher:botOpaWalter #stimmung:ueberrascht
    }
- ausgangHerausfordererOpaWalter == "niederlage":
    {
    - partienHerausfordererOpaWalter >= siegeHerausfordererOpaWalter + remisHerausfordererOpaWalter + 2:
        Zack, schon wieder! Das schreibe ich Ilse gleich heute. #sprecher:botOpaWalter #stimmung:lacht
    - else:
        Zack, fertig! Kaum ausgeatmet, was? #sprecher:botOpaWalter #stimmung:lacht
    }
- ausgangHerausfordererOpaWalter == "remis":
    {remisHerausfordererOpaWalter >= 2:Schon wieder remis. Da hätte Ilse den schönen Zug gefunden.|Remis. Da hätte Ilse den schönen Zug gefunden.} #sprecher:botOpaWalter #stimmung:laechelt
- else:
    Dann eben nicht. Ich hab noch was vor. #sprecher:botOpaWalter #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_opa_walter_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- FM Duarte

=== bot_fm_duarte ===
{
- spieltBotFmDuarte: -> bot_fm_duarte_nachher
- not getroffenBotFmDuarte: -> bot_fm_duarte_erst
- else: -> bot_fm_duarte_wieder
}

=== bot_fm_duarte_erst ===
~ getroffenBotFmDuarte = true
Ein Mann im lila Pullover streckt sich und lässt die Schultern kreisen. #sprecher:erzaehler
Duarte. Bei Alarm sitze ich in vierzig Sekunden im Wagen. Am Brett bin ich genauso schnell beim König. #sprecher:botFmDuarte #stimmung:laechelt
Ich greife ihn an, wo immer ich ihn finde. Aufräumen kann man hinterher. #sprecher:botFmDuarte #stimmung:laechelt
Den Meistertitel hab ich mir zwischen zwei Einsätzen erspielt. Die Kollegen haben vom Wagen aus zugeschaut. #sprecher:botFmDuarte #stimmung:laechelt
-> bot_fm_duarte_rat ->
-> bot_fm_duarte_angebot

=== bot_fm_duarte_wieder ===
Die Kollegen sind noch draußen. Zeit für eine Partie? #sprecher:botFmDuarte #stimmung:laechelt
{siegeHerausfordererFmDuarte == 0: -> bot_fm_duarte_rat ->}
-> bot_fm_duarte_angebot

=== bot_fm_duarte_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er stürmt immer los, wie bei einem Alarm. Halte deinen König gut geschützt, dann rennt er sich fest. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Feuerwehrmann am Brett: Er rennt dorthin, wo es brennt. Lass es bei dir gar nicht erst brennen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Wo er hinkommt, brennt es lichterloh. Heute wird es heiß, und du hast noch keinen Eimer dafür. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_fm_duarte_angebot ===
+ [„Spielen wir.“]
    -> bot_fm_duarte_partie
+ [„Nicht jetzt.“]
    Gut. Ich halte mich bereit. #sprecher:botFmDuarte #stimmung:neutral
    -> END

=== bot_fm_duarte_partie ===
~ spieltBotFmDuarte = true
~ ausgangHerausfordererFmDuarte = ""
~ beginnePartie("herausforderer.fmDuarte")
-> END

=== bot_fm_duarte_nachher ===
~ spieltBotFmDuarte = false
{
- ausgangHerausfordererFmDuarte == "sieg":
    {
    - siegeHerausfordererFmDuarte >= 3:
        Ich sollte dich fürs Team anwerben. Ruhige Hände braucht man immer. #sprecher:botFmDuarte #stimmung:laechelt
    - siegeHerausfordererFmDuarte == 2:
        Wieder gelöscht. Du wirst gefährlich. #sprecher:botFmDuarte #stimmung:ueberrascht
    - else:
        Den Brand hast du gelöscht. Respekt. #sprecher:botFmDuarte #stimmung:ueberrascht
    }
- ausgangHerausfordererFmDuarte == "niederlage":
    {
    - partienHerausfordererFmDuarte >= siegeHerausfordererFmDuarte + remisHerausfordererFmDuarte + 2:
        Wieder zuerst am König. Aber knapp. #sprecher:botFmDuarte #stimmung:lacht
    - else:
        {endeHerausfordererFmDuarte == "matt":Alarm, Angriff, Matt. Wie gemalt.|Alarm, Angriff, gewonnen. Wie gemalt.} #sprecher:botFmDuarte #stimmung:lacht
    }
- ausgangHerausfordererFmDuarte == "remis":
    {remisHerausfordererFmDuarte >= 2:Schon wieder remis. Feuer aus, keiner verletzt.|Remis. Feuer aus, keiner verletzt.} #sprecher:botFmDuarte #stimmung:laechelt
- else:
    Gut. Ich halte mich bereit. #sprecher:botFmDuarte #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_fm_duarte_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- GM Ivanova

=== bot_gm_ivanova ===
{
- spieltBotGmIvanova: -> bot_gm_ivanova_nachher
- not getroffenBotGmIvanova: -> bot_gm_ivanova_erst
- else: -> bot_gm_ivanova_wieder
}

=== bot_gm_ivanova_erst ===
~ getroffenBotGmIvanova = true
Eine blonde Frau im dunklen Blazer schließt ein Buch und behält den Finger als Lesezeichen darin. #sprecher:erzaehler
Ivanova. Ich tausche ab, bis nur noch das Wesentliche übrig ist. #sprecher:botGmIvanova #stimmung:laechelt
Im Endspiel gibt es keine Ausreden mehr. Jeder Zug ist richtig oder falsch. #sprecher:botGmIvanova #stimmung:laechelt
Meine Lehrerin ließ mich ein Jahr lang nur Endspiele spielen. Ich war zwölf und habe sie dafür gehasst. Heute danke ich ihr. #sprecher:botGmIvanova #stimmung:laechelt
-> bot_gm_ivanova_rat ->
-> bot_gm_ivanova_angebot

=== bot_gm_ivanova_wieder ===
Noch ein Endspiel? Ich habe Zeit. #sprecher:botGmIvanova #stimmung:laechelt
{siegeHerausfordererGmIvanova == 0: -> bot_gm_ivanova_rat ->}
-> bot_gm_ivanova_angebot

=== bot_gm_ivanova_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie will alles abtauschen. Behalte deine Figuren und such die Entscheidung früh. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie räumt das Brett ab wie ein Kellner den Tisch nach dem Festessen. Such die Entscheidung, bevor nur noch die Könige übrig sind. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie vereinfacht wie ein Rechenmeister: Am Ende bleibt eine Zahl, und die stimmt immer. Heute steht dein Matt darunter. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_ivanova_angebot ===
+ [„Spielen wir.“]
    -> bot_gm_ivanova_partie
+ [„Nicht jetzt.“]
    Dann lese ich weiter. #sprecher:botGmIvanova #stimmung:neutral
    -> END

=== bot_gm_ivanova_partie ===
~ spieltBotGmIvanova = true
~ ausgangHerausfordererGmIvanova = ""
~ beginnePartie("herausforderer.gmIvanova")
-> END

=== bot_gm_ivanova_nachher ===
~ spieltBotGmIvanova = false
{
- ausgangHerausfordererGmIvanova == "sieg":
    {
    - siegeHerausfordererGmIvanova >= 3:
        Meine Lehrerin hätte dich gemocht. Das ist das höchste Lob, das ich kenne. #sprecher:botGmIvanova #stimmung:laechelt
    - siegeHerausfordererGmIvanova == 2:
        Zweimal. Du hast verstanden, worum es geht. #sprecher:botGmIvanova #stimmung:ueberrascht
    - else:
        Du hast die Entscheidung früh gesucht und gefunden. Gut. #sprecher:botGmIvanova #stimmung:ueberrascht
    }
- ausgangHerausfordererGmIvanova == "niederlage":
    {
    - partienHerausfordererGmIvanova >= siegeHerausfordererGmIvanova + remisHerausfordererGmIvanova + 2:
        Wieder das Endspiel. Lerne es, dann sehen wir weiter. #sprecher:botGmIvanova #stimmung:lacht
    - else:
        Vereinfacht, dann entschieden. Wie in meinen Büchern. #sprecher:botGmIvanova #stimmung:lacht
    }
- ausgangHerausfordererGmIvanova == "remis":
    {remisHerausfordererGmIvanova >= 2:Schon wieder remis. Das Endspiel war ausgeglichen. Korrekt.|Remis. Das Endspiel war ausgeglichen. Korrekt.} #sprecher:botGmIvanova #stimmung:laechelt
- else:
    Dann lese ich weiter. #sprecher:botGmIvanova #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_gm_ivanova_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- IM Kraft

=== bot_im_kraft ===
{
- spieltBotImKraft: -> bot_im_kraft_nachher
- not getroffenBotImKraft: -> bot_im_kraft_erst
- else: -> bot_im_kraft_wieder
}

=== bot_im_kraft_erst ===
~ getroffenBotImKraft = true
Ein Mann mit Ärmelschonern schiebt sich die Brille auf die Nasenspitze. #sprecher:erzaehler
Kraft. Internationaler Meister, im Beruf Beamter bei der Post. #sprecher:botImKraft #stimmung:laechelt
Ich spiele nach der Theorie, Zug für Zug, wie ein Brief seinen Weg geht. Kein Umweg, kein Stempel zu viel. #sprecher:botImKraft #stimmung:laechelt
Dann warte ich. Irgendwann versucht jeder etwas. Dann rechne ich nach. #sprecher:botImKraft #stimmung:laechelt
-> bot_im_kraft_rat ->
-> bot_im_kraft_angebot

=== bot_im_kraft_wieder ===
Wieder da? Ich habe nachgerechnet. Noch eine? #sprecher:botImKraft #stimmung:laechelt
{siegeHerausfordererImKraft == 0: -> bot_im_kraft_rat ->}
-> bot_im_kraft_angebot

=== bot_im_kraft_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er wartet auf deinen Fehler. Mach keinen und warte mit. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Beamter wie die Schreiber im Kontor: alles nach Vorschrift. Versuch nichts Wildes, genau darauf wartet er. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet genauer als jede Waage. Was du heute versuchst, hat er längst abgestempelt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_kraft_angebot ===
+ [„Spielen wir.“]
    -> bot_im_kraft_partie
+ [„Nicht jetzt.“]
    Bitte. Der Nächste. #sprecher:botImKraft #stimmung:neutral
    -> END

=== bot_im_kraft_partie ===
~ spieltBotImKraft = true
~ ausgangHerausfordererImKraft = ""
~ beginnePartie("herausforderer.imKraft")
-> END

=== bot_im_kraft_nachher ===
~ spieltBotImKraft = false
{
- ausgangHerausfordererImKraft == "sieg":
    {
    - siegeHerausfordererImKraft >= 3:
        Die Akte wird dick. Ich gratuliere, ganz amtlich. #sprecher:botImKraft #stimmung:laechelt
    - siegeHerausfordererImKraft == 2:
        Zweiter Eingang. Ich lege eine Akte an. #sprecher:botImKraft #stimmung:ueberrascht
    - else:
        Das war nicht vorgesehen. Ich trage es ein. #sprecher:botImKraft #stimmung:ueberrascht
    }
- ausgangHerausfordererImKraft == "niederlage":
    {
    - partienHerausfordererImKraft >= siegeHerausfordererImKraft + remisHerausfordererImKraft + 2:
        Wieder zugestellt. Die Post kommt immer an. #sprecher:botImKraft #stimmung:lacht
    - else:
        Angenommen, geprüft, zugestellt. #sprecher:botImKraft #stimmung:lacht
    }
- ausgangHerausfordererImKraft == "remis":
    {remisHerausfordererImKraft >= 2:Schon wieder remis. Ordnungsgemäß.|Remis. Ordnungsgemäß.} #sprecher:botImKraft #stimmung:laechelt
- else:
    Bitte. Der Nächste. #sprecher:botImKraft #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_im_kraft_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Hoffmann

=== bot_frau_hoffmann ===
{
- spieltBotFrauHoffmann: -> bot_frau_hoffmann_nachher
- not getroffenBotFrauHoffmann: -> bot_frau_hoffmann_erst
- else: -> bot_frau_hoffmann_wieder
}

=== bot_frau_hoffmann_erst ===
~ getroffenBotFrauHoffmann = true
Eine Frau in lila Bluse stemmt die Hände in die Hüften. #sprecher:erzaehler
{amplatz:Hoffmann, mir gehört der Laden. Kaffee gibt's gleich, Schach sofort.|Hoffmann, mir gehört das Café in der Stadt. Kaffee gibt's dort, Schach sofort.} #sprecher:botFrauHoffmann #stimmung:laechelt
Mein König bleibt, wo er ist. Alles andere geht nach vorn, die Dame vorneweg, sobald der Weg frei ist. #sprecher:botFrauHoffmann #stimmung:laechelt
Als junges Ding hab ich in einem Kaffeehaus bedient. Die Herren dort spielten den ganzen Tag. Irgendwann hab ich mitgespielt und sie alle abgeräumt. #sprecher:botFrauHoffmann #stimmung:laechelt
-> bot_frau_hoffmann_rat ->
-> bot_frau_hoffmann_angebot

=== bot_frau_hoffmann_wieder ===
Na, Lust auf eine zweite Tasse? Oder auf eine zweite Partie? #sprecher:botFrauHoffmann #stimmung:laechelt
{siegeHerausfordererFrauHoffmann == 0: -> bot_frau_hoffmann_rat ->}
-> bot_frau_hoffmann_angebot

=== bot_frau_hoffmann_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihr König steht ohne Schutz. Halte deine Figuren beisammen und schlag zurück, wenn sie zu weit kommt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie stürmt mit allem, wie die Kellnerinnen im Kaffeehaus beim großen Andrang. Übersteh den Ansturm, dann steht ihr König ganz allein. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie rechnet ihren Ansturm so genau wie eine Kassiererin das Wechselgeld. Gegen diesen Wirbel hast du heute keinen Schirm. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_hoffmann_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_hoffmann_partie
+ [„Nicht jetzt.“]
    Dann eben Kaffee. #sprecher:botFrauHoffmann #stimmung:neutral
    -> END

=== bot_frau_hoffmann_partie ===
~ spieltBotFrauHoffmann = true
~ ausgangHerausfordererFrauHoffmann = ""
~ beginnePartie("herausforderer.frauHoffmann")
-> END

=== bot_frau_hoffmann_nachher ===
~ spieltBotFrauHoffmann = false
{
- ausgangHerausfordererFrauHoffmann == "sieg":
    {
    - siegeHerausfordererFrauHoffmann >= 3:
        Du darfst jetzt immer umsonst trinken. Hast du dir verdient. #sprecher:botFrauHoffmann #stimmung:laechelt
    - siegeHerausfordererFrauHoffmann == 2:
        Schon wieder abgeräumt! Langsam wird der Kaffee teuer für mich. #sprecher:botFrauHoffmann #stimmung:ueberrascht
    - else:
        Hast mir alles abgeräumt. Der Kaffee geht aufs Haus. #sprecher:botFrauHoffmann #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauHoffmann == "niederlage":
    {
    - partienHerausfordererFrauHoffmann >= siegeHerausfordererFrauHoffmann + remisHerausfordererFrauHoffmann + 2:
        Wieder kassiert. Der Kaffee kostet diesmal doppelt. #sprecher:botFrauHoffmann #stimmung:lacht
    - else:
        Und abkassiert! Noch einen Kaffee dazu? #sprecher:botFrauHoffmann #stimmung:lacht
    }
- ausgangHerausfordererFrauHoffmann == "remis":
    {remisHerausfordererFrauHoffmann >= 2:Schon wieder remis. Wir teilen uns den Kuchen.|Remis. Wir teilen uns den Kuchen.} #sprecher:botFrauHoffmann #stimmung:laechelt
- else:
    Dann eben Kaffee. #sprecher:botFrauHoffmann #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_hoffmann_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- GM Berglund

=== bot_gm_berglund ===
{
- spieltBotGmBerglund: -> bot_gm_berglund_nachher
- not getroffenBotGmBerglund: -> bot_gm_berglund_erst
- else: -> bot_gm_berglund_wieder
}

=== bot_gm_berglund_erst ===
~ getroffenBotGmBerglund = true
Ein hagerer alter Mann mit weißem Haar und dunkler Brille hebt den Kopf, als hätte er schon lange Besuch erwartet. #sprecher:erzaehler
Berglund. Früher Großmeister, heute einer, der den Fröschen zuhört. #sprecher:botGmBerglund #stimmung:laechelt
Ich spiele alles: Angriff, Verteidigung, Endspiel. Ich hatte vierzig Jahre Zeit, jede Ecke des Bretts kennenzulernen. #sprecher:botGmBerglund #stimmung:laechelt
In Summit City wohnt Novak und baut immer noch seine großen Pläne. #sprecher:botGmBerglund #stimmung:laechelt
Als Jungen haben wir jede Woche gespielt, und er hat mich fast immer geschlagen. #sprecher:botGmBerglund #stimmung:laechelt
Später bin ich ihm davongezogen, aber im direkten Vergleich führt er bis heute. #sprecher:botGmBerglund #stimmung:laechelt
Das ärgert mich mehr als jede verlorene Turnierpartie. #sprecher:botGmBerglund #stimmung:laechelt
Hierher kommt fast niemand. Wer kommt, will meistens spielen. #sprecher:botGmBerglund #stimmung:laechelt
-> bot_gm_berglund_rat ->
-> bot_gm_berglund_angebot

=== bot_gm_berglund_wieder ===
Du bist wieder da. Die Frösche haben dich angekündigt. #sprecher:botGmBerglund #stimmung:laechelt
{siegeHerausfordererGmBerglund == 0: -> bot_gm_berglund_rat ->}
-> bot_gm_berglund_angebot

=== bot_gm_berglund_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er ist alt und spielt aus der Erinnerung. Bring ihn in eine Stellung, die er noch nie gesehen hat. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Meister wie die alten Herren im Kaffeehaus, die jede Partie schon einmal gespielt haben. Such Wege, die in keinem Buch stehen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er spielt, wie der Fluss fließt: ohne Eile, ohne Fehler, immer ans Ziel. Er ist der stärkste Gegner im ganzen Land. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_berglund_angebot ===
+ [„Spielen wir.“]
    -> bot_gm_berglund_partie
+ [„Nicht jetzt.“]
    Ich warte. Darin bin ich gut. #sprecher:botGmBerglund #stimmung:neutral
    -> END

=== bot_gm_berglund_partie ===
~ spieltBotGmBerglund = true
~ ausgangHerausfordererGmBerglund = ""
~ beginnePartie("herausforderer.gmBerglund")
-> END

=== bot_gm_berglund_nachher ===
~ spieltBotGmBerglund = false
{
- ausgangHerausfordererGmBerglund == "sieg":
    {
    - siegeHerausfordererGmBerglund >= 3:
        Die Frösche sind still geworden. Sie hören dir zu. #sprecher:botGmBerglund #stimmung:laechelt
    - siegeHerausfordererGmBerglund == 2:
        Ein zweites Mal. Novak würde das nicht glauben. #sprecher:botGmBerglund #stimmung:ueberrascht
    - else:
        Ah. Das war ein Zug, den ich nicht gesehen habe. Danke. #sprecher:botGmBerglund #stimmung:ueberrascht
    }
- ausgangHerausfordererGmBerglund == "niederlage":
    {
    - partienHerausfordererGmBerglund >= siegeHerausfordererGmBerglund + remisHerausfordererGmBerglund + 2:
        {zuegeHerausfordererGmBerglund >= 30:Wieder bis zum dreißigsten Zug gut. Beim nächsten Mal weiter.|Wieder gut angefangen. Beim nächsten Mal weiter.} #sprecher:botGmBerglund #stimmung:lacht
    - else:
        {zuegeHerausfordererGmBerglund >= 30:Gut gespielt bis zum dreißigsten Zug. Dann nicht mehr.|Gut angefangen. Dann nicht mehr.} #sprecher:botGmBerglund #stimmung:lacht
    }
- ausgangHerausfordererGmBerglund == "remis":
    {remisHerausfordererGmBerglund >= 2:Wieder remis gegen mich. Das schaffen nicht viele.|Remis gegen mich. Das schaffen nicht viele.} #sprecher:botGmBerglund #stimmung:laechelt
- else:
    Ich warte. Darin bin ich gut. #sprecher:botGmBerglund #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_gm_berglund_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- WIM Okafor

=== bot_wim_okafor ===
{
- spieltBotWimOkafor: -> bot_wim_okafor_nachher
- not getroffenBotWimOkafor: -> bot_wim_okafor_erst
- else: -> bot_wim_okafor_wieder
}

=== bot_wim_okafor_erst ===
~ getroffenBotWimOkafor = true
Eine Frau im roten Karohemd steht kerzengerade da und nickt knapp. #sprecher:erzaehler
Okafor, Polizeimeisterin. Am Brett trage ich den Titel WIM, Internationale Meisterin der Frauen. #sprecher:botWimOkafor #stimmung:laechelt
Meine Tante führt die Bibliothek in Cedar Creek. Mit acht Jahren kam ich in ihren Schachclub und habe jede Partie verloren. #sprecher:botWimOkafor #stimmung:laechelt
Da hab ich verteidigen gelernt. Erst wenn alles sicher ist, greife ich an. Dienst ist Dienst. #sprecher:botWimOkafor #stimmung:laechelt
-> bot_wim_okafor_rat ->
-> bot_wim_okafor_angebot

=== bot_wim_okafor_wieder ===
Wieder da? Die Personalien kenne ich schon. Eine Partie? #sprecher:botWimOkafor #stimmung:laechelt
{siegeHerausfordererWimOkafor == 0: -> bot_wim_okafor_rat ->}
-> bot_wim_okafor_angebot

=== bot_wim_okafor_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie verteidigt alles und greift spät an. Lass dir Zeit, du hast keine Eile. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Mauer wie die Festungswälle der alten Häfen. Rennst du nur dagegen, fällt sie nicht; such die eine Lücke. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Diese Mauer hat heute keine Lücke für dich. Wer hier anrennt, lernt, wie sich Stein anfühlt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_wim_okafor_angebot ===
+ [„Spielen wir.“]
    -> bot_wim_okafor_partie
+ [„Nicht jetzt.“]
    Weitermachen. #sprecher:botWimOkafor #stimmung:neutral
    -> END

=== bot_wim_okafor_partie ===
~ spieltBotWimOkafor = true
~ ausgangHerausfordererWimOkafor = ""
~ beginnePartie("herausforderer.wimOkafor")
-> END

=== bot_wim_okafor_nachher ===
~ spieltBotWimOkafor = false
{
- ausgangHerausfordererWimOkafor == "sieg":
    {
    - siegeHerausfordererWimOkafor >= 3:
        Ich melde dich meiner Tante. Sie sucht noch Leute für den Club. #sprecher:botWimOkafor #stimmung:laechelt
    - siegeHerausfordererWimOkafor == 2:
        Zum zweiten Mal durch die Mauer. Ich brauche doppelt so viele Wachen. #sprecher:botWimOkafor #stimmung:ueberrascht
    - else:
        Durch die Mauer. Meine Tante wird das nicht glauben. #sprecher:botWimOkafor #stimmung:ueberrascht
    }
- ausgangHerausfordererWimOkafor == "niederlage":
    {
    - partienHerausfordererWimOkafor >= siegeHerausfordererWimOkafor + remisHerausfordererWimOkafor + 2:
        Wieder gesichert, wieder zugegriffen. Dienst nach Vorschrift. #sprecher:botWimOkafor #stimmung:lacht
    - else:
        Alles gesichert, dann zugegriffen. Nach Vorschrift. #sprecher:botWimOkafor #stimmung:lacht
    }
- ausgangHerausfordererWimOkafor == "remis":
    {remisHerausfordererWimOkafor >= 2:Schon wieder remis. Keiner kommt durch, keiner gibt nach.|Remis. Keiner kommt durch, keiner gibt nach.} #sprecher:botWimOkafor #stimmung:laechelt
- else:
    Weitermachen. #sprecher:botWimOkafor #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_wim_okafor_partie
+ [„Gleich.“]
    -> END
