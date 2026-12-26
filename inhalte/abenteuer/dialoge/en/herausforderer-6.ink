// Herausforderer, Gruppe 6: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 4, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 6: Herr Hartmann, David, Igor, Herr Vogel, Miriam, Samira, Frau Wagner, Günter.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Haushalte und Freundschaften (Abschnitt 2a): David und Samira sind Geschwister (`geschwisterAltstadt`), Igor und Miriam ein
// Ehepaar am Hafen (`hafenpaar`), Herr Vogel und Günter alte Freunde (`alteFreundeBucht`).
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen.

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
// Die App setzt beim Ansprechen (regeln/ortstreue.ts), ob die Figur an ihrem Platz steht
// (amplatz): Frau Wagner ist morgens in der Waschhalle, ab 13 Uhr an der Kasse im Rasthaus.
VAR amplatz = true
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotHerrHartmann = false
VAR spieltBotHerrHartmann = false
VAR ausgangHerausfordererHerrHartmann = ""
VAR siegeHerausfordererHerrHartmann = 0
VAR partienHerausfordererHerrHartmann = 0
VAR remisHerausfordererHerrHartmann = 0
VAR getroffenBotDavid = false
VAR spieltBotDavid = false
VAR ausgangHerausfordererDavid = ""
VAR siegeHerausfordererDavid = 0
VAR partienHerausfordererDavid = 0
VAR remisHerausfordererDavid = 0
VAR getroffenBotIgor = false
VAR spieltBotIgor = false
VAR ausgangHerausfordererIgor = ""
VAR siegeHerausfordererIgor = 0
VAR partienHerausfordererIgor = 0
VAR remisHerausfordererIgor = 0
VAR getroffenBotHerrVogel = false
VAR spieltBotHerrVogel = false
VAR ausgangHerausfordererHerrVogel = ""
VAR siegeHerausfordererHerrVogel = 0
VAR partienHerausfordererHerrVogel = 0
VAR remisHerausfordererHerrVogel = 0
VAR getroffenBotMiriam = false
VAR spieltBotMiriam = false
VAR ausgangHerausfordererMiriam = ""
VAR siegeHerausfordererMiriam = 0
VAR partienHerausfordererMiriam = 0
VAR remisHerausfordererMiriam = 0
VAR getroffenBotSamira = false
VAR spieltBotSamira = false
VAR ausgangHerausfordererSamira = ""
VAR siegeHerausfordererSamira = 0
VAR partienHerausfordererSamira = 0
VAR remisHerausfordererSamira = 0
VAR getroffenBotFrauWagner = false
VAR spieltBotFrauWagner = false
VAR ausgangHerausfordererFrauWagner = ""
VAR siegeHerausfordererFrauWagner = 0
VAR partienHerausfordererFrauWagner = 0
VAR remisHerausfordererFrauWagner = 0
VAR getroffenBotGuenter = false
VAR spieltBotGuenter = false
VAR ausgangHerausfordererGuenter = ""
VAR siegeHerausfordererGuenter = 0
VAR partienHerausfordererGuenter = 0
VAR remisHerausfordererGuenter = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Hartmann

=== bot_herr_hartmann ===
{
- spieltBotHerrHartmann: -> bot_herr_hartmann_nachher
- not getroffenBotHerrHartmann: -> bot_herr_hartmann_erst
- else: -> bot_herr_hartmann_wieder
}

=== bot_herr_hartmann_erst ===
~ getroffenBotHerrHartmann = true
A bald man with glasses and a white beard, in a green sweater, takes out a thick notebook full of variations and leafs through it. #sprecher:erzaehler
Hartmann. I teach openings. I know twenty moves of theory by heart, as long as you play along. If you leave the book, I'm on my own. #sprecher:botHerrHartmann #stimmung:laechelt
As a student I replayed every game from the old tournament books, one after another. #sprecher:botHerrHartmann #stimmung:laechelt
Only when the theory runs out do I get unsure. In the middlegame, no notes help anymore. #sprecher:botHerrHartmann #stimmung:laechelt
-> bot_herr_hartmann_rat ->
-> bot_herr_hartmann_angebot

