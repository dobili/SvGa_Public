// Herausforderer, Gruppe 1: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 1: Tom, Marie, Oma Erna, Luis, Clara, Onkel Bernd, Frau Schulz, Lotte.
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
VAR getroffenBotTom = false
VAR spieltBotTom = false
VAR ausgangHerausfordererTom = ""
VAR siegeHerausfordererTom = 0
VAR partienHerausfordererTom = 0
VAR remisHerausfordererTom = 0
VAR endeHerausfordererTom = ""
VAR getroffenBotMarie = false
VAR spieltBotMarie = false
VAR ausgangHerausfordererMarie = ""
VAR siegeHerausfordererMarie = 0
VAR partienHerausfordererMarie = 0
VAR remisHerausfordererMarie = 0
VAR getroffenBotOmaErna = false
VAR spieltBotOmaErna = false
VAR ausgangHerausfordererOmaErna = ""
VAR siegeHerausfordererOmaErna = 0
VAR partienHerausfordererOmaErna = 0
VAR remisHerausfordererOmaErna = 0
VAR getroffenBotLuis = false
VAR spieltBotLuis = false
VAR ausgangHerausfordererLuis = ""
VAR siegeHerausfordererLuis = 0
VAR partienHerausfordererLuis = 0
VAR remisHerausfordererLuis = 0
VAR getroffenBotClara = false
VAR spieltBotClara = false
VAR ausgangHerausfordererClara = ""
VAR siegeHerausfordererClara = 0
VAR partienHerausfordererClara = 0
VAR remisHerausfordererClara = 0
VAR getroffenBotOnkelBernd = false
VAR spieltBotOnkelBernd = false
VAR ausgangHerausfordererOnkelBernd = ""
VAR siegeHerausfordererOnkelBernd = 0
VAR partienHerausfordererOnkelBernd = 0
VAR remisHerausfordererOnkelBernd = 0
VAR getroffenBotFrauSchulz = false
VAR spieltBotFrauSchulz = false
VAR ausgangHerausfordererFrauSchulz = ""
VAR siegeHerausfordererFrauSchulz = 0
VAR partienHerausfordererFrauSchulz = 0
VAR remisHerausfordererFrauSchulz = 0
VAR getroffenBotLotte = false
VAR spieltBotLotte = false
VAR ausgangHerausfordererLotte = ""
VAR siegeHerausfordererLotte = 0
VAR partienHerausfordererLotte = 0
VAR remisHerausfordererLotte = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Tom

=== bot_tom ===
{
- spieltBotTom: -> bot_tom_nachher
- not getroffenBotTom: -> bot_tom_erst
- else: -> bot_tom_wieder
}

=== bot_tom_erst ===
~ getroffenBotTom = true
{amplatz:Ein Junge schaut dich an, als hätte er auf dich gewartet.|Ein Junge winkt dir zu, als hätte er schon nach dir Ausschau gehalten.} #sprecher:erzaehler
Ich bin Tom. Mein Opa Wolff hat mir Schach gezeigt, seit Montag kann ich es! #sprecher:botTom #stimmung:laechelt
Mein Plan ist ganz einfach: alle Figuren auf deinen König. Alle auf einmal. #sprecher:botTom #stimmung:laechelt
Bis jetzt hat das noch nie geklappt. Aber irgendwann klappt es. #sprecher:botTom #stimmung:laechelt
-> bot_tom_rat ->
-> bot_tom_angebot

=== bot_tom_wieder ===
Ich hab jetzt einen neuen Angriff. Er ist wie der alte, nur schneller. #sprecher:botTom #stimmung:laechelt
{siegeHerausfordererTom == 0: -> bot_tom_rat ->}
-> bot_tom_angebot

=== bot_tom_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er stürmt wie ein Reiter ohne Sattel. Schau, wo sein eigener König steht, dann hast du ihn. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Viel Mut und wenig Deckung. Halte deinen König sicher, dann läuft sich sein Angriff fest. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er wirft alles nach vorn. Wenn du selbst noch wackelst, wird es ein Sturm. Zähle seine Angreifer. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_tom_angebot ===
+ [„Spielen wir.“]
    -> bot_tom_partie
