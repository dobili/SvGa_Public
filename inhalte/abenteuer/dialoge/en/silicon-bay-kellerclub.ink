// Ort: Dr. Lins Kellerclub unter Ames leerem Kurzwarenladen am Hafen von Silicon Bay (nur nach dem
// Epilog). Figuren: Dr. Lin (linKeller), Nova (novaKeller), Theo (theoKeller), dazu fünf Kinder als
// Statisten (szenen/silicon-bay-kellerclub.json).
// Nach dem Abspann, Abenteuer 7 „Unter dem Heizlüfter“ (docs/spiel/34_Nach_dem_Abspann.md): Der
// Keller aus dem Epilog (Story-Bibel Szene 110), jetzt besuchbar. Postkarte von Theo im Poststapel
// (maple-falls-wohnzimmer.ink, Quest siliconBay.postTheo). Quest siliconBay.kellerclub: die Fallen
// der Kinder (Runde siliconBay.kellerFallen, Thema Falle), dann die Partie gegen Nova ohne Karten und
// ohne Uhr (Begegnung siliconBay.kellerNova), dann das Nachgespräch mit Dr. Lin: Novas erstes freies
// Turnier als Plakat an der Wand (Möbel mit wenn kellerclubFertig), Fund turnierplakatNova.
// Abweichungen vom Konzept: eine Innenkarte statt zwei (die Tür des Ladens führt gleich die Treppe
// hinunter); eine Aufgabenrunde mit drei Fallen statt eines Simultans gegen fünf Kinder (ein Simultan
// zeigt für jedes Brett ein Porträt, die Kinder haben keins); ein Fund statt des Bretthintergrunds,
// Novas Partie läuft auf dem Clubbrett „turniervinyl“ statt dem Glasbrett von Silicon Bay.
// Der Heizlüfter steht an der Ostwand (sbHeizluefter, Gemini 6.12.2026). Ambrose schweigt (Leitplanke 1).
// Einstiege wie in orte.json: tuer (Übergang am Hafen), lin, nova, theo.
// Variablen: siliconBayKellerFallenBestanden und ausgangSiliconBayKellerNova setzt die Hülle
// (regeln/dialogvariablen.ts), epilogGesehen maple-falls-dachboden.ink, alle übrigen diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL gibFund(kennung)
EXTERNAL schreibeTagebuch(name)

VAR held = "Du"
VAR epilogGesehen = false
VAR stunde = 12
VAR kellerclubBetreten = false
VAR kellerclubBegonnen = false
VAR kellerclubFertig = false
VAR siliconBayKellerFallenBestanden = false
VAR ausgangSiliconBayKellerNova = ""
VAR kellerFallenFehlerfrei = false

// ---------------------------------------------------------------- Tür am Hafen

