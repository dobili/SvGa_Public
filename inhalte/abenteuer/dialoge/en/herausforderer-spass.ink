// Herausforderer, Spaß-Bots: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 8 und 9, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots
// Kiki, Onkel Otto, Tante Hilde, Bodo.
// Aufbau je Bot wie in herausforderer-1.ink: beim ersten Treffen Erzählzeile und Vorstellung
// (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann das Angebot.
// Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das Ergebnis
// noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und `siegeHerausforderer…`
// (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): `einschaetzung` und `einschaetzungGrob`
// setzt die App beim Ansprechen; Ambrose spricht nur, wenn er da ist (`ambroseFehlt`) und nennt
// {held} hier nicht beim Namen. Die Zeilen nennen keine Uhrzeit und keine Möbel (Ortstreue).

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
VAR getroffenBotKiki = false
VAR spieltBotKiki = false
VAR ausgangHerausfordererKiki = ""
VAR siegeHerausfordererKiki = 0
VAR partienHerausfordererKiki = 0
VAR remisHerausfordererKiki = 0
VAR getroffenBotOnkelOtto = false
VAR spieltBotOnkelOtto = false
VAR ausgangHerausfordererOnkelOtto = ""
VAR siegeHerausfordererOnkelOtto = 0
VAR partienHerausfordererOnkelOtto = 0
VAR remisHerausfordererOnkelOtto = 0
VAR getroffenBotTanteHilde = false
VAR spieltBotTanteHilde = false
VAR ausgangHerausfordererTanteHilde = ""
VAR siegeHerausfordererTanteHilde = 0
VAR partienHerausfordererTanteHilde = 0
VAR remisHerausfordererTanteHilde = 0
VAR getroffenBotBodo = false
VAR spieltBotBodo = false
VAR ausgangHerausfordererBodo = ""
VAR siegeHerausfordererBodo = 0
VAR partienHerausfordererBodo = 0
VAR remisHerausfordererBodo = 0
VAR endeHerausfordererBodo = ""

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Kiki

=== bot_kiki ===
{
- spieltBotKiki: -> bot_kiki_nachher
- not getroffenBotKiki: -> bot_kiki_erst
- else: -> bot_kiki_wieder
}

=== bot_kiki_erst ===
~ getroffenBotKiki = true
A girl with cotton candy in her hair is bouncing up and down. #sprecher:erzaehler
I'm Kiki! No, not the Kiki with the stream. The other one. The one without a ring light. #sprecher:botKiki #stimmung:laechelt
Everyone asks if I'm famous. I always say: Not yet! #sprecher:botKiki #stimmung:laechelt
In chess I just move whatever. Uncle Otto says it's like a raffle ticket: sometimes you win. #sprecher:botKiki #stimmung:laechelt
-> bot_kiki_rat ->
-> bot_kiki_angebot

=== bot_kiki_wieder ===
Another ticket? Uh, another game? #sprecher:botKiki #stimmung:laechelt
{siegeHerausfordererKiki == 0: -> bot_kiki_rat ->}
-> bot_kiki_angebot

