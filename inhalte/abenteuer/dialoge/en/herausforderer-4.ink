// Herausforderer, Gruppe 4: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 2, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 4: Dennis, Mara, Erika, Opa Heinz, Leyla, Simon, Luca, Holger.
// Lockport (Bauernhaus, Hütte am Südkai), Riverton (Pegelhaus, Spielwarenladen, Pavillon, Bahnhofshalle), Weg Riverton–Ironwood (Brücke, Scheune am Kanalweg).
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
VAR getroffenBotDennis = false
VAR spieltBotDennis = false
VAR ausgangHerausfordererDennis = ""
VAR siegeHerausfordererDennis = 0
VAR partienHerausfordererDennis = 0
VAR remisHerausfordererDennis = 0
VAR getroffenBotMara = false
VAR spieltBotMara = false
VAR ausgangHerausfordererMara = ""
VAR siegeHerausfordererMara = 0
VAR partienHerausfordererMara = 0
VAR remisHerausfordererMara = 0
VAR getroffenBotErik = false
VAR spieltBotErik = false
VAR ausgangHerausfordererErik = ""
VAR siegeHerausfordererErik = 0
VAR partienHerausfordererErik = 0
VAR remisHerausfordererErik = 0
VAR getroffenBotOpaHeinz = false
VAR spieltBotOpaHeinz = false
VAR ausgangHerausfordererOpaHeinz = ""
VAR siegeHerausfordererOpaHeinz = 0
VAR partienHerausfordererOpaHeinz = 0
VAR remisHerausfordererOpaHeinz = 0
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefHeinzZugestellt diese Datei (bot_opa_heinz_brief).
VAR saeckeBriefe = false
VAR briefHeinzZugestellt = false
VAR getroffenBotLeyla = false
VAR spieltBotLeyla = false
VAR ausgangHerausfordererLeyla = ""
VAR siegeHerausfordererLeyla = 0
VAR partienHerausfordererLeyla = 0
VAR remisHerausfordererLeyla = 0
VAR getroffenBotSimon = false
VAR spieltBotSimon = false
VAR ausgangHerausfordererSimon = ""
VAR siegeHerausfordererSimon = 0
VAR partienHerausfordererSimon = 0
VAR remisHerausfordererSimon = 0
VAR getroffenBotLuca = false
VAR spieltBotLuca = false
VAR ausgangHerausfordererLuca = ""
VAR zuegeHerausfordererLuca = 0
VAR siegeHerausfordererLuca = 0
VAR partienHerausfordererLuca = 0
VAR remisHerausfordererLuca = 0
VAR getroffenBotHolger = false
VAR spieltBotHolger = false
VAR ausgangHerausfordererHolger = ""
VAR siegeHerausfordererHolger = 0
VAR partienHerausfordererHolger = 0
VAR remisHerausfordererHolger = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Dennis

=== bot_dennis ===
{
- spieltBotDennis: -> bot_dennis_nachher
- not getroffenBotDennis: -> bot_dennis_erst
- else: -> bot_dennis_wieder
}

=== bot_dennis_erst ===
~ getroffenBotDennis = true
{amplatz:A man in the farmhouse kitchen glances thoughtfully over at a small board with a position set up on it.|A man looks thoughtfully at a small pocket board with a position set up on it.} #sprecher:erzaehler
Dennis. I make plans, at the board and around the house. Otherwise nothing gets finished here. #sprecher:botDennis #stimmung:laechelt
My kids are out on the quay. Philipp counts pawns, Svenja dreams of sacrifices, and I keep the two of them together. #sprecher:botDennis #stimmung:laechelt
I place my pieces well and avoid the mess. Only the little tricks I sometimes see too late. #sprecher:botDennis #stimmung:nachdenklich
-> bot_dennis_rat ->
-> bot_dennis_angebot

=== bot_dennis_wieder ===
I've got a new plan. Want to see if it holds? #sprecher:botDennis #stimmung:laechelt
{siegeHerausfordererDennis == 0: -> bot_dennis_rat ->}
-> bot_dennis_angebot

