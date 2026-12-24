// Herausforderer, Gruppe 2: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 2: Henry, Moritz, Derya, Jakob, Rolf, Herr Wolff, Felix, Ronja.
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
// Tageszeit beim Ansprechen (App, regeln/ortstreue.ts): Wolffs Gruß (Spieltest 8.12.2026, Bündel B).
VAR tageszeit = "tag"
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
VAR getroffenBotHenry = false
VAR spieltBotHenry = false
VAR ausgangHerausfordererHenry = ""
VAR siegeHerausfordererHenry = 0
VAR partienHerausfordererHenry = 0
VAR remisHerausfordererHenry = 0
VAR endeHerausfordererHenry = ""
VAR getroffenBotMoritz = false
VAR spieltBotMoritz = false
VAR ausgangHerausfordererMoritz = ""
VAR siegeHerausfordererMoritz = 0
VAR partienHerausfordererMoritz = 0
VAR remisHerausfordererMoritz = 0
VAR getroffenBotDerya = false
VAR spieltBotDerya = false
VAR ausgangHerausfordererDerya = ""
VAR siegeHerausfordererDerya = 0
VAR partienHerausfordererDerya = 0
VAR remisHerausfordererDerya = 0
VAR getroffenBotJakob = false
VAR spieltBotJakob = false
VAR ausgangHerausfordererJakob = ""
VAR siegeHerausfordererJakob = 0
VAR partienHerausfordererJakob = 0
VAR remisHerausfordererJakob = 0
VAR getroffenBotRolf = false
VAR spieltBotRolf = false
VAR ausgangHerausfordererRolf = ""
VAR siegeHerausfordererRolf = 0
VAR partienHerausfordererRolf = 0
VAR remisHerausfordererRolf = 0
VAR getroffenBotHerrWolff = false
VAR spieltBotHerrWolff = false
VAR ausgangHerausfordererHerrWolff = ""
VAR siegeHerausfordererHerrWolff = 0
VAR partienHerausfordererHerrWolff = 0
VAR remisHerausfordererHerrWolff = 0
VAR getroffenBotFelix = false
VAR spieltBotFelix = false
VAR ausgangHerausfordererFelix = ""
VAR siegeHerausfordererFelix = 0
VAR partienHerausfordererFelix = 0
VAR remisHerausfordererFelix = 0
VAR getroffenBotRonja = false
VAR spieltBotRonja = false
VAR ausgangHerausfordererRonja = ""
VAR siegeHerausfordererRonja = 0
VAR partienHerausfordererRonja = 0
VAR remisHerausfordererRonja = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Henry

=== bot_henry ===
{
- spieltBotHenry: -> bot_henry_nachher
- not getroffenBotHenry: -> bot_henry_erst
- else: -> bot_henry_wieder
}

=== bot_henry_erst ===
~ getroffenBotHenry = true
{amplatz:Auf dem Basketballplatz steht ein Junge, vor ihm liegt ein Ball.|Ein Junge lässt einen Ball von einer Hand in die andere springen.} Als er dich sieht, grinst er. #sprecher:erzaehler
Ich bin Henry. Mein Bruder Luis denkt ewig. Ich will dich lieber sofort matt setzen. #sprecher:botHenry #stimmung:laechelt
Schach, Schach, Schach, und dann Matt. So stell ich mir das vor. #sprecher:botHenry #stimmung:laechelt
Meistens komm ich gar nicht bis zum ersten Schach. Dann steht mein König plötzlich komisch. #sprecher:botHenry #stimmung:laechelt
-> bot_henry_rat ->
-> bot_henry_angebot

=== bot_henry_wieder ===
{partienHerausfordererHenry >= siegeHerausfordererHenry + 1:Revanche? Diesmal setz ich dich noch schneller matt.|Na? Jetzt aber. Diesmal klappt es mit dem Matt.} #sprecher:botHenry #stimmung:laechelt
{siegeHerausfordererHenry == 0: -> bot_henry_rat ->}
-> bot_henry_angebot

