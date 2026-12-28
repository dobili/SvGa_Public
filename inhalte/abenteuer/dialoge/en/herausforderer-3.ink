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
VAR rivertonMontagGesehen = false
VAR ausgangCapitalArenaFinale = ""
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
VAR partienHerausfordererHerrKrause = 0
VAR remisHerausfordererHerrKrause = 0
VAR getroffenBotLina = false
VAR spieltBotLina = false
VAR ausgangHerausfordererLina = ""
VAR siegeHerausfordererLina = 0
VAR partienHerausfordererLina = 0
VAR remisHerausfordererLina = 0
VAR getroffenBotPia = false
VAR spieltBotPia = false
VAR ausgangHerausfordererPia = ""
VAR siegeHerausfordererPia = 0
VAR partienHerausfordererPia = 0
VAR remisHerausfordererPia = 0
VAR getroffenBotYusuf = false
VAR spieltBotYusuf = false
VAR ausgangHerausfordererYusuf = ""
VAR siegeHerausfordererYusuf = 0
VAR partienHerausfordererYusuf = 0
VAR remisHerausfordererYusuf = 0
VAR getroffenBotSvenja = false
VAR spieltBotSvenja = false
VAR ausgangHerausfordererSvenja = ""
VAR siegeHerausfordererSvenja = 0
VAR partienHerausfordererSvenja = 0
VAR remisHerausfordererSvenja = 0
VAR getroffenBotPhilipp = false
VAR spieltBotPhilipp = false
VAR ausgangHerausfordererPhilipp = ""
VAR siegeHerausfordererPhilipp = 0
VAR partienHerausfordererPhilipp = 0
VAR remisHerausfordererPhilipp = 0
VAR getroffenBotFrauAlbrecht = false
VAR spieltBotFrauAlbrecht = false
VAR ausgangHerausfordererFrauAlbrecht = ""
VAR siegeHerausfordererFrauAlbrecht = 0
VAR partienHerausfordererFrauAlbrecht = 0
VAR remisHerausfordererFrauAlbrecht = 0
VAR getroffenBotElla = false
VAR spieltBotElla = false
VAR ausgangHerausfordererElla = ""
VAR siegeHerausfordererElla = 0
VAR partienHerausfordererElla = 0
VAR remisHerausfordererElla = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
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
{amplatz:A man with a hammer on his belt is inspecting the farm's fences.|A man with a hammer on his belt is looking around the farmyard.} #sprecher:erzaehler
Krause. I build fences, here on the farm and on the board, unlike Bernd next door. #sprecher:botHerrKrause #stimmung:laechelt
Castle early, pawns in front, fence closed. Then wait. #sprecher:botHerrKrause #stimmung:laechelt
I don't like attacking. While I'm waiting, though, I sometimes miss what comes over the fence. #sprecher:botHerrKrause #stimmung:laechelt
-> bot_herr_krause_rat ->
-> bot_herr_krause_angebot

=== bot_herr_krause_wieder ===
New fence, higher than before. Want to get over it? #sprecher:botHerrKrause #stimmung:laechelt
{siegeHerausfordererHerrKrause == 0: -> bot_herr_krause_rat ->}
-> bot_herr_krause_angebot

=== bot_herr_krause_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He builds fences and dozes behind them. Threaten something over the fence; he notices late. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Behind his fence he's safe; in front of it he sleeps. Make small threats, one after another. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His fence holds, and your attacks are still too impetuous. Build your own fence first. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_krause_angebot ===
+ [“Let's play.”]
    -> bot_herr_krause_partie
+ [“Not now.”]
    All right. I've got work to do. #sprecher:botHerrKrause #stimmung:neutral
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
    {
    - siegeHerausfordererHerrKrause >= 3:
        Bernd is already laughing at my fences. For you, I don't mind. #sprecher:botHerrKrause #stimmung:laechelt
    - siegeHerausfordererHerrKrause == 2:
        Over the fence again. I need barbed wire. #sprecher:botHerrKrause #stimmung:ueberrascht
    - else:
        Something did come over the fence after all. I'll have to build higher. #sprecher:botHerrKrause #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrKrause == "niederlage":
    {
    - partienHerausfordererHerrKrause >= siegeHerausfordererHerrKrause + remisHerausfordererHerrKrause + 2:
        The fence held again. Bernd should come and look. #sprecher:botHerrKrause #stimmung:lacht
    - else:
        Fence held. And I won in the end after all. #sprecher:botHerrKrause #stimmung:lacht
    }
- ausgangHerausfordererHerrKrause == "remis":
    {remisHerausfordererHerrKrause >= 2:Another draw. Fence against fence.|A draw. Fence against fence.} #sprecher:botHerrKrause #stimmung:laechelt
- else:
    All right. I've got work to do. #sprecher:botHerrKrause #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_herr_krause_partie
+ [“In a bit.”]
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
{amplatz:A girl stands at attention like a soldier and salutes you with her hand at her forehead.|A girl snaps to attention like a soldier and salutes you with her hand at her forehead.} #sprecher:erzaehler
Lina, at your service! My pawns march forward. Always. #sprecher:botLina #stimmung:laechelt
Castling? Nah. My king stays in the middle and watches. #sprecher:botLina #stimmung:laechelt
He's surprised sometimes. So is my father Rolf, back in the woods. #sprecher:botLina #stimmung:laechelt
-> bot_lina_rat ->
-> bot_lina_angebot

=== bot_lina_wieder ===
The pawns are ready again. Fall in? #sprecher:botLina #stimmung:laechelt
{siegeHerausfordererLina == 0: -> bot_lina_rat ->}
-> bot_lina_angebot

=== bot_lina_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Her king stands in the center like a signpost in a storm. Open the lines, and he falls. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Her pawns march, her king waits unprotected. Castle yourself, then open the center. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her march is wild, and wild play still throws you off. Get your king to safety first. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_lina_angebot ===
+ [“Let's play.”]
    -> bot_lina_partie
+ [“Not now.”]
    Then I'll march on alone. #sprecher:botLina #stimmung:neutral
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
    {
    - siegeHerausfordererLina >= 3:
        Maybe I'll castle after all. But only once. #sprecher:botLina #stimmung:laechelt
    - siegeHerausfordererLina == 2:
        My king was surprised again. And with good reason again. #sprecher:botLina #stimmung:ueberrascht
    - else:
        My king was surprised. This time with good reason. #sprecher:botLina #stimmung:ueberrascht
    }
- ausgangHerausfordererLina == "niederlage":
    {
    - partienHerausfordererLina >= siegeHerausfordererLina + remisHerausfordererLina + 2:
        Another breakthrough! The pawns know the way now. #sprecher:botLina #stimmung:lacht
    - else:
        Breakthrough! The pawns have arrived! #sprecher:botLina #stimmung:lacht
    }
- ausgangHerausfordererLina == "remis":
    {remisHerausfordererLina >= 2:Another draw. The pawns are taking a rest.|A draw. The pawns are taking a rest.} #sprecher:botLina #stimmung:laechelt
- else:
    Then I'll march on alone. #sprecher:botLina #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_lina_partie
+ [“In a bit.”]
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
{amplatz:A young woman twirls a chess queen between her fingers like a lucky charm.|A young woman sits there twirling a chess queen between her fingers like a lucky charm.} #sprecher:erzaehler
I'm Pia. This is my queen. She's the best piece on the board, and she knows it. #sprecher:botPia #stimmung:laechelt
When the path is clear, she attacks. Boom. Against strong players it is rarely clear. #sprecher:botPia #stimmung:laechelt
Jakob always wants to trade her off. Sometimes I trade her myself by accident. And when someone chases her away, I forget what I wanted. #sprecher:botPia #stimmung:laechelt
-> bot_pia_rat ->
-> bot_pia_angebot

=== bot_pia_wieder ===
{partienHerausfordererPia > 0:My queen has recovered. Another one?|My queen is ready. A game?} #sprecher:botPia #stimmung:laechelt
{siegeHerausfordererPia == 0: -> bot_pia_rat ->}
-> bot_pia_angebot

=== bot_pia_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Her queen is her only plan. Chase it with tempo, and the game is yours. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She has a queen as her bodyguard. Drive it away with moves that gain something, and Pia is left without a plan. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her queen is fast and strong. Leave nothing open that she can reach in one move. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_pia_angebot ===
+ [“Let's play.”]
    -> bot_pia_partie
+ [“Not now.”]
    Okay. My queen will wait. #sprecher:botPia #stimmung:neutral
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
    {
    - siegeHerausfordererPia >= 3:
        Maybe she isn't the best after all. Please don't tell her. #sprecher:botPia #stimmung:laechelt
    - siegeHerausfordererPia == 2:
        Again! My queen is offended. #sprecher:botPia #stimmung:ueberrascht
    - else:
        My queen didn't have a good day. And I sent her the wrong way, too. #sprecher:botPia #stimmung:ueberrascht
    }
- ausgangHerausfordererPia == "niederlage":
    {
    - partienHerausfordererPia >= siegeHerausfordererPia + remisHerausfordererPia + 2:
        Boom again! She's really warmed up. #sprecher:botPia #stimmung:lacht
    - else:
        Boom! I told you, she's the best. #sprecher:botPia #stimmung:lacht
    }
- ausgangHerausfordererPia == "remis":
    {remisHerausfordererPia >= 2:Another draw. My queen needs a break.|A draw. My queen needs a break.} #sprecher:botPia #stimmung:laechelt
- else:
    Okay. My queen will wait. #sprecher:botPia #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_pia_partie
+ [“In a bit.”]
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
{amplatz:A young man looks over at the canal as if he were already counting the rings his pebbles are about to make.|A young man turns a flat pebble between his fingers as if he were already counting the rings on the water.} #sprecher:erzaehler
Hey. Yusuf. I like to calculate short and fast. Two moves, three moves, bam. #sprecher:botYusuf #stimmung:laechelt
When I see a combination, I play it right away, just like my cousin Derya. I just don't see as many as I'd like. #sprecher:botYusuf #stimmung:laechelt
Pawn structure? Endgame? Boring. I want things to go bang. #sprecher:botYusuf #stimmung:laechelt
-> bot_yusuf_rat ->
-> bot_yusuf_angebot

=== bot_yusuf_wieder ===
{partienHerausfordererYusuf > 0:Another one|A game}? I'm in the mood for a bang. #sprecher:botYusuf #stimmung:laechelt
{siegeHerausfordererYusuf == 0: -> bot_yusuf_rat ->}
-> bot_yusuf_angebot

=== bot_yusuf_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He calculates short, not far. Keep the position calm, and he'll find nothing that goes bang. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Quick-witted and impatient. Trade down and lead him into the endgame; he gets bored there. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He sees short combinations faster than you. Before every move, ask what's hanging. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_yusuf_angebot ===
+ [“Let's play.”]
    -> bot_yusuf_partie
+ [“Not now.”]
    {amplatz:Then I'll keep throwing pebbles.|Then I'll go throw pebbles later.} #sprecher:botYusuf #stimmung:neutral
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
    {
    - siegeHerausfordererYusuf >= 3:
        Okay, I admit it: combinations need a good position too. Don't tell Derya. #sprecher:botYusuf #stimmung:laechelt
    - siegeHerausfordererYusuf == 2:
        No bang again. You play too tidily for me. #sprecher:botYusuf #stimmung:ueberrascht
    - else:
        I was looking for a combination and forgot about my own pieces. #sprecher:botYusuf #stimmung:ueberrascht
    }
- ausgangHerausfordererYusuf == "niederlage":
    {
    - partienHerausfordererYusuf >= siegeHerausfordererYusuf + remisHerausfordererYusuf + 2:
        Bam again! This time I really calculated. #sprecher:botYusuf #stimmung:lacht
    - else:
        Bam! See, sometimes it does go bang. #sprecher:botYusuf #stimmung:lacht
    }
- ausgangHerausfordererYusuf == "remis":
    {remisHerausfordererYusuf >= 2:A draw again! No bang again? Too bad.|A draw? No bang? Too bad.} #sprecher:botYusuf #stimmung:laechelt
- else:
    {amplatz:Then I'll keep throwing pebbles.|Then I'll go throw pebbles later.} #sprecher:botYusuf #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_yusuf_partie
+ [“In a bit.”]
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
{amplatz:A young woman looks at the barge in the canal and smiles as if she'd had an idea.|A young woman sits there smiling as if she'd had an idea.} #sprecher:erzaehler
Hi. Svenja. I'm dreaming of the great sacrifice. #sprecher:botSvenja #stimmung:laechelt
Rook gone, queen gone, and in the end mate with the knight. That's my dream. #sprecher:botSvenja #stimmung:laechelt
My brother Philipp counts coins; I count dreams. Usually I'm one move short at the end. #sprecher:botSvenja #stimmung:laechelt
-> bot_svenja_rat ->
-> bot_svenja_angebot

=== bot_svenja_wieder ===
I've dreamed up a new sacrifice. Will you play along? #sprecher:botSvenja #stimmung:laechelt
{siegeHerausfordererSvenja == 0: -> bot_svenja_rat ->}
-> bot_svenja_angebot

=== bot_svenja_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A sacrifice without calculation is a letter without an address. Take what she gives you, and count it over. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She sacrifices with her heart. Accept the sacrifice, but count whether she's a move short at the end. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her sacrifices are bold, and some of them work. Take nothing before you've counted it over. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_svenja_angebot ===
+ [“Let's play.”]
    -> bot_svenja_partie
+ [“Not now.”]
    Then I'll keep dreaming. #sprecher:botSvenja #stimmung:neutral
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
    {
    - siegeHerausfordererSvenja >= 3:
        Philipp says I should count first and dream after. Boring, but maybe he's right. #sprecher:botSvenja #stimmung:laechelt
    - siegeHerausfordererSvenja == 2:
        One move short again. I think I'm always missing the same ones. #sprecher:botSvenja #stimmung:ueberrascht
    - else:
        One move short again. But the sacrifice was beautiful, wasn't it? #sprecher:botSvenja #stimmung:ueberrascht
    }
- ausgangHerausfordererSvenja == "niederlage":
    {
    - partienHerausfordererSvenja >= siegeHerausfordererSvenja + remisHerausfordererSvenja + 2:
        It worked again! Another dream come true! #sprecher:botSvenja #stimmung:lacht
    - else:
        I won! Almost like in my dream. I can't believe it. #sprecher:botSvenja #stimmung:lacht
    }
- ausgangHerausfordererSvenja == "remis":
    {remisHerausfordererSvenja >= 2:Another draw. Half a dream.|A draw. Half a dream.} #sprecher:botSvenja #stimmung:laechelt
- else:
    Then I'll keep dreaming. #sprecher:botSvenja #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_svenja_partie
+ [“In a bit.”]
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
{amplatz:A young man in a green shirt is counting coins from one hand into the other.|A young man in a green shirt sits there counting coins from one hand into the other.} #sprecher:erzaehler
Philipp, pleased to meet you. I manage the lock fees. Every coin counts. #sprecher:botPhilipp #stimmung:laechelt
Chess is just the same. A pawn is a coin. Whoever has more is richer. #sprecher:botPhilipp #stimmung:laechelt
My sister Svenja gives pieces away; I never do. I never turn down a pawn that's offered to me. #sprecher:botPhilipp #stimmung:laechelt
-> bot_philipp_rat ->
-> bot_philipp_angebot

=== bot_philipp_wieder ===
New game, new balance sheet? #sprecher:botPhilipp #stimmung:laechelt
{siegeHerausfordererPhilipp == 0: -> bot_philipp_rat ->}
-> bot_philipp_angebot

=== bot_philipp_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He counts pawns like a shopkeeper. Give him a poisoned one, and he'll bite. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He takes every pawn he's offered. Only offer him gifts that buy you time or an attack. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He counts material more precisely than you. Don't lose a pawn without a reason; he never gives it back. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_philipp_angebot ===
+ [“Let's play.”]
    -> bot_philipp_partie
+ [“Not now.”]
    All right. I'll keep counting. #sprecher:botPhilipp #stimmung:neutral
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
    {
    - siegeHerausfordererPhilipp >= 3:
        I think a king is worth more than all the coins. I'll have to redo my books. #sprecher:botPhilipp #stimmung:laechelt
    - siegeHerausfordererPhilipp == 2:
        Counted carefully again and still lost. The sums don't add up. #sprecher:botPhilipp #stimmung:ueberrascht
    - else:
        I counted every pawn. And I still lost. That doesn't fit in any ledger. #sprecher:botPhilipp #stimmung:ueberrascht
    }
- ausgangHerausfordererPhilipp == "niederlage":
    {
    - partienHerausfordererPhilipp >= siegeHerausfordererPhilipp + remisHerausfordererPhilipp + 2:
        In the black again. I'm keeping accounts on you. #sprecher:botPhilipp #stimmung:lacht
    - else:
        Balance: one game won, nothing given away. Very tidy. #sprecher:botPhilipp #stimmung:lacht
    }
- ausgangHerausfordererPhilipp == "remis":
    {remisHerausfordererPhilipp >= 2:Another draw. Balanced books.|A draw. Balanced books.} #sprecher:botPhilipp #stimmung:laechelt
- else:
    All right. I'll keep counting. #sprecher:botPhilipp #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_philipp_partie
+ [“In a bit.”]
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
{amplatz:A lady with loose white hair in a dark red blouse turns from the pavilion to you, as if she had just been studying a painting.|A lady with loose white hair in a dark red blouse sits there and looks up at you, as if she had just been studying a painting.} #sprecher:erzaehler
// Spieltest P6 Akt 2 (8.12.2026): Nach dem Montag stehen Bildschirmtische im Pavillon; sie schwärmt
// dann von dem, was war.
~ temp nachFinale = not (ausgangCapitalArenaFinale == "")
{nachFinale:Albrecht, pleased to meet you. Isn't it pretty, the pavilion? Almost the way it used to be.|{rivertonMontagGesehen:Albrecht, pleased to meet you. It was so pretty, the pavilion. Now it only glows.|Albrecht, pleased to meet you. Isn't it pretty, the pavilion?}} #sprecher:botFrauAlbrecht #stimmung:laechelt
At chess I look for the pretty things too. The move that looks like something. #sprecher:botFrauAlbrecht #stimmung:laechelt
The simple move would often have been better, says my pupil Ella. But it's so simple. #sprecher:botFrauAlbrecht #stimmung:laechelt
-> bot_frau_albrecht_rat ->
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_wieder ===
A game, if you like? I promise pretty moves. #sprecher:botFrauAlbrecht #stimmung:laechelt
{siegeHerausfordererFrauAlbrecht == 0: -> bot_frau_albrecht_rat ->}
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Finally someone with taste. Unfortunately she picks the beautiful move where the plain one wins. You play it plain. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She plays as elegantly as at a ball. Stick to the simple moves; the elegance costs her time. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her elegant moves are more dangerous than your plain ones, I'm afraid. Check them anyway; some are only decoration. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_albrecht_angebot ===
+ [“Let's play.”]
    -> bot_frau_albrecht_partie
+ [“Not now.”]
    {amplatz:Then I'll go on admiring the pavilion.|Then I'll go back to the pavilion later.} #sprecher:botFrauAlbrecht #stimmung:neutral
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
    {
    - siegeHerausfordererFrauAlbrecht >= 3:
        I think plain is a kind of beautiful too. I'll have to think about that. #sprecher:botFrauAlbrecht #stimmung:laechelt
    - siegeHerausfordererFrauAlbrecht == 2:
        Plain and good again. Ella will be pleased to hear that. #sprecher:botFrauAlbrecht #stimmung:ueberrascht
    - else:
        Well done. Plain, but good. I admire that. #sprecher:botFrauAlbrecht #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauAlbrecht == "niederlage":
    {
    - partienHerausfordererFrauAlbrecht >= siegeHerausfordererFrauAlbrecht + remisHerausfordererFrauAlbrecht + 2:
        Another pretty move that won. What a day. #sprecher:botFrauAlbrecht #stimmung:lacht
    - else:
        Did you see my prettiest move? Gorgeous, wasn't it? #sprecher:botFrauAlbrecht #stimmung:lacht
    }
- ausgangHerausfordererFrauAlbrecht == "remis":
    {remisHerausfordererFrauAlbrecht >= 2:Another draw. A pretty equilibrium.|A draw. A pretty equilibrium.} #sprecher:botFrauAlbrecht #stimmung:laechelt
- else:
    {amplatz:Then I'll go on admiring the pavilion.|Then I'll go back to the pavilion later.} #sprecher:botFrauAlbrecht #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_frau_albrecht_partie
+ [“In a bit.”]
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
{amplatz:A young woman with a short red bob takes out a notebook and writes moves in it, neatly one below the other.|A young woman with a short red bob sits there, takes out a notebook and writes moves in it, neatly one below the other.} #sprecher:erzaehler
I'm Ella. I play completely normally, no tricks. With all the mistakes you make when you're starting out. #sprecher:botElla #stimmung:laechelt
My coach, Mrs. Albrecht, says I'm a good yardstick. Whoever beats me has gotten better. #sprecher:botElla #stimmung:laechelt
I write down every game, Jakob's and Pia's too. That way you can see who's improving. #sprecher:botElla #stimmung:laechelt
-> bot_ella_rat ->
-> bot_ella_angebot

=== bot_ella_wieder ===
New page in the notebook. {partienHerausfordererElla > 0:Another|A} game? #sprecher:botElla #stimmung:laechelt
{siegeHerausfordererElla == 0: -> bot_ella_rat ->}
-> bot_ella_angebot

=== bot_ella_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    An honest measure, like a tailor's yardstick. I believe you've already outgrown it. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    An honest measure, like a tailor's yardstick. Today you'll find out how tall you are. #sprecher:ambrose #stimmung:nachdenklich
- else:
    An honest measure, like a tailor's yardstick. You don't quite measure up yet. Measure yourself anyway. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_ella_angebot ===
+ [“Let's play.”]
    -> bot_ella_partie
+ [“Not now.”]
    Then I won't write anything down. #sprecher:botElla #stimmung:neutral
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
    {
    - siegeHerausfordererElla >= 3:
        I have a whole page of just your wins. Mrs. Albrecht should see it. #sprecher:botElla #stimmung:laechelt
    - siegeHerausfordererElla == 2:
        Written down: won again. That's no accident anymore. #sprecher:botElla #stimmung:ueberrascht
    - else:
        Written down: won. You've gotten better. #sprecher:botElla #stimmung:ueberrascht
    }
- ausgangHerausfordererElla == "niederlage":
    {
    - partienHerausfordererElla >= siegeHerausfordererElla + remisHerausfordererElla + 2:
        Written down: lost again. But you keep coming back. I'm writing that down too. #sprecher:botElla #stimmung:lacht
    - else:
        Written down: lost. Next time maybe. #sprecher:botElla #stimmung:lacht
    }
- ausgangHerausfordererElla == "remis":
    {remisHerausfordererElla >= 2:Written down: another draw. Exactly even.|Written down: draw. Exactly even.} #sprecher:botElla #stimmung:laechelt
- else:
    Then I won't write anything down. #sprecher:botElla #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_ella_partie
+ [“In a bit.”]
    -> END