// Übergang kellerclubTuer (orte.json, wenn epilogGesehen): Vor dem Epilog bleibt der Laden zu, der
// Held bleibt auf der Straße. Danach beim ersten Mal ein Satz zur Treppe, dann der Wechsel.
=== tuer ===
{not epilogGesehen:
    The door of the empty shop is locked. Next to the window stands a board: “Soon.” #sprecher:erzaehler
    -> END
}
{kellerclubBetreten: -> END}
~ kellerclubBetreten = true
The shop door is open. The shop is as empty as ever, but behind the counter a staircase leads down. #sprecher:erzaehler
{stunde >= 21 or stunde < 7:Warm air drifts up from below, and a low hum.|Warm air drifts up from below, and the clack of chess pieces.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Dr. Lin

=== lin ===
{
- kellerclubFertig: -> lin_alltag
- not kellerclubBegonnen: -> lin_beginn
- not siliconBayKellerFallenBestanden: -> lin_fallen_wieder
- ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> lin_nova
- else: -> lin_ende
}

=== lin_beginn ===
// Prüfrunde 24.12.2026: Theo und Nova sind von 7 bis 21 Uhr da, die übrigen Kinder ab 8 Uhr; nachts beginnt
// hier noch nichts.
{stunde >= 21 or stunde < 7: -> lin_nachts}
~ kellerclubBegonnen = true
A low basement with whitewashed walls. In the corner a space heater hums and smells of warm dust. #sprecher:erzaehler
{stunde == 7:At the round tables, only Theo and Nova sit in front of their boards so far.|At four round tables, kids sit in front of their boards.} No clock, no screen, just the clack of the pieces. #sprecher:erzaehler
You came. Theo said you would. He calculated it. #sprecher:lin #stimmung:laechelt
{stunde == 7:There are eight of them, really. The others come after breakfast.|There are eight of them, really. One has a cold today.} #sprecher:lin #stimmung:laechelt
There's only one rule for guests here: first, you get tricked. The kids love traps. #sprecher:lin #stimmung:laechelt
Theo has prepared three. He's sitting at the front on the left. #sprecher:lin #stimmung:neutral
-> END

=== lin_nachts ===
A low basement with whitewashed walls. The chairs at the round tables are empty, and in the corner a space heater hums. #sprecher:erzaehler
You came. Theo said you would. He didn't calculate what time. #sprecher:lin #stimmung:laechelt
The kids have been asleep for hours. Come back during the day, then every table is taken. #sprecher:lin #stimmung:laechelt
-> END

=== lin_fallen_wieder ===
Traps first. Theo has already set them up again, front left, at the first table. #sprecher:lin #stimmung:laechelt
-> END

=== lin_nova ===
Nova is sitting at the front on the right. The chair across from her is free. #sprecher:lin #stimmung:nachdenklich
She's waiting for you, not for me. #sprecher:lin #stimmung:laechelt
-> END

// Nachgespräch (Quest Schritt 3): Novas erstes freies Turnier, Fund und Tagebuch. Das Plakat an der
// Wand ist ein Möbel mit wenn kellerclubFertig (szenen/silicon-bay-kellerclub.json).
=== lin_ende ===
Dr. Lin stood at the blackboard the whole game and didn't look over. Almost didn't. #sprecher:erzaehler
{
- ausgangSiliconBayKellerNova == "sieg":
    You won? Good. Now she knows how that feels when it doesn't mean anything. #sprecher:lin #stimmung:laechelt
- ausgangSiliconBayKellerNova == "remis":
    A draw. She didn't know how it would end until the very last move. That's worth more than a win. #sprecher:lin #stimmung:laechelt
- else:
    She won and didn't look around for a camera even once. I've never seen that before. #sprecher:lin #stimmung:laechelt
}
This morning she signed up. A small tournament at the city library, Saturday, no broadcast. #sprecher:lin #stimmung:nachdenklich
Her first one where nobody knows beforehand who'll win. Not even her. #sprecher:lin #stimmung:nachdenklich
Theo drew the poster, with a ruler. One hangs here on the wall, the second one is for you. #sprecher:lin #stimmung:laechelt
~ gibFund("turnierplakatNova")
Come back whenever you like. In the evenings I'm here. During the day you'll find me up at the academy, but only for rematches now. #sprecher:lin #stimmung:laechelt
~ schreibeTagebuch("kellerclub")
// Erst am Ende: Danach steht Dr. Lin tagsüber wieder in der Akademie (tagesablaeufe.json).
~ kellerclubFertig = true
-> END

=== lin_alltag ===
{~Theo wants a second space heater. He's calculated that it would bring us up to ten kids.|I used to write cards that told everyone what they did wrong. Here I say nothing at all. They find it themselves.|Nova's tournament is on Saturday. I'm not going. She shouldn't be looking for me.} #sprecher:lin #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Theo und die Fallen

=== theo ===
{
- kellerclubFertig: -> theo_alltag
- not kellerclubBegonnen:
    You're really here. Dr. Lin is up front at the blackboard. Say hi to her, then we'll start. #sprecher:theo #stimmung:froh
    -> END
- not siliconBayKellerFallenBestanden: -> fallen_angebot
- else:
    Nova's waiting. She's looked at the empty chair three times today. I counted. #sprecher:theo #stimmung:laechelt
    -> END
}

=== fallen_angebot ===
Three traps. Each one was invented by one of us. Or almost. #sprecher:theo #stimmung:laechelt
I measured it: two out of three guests fall in. #sprecher:theo #stimmung:nachdenklich
+ [Look at the traps]
    ~ beginneAufgaben("siliconBay.kellerFallen")
    -> END
+ [“Later.”]
    Theo writes something in his chart. Probably “later.” #sprecher:erzaehler
    -> END

// Rückmeldung nach der Runde (runden.json `danach`): nicht gelöst ein Satz und eine Wahl, gelöst
// schickt Theo {held} zu Nova (nächstes Ziel).
=== fallen_danach ===
{siliconBayKellerFallenBestanden: -> fallen_geschafft}
Fell in. As measured. #sprecher:theo #stimmung:froh
At the next table someone giggles. Theo is already setting up the position again. #sprecher:erzaehler
+ [“One more time.”]
    ~ beginneAufgaben("siliconBay.kellerFallen")
    -> END
+ [“Later.”]
    The traps won't run away. They're traps. #sprecher:theo #stimmung:laechelt
    -> END

=== fallen_geschafft ===
Theo stares at his chart. #sprecher:erzaehler
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{kellerFallenFehlerfrei:Didn't fall in.|Hardly fell in.} I'll have to measure that again. #sprecher:theo #stimmung:ueberrascht
At the other tables the kids knock their knuckles on the tabletops. Down here, that's applause. #sprecher:erzaehler
Now you get to stay. Nova's waiting, front right. #sprecher:theo #stimmung:laechelt
-> END

=== theo_alltag ===
{~We're eight now, when nobody has a cold. I keep count.|With a tablet I'd have seen the traps in a second. Without one it takes longer. It's better like this, I think.|Nova's tournament: I looked up every opponent. She doesn't want the list. She doesn't want to know.} #sprecher:theo #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nova

=== nova ===
{
- kellerclubFertig: -> nova_alltag
- not siliconBayKellerFallenBestanden: -> nova_frueh
- ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> nova_angebot
- else: -> nova_wartet
}

=== nova_frueh ===
{kellerclubBegonnen:
    Traps first. That's the law down here. It was for me too, on my first day. #sprecher:nova #stimmung:laechelt
- else:
    Hi. Dr. Lin is up front at the blackboard. Down here, you start with her. #sprecher:nova #stimmung:laechelt
}
-> END

=== nova_angebot ===
In front of Nova stands a board, set up. No clock beside it, no card, nobody looking over. #sprecher:erzaehler
I used to have two titles. Now I come here every day. #sprecher:nova #stimmung:nachdenklich
Will you play one with me? Without anything. No cards, no clock, nobody watching. #sprecher:nova #stimmung:nachdenklich
For once I don't want to know beforehand how it ends. #sprecher:nova #stimmung:nachdenklich
+ [Sit down and play]
    ~ beginnePartie("siliconBay.kellerNova")
    -> END
+ [“In a minute.”]
    Nova nods and straightens a pawn that was already straight. #sprecher:erzaehler
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`): Jeder Ausgang führt weiter zu Dr. Lin.
=== nova_danach ===
{ausgangSiliconBayKellerNova == "" or ausgangSiliconBayKellerNova == "abgebrochen": -> nova_angebot}
{
- ausgangSiliconBayKellerNova == "sieg":
    Nova lays down her king and laughs, quietly, as if she'd forgotten how. #sprecher:erzaehler
    I lost, and I don't even know where. Wonderful. #sprecher:nova #stimmung:lacht
- ausgangSiliconBayKellerNova == "remis":
    A draw. Nova leans back and looks at the board as if there were still something on it. #sprecher:erzaehler
    I didn't know until the last move. Right until the last one. #sprecher:nova #stimmung:laechelt
- else:
    Nova wins, and she looks as if it surprised her too. #sprecher:erzaehler
    I didn't know. Not until the very end. It used to be different. #sprecher:nova #stimmung:laechelt
}
Tell Dr. Lin. She'll pretend she didn't watch. #sprecher:nova #stimmung:laechelt
-> END

=== nova_wartet ===
Go to Dr. Lin. I'll sit here a little longer. #sprecher:nova #stimmung:laechelt
-> END

=== nova_alltag ===
{~The tournament is on Saturday. I have no idea how it'll go. That's the best part.|The kids set me a trap every day. Sometimes I fall in on purpose. Not often.|Another one? Without anything. Someday, not today. Today it's my turn with the traps.} #sprecher:nova #stimmung:laechelt
-> END
