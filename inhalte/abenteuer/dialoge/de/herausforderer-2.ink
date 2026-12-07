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
VAR getroffenBotMoritz = false
VAR spieltBotMoritz = false
VAR ausgangHerausfordererMoritz = ""
VAR siegeHerausfordererMoritz = 0
VAR getroffenBotDerya = false
VAR spieltBotDerya = false
VAR ausgangHerausfordererDerya = ""
VAR siegeHerausfordererDerya = 0
VAR getroffenBotJakob = false
VAR spieltBotJakob = false
VAR ausgangHerausfordererJakob = ""
VAR siegeHerausfordererJakob = 0
VAR getroffenBotRolf = false
VAR spieltBotRolf = false
VAR ausgangHerausfordererRolf = ""
VAR siegeHerausfordererRolf = 0
VAR getroffenBotHerrWolff = false
VAR spieltBotHerrWolff = false
VAR ausgangHerausfordererHerrWolff = ""
VAR siegeHerausfordererHerrWolff = 0
VAR getroffenBotFelix = false
VAR spieltBotFelix = false
VAR ausgangHerausfordererFelix = ""
VAR siegeHerausfordererFelix = 0
VAR getroffenBotRonja = false
VAR spieltBotRonja = false
VAR ausgangHerausfordererRonja = ""
VAR siegeHerausfordererRonja = 0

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
Auf dem Basketballplatz dribbelt ein Junge mit einem Ball. Als er dich sieht, hört er auf. #sprecher:erzaehler
Ich bin Henry. Mein Bruder Luis denkt ewig, ich setz dich sofort matt. #sprecher:botHenry #stimmung:laechelt
Schach, Schach, Schach, und dann Matt. So geht das bei mir. #sprecher:botHenry #stimmung:laechelt
Wenn es nicht klappt, steht mein König plötzlich komisch. Aber meistens klappt es. Manchmal. #sprecher:botHenry #stimmung:laechelt
-> bot_henry_rat ->
-> bot_henry_angebot

=== bot_henry_wieder ===
Revanche? Diesmal setz ich dich noch schneller matt. #sprecher:botHenry #stimmung:laechelt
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
    Was? Matt? Ich wollte doch dich mattsetzen! #sprecher:botHenry #stimmung:ueberrascht
- ausgangHerausfordererHenry == "niederlage":
    Matt! Hab ich doch gesagt. Sofort! #sprecher:botHenry #stimmung:lacht
- ausgangHerausfordererHenry == "remis":
    Remis? Mann. Ich hab zu schnell gemacht. #sprecher:botHenry #stimmung:laechelt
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
Ein Junge hält ein Heft hoch. Auf dem Umschlag steht in großen Buchstaben: ZUR MITTE! #sprecher:erzaehler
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
    Er hat den ersten Satz der Regel gelernt und nicht den zweiten. Hab einen Plan für danach, er hat keinen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Gute Gewohnheiten, aber kein Ziel. Wer nach der Eröffnung ein Ziel hat, führt ihn spazieren. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Figuren stehen gesünder als deine, glaube ich. Mach es ihm nach und bring erst alles heraus. #sprecher:ambrose #stimmung:nachdenklich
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
    Alles stand in der Mitte. Und trotzdem verloren. Das steht nicht im Heft. #sprecher:botMoritz #stimmung:ueberrascht
- ausgangHerausfordererMoritz == "niederlage":
    Gewonnen! Siehst du? Mitte! #sprecher:botMoritz #stimmung:lacht
- ausgangHerausfordererMoritz == "remis":
    Remis. Genau in der Mitte zwischen Sieg und Niederlage. #sprecher:botMoritz #stimmung:laechelt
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
Ein Mädchen mit Kopfhörern um den Hals tippt mit dem Fuß im Takt. #sprecher:erzaehler
Hey. Derya. Mein Zug kommt erst in einer Stunde. Schach? #sprecher:botDerya #stimmung:laechelt
Ich sehe Gabeln schneller als alle in meiner Klasse. Schneller als mein Cousin Yusuf sowieso. #sprecher:botDerya #stimmung:laechelt
Nur meine eigenen Fehler sehe ich nicht so schnell. Die sind leiser. #sprecher:botDerya #stimmung:laechelt
-> bot_derya_rat ->
-> bot_derya_angebot

=== bot_derya_wieder ===
Mein Zug hat Verspätung. Wie immer. Noch eine? #sprecher:botDerya #stimmung:laechelt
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
    Ups. Da war meine Gabel wohl eine Falle. Gut gesehen. #sprecher:botDerya #stimmung:ueberrascht
- ausgangHerausfordererDerya == "niederlage":
    Zack! Gabel. Hab ich doch gesagt. #sprecher:botDerya #stimmung:lacht
