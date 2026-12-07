// Herausforderer, Gruppe 3: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 3: Herr Krause, Lina, Pia, Yusuf, Svenja, Philipp, Frau Albrecht, Ella.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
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
// beim Namen (Akt 1, Story-Bibel 5.2).

EXTERNAL beginnePartie(begegnung)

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
VAR getroffenBotHerrKrause = false
VAR spieltBotHerrKrause = false
VAR ausgangHerausfordererHerrKrause = ""
VAR siegeHerausfordererHerrKrause = 0
VAR getroffenBotLina = false
VAR spieltBotLina = false
VAR ausgangHerausfordererLina = ""
VAR siegeHerausfordererLina = 0
VAR getroffenBotPia = false
VAR spieltBotPia = false
VAR ausgangHerausfordererPia = ""
VAR siegeHerausfordererPia = 0
VAR getroffenBotYusuf = false
VAR spieltBotYusuf = false
VAR ausgangHerausfordererYusuf = ""
VAR siegeHerausfordererYusuf = 0
VAR getroffenBotSvenja = false
VAR spieltBotSvenja = false
VAR ausgangHerausfordererSvenja = ""
VAR siegeHerausfordererSvenja = 0
VAR getroffenBotPhilipp = false
VAR spieltBotPhilipp = false
VAR ausgangHerausfordererPhilipp = ""
VAR siegeHerausfordererPhilipp = 0
VAR getroffenBotFrauAlbrecht = false
VAR spieltBotFrauAlbrecht = false
VAR ausgangHerausfordererFrauAlbrecht = ""
VAR siegeHerausfordererFrauAlbrecht = 0
VAR getroffenBotElla = false
VAR spieltBotElla = false
VAR ausgangHerausfordererElla = ""
VAR siegeHerausfordererElla = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Krause

=== bot_herr_krause ===
{
- spieltBotHerrKrause: -> bot_herr_krause_nachher
- not getroffenBotHerrKrause: -> bot_herr_krause_erst
- else: -> bot_herr_krause_wieder
}

=== bot_herr_krause_erst ===
~ getroffenBotHerrKrause = true
Ein Mann mit einem Hammer am Gürtel mustert die Zäune des Hofs. #sprecher:erzaehler
Krause. Ich baue Zäune, hier auf dem Hof und auf dem Brett, nicht wie Bernd nebenan. #sprecher:botHerrKrause #stimmung:laechelt
Früh rochieren, Bauern davor, Zaun zu. Dann warten. #sprecher:botHerrKrause #stimmung:laechelt
Angreifen mag ich nicht. Beim Warten übersehe ich allerdings manchmal, was über den Zaun kommt. #sprecher:botHerrKrause #stimmung:laechelt
-> bot_herr_krause_rat ->
-> bot_herr_krause_angebot

=== bot_herr_krause_wieder ===
Neuer Zaun, höher als vorher. Willst du drüber? #sprecher:botHerrKrause #stimmung:laechelt
{siegeHerausfordererHerrKrause == 0: -> bot_herr_krause_rat ->}
-> bot_herr_krause_angebot

=== bot_herr_krause_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er baut Zäune und döst dahinter. Droh ihm etwas über den Zaun, er merkt es spät. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Hinter seinem Zaun ist er sicher, davor schläft er. Stelle ihm kleine Drohungen, eine nach der anderen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sein Zaun hält, und deine Angriffe sind noch ungestüm. Bau erst deinen eigenen Zaun. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_krause_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_krause_partie
+ [„Nicht jetzt.“]
    Gut. Ich hab zu tun. #sprecher:botHerrKrause #stimmung:neutral
    -> END

=== bot_herr_krause_partie ===
~ spieltBotHerrKrause = true
~ ausgangHerausfordererHerrKrause = ""
~ beginnePartie("herausforderer.herrKrause")
-> END