=== bot_dennis_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A man with a plan and no eye for little things. Set him small traps, he'll step into them. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    His plan is good, like a railroad timetable. Throw him off schedule with a small threat. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His pieces stand where they belong, and yours are still looking for their places. Learn from his plan. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_dennis_angebot ===
+ [“Let's play.”]
    -> bot_dennis_partie
+ [“Not now.”]
    Fine. Then I'll keep planning. #sprecher:botDennis #stimmung:neutral
    -> END

=== bot_dennis_partie ===
~ spieltBotDennis = true
~ ausgangHerausfordererDennis = ""
~ beginnePartie("herausforderer.dennis")
-> END

=== bot_dennis_nachher ===
~ spieltBotDennis = false
{
- ausgangHerausfordererDennis == "sieg":
    {
    - siegeHerausfordererDennis >= 3:
        Philipp and Svenja want to know who keeps beating me. I won't tell them. #sprecher:botDennis #stimmung:laechelt
    - siegeHerausfordererDennis == 2:
        Another trick. I need a bigger notebook. #sprecher:botDennis #stimmung:ueberrascht
    - else:
        One little trick, and my plan was scrap paper. I'm writing that one down. #sprecher:botDennis #stimmung:ueberrascht
    }
- ausgangHerausfordererDennis == "niederlage":
    {
    - partienHerausfordererDennis >= siegeHerausfordererDennis + remisHerausfordererDennis + 2:
        According to plan again. I think you're slowly getting to know my plan. #sprecher:botDennis #stimmung:lacht
    - else:
        The plan held. I'll tell Philipp and Svenja right away. #sprecher:botDennis #stimmung:lacht
    }
- ausgangHerausfordererDennis == "remis":
    {remisHerausfordererDennis >= 2:Another draw. Two plans shaking hands.|A draw. Two plans shaking hands.} #sprecher:botDennis #stimmung:laechelt
- else:
    Fine. Then I'll keep planning. #sprecher:botDennis #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_dennis_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Mara

=== bot_mara ===
{
- spieltBotMara: -> bot_mara_nachher
- not getroffenBotMara: -> bot_mara_erst
- else: -> bot_mara_wieder
}

=== bot_mara_erst ===
~ getroffenBotMara = true
{amplatz:In the gauge house a woman is entering numbers into a thick notebook without looking up.|A woman is entering numbers into a thick notebook without looking up.} #sprecher:erzaehler
Mara. I measure the river here. Every day, mark by mark. #sprecher:botMara #stimmung:nachdenklich
At the board I secure everything first. Then I think about what I actually want. #sprecher:botMara #stimmung:laechelt
My little sister Erika is running up the river all the way to Cedar Creek, as if there were no brakes. One of us has to be careful. #sprecher:botMara #stimmung:laechelt
-> bot_mara_rat ->
-> bot_mara_angebot

=== bot_mara_wieder ===
The river's calm. So am I. A game? #sprecher:botMara #stimmung:laechelt
{siegeHerausfordererMara == 0: -> bot_mara_rat ->}
-> bot_mara_angebot

=== bot_mara_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She builds dams before it rains. Be patient and attack where her dam still has gaps. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Against her you win slowly, like water wearing down stone. Be patient and don't make a mistake. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her levees hold, and you still run at them too fast. First learn to stand safely yourself. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_mara_angebot ===
+ [“Let's play.”]
    -> bot_mara_partie
+ [“Not now.”]
    Fine. I'll keep measuring. #sprecher:botMara #stimmung:neutral
    -> END

=== bot_mara_partie ===
~ spieltBotMara = true
~ ausgangHerausfordererMara = ""
~ beginnePartie("herausforderer.mara")
-> END

=== bot_mara_nachher ===
~ spieltBotMara = false
{
- ausgangHerausfordererMara == "sieg":
    {
    - siegeHerausfordererMara >= 3:
        Erika would laugh. I won't tell her. #sprecher:botMara #stimmung:laechelt
    - siegeHerausfordererMara == 2:
        Another gap. The dam needs work. #sprecher:botMara #stimmung:ueberrascht
    - else:
        Seeped through. There was a gap in the dam somewhere. #sprecher:botMara #stimmung:ueberrascht
    }
- ausgangHerausfordererMara == "niederlage":
    {
    - partienHerausfordererMara >= siegeHerausfordererMara + remisHerausfordererMara + 2:
        Secured again. The level stays where it is. #sprecher:botMara #stimmung:laechelt
    - else:
        Secured and won. That's how I like it. #sprecher:botMara #stimmung:laechelt
    }
- ausgangHerausfordererMara == "remis":
    {remisHerausfordererMara >= 2:Another draw. Water level unchanged.|A draw. Water level unchanged.} #sprecher:botMara #stimmung:laechelt
- else:
    Fine. I'll keep measuring. #sprecher:botMara #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_mara_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Erika (Kennung erik)

=== bot_erik ===
{
- spieltBotErik: -> bot_erik_nachher
- not getroffenBotErik: -> bot_erik_erst
- else: -> bot_erik_wieder
}

=== bot_erik_erst ===
~ getroffenBotErik = true
{amplatz:A young woman with an orange bun, glasses and a green T-shirt shifts impatiently from one foot to the other.|A young woman with an orange bun, glasses and a green T-shirt sits there, tapping her foot impatiently.} #sprecher:erzaehler
Erika! Quick, quick. I'm hiking up the river and just taking a short break here. #sprecher:botErik #stimmung:lacht
Same at the board: move, attack, straight at your king. I often don't see your threats while I'm at it. #sprecher:botErik #stimmung:laechelt
My big sister Mara measures the river in the gauge house in Riverton. She says I should brake. I never brake. #sprecher:botErik #stimmung:lacht
-> bot_erik_rat ->
-> bot_erik_angebot

=== bot_erik_wieder ===
Well? {partienHerausfordererErik > 0:Another|A} quick round? #sprecher:botErik #stimmung:laechelt
{siegeHerausfordererErik == 0: -> bot_erik_rat ->}
-> bot_erik_angebot

=== bot_erik_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She races like a stagecoach without brakes. Step into her path with a threat. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She sees your king and not her own. Fend off the first charge, and she's wide open. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She's fast, and you're not yet. Keep your king safe, and then we'll see. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_erik_angebot ===
+ [“Let's play.”]
    -> bot_erik_partie
+ [“Not now.”]
    Too bad. I'll do another lap. #sprecher:botErik #stimmung:neutral
    -> END

=== bot_erik_partie ===
~ spieltBotErik = true
~ ausgangHerausfordererErik = ""
~ beginnePartie("herausforderer.erik")
-> END

=== bot_erik_nachher ===
~ spieltBotErik = false
{
- ausgangHerausfordererErik == "sieg":
    {
    - siegeHerausfordererErik >= 3:
        Mara says you're my brake. I think she means it as a compliment. #sprecher:botErik #stimmung:laechelt
    - siegeHerausfordererErik == 2:
        Didn't see it coming again! Maybe I should brake after all. #sprecher:botErik #stimmung:ueberrascht
    - else:
        Whoa. Didn't see that coming. As usual. #sprecher:botErik #stimmung:ueberrascht
    }
- ausgangHerausfordererErik == "niederlage":
    {
    - partienHerausfordererErik >= siegeHerausfordererErik + remisHerausfordererErik + 2:
        Faster again! Ha! #sprecher:botErik #stimmung:lacht
    - else:
        Faster! Ha! #sprecher:botErik #stimmung:lacht
    }
- ausgangHerausfordererErik == "remis":
    {remisHerausfordererErik >= 2:Another draw? That's too slow for me.|A draw? That's too slow for me.} #sprecher:botErik #stimmung:laechelt
- else:
    Too bad. I'll do another lap. #sprecher:botErik #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_erik_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Opa Heinz

=== bot_opa_heinz ===
{
- spieltBotOpaHeinz: -> bot_opa_heinz_nachher
- saeckeBriefe and not briefHeinzZugestellt: -> bot_opa_heinz_brief
- not getroffenBotOpaHeinz: -> bot_opa_heinz_erst
- else: -> bot_opa_heinz_wieder
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Schifferpost aus Mr. Teagues Postsack an den
// Kahn „Margarethe“, eine Fracht Schachfiguren aus Holz. Auch ohne erstes Treffen: Der Brief kommt
// vor der Vorstellung; die läuft beim nächsten Ansprechen.
=== bot_opa_heinz_brief ===
~ briefHeinzZugestellt = true
{amplatz:An old man with a white beard takes the letter and holds it at arm's length so he can read the writing.|An old man with a white beard takes the letter, puts on his glasses and still holds it at arm's length.} #sprecher:erzaehler
“To the Skipper of the Margarethe, Lockport.” The Margarethe? That was my great-grandfather's barge! #sprecher:botOpaHeinz #stimmung:ueberrascht
As he reads, he runs his finger along under the lines. #sprecher:erzaehler
“Forty crates of maple chessmen, for the merchants in New Orleans. Store dry. On arrival one crate was missing.” #sprecher:botOpaHeinz #stimmung:nachdenklich
One crate missing. #sprecher:botOpaHeinz #stimmung:lacht
That's why we always had a board on board! And nobody knew where the pieces came from. #sprecher:botOpaHeinz #stimmung:lacht
Tell the man at the museum the crate isn't lost. It's been played with for a hundred and sixty years. #sprecher:botOpaHeinz #stimmung:laechelt
-> END

=== bot_opa_heinz_erst ===
~ getroffenBotOpaHeinz = true
An old man with a white beard mutters the moves of an endgame to himself, just kings and a few pawns. #sprecher:erzaehler
Heinz. Forty years on the barge, up and down past Lockport. #sprecher:botOpaHeinz #stimmung:laechelt
I learned chess at the lock, in the long nights waiting for the water. There's never much left in the end, on the board or off it. #sprecher:botOpaHeinz #stimmung:nachdenklich
My daughter lives in Cedar Creek, with my granddaughters Marie and Lotte. I can't do openings. But I know how it ends. #sprecher:botOpaHeinz #stimmung:laechelt
-> bot_opa_heinz_rat ->
-> bot_opa_heinz_angebot

=== bot_opa_heinz_wieder ===
Well, landlubber? {partienHerausfordererOpaHeinz > 0:Another|How about an} endgame? #sprecher:botOpaHeinz #stimmung:laechelt
{siegeHerausfordererOpaHeinz == 0: -> bot_opa_heinz_rat ->}
-> bot_opa_heinz_angebot

=== bot_opa_heinz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He stumbles through the opening like a sailor on dry land. Attack early, before things calm down. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    An old boatman, like the captains on the steamers. Don't trade too early, in the endgame he's at home. #sprecher:ambrose #stimmung:nachdenklich
- else:
    In the endgame he knows every trick, and you don't know them all yet. Keep pieces on the board. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_opa_heinz_angebot ===
+ [“Let's play.”]
    -> bot_opa_heinz_partie
+ [“Not now.”]
    Later, then. The water waits too. #sprecher:botOpaHeinz #stimmung:neutral
    -> END

=== bot_opa_heinz_partie ===
~ spieltBotOpaHeinz = true
~ ausgangHerausfordererOpaHeinz = ""
~ beginnePartie("herausforderer.opaHeinz")
-> END

=== bot_opa_heinz_nachher ===
~ spieltBotOpaHeinz = false
{
- ausgangHerausfordererOpaHeinz == "sieg":
    {
    - siegeHerausfordererOpaHeinz >= 3:
        You play like the old lockkeepers. They always beat me too. #sprecher:botOpaHeinz #stimmung:laechelt
    - siegeHerausfordererOpaHeinz == 2:
        You again. You've seen through me. #sprecher:botOpaHeinz #stimmung:ueberrascht
    - else:
        Ah, well done. And I always save my best for the endgame. #sprecher:botOpaHeinz #stimmung:ueberrascht
    }
- ausgangHerausfordererOpaHeinz == "niederlage":
    {
    - partienHerausfordererOpaHeinz >= siegeHerausfordererOpaHeinz + remisHerausfordererOpaHeinz + 2:
        Not much left again. And what's left is mine again. #sprecher:botOpaHeinz #stimmung:lacht
    - else:
        There's never much left in the end. And what little there is belongs to me. #sprecher:botOpaHeinz #stimmung:lacht
    }
- ausgangHerausfordererOpaHeinz == "remis":
    {remisHerausfordererOpaHeinz >= 2:Another draw. No more water under the keel, for either of us.|A draw. No more water under the keel, for either of us.} #sprecher:botOpaHeinz #stimmung:laechelt
- else:
    Later, then. The water waits too. #sprecher:botOpaHeinz #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_opa_heinz_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Leyla

=== bot_leyla ===
{
- spieltBotLeyla: -> bot_leyla_nachher
- not getroffenBotLeyla: -> bot_leyla_erst
- else: -> bot_leyla_wieder
}

=== bot_leyla_erst ===
~ getroffenBotLeyla = true
{amplatz:Behind the shop's game table a woman is setting up pieces as if showing a child a fork.|A woman is setting up pieces on a pocket board as if showing a child a fork.} #sprecher:erzaehler
{amplatz:Welcome to “Bim Bum.” I'm Leyla.|I'm Leyla, from the toy shop, “Bim Bum.”} Costumes, games and chess, everything that's fun. #sprecher:botLeyla #stimmung:lacht
I see tactics quickly, the way other people see colors. Fork, skewer, pin, bam, when there is one. #sprecher:botLeyla #stimmung:laechelt
Only when things get quiet do I lose the thread. My husband Simon plays in the pavilion in the afternoons, he looks for the beautiful moves. I find the fast ones. #sprecher:botLeyla #stimmung:laechelt
-> bot_leyla_rat ->
-> bot_leyla_angebot

=== bot_leyla_wieder ===
I've unpacked some new traps. Want to test them? #sprecher:botLeyla #stimmung:laechelt
{siegeHerausfordererLeyla == 0: -> bot_leyla_rat ->}
-> bot_leyla_angebot

=== bot_leyla_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She sees every fork, but no calm. Trade pieces and make the position quiet. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Her eyes are as fast as a telegraph. Protect your pieces with each other and play calmly. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She finds traps you can't see yet. Don't leave any piece unprotected. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_leyla_angebot ===
+ [“Let's play.”]
    -> bot_leyla_partie
+ [“Not now.”]
    Too bad. I'll keep stocking the shelves, then. #sprecher:botLeyla #stimmung:neutral
    -> END

=== bot_leyla_partie ===
~ spieltBotLeyla = true
~ ausgangHerausfordererLeyla = ""
~ beginnePartie("herausforderer.leyla")
-> END

=== bot_leyla_nachher ===
~ spieltBotLeyla = false
{
- ausgangHerausfordererLeyla == "sieg":
    {
    - siegeHerausfordererLeyla >= 3:
        Simon says I should learn from you. I say he should go first. #sprecher:botLeyla #stimmung:laechelt
    - siegeHerausfordererLeyla == 2:
        Quiet and won again. You know exactly where I'm weak. #sprecher:botLeyla #stimmung:ueberrascht
    - else:
        You played calmly and won. Mean! But good. #sprecher:botLeyla #stimmung:ueberrascht
    }
- ausgangHerausfordererLeyla == "niederlage":
    {
    - partienHerausfordererLeyla >= siegeHerausfordererLeyla + remisHerausfordererLeyla + 2:
        Bam again! You're getting to know the fork, aren't you? #sprecher:botLeyla #stimmung:lacht
    - else:
        Bam! I won. And next time I'll show you a fork. #sprecher:botLeyla #stimmung:lacht
    }
- ausgangHerausfordererLeyla == "remis":
    {remisHerausfordererLeyla >= 2:Another draw. Nobody fell into the trap.|A draw. Nobody fell into the trap.} #sprecher:botLeyla #stimmung:laechelt
- else:
    Too bad. I'll keep stocking the shelves, then. #sprecher:botLeyla #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_leyla_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Simon

=== bot_simon ===
{
- spieltBotSimon: -> bot_simon_nachher
- not getroffenBotSimon: -> bot_simon_erst
- else: -> bot_simon_wieder
}

=== bot_simon_erst ===
~ getroffenBotSimon = true
{amplatz:A man in the pavilion gazes at the water and moves his lips as if reciting a poem.|A man sits there moving his lips as if reciting a poem.} #sprecher:erzaehler
Simon. {amplatz:I play here|I like to play in the pavilion best} because moves sound more beautiful under a roof with a view of the water. #sprecher:botSimon #stimmung:laechelt
I look for the beautiful combination. If it isn't there, I play it anyway. #sprecher:botSimon #stimmung:lacht
My wife Leyla runs the toy shop on Main Street. She sees which combinations work. I see which ones would be beautiful. #sprecher:botSimon #stimmung:nachdenklich
-> bot_simon_rat ->
-> bot_simon_angebot

=== bot_simon_wieder ===
There's a beautiful combination in the air today. Will you play? #sprecher:botSimon #stimmung:laechelt
{siegeHerausfordererSimon == 0: -> bot_simon_rat ->}
-> bot_simon_angebot

=== bot_simon_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He sacrifices for beauty and forgets the arithmetic. Accept and count it through. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A poet at the board. Some verses rhyme, some don't. Check every sacrifice before you take it. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His combinations are bold, and some of them work. Stay alert and protect your pieces. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_simon_angebot ===
+ [“Let's play.”]
    -> bot_simon_partie
+ [“Not now.”]
    Then I'll think one up and wait. #sprecher:botSimon #stimmung:neutral
    -> END

=== bot_simon_partie ===
~ spieltBotSimon = true
~ ausgangHerausfordererSimon = ""
~ beginnePartie("herausforderer.simon")
-> END

=== bot_simon_nachher ===
~ spieltBotSimon = false
{
- ausgangHerausfordererSimon == "sieg":
    {
    - siegeHerausfordererSimon >= 3:
        Leyla says you play like her. From her that sounds like a compliment. #sprecher:botSimon #stimmung:laechelt
    - siegeHerausfordererSimon == 2:
        Beautiful and wrong again. I'm sticking with it. #sprecher:botSimon #stimmung:ueberrascht
    - else:
        The combination was beautiful. Just not correct. #sprecher:botSimon #stimmung:ueberrascht
    }
- ausgangHerausfordererSimon == "niederlage":
    {
    - partienHerausfordererSimon >= siegeHerausfordererSimon + remisHerausfordererSimon + 2:
        Beautiful and right again! I must tell Leyla. #sprecher:botSimon #stimmung:lacht
    - else:
        You see? Sometimes beautiful is also correct. #sprecher:botSimon #stimmung:lacht
    }
- ausgangHerausfordererSimon == "remis":
    {remisHerausfordererSimon >= 2:Another draw. A poem without a last line.|A draw. A poem without a last line.} #sprecher:botSimon #stimmung:laechelt
- else:
    Then I'll think one up and wait. #sprecher:botSimon #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_simon_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Luca

=== bot_luca ===
{
- spieltBotLuca: -> bot_luca_nachher
- not getroffenBotLuca: -> bot_luca_erst
- else: -> bot_luca_wieder
}

=== bot_luca_erst ===
~ getroffenBotLuca = true
{amplatz:A young man is muttering moves to himself and counting them off on his fingers.|A young man leafs through a notebook full of openings, muttering moves to himself.} #sprecher:erzaehler
Luca. I study in the city and I'm spending the break with my aunt. Out here it's quiet enough to study. #sprecher:botLuca #stimmung:laechelt
I've studied lots of openings and know early on what I want. #sprecher:botLuca #stimmung:laechelt
It's just that the longer the game goes, the less of it is in my notebooks. Then I sometimes lose the thread. #sprecher:botLuca #stimmung:nachdenklich
-> bot_luca_rat ->
-> bot_luca_angebot

=== bot_luca_wieder ===
I've learned a new opening. Can I show you? #sprecher:botLuca #stimmung:laechelt
{siegeHerausfordererLuca == 0: -> bot_luca_rat ->}
-> bot_luca_angebot

=== bot_luca_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He knows the opening timetable by heart, but not the line after it. Play long and calm. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    At the start he's like an express train. Hold him up, and when the theory ends he'll slow down. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His openings are solid, and afterward he still plays well enough for you. Learn his beginnings. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_luca_angebot ===
+ [“Let's play.”]
    -> bot_luca_partie
+ [“Not now.”]
    Fine. Then I'll keep reading. #sprecher:botLuca #stimmung:neutral
    -> END

=== bot_luca_partie ===
~ spieltBotLuca = true
~ ausgangHerausfordererLuca = ""
~ beginnePartie("herausforderer.luca")
-> END

=== bot_luca_nachher ===
~ spieltBotLuca = false
{
- ausgangHerausfordererLuca == "sieg":
    {
    - siegeHerausfordererLuca >= 3:
        I think I should read less and play more. With you. #sprecher:botLuca #stimmung:laechelt
    - siegeHerausfordererLuca == 2:
        Lost after the theory again. I'm studying the wrong end. #sprecher:botLuca #stimmung:ueberrascht
    - else:
        {zuegeHerausfordererLuca > 0 and zuegeHerausfordererLuca < 16:My theory went up to move fifteen. We didn't even get that far.|After move fifteen my theory ran out. And then my plan.} #sprecher:botLuca #stimmung:ueberrascht
    }
- ausgangHerausfordererLuca == "niederlage":
    {
    - partienHerausfordererLuca >= siegeHerausfordererLuca + remisHerausfordererLuca + 2:
        Won again. This time the theory lasted long enough. #sprecher:botLuca #stimmung:laechelt
    - else:
        I'd learned all of that. Really. #sprecher:botLuca #stimmung:laechelt
    }
- ausgangHerausfordererLuca == "remis":
    {remisHerausfordererLuca >= 2:Another draw. I hadn't prepared for that, but okay.|A draw. I hadn't prepared for that, but okay.} #sprecher:botLuca #stimmung:laechelt
- else:
    Fine. Then I'll keep reading. #sprecher:botLuca #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_luca_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Holger

=== bot_holger ===
{
- spieltBotHolger: -> bot_holger_nachher
- not getroffenBotHolger: -> bot_holger_erst
- else: -> bot_holger_wieder
}

=== bot_holger_erst ===
~ getroffenBotHolger = true
{amplatz:A sturdy man in the barn wipes his hands on his pants and nods to you.|A sturdy man wipes his hands on his pants and nods to you.} #sprecher:erzaehler
Holger. Farmer here by the canal, for as long as I can remember. #sprecher:botHolger #stimmung:laechelt
I play without preferences, the way you learn it in the village. I make the usual mistakes, some small, some bigger. #sprecher:botHolger #stimmung:laechelt
My twin brother Lars is foreman at the quarry behind Ironwood. We play exactly as strong as each other. He's only a minute older and tells everyone. #sprecher:botHolger #stimmung:lacht
-> bot_holger_rat ->
-> bot_holger_angebot

=== bot_holger_wieder ===
The barn work is done. Time for a game? #sprecher:botHolger #stimmung:laechelt
{siegeHerausfordererHolger == 0: -> bot_holger_rat ->}
-> bot_holger_angebot

=== bot_holger_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    An honest player, like a plow horse. Play cleanly, and his mistakes will come on their own. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He plays without tricks. Whoever makes fewer mistakes than he does wins. It's that simple. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He doesn't make many mistakes, and you still make a few more. Play safe and learn as you go. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_holger_angebot ===
+ [“Let's play.”]
    -> bot_holger_partie
+ [“Not now.”]
    That's fine too. There's plenty of work. #sprecher:botHolger #stimmung:neutral
    -> END

=== bot_holger_partie ===
~ spieltBotHolger = true
~ ausgangHerausfordererHolger = ""
~ beginnePartie("herausforderer.holger")
-> END

=== bot_holger_nachher ===
~ spieltBotHolger = false
{
- ausgangHerausfordererHolger == "sieg":
    {
    - siegeHerausfordererHolger >= 3:
        You're better than me, honestly. I'll tell Lars that too. #sprecher:botHolger #stimmung:laechelt
    - siegeHerausfordererHolger == 2:
        You again. Lars won't believe me. #sprecher:botHolger #stimmung:ueberrascht
    - else:
        You won, fair and square. I have to tell Lars. #sprecher:botHolger #stimmung:ueberrascht
    }
- ausgangHerausfordererHolger == "niederlage":
    {
    - partienHerausfordererHolger >= siegeHerausfordererHolger + remisHerausfordererHolger + 2:
        Me again. Hard work pays off more than once. #sprecher:botHolger #stimmung:laechelt
    - else:
        That's what hard work gets you. It pays off. #sprecher:botHolger #stimmung:laechelt
    }
- ausgangHerausfordererHolger == "remis":
    {remisHerausfordererHolger >= 2:Another draw. Lars and I always draw too.|A draw. Lars and I always draw too.} #sprecher:botHolger #stimmung:laechelt
- else:
    That's fine too. There's plenty of work. #sprecher:botHolger #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_holger_partie
+ [“In a minute.”]
    -> END
