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
VAR getroffenBotMarie = false
VAR spieltBotMarie = false
VAR ausgangHerausfordererMarie = ""
VAR siegeHerausfordererMarie = 0
VAR getroffenBotOmaErna = false
VAR spieltBotOmaErna = false
VAR ausgangHerausfordererOmaErna = ""
VAR siegeHerausfordererOmaErna = 0
VAR getroffenBotLuis = false
VAR spieltBotLuis = false
VAR ausgangHerausfordererLuis = ""
VAR siegeHerausfordererLuis = 0
VAR getroffenBotClara = false
VAR spieltBotClara = false
VAR ausgangHerausfordererClara = ""
VAR siegeHerausfordererClara = 0
VAR getroffenBotOnkelBernd = false
VAR spieltBotOnkelBernd = false
VAR ausgangHerausfordererOnkelBernd = ""
VAR siegeHerausfordererOnkelBernd = 0
VAR getroffenBotFrauSchulz = false
VAR spieltBotFrauSchulz = false
VAR ausgangHerausfordererFrauSchulz = ""
VAR siegeHerausfordererFrauSchulz = 0
VAR getroffenBotLotte = false
VAR spieltBotLotte = false
VAR ausgangHerausfordererLotte = ""
VAR siegeHerausfordererLotte = 0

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
A boy is balancing a folding board on his arm and looks at you as if he'd been waiting for you. #sprecher:erzaehler
I'm Tom. My grandpa Wolff showed me chess, and since Monday I know how! #sprecher:botTom #stimmung:laechelt
My plan is really simple: all my pieces at your king. All at once. #sprecher:botTom #stimmung:laechelt
So far it's never worked. But someday it will. #sprecher:botTom #stimmung:laechelt
-> bot_tom_rat ->
-> bot_tom_angebot

=== bot_tom_wieder ===
I've got a new attack now. It's like the old one, only faster. #sprecher:botTom #stimmung:laechelt
{siegeHerausfordererTom == 0: -> bot_tom_rat ->}
-> bot_tom_angebot