=== bot_henry_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er greift an wie ein Junge, der Steine wirft. Weich aus und schau, wo sein König unbewacht steht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Viel Schach, wenig Plan. Bleib ruhig, zähle seine Angreifer, dann verfliegt der Sturm. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er stürmt, und dein König steht noch zugig. Schließ erst die Tür, dann denk an den Gegenangriff. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_henry_angebot ===
+ [„Spielen wir.“]
    -> bot_henry_partie
+ [„Nicht jetzt.“]
    Dann werf ich eben Körbe. #sprecher:botHenry #stimmung:neutral
    -> END

=== bot_henry_partie ===
~ spieltBotHenry = true
~ ausgangHerausfordererHenry = ""
~ beginnePartie("herausforderer.henry")
-> END

=== bot_henry_nachher ===
~ spieltBotHenry = false
{
- ausgangHerausfordererHenry == "sieg":
    {
    - siegeHerausfordererHenry >= 3:
        Okay. Luis sagt, ich soll erst gucken, dann Schach geben. Vielleicht probier ich's. #sprecher:botHenry #stimmung:laechelt
    - siegeHerausfordererHenry == 2:
        {endeHerausfordererHenry == "matt":Schon wieder Matt. Und schon wieder bei mir. Wie geht das?|Schon wieder verloren. Und schon wieder ich. Wie geht das?} #sprecher:botHenry #stimmung:ueberrascht
    - else:
        {endeHerausfordererHenry == "matt":Was? Matt? Ich wollte doch dich mattsetzen!|Was? Verloren? Ich wollte doch dich mattsetzen!} #sprecher:botHenry #stimmung:ueberrascht
    }
- ausgangHerausfordererHenry == "niederlage":
    {
    - partienHerausfordererHenry >= siegeHerausfordererHenry + remisHerausfordererHenry + 2:
        {endeHerausfordererHenry == "matt":Schon wieder Matt! Ich kann das!|Schon wieder gewonnen! Ich kann das!} #sprecher:botHenry #stimmung:lacht
    - else:
        {endeHerausfordererHenry == "matt":Matt! Hab ich doch gesagt. Sofort!|Gewonnen! Hab ich doch gesagt. Sofort!} #sprecher:botHenry #stimmung:lacht
    }
- ausgangHerausfordererHenry == "remis":
    {remisHerausfordererHenry >= 2:Noch mal unentschieden! Remis? Mann. Ich hab zu schnell gemacht.|Remis? Mann. Ich hab zu schnell gemacht.} #sprecher:botHenry #stimmung:laechelt
- else:
    Dann werf ich eben Körbe. #sprecher:botHenry #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_henry_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Moritz

=== bot_moritz ===
{
- spieltBotMoritz: -> bot_moritz_nachher
- not getroffenBotMoritz: -> bot_moritz_erst
- else: -> bot_moritz_wieder
}

=== bot_moritz_erst ===
~ getroffenBotMoritz = true
{amplatz:Ein Junge hält ein Heft hoch. Auf dem Umschlag steht in großen Buchstaben: ZUR MITTE!|Ein Junge sitzt da und hält ein Heft hoch. Auf dem Umschlag steht in großen Buchstaben: ZUR MITTE!} #sprecher:erzaehler
Ich bin Moritz. Ich hab gelesen, dass man die Figuren zur Mitte bringt. Also mache ich das. #sprecher:botMoritz #stimmung:laechelt
Springer zur Mitte, Läufer zur Mitte, Bauern zur Mitte. Alles schön in der Mitte. #sprecher:botMoritz #stimmung:laechelt
Dann steht alles in der Mitte, und ich weiß nicht weiter. Felix aus meiner Schachgruppe auch nicht. #sprecher:botMoritz #stimmung:laechelt
-> bot_moritz_rat ->
-> bot_moritz_angebot

=== bot_moritz_wieder ===
Ich hab jetzt Seite zwei gelesen. Da geht es um Pläne. #sprecher:botMoritz #stimmung:laechelt
{siegeHerausfordererMoritz == 0: -> bot_moritz_rat ->}
-> bot_moritz_angebot

=== bot_moritz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hat den ersten Satz der Regel gelernt und nicht den zweiten. Man braucht einen Plan für danach, und er hat keinen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Gute Gewohnheiten, aber kein Ziel. Wer nach der Eröffnung ein Ziel hat, führt ihn spazieren. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Figuren stehen gesünder als deine, glaube ich. Mach es ihm nach und bring erst alles heraus. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_moritz_angebot ===
+ [„Spielen wir.“]
    -> bot_moritz_partie
+ [„Nicht jetzt.“]
    Ich lese so lange weiter. #sprecher:botMoritz #stimmung:neutral
    -> END

=== bot_moritz_partie ===
~ spieltBotMoritz = true
~ ausgangHerausfordererMoritz = ""
~ beginnePartie("herausforderer.moritz")
-> END

=== bot_moritz_nachher ===
~ spieltBotMoritz = false
{
- ausgangHerausfordererMoritz == "sieg":
    {
    - siegeHerausfordererMoritz >= 3:
        Vielleicht kommt nach der Mitte noch was. Felix weiß es auch nicht. #sprecher:botMoritz #stimmung:laechelt
    - siegeHerausfordererMoritz == 2:
        Wieder alles in der Mitte, wieder verloren. Ich lese das Heft noch mal. #sprecher:botMoritz #stimmung:ueberrascht
    - else:
        Alles stand in der Mitte. Und trotzdem verloren. Das steht nicht im Heft. #sprecher:botMoritz #stimmung:ueberrascht
    }
- ausgangHerausfordererMoritz == "niederlage":
    {
    - partienHerausfordererMoritz >= siegeHerausfordererMoritz + remisHerausfordererMoritz + 2:
        Schon wieder! Die Mitte hilft also doch. #sprecher:botMoritz #stimmung:lacht
    - else:
        Gewonnen! Siehst du? Mitte! #sprecher:botMoritz #stimmung:lacht
    }
- ausgangHerausfordererMoritz == "remis":
    {remisHerausfordererMoritz >= 2:Schon wieder remis. Genau in der Mitte zwischen Sieg und Niederlage.|Remis. Genau in der Mitte zwischen Sieg und Niederlage.} #sprecher:botMoritz #stimmung:laechelt
- else:
    Ich lese so lange weiter. #sprecher:botMoritz #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_moritz_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Derya

=== bot_derya ===
{
- spieltBotDerya: -> bot_derya_nachher
- not getroffenBotDerya: -> bot_derya_erst
- else: -> bot_derya_wieder
}

=== bot_derya_erst ===
~ getroffenBotDerya = true
{amplatz:Ein Mädchen im lila Pulli tippt mit dem Fuß einen Takt, den nur sie hört.|Ein Mädchen im lila Pulli sitzt da und tippt mit dem Fuß einen Takt, den nur sie hört.} #sprecher:erzaehler
Hey. Derya. Mein Zug kommt erst in einer Stunde. Schach? #sprecher:botDerya #stimmung:laechelt
Ich suche Gabeln, schneller als alle in meiner Klasse und schneller als mein Cousin Yusuf. Finden ist was anderes. #sprecher:botDerya #stimmung:laechelt
Nur meine eigenen Fehler sehe ich nicht so schnell. Die sind leiser. #sprecher:botDerya #stimmung:laechelt
-> bot_derya_rat ->
-> bot_derya_angebot

=== bot_derya_wieder ===
Mein Zug hat Verspätung. Wie immer. {partienHerausfordererDerya > 0:Noch eine|Eine Partie}? #sprecher:botDerya #stimmung:laechelt
{siegeHerausfordererDerya == 0: -> bot_derya_rat ->}
-> bot_derya_angebot

=== bot_derya_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sieht die Gabel und nicht die Falle. Lass sie zuschlagen, wo es nur scheinbar blitzt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Flink wie ein Telegraf. Pass auf die Felder deiner Figuren auf, dann blitzt es bei ihr ins Leere. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie sieht Taktik schneller als du. Stelle nichts ungedeckt hin, sonst blitzt es sofort. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_derya_angebot ===
+ [„Spielen wir.“]
    -> bot_derya_partie
+ [„Nicht jetzt.“]
    Okay. Ich hör wieder Musik. #sprecher:botDerya #stimmung:neutral
    -> END

=== bot_derya_partie ===
~ spieltBotDerya = true
~ ausgangHerausfordererDerya = ""
~ beginnePartie("herausforderer.derya")
-> END

=== bot_derya_nachher ===
~ spieltBotDerya = false
{
- ausgangHerausfordererDerya == "sieg":
    {
    - siegeHerausfordererDerya >= 3:
        Ich glaub, du hörst meine Fehler besser als ich. Das ist unheimlich. #sprecher:botDerya #stimmung:laechelt
    - siegeHerausfordererDerya == 2:
        Schon wieder? Meine Fehler sind echt zu leise. #sprecher:botDerya #stimmung:ueberrascht
    - else:
        Ups. Diesmal hab ich keine Gabel gefunden, nur meine eigenen Fehler. Gut gespielt. #sprecher:botDerya #stimmung:ueberrascht
    }
- ausgangHerausfordererDerya == "niederlage":
    {
    - partienHerausfordererDerya >= siegeHerausfordererDerya + remisHerausfordererDerya + 2:
        Noch mal! Diesmal hab ich wirklich hingeschaut. #sprecher:botDerya #stimmung:lacht
    - else:
        Zack! Gewonnen. Ob mit Gabel, weiß ich gar nicht mehr. #sprecher:botDerya #stimmung:lacht
    }
- ausgangHerausfordererDerya == "remis":
    {remisHerausfordererDerya >= 2:Schon wieder remis. Dann eben noch eine, bis der Zug kommt.|Remis. Dann eben noch eine, bis der Zug kommt.} #sprecher:botDerya #stimmung:laechelt
- else:
    Okay. Ich hör wieder Musik. #sprecher:botDerya #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_derya_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Jakob

=== bot_jakob ===
{
- spieltBotJakob: -> bot_jakob_nachher
- not getroffenBotJakob: -> bot_jakob_erst
- else: -> bot_jakob_wieder
}

=== bot_jakob_erst ===
~ getroffenBotJakob = true
{amplatz:Ein junger Mann kommt vom Obststand herüber und zählt halblaut Äpfel auf. Dann holt er ein kleines Brett hervor.|Ein junger Mann zählt halblaut etwas an den Fingern ab. Dann holt er ein kleines Brett hervor.} #sprecher:erzaehler
Ich bin Jakob und wohne mit Pia und Ella am Markt. Ich mag es, wenn das Brett leer wird. #sprecher:botJakob #stimmung:laechelt
Am liebsten tauschen, tauschen, tauschen, bis nur noch Könige und Bauern übrig sind. Dann wär ich gut. #sprecher:botJakob #stimmung:laechelt
Nur geht mir vorher meistens was verloren, bevor ich zum Tauschen komme. Stört mich aber nicht. #sprecher:botJakob #stimmung:laechelt
-> bot_jakob_rat ->
-> bot_jakob_angebot

=== bot_jakob_wieder ===
Ich hab geübt, keinen Bauern mehr zu verschenken. Fast. #sprecher:botJakob #stimmung:laechelt
{siegeHerausfordererJakob == 0: -> bot_jakob_rat ->}
-> bot_jakob_angebot

=== bot_jakob_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er räumt das Brett wie ein Händler am Abend seinen Stand. Halte deine Bauern, dann bleibt ihm nichts. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Endspiel ist für ihn ein warmes Zimmer. Nimm die Bauern, die er verliert, bevor er dort ankommt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel kennt er sich aus, besser als du, vermute ich. Spiel lieber vorher auf Angriff. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_jakob_angebot ===
+ [„Spielen wir.“]
    -> bot_jakob_partie
+ [„Nicht jetzt.“]
    Okay. Ich zähle weiter Äpfel. #sprecher:botJakob #stimmung:neutral
    -> END

=== bot_jakob_partie ===
~ spieltBotJakob = true
~ ausgangHerausfordererJakob = ""
~ beginnePartie("herausforderer.jakob")
-> END

=== bot_jakob_nachher ===
~ spieltBotJakob = false
{
- ausgangHerausfordererJakob == "sieg":
    {
    - siegeHerausfordererJakob >= 3:
        Ich übe jetzt tauschen. Und dass mir vorher nichts wegläuft. #sprecher:botJakob #stimmung:laechelt
    - siegeHerausfordererJakob == 2:
        Wieder verloren, bevor das Brett leer war. Du lässt mich nicht tauschen. #sprecher:botJakob #stimmung:ueberrascht
    - else:
        Hm. Bis zum Tauschen bin ich gar nicht gekommen. Vorher ist mir zu viel weggelaufen. #sprecher:botJakob #stimmung:ueberrascht
    }
- ausgangHerausfordererJakob == "niederlage":
    {
    - partienHerausfordererJakob >= siegeHerausfordererJakob + remisHerausfordererJakob + 2:
        Wieder gewonnen. Diesmal hat das Tauschen geklappt. #sprecher:botJakob #stimmung:lacht
    - else:
        Gewonnen! Jetzt fehlt nur noch ein Endspiel mit König und Bauer. Das wäre mein Lieblingsende. #sprecher:botJakob #stimmung:lacht
    }
- ausgangHerausfordererJakob == "remis":
    {remisHerausfordererJakob >= 2:Schon wieder remis. Dann teilen wir eben gerecht.|Remis. Gerecht geteilt, das ist auch ein schönes Ende.} #sprecher:botJakob #stimmung:laechelt
- else:
    Okay. Ich zähle weiter Äpfel. #sprecher:botJakob #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_jakob_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Rolf

=== bot_rolf ===
{
- spieltBotRolf: -> bot_rolf_nachher
- not getroffenBotRolf: -> bot_rolf_erst
- else: -> bot_rolf_wieder
}

=== bot_rolf_erst ===
~ getroffenBotRolf = true
{amplatz:Zwischen den Bäumen steht ein Mann mit Notizbuch und schaut in die Baumkronen.|Ein Mann mit Notizbuch schaut den Vögeln nach.} #sprecher:erzaehler
Ah, Gesellschaft. Rolf. Ich suche gerade den schönsten Zug der Welt. #sprecher:botRolf #stimmung:laechelt
Meine Tochter Lina marschiert vorneweg, ich träume hinterher. Von einem Damenopfer und Matt mit einem Bauern. #sprecher:botRolf #stimmung:laechelt
Leider finde ich meistens nur den schönen Zug. Den stillen, der gewinnt, sehe ich nie. #sprecher:botRolf #stimmung:laechelt
-> bot_rolf_rat ->
-> bot_rolf_angebot

=== bot_rolf_wieder ===
Ich hab einen neuen schönen Zug gefunden. Darf ich ihn an dir ausprobieren? #sprecher:botRolf #stimmung:laechelt
{siegeHerausfordererRolf == 0: -> bot_rolf_rat ->}
-> bot_rolf_angebot

=== bot_rolf_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Bruder im Geiste. Er sucht die Schönheit und vergisst das Brett. Spiel ruhig und lass ihn träumen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Bruder im Geiste, fürchte ich. Wer nur Feuerwerk sucht, übersieht den stillen Zug. Spiel du die stillen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ein Bruder im Geiste. Seine Opfer sind kühn, und du kannst sie noch nicht widerlegen. Nimm nicht alles, was er dir schenkt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_rolf_angebot ===
+ [„Spielen wir.“]
    -> bot_rolf_partie
+ [„Nicht jetzt.“]
    Gut. Ich suche weiter den schönsten Zug. #sprecher:botRolf #stimmung:neutral
    -> END

=== bot_rolf_partie ===
~ spieltBotRolf = true
~ ausgangHerausfordererRolf = ""
~ beginnePartie("herausforderer.rolf")
-> END

=== bot_rolf_nachher ===
~ spieltBotRolf = false
{
- ausgangHerausfordererRolf == "sieg":
    {
    - siegeHerausfordererRolf >= 3:
        Du findest die stillen Züge. Lina sagt, ich soll von dir lernen. #sprecher:botRolf #stimmung:laechelt
    - siegeHerausfordererRolf == 2:
        Schon wieder ein schöner Zug, der verloren hat. Ich habe ein ganzes Heft davon. #sprecher:botRolf #stimmung:ueberrascht
    - else:
        Ach. Wieder ein schöner Zug, der nicht gewonnen hat. Ich schreibe ihn trotzdem auf. #sprecher:botRolf #stimmung:ueberrascht
    }
- ausgangHerausfordererRolf == "niederlage":
    {
    - partienHerausfordererRolf >= siegeHerausfordererRolf + remisHerausfordererRolf + 2:
        Schon wieder richtig! Noch ein schöner Zug, der gewinnt. Das ist ein guter Tag. #sprecher:botRolf #stimmung:lacht
    - else:
        Hast du das Opfer gesehen? Ich glaube, es war sogar richtig! #sprecher:botRolf #stimmung:lacht
    }
- ausgangHerausfordererRolf == "remis":
    {remisHerausfordererRolf >= 2:Schon wieder remis. Kein schöner Schluss, aber ein ehrlicher.|Remis. Kein schöner Schluss, aber ein ehrlicher.} #sprecher:botRolf #stimmung:laechelt
- else:
    Dann suche ich weiter. #sprecher:botRolf #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_rolf_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Herr Wolff

=== bot_herr_wolff ===
{
- spieltBotHerrWolff: -> bot_herr_wolff_nachher
- not getroffenBotHerrWolff: -> bot_herr_wolff_erst
- else: -> bot_herr_wolff_wieder
}

=== bot_herr_wolff_erst ===
~ getroffenBotHerrWolff = true
{amplatz:Ein älterer Herr mit Gartenschere nickt dir über die Hecke zu.|Ein älterer Herr mit weißem Bart nickt dir freundlich zu.} #sprecher:erzaehler
{tageszeit == "morgen":Wolff, guten Morgen.|{tageszeit == "abend" or tageszeit == "nacht":Wolff, guten Abend.|Wolff, guten Tag.}} Mein Urgroßvater kam vor hundert Jahren aus Deutschland hierher. #sprecher:botHerrWolff #stimmung:laechelt
Im Koffer hatte er drei Hemden und ein Schachbrett. Das Brett hab ich noch. #sprecher:botHerrWolff #stimmung:laechelt
Ich spiele ohne Kniffe, einfach drauflos. Mein Enkel Tom stürmt los, ich nicht. #sprecher:botHerrWolff #stimmung:laechelt
-> bot_herr_wolff_rat ->
-> bot_herr_wolff_angebot

=== bot_herr_wolff_wieder ===
{abschiedGesehen:Die Meisterschaft, ja? Tom hat es in der Zeitung gelesen und mir vorgelesen, zweimal.|Das alte Brett wartet.} {partienHerausfordererHerrWolff > 0:Noch eine|Eine} Partie? #sprecher:botHerrWolff #stimmung:laechelt
{siegeHerausfordererHerrWolff == 0: -> bot_herr_wolff_rat ->}
-> bot_herr_wolff_angebot

=== bot_herr_wolff_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein ehrlicher Spieler ohne Kunststücke. Er macht Fehler wie jeder Anfänger, du musst sie nur nehmen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Brett, das übers Meer kam, wie so manches. Er spielt schlicht. Wer schlicht und genau spielt, gewinnt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er ist kein Zauberer, aber er spielt solide. Wer heute noch Figuren hängen lässt, verliert auch gegen ihn. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_wolff_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_wolff_partie
+ [„Nicht jetzt.“]
    Gut. Die Hecke wartet ohnehin. #sprecher:botHerrWolff #stimmung:neutral
    -> END

=== bot_herr_wolff_partie ===
~ spieltBotHerrWolff = true
~ ausgangHerausfordererHerrWolff = ""
~ beginnePartie("herausforderer.herrWolff")
-> END

=== bot_herr_wolff_nachher ===
~ spieltBotHerrWolff = false
{
- ausgangHerausfordererHerrWolff == "sieg":
    {
    - siegeHerausfordererHerrWolff >= 3:
        Drei Siege. Nächstes Mal hole ich die gute Teekanne, die nimmt meine Frau nur für Gäste. #sprecher:botHerrWolff #stimmung:laechelt
    - siegeHerausfordererHerrWolff == 2:
        Wieder gut gespielt. Mein Urgroßvater hätte zweimal genickt. #sprecher:botHerrWolff #stimmung:ueberrascht
    - else:
        Gut gespielt. Mein Urgroßvater hätte genickt. Mehr Lob gab es bei uns nicht. #sprecher:botHerrWolff #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrWolff == "niederlage":
    {
    - partienHerausfordererHerrWolff >= siegeHerausfordererHerrWolff + remisHerausfordererHerrWolff + 2:
        Wieder gewonnen. Das alte Brett ist heute auf meiner Seite. #sprecher:botHerrWolff #stimmung:lacht
    - else:
        Ich hab gewonnen. Ohne Kniffe. Das geht also auch. #sprecher:botHerrWolff #stimmung:lacht
    }
- ausgangHerausfordererHerrWolff == "remis":
    {remisHerausfordererHerrWolff >= 2:Schon wieder remis. Das Brett wollte heute keinen Sieger.|Remis. Das Brett wollte heute keinen Sieger.} #sprecher:botHerrWolff #stimmung:laechelt
- else:
    Gut. Die Hecke wartet ohnehin. #sprecher:botHerrWolff #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_wolff_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Felix

=== bot_felix ===
{
- spieltBotFelix: -> bot_felix_nachher
- not getroffenBotFelix: -> bot_felix_erst
- else: -> bot_felix_wieder
}

=== bot_felix_erst ===
~ getroffenBotFelix = true
{amplatz:Ein Junge murmelt Züge vor sich hin: Springer f3, Läufer c4, kurze Rochade.|Ein Junge zählt an den Fingern Züge ab: Springer f3, Läufer c4, kurze Rochade.} #sprecher:erzaehler
Oh, hallo. Felix. Ich lerne gerade Eröffnungen auswendig. Zehn Züge weit. #sprecher:botFelix #stimmung:laechelt
Die ersten zehn Züge spiele ich wie ein Großmeister. Sagt jedenfalls Moritz. #sprecher:botFelix #stimmung:laechelt
Danach weiß ich nicht mehr so genau. Dann ziehe ich lieber was Ruhiges. #sprecher:botFelix #stimmung:laechelt
-> bot_felix_rat ->
-> bot_felix_angebot

=== bot_felix_wieder ===
Ich hab eine neue Eröffnung gelernt. Willst du sie ausprobieren? #sprecher:botFelix #stimmung:laechelt
{siegeHerausfordererFelix == 0: -> bot_felix_rat ->}
-> bot_felix_angebot

=== bot_felix_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hat zehn Züge gelernt wie ein Gedicht. Verlass das Gedicht früh, dann steht er ohne Text da. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er kennt den Anfang des Liedes, nicht die Strophen. Spiel solide, die Partie beginnt nach dem zehnten Zug. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er kommt gut aus der Eröffnung, besser als du, fürchte ich. Halte durch bis zur Mitte, dann wird er unsicher. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_felix_angebot ===
+ [„Spielen wir.“]
    -> bot_felix_partie
+ [„Nicht jetzt.“]
    Gut, dann lerne ich weiter. #sprecher:botFelix #stimmung:neutral
    -> END

=== bot_felix_partie ===
~ spieltBotFelix = true
~ ausgangHerausfordererFelix = ""
~ beginnePartie("herausforderer.felix")
-> END

=== bot_felix_nachher ===
~ spieltBotFelix = false
{
- ausgangHerausfordererFelix == "sieg":
    {
    - siegeHerausfordererFelix >= 3:
        Ich lerne jetzt das Mittelspiel. Moritz sagt, da steht nichts drin. Er irrt sich. #sprecher:botFelix #stimmung:laechelt
    - siegeHerausfordererFelix == 2:
        Schon wieder nach Zug zehn. Ich muss mehr lernen. #sprecher:botFelix #stimmung:ueberrascht
    - else:
        Das stand in keinem meiner Hefte. Ich glaube, ich muss elf Züge lernen. #sprecher:botFelix #stimmung:ueberrascht
    }
- ausgangHerausfordererFelix == "niederlage":
    {
    - partienHerausfordererFelix >= siegeHerausfordererFelix + remisHerausfordererFelix + 2:
        Wieder gewonnen! Diesmal hab ich bis Zug zwölf gewusst, was ich tue. #sprecher:botFelix #stimmung:lacht
    - else:
        Gewonnen! Und alles nach Plan. Na ja, bis Zug zehn. #sprecher:botFelix #stimmung:lacht
    }
- ausgangHerausfordererFelix == "remis":
    {remisHerausfordererFelix >= 2:Schon wieder remis. Das ist auch eine Art, die Eröffnung zu überleben.|Remis. Das ist auch eine Art, die Eröffnung zu überleben.} #sprecher:botFelix #stimmung:laechelt
- else:
    Gut, dann lerne ich weiter. #sprecher:botFelix #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_felix_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Ronja

=== bot_ronja ===
{
- spieltBotRonja: -> bot_ronja_nachher
- not getroffenBotRonja: -> bot_ronja_erst
- else: -> bot_ronja_wieder
}

=== bot_ronja_erst ===
~ getroffenBotRonja = true
{amplatz:Eine junge Frau steht am Ufer, neben sich eine Angel. Die Pose treibt still auf dem Wasser.|Eine junge Frau mit einer Angel über der Schulter nickt dir zu.} #sprecher:erzaehler
Pst. Die Fische hören alles. Ich bin Ronja. #sprecher:botRonja #stimmung:laechelt
Beim Angeln lernt man warten. Meine Freundin Clara lernt das nie. #sprecher:botRonja #stimmung:laechelt
Ich will verteidigen und warten, bis du etwas versuchst. Nur vergesse ich beim Warten manchmal, wo meine Dame steht. #sprecher:botRonja #stimmung:laechelt
-> bot_ronja_rat ->
-> bot_ronja_angebot

=== bot_ronja_wieder ===
Die Fische beißen nicht. Du vielleicht? #sprecher:botRonja #stimmung:laechelt
{siegeHerausfordererRonja == 0: -> bot_ronja_rat ->}
-> bot_ronja_angebot

=== bot_ronja_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie wartet wie eine Anglerin, aber ihr Köder ist dünn. Spiel einen ruhigen Plan, dann hat sie nichts zu fangen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Geduld ist ihre Angelrute. Versuche nichts Wildes, sonst hängst du an ihrem Haken. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie wartet auf deinen Fehler, und heute machst du noch welche. Spiel einfach und prüfe jeden Zug. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_ronja_angebot ===
+ [„Spielen wir.“]
    -> bot_ronja_partie
+ [„Nicht jetzt.“]
    Okay. Ich angle weiter. #sprecher:botRonja #stimmung:neutral
    -> END

=== bot_ronja_partie ===
~ spieltBotRonja = true
~ ausgangHerausfordererRonja = ""
~ beginnePartie("herausforderer.ronja")
-> END

=== bot_ronja_nachher ===
~ spieltBotRonja = false
{
- ausgangHerausfordererRonja == "sieg":
    {
    - siegeHerausfordererRonja >= 3:
        Du bist ein schlauer Fisch. Clara sollte sich das ansehen. #sprecher:botRonja #stimmung:laechelt
    - siegeHerausfordererRonja == 2:
        Wieder nichts versucht, was ich fangen konnte. Du lernst schnell. #sprecher:botRonja #stimmung:ueberrascht
    - else:
        Hm. Diesmal hast du nichts versucht, was ich fangen konnte. #sprecher:botRonja #stimmung:ueberrascht
    }
- ausgangHerausfordererRonja == "niederlage":
    {
    - partienHerausfordererRonja >= siegeHerausfordererRonja + remisHerausfordererRonja + 2:
        Wieder angebissen. Ich hab ganz still gewartet. #sprecher:botRonja #stimmung:lacht
    - else:
        Angebissen! Ich wusste, dass du was versuchst. #sprecher:botRonja #stimmung:lacht
    }
- ausgangHerausfordererRonja == "remis":
    {remisHerausfordererRonja >= 2:Schon wieder remis. Kein Fisch heute. Auch gut.|Remis. Kein Fisch heute. Auch gut.} #sprecher:botRonja #stimmung:laechelt
- else:
    Okay. Ich angle weiter. #sprecher:botRonja #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_ronja_partie
+ [„Gleich.“]
    -> END