=== bot_herr_krause_nachher ===
~ spieltBotHerrKrause = false
{
- ausgangHerausfordererHerrKrause == "sieg":
    Da ist doch was über den Zaun gekommen. Muss ich höher bauen. #sprecher:botHerrKrause #stimmung:ueberrascht
- ausgangHerausfordererHerrKrause == "niederlage":
    Zaun gehalten. Und am Ende doch gewonnen. #sprecher:botHerrKrause #stimmung:lacht
- ausgangHerausfordererHerrKrause == "remis":
    Remis. Zaun gegen Zaun. #sprecher:botHerrKrause #stimmung:laechelt
- else:
    Gut. Ich hab zu tun. #sprecher:botHerrKrause #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_krause_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Lina

=== bot_lina ===
{
- spieltBotLina: -> bot_lina_nachher
- not getroffenBotLina: -> bot_lina_erst
- else: -> bot_lina_wieder
}

=== bot_lina_erst ===
~ getroffenBotLina = true
Ein Mädchen steht stramm wie ein Soldat und grüßt dich mit der Hand an der Stirn. #sprecher:erzaehler
Lina, zu Diensten! Meine Bauern marschieren nach vorn. Immer. #sprecher:botLina #stimmung:laechelt
Rochade? Ach was. Mein König bleibt in der Mitte und schaut zu. #sprecher:botLina #stimmung:laechelt
Er wundert sich manchmal. Mein Vater Rolf hinten im Wald auch. #sprecher:botLina #stimmung:laechelt
-> bot_lina_rat ->
-> bot_lina_angebot

=== bot_lina_wieder ===
Die Bauern stehen wieder bereit. Antreten? #sprecher:botLina #stimmung:laechelt
{siegeHerausfordererLina == 0: -> bot_lina_rat ->}
-> bot_lina_angebot

=== bot_lina_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihr König steht in der Mitte wie ein Wegweiser im Sturm. Öffne die Linien, und er fällt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ihre Bauern marschieren, ihr König wartet ungeschützt. Rochiere selbst und öffne dann die Mitte. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihr Marsch ist wild, und wildes Spiel bringt dich noch durcheinander. Bring erst deinen König in Sicherheit. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_lina_angebot ===
+ [„Spielen wir.“]
    -> bot_lina_partie
+ [„Nicht jetzt.“]
    Dann marschiere ich allein weiter. #sprecher:botLina #stimmung:neutral
    -> END

=== bot_lina_partie ===
~ spieltBotLina = true
~ ausgangHerausfordererLina = ""
~ beginnePartie("herausforderer.lina")
-> END

=== bot_lina_nachher ===
~ spieltBotLina = false
{
- ausgangHerausfordererLina == "sieg":
    Mein König hat sich gewundert. Diesmal zu Recht. #sprecher:botLina #stimmung:ueberrascht
- ausgangHerausfordererLina == "niederlage":
    Durchmarsch! Die Bauern sind angekommen! #sprecher:botLina #stimmung:lacht
- ausgangHerausfordererLina == "remis":
    Remis. Die Bauern machen Rast. #sprecher:botLina #stimmung:laechelt
- else:
    Dann marschiere ich allein weiter. #sprecher:botLina #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_lina_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Pia

=== bot_pia ===
{
- spieltBotPia: -> bot_pia_nachher
- not getroffenBotPia: -> bot_pia_erst
- else: -> bot_pia_wieder
}

=== bot_pia_erst ===
~ getroffenBotPia = true
Eine junge Frau dreht eine Schachdame zwischen den Fingern wie einen Glücksbringer. #sprecher:erzaehler
Ich bin Pia. Das ist meine Dame. Sie ist die Beste auf dem Brett, und sie weiß es. #sprecher:botPia #stimmung:laechelt
Sobald der Weg frei ist, greift sie an. Bumm. #sprecher:botPia #stimmung:laechelt
Jakob will sie immer abtauschen. Und wenn jemand sie wegjagt, weiß ich nicht mehr, was ich wollte. #sprecher:botPia #stimmung:laechelt
-> bot_pia_rat ->
-> bot_pia_angebot

=== bot_pia_wieder ===
Meine Dame hat sich erholt. Noch eine? #sprecher:botPia #stimmung:laechelt
{siegeHerausfordererPia == 0: -> bot_pia_rat ->}
-> bot_pia_angebot

=== bot_pia_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihre Dame ist ihr einziger Plan. Jage sie mit Tempo, dann gehört die Partie dir. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie hat eine Dame als Leibwache. Vertreibe sie mit Zügen, die etwas bringen, dann steht Pia ohne Plan da. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Dame ist schnell und stark. Lass nichts offen, was sie in einem Zug erreichen kann. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_pia_angebot ===
+ [„Spielen wir.“]
    -> bot_pia_partie
+ [„Nicht jetzt.“]
    Okay. Meine Dame wartet. #sprecher:botPia #stimmung:neutral
    -> END

=== bot_pia_partie ===
~ spieltBotPia = true
~ ausgangHerausfordererPia = ""
~ beginnePartie("herausforderer.pia")
-> END

=== bot_pia_nachher ===
~ spieltBotPia = false
{
- ausgangHerausfordererPia == "sieg":
    Du hast meine Dame herumgescheucht. Das fand sie gar nicht gut. #sprecher:botPia #stimmung:ueberrascht
- ausgangHerausfordererPia == "niederlage":
    Bumm! Ich hab doch gesagt, sie ist die Beste. #sprecher:botPia #stimmung:lacht
- ausgangHerausfordererPia == "remis":
    Remis. Meine Dame braucht eine Pause. #sprecher:botPia #stimmung:laechelt
- else:
    Okay. Meine Dame wartet. #sprecher:botPia #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_pia_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Yusuf

=== bot_yusuf ===
{
- spieltBotYusuf: -> bot_yusuf_nachher
- not getroffenBotYusuf: -> bot_yusuf_erst
- else: -> bot_yusuf_wieder
}

=== bot_yusuf_erst ===
~ getroffenBotYusuf = true
Ein junger Mann wirft Kiesel in den Kanal und zählt die Ringe. #sprecher:erzaehler
Hey. Yusuf. Ich rechne gern kurz und schnell. Zwei Züge, drei Züge, zack. #sprecher:botYusuf #stimmung:laechelt
Wenn ich eine Kombination sehe, spiele ich sie sofort. Meine Cousine Derya auch, nur kürzer. #sprecher:botYusuf #stimmung:laechelt
Bauernstruktur? Endspiel? Langweilig. Ich will, dass es knallt. #sprecher:botYusuf #stimmung:laechelt
-> bot_yusuf_rat ->
-> bot_yusuf_angebot

=== bot_yusuf_wieder ===
Noch eine? Ich hab Lust auf Knall. #sprecher:botYusuf #stimmung:laechelt
{siegeHerausfordererYusuf == 0: -> bot_yusuf_rat ->}
-> bot_yusuf_angebot

=== bot_yusuf_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er rechnet kurz, nicht weit. Halte die Stellung ruhig, dann findet er nichts, was knallt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Flink im Kopf und ungeduldig. Tausche ab und führe ihn ins Endspiel, dort langweilt er sich. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er sieht kurze Kombinationen schneller als du. Frag vor jedem Zug, was hängt. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_yusuf_angebot ===
+ [„Spielen wir.“]
    -> bot_yusuf_partie
+ [„Nicht jetzt.“]
    Dann werf ich weiter Kiesel. #sprecher:botYusuf #stimmung:neutral
    -> END

=== bot_yusuf_partie ===
~ spieltBotYusuf = true
~ ausgangHerausfordererYusuf = ""
~ beginnePartie("herausforderer.yusuf")
-> END

=== bot_yusuf_nachher ===
~ spieltBotYusuf = false
{
- ausgangHerausfordererYusuf == "sieg":
    Keine Kombination gefunden. Du hast alles zugemacht. #sprecher:botYusuf #stimmung:ueberrascht
- ausgangHerausfordererYusuf == "niederlage":
    Zack! Drei Züge, und weg war deine Dame. #sprecher:botYusuf #stimmung:lacht
- ausgangHerausfordererYusuf == "remis":
    Remis? Ohne Knall? Schade. #sprecher:botYusuf #stimmung:laechelt
- else:
    Dann werf ich weiter Kiesel. #sprecher:botYusuf #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_yusuf_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Svenja

=== bot_svenja ===
{
- spieltBotSvenja: -> bot_svenja_nachher
- not getroffenBotSvenja: -> bot_svenja_erst
- else: -> bot_svenja_wieder
}

=== bot_svenja_erst ===
~ getroffenBotSvenja = true
Eine junge Frau schaut auf den Kahn im Kanal und lächelt, als hätte sie eine Idee. #sprecher:erzaehler
Hi. Svenja. Ich träume gerade vom großen Opfer. #sprecher:botSvenja #stimmung:laechelt
Turm weg, Dame weg, und am Ende Matt mit dem Springer. Das ist mein Traum. #sprecher:botSvenja #stimmung:laechelt
Mein Bruder Philipp zählt Münzen, ich zähle Träume. Meistens fehlt mir am Ende ein Zug. #sprecher:botSvenja #stimmung:laechelt
-> bot_svenja_rat ->
-> bot_svenja_angebot

=== bot_svenja_wieder ===
Ich hab ein neues Opfer geträumt. Spielst du mit? #sprecher:botSvenja #stimmung:laechelt
{siegeHerausfordererSvenja == 0: -> bot_svenja_rat ->}
-> bot_svenja_angebot

=== bot_svenja_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Opfer ohne Rechnung ist ein Brief ohne Anschrift. Nimm, was sie dir schenkt, und zähle nach. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie opfert mit Herz. Nimm das Opfer an, aber zähle, ob ihr am Ende ein Zug fehlt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Opfer sind kühn, und manche sitzen. Nimm nichts, bevor du nachgezählt hast. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_svenja_angebot ===
+ [„Spielen wir.“]
    -> bot_svenja_partie
+ [„Nicht jetzt.“]
    Dann träume ich weiter. #sprecher:botSvenja #stimmung:neutral
    -> END

=== bot_svenja_partie ===
~ spieltBotSvenja = true
~ ausgangHerausfordererSvenja = ""
~ beginnePartie("herausforderer.svenja")
-> END

=== bot_svenja_nachher ===
~ spieltBotSvenja = false
{
- ausgangHerausfordererSvenja == "sieg":
    Wieder ein Zug zu wenig. Aber das Opfer war schön, oder? #sprecher:botSvenja #stimmung:ueberrascht
- ausgangHerausfordererSvenja == "niederlage":
    Es hat geklappt! Das große Opfer! Ich glaub's nicht. #sprecher:botSvenja #stimmung:lacht
- ausgangHerausfordererSvenja == "remis":
    Remis. Ein halber Traum. #sprecher:botSvenja #stimmung:laechelt
- else:
    Dann träume ich weiter. #sprecher:botSvenja #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_svenja_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Philipp

=== bot_philipp ===
{
- spieltBotPhilipp: -> bot_philipp_nachher
- not getroffenBotPhilipp: -> bot_philipp_erst
- else: -> bot_philipp_wieder
}

=== bot_philipp_erst ===
~ getroffenBotPhilipp = true
Ein junger Mann in Weste zählt Münzen von einer Hand in die andere. #sprecher:erzaehler
Philipp, angenehm. Ich verwalte das Schleusengeld. Jede Münze zählt. #sprecher:botPhilipp #stimmung:laechelt
Beim Schach ist es genauso. Ein Bauer ist eine Münze. Wer mehr hat, ist reicher. #sprecher:botPhilipp #stimmung:laechelt
Meine Schwester Svenja verschenkt Figuren, ich nie. Einen geschenkten Bauern lehne ich nie ab. #sprecher:botPhilipp #stimmung:laechelt
-> bot_philipp_rat ->
-> bot_philipp_angebot

=== bot_philipp_wieder ===
Neue Partie, neue Rechnung? #sprecher:botPhilipp #stimmung:laechelt
{siegeHerausfordererPhilipp == 0: -> bot_philipp_rat ->}
-> bot_philipp_angebot

=== bot_philipp_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er zählt Bauern wie ein Krämer. Schenk ihm einen, der vergiftet ist, und er beißt hinein. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er nimmt jeden geschenkten Bauern. Biete ihm nur Geschenke an, die dir Zeit oder Angriff bringen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet Material genauer als du. Verliere keinen Bauern ohne Grund, er gibt ihn nie zurück. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_philipp_angebot ===
+ [„Spielen wir.“]
    -> bot_philipp_partie
+ [„Nicht jetzt.“]
    Gut. Ich zähle weiter. #sprecher:botPhilipp #stimmung:neutral
    -> END

=== bot_philipp_partie ===
~ spieltBotPhilipp = true
~ ausgangHerausfordererPhilipp = ""
~ beginnePartie("herausforderer.philipp")
-> END

=== bot_philipp_nachher ===
~ spieltBotPhilipp = false
{
- ausgangHerausfordererPhilipp == "sieg":
    Ich hatte mehr Bauern. Und trotzdem verloren. Das passt in keine Kasse. #sprecher:botPhilipp #stimmung:ueberrascht
- ausgangHerausfordererPhilipp == "niederlage":
    Bilanz: ein Bauer mehr, eine Partie gewonnen. Ordentlich. #sprecher:botPhilipp #stimmung:lacht
- ausgangHerausfordererPhilipp == "remis":
    Remis. Ausgeglichene Bilanz. #sprecher:botPhilipp #stimmung:laechelt
- else:
    Gut. Ich zähle weiter. #sprecher:botPhilipp #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_philipp_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Albrecht

=== bot_frau_albrecht ===
{
- spieltBotFrauAlbrecht: -> bot_frau_albrecht_nachher
- not getroffenBotFrauAlbrecht: -> bot_frau_albrecht_erst
- else: -> bot_frau_albrecht_wieder
}

=== bot_frau_albrecht_erst ===
~ getroffenBotFrauAlbrecht = true
Eine Dame mit Hut und Handschuhen betrachtet den Pavillon, als wäre er ein Gemälde. #sprecher:erzaehler
Albrecht, angenehm. Ist er nicht hübsch, der Pavillon? #sprecher:botFrauAlbrecht #stimmung:laechelt
Beim Schach suche ich auch das Hübsche. Den Zug, der nach etwas aussieht. #sprecher:botFrauAlbrecht #stimmung:laechelt
Der einfache Zug wäre oft besser gewesen, sagt meine Schülerin Ella. Aber er ist so einfach. #sprecher:botFrauAlbrecht #stimmung:laechelt
-> bot_frau_albrecht_rat ->
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_wieder ===
Eine Partie, wenn du magst? Ich verspreche hübsche Züge. #sprecher:botFrauAlbrecht #stimmung:laechelt
{siegeHerausfordererFrauAlbrecht == 0: -> bot_frau_albrecht_rat ->}
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Endlich jemand mit Geschmack. Leider wählt sie das Schöne, wo das Schlichte siegt. Spiel du schlicht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie spielt elegant wie auf einem Ball. Bleib bei den einfachen Zügen, die Eleganz kostet sie Zeit. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre eleganten Züge sind gefährlicher als deine schlichten, fürchte ich. Prüfe sie trotzdem, manche sind nur Schmuck. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_albrecht_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_albrecht_partie
+ [„Nicht jetzt.“]
    Dann betrachte ich weiter den Pavillon. #sprecher:botFrauAlbrecht #stimmung:neutral
    -> END

=== bot_frau_albrecht_partie ===
~ spieltBotFrauAlbrecht = true
~ ausgangHerausfordererFrauAlbrecht = ""
~ beginnePartie("herausforderer.frauAlbrecht")
-> END

=== bot_frau_albrecht_nachher ===
~ spieltBotFrauAlbrecht = false
{
- ausgangHerausfordererFrauAlbrecht == "sieg":
    Gut gemacht. Schlicht, aber gut. Ich bewundere das. #sprecher:botFrauAlbrecht #stimmung:ueberrascht
- ausgangHerausfordererFrauAlbrecht == "niederlage":
    Hast du meinen Läuferzug gesehen? Herrlich, nicht? #sprecher:botFrauAlbrecht #stimmung:lacht
- ausgangHerausfordererFrauAlbrecht == "remis":
    Remis. Ein hübsches Gleichgewicht. #sprecher:botFrauAlbrecht #stimmung:laechelt
- else:
    Dann betrachte ich weiter den Pavillon. #sprecher:botFrauAlbrecht #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_albrecht_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Ella

=== bot_ella ===
{
- spieltBotElla: -> bot_ella_nachher
- not getroffenBotElla: -> bot_ella_erst
- else: -> bot_ella_wieder
}

=== bot_ella_erst ===
~ getroffenBotElla = true
Eine junge Frau mit Zopf schreibt Züge in ein Heft, sauber untereinander. #sprecher:erzaehler
Ich bin Ella. Ich spiele ganz normal, ohne Tricks. #sprecher:botElla #stimmung:laechelt
Meine Trainerin Frau Albrecht sagt, ich bin ein guter Maßstab. Wer mich schlägt, ist besser geworden. #sprecher:botElla #stimmung:laechelt
Ich schreibe jede Partie auf, auch die von Jakob und Pia. Dann sieht man, wer besser wird. #sprecher:botElla #stimmung:laechelt
-> bot_ella_rat ->
-> bot_ella_angebot

=== bot_ella_wieder ===
Neue Seite im Heft. Noch eine Partie? #sprecher:botElla #stimmung:laechelt
{siegeHerausfordererElla == 0: -> bot_ella_rat ->}
-> bot_ella_angebot

=== bot_ella_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein ehrliches Maß, wie die Elle beim Schneider. Ich glaube, du bist schon darüber hinausgewachsen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein ehrliches Maß, wie die Elle beim Schneider. Heute erfährst du, wie groß du bist. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ein ehrliches Maß, wie die Elle beim Schneider. Noch reichst du nicht ganz heran. Miss dich trotzdem. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.} #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_ella_angebot ===
+ [„Spielen wir.“]
    -> bot_ella_partie
+ [„Nicht jetzt.“]
    Dann schreibe ich nichts auf. #sprecher:botElla #stimmung:neutral
    -> END

=== bot_ella_partie ===
~ spieltBotElla = true
~ ausgangHerausfordererElla = ""
~ beginnePartie("herausforderer.ella")
-> END

=== bot_ella_nachher ===
~ spieltBotElla = false
{
- ausgangHerausfordererElla == "sieg":
    Aufgeschrieben: gewonnen. Du bist besser geworden. #sprecher:botElla #stimmung:ueberrascht
- ausgangHerausfordererElla == "niederlage":
    Aufgeschrieben: verloren. Nächstes Mal vielleicht. #sprecher:botElla #stimmung:lacht
- ausgangHerausfordererElla == "remis":
    Aufgeschrieben: remis. Genau gleich gut. #sprecher:botElla #stimmung:laechelt
- else:
    Dann schreibe ich nichts auf. #sprecher:botElla #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_ella_partie
+ [„Gleich.“]
    -> END