+ [„Nicht jetzt.“]
    Okay. Ich üb so lange Angriff. #sprecher:botTom #stimmung:neutral
    -> END

=== bot_tom_partie ===
~ spieltBotTom = true
~ ausgangHerausfordererTom = ""
~ beginnePartie("herausforderer.tom")
-> END

=== bot_tom_nachher ===
~ spieltBotTom = false
{
- ausgangHerausfordererTom == "sieg":
    {
    - siegeHerausfordererTom >= 3:
        Ich glaube, ich muss Opa Wolff noch mal fragen. Der weiß bestimmt, warum. #sprecher:botTom #stimmung:laechelt
    - siegeHerausfordererTom == 2:
        Schon wieder! Mein König hat sich schon wieder im Weg rumgedrückt. #sprecher:botTom #stimmung:ueberrascht
    - else:
        Schon wieder mein König! Der steht immer im Weg. #sprecher:botTom #stimmung:ueberrascht
        Noch mal? Diesmal greife ich noch schneller an. #sprecher:botTom #stimmung:ueberrascht
    }
- ausgangHerausfordererTom == "niederlage":
    {
    - partienHerausfordererTom >= siegeHerausfordererTom + remisHerausfordererTom + 2:
        Noch mal geklappt! Alle Figuren auf einmal, wie geplant! #sprecher:botTom #stimmung:lacht
    - else:
        {endeHerausfordererTom == "matt":Matt! Hast du das gesehen? Es hat geklappt!|Gewonnen! Hast du das gesehen? Es hat geklappt!} #sprecher:botTom #stimmung:lacht
    }
- ausgangHerausfordererTom == "remis":
    {remisHerausfordererTom >= 2:Noch mal unentschieden! Unentschieden? Das gibt's? Das muss ich meiner Schwester erzählen.|Unentschieden? Das gibt's? Das muss ich meiner Schwester erzählen.} #sprecher:botTom #stimmung:laechelt
- else:
    Schon vorbei? Na gut. Ich bleib hier. #sprecher:botTom #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_tom_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Marie

=== bot_marie ===
{
- spieltBotMarie: -> bot_marie_nachher
- not getroffenBotMarie: -> bot_marie_erst
- else: -> bot_marie_wieder
}

=== bot_marie_erst ===
~ getroffenBotMarie = true
{amplatz:Ein Mädchen hat ein Brett auf einer Kiste aufgebaut. Jede Figur steht genau in der Mitte ihres Feldes.|Ein Mädchen hat ein Taschenbrett auf den Knien aufgebaut. Jede Figur steht genau in der Mitte ihres Feldes.} #sprecher:erzaehler
Nicht anstoßen, bitte. Ich hab sie gerade erst gerade gestellt. #sprecher:botMarie #stimmung:laechelt
Ich bin Marie. Mein Opa Heinz sagt, Schach ist Aufräumen mit Plan. #sprecher:botMarie #stimmung:laechelt
Nur eins verstehe ich nicht: Plötzlich fehlt mir eine Figur, und ich weiß nicht, wo sie hin ist. #sprecher:botMarie #stimmung:laechelt
-> bot_marie_rat ->
-> bot_marie_angebot

=== bot_marie_wieder ===
Ich hab jetzt eine Regel: Bevor ich ziehe, schau ich, was du vorhast. Meistens vergess ich sie. #sprecher:botMarie #stimmung:laechelt
{siegeHerausfordererMarie == 0: -> bot_marie_rat ->}
-> bot_marie_angebot

=== bot_marie_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie stellt die Figuren auf wie Silberbesteck am Sonntag. Was du bedrohst, sieht sie erst, wenn es fort ist. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ordnung ist eine schöne Tugend. Aber wer nur aufräumt, sieht den Dieb nicht kommen. Droh ihr etwas. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihr Spiel ist ordentlich wie eine Kirchenbank. Frag vor jedem Zug, was hängt, sonst räumt sie dich auf. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_marie_angebot ===
+ [„Spielen wir.“]
    -> bot_marie_partie
+ [„Nicht jetzt.“]
    Dann räume ich so lange weiter auf. #sprecher:botMarie #stimmung:neutral
    -> END

=== bot_marie_partie ===
~ spieltBotMarie = true
~ ausgangHerausfordererMarie = ""
~ beginnePartie("herausforderer.marie")
-> END

=== bot_marie_nachher ===
~ spieltBotMarie = false
{
- ausgangHerausfordererMarie == "sieg":
    {
    - siegeHerausfordererMarie >= 3:
        Du räumst schneller auf als ich. Das ärgert mich ein bisschen. #sprecher:botMarie #stimmung:laechelt
    - siegeHerausfordererMarie == 2:
        Schon wieder eine Figur verschwunden. Ich räume sie wohl selbst weg. #sprecher:botMarie #stimmung:ueberrascht
    - else:
        Schon wieder weg, meine Figur. Ich glaube, beim Aufräumen muss ich auch nach vorne schauen. #sprecher:botMarie #stimmung:ueberrascht
    }
- ausgangHerausfordererMarie == "niederlage":
    {
    - partienHerausfordererMarie >= siegeHerausfordererMarie + remisHerausfordererMarie + 2:
        Noch mal gewonnen, und wieder alles ordentlich. Opa Heinz wäre stolz. #sprecher:botMarie #stimmung:lacht
    - else:
        Gewonnen! Und alles steht noch ordentlich. #sprecher:botMarie #stimmung:lacht
    }
- ausgangHerausfordererMarie == "remis":
    {remisHerausfordererMarie >= 2:Noch mal unentschieden! Unentschieden. Das ist auch ordentlich, oder?|Unentschieden. Das ist auch ordentlich, oder?} #sprecher:botMarie #stimmung:laechelt
- else:
    Wir räumen ein andermal zu Ende. #sprecher:botMarie #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_marie_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Oma Erna

=== bot_oma_erna ===
{
- spieltBotOmaErna: -> bot_oma_erna_nachher
- not getroffenBotOmaErna: -> bot_oma_erna_erst
- else: -> bot_oma_erna_wieder
}

=== bot_oma_erna_erst ===
~ getroffenBotOmaErna = true
{amplatz:Eine alte Dame steht am Teich und sieht den Enten zu.|Eine alte Dame lächelt dich an, als hätte sie Zeit für einen Plausch.} #sprecher:erzaehler
Ach, Kundschaft! Hier sagen alle Oma Erna zu mir, nicht nur meine Enkel Luis und Henry. #sprecher:botOmaErna #stimmung:laechelt
Schach hab ich auf dem Schiff gelernt, als ich jung war. Zwei Wochen übers Meer, und ein Matrose hatte ein Brett. #sprecher:botOmaErna #stimmung:laechelt
Seitdem liebe ich die Gabel. Ein Springer, zwei Opfer! Wenn ich mal eine finde, juble ich laut. Leider finde ich nicht oft eine. #sprecher:botOmaErna #stimmung:laechelt
Bauern und Endspiele? Ach, die sind mir zu langweilig. #sprecher:botOmaErna #stimmung:laechelt
-> bot_oma_erna_rat ->
-> bot_oma_erna_angebot

=== bot_oma_erna_wieder ===
Der Matrose hieß übrigens Kurt. Er hat nie gegen mich gewonnen. Willst du es versuchen? #sprecher:botOmaErna #stimmung:laechelt
{siegeHerausfordererOmaErna == 0: -> bot_oma_erna_rat ->}
-> bot_oma_erna_angebot

=== bot_oma_erna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie jubelt bei jeder Gabel und gähnt im Endspiel. Tausche ab, dann verliert sie die Geduld. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Dame vom Schiff, wie die Reisenden auf den Dampfern. Hüte deine Figuren vor ihren Springern. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Springer sind flink wie Taschendiebe am Hafen. Lässt du noch Figuren liegen, wird sie laut jubeln. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_oma_erna_angebot ===
+ [„Spielen wir.“]
    -> bot_oma_erna_partie
+ [„Nicht jetzt.“]
    Dann füttern wir eben weiter die Enten. #sprecher:botOmaErna #stimmung:neutral
    -> END

=== bot_oma_erna_partie ===
~ spieltBotOmaErna = true
~ ausgangHerausfordererOmaErna = ""
~ beginnePartie("herausforderer.omaErna")
-> END

=== bot_oma_erna_nachher ===
~ spieltBotOmaErna = false
{
- ausgangHerausfordererOmaErna == "sieg":
    {
    - siegeHerausfordererOmaErna >= 3:
        Du bist ja schlimmer als der Matrose, Kind. Der hat wenigstens immer verloren. #sprecher:botOmaErna #stimmung:laechelt
    - siegeHerausfordererOmaErna == 2:
        Schon wieder verloren! Der Matrose hätte gelacht. #sprecher:botOmaErna #stimmung:ueberrascht
    - else:
        Na so was! Da hab ich nur nach Gabeln gesucht und alles andere vergessen. #sprecher:botOmaErna #stimmung:ueberrascht
    }
- ausgangHerausfordererOmaErna == "niederlage":
    {
    - partienHerausfordererOmaErna >= siegeHerausfordererOmaErna + remisHerausfordererOmaErna + 2:
        Schon wieder gewonnen! Die Enten kommen gar nicht mehr zurück. #sprecher:botOmaErna #stimmung:lacht
    - else:
        Gewonnen! Hast du gehört, wie ich gejubelt habe? Die Enten sind weggeflattert. #sprecher:botOmaErna #stimmung:lacht
    }
- ausgangHerausfordererOmaErna == "remis":
    {remisHerausfordererOmaErna >= 2:Schon wieder remis. Das hat der Matrose damals auch immer gesagt, wenn er müde war.|Remis. Das hat der Matrose damals auch immer gesagt, wenn er müde war.} #sprecher:botOmaErna #stimmung:laechelt
- else:
    Auch gut. Die Enten freuen sich. #sprecher:botOmaErna #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_oma_erna_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Luis

=== bot_luis ===
{
- spieltBotLuis: -> bot_luis_nachher
- not getroffenBotLuis: -> bot_luis_erst
- else: -> bot_luis_wieder
}

=== bot_luis_erst ===
~ getroffenBotLuis = true
{amplatz:Ein Junge steht mitten auf der Wiese und rührt sich nicht.|Ein Junge starrt vor sich hin und rührt sich nicht.} Er denkt offenbar schon sehr lange. #sprecher:erzaehler
Psst. Ich überlege. Ach so, du willst spielen? #sprecher:botLuis #stimmung:laechelt
Ich bin Luis. Ich decke immer alles ab. Doppelt. Manchmal dreifach. #sprecher:botLuis #stimmung:laechelt
Trotzdem verliere ich Figuren. Mein Bruder Henry sagt, ich gucke hin, aber sehe nichts. #sprecher:botLuis #stimmung:laechelt
-> bot_luis_rat ->
-> bot_luis_angebot

=== bot_luis_wieder ===
Ich hab ganz neu gedeckt. Jetzt dreifach. Wollen wir? #sprecher:botLuis #stimmung:laechelt
{siegeHerausfordererLuis == 0: -> bot_luis_rat ->}
-> bot_luis_angebot

=== bot_luis_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er bewacht alles wie ein Nachtwächter mit geschlossenen Augen. Greif zweimal an, und eine Figur fällt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er zieht langsam wie eine Kutsche im Schlamm. Hab Geduld, er öffnet dir die Tür von selbst. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er ist vorsichtig, und du bist es noch nicht. Zähle Angreifer und Verteidiger, dann seid ihr gleich. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_luis_angebot ===
+ [„Spielen wir.“]
    -> bot_luis_partie
+ [„Nicht jetzt.“]
    Gut. Dann überlege ich weiter. #sprecher:botLuis #stimmung:neutral
    -> END

=== bot_luis_partie ===
~ spieltBotLuis = true
~ ausgangHerausfordererLuis = ""
~ beginnePartie("herausforderer.luis")
-> END

=== bot_luis_nachher ===
~ spieltBotLuis = false
{
- ausgangHerausfordererLuis == "sieg":
    {
    - siegeHerausfordererLuis >= 3:
        Henry sagt, ich soll aufhören zu zählen und anfangen zu sehen. Vielleicht hat er recht. #sprecher:botLuis #stimmung:laechelt
    - siegeHerausfordererLuis == 2:
        Wieder verloren. Dabei hab ich diesmal dreimal hingeguckt. #sprecher:botLuis #stimmung:ueberrascht
    - else:
        Oh. Die war doch gedeckt. Ach nein, die war nur angeschaut. #sprecher:botLuis #stimmung:ueberrascht
    }
- ausgangHerausfordererLuis == "niederlage":
    {
    - partienHerausfordererLuis >= siegeHerausfordererLuis + remisHerausfordererLuis + 2:
        Schon wieder gewonnen? Vielleicht ist Abdecken doch gut. #sprecher:botLuis #stimmung:lacht
    - else:
        Ich hab gewonnen? Ich hab ja kaum was gemacht. #sprecher:botLuis #stimmung:lacht
    }
- ausgangHerausfordererLuis == "remis":
    {remisHerausfordererLuis >= 2:Schon wieder remis. Das ist das Sicherste, was es gibt.|Remis. Das ist das Sicherste, was es gibt.} #sprecher:botLuis #stimmung:laechelt
- else:
    Gut. Dann überlege ich noch ein bisschen. #sprecher:botLuis #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_luis_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Clara

=== bot_clara ===
{
- spieltBotClara: -> bot_clara_nachher
- not getroffenBotClara: -> bot_clara_erst
- else: -> bot_clara_wieder
}

=== bot_clara_erst ===
~ getroffenBotClara = true
{amplatz:Am Straßenrand steht eine Frau mit langem weißem Haar und sieht den Weg entlang.|Eine Frau mit langem weißem Haar sitzt auf einer Bank und sieht den Weg entlang.} #sprecher:erzaehler
Hallo! Ich bin Clara. Ich wandere, und meine Dame wandert mit. #sprecher:botClara #stimmung:laechelt
Meistens geht sie schon im zweiten Zug los, raus ins Gelände. #sprecher:botClara #stimmung:laechelt
Unterwegs geht meistens was verloren. Meine Freundin Ronja am Fluss findet das leichtsinnig. #sprecher:botClara #stimmung:laechelt
-> bot_clara_rat ->
-> bot_clara_angebot

=== bot_clara_wieder ===
Ich hab eine neue Route für die Dame. Spiel gegen mich, dann siehst du sie. #sprecher:botClara #stimmung:laechelt
{siegeHerausfordererClara == 0: -> bot_clara_rat ->}
-> bot_clara_angebot

=== bot_clara_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie schickt die Dame allein auf Reisen, ohne Begleitung. Jage sie mit kleinen Figuren und gewinne Zeit. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Dame allein auf der Landstraße, ohne Kutscher. Bring deine Figuren heraus und jage sie dabei. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Die Dame ist früh unterwegs und hungrig. Lass nichts ungedeckt am Weg liegen, sonst nimmt sie es mit. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_clara_angebot ===
+ [„Spielen wir.“]
    -> bot_clara_partie
+ [„Nicht jetzt.“]
    Na gut. Wir wandern allein weiter. #sprecher:botClara #stimmung:neutral
    -> END

=== bot_clara_partie ===
~ spieltBotClara = true
~ ausgangHerausfordererClara = ""
~ beginnePartie("herausforderer.clara")
-> END

=== bot_clara_nachher ===
~ spieltBotClara = false
{
- ausgangHerausfordererClara == "sieg":
    {
    - siegeHerausfordererClara >= 3:
        Ronja würde sagen: Ich hab's dir ja gesagt. Sag ihr bitte nichts. #sprecher:botClara #stimmung:laechelt
    - siegeHerausfordererClara == 2:
        Wieder nicht zurückgekommen, meine Dame. Vielleicht wandert sie zu weit. #sprecher:botClara #stimmung:ueberrascht
    - else:
        Meine Dame ist von der Reise nicht zurückgekommen. Dabei hatte sie so viel vor. #sprecher:botClara #stimmung:ueberrascht
    }
- ausgangHerausfordererClara == "niederlage":
    {
    - partienHerausfordererClara >= siegeHerausfordererClara + remisHerausfordererClara + 2:
        Noch eine schöne Reise! Meine Dame kennt jetzt jedes Feld bei dir. #sprecher:botClara #stimmung:lacht
    - else:
        Gewonnen! Meine Dame ist bis in deine letzte Reihe gekommen. Das war die schönste Reise. #sprecher:botClara #stimmung:lacht
    }
- ausgangHerausfordererClara == "remis":
    {remisHerausfordererClara >= 2:Noch mal unentschieden! Remis? Dann ist die Dame müde und ruht sich aus.|Remis? Dann ist die Dame müde und ruht sich aus.} #sprecher:botClara #stimmung:laechelt
- else:
    Na gut. Dann wandern wir allein weiter. #sprecher:botClara #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_clara_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Onkel Bernd

=== bot_onkel_bernd ===
{
- spieltBotOnkelBernd: -> bot_onkel_bernd_nachher
- not getroffenBotOnkelBernd: -> bot_onkel_bernd_erst
- else: -> bot_onkel_bernd_wieder
}

=== bot_onkel_bernd_erst ===
~ getroffenBotOnkelBernd = true
{amplatz:Ein Mann im gelben Hemd wischt sich die Hände an der Hose ab, als er dich sieht.|Ein Mann im gelben Hemd hebt die Hand zum Gruß, als er dich sieht.} #sprecher:erzaehler
Na, Besuch! Ich bin Bernd. Die Kinder vom Hof sagen Onkel Bernd, dabei bin ich nur der Nachbar. #sprecher:botOnkelBernd #stimmung:laechelt
Ich spiele gern Endspiele. König und Bauern, ganz in Ruhe. Darum will ich abtauschen, was geht. Meist verliere ich vorher was. #sprecher:botOnkelBernd #stimmung:laechelt
Auf dem Weg verschenke ich gern mal einen Bauern. Mein Nachbar Krause sagt, ich soll lieber Zäune bauen. #sprecher:botOnkelBernd #stimmung:laechelt
-> bot_onkel_bernd_rat ->
-> bot_onkel_bernd_angebot

=== bot_onkel_bernd_wieder ===
Lust auf ein ruhiges Endspiel? Erst müssen wir allerdings eine Partie dorthin spielen. #sprecher:botOnkelBernd #stimmung:laechelt
{siegeHerausfordererOnkelBernd == 0: -> bot_onkel_bernd_rat ->}
-> bot_onkel_bernd_angebot

=== bot_onkel_bernd_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er eilt ins Endspiel wie ein Bauer zum Markt und verliert unterwegs Kürbisse vom Wagen. Sammle seine Bauern auf. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er will ins Endspiel, also gib ihm keinen Grund zum Tauschen. Halte deine Bauern beisammen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel ist er zu Hause. Wenn du dort noch unsicher bist, bleib länger im Mittelspiel. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_onkel_bernd_angebot ===
+ [„Spielen wir.“]
    -> bot_onkel_bernd_partie
+ [„Nicht jetzt.“]
    Dann eben später mal. Ich bin ja oft hier. #sprecher:botOnkelBernd #stimmung:neutral
    -> END

=== bot_onkel_bernd_partie ===
~ spieltBotOnkelBernd = true
~ ausgangHerausfordererOnkelBernd = ""
~ beginnePartie("herausforderer.onkelBernd")
-> END

=== bot_onkel_bernd_nachher ===
~ spieltBotOnkelBernd = false
{
- ausgangHerausfordererOnkelBernd == "sieg":
    {
    - siegeHerausfordererOnkelBernd >= 3:
        Krause hat recht. Ich sollte Zäune bauen. #sprecher:botOnkelBernd #stimmung:laechelt
    - siegeHerausfordererOnkelBernd == 2:
        Wieder gewonnen, du. Und ich hab wieder einen Bauern liegen lassen. #sprecher:botOnkelBernd #stimmung:ueberrascht
    - else:
        Tja. Den einen Bauern hätte ich behalten sollen. Der fehlte mir am Ende. #sprecher:botOnkelBernd #stimmung:ueberrascht
    }
- ausgangHerausfordererOnkelBernd == "niederlage":
    {
    - partienHerausfordererOnkelBernd >= siegeHerausfordererOnkelBernd + remisHerausfordererOnkelBernd + 2:
        Wieder gewonnen. Mit Geduld, wie bei den Kürbissen. #sprecher:botOnkelBernd #stimmung:lacht
    - else:
        Gewonnen. Siehst du, im Endspiel ist es wie mit Kürbissen: Man muss nur warten können. #sprecher:botOnkelBernd #stimmung:lacht
    }
- ausgangHerausfordererOnkelBernd == "remis":
    {remisHerausfordererOnkelBernd >= 2:Schon wieder remis. Ehrlich verdient, würde ich sagen.|Remis. Ehrlich verdient, würde ich sagen.} #sprecher:botOnkelBernd #stimmung:laechelt
- else:
    Kein Problem. Die Kürbisse laufen nicht weg. #sprecher:botOnkelBernd #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_onkel_bernd_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Schulz

=== bot_frau_schulz ===
{
- spieltBotFrauSchulz: -> bot_frau_schulz_nachher
- not getroffenBotFrauSchulz: -> bot_frau_schulz_erst
- else: -> bot_frau_schulz_wieder
}

=== bot_frau_schulz_erst ===
~ getroffenBotFrauSchulz = true
{amplatz:Eine Frau im Bürokostüm schaut ständig auf die Uhr. In der anderen Hand hält sie ein Taschenbrett.|Eine Frau im Bürokostüm sitzt da und schaut ständig auf die Uhr. In der anderen Hand hält sie ein Taschenbrett.} #sprecher:erzaehler
Schulz, hallo, schnell, ich hab Pause, die Wäsche läuft. Eine Partie? #sprecher:botFrauSchulz #stimmung:laechelt
Ich arbeite bei einer Versicherung. Meine Töchter Marie und Lotte spielen auch, nur langsamer. #sprecher:botFrauSchulz #stimmung:laechelt
Beim Schach bin ich auch schnell. Ich ziehe, bevor du fertig bist. Danach sehe ich, was ich übersehen hab. #sprecher:botFrauSchulz #stimmung:laechelt
-> bot_frau_schulz_rat ->
-> bot_frau_schulz_angebot

=== bot_frau_schulz_wieder ===
Ich hab noch Pause. Eine schnelle? Wirklich schnell? #sprecher:botFrauSchulz #stimmung:laechelt
{siegeHerausfordererFrauSchulz == 0: -> bot_frau_schulz_rat ->}
-> bot_frau_schulz_angebot

=== bot_frau_schulz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie zieht wie jemand, der den Dampfer noch erreichen will. Lass dir Zeit, dann übersieht sie etwas. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eile ist ein schlechter Lotse. Stell ihr eine kleine Drohung, und sie läuft hinein. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie ist schnell, und Schnelligkeit bringt auch dich aus dem Takt. Bleib bei deinem eigenen Tempo. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_schulz_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_schulz_partie
+ [„Nicht jetzt.“]
    Auch gut. Die Wäsche braucht sowieso noch. #sprecher:botFrauSchulz #stimmung:neutral
    -> END

=== bot_frau_schulz_partie ===
~ spieltBotFrauSchulz = true
~ ausgangHerausfordererFrauSchulz = ""
~ beginnePartie("herausforderer.frauSchulz")
-> END

=== bot_frau_schulz_nachher ===
~ spieltBotFrauSchulz = false
{
- ausgangHerausfordererFrauSchulz == "sieg":
    {
    - siegeHerausfordererFrauSchulz >= 3:
        Du bist mein Pausenrätsel geworden. Ich löse es nie. #sprecher:botFrauSchulz #stimmung:laechelt
    - siegeHerausfordererFrauSchulz == 2:
        Schon wieder was übersehen. Ich sollte langsamer machen. Mach ich aber nicht. #sprecher:botFrauSchulz #stimmung:ueberrascht
    - else:
        Oh nein. Da war ja was bedroht. Hab ich ganz übersehen. Typisch. #sprecher:botFrauSchulz #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauSchulz == "niederlage":
    {
    - partienHerausfordererFrauSchulz >= siegeHerausfordererFrauSchulz + remisHerausfordererFrauSchulz + 2:
        Noch mal gewonnen, und die Wäsche ist immer noch nicht fertig! #sprecher:botFrauSchulz #stimmung:lacht
    - else:
        Gewonnen! Und ich hab noch vier Minuten Pause. #sprecher:botFrauSchulz #stimmung:lacht
    }
- ausgangHerausfordererFrauSchulz == "remis":
    {remisHerausfordererFrauSchulz >= 2:Noch mal unentschieden! Remis? Gut, dann bleibt noch Zeit für einen Kaffee.|Remis? Gut, dann bleibt noch Zeit für einen Kaffee.} #sprecher:botFrauSchulz #stimmung:laechelt
- else:
    Auch gut. Die Wäsche ist sowieso gleich fertig. #sprecher:botFrauSchulz #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_schulz_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Lotte

=== bot_lotte ===
{
- spieltBotLotte: -> bot_lotte_nachher
- not getroffenBotLotte: -> bot_lotte_erst
- else: -> bot_lotte_wieder
}

=== bot_lotte_erst ===
~ getroffenBotLotte = true
{amplatz:Ein Mädchen hält eine Blechdose voller Schachfiguren im Arm und klappert damit.|Ein Mädchen klappert mit einer Blechdose voller Schachfiguren.} #sprecher:erzaehler
Ich bin Lotte. Das ist meine Sammlung. Jede Figur, die ich schlage, kommt in die Dose. #sprecher:botLotte #stimmung:laechelt
Am liebsten Bauern. Die liegen überall herum, wie Muscheln am Bach. #sprecher:botLotte #stimmung:laechelt
Marie räumt die Figuren auf, ich räume sie ab. Einmal war meine Dame dabei, aber die Dose war voll! #sprecher:botLotte #stimmung:laechelt
-> bot_lotte_rat ->
-> bot_lotte_angebot

=== bot_lotte_wieder ===
Die Dose ist wieder leer. Spielst du? #sprecher:botLotte #stimmung:laechelt
{siegeHerausfordererLotte == 0: -> bot_lotte_rat ->}
-> bot_lotte_angebot

=== bot_lotte_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sammelt, was am Wege liegt, wie Kinder Muscheln. Biete ihr einen Bauern an, und ihre Dame steht schutzlos. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie nimmt alles, was man ihr hinlegt. Prüfe nur, ob dein Köder nicht selbst am Haken hängt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Jede Figur, die du hängen lässt, wandert in ihre Dose. Erst sichern, dann denken. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_lotte_angebot ===
+ [„Spielen wir.“]
    -> bot_lotte_partie
+ [„Nicht jetzt.“]
    Okay. Dann sammle ich so lange Steine. #sprecher:botLotte #stimmung:neutral
    -> END

=== bot_lotte_partie ===
~ spieltBotLotte = true
~ ausgangHerausfordererLotte = ""
~ beginnePartie("herausforderer.lotte")
-> END

=== bot_lotte_nachher ===
~ spieltBotLotte = false
{
- ausgangHerausfordererLotte == "sieg":
    {
    - siegeHerausfordererLotte >= 3:
        Ich glaub, Figuren sammeln ist nicht dasselbe wie gewinnen. Doof. #sprecher:botLotte #stimmung:laechelt
    - siegeHerausfordererLotte == 2:
        Schon wieder? Meine Dose ist voll, und trotzdem verloren. #sprecher:botLotte #stimmung:ueberrascht
    - else:
        Meine Dose ist voll, aber du hast gewonnen. Wie geht das denn? #sprecher:botLotte #stimmung:ueberrascht
    }
- ausgangHerausfordererLotte == "niederlage":
    {
    - partienHerausfordererLotte >= siegeHerausfordererLotte + remisHerausfordererLotte + 2:
        Noch mehr für die Dose! Ich brauch bald eine zweite. #sprecher:botLotte #stimmung:lacht
    - else:
        Gewonnen! Deine Figuren kommen alle in die Dose. Nur zum Angucken, versprochen. #sprecher:botLotte #stimmung:lacht
    }
- ausgangHerausfordererLotte == "remis":
    {remisHerausfordererLotte >= 2:Schon wieder remis. Dann teilen wir uns die Dose.|Remis. Dann teilen wir uns die Dose.} #sprecher:botLotte #stimmung:laechelt
- else:
    Okay. Ich sammle so lange Steine. #sprecher:botLotte #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_lotte_partie
+ [„Gleich.“]
    -> END