=== bot_herr_hartmann_wieder ===
I've learned a new variation, twenty-seven moves deep. Do you know it? #sprecher:botHerrHartmann #stimmung:laechelt
{siegeHerausfordererHerrHartmann == 0: -> bot_herr_hartmann_rat ->}
-> bot_herr_hartmann_angebot

=== bot_herr_hartmann_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A scholar who can see only as far as the last page of his book. Leave the beaten paths early, and he's lost in the fog. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He knows the map, but not the terrain. Take him into the middlegame, where no book will help him. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His openings are as word-perfect as a preacher's sermon. Play simply and safely, and you'll reach the middlegame unharmed. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_herr_hartmann_angebot ===
+ [“Let's play.”]
    -> bot_herr_hartmann_partie
+ [“Not now.”]
    Then I'll keep reading. #sprecher:botHerrHartmann #stimmung:neutral
    -> END

=== bot_herr_hartmann_partie ===
~ spieltBotHerrHartmann = true
~ ausgangHerausfordererHerrHartmann = ""
~ beginnePartie("herausforderer.herrHartmann")
-> END

=== bot_herr_hartmann_nachher ===
~ spieltBotHerrHartmann = false
{
- ausgangHerausfordererHerrHartmann == "sieg":
    {
    - siegeHerausfordererHerrHartmann >= 3:
        You should be teaching, not me. Well, perhaps both of us. #sprecher:botHerrHartmann #stimmung:laechelt
    - siegeHerausfordererHerrHartmann == 2:
        Something that's in no book again. I need a new notebook. #sprecher:botHerrHartmann #stimmung:ueberrascht
    - else:
        That wasn't in any book. I'll make a note of it. #sprecher:botHerrHartmann #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrHartmann == "niederlage":
    {
    - partienHerausfordererHerrHartmann >= siegeHerausfordererHerrHartmann + remisHerausfordererHerrHartmann + 2:
        By the theory again. It pays off, as you see. #sprecher:botHerrHartmann #stimmung:lacht
    - else:
        Entirely by the theory. Almost to the end. #sprecher:botHerrHartmann #stimmung:lacht
    }
- ausgangHerausfordererHerrHartmann == "remis":
    {remisHerausfordererHerrHartmann >= 2:Another draw. Theoretically flawless.|A draw. Theoretically flawless.} #sprecher:botHerrHartmann #stimmung:laechelt
- else:
    Then I'll keep reading. #sprecher:botHerrHartmann #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_herr_hartmann_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- David

=== bot_david ===
{
- spieltBotDavid: -> bot_david_nachher
- not getroffenBotDavid: -> bot_david_erst
- else: -> bot_david_wieder
}

=== bot_david_erst ===
~ getroffenBotDavid = true
A man in a purple sweater and light blue pants sways gently to a melody only he can hear. #sprecher:erzaehler
David. Welcome! I look for records nobody knows, and at the board, for moves that sound beautiful. #sprecher:botDavid #stimmung:laechelt
My father had a chessboard and a record player, and he needed nothing else. I inherited both. #sprecher:botDavid #stimmung:laechelt
Sometimes I search so long for the beautiful move that I miss hearing the simple one. My sister Samira is painting the lock in Lockport this week; she likes sacrificing even more than I do. #sprecher:botDavid #stimmung:laechelt
-> bot_david_rat ->
-> bot_david_angebot

=== bot_david_wieder ===
New record, new ideas. Will you play? #sprecher:botDavid #stimmung:laechelt
{siegeHerausfordererDavid == 0: -> bot_david_rat ->}
-> bot_david_angebot

=== bot_david_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He hears music where there are only moves. Play the plain note he doesn't hear. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A dreamer like me, only with melodies instead of poems. Let him look for his beautiful moves and take the unremarkable ones for yourself. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His melodies are bold, and you don't know all the notes yet. Play simply and safely, and let him dream. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_david_angebot ===
+ [“Let's play.”]
    -> bot_david_partie
+ [“Not now.”]
    Then I'll put on another one. #sprecher:botDavid #stimmung:neutral
    -> END

=== bot_david_partie ===
~ spieltBotDavid = true
~ ausgangHerausfordererDavid = ""
~ beginnePartie("herausforderer.david")
-> END

=== bot_david_nachher ===
~ spieltBotDavid = false
{
- ausgangHerausfordererDavid == "sieg":
    {
    - siegeHerausfordererDavid >= 3:
        I'll put on a record for you that nobody knows. You've earned it. #sprecher:botDavid #stimmung:laechelt
    - siegeHerausfordererDavid == 2:
        Again. You hear the board better than I do. #sprecher:botDavid #stimmung:ueberrascht
    - else:
        You listened better than I did. Lovely. #sprecher:botDavid #stimmung:ueberrascht
    }
- ausgangHerausfordererDavid == "niederlage":
    {
    - partienHerausfordererDavid >= siegeHerausfordererDavid + remisHerausfordererDavid + 2:
        The final chord again. Another lovely song. #sprecher:botDavid #stimmung:lacht
    - else:
        Do you hear that? That was the final chord. #sprecher:botDavid #stimmung:lacht
    }
- ausgangHerausfordererDavid == "remis":
    {remisHerausfordererDavid >= 2:Another draw. Like a song with an open ending.|A draw. Like a song with an open ending.} #sprecher:botDavid #stimmung:laechelt
- else:
    Then I'll put on another one. #sprecher:botDavid #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_david_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Igor

=== bot_igor ===
{
- spieltBotIgor: -> bot_igor_nachher
- not getroffenBotIgor: -> bot_igor_erst
- else: -> bot_igor_wieder
}

=== bot_igor_erst ===
~ getroffenBotIgor = true
A slim young man with blond hair and a turquoise shirt pulls a list from his pants pocket, counts half aloud and ticks off numbers. #sprecher:erzaehler
Igor, harbormaster. I count crates. Whatever isn't on any list belongs to me. #sprecher:botIgor #stimmung:laechelt
It's the same at the board. A pawn standing alone is cargo without an owner. I take it. #sprecher:botIgor #stimmung:laechelt
My wife Miriam says I should check first whether the pawn is poisoned. Sometimes I listen to her too late. #sprecher:botIgor #stimmung:laechelt
-> bot_igor_rat ->
-> bot_igor_angebot

=== bot_igor_wieder ===
New delivery. Have you left anything undefended{partienHerausfordererIgor > 0: again}? #sprecher:botIgor #stimmung:laechelt
{siegeHerausfordererIgor == 0: -> bot_igor_rat ->}
-> bot_igor_angebot

=== bot_igor_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A customs officer who counts every coin. Let him count, and meanwhile attack his king. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He takes everything that's lying around undefended, like the stevedores at the docks. Defend your pawns and only offer him goods he'll choke on. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Against him every loose pawn costs you a pawn at once. Defend everything before you think about attacking. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_igor_angebot ===
+ [“Let's play.”]
    -> bot_igor_partie
+ [“Not now.”]
    All right. I'll keep counting. #sprecher:botIgor #stimmung:neutral
    -> END

=== bot_igor_partie ===
~ spieltBotIgor = true
~ ausgangHerausfordererIgor = ""
~ beginnePartie("herausforderer.igor")
-> END

=== bot_igor_nachher ===
~ spieltBotIgor = false
{
- ausgangHerausfordererIgor == "sieg":
    {
    - siegeHerausfordererIgor >= 3:
        I'm listening to Miriam now. Because of you. #sprecher:botIgor #stimmung:laechelt
    - siegeHerausfordererIgor == 2:
        Miscounted again. Miriam will laugh. #sprecher:botIgor #stimmung:ueberrascht
    - else:
        Something was poisoned there. It's on the list now. #sprecher:botIgor #stimmung:ueberrascht
    }
- ausgangHerausfordererIgor == "niederlage":
    {
    - partienHerausfordererIgor >= siegeHerausfordererIgor + remisHerausfordererIgor + 2:
        Everything counted again. The list is getting long. #sprecher:botIgor #stimmung:lacht
    - else:
        All counted. All mine. #sprecher:botIgor #stimmung:lacht
    }
- ausgangHerausfordererIgor == "remis":
    {remisHerausfordererIgor >= 2:Another draw. The books balance.|A draw. The books balance.} #sprecher:botIgor #stimmung:laechelt
- else:
    All right. I'll keep counting. #sprecher:botIgor #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_igor_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Herr Vogel

=== bot_herr_vogel ===
{
- spieltBotHerrVogel: -> bot_herr_vogel_nachher
- not getroffenBotHerrVogel: -> bot_herr_vogel_erst
- else: -> bot_herr_vogel_wieder
}

=== bot_herr_vogel_erst ===
~ getroffenBotHerrVogel = true
{amplatz:An old gentleman with binoculars and a notebook stands in his stilt house, counting the pelicans on the pilings through the window.|An old gentleman with binoculars and a notebook is counting pelicans and writing down every number.} #sprecher:erzaehler
My name is Vogel, which means bird, and I count pelicans. Almost fits, doesn't it? #sprecher:botHerrVogel #stimmung:laechelt
At the board I trade down until only a few pieces are left. Then it gets calm, like on this island. #sprecher:botHerrVogel #stimmung:laechelt
In the opening I can be beaten, I admit. My old friend Günter runs around over in the city attacking everyone. I'd rather wait. #sprecher:botHerrVogel #stimmung:laechelt
-> bot_herr_vogel_rat ->
-> bot_herr_vogel_angebot

=== bot_herr_vogel_wieder ===
Three more pelicans than last time. And you? {partienHerausfordererHerrVogel > 0:Another|How about an} endgame? #sprecher:botHerrVogel #stimmung:laechelt
{siegeHerausfordererHerrVogel == 0: -> bot_herr_vogel_rat ->}
-> bot_herr_vogel_angebot

=== bot_herr_vogel_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He looks forward to the endgame like a fisherman to quitting time. Attack early, before he can trade down. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A patient man who waits for his hour in the endgame. Keep the pieces on the board and decide things before then. #sprecher:ambrose #stimmung:nachdenklich
- else:
    In the endgame he's at home, and you're still a guest there. Don't trade down; look for your luck in the opening. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_herr_vogel_angebot ===
+ [“Let's play.”]
    -> bot_herr_vogel_partie
+ [“Not now.”]
    Then I'll keep counting. #sprecher:botHerrVogel #stimmung:neutral
    -> END

=== bot_herr_vogel_partie ===
~ spieltBotHerrVogel = true
~ ausgangHerausfordererHerrVogel = ""
~ beginnePartie("herausforderer.herrVogel")
-> END

=== bot_herr_vogel_nachher ===
~ spieltBotHerrVogel = false
{
- ausgangHerausfordererHerrVogel == "sieg":
    {
    - siegeHerausfordererHerrVogel >= 3:
        Günter would say: attack is the best defense. I won't tell him. #sprecher:botHerrVogel #stimmung:laechelt
    - siegeHerausfordererHerrVogel == 2:
        Caught again. I should have stuck to counting pelicans. #sprecher:botHerrVogel #stimmung:ueberrascht
    - else:
        You caught me. I suppose I waited too long. #sprecher:botHerrVogel #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrVogel == "niederlage":
    {
    - partienHerausfordererHerrVogel >= siegeHerausfordererHerrVogel + remisHerausfordererHerrVogel + 2:
        Patience again. Calm as the island. #sprecher:botHerrVogel #stimmung:lacht
    - else:
        Patience. That's where I feel at home. #sprecher:botHerrVogel #stimmung:lacht
    }
- ausgangHerausfordererHerrVogel == "remis":
    {remisHerausfordererHerrVogel >= 2:Another draw. Two kings and a bit of wind.|A draw. Two kings and a bit of wind.} #sprecher:botHerrVogel #stimmung:laechelt
- else:
    Then I'll keep counting. #sprecher:botHerrVogel #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_herr_vogel_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Miriam

=== bot_miriam ===
{
- spieltBotMiriam: -> bot_miriam_nachher
- not getroffenBotMiriam: -> bot_miriam_erst
- else: -> bot_miriam_wieder
}

=== bot_miriam_erst ===
~ getroffenBotMiriam = true
A woman calmly ties a hook to a line without looking. #sprecher:erzaehler
Miriam. Bait, hook, line. And calm. #sprecher:botMiriam #stimmung:laechelt
I defend. Whoever attacks has to take a risk. I just have to not make a mistake. #sprecher:botMiriam #stimmung:laechelt
My husband Igor over at the harbor takes everything that lands at his feet. I wait until somebody bites. #sprecher:botMiriam #stimmung:laechelt
-> bot_miriam_rat ->
-> bot_miriam_angebot

=== bot_miriam_wieder ===
The bait is out. Will you bite? #sprecher:botMiriam #stimmung:laechelt
{siegeHerausfordererMiriam == 0: -> bot_miriam_rat ->}
-> bot_miriam_angebot

=== bot_miriam_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Calm as a still pond. Build up pressure slowly; sooner or later her line will snap. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She makes few mistakes, so you have to get it right. Patience and a clear plan beat her, not impetuousness. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her defense is a net, and you're still swimming into it. Don't attack blindly, or she'll reel you in. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_miriam_angebot ===
+ [“Let's play.”]
    -> bot_miriam_partie
+ [“Not now.”]
    All right. I have time. #sprecher:botMiriam #stimmung:neutral
    -> END

=== bot_miriam_partie ===
~ spieltBotMiriam = true
~ ausgangHerausfordererMiriam = ""
~ beginnePartie("herausforderer.miriam")
-> END

=== bot_miriam_nachher ===
~ spieltBotMiriam = false
{
- ausgangHerausfordererMiriam == "sieg":
    {
    - siegeHerausfordererMiriam >= 3:
        Maybe I should use different bait. For you. #sprecher:botMiriam #stimmung:laechelt
    - siegeHerausfordererMiriam == 2:
        Didn't bite again. You're an old fish. #sprecher:botMiriam #stimmung:ueberrascht
    - else:
        You didn't bite. Respect. #sprecher:botMiriam #stimmung:ueberrascht
    }
- ausgangHerausfordererMiriam == "niederlage":
    {
    - partienHerausfordererMiriam >= siegeHerausfordererMiriam + remisHerausfordererMiriam + 2:
        Bit again. Patience. #sprecher:botMiriam #stimmung:lacht
    - else:
        Got a bite. #sprecher:botMiriam #stimmung:lacht
    }
- ausgangHerausfordererMiriam == "remis":
    {remisHerausfordererMiriam >= 2:Another draw. Nobody bit.|A draw. Nobody bit.} #sprecher:botMiriam #stimmung:laechelt
- else:
    All right. I have time. #sprecher:botMiriam #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_miriam_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Samira

=== bot_samira ===
{
- spieltBotSamira: -> bot_samira_nachher
- not getroffenBotSamira: -> bot_samira_erst
- else: -> bot_samira_wieder
}

=== bot_samira_erst ===
~ getroffenBotSamira = true
{amplatz:A young woman with paint on her hands steps back and looks at something only she can see.|A young woman with paint on her hands sits there looking at something only she can see.} #sprecher:erzaehler
Samira. I paint, and I sacrifice. Both make a mess. #sprecher:botSamira #stimmung:laechelt
A sacrifice tears the position open like a brushstroke across white. Whether it's sound, I see afterward. #sprecher:botSamira #stimmung:laechelt
I'm painting the lock this week. Back home in Silicon Bay, my brother David sells records. He dreams more quietly than I do. #sprecher:botSamira #stimmung:laechelt
-> bot_samira_rat ->
-> bot_samira_angebot

=== bot_samira_wieder ===
New paint, new sacrifice. Ready? #sprecher:botSamira #stimmung:laechelt
{siegeHerausfordererSamira == 0: -> bot_samira_rat ->}
-> bot_samira_angebot

=== bot_samira_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She sacrifices before she calculates. Take what she gives you, and keep calm. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A painter like the bohemians in Paris, all color and no plan. Check every sacrifice carefully; some are just paint. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her sacrifices tear things open, and you don't yet know which ones hold. Keep your position closed; give her no canvas. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_samira_angebot ===
+ [“Let's play.”]
    -> bot_samira_partie
+ [“Not now.”]
    Then I'll keep painting. #sprecher:botSamira #stimmung:neutral
    -> END

=== bot_samira_partie ===
~ spieltBotSamira = true
~ ausgangHerausfordererSamira = ""
~ beginnePartie("herausforderer.samira")
-> END

=== bot_samira_nachher ===
~ spieltBotSamira = false
{
- ausgangHerausfordererSamira == "sieg":
    {
    - siegeHerausfordererSamira >= 3:
        You paint with little color and win. David would like that. #sprecher:botSamira #stimmung:laechelt
    - siegeHerausfordererSamira == 2:
        Sacrificed wrongly again. I still like the picture. #sprecher:botSamira #stimmung:ueberrascht
    - else:
        I risked too much there. Looked good anyway. #sprecher:botSamira #stimmung:ueberrascht
    }
- ausgangHerausfordererSamira == "niederlage":
    {
    - partienHerausfordererSamira >= siegeHerausfordererSamira + remisHerausfordererSamira + 2:
        Another finished picture. I'll frame it. #sprecher:botSamira #stimmung:lacht
    - else:
        See? The picture is finished. #sprecher:botSamira #stimmung:lacht
    }
- ausgangHerausfordererSamira == "remis":
    {remisHerausfordererSamira >= 2:Another draw. Two colors that don't mix.|A draw. Two colors that don't mix.} #sprecher:botSamira #stimmung:laechelt
- else:
    Then I'll keep painting. #sprecher:botSamira #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_samira_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Frau Wagner

=== bot_frau_wagner ===
{
- spieltBotFrauWagner: -> bot_frau_wagner_nachher
- not getroffenBotFrauWagner: -> bot_frau_wagner_erst
- else: -> bot_frau_wagner_wieder
}

=== bot_frau_wagner_erst ===
~ getroffenBotFrauWagner = true
{amplatz:A woman with rolled-up sleeves is counting the coins from the car wash machine without looking up.|A woman with rolled-up sleeves is counting change in her cupped hand without looking up.} #sprecher:erzaehler
Wagner. I've leased the gas station for twenty years. #sprecher:botFrauWagner #stimmung:laechelt
At the board I trade off whatever I don't like and steer into the endgame. I know my way around there like on the highway. #sprecher:botFrauWagner #stimmung:laechelt
Setting traps? No. I'd rather drive around traps, like road construction. #sprecher:botFrauWagner #stimmung:laechelt
-> bot_frau_wagner_rat ->
-> bot_frau_wagner_angebot

=== bot_frau_wagner_wieder ===
Back again? Fill her up, or a game? #sprecher:botFrauWagner #stimmung:laechelt
{siegeHerausfordererFrauWagner == 0: -> bot_frau_wagner_rat ->}
-> bot_frau_wagner_angebot

=== bot_frau_wagner_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She drives straight into the endgame like a coach on a straight road. Ask her questions in the middlegame, before she can turn off. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    An innkeeper with a clear head, like the postmistresses in my day. Keep your pieces; her endgame is better than yours. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She trades down and outcalculates you in the endgame. Learn the simple endgames first, then we'll talk again. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_frau_wagner_angebot ===
+ [“Let's play.”]
    -> bot_frau_wagner_partie
+ [“Not now.”]
    Drive safe. #sprecher:botFrauWagner #stimmung:neutral
    -> END

=== bot_frau_wagner_partie ===
~ spieltBotFrauWagner = true
~ ausgangHerausfordererFrauWagner = ""
~ beginnePartie("herausforderer.frauWagner")
-> END

=== bot_frau_wagner_nachher ===
~ spieltBotFrauWagner = false
{
- ausgangHerausfordererFrauWagner == "sieg":
    {
    - siegeHerausfordererFrauWagner >= 3:
        You know the road better than I do. A full tank's on the house. #sprecher:botFrauWagner #stimmung:laechelt
    - siegeHerausfordererFrauWagner == 2:
        Took the wrong turn again. I need a better map. #sprecher:botFrauWagner #stimmung:ueberrascht
    - else:
        Took a wrong turn there. It happens. #sprecher:botFrauWagner #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauWagner == "niederlage":
    {
    - partienHerausfordererFrauWagner >= siegeHerausfordererFrauWagner + remisHerausfordererFrauWagner + 2:
        Last stop again. I know the route, every yard of it. #sprecher:botFrauWagner #stimmung:lacht
    - else:
        Last stop. Everybody out. #sprecher:botFrauWagner #stimmung:lacht
    }
- ausgangHerausfordererFrauWagner == "remis":
    {remisHerausfordererFrauWagner >= 2:Another draw. Half a tank.|A draw. Half a tank.} #sprecher:botFrauWagner #stimmung:laechelt
- else:
    Drive safe. #sprecher:botFrauWagner #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_frau_wagner_partie
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Günter

=== bot_guenter ===
{
- spieltBotGuenter: -> bot_guenter_nachher
- not getroffenBotGuenter: -> bot_guenter_erst
- else: -> bot_guenter_wieder
}

=== bot_guenter_erst ===
~ getroffenBotGuenter = true
An old man in running shoes jogs in place, eager to get going again. #sprecher:erzaehler
Günter! Eighty years old and not one bit slower! #sprecher:botGuenter #stimmung:laechelt
I move fast and attack. Whoever thinks too long misses the streetcar. #sprecher:botGuenter #stimmung:laechelt
My old friend Vogel sits over on Pelican Island waiting for the endgame. I don't wait for anything. #sprecher:botGuenter #stimmung:laechelt
-> bot_guenter_rat ->
-> bot_guenter_angebot

=== bot_guenter_wieder ===
{partienHerausfordererGuenter > 0:Another round|A round now}? I'm warmed up! #sprecher:botGuenter #stimmung:laechelt
{siegeHerausfordererGuenter == 0: -> bot_guenter_rat ->}
-> bot_guenter_angebot

=== bot_guenter_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He runs the way he moves, without looking left or right. Hold your ground; a mistake in haste is sure to come. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A mail rider who never changes horses. Survive his first storm, and he'll trip over his own feet. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His attacks come like a downpour, and you don't have an umbrella yet. Get your king to safety first. #sprecher:ambrose #stimmung:nachdenklich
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
- I've spent a lifetime reading opponents: how they hold a piece, what they tell you and what they leave out. #sprecher:ambrose #stimmung:nachdenklich
And ever since I died, I've been able to hear more. Under strong hands the board hums deeper than the living can hear. #sprecher:ambrose #stimmung:nachdenklich
I don't hear numbers, only whether it will be easy or hard. My ear has seldom been wrong about that. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_guenter_angebot ===
+ [“Let's play.”]
    -> bot_guenter_partie
+ [“Not now.”]
    Then I'll keep running! #sprecher:botGuenter #stimmung:neutral
    -> END

=== bot_guenter_partie ===
~ spieltBotGuenter = true
~ ausgangHerausfordererGuenter = ""
~ beginnePartie("herausforderer.guenter")
-> END

=== bot_guenter_nachher ===
~ spieltBotGuenter = false
{
- ausgangHerausfordererGuenter == "sieg":
    {
    - siegeHerausfordererGuenter >= 3:
        Vogel is right. I should wait sometimes. But only sometimes. #sprecher:botGuenter #stimmung:laechelt
    - siegeHerausfordererGuenter == 2:
        Too fast again! Eighty years and learned nothing! #sprecher:botGuenter #stimmung:ueberrascht
    - else:
        Too fast! I was too fast! #sprecher:botGuenter #stimmung:ueberrascht
    }
- ausgangHerausfordererGuenter == "niederlage":
    {
    - partienHerausfordererGuenter >= siegeHerausfordererGuenter + remisHerausfordererGuenter + 2:
        Faster again! And I caught the streetcar too! #sprecher:botGuenter #stimmung:lacht
    - else:
        Faster than you! Ha! #sprecher:botGuenter #stimmung:lacht
    }
- ausgangHerausfordererGuenter == "remis":
    {remisHerausfordererGuenter >= 2:Another draw? That's not what I ran for.|A draw? That's not what I ran for.} #sprecher:botGuenter #stimmung:laechelt
- else:
    Then I'll keep running! #sprecher:botGuenter #stimmung:neutral
    -> END
}
+ [“Another one.”]
    -> bot_guenter_partie
+ [“In a bit.”]
    -> END