=== bot_tom_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He charges like a rider without a saddle. Look where his own king is standing, and you have him. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Lots of courage and little cover. Keep your king safe, and his attack will run aground. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He throws everything forward. If you're still wobbly yourself, it'll be a storm. Count his attackers. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_tom_angebot ===
+ [“Let's play.”]
    -> bot_tom_partie
+ [“Not now.”]
    Okay. I'll practice attacking till then. #sprecher:botTom #stimmung:neutral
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
    My king again! It's always in the way. #sprecher:botTom #stimmung:ueberrascht
    Again? This time I'll attack even faster. #sprecher:botTom #stimmung:ueberrascht
- ausgangHerausfordererTom == "niederlage":
    Mate! Did you see that? It worked! #sprecher:botTom #stimmung:lacht
- ausgangHerausfordererTom == "remis":
    A draw? That's a thing? I've got to tell my sister. #sprecher:botTom #stimmung:laechelt
- else:
    Over already? Okay. I'll stay here. #sprecher:botTom #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_tom_partie
+ [“In a minute.”]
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
A girl has set up a board on a crate. Every piece stands exactly in the middle of its square. #sprecher:erzaehler
Don't bump it, please. I only just straightened them. #sprecher:botMarie #stimmung:laechelt
I'm Marie. My grandpa Heinz says chess is tidying up with a plan. #sprecher:botMarie #stimmung:laechelt
There's just one thing I don't get: suddenly I'm missing a piece, and I don't know where it went. #sprecher:botMarie #stimmung:laechelt
-> bot_marie_rat ->
-> bot_marie_angebot

=== bot_marie_wieder ===
I've got a rule now: before I move, I look at what you're up to. Mostly I forget it. #sprecher:botMarie #stimmung:laechelt
{siegeHerausfordererMarie == 0: -> bot_marie_rat ->}
-> bot_marie_angebot

=== bot_marie_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She sets out her pieces like the Sunday silverware. She only notices what you're threatening once it's gone. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Order is a fine virtue. But whoever only tidies up doesn't see the thief coming. Threaten something. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her game is as neat as a church pew. Ask what's hanging before every move, or she'll tidy you away. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_marie_angebot ===
+ [“Let's play.”]
    -> bot_marie_partie
+ [“Not now.”]
    Then I'll keep tidying till then. #sprecher:botMarie #stimmung:neutral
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
    Gone again, my piece. I think while I'm tidying I have to look ahead, too. #sprecher:botMarie #stimmung:ueberrascht
- ausgangHerausfordererMarie == "niederlage":
    I won! And everything is still neat. #sprecher:botMarie #stimmung:lacht
- ausgangHerausfordererMarie == "remis":
    A draw. That's neat too, right? #sprecher:botMarie #stimmung:laechelt
- else:
    We'll finish tidying another time. #sprecher:botMarie #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_marie_partie
+ [“In a minute.”]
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
An old lady is feeding the ducks. A little wooden travel board peeks out of her handbag. #sprecher:erzaehler
Oh, a customer! Everybody here calls me Grandma Erna, not just my grandsons Luis and Henry. #sprecher:botOmaErna #stimmung:laechelt
I learned chess on a ship when I was young. Two weeks across the ocean, and a sailor had a board. #sprecher:botOmaErna #stimmung:laechelt
Ever since, I've loved the fork. One knight, two victims! I cheer out loud every time. #sprecher:botOmaErna #stimmung:laechelt
Pawns and endgames? Oh, they're too boring for me. #sprecher:botOmaErna #stimmung:laechelt
-> bot_oma_erna_rat ->
-> bot_oma_erna_angebot

=== bot_oma_erna_wieder ===
The sailor's name was Kurt, by the way. He never once beat me. Want to try? #sprecher:botOmaErna #stimmung:laechelt
{siegeHerausfordererOmaErna == 0: -> bot_oma_erna_rat ->}
-> bot_oma_erna_angebot

=== bot_oma_erna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She cheers at every fork and yawns in the endgame. Trade pieces off, and she'll lose patience. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A lady from the ship, like the travelers on the steamers. Guard your pieces against her knights. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her knights are as nimble as pickpockets at the harbor. If you still leave pieces lying around, she'll cheer loudly. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_oma_erna_angebot ===
+ [“Let's play.”]
    -> bot_oma_erna_partie
+ [“Not now.”]
    Then we'll just keep feeding the ducks. #sprecher:botOmaErna #stimmung:neutral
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
    Well, I never! I was looking for a fork and forgot my rook. #sprecher:botOmaErna #stimmung:ueberrascht
- ausgangHerausfordererOmaErna == "niederlage":
    Fork! Did you hear me cheer? The ducks flew off. #sprecher:botOmaErna #stimmung:lacht
- ausgangHerausfordererOmaErna == "remis":
    A draw. That's what the sailor always said back then, when he was tired. #sprecher:botOmaErna #stimmung:laechelt
- else:
    That's fine too. The ducks are happy. #sprecher:botOmaErna #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_oma_erna_partie
+ [“In a minute.”]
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
A boy stands bent over a board and doesn't move. He's evidently been thinking for a very long time. #sprecher:erzaehler
Shh. I'm thinking. Oh, you want to play? #sprecher:botLuis #stimmung:laechelt
I'm Luis. I always protect everything. Twice. Sometimes three times. #sprecher:botLuis #stimmung:laechelt
I still lose pieces. My brother Henry says I look but don't see anything. #sprecher:botLuis #stimmung:laechelt
-> bot_luis_rat ->
-> bot_luis_angebot

=== bot_luis_wieder ===
I've redone all my protection. Three times now. Shall we? #sprecher:botLuis #stimmung:laechelt
{siegeHerausfordererLuis == 0: -> bot_luis_rat ->}
-> bot_luis_angebot

=== bot_luis_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He guards everything like a night watchman with his eyes closed. Attack twice, and a piece falls. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He moves slowly, like a carriage in the mud. Be patient, he'll open the door for you himself. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He's careful, and you're not yet. Count attackers and defenders, and you'll be even. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_luis_angebot ===
+ [“Let's play.”]
    -> bot_luis_partie
+ [“Not now.”]
    Fine. Then I'll keep thinking. #sprecher:botLuis #stimmung:neutral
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
    Oh. But that one was protected. Oh no, I only looked at it. #sprecher:botLuis #stimmung:ueberrascht
- ausgangHerausfordererLuis == "niederlage":
    I won? I hardly did anything. #sprecher:botLuis #stimmung:lacht
- ausgangHerausfordererLuis == "remis":
    A draw. That's the safest thing there is. #sprecher:botLuis #stimmung:laechelt
- else:
    Fine. Then I'll think a bit longer. #sprecher:botLuis #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_luis_partie
+ [“In a minute.”]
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
By the roadside stands a young woman with a backpack. A picture of a chess queen is stuck on it. #sprecher:erzaehler
Hi! I'm Clara. I go hiking, and my queen hikes with me. #sprecher:botClara #stimmung:laechelt
On move two she sets off. Straight across the board, all the way to the back. #sprecher:botClara #stimmung:laechelt
Usually something gets lost along the way. My friend Ronja down by the river thinks that's reckless. #sprecher:botClara #stimmung:laechelt
-> bot_clara_rat ->
-> bot_clara_angebot

=== bot_clara_wieder ===
I've got a new route for the queen. Want to see it? #sprecher:botClara #stimmung:laechelt
{siegeHerausfordererClara == 0: -> bot_clara_rat ->}
-> bot_clara_angebot

=== bot_clara_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She sends her queen traveling alone, without an escort. Chase her with small pieces and gain time. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A queen alone on the country road, without a coachman. Bring out your pieces and chase her while you do. #sprecher:ambrose #stimmung:nachdenklich
- else:
    The queen is out early and hungry. Don't leave anything unprotected along the way, or she'll take it with her. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_clara_angebot ===
+ [“Let's play.”]
    -> bot_clara_partie
+ [“Not now.”]
    All right. We'll hike on alone. #sprecher:botClara #stimmung:neutral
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
    My queen didn't come back from her trip. And she had so many plans. #sprecher:botClara #stimmung:ueberrascht
- ausgangHerausfordererClara == "niederlage":
    I won! My queen made it all the way to your back rank. That was the best trip ever. #sprecher:botClara #stimmung:lacht
- ausgangHerausfordererClara == "remis":
    A draw? Then the queen is tired and taking a rest. #sprecher:botClara #stimmung:laechelt
- else:
    All right. Then we'll hike on alone. #sprecher:botClara #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_clara_partie
+ [“In a minute.”]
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
A man in a plaid shirt wipes his hands on his trousers when he sees you. #sprecher:erzaehler
Well, company! I'm Bernd. The kids from the farm call me Uncle Bernd, though I'm only the neighbor. #sprecher:botOnkelBernd #stimmung:laechelt
I like playing endgames. King and pawns, nice and calm. That's why I trade off whatever I can. #sprecher:botOnkelBernd #stimmung:laechelt
On the way there I'll happily give away a pawn now and then. My neighbor Krause says I should stick to building fences. #sprecher:botOnkelBernd #stimmung:laechelt
-> bot_onkel_bernd_rat ->
-> bot_onkel_bernd_angebot

=== bot_onkel_bernd_wieder ===
Fancy a quiet endgame? Only we'll have to play a game to get there first. #sprecher:botOnkelBernd #stimmung:laechelt
{siegeHerausfordererOnkelBernd == 0: -> bot_onkel_bernd_rat ->}
-> bot_onkel_bernd_angebot

=== bot_onkel_bernd_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He hurries to the endgame like a farmer to market and loses pumpkins off the wagon on the way. Pick up his pawns. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He wants the endgame, so give him no reason to trade. Keep your pawns together. #sprecher:ambrose #stimmung:nachdenklich
- else:
    In the endgame he's at home. If you're still unsure there, stay in the middlegame longer. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_onkel_bernd_angebot ===
+ [“Let's play.”]
    -> bot_onkel_bernd_partie
+ [“Not now.”]
    Some other time, then. I'm here a lot. #sprecher:botOnkelBernd #stimmung:neutral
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
    Well. I should have kept that one pawn. I was missing it at the end. #sprecher:botOnkelBernd #stimmung:ueberrascht
- ausgangHerausfordererOnkelBernd == "niederlage":
    I won. You see, the endgame is like pumpkins: you just have to be able to wait. #sprecher:botOnkelBernd #stimmung:lacht
- ausgangHerausfordererOnkelBernd == "remis":
    A draw. Honestly earned, I'd say. #sprecher:botOnkelBernd #stimmung:laechelt
- else:
    No problem. The pumpkins aren't going anywhere. #sprecher:botOnkelBernd #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_onkel_bernd_partie
+ [“In a minute.”]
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
A woman in an office suit keeps checking her watch. In her other hand she holds a pocket board. #sprecher:erzaehler
Schulz, hi, quick, I'm on my break, the laundry's running. One game? #sprecher:botFrauSchulz #stimmung:laechelt
I work for an insurance company. My daughters Marie and Lotte play too, just slower. #sprecher:botFrauSchulz #stimmung:laechelt
At chess I'm fast too. I move before you're done. Afterward I see what I missed. #sprecher:botFrauSchulz #stimmung:laechelt
-> bot_frau_schulz_rat ->
-> bot_frau_schulz_angebot

=== bot_frau_schulz_wieder ===
I'm still on my break. A quick one? Really quick? #sprecher:botFrauSchulz #stimmung:laechelt
{siegeHerausfordererFrauSchulz == 0: -> bot_frau_schulz_rat ->}
-> bot_frau_schulz_angebot

=== bot_frau_schulz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She moves like someone trying to catch the steamer. Take your time, and she'll overlook something. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Haste is a poor pilot. Set her a small threat, and she'll walk right into it. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She's fast, and speed throws you off your rhythm too. Stick to your own pace. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_frau_schulz_angebot ===
+ [“Let's play.”]
    -> bot_frau_schulz_partie
+ [“Not now.”]
    That's fine too. The laundry needs a while anyway. #sprecher:botFrauSchulz #stimmung:neutral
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
    Oh no. Something was under attack. I completely missed it. Typical. #sprecher:botFrauSchulz #stimmung:ueberrascht
- ausgangHerausfordererFrauSchulz == "niederlage":
    I won! And I've still got four minutes of break. #sprecher:botFrauSchulz #stimmung:lacht
- ausgangHerausfordererFrauSchulz == "remis":
    A draw? Fine, then there's still time for a coffee. #sprecher:botFrauSchulz #stimmung:laechelt
- else:
    That's fine too. The laundry's almost done anyway. #sprecher:botFrauSchulz #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_schulz_partie
+ [“In a minute.”]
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
A girl is holding a tin full of chess pieces in her arms, rattling it. #sprecher:erzaehler
I'm Lotte. This is my collection. Every piece I capture goes into the tin. #sprecher:botLotte #stimmung:laechelt
Pawns most of all. They're lying around everywhere, like shells by the creek. #sprecher:botLotte #stimmung:laechelt
Marie tidies the pieces up, I clear them off. Once my queen was in there, but the tin was full! #sprecher:botLotte #stimmung:laechelt
-> bot_lotte_rat ->
-> bot_lotte_angebot

=== bot_lotte_wieder ===
The tin's empty again. Are you playing? #sprecher:botLotte #stimmung:laechelt
{siegeHerausfordererLotte == 0: -> bot_lotte_rat ->}
-> bot_lotte_angebot

=== bot_lotte_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She collects whatever lies by the wayside, the way children collect shells. Offer her a pawn, and her queen stands unprotected. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She takes everything you put in front of her. Just check that your bait isn't on the hook itself. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Every piece you leave hanging goes into her tin. Secure first, then think. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~If you stay alert, this is a stroll along the riverbank.|Certainly, you can manage this. Just don't get careless.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Today this one is a size too big for you, a rowboat beside a paddle steamer. With a few good cards in hand, you can still manage it.|This will be a lesson, not a game. Play your cards, or come back when you've grown.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~To be honest: this is still a size too big for you today. Come back when you've grown, or throw every card you have into the scales.|Good heavens. Against this opponent you'd be a candle in a storm today. Save this game for later, or play every card you have.} #sprecher:ambrose #stimmung:nachdenklich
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
And since I died, I hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has rarely been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_lotte_angebot ===
+ [“Let's play.”]
    -> bot_lotte_partie
+ [“Not now.”]
    Okay. Then I'll collect pebbles till then. #sprecher:botLotte #stimmung:neutral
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
    My tin is full, but you won. How does that work? #sprecher:botLotte #stimmung:ueberrascht
- ausgangHerausfordererLotte == "niederlage":
    I won! Your pieces all go in the tin. Just for looking at, I promise. #sprecher:botLotte #stimmung:lacht
- ausgangHerausfordererLotte == "remis":
    A draw. Then we'll share the tin. #sprecher:botLotte #stimmung:laechelt
- else:
    Okay. I'll collect pebbles till then. #sprecher:botLotte #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_lotte_partie
+ [“In a minute.”]
    -> END