- ausgangHerausfordererDerya == "remis":
    Remis. Dann eben noch eine, bis der Zug kommt. #sprecher:botDerya #stimmung:laechelt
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
Ein junger Mann zählt am Obststand Äpfel ab. Dann holt er ein kleines Brett hervor. #sprecher:erzaehler
Ich bin Jakob und wohne mit Pia und Ella am Markt. Ich mag es, wenn das Brett leer wird. #sprecher:botJakob #stimmung:laechelt
Tauschen, tauschen, tauschen, bis nur noch Könige und Bauern übrig sind. Dann bin ich gut. #sprecher:botJakob #stimmung:laechelt
Bis dahin stelle ich manchmal einen Bauern ein. Stört mich aber nicht. #sprecher:botJakob #stimmung:laechelt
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
    Hm. Am Ende fehlte mir genau der eine Bauer. #sprecher:botJakob #stimmung:ueberrascht
- ausgangHerausfordererJakob == "niederlage":
    König und Bauer gegen König. Mein Lieblingsende! #sprecher:botJakob #stimmung:lacht
- ausgangHerausfordererJakob == "remis":
    Remis. Zwei Könige allein, das ist auch ein schönes Ende. #sprecher:botJakob #stimmung:laechelt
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
Zwischen den Bäumen steht ein Mann mit Notizbuch und schaut in die Baumkronen. #sprecher:erzaehler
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
    Ach. Wieder ein schöner Zug, der nicht gewonnen hat. Ich schreibe ihn trotzdem auf. #sprecher:botRolf #stimmung:ueberrascht
- ausgangHerausfordererRolf == "niederlage":
    Hast du das Opfer gesehen? Ich glaube, es war sogar richtig! #sprecher:botRolf #stimmung:lacht
- ausgangHerausfordererRolf == "remis":
    Remis. Kein schöner Schluss, aber ein ehrlicher. #sprecher:botRolf #stimmung:laechelt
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
Ein älterer Herr mit Gartenschere nickt dir über die Hecke zu. #sprecher:erzaehler
Wolff, guten Tag. Mein Urgroßvater kam vor hundert Jahren aus Deutschland hierher. #sprecher:botHerrWolff #stimmung:laechelt
Im Koffer hatte er drei Hemden und ein Schachbrett. Das Brett hab ich noch. #sprecher:botHerrWolff #stimmung:laechelt
Ich spiele ohne Kniffe, einfach drauflos. Mein Enkel Tom stürmt los, ich nicht. #sprecher:botHerrWolff #stimmung:laechelt
-> bot_herr_wolff_rat ->
-> bot_herr_wolff_angebot

=== bot_herr_wolff_wieder ===
Das alte Brett wartet. Noch eine Partie? #sprecher:botHerrWolff #stimmung:laechelt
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
    Gut gespielt. Mein Urgroßvater hätte genickt. Mehr Lob gab es bei uns nicht. #sprecher:botHerrWolff #stimmung:ueberrascht
- ausgangHerausfordererHerrWolff == "niederlage":
    Ich hab gewonnen. Ohne Kniffe. Das geht also auch. #sprecher:botHerrWolff #stimmung:lacht
- ausgangHerausfordererHerrWolff == "remis":
    Remis. Das Brett wollte heute keinen Sieger. #sprecher:botHerrWolff #stimmung:laechelt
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
Ein Junge murmelt Züge vor sich hin: Springer f3, Läufer c4, kurze Rochade. #sprecher:erzaehler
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
    Das stand in keinem meiner Hefte. Ich glaube, ich muss elf Züge lernen. #sprecher:botFelix #stimmung:ueberrascht
- ausgangHerausfordererFelix == "niederlage":
    Gewonnen! Und alles nach Plan. Na ja, bis Zug zehn. #sprecher:botFelix #stimmung:lacht
- ausgangHerausfordererFelix == "remis":
    Remis. Das ist auch eine Art, die Eröffnung zu überleben. #sprecher:botFelix #stimmung:laechelt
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
Eine junge Frau hält eine Angel. Die Pose treibt still auf dem Wasser. #sprecher:erzaehler
Pst. Die Fische hören alles. Ich bin Ronja. #sprecher:botRonja #stimmung:laechelt
Beim Angeln lernt man warten. Meine Freundin Clara lernt das nie. #sprecher:botRonja #stimmung:laechelt
Ich verteidige einfach und warte, bis du etwas versuchst. Meistens versucht man was. #sprecher:botRonja #stimmung:laechelt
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
    Hm. Diesmal hast du nichts versucht, was ich fangen konnte. #sprecher:botRonja #stimmung:ueberrascht
- ausgangHerausfordererRonja == "niederlage":
    Angebissen! Ich wusste, dass du was versuchst. #sprecher:botRonja #stimmung:lacht
- ausgangHerausfordererRonja == "remis":
    Remis. Kein Fisch heute. Auch gut. #sprecher:botRonja #stimmung:laechelt
- else:
    Okay. Ich angle weiter. #sprecher:botRonja #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_ronja_partie
+ [„Gleich.“]
    -> END
