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
{amplatz:On the basketball court a boy stands with a ball at his feet.|A boy bounces a ball from one hand to the other.} When he sees you, he grins. #sprecher:erzaehler
I'm Henry. My brother Luis takes forever to think. I'd rather checkmate you right away. #sprecher:botHenry #stimmung:laechelt
Check, check, check, and then mate. That's how I picture it. #sprecher:botHenry #stimmung:laechelt
Most of the time I don't even get to the first check. Then my king suddenly stands funny. #sprecher:botHenry #stimmung:laechelt
-> bot_henry_rat ->
-> bot_henry_angebot

=== bot_henry_wieder ===
{partienHerausfordererHenry >= siegeHerausfordererHenry + 1:Rematch? This time I'll mate you even faster.|Well? Now for real. This time the mate will work.} #sprecher:botHenry #stimmung:laechelt
{siegeHerausfordererHenry == 0: -> bot_henry_rat ->}
-> bot_henry_angebot

=== bot_henry_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He attacks like a boy throwing stones. Dodge, and look for where his king stands unguarded. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Lots of checks, not much plan. Stay calm, count his attackers, and the storm blows over. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He storms ahead, and your king is still standing in a draft. Close the door first, then think about the counterattack. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_henry_angebot ===
+ [“Let's play.”]
    -> bot_henry_partie
+ [“Not now.”]
    Then I'll just shoot some hoops. #sprecher:botHenry #stimmung:neutral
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
        Okay. Luis says I should look first and give check after. Maybe I'll try it. #sprecher:botHenry #stimmung:laechelt
    - siegeHerausfordererHenry == 2:
        {endeHerausfordererHenry == "matt":Checkmate again. And on me again. How does that work?|Lost again. And it's me again. How does that work?} #sprecher:botHenry #stimmung:ueberrascht
    - else:
        {endeHerausfordererHenry == "matt":What? Mate? But I was going to mate you!|What? I lost? But I was going to mate you!} #sprecher:botHenry #stimmung:ueberrascht
    }
- ausgangHerausfordererHenry == "niederlage":
    {
    - partienHerausfordererHenry >= siegeHerausfordererHenry + remisHerausfordererHenry + 2:
        {endeHerausfordererHenry == "matt":Checkmate again! I can do this!|Won again! I can do this!} #sprecher:botHenry #stimmung:lacht
    - else:
        {endeHerausfordererHenry == "matt":Mate! Told you so. Right away!|I won! Told you so. Right away!} #sprecher:botHenry #stimmung:lacht
    }
- ausgangHerausfordererHenry == "remis":
    {remisHerausfordererHenry >= 2:A draw again! Man. I went too fast.|A draw? Man. I went too fast.} #sprecher:botHenry #stimmung:laechelt
- else:
    Then I'll just shoot some hoops. #sprecher:botHenry #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_henry_partie
+ [“In a bit.”]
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
{amplatz:A boy holds up a booklet. On the cover, in big letters: TO THE CENTER!|A boy sits there holding up a booklet. On the cover, in big letters: TO THE CENTER!} #sprecher:erzaehler
I'm Moritz. I read that you bring your pieces to the center. So that's what I do. #sprecher:botMoritz #stimmung:laechelt
Knights to the center, bishops to the center, pawns to the center. Everything nicely in the center. #sprecher:botMoritz #stimmung:laechelt
Then everything's in the center, and I don't know what to do next. Neither does Felix from my chess group. #sprecher:botMoritz #stimmung:laechelt
-> bot_moritz_rat ->
-> bot_moritz_angebot

=== bot_moritz_wieder ===
I've read page two now. It's about plans. #sprecher:botMoritz #stimmung:laechelt
{siegeHerausfordererMoritz == 0: -> bot_moritz_rat ->}
-> bot_moritz_angebot

=== bot_moritz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He learned the first half of the rule and not the second. You need a plan for afterward, and he doesn't have one. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Good habits, but no goal. Whoever has a goal after the opening will lead him a merry dance. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His pieces are better placed than yours, I think. Copy him and develop everything first. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_moritz_angebot ===
+ [“Let's play.”]
    -> bot_moritz_partie
+ [“Not now.”]
    I'll keep reading in the meantime. #sprecher:botMoritz #stimmung:neutral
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
        Maybe something comes after the middle. Felix doesn't know either. #sprecher:botMoritz #stimmung:laechelt
    - siegeHerausfordererMoritz == 2:
        Everything in the middle again, lost again. I'll read the booklet again. #sprecher:botMoritz #stimmung:ueberrascht
    - else:
        Everything was in the center. And I still lost. That's not in the booklet. #sprecher:botMoritz #stimmung:ueberrascht
    }
- ausgangHerausfordererMoritz == "niederlage":
    {
    - partienHerausfordererMoritz >= siegeHerausfordererMoritz + remisHerausfordererMoritz + 2:
        Again! So the middle does help. #sprecher:botMoritz #stimmung:lacht
    - else:
        I won! See? Center! #sprecher:botMoritz #stimmung:lacht
    }
- ausgangHerausfordererMoritz == "remis":
    {remisHerausfordererMoritz >= 2:Another draw. Right in the middle between winning and losing.|A draw. Right in the middle between winning and losing.} #sprecher:botMoritz #stimmung:laechelt
- else:
    I'll keep reading in the meantime. #sprecher:botMoritz #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_moritz_partie
+ [“In a bit.”]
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
{amplatz:A girl in a purple sweater taps her foot to a beat only she can hear.|A girl in a purple sweater sits there tapping her foot to a beat only she can hear.} #sprecher:erzaehler
Hey. Derya. My train doesn't come for an hour. Chess? #sprecher:botDerya #stimmung:laechelt
I hunt for forks faster than anyone in my class, and faster than my cousin Yusuf. Finding them is another thing. #sprecher:botDerya #stimmung:laechelt
It's just my own mistakes I don't see as fast. They're quieter. #sprecher:botDerya #stimmung:laechelt
-> bot_derya_rat ->
-> bot_derya_angebot

=== bot_derya_wieder ===
My train's late. As always. {partienHerausfordererDerya > 0:Another game|A game}? #sprecher:botDerya #stimmung:laechelt
{siegeHerausfordererDerya == 0: -> bot_derya_rat ->}
-> bot_derya_angebot

=== bot_derya_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She sees the fork and not the trap. Let her strike where the flash is only an illusion. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Quick as a telegraph. Watch the squares your pieces stand on, and her lightning strikes nothing. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She sees tactics faster than you. Leave nothing undefended, or the lightning strikes at once. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_derya_angebot ===
+ [“Let's play.”]
    -> bot_derya_partie
+ [“Not now.”]
    Okay. Back to my music. #sprecher:botDerya #stimmung:neutral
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
        I think you hear my mistakes better than I do. That's creepy. #sprecher:botDerya #stimmung:laechelt
    - siegeHerausfordererDerya == 2:
        Again? My mistakes really are too quiet. #sprecher:botDerya #stimmung:ueberrascht
    - else:
        Oops. No fork for me this time, only my own mistakes. Well played. #sprecher:botDerya #stimmung:ueberrascht
    }
- ausgangHerausfordererDerya == "niederlage":
    {
    - partienHerausfordererDerya >= siegeHerausfordererDerya + remisHerausfordererDerya + 2:
        Again! This time I really looked. #sprecher:botDerya #stimmung:lacht
    - else:
        Zap! I won. I don't even remember if there was a fork. #sprecher:botDerya #stimmung:lacht
    }
- ausgangHerausfordererDerya == "remis":
    {remisHerausfordererDerya >= 2:Another draw. Then one more, until the train comes.|A draw. Then one more, until the train comes.} #sprecher:botDerya #stimmung:laechelt
- else:
    Okay. Back to my music. #sprecher:botDerya #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_derya_partie
+ [“In a bit.”]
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
{amplatz:A young man comes over from the fruit stand, counting apples under his breath. Then he pulls out a small board.|A young man counts something off on his fingers under his breath. Then he pulls out a small board.} #sprecher:erzaehler
I'm Jakob, and I live with Pia and Ella by the market. I like it when the board empties out. #sprecher:botJakob #stimmung:laechelt
Ideally trade, trade, trade, until only kings and pawns are left. Then I'd be good. #sprecher:botJakob #stimmung:laechelt
Only, I usually lose something before I get around to trading. Doesn't bother me, though. #sprecher:botJakob #stimmung:laechelt
-> bot_jakob_rat ->
-> bot_jakob_angebot

=== bot_jakob_wieder ===
I've practiced not giving away pawns anymore. Almost. #sprecher:botJakob #stimmung:laechelt
{siegeHerausfordererJakob == 0: -> bot_jakob_rat ->}
-> bot_jakob_angebot

=== bot_jakob_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He clears the board like a merchant packing up his stall in the evening. Hold on to your pawns, and there's nothing left for him. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    For him an endgame is a warm room. Take the pawns he drops before he gets there. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He knows his way around endgames, better than you, I suspect. Better to play for the attack before that. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_jakob_angebot ===
+ [“Let's play.”]
    -> bot_jakob_partie
+ [“Not now.”]
    Okay. I'll keep counting. #sprecher:botJakob #stimmung:neutral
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
        I'm practicing trading now. And not losing anything before that. #sprecher:botJakob #stimmung:laechelt
    - siegeHerausfordererJakob == 2:
        Lost again before the board was empty. You won't let me trade. #sprecher:botJakob #stimmung:ueberrascht
    - else:
        Hm. I never even got to the trading. Too much ran away from me before that. #sprecher:botJakob #stimmung:ueberrascht
    }
- ausgangHerausfordererJakob == "niederlage":
    {
    - partienHerausfordererJakob >= siegeHerausfordererJakob + remisHerausfordererJakob + 2:
        Won again. This time the trading worked. #sprecher:botJakob #stimmung:lacht
    - else:
        I won! All that's missing is an endgame with king and pawn. That would be my favorite ending. #sprecher:botJakob #stimmung:lacht
    }
- ausgangHerausfordererJakob == "remis":
    {remisHerausfordererJakob >= 2:Another draw. Then we share it fairly.|A draw. Fairly shared, that's a nice ending too.} #sprecher:botJakob #stimmung:laechelt
- else:
    Okay. I'll keep counting. #sprecher:botJakob #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_jakob_partie
+ [“In a bit.”]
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
{amplatz:Among the trees stands a man with a notebook, gazing up into the treetops.|A man with a notebook is watching the birds.} #sprecher:erzaehler
Ah, company. Rolf. I'm searching for the most beautiful move in the world. #sprecher:botRolf #stimmung:laechelt
My daughter Lina marches up ahead, and I dream along behind. Of a queen sacrifice and mate with a pawn. #sprecher:botRolf #stimmung:laechelt
Unfortunately I usually only find the beautiful move. The quiet one that wins, I never see. #sprecher:botRolf #stimmung:laechelt
-> bot_rolf_rat ->
-> bot_rolf_angebot

=== bot_rolf_wieder ===
I've found a new beautiful move. May I try it out on you? #sprecher:botRolf #stimmung:laechelt
{siegeHerausfordererRolf == 0: -> bot_rolf_rat ->}
-> bot_rolf_angebot

=== bot_rolf_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A kindred spirit. He looks for beauty and forgets the board. Play calmly and let him dream. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A kindred spirit, I'm afraid. Whoever looks only for fireworks overlooks the quiet move. You play the quiet ones. #sprecher:ambrose #stimmung:nachdenklich
- else:
    A kindred spirit. His sacrifices are bold, and you can't refute them yet. Don't take everything he gives you. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_rolf_angebot ===
+ [“Let's play.”]
    -> bot_rolf_partie
+ [“Not now.”]
    All right. I'll keep looking for the most beautiful move. #sprecher:botRolf #stimmung:neutral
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
        You find the quiet moves. Lina says I should learn from you. #sprecher:botRolf #stimmung:laechelt
    - siegeHerausfordererRolf == 2:
        Another beautiful move that lost. I have a whole notebook of them. #sprecher:botRolf #stimmung:ueberrascht
    - else:
        Ah. Another beautiful move that didn't win. I'll write it down anyway. #sprecher:botRolf #stimmung:ueberrascht
    }
- ausgangHerausfordererRolf == "niederlage":
    {
    - partienHerausfordererRolf >= siegeHerausfordererRolf + remisHerausfordererRolf + 2:
        Right again! Another beautiful move that wins. That's a good day. #sprecher:botRolf #stimmung:lacht
    - else:
        Did you see that sacrifice? I think it was even sound! #sprecher:botRolf #stimmung:lacht
    }
- ausgangHerausfordererRolf == "remis":
    {remisHerausfordererRolf >= 2:Another draw. Not a beautiful finish, but an honest one.|A draw. Not a beautiful finish, but an honest one.} #sprecher:botRolf #stimmung:laechelt
- else:
    Then I'll keep searching. #sprecher:botRolf #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_rolf_partie
+ [“In a bit.”]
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
{amplatz:An elderly gentleman with garden shears nods to you over the hedge.|An elderly gentleman with a white beard gives you a friendly nod.} #sprecher:erzaehler
{tageszeit == "morgen":Wolff, good morning.|{tageszeit == "abend" or tageszeit == "nacht":Wolff, good evening.|Wolff, good day.}} My great-grandfather came here from Germany a hundred years ago. #sprecher:botHerrWolff #stimmung:laechelt
In his suitcase he had three shirts and a chessboard. I still have the board. #sprecher:botHerrWolff #stimmung:laechelt
I play without tricks, one move at a time. My grandson Tom charges ahead; I don't. #sprecher:botHerrWolff #stimmung:laechelt
-> bot_herr_wolff_rat ->
-> bot_herr_wolff_angebot

=== bot_herr_wolff_wieder ===
{abschiedGesehen:The championship, eh? Tom read it to me from the paper, twice.|The old board is waiting.} {partienHerausfordererHerrWolff > 0:Another|A} game? #sprecher:botHerrWolff #stimmung:laechelt
{siegeHerausfordererHerrWolff == 0: -> bot_herr_wolff_rat ->}
-> bot_herr_wolff_angebot

=== bot_herr_wolff_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    An honest player without any tricks. He makes mistakes like every beginner; you just have to take them. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A board that came across the ocean, like so many things. He plays simply. Whoever plays simply and precisely wins. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He's no magician, but he plays solidly. Anyone who still leaves pieces hanging these days will lose to him too. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_herr_wolff_angebot ===
+ [“Let's play.”]
    -> bot_herr_wolff_partie
+ [“Not now.”]
    All right. The hedge is waiting anyway. #sprecher:botHerrWolff #stimmung:neutral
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
        So many wins! Next time I'll bring out the good teapot. My wife only uses it for guests. #sprecher:botHerrWolff #stimmung:laechelt
    - siegeHerausfordererHerrWolff == 2:
        Played well again. My great-grandfather would have nodded twice. #sprecher:botHerrWolff #stimmung:ueberrascht
    - else:
        Well played. My great-grandfather would have nodded. That was all the praise we ever gave. #sprecher:botHerrWolff #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrWolff == "niederlage":
    {
    - partienHerausfordererHerrWolff >= siegeHerausfordererHerrWolff + remisHerausfordererHerrWolff + 2:
        Won again. The old board is on my side today. #sprecher:botHerrWolff #stimmung:lacht
    - else:
        I won. Without tricks. So that works too. #sprecher:botHerrWolff #stimmung:lacht
    }
- ausgangHerausfordererHerrWolff == "remis":
    {remisHerausfordererHerrWolff >= 2:Another draw. The board didn't want a winner today.|A draw. The board didn't want a winner today.} #sprecher:botHerrWolff #stimmung:laechelt
- else:
    All right. The hedge is waiting anyway. #sprecher:botHerrWolff #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_herr_wolff_partie
+ [“In a bit.”]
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
{amplatz:A boy mutters moves to himself: knight f3, bishop c4, kingside castling.|A boy counts moves off on his fingers: knight f3, bishop c4, kingside castling.} #sprecher:erzaehler
Oh, hi. Felix. I'm memorizing openings. Ten moves deep. #sprecher:botFelix #stimmung:laechelt
The first ten moves I play like a grandmaster. At least that's what Moritz says. #sprecher:botFelix #stimmung:laechelt
After that I'm not so sure. Then I'd rather play something quiet. #sprecher:botFelix #stimmung:laechelt
-> bot_felix_rat ->
-> bot_felix_angebot

=== bot_felix_wieder ===
I've learned a new opening. Want to try it out? #sprecher:botFelix #stimmung:laechelt
{siegeHerausfordererFelix == 0: -> bot_felix_rat ->}
-> bot_felix_angebot

=== bot_felix_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He learned ten moves like a poem. Leave the poem early, and he's left without a script. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He knows the start of the song, not the verses. Play solidly; the game begins after move ten. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He comes out of the opening well, better than you, I'm afraid. Hold out until the middlegame, then he gets unsure. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_felix_angebot ===
+ [“Let's play.”]
    -> bot_felix_partie
+ [“Not now.”]
    Okay, then I'll keep studying. #sprecher:botFelix #stimmung:neutral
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
        I'm learning the middlegame now. Moritz says there's nothing in it. He's wrong. #sprecher:botFelix #stimmung:laechelt
    - siegeHerausfordererFelix == 2:
        After move ten again. I need to learn more. #sprecher:botFelix #stimmung:ueberrascht
    - else:
        That wasn't in any of my notebooks. I think I need to learn eleven moves. #sprecher:botFelix #stimmung:ueberrascht
    }
- ausgangHerausfordererFelix == "niederlage":
    {
    - partienHerausfordererFelix >= siegeHerausfordererFelix + remisHerausfordererFelix + 2:
        Won again! This time I knew what I was doing up to move twelve. #sprecher:botFelix #stimmung:lacht
    - else:
        I won! And all according to plan. Well, up to move ten. #sprecher:botFelix #stimmung:lacht
    }
- ausgangHerausfordererFelix == "remis":
    {remisHerausfordererFelix >= 2:Another draw. That's one way to survive the opening too.|A draw. That's one way to survive the opening too.} #sprecher:botFelix #stimmung:laechelt
- else:
    Okay, then I'll keep studying. #sprecher:botFelix #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_felix_partie
+ [“In a bit.”]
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
{amplatz:A young woman stands on the bank, a fishing rod beside her. The float drifts quietly on the water.|A young woman with a fishing rod over her shoulder gives you a nod.} #sprecher:erzaehler
Shh. The fish hear everything. I'm Ronja. #sprecher:botRonja #stimmung:laechelt
Fishing teaches you to wait. My friend Clara never learns that. #sprecher:botRonja #stimmung:laechelt
I want to defend and wait until you try something. Only, while I'm waiting I sometimes forget where my queen is. #sprecher:botRonja #stimmung:laechelt
-> bot_ronja_rat ->
-> bot_ronja_angebot

=== bot_ronja_wieder ===
The fish aren't biting. Maybe you will? #sprecher:botRonja #stimmung:laechelt
{siegeHerausfordererRonja == 0: -> bot_ronja_rat ->}
-> bot_ronja_angebot

=== bot_ronja_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She waits like an angler, but her bait is thin. Play a quiet plan, and she'll have nothing to catch. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Patience is her fishing rod. Don't try anything wild, or you'll end up on her hook. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She waits for your mistake, and today you still make some. Play simply and check every move. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.|That should go well. Don't underestimate it, though; pride comes before the mate.|Here you're the stronger one. Even so, play every move as if it were your last.|You can manage this. Still, count before you capture.|A friendly opponent for today. Friendly doesn't mean harmless.|You have the edge. Don't give it away in the first ten moves.|Very doable. Take your time anyway, you have it.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.|This opponent is stronger than you, I'd rather tell you beforehand. But the stronger ones lose too when they underestimate you.|Steeply uphill, my dear. Take some cards and see how far you get.|In your place I'd play carefully and learn a lot. Winning is hard, but not forbidden.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.|That's a mountain without a path, today at least. Try it if you like. But take every card with you.|Far above you. I won't stop you, just don't say afterward that I didn't warn you.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [How do you know that? #gedanke]
- I spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_ronja_angebot ===
+ [“Let's play.”]
    -> bot_ronja_partie
+ [“Not now.”]
    Okay. Back to fishing. #sprecher:botRonja #stimmung:neutral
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
        You're a clever fish. Clara should watch this. #sprecher:botRonja #stimmung:laechelt
    - siegeHerausfordererRonja == 2:
        Again you tried nothing I could catch. You learn fast. #sprecher:botRonja #stimmung:ueberrascht
    - else:
        Hm. This time you didn't try anything I could catch. #sprecher:botRonja #stimmung:ueberrascht
    }
- ausgangHerausfordererRonja == "niederlage":
    {
    - partienHerausfordererRonja >= siegeHerausfordererRonja + remisHerausfordererRonja + 2:
        Another bite. I waited very quietly. #sprecher:botRonja #stimmung:lacht
    - else:
        Got a bite! I knew you'd try something. #sprecher:botRonja #stimmung:lacht
    }
- ausgangHerausfordererRonja == "remis":
    {remisHerausfordererRonja >= 2:Another draw. No fish today. That's fine too.|A draw. No fish today. That's fine too.} #sprecher:botRonja #stimmung:laechelt
- else:
    Okay. Back to fishing. #sprecher:botRonja #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_ronja_partie
+ [“In a bit.”]
    -> END