=== bot_kiki_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She moves the way one draws raffle tickets: blind and cheerful. Look after your pieces, and the rest will come by itself. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A child at the raffle stand, fishing every move out of the bucket. Stay alert, sometimes she draws the grand prize. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She moves wildly, but today luck is on her side. Keep your pieces together. #sprecher:ambrose #stimmung:nachdenklich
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
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_kiki_angebot ===
+ [“Let's play.”]
    -> bot_kiki_partie
+ [“Not now.”]
    Then I'll just draw a ticket! #sprecher:botKiki #stimmung:neutral
    -> END

=== bot_kiki_partie ===
~ spieltBotKiki = true
~ ausgangHerausfordererKiki = ""
~ beginnePartie("herausforderer.kiki")
-> END

=== bot_kiki_nachher ===
~ spieltBotKiki = false
{
- ausgangHerausfordererKiki == "sieg":
    {
    - siegeHerausfordererKiki >= 3:
        You always get the jackpot. Are you famous? #sprecher:botKiki #stimmung:laechelt
    - siegeHerausfordererKiki == 2:
        Another blank! The tickets are bad today. #sprecher:botKiki #stimmung:ueberrascht
    - else:
        A dud! Oh well, next time. #sprecher:botKiki #stimmung:ueberrascht
    }
- ausgangHerausfordererKiki == "niederlage":
    {
    - partienHerausfordererKiki >= siegeHerausfordererKiki + remisHerausfordererKiki + 2:
        Jackpot again! I don't believe it! #sprecher:botKiki #stimmung:lacht
    - else:
        Grand prize! I won! #sprecher:botKiki #stimmung:lacht
    }
- ausgangHerausfordererKiki == "remis":
    {remisHerausfordererKiki >= 2:Another draw! Do I get a consolation prize?|A draw! Is that a consolation prize?} #sprecher:botKiki #stimmung:laechelt
- else:
    Then I'll just draw a ticket! #sprecher:botKiki #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_kiki_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Onkel Otto

=== bot_onkel_otto ===
{
- spieltBotOnkelOtto: -> bot_onkel_otto_nachher
- not getroffenBotOnkelOtto: -> bot_onkel_otto_erst
- else: -> bot_onkel_otto_wieder
}

=== bot_onkel_otto_erst ===
~ getroffenBotOnkelOtto = true
A man in a light green shirt, his fingers pink from cotton candy, laughs loudly at a joke only he has heard. #sprecher:erzaehler
Uncle Otto, that's what everyone here calls me, not just Kiki and Bodo. Cotton candy? #sprecher:botOnkelOtto #stimmung:laechelt
In chess I take whatever I can get. And if there's nothing to take, I move whatever. As long as it keeps spinning. #sprecher:botOnkelOtto #stimmung:laechelt
My Hilde says I play the way I make cotton candy: lots of air, not much inside. #sprecher:botOnkelOtto #stimmung:laechelt
-> bot_onkel_otto_rat ->
-> bot_onkel_otto_angebot

=== bot_onkel_otto_wieder ===
Ah, my favorite customer! Another round? #sprecher:botOnkelOtto #stimmung:laechelt
{siegeHerausfordererOnkelOtto == 0: -> bot_onkel_otto_rat ->}
-> bot_onkel_otto_angebot

=== bot_onkel_otto_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He snaps at everything like a child in a candy shop. Offer him nothing undefended. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A confectioner at the board: he takes anything that looks sweet. And sometimes he grabs blindly and misses. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He nibbles your pieces away, one after another. Hold on to them more tightly today. #sprecher:ambrose #stimmung:nachdenklich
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
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_onkel_otto_angebot ===
+ [“Let's play.”]
    -> bot_onkel_otto_partie
+ [“Not now.”]
    Cotton candy, then. #sprecher:botOnkelOtto #stimmung:neutral
    -> END

=== bot_onkel_otto_partie ===
~ spieltBotOnkelOtto = true
~ ausgangHerausfordererOnkelOtto = ""
~ beginnePartie("herausforderer.onkelOtto")
-> END

=== bot_onkel_otto_nachher ===
~ spieltBotOnkelOtto = false
{
- ausgangHerausfordererOnkelOtto == "sieg":
    {
    - siegeHerausfordererOnkelOtto >= 3:
        Hilde says I should put more sugar in. In chess, she means. #sprecher:botOnkelOtto #stimmung:laechelt
    - siegeHerausfordererOnkelOtto == 2:
        Sold out again! You're my best customer. #sprecher:botOnkelOtto #stimmung:ueberrascht
    - else:
        Sold out! Well, it was tasty anyway. #sprecher:botOnkelOtto #stimmung:ueberrascht
    }
- ausgangHerausfordererOnkelOtto == "niederlage":
    {
    - partienHerausfordererOnkelOtto >= siegeHerausfordererOnkelOtto + remisHerausfordererOnkelOtto + 2:
        Bagged everything again! Everything's spinning today! #sprecher:botOnkelOtto #stimmung:lacht
    - else:
        Bagged everything that was lying around. Just like at the stand! #sprecher:botOnkelOtto #stimmung:lacht
    }
- ausgangHerausfordererOnkelOtto == "remis":
    {remisHerausfordererOnkelOtto >= 2:Another draw. Half a portion each.|A draw. Half a portion each.} #sprecher:botOnkelOtto #stimmung:laechelt
- else:
    Cotton candy, then. #sprecher:botOnkelOtto #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_onkel_otto_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Tante Hilde

=== bot_tante_hilde ===
{
- spieltBotTanteHilde: -> bot_tante_hilde_nachher
- not getroffenBotTanteHilde: -> bot_tante_hilde_erst
- else: -> bot_tante_hilde_wieder
}

=== bot_tante_hilde_erst ===
~ getroffenBotTanteHilde = true
An older woman in a yellow-and-white checked dress smiles kindly. #sprecher:erzaehler
Aunt Hilde. My Otto makes the cotton candy, I make sure nobody knocks over too many cans. #sprecher:botTanteHilde #stimmung:laechelt
In chess I'm careful. First I pay close attention, then I pay attention again, and then I play something crazy after all. Don't know why myself. #sprecher:botTanteHilde #stimmung:laechelt
Kiki and Bodo, our niece and nephew, play even wilder than I do. #sprecher:botTanteHilde #stimmung:laechelt
-> bot_tante_hilde_rat ->
-> bot_tante_hilde_angebot

=== bot_tante_hilde_wieder ===
Well, once more? I'll pay close attention this time, too. #sprecher:botTanteHilde #stimmung:laechelt
{siegeHerausfordererTanteHilde == 0: -> bot_tante_hilde_rat ->}
-> bot_tante_hilde_angebot

=== bot_tante_hilde_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She watches closely and then forgets what for. Wait patiently, her mistakes come on their own. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A careful lady with a die in her pocket. Play solidly; sooner or later the die rolls against her. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Today her die rolls right more often than you would like. Pay close attention. #sprecher:ambrose #stimmung:nachdenklich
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
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_tante_hilde_angebot ===
+ [“Let's play.”]
    -> bot_tante_hilde_partie
+ [“Not now.”]
    Then I'll keep watching the cans. #sprecher:botTanteHilde #stimmung:neutral
    -> END

=== bot_tante_hilde_partie ===
~ spieltBotTanteHilde = true
~ ausgangHerausfordererTanteHilde = ""
~ beginnePartie("herausforderer.tanteHilde")
-> END

=== bot_tante_hilde_nachher ===
~ spieltBotTanteHilde = false
{
- ausgangHerausfordererTanteHilde == "sieg":
    {
    - siegeHerausfordererTanteHilde >= 3:
        You pay more attention than I do. Why don't you watch the cans? #sprecher:botTanteHilde #stimmung:laechelt
    - siegeHerausfordererTanteHilde == 2:
        Oh dear, not paying attention again. #sprecher:botTanteHilde #stimmung:ueberrascht
    - else:
        Oh dear, I wasn't paying attention again. #sprecher:botTanteHilde #stimmung:ueberrascht
    }
- ausgangHerausfordererTanteHilde == "niederlage":
    {
    - partienHerausfordererTanteHilde >= siegeHerausfordererTanteHilde + remisHerausfordererTanteHilde + 2:
        Won again! And I still don't know how. #sprecher:botTanteHilde #stimmung:lacht
    - else:
        I won! And I don't even know how. #sprecher:botTanteHilde #stimmung:lacht
    }
- ausgangHerausfordererTanteHilde == "remis":
    {remisHerausfordererTanteHilde >= 2:Another draw. How nice, nobody has to be sad.|A draw. How nice, nobody has to be sad.} #sprecher:botTanteHilde #stimmung:laechelt
- else:
    Then I'll keep watching the cans. #sprecher:botTanteHilde #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_tante_hilde_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Bodo

=== bot_bodo ===
{
- spieltBotBodo: -> bot_bodo_nachher
- not getroffenBotBodo: -> bot_bodo_erst
- else: -> bot_bodo_wieder
}

=== bot_bodo_erst ===
~ getroffenBotBodo = true
A big guy in a yellow T-shirt is whistling along to the music from the stage. #sprecher:erzaehler
Bodo! I'd rather be at the bumper cars, but there aren't any here. So, the carousel. Way too slow. #sprecher:botBodo #stimmung:laechelt
In chess it's: full throttle at the king! And when I can't think of anything, bam, some move. #sprecher:botBodo #stimmung:laechelt
Aunt Hilde says I got Uncle Otto's speed. And Kiki got the luck. #sprecher:botBodo #stimmung:laechelt
-> bot_bodo_rat ->
-> bot_bodo_angebot

=== bot_bodo_wieder ===
Another round? Faster this time! #sprecher:botBodo #stimmung:laechelt
{siegeHerausfordererBodo == 0: -> bot_bodo_rat ->}
-> bot_bodo_angebot

=== bot_bodo_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He attacks like a billy goat trying to get through a fence, here one moment, there the next. Stay calm, the fence will hold. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A fairground brawler, like in my day. He charges, then moves blindly past the mark. Keep your king protected. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He barrels ahead, and today he often hits. Build your shelter first, then we shall see. #sprecher:ambrose #stimmung:nachdenklich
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
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_bodo_angebot ===
+ [“Let's play.”]
    -> bot_bodo_partie
+ [“Not now.”]
    Suit yourself. Vroom, vroom. #sprecher:botBodo #stimmung:neutral
    -> END

=== bot_bodo_partie ===
~ spieltBotBodo = true
~ ausgangHerausfordererBodo = ""
~ beginnePartie("herausforderer.bodo")
-> END

=== bot_bodo_nachher ===
~ spieltBotBodo = false
{
- ausgangHerausfordererBodo == "sieg":
    {
    - siegeHerausfordererBodo >= 3:
        You drive better than me. Like on the bumper cars. #sprecher:botBodo #stimmung:laechelt
    - siegeHerausfordererBodo == 2:
        Totaled again! One more! #sprecher:botBodo #stimmung:ueberrascht
    - else:
        Bam, total wreck! Again? #sprecher:botBodo #stimmung:ueberrascht
    }
- ausgangHerausfordererBodo == "niederlage":
    {
    - partienHerausfordererBodo >= siegeHerausfordererBodo + remisHerausfordererBodo + 2:
        {endeHerausfordererBodo == "matt":Full throttle and mate again! Vroom!|Full throttle and won again! Vroom!} #sprecher:botBodo #stimmung:lacht
    - else:
        {endeHerausfordererBodo == "matt":Full throttle and mate! That's how it's done!|Full throttle and a win! That's how it's done!} #sprecher:botBodo #stimmung:lacht
    }
- ausgangHerausfordererBodo == "remis":
    {remisHerausfordererBodo >= 2:Another draw? Boring. Like the carousel.|A draw? Boring. Like the carousel.} #sprecher:botBodo #stimmung:laechelt
- else:
    Suit yourself. Vroom, vroom. #sprecher:botBodo #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_bodo_partie
+ [“In a minute.”]
    -> END
