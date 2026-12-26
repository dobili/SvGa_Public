// Herausforderer, Gruppe 5: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 3, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 5: Nele, Lars, Jana, Frau Demir, Johanna, Marco, Katrin, Frau Romero.
// Ironwood (Pförtnerhaus, blaues und graues Stadthaus, Werkstatt, Werkhof, Museum, Kantine), Steinbruch (Bude).
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botDennis`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte, seine Familie), dann Ambroses
// Einschätzung, dann das Angebot. Nach der Partie öffnet die App denselben Knoten wieder;
// `spieltBot…` sagt, dass das Ergebnis noch nicht besprochen ist, die Hülle setzt
// `ausgangHerausforderer…` und `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…`
// füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen (Story-Bibel 5.2).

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
VAR getroffenBotNele = false
VAR spieltBotNele = false
VAR ausgangHerausfordererNele = ""
VAR siegeHerausfordererNele = 0
VAR partienHerausfordererNele = 0
VAR remisHerausfordererNele = 0
VAR getroffenBotLars = false
VAR spieltBotLars = false
VAR ausgangHerausfordererLars = ""
VAR siegeHerausfordererLars = 0
VAR partienHerausfordererLars = 0
VAR remisHerausfordererLars = 0
VAR getroffenBotJana = false
VAR spieltBotJana = false
VAR ausgangHerausfordererJana = ""
VAR siegeHerausfordererJana = 0
VAR partienHerausfordererJana = 0
VAR remisHerausfordererJana = 0
VAR getroffenBotFrauDemir = false
VAR spieltBotFrauDemir = false
VAR ausgangHerausfordererFrauDemir = ""
VAR siegeHerausfordererFrauDemir = 0
VAR partienHerausfordererFrauDemir = 0
VAR remisHerausfordererFrauDemir = 0
VAR getroffenBotJohanna = false
VAR spieltBotJohanna = false
VAR ausgangHerausfordererJohanna = ""
VAR siegeHerausfordererJohanna = 0
VAR partienHerausfordererJohanna = 0
VAR remisHerausfordererJohanna = 0
VAR getroffenBotMarco = false
VAR spieltBotMarco = false
VAR ausgangHerausfordererMarco = ""
VAR siegeHerausfordererMarco = 0
VAR partienHerausfordererMarco = 0
VAR remisHerausfordererMarco = 0
VAR getroffenBotKatrin = false
VAR spieltBotKatrin = false
VAR ausgangHerausfordererKatrin = ""
VAR siegeHerausfordererKatrin = 0
VAR partienHerausfordererKatrin = 0
VAR remisHerausfordererKatrin = 0
VAR getroffenBotFrauRomero = false
VAR spieltBotFrauRomero = false
VAR ausgangHerausfordererFrauRomero = ""
VAR siegeHerausfordererFrauRomero = 0
VAR partienHerausfordererFrauRomero = 0
VAR remisHerausfordererFrauRomero = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Nele

=== bot_nele ===
{
- spieltBotNele: -> bot_nele_nachher
- not getroffenBotNele: -> bot_nele_erst
- else: -> bot_nele_wieder
}

=== bot_nele_erst ===
~ getroffenBotNele = true
{amplatz:In the gatehouse a woman keeps an eye on the screens of the gate cameras.|A woman with blond curls nods to you.} #sprecher:erzaehler
Nele, gatekeeper. Nobody gets past here without me seeing them. #sprecher:botNele #stimmung:nachdenklich
At the board I stand like a wall and wait for your mistake. I rarely attack. But I forgive even more rarely. #sprecher:botNele #stimmung:laechelt
Mrs. Demir and Katrin from the works sometimes drop in for a game. I hold the wall against both of them. #sprecher:botNele #stimmung:laechelt
-> bot_nele_rat ->
-> bot_nele_angebot

=== bot_nele_wieder ===
Gate shut, board open. Ready? #sprecher:botNele #stimmung:laechelt
{siegeHerausfordererNele == 0: -> bot_nele_rat ->}
-> bot_nele_angebot

=== bot_nele_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She waits like a guard at the gate. Make no mistake, and she has nothing to do. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A wall, certainly. But walls have gates too. Look for hers calmly, without haste. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her wall is high, and every mistake gets punished. Play only safe moves today. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_nele_angebot ===
+ [“Let's play.”]
    -> bot_nele_partie
+ [“Not now.”]
    Then I'll keep standing guard. #sprecher:botNele #stimmung:neutral
    -> END

=== bot_nele_partie ===
~ spieltBotNele = true
~ ausgangHerausfordererNele = ""
~ beginnePartie("herausforderer.nele")
-> END

=== bot_nele_nachher ===
~ spieltBotNele = false
{
- ausgangHerausfordererNele == "sieg":
    {
    - siegeHerausfordererNele >= 3:
        From now on I'll just let you through. At the gate and on the board. #sprecher:botNele #stimmung:laechelt
    - siegeHerausfordererNele == 2:
        Through the wall again. I need to fetch new stones. #sprecher:botNele #stimmung:ueberrascht
    - else:
        Through the wall. Respect. #sprecher:botNele #stimmung:ueberrascht
    }
- ausgangHerausfordererNele == "niederlage":
    {
    - partienHerausfordererNele >= siegeHerausfordererNele + remisHerausfordererNele + 2:
        Held again. The wall is thicker than it looks. #sprecher:botNele #stimmung:laechelt
    - else:
        Wall held. Mistake punished. That's how it goes at the gate. #sprecher:botNele #stimmung:laechelt
    }
- ausgangHerausfordererNele == "remis":
    {remisHerausfordererNele >= 2:Another draw. Nobody gets through.|A draw. Nobody gets through.} #sprecher:botNele #stimmung:laechelt
- else:
    Then I'll keep standing guard. #sprecher:botNele #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_nele_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Lars

=== bot_lars ===
{
- spieltBotLars: -> bot_lars_nachher
- not getroffenBotLars: -> bot_lars_erst
- else: -> bot_lars_wieder
}

=== bot_lars_erst ===
~ getroffenBotLars = true
{amplatz:A man in a work jacket brushes stone dust off his sleeves and nods to you.|A man in a work jacket brushes stone dust off his sleeves and looks over at you.} #sprecher:erzaehler
Lars, foreman. I make sure every stone falls where it should. #sprecher:botLars #stimmung:laechelt
At the board I'm balanced and patient. I make no big plans and no big mistakes. #sprecher:botLars #stimmung:nachdenklich
My twin brother Holger has the barn on the canal path. I'm one minute older. I tell him so every time. #sprecher:botLars #stimmung:lacht
-> bot_lars_rat ->
-> bot_lars_angebot

=== bot_lars_wieder ===
Shift's over. A game? #sprecher:botLars #stimmung:laechelt
{siegeHerausfordererLars == 0: -> bot_lars_rat ->}
-> bot_lars_angebot

=== bot_lars_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He plays as reliably as a stonemason. Play cleanly, and he'll give you a chance. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Like his brother: patient and without tricks. Whoever beats both has understood a lot. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He is patient, and you are still too hasty. Build up your position first, then attack. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_lars_angebot ===
+ [“Let's play.”]
    -> bot_lars_partie
+ [“Not now.”]
    Fine. The stone isn't going anywhere. #sprecher:botLars #stimmung:neutral
    -> END

=== bot_lars_partie ===
~ spieltBotLars = true
~ ausgangHerausfordererLars = ""
~ beginnePartie("herausforderer.lars")
-> END

=== bot_lars_nachher ===
~ spieltBotLars = false
{
- ausgangHerausfordererLars == "sieg":
    {
    - siegeHerausfordererLars >= 3:
        All right. You're better than both of us. There, I said it. #sprecher:botLars #stimmung:laechelt
    - siegeHerausfordererLars == 2:
        Beaten again. I'm certainly not telling Holger. #sprecher:botLars #stimmung:ueberrascht
    - else:
        Beaten. Better not tell Holger. #sprecher:botLars #stimmung:ueberrascht
    }
- ausgangHerausfordererLars == "niederlage":
    {
    - partienHerausfordererLars >= siegeHerausfordererLars + remisHerausfordererLars + 2:
        Patient again. That's all it takes. #sprecher:botLars #stimmung:laechelt
    - else:
        Patience. That's all it takes. #sprecher:botLars #stimmung:laechelt
    }
- ausgangHerausfordererLars == "remis":
    {remisHerausfordererLars >= 2:Another draw. Like against my brother.|A draw. Like against my brother.} #sprecher:botLars #stimmung:laechelt
- else:
    Fine. The stone isn't going anywhere. #sprecher:botLars #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_lars_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Jana

=== bot_jana ===
{
- spieltBotJana: -> bot_jana_nachher
- not getroffenBotJana: -> bot_jana_erst
- else: -> bot_jana_wieder
}

=== bot_jana_erst ===
~ getroffenBotJana = true
{amplatz:A young woman murmurs moves to herself, as if reciting a poem.|A young woman quietly murmurs moves to herself, as if reciting a poem.} #sprecher:erzaehler
Oh, a visitor. I'm Jana. I'm looking for an elegant solution. #sprecher:botJana #stimmung:laechelt
I play a balanced game. But when I can choose between a plain move and a beautiful one, I take the beautiful one. #sprecher:botJana #stimmung:nachdenklich
My sister Johanna is skating over in Riverton right now; the squares there are smoother, she says. She leaves her king in the center. I let mine dream. #sprecher:botJana #stimmung:lacht
-> bot_jana_rat ->
-> bot_jana_angebot

=== bot_jana_wieder ===
I have a new idea. Would you like to test it? #sprecher:botJana #stimmung:laechelt
{siegeHerausfordererJana == 0: -> bot_jana_rat ->}
-> bot_jana_angebot

=== bot_jana_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She dreams of beauty and overlooks what's necessary. Play plainly; that's the art here. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A beautiful move isn't always a good one. Test her ideas, they're not all sound. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Even her dreams are stronger than your plans. Learn from her elegant moves. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_jana_angebot ===
+ [“Let's play.”]
    -> bot_jana_partie
+ [“Not now.”]
    Then I'll dream a little longer. #sprecher:botJana #stimmung:neutral
    -> END

=== bot_jana_partie ===
~ spieltBotJana = true
~ ausgangHerausfordererJana = ""
~ beginnePartie("herausforderer.jana")
-> END

=== bot_jana_nachher ===
~ spieltBotJana = false
{
- ausgangHerausfordererJana == "sieg":
    {
    - siegeHerausfordererJana >= 3:
        Johanna says I should stop dreaming. Against you, maybe. #sprecher:botJana #stimmung:laechelt
    - siegeHerausfordererJana == 2:
        Beaten plainly again. But my move was beautiful again. #sprecher:botJana #stimmung:ueberrascht
    - else:
        Beaten by plain moves. And yet, wasn't my move beautiful? #sprecher:botJana #stimmung:ueberrascht
    }
- ausgangHerausfordererJana == "niederlage":
    {
    - partienHerausfordererJana >= siegeHerausfordererJana + remisHerausfordererJana + 2:
        Elegant again! Another poem. #sprecher:botJana #stimmung:lacht
    - else:
        The elegant solution! Did you see it? #sprecher:botJana #stimmung:lacht
    }
- ausgangHerausfordererJana == "remis":
    {remisHerausfordererJana >= 2:Another draw. Half dream, half reality.|A draw. Half dream, half reality.} #sprecher:botJana #stimmung:laechelt
- else:
    Then I'll dream a little longer. #sprecher:botJana #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_jana_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Frau Demir

=== bot_frau_demir ===
{
- spieltBotFrauDemir: -> bot_frau_demir_nachher
- not getroffenBotFrauDemir: -> bot_frau_demir_erst
- else: -> bot_frau_demir_wieder
}

=== bot_frau_demir_erst ===
~ getroffenBotFrauDemir = true
{amplatz:A woman with a pencil behind her ear rolls up a plan of the rolling mill and raises her head.|A woman with a pencil behind her ear raises her head as you come closer.} #sprecher:erzaehler
Demir, engineer at the works. I calculate before I build. #sprecher:botFrauDemir #stimmung:nachdenklich
At the board I trade off whatever's in the way and steer into the endgame with a clear plan. #sprecher:botFrauDemir #stimmung:laechelt
I don't like setting tactical traps. I'd rather avoid them. Katrin from the workshop says that's boring. She loses anyway. #sprecher:botFrauDemir #stimmung:laechelt
-> bot_frau_demir_rat ->
-> bot_frau_demir_angebot

=== bot_frau_demir_wieder ===
The plan is done. Shall we play it through? #sprecher:botFrauDemir #stimmung:laechelt
{siegeHerausfordererFrauDemir == 0: -> bot_frau_demir_rat ->}
-> bot_frau_demir_angebot

=== bot_frau_demir_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She's building a bridge into the endgame. Stay in the middlegame and set her a trap. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A plan like a railroad bridge, cleanly calculated. Don't give her a chance to trade. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her plans reach further than yours. In the endgame, watch every pawn. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_frau_demir_angebot ===
+ [“Let's play.”]
    -> bot_frau_demir_partie
+ [“Not now.”]
    All right. I'll keep drawing. #sprecher:botFrauDemir #stimmung:neutral
    -> END

=== bot_frau_demir_partie ===
~ spieltBotFrauDemir = true
~ ausgangHerausfordererFrauDemir = ""
~ beginnePartie("herausforderer.frauDemir")
-> END

=== bot_frau_demir_nachher ===
~ spieltBotFrauDemir = false
{
- ausgangHerausfordererFrauDemir == "sieg":
    {
    - siegeHerausfordererFrauDemir >= 3:
        Katrin will say planning doesn't always help either. For once she's right. #sprecher:botFrauDemir #stimmung:laechelt
    - siegeHerausfordererFrauDemir == 2:
        Into a trap twice. I'm recalculating. #sprecher:botFrauDemir #stimmung:ueberrascht
    - else:
        A trap. I should have avoided it. Noted. #sprecher:botFrauDemir #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauDemir == "niederlage":
    {
    - partienHerausfordererFrauDemir >= siegeHerausfordererFrauDemir + remisHerausfordererFrauDemir + 2:
        As planned again. The sums add up. #sprecher:botFrauDemir #stimmung:laechelt
    - else:
        As planned. Thank you. #sprecher:botFrauDemir #stimmung:laechelt
    }
- ausgangHerausfordererFrauDemir == "remis":
    {remisHerausfordererFrauDemir >= 2:Another draw. The numbers come out even.|A draw. The numbers come out even.} #sprecher:botFrauDemir #stimmung:laechelt
- else:
    All right. I'll keep drawing. #sprecher:botFrauDemir #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_demir_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Johanna

=== bot_johanna ===
{
- spieltBotJohanna: -> bot_johanna_nachher
- not getroffenBotJohanna: -> bot_johanna_erst
- else: -> bot_johanna_wieder
}

=== bot_johanna_erst ===
~ getroffenBotJohanna = true
{amplatz:A young woman with scraped knees comes over, hands in her pockets.|A young woman with scraped knees looks over at you, hands in her pockets.} #sprecher:erzaehler
Yo! Johanna. I came over from Ironwood for the weekend because the square here is nice and smooth. #sprecher:botJohanna #stimmung:lacht
At the board I leave my king in the center and storm forward with the pawns. Looks wild. It is. #sprecher:botJohanna #stimmung:lacht
My sister Jana lives in the blue townhouse in Ironwood and dreams of beautiful moves. I dream of going forward. #sprecher:botJohanna #stimmung:laechelt
-> bot_johanna_rat ->
-> bot_johanna_angebot

=== bot_johanna_wieder ===
{partienHerausfordererJohanna > 0:Another ride|A ride} across the board? #sprecher:botJohanna #stimmung:laechelt
{siegeHerausfordererJohanna == 0: -> bot_johanna_rat ->}
-> bot_johanna_angebot

=== bot_johanna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Her king is standing in the middle of the street. Open the center, and it's defenseless. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She storms forward with everything. Get your king to safety, then attack hers. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her storm is wild, and your wall is still thin. Castle early and hold your ground. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_johanna_angebot ===
+ [“Let's play.”]
    -> bot_johanna_partie
+ [“Not now.”]
    Okay, I'll skate another lap. #sprecher:botJohanna #stimmung:neutral
    -> END

=== bot_johanna_partie ===
~ spieltBotJohanna = true
~ ausgangHerausfordererJohanna = ""
~ beginnePartie("herausforderer.johanna")
-> END

=== bot_johanna_nachher ===
~ spieltBotJohanna = false
{
- ausgangHerausfordererJohanna == "sieg":
    {
    - siegeHerausfordererJohanna >= 3:
        Okay, maybe I'll castle sometime. Jana will laugh. #sprecher:botJohanna #stimmung:laechelt
    - siegeHerausfordererJohanna == 2:
        My king stood badly again. I admit it. #sprecher:botJohanna #stimmung:ueberrascht
    - else:
        My king was in a dumb spot. Again. #sprecher:botJohanna #stimmung:ueberrascht
    }
- ausgangHerausfordererJohanna == "niederlage":
    {
    - partienHerausfordererJohanna >= siegeHerausfordererJohanna + remisHerausfordererJohanna + 2:
        Full speed again! Worked again! #sprecher:botJohanna #stimmung:lacht
    - else:
        Full speed ahead! It worked! #sprecher:botJohanna #stimmung:lacht
    }
- ausgangHerausfordererJohanna == "remis":
    {remisHerausfordererJohanna >= 2:Another draw. Braked just before the wall.|A draw. Braked just before the wall.} #sprecher:botJohanna #stimmung:laechelt
- else:
    Okay, I'll skate another lap. #sprecher:botJohanna #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_johanna_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Marco

=== bot_marco ===
{
- spieltBotMarco: -> bot_marco_nachher
- not getroffenBotMarco: -> bot_marco_erst
- else: -> bot_marco_wieder
}

=== bot_marco_erst ===
~ getroffenBotMarco = true
{amplatz:In front of the old photos, a man with a name tag quietly rehearses his tour.|A man with a name tag sits there quietly rehearsing his tour.} #sprecher:erzaehler
Marco, I do the tours here. Everything according to plan, everything in order. #sprecher:botMarco #stimmung:laechelt
Same at the board: I play the opening by the book. When the theory runs out, I prefer quiet paths. #sprecher:botMarco #stimmung:nachdenklich
My mother cooks over in the cafeteria. She says I know the theory and she knows the pots. She still beats me at the board sometimes. #sprecher:botMarco #stimmung:lacht
-> bot_marco_rat ->
-> bot_marco_angebot

=== bot_marco_wieder ===
The next tour starts soon. A game first? #sprecher:botMarco #stimmung:laechelt
{siegeHerausfordererMarco == 0: -> bot_marco_rat ->}
-> bot_marco_angebot

=== bot_marco_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He knows the theory the way a tour guide knows his lines. Leave the book early. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A museum at the board, everything in its place. Stir things up when his theory ends. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His theory goes deeper than yours. Play solidly and learn the basic ideas. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_marco_angebot ===
+ [“Let's play.”]
    -> bot_marco_partie
+ [“Not now.”]
    Off to the tour, then. It's about to start. #sprecher:botMarco #stimmung:neutral
    -> END

=== bot_marco_partie ===
~ spieltBotMarco = true
~ ausgangHerausfordererMarco = ""
~ beginnePartie("herausforderer.marco")
-> END

=== bot_marco_nachher ===
~ spieltBotMarco = false
{
- ausgangHerausfordererMarco == "sieg":
    {
    - siegeHerausfordererMarco >= 3:
        My mother will say it comes from too much theory. She's probably right. #sprecher:botMarco #stimmung:laechelt
    - siegeHerausfordererMarco == 2:
        Something I didn't know again. I'll add it to the tour. #sprecher:botMarco #stimmung:ueberrascht
    - else:
        I didn't know that one. Interesting. And annoying. #sprecher:botMarco #stimmung:ueberrascht
    }
- ausgangHerausfordererMarco == "niederlage":
    {
    - partienHerausfordererMarco >= siegeHerausfordererMarco + remisHerausfordererMarco + 2:
        Theory again. It pays to know it. #sprecher:botMarco #stimmung:laechelt
    - else:
        Theory wins. Like in the museum. #sprecher:botMarco #stimmung:laechelt
    }
- ausgangHerausfordererMarco == "remis":
    {remisHerausfordererMarco >= 2:Another draw. An exhibit for the display case.|A draw. An exhibit for the display case.} #sprecher:botMarco #stimmung:laechelt
- else:
    Off to the tour, then. It's about to start. #sprecher:botMarco #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_marco_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Katrin

=== bot_katrin ===
{
- spieltBotKatrin: -> bot_katrin_nachher
- not getroffenBotKatrin: -> bot_katrin_erst
- else: -> bot_katrin_wieder
}

=== bot_katrin_erst ===
~ getroffenBotKatrin = true
{amplatz:A woman in a green checked shirt puts down a wrench and grins at you.|A woman in a green checked shirt wipes her hands on a rag and grins at you.} #sprecher:erzaehler
Katrin. I fix whatever breaks at the works. And that's a lot. #sprecher:botKatrin #stimmung:lacht
At the board I attack with the queen out in front. I don't like sending her home. #sprecher:botKatrin #stimmung:laechelt
If you survive my attack on your king, I get nervous. Mrs. Demir says I should plan more. I say I'm a mechanic. #sprecher:botKatrin #stimmung:laechelt
-> bot_katrin_rat ->
-> bot_katrin_angebot

=== bot_katrin_wieder ===
The queen is oiled. Go? #sprecher:botKatrin #stimmung:laechelt
{siegeHerausfordererKatrin == 0: -> bot_katrin_rat ->}
-> bot_katrin_angebot

=== bot_katrin_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She storms with her queen like a boiler without a valve. Withstand the pressure, and the boiler bursts. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Her queen comes out early. Chase it with minor pieces and develop as you go. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her attack is hot, and your defense is cold. Cover your king, or it'll be over fast. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_katrin_angebot ===
+ [“Let's play.”]
    -> bot_katrin_partie
+ [“Not now.”]
    That's okay. I've got wrenching to do anyway. #sprecher:botKatrin #stimmung:neutral
    -> END

=== bot_katrin_partie ===
~ spieltBotKatrin = true
~ ausgangHerausfordererKatrin = ""
~ beginnePartie("herausforderer.katrin")
-> END

=== bot_katrin_nachher ===
~ spieltBotKatrin = false
{
- ausgangHerausfordererKatrin == "sieg":
    {
    - siegeHerausfordererKatrin >= 3:
        Mrs. Demir is right, I should plan. Just don't tell her. #sprecher:botKatrin #stimmung:laechelt
    - siegeHerausfordererKatrin == 2:
        Survived again! Now I'm really nervous. #sprecher:botKatrin #stimmung:ueberrascht
    - else:
        Attack survived. Darn. I'm getting nervous. #sprecher:botKatrin #stimmung:ueberrascht
    }
- ausgangHerausfordererKatrin == "niederlage":
    {
    - partienHerausfordererKatrin >= siegeHerausfordererKatrin + remisHerausfordererKatrin + 2:
        Bang again! The queen can't be stopped today. #sprecher:botKatrin #stimmung:lacht
    - else:
        Queen out front, and bam. That's how I like it. #sprecher:botKatrin #stimmung:lacht
    }
- ausgangHerausfordererKatrin == "remis":
    {remisHerausfordererKatrin >= 2:Another draw. The queen got stuck.|A draw. The queen got stuck.} #sprecher:botKatrin #stimmung:laechelt
- else:
    That's okay. I've got wrenching to do anyway. #sprecher:botKatrin #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_katrin_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Frau Romero

=== bot_frau_romero ===
{
- spieltBotFrauRomero: -> bot_frau_romero_nachher
- not getroffenBotFrauRomero: -> bot_frau_romero_erst
- else: -> bot_frau_romero_wieder
}

=== bot_frau_romero_erst ===
~ getroffenBotFrauRomero = true
{amplatz:A woman with a hairband tastes from a big spoon and nods, satisfied.|A woman with a hairband nods to you as if she knew you from lunch.} #sprecher:erzaehler
Romero. I cook here for the whole shift. #sprecher:botFrauRomero #stimmung:laechelt
At the board I strike when there's material to be had, and I'm happy to calculate a line for it. I never give away a pawn willingly. #sprecher:botFrauRomero #stimmung:lacht
My son Marco does the tours at the museum. He knows the theory. I know the pots and the material. #sprecher:botFrauRomero #stimmung:laechelt
-> bot_frau_romero_rat ->
-> bot_frau_romero_angebot

=== bot_frau_romero_wieder ===
{amplatz:The stew's ready. A game to go with it?|The kitchen's on a break. Time for a game?} #sprecher:botFrauRomero #stimmung:laechelt
{siegeHerausfordererFrauRomero == 0: -> bot_frau_romero_rat ->}
-> bot_frau_romero_angebot

=== bot_frau_romero_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She grabs every pawn like a potato. Put one down for her that's poisoned. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She calculates before she takes. Count carefully yourself, then you won't give anything away. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She takes everything you leave lying around. Leave nothing lying around today. #sprecher:ambrose #stimmung:nachdenklich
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
- I spent a lifetime reading opponents: how they hold a piece, what they say and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_frau_romero_angebot ===
+ [“Let's play.”]
    -> bot_frau_romero_partie
+ [“Not now.”]
    Then I'll keep stirring. #sprecher:botFrauRomero #stimmung:neutral
    -> END

=== bot_frau_romero_partie ===
~ spieltBotFrauRomero = true
~ ausgangHerausfordererFrauRomero = ""
~ beginnePartie("herausforderer.frauRomero")
-> END

=== bot_frau_romero_nachher ===
~ spieltBotFrauRomero = false
{
- ausgangHerausfordererFrauRomero == "sieg":
    {
    - siegeHerausfordererFrauRomero >= 3:
        You wouldn't burn anything in my kitchen. That's a compliment. #sprecher:botFrauRomero #stimmung:laechelt
    - siegeHerausfordererFrauRomero == 2:
        Too greedy again. I have to change that recipe. #sprecher:botFrauRomero #stimmung:ueberrascht
    - else:
        I guess I was too greedy. I'll remember that. #sprecher:botFrauRomero #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauRomero == "niederlage":
    {
    - partienHerausfordererFrauRomero >= siegeHerausfordererFrauRomero + remisHerausfordererFrauRomero + 2:
        Material again. And full again. #sprecher:botFrauRomero #stimmung:lacht
    - else:
        Material is material. Enjoy your meal. #sprecher:botFrauRomero #stimmung:lacht
    }
- ausgangHerausfordererFrauRomero == "remis":
    {remisHerausfordererFrauRomero >= 2:Another draw. Same amount on both plates.|A draw. Same amount on both plates.} #sprecher:botFrauRomero #stimmung:laechelt
- else:
    Then I'll keep stirring. #sprecher:botFrauRomero #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_romero_partie
+ [“In a moment.”]
    -> END
