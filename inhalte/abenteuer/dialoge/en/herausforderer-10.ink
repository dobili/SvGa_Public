// Herausforderer, Gruppe 10: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 8 und 9, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots
// Mats, Opa Walter, FM Duarte, GM Ivanova, IM Kraft, Frau Hoffmann, GM Berglund, WIM Okafor.
// Aufbau je Bot wie in herausforderer-1.ink: beim ersten Treffen Erzählzeile und Vorstellung
// (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann das Angebot.
// Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das Ergebnis
// noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und `siegeHerausforderer…`
// (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): `einschaetzung` und `einschaetzungGrob`
// setzt die App beim Ansprechen; Ambrose spricht nur, wenn er da ist (`ambroseFehlt`) und nennt
// {held} hier nicht beim Namen. Die Zeilen nennen keine Uhrzeit und keine Möbel (Ortstreue).

EXTERNAL beginnePartie(begegnung)

VAR zuegeHerausfordererGmBerglund = 0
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
// (amplatz): Seit dem 7.12.2026 steht Opa Walter als Brocken den ganzen Tag in Summit City
// (Luftkur, 33_Botbegegnungen.md Abschnitt 9); die Variable bleibt für die Ortstreue.
VAR amplatz = true
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotMats = false
VAR spieltBotMats = false
VAR ausgangHerausfordererMats = ""
VAR siegeHerausfordererMats = 0
VAR partienHerausfordererMats = 0
VAR remisHerausfordererMats = 0
VAR getroffenBotOpaWalter = false
VAR spieltBotOpaWalter = false
VAR ausgangHerausfordererOpaWalter = ""
VAR siegeHerausfordererOpaWalter = 0
VAR partienHerausfordererOpaWalter = 0
VAR remisHerausfordererOpaWalter = 0
VAR getroffenBotFmDuarte = false
VAR spieltBotFmDuarte = false
VAR ausgangHerausfordererFmDuarte = ""
VAR siegeHerausfordererFmDuarte = 0
VAR partienHerausfordererFmDuarte = 0
VAR remisHerausfordererFmDuarte = 0
VAR endeHerausfordererFmDuarte = ""
VAR getroffenBotGmIvanova = false
VAR spieltBotGmIvanova = false
VAR ausgangHerausfordererGmIvanova = ""
VAR siegeHerausfordererGmIvanova = 0
VAR partienHerausfordererGmIvanova = 0
VAR remisHerausfordererGmIvanova = 0
VAR getroffenBotImKraft = false
VAR spieltBotImKraft = false
VAR ausgangHerausfordererImKraft = ""
VAR siegeHerausfordererImKraft = 0
VAR partienHerausfordererImKraft = 0
VAR remisHerausfordererImKraft = 0
VAR getroffenBotFrauHoffmann = false
VAR spieltBotFrauHoffmann = false
VAR ausgangHerausfordererFrauHoffmann = ""
VAR siegeHerausfordererFrauHoffmann = 0
VAR partienHerausfordererFrauHoffmann = 0
VAR remisHerausfordererFrauHoffmann = 0
VAR getroffenBotGmBerglund = false
VAR spieltBotGmBerglund = false
VAR ausgangHerausfordererGmBerglund = ""
VAR siegeHerausfordererGmBerglund = 0
VAR partienHerausfordererGmBerglund = 0
VAR remisHerausfordererGmBerglund = 0
VAR getroffenBotWimOkafor = false
VAR spieltBotWimOkafor = false
VAR ausgangHerausfordererWimOkafor = ""
VAR siegeHerausfordererWimOkafor = 0
VAR partienHerausfordererWimOkafor = 0
VAR remisHerausfordererWimOkafor = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Mats

=== bot_mats ===
{
- spieltBotMats: -> bot_mats_nachher
- not getroffenBotMats: -> bot_mats_erst
- else: -> bot_mats_wieder
}

=== bot_mats_erst ===
~ getroffenBotMats = true
A young man in an orange baseball cap and yellow T-shirt rubs his eyes and unscrews a thermos. #sprecher:erzaehler
Mats. I keep watch at night so Abe can sleep. Somebody has to mind the light. #sprecher:botMats #stimmung:laechelt
I do the same on the board: every piece protected, every pawn guarded. Then nothing can happen. #sprecher:botMats #stimmung:laechelt
I learned that on long watches. If you stay awake while others sleep, you see every gap. #sprecher:botMats #stimmung:laechelt
-> bot_mats_rat ->
-> bot_mats_angebot

=== bot_mats_wieder ===
Still awake? Me too. A game keeps your eyes open. #sprecher:botMats #stimmung:laechelt
{siegeHerausfordererMats == 0: -> bot_mats_rat ->}
-> bot_mats_angebot

=== bot_mats_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He protects everything and waits. Someone who only waits doesn't reckon with a plan. Make one and see it through. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A watchman like the men in the lighthouses of my day. He leaves nothing hanging; unsettle him with patience. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Every one of his pieces is guarded like a harbor at night. You won't get in there with a quick attack. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_mats_angebot ===
+ [“Let's play.”]
    -> bot_mats_partie
+ [“Not now.”]
    Then I'll go check on the light again. #sprecher:botMats #stimmung:neutral
    -> END

=== bot_mats_partie ===
~ spieltBotMats = true
~ ausgangHerausfordererMats = ""
~ beginnePartie("herausforderer.mats")
-> END

=== bot_mats_nachher ===
~ spieltBotMats = false
{
- ausgangHerausfordererMats == "sieg":
    {
    - siegeHerausfordererMats >= 3:
        You find every gap. Abe says that speaks for you, not against me. #sprecher:botMats #stimmung:laechelt
    - siegeHerausfordererMats == 2:
        Slipped through twice. I need to plan my watch better. #sprecher:botMats #stimmung:ueberrascht
    - else:
        A piece slipped through without cover. That never happens to me. #sprecher:botMats #stimmung:ueberrascht
    }
- ausgangHerausfordererMats == "niederlage":
    {
    - partienHerausfordererMats >= siegeHerausfordererMats + remisHerausfordererMats + 2:
        Everything covered again. The night stayed quiet. #sprecher:botMats #stimmung:lacht
    - else:
        Everything protected, nothing lost. That's how I like it. #sprecher:botMats #stimmung:lacht
    }
- ausgangHerausfordererMats == "remis":
    {remisHerausfordererMats >= 2:Another draw. Two watchmen, no break-in.|A draw. Two watchmen, no break-in.} #sprecher:botMats #stimmung:laechelt
- else:
    Then I'll go check on the light again. #sprecher:botMats #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_mats_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Opa Walter

=== bot_opa_walter ===
{
- spieltBotOpaWalter: -> bot_opa_walter_nachher
- not getroffenBotOpaWalter: -> bot_opa_walter_erst
- else: -> bot_opa_walter_wieder
}

=== bot_opa_walter_erst ===
~ getroffenBotOpaWalter = true
An old man with a white beard and glasses shifts impatiently from one foot to the other. #sprecher:erzaehler
Walter! Grandpa Walter to anyone who asks fast enough. I move before you've breathed out. #sprecher:botOpaWalter #stimmung:laechelt
I'm up here in the mountains for the fresh air. My Ilse is minding our townhouse in Capital Arena meanwhile. #sprecher:botOpaWalter #stimmung:laechelt
She has been looking for the beautiful move for sixty years. I find the fast one. #sprecher:botOpaWalter #stimmung:laechelt
At home we play a game every day; for now we send our moves by letter. I mostly win. She says her moves are more beautiful. It's even true. #sprecher:botOpaWalter #stimmung:laechelt
I hardly make mistakes. Only when I rush too much, then things wobble. #sprecher:botOpaWalter #stimmung:laechelt
-> bot_opa_walter_rat ->
-> bot_opa_walter_angebot

=== bot_opa_walter_wieder ===
Quick, quick, another one? The mountain air only makes me faster. #sprecher:botOpaWalter #stimmung:laechelt
{siegeHerausfordererOpaWalter == 0: -> bot_opa_walter_rat ->}
-> bot_opa_walter_angebot

=== bot_opa_walter_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He rushes. Take your time and ask him quiet questions; he answers them too fast. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Quick as a telegraph operator and almost as accurate. Play calmly and long; in his haste he'll overlook something. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He calculates faster than a counting house full of bookkeepers. You won't catch him today, but you'll see what speed means. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_opa_walter_angebot ===
+ [“Let's play.”]
    -> bot_opa_walter_partie
+ [“Not now.”]
    Suit yourself. I've got things to do. #sprecher:botOpaWalter #stimmung:neutral
    -> END

=== bot_opa_walter_partie ===
~ spieltBotOpaWalter = true
~ ausgangHerausfordererOpaWalter = ""
~ beginnePartie("herausforderer.opaWalter")
-> END

=== bot_opa_walter_nachher ===
~ spieltBotOpaWalter = false
{
- ausgangHerausfordererOpaWalter == "sieg":
    {
    - siegeHerausfordererOpaWalter >= 3:
        You're faster than me. Nobody has managed that, not even the wind. #sprecher:botOpaWalter #stimmung:laechelt
    - siegeHerausfordererOpaWalter == 2:
        Too fast again! Ilse is getting a long letter. #sprecher:botOpaWalter #stimmung:ueberrascht
    - else:
        Too fast! Ilse will laugh when I tell her. #sprecher:botOpaWalter #stimmung:ueberrascht
    }
- ausgangHerausfordererOpaWalter == "niederlage":
    {
    - partienHerausfordererOpaWalter >= siegeHerausfordererOpaWalter + remisHerausfordererOpaWalter + 2:
        Zap, again! I'm writing that to Ilse today. #sprecher:botOpaWalter #stimmung:lacht
    - else:
        Bam, done! Barely breathed out, eh? #sprecher:botOpaWalter #stimmung:lacht
    }
- ausgangHerausfordererOpaWalter == "remis":
    {remisHerausfordererOpaWalter >= 2:Another draw. Ilse would have found the beautiful move there.|A draw. Ilse would have found the beautiful move there.} #sprecher:botOpaWalter #stimmung:laechelt
- else:
    Suit yourself. I've got things to do. #sprecher:botOpaWalter #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_opa_walter_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- FM Duarte

=== bot_fm_duarte ===
{
- spieltBotFmDuarte: -> bot_fm_duarte_nachher
- not getroffenBotFmDuarte: -> bot_fm_duarte_erst
- else: -> bot_fm_duarte_wieder
}

=== bot_fm_duarte_erst ===
~ getroffenBotFmDuarte = true
A man in a purple sweater stretches and rolls his shoulders. #sprecher:erzaehler
Duarte. When the alarm goes off, I'm in the truck in forty seconds. On the board I'm just as quick to reach the king. #sprecher:botFmDuarte #stimmung:laechelt
I attack it wherever I find it. You can clean up afterward. #sprecher:botFmDuarte #stimmung:laechelt
I earned my master title between two calls. My colleagues watched from the truck. #sprecher:botFmDuarte #stimmung:laechelt
-> bot_fm_duarte_rat ->
-> bot_fm_duarte_angebot

=== bot_fm_duarte_wieder ===
The guys are still out. Time for a game? #sprecher:botFmDuarte #stimmung:laechelt
{siegeHerausfordererFmDuarte == 0: -> bot_fm_duarte_rat ->}
-> bot_fm_duarte_angebot

=== bot_fm_duarte_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He always charges off, like at an alarm. Keep your king well protected and he'll run himself aground. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A firefighter at the board: he runs to wherever it's burning. Don't let it start burning on your side at all. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Wherever he goes, everything's ablaze. It'll get hot today, and you don't have a bucket for it yet. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_fm_duarte_angebot ===
+ [“Let's play.”]
    -> bot_fm_duarte_partie
+ [“Not now.”]
    Fine. I'll stand by. #sprecher:botFmDuarte #stimmung:neutral
    -> END

=== bot_fm_duarte_partie ===
~ spieltBotFmDuarte = true
~ ausgangHerausfordererFmDuarte = ""
~ beginnePartie("herausforderer.fmDuarte")
-> END

=== bot_fm_duarte_nachher ===
~ spieltBotFmDuarte = false
{
- ausgangHerausfordererFmDuarte == "sieg":
    {
    - siegeHerausfordererFmDuarte >= 3:
        I should recruit you for the crew. Steady hands are always needed. #sprecher:botFmDuarte #stimmung:laechelt
    - siegeHerausfordererFmDuarte == 2:
        Put out again. You're getting dangerous. #sprecher:botFmDuarte #stimmung:ueberrascht
    - else:
        You put out the fire. Respect. #sprecher:botFmDuarte #stimmung:ueberrascht
    }
- ausgangHerausfordererFmDuarte == "niederlage":
    {
    - partienHerausfordererFmDuarte >= siegeHerausfordererFmDuarte + remisHerausfordererFmDuarte + 2:
        First at the king again. But it was close. #sprecher:botFmDuarte #stimmung:lacht
    - else:
        {endeHerausfordererFmDuarte == "matt":Alarm, attack, mate. Picture perfect.|Alarm, attack, win. Picture perfect.} #sprecher:botFmDuarte #stimmung:lacht
    }
- ausgangHerausfordererFmDuarte == "remis":
    {remisHerausfordererFmDuarte >= 2:Another draw. Fire's out, nobody hurt.|A draw. Fire's out, nobody hurt.} #sprecher:botFmDuarte #stimmung:laechelt
- else:
    Fine. I'll stand by. #sprecher:botFmDuarte #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_fm_duarte_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- GM Ivanova

=== bot_gm_ivanova ===
{
- spieltBotGmIvanova: -> bot_gm_ivanova_nachher
- not getroffenBotGmIvanova: -> bot_gm_ivanova_erst
- else: -> bot_gm_ivanova_wieder
}

=== bot_gm_ivanova_erst ===
~ getroffenBotGmIvanova = true
A blonde woman in a dark blazer closes a book, keeping her finger in it as a bookmark. #sprecher:erzaehler
Ivanova. I trade until only the essentials are left. #sprecher:botGmIvanova #stimmung:laechelt
In the endgame there are no more excuses. Every move is right or wrong. #sprecher:botGmIvanova #stimmung:laechelt
My teacher made me play nothing but endgames for a year. I was twelve and hated her for it. Today I thank her. #sprecher:botGmIvanova #stimmung:laechelt
-> bot_gm_ivanova_rat ->
-> bot_gm_ivanova_angebot

=== bot_gm_ivanova_wieder ===
Another endgame? I have time. #sprecher:botGmIvanova #stimmung:laechelt
{siegeHerausfordererGmIvanova == 0: -> bot_gm_ivanova_rat ->}
-> bot_gm_ivanova_angebot

=== bot_gm_ivanova_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She wants to trade everything off. Keep your pieces and look for the decision early. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She clears the board like a waiter clearing the table after a banquet. Look for the decision before only the kings are left. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She simplifies like a master of arithmetic: in the end there's one number, and it's always right. Today your mate is written beneath it. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_ivanova_angebot ===
+ [“Let's play.”]
    -> bot_gm_ivanova_partie
+ [“Not now.”]
    Then I'll keep reading. #sprecher:botGmIvanova #stimmung:neutral
    -> END

=== bot_gm_ivanova_partie ===
~ spieltBotGmIvanova = true
~ ausgangHerausfordererGmIvanova = ""
~ beginnePartie("herausforderer.gmIvanova")
-> END

=== bot_gm_ivanova_nachher ===
~ spieltBotGmIvanova = false
{
- ausgangHerausfordererGmIvanova == "sieg":
    {
    - siegeHerausfordererGmIvanova >= 3:
        My teacher would have liked you. That is the highest praise I know. #sprecher:botGmIvanova #stimmung:laechelt
    - siegeHerausfordererGmIvanova == 2:
        Twice. You understand what it's about. #sprecher:botGmIvanova #stimmung:ueberrascht
    - else:
        You looked for the decision early and found it. Good. #sprecher:botGmIvanova #stimmung:ueberrascht
    }
- ausgangHerausfordererGmIvanova == "niederlage":
    {
    - partienHerausfordererGmIvanova >= siegeHerausfordererGmIvanova + remisHerausfordererGmIvanova + 2:
        The endgame again. Learn it, then we'll see. #sprecher:botGmIvanova #stimmung:lacht
    - else:
        Simplified, then decided. Just like in my books. #sprecher:botGmIvanova #stimmung:lacht
    }
- ausgangHerausfordererGmIvanova == "remis":
    {remisHerausfordererGmIvanova >= 2:Another draw. The endgame was balanced. Correct.|A draw. The endgame was balanced. Correct.} #sprecher:botGmIvanova #stimmung:laechelt
- else:
    Then I'll keep reading. #sprecher:botGmIvanova #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_gm_ivanova_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- IM Kraft

=== bot_im_kraft ===
{
- spieltBotImKraft: -> bot_im_kraft_nachher
- not getroffenBotImKraft: -> bot_im_kraft_erst
- else: -> bot_im_kraft_wieder
}

=== bot_im_kraft_erst ===
~ getroffenBotImKraft = true
A man wearing sleeve protectors pushes his glasses down to the tip of his nose. #sprecher:erzaehler
Kraft. International Master, by profession a post office clerk. #sprecher:botImKraft #stimmung:laechelt
I play by the book, move by move, the way a letter goes on its route. No detour, not one stamp too many. #sprecher:botImKraft #stimmung:laechelt
Then I wait. Sooner or later everyone tries something. Then I check the math. #sprecher:botImKraft #stimmung:laechelt
-> bot_im_kraft_rat ->
-> bot_im_kraft_angebot

=== bot_im_kraft_wieder ===
Back again? I've checked the math. Another one? #sprecher:botImKraft #stimmung:laechelt
{siegeHerausfordererImKraft == 0: -> bot_im_kraft_rat ->}
-> bot_im_kraft_angebot

=== bot_im_kraft_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He's waiting for your mistake. Don't make one, and wait along with him. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A clerk like the scribes in the counting house: everything by regulation. Don't try anything wild; that's exactly what he's waiting for. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He calculates more precisely than any scale. Whatever you try today, he stamped long ago. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_kraft_angebot ===
+ [“Let's play.”]
    -> bot_im_kraft_partie
+ [“Not now.”]
    Very well. Next, please. #sprecher:botImKraft #stimmung:neutral
    -> END

=== bot_im_kraft_partie ===
~ spieltBotImKraft = true
~ ausgangHerausfordererImKraft = ""
~ beginnePartie("herausforderer.imKraft")
-> END

=== bot_im_kraft_nachher ===
~ spieltBotImKraft = false
{
- ausgangHerausfordererImKraft == "sieg":
    {
    - siegeHerausfordererImKraft >= 3:
        The file is getting thick. I congratulate you, officially. #sprecher:botImKraft #stimmung:laechelt
    - siegeHerausfordererImKraft == 2:
        Second entry. I'm opening a file. #sprecher:botImKraft #stimmung:ueberrascht
    - else:
        That was not foreseen. I'll make a note of it. #sprecher:botImKraft #stimmung:ueberrascht
    }
- ausgangHerausfordererImKraft == "niederlage":
    {
    - partienHerausfordererImKraft >= siegeHerausfordererImKraft + remisHerausfordererImKraft + 2:
        Delivered again. The mail always arrives. #sprecher:botImKraft #stimmung:lacht
    - else:
        Received, checked, delivered. #sprecher:botImKraft #stimmung:lacht
    }
- ausgangHerausfordererImKraft == "remis":
    {remisHerausfordererImKraft >= 2:Another draw. In due order.|A draw. In due order.} #sprecher:botImKraft #stimmung:laechelt
- else:
    Very well. Next, please. #sprecher:botImKraft #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_im_kraft_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- Frau Hoffmann

=== bot_frau_hoffmann ===
{
- spieltBotFrauHoffmann: -> bot_frau_hoffmann_nachher
- not getroffenBotFrauHoffmann: -> bot_frau_hoffmann_erst
- else: -> bot_frau_hoffmann_wieder
}

=== bot_frau_hoffmann_erst ===
~ getroffenBotFrauHoffmann = true
A woman in a purple blouse puts her hands on her hips. #sprecher:erzaehler
{amplatz:Hoffmann, the place is mine. Coffee's coming, chess right now.|Hoffmann, I own the café in town. Coffee's there, chess right now.} #sprecher:botFrauHoffmann #stimmung:laechelt
My king stays where it is. Everything else goes forward, the queen in front as soon as the way is clear. #sprecher:botFrauHoffmann #stimmung:laechelt
As a young thing I waited tables in a coffeehouse. The gentlemen there played all day. At some point I joined in and cleaned them all out. #sprecher:botFrauHoffmann #stimmung:laechelt
-> bot_frau_hoffmann_rat ->
-> bot_frau_hoffmann_angebot

=== bot_frau_hoffmann_wieder ===
Well, up for a second cup? Or a second game? #sprecher:botFrauHoffmann #stimmung:laechelt
{siegeHerausfordererFrauHoffmann == 0: -> bot_frau_hoffmann_rat ->}
-> bot_frau_hoffmann_angebot

=== bot_frau_hoffmann_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Her king stands without protection. Keep your pieces together and strike back when she comes too far. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She storms with everything, like the waitresses in a coffeehouse at the big rush. Survive the onslaught, and her king stands all alone. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She calculates her onslaught as precisely as a cashier counts change. Against this whirlwind you have no umbrella today. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_hoffmann_angebot ===
+ [“Let's play.”]
    -> bot_frau_hoffmann_partie
+ [“Not now.”]
    Coffee, then. #sprecher:botFrauHoffmann #stimmung:neutral
    -> END

=== bot_frau_hoffmann_partie ===
~ spieltBotFrauHoffmann = true
~ ausgangHerausfordererFrauHoffmann = ""
~ beginnePartie("herausforderer.frauHoffmann")
-> END

=== bot_frau_hoffmann_nachher ===
~ spieltBotFrauHoffmann = false
{
- ausgangHerausfordererFrauHoffmann == "sieg":
    {
    - siegeHerausfordererFrauHoffmann >= 3:
        You can drink for free from now on. You've earned it. #sprecher:botFrauHoffmann #stimmung:laechelt
    - siegeHerausfordererFrauHoffmann == 2:
        Cleared out again! The coffee is getting expensive for me. #sprecher:botFrauHoffmann #stimmung:ueberrascht
    - else:
        You cleaned me out. The coffee's on the house. #sprecher:botFrauHoffmann #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauHoffmann == "niederlage":
    {
    - partienHerausfordererFrauHoffmann >= siegeHerausfordererFrauHoffmann + remisHerausfordererFrauHoffmann + 2:
        Cashed in again. The coffee costs double this time. #sprecher:botFrauHoffmann #stimmung:lacht
    - else:
        And cashed in! Another coffee with that? #sprecher:botFrauHoffmann #stimmung:lacht
    }
- ausgangHerausfordererFrauHoffmann == "remis":
    {remisHerausfordererFrauHoffmann >= 2:Another draw. We'll split the cake.|A draw. We'll split the cake.} #sprecher:botFrauHoffmann #stimmung:laechelt
- else:
    Coffee, then. #sprecher:botFrauHoffmann #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_hoffmann_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- GM Berglund

=== bot_gm_berglund ===
{
- spieltBotGmBerglund: -> bot_gm_berglund_nachher
- not getroffenBotGmBerglund: -> bot_gm_berglund_erst
- else: -> bot_gm_berglund_wieder
}

=== bot_gm_berglund_erst ===
~ getroffenBotGmBerglund = true
A gaunt old man with white hair and dark-rimmed glasses raises his head, as if he had been expecting a visitor for a long time. #sprecher:erzaehler
Berglund. Once a grandmaster, now someone who listens to frogs. #sprecher:botGmBerglund #stimmung:laechelt
I play everything: attack, defense, endgame. I had forty years to get to know every corner of the board. #sprecher:botGmBerglund #stimmung:laechelt
Novak lives in Summit City and is still building his big plans. #sprecher:botGmBerglund #stimmung:laechelt
As boys we played every week, and he beat me almost every time. #sprecher:botGmBerglund #stimmung:laechelt
Later I pulled away from him, but he still leads our head-to-head. #sprecher:botGmBerglund #stimmung:laechelt
That annoys me more than any lost tournament game. #sprecher:botGmBerglund #stimmung:laechelt
Hardly anyone comes here. Those who come usually want to play. #sprecher:botGmBerglund #stimmung:laechelt
-> bot_gm_berglund_rat ->
-> bot_gm_berglund_angebot

=== bot_gm_berglund_wieder ===
You're back. The frogs announced you. #sprecher:botGmBerglund #stimmung:laechelt
{siegeHerausfordererGmBerglund == 0: -> bot_gm_berglund_rat ->}
-> bot_gm_berglund_angebot

=== bot_gm_berglund_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He's old and plays from memory. Steer him into a position he has never seen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A master like the old gentlemen in the coffeehouse who had played every game once before. Look for paths that are in no book. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He plays the way the river flows: without haste, without mistakes, always reaching the goal. He is the strongest opponent in the whole land. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_berglund_angebot ===
+ [“Let's play.”]
    -> bot_gm_berglund_partie
+ [“Not now.”]
    I'll wait. I'm good at that. #sprecher:botGmBerglund #stimmung:neutral
    -> END

=== bot_gm_berglund_partie ===
~ spieltBotGmBerglund = true
~ ausgangHerausfordererGmBerglund = ""
~ beginnePartie("herausforderer.gmBerglund")
-> END

=== bot_gm_berglund_nachher ===
~ spieltBotGmBerglund = false
{
- ausgangHerausfordererGmBerglund == "sieg":
    {
    - siegeHerausfordererGmBerglund >= 3:
        The frogs have gone quiet. They're listening to you. #sprecher:botGmBerglund #stimmung:laechelt
    - siegeHerausfordererGmBerglund == 2:
        A second time. Novak wouldn't believe it. #sprecher:botGmBerglund #stimmung:ueberrascht
    - else:
        Ah. That was a move I didn't see. Thank you. #sprecher:botGmBerglund #stimmung:ueberrascht
    }
- ausgangHerausfordererGmBerglund == "niederlage":
    {
    - partienHerausfordererGmBerglund >= siegeHerausfordererGmBerglund + remisHerausfordererGmBerglund + 2:
        {zuegeHerausfordererGmBerglund >= 30:Good up to move thirty again. Next time, further.|A good start again. Next time, further.} #sprecher:botGmBerglund #stimmung:lacht
    - else:
        {zuegeHerausfordererGmBerglund >= 30:Well played up to move thirty. Then not anymore.|A good start. Then not anymore.} #sprecher:botGmBerglund #stimmung:lacht
    }
- ausgangHerausfordererGmBerglund == "remis":
    {remisHerausfordererGmBerglund >= 2:Another draw against me. Not many manage that.|A draw against me. Not many manage that.} #sprecher:botGmBerglund #stimmung:laechelt
- else:
    I'll wait. I'm good at that. #sprecher:botGmBerglund #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_gm_berglund_partie
+ [“In a moment.”]
    -> END

// ---------------------------------------------------------------- WIM Okafor

=== bot_wim_okafor ===
{
- spieltBotWimOkafor: -> bot_wim_okafor_nachher
- not getroffenBotWimOkafor: -> bot_wim_okafor_erst
- else: -> bot_wim_okafor_wieder
}

=== bot_wim_okafor_erst ===
~ getroffenBotWimOkafor = true
A woman in a red checked shirt stands ramrod straight and gives a curt nod. #sprecher:erzaehler
Okafor, police sergeant. At the board I hold the title WIM, Woman International Master. #sprecher:botWimOkafor #stimmung:laechelt
My aunt runs the library in Cedar Creek. At eight I joined her chess club and lost every game. #sprecher:botWimOkafor #stimmung:laechelt
That's where I learned to defend. Only when everything is secure do I attack. Duty is duty. #sprecher:botWimOkafor #stimmung:laechelt
-> bot_wim_okafor_rat ->
-> bot_wim_okafor_angebot

=== bot_wim_okafor_wieder ===
Back again? I already have your particulars. A game? #sprecher:botWimOkafor #stimmung:laechelt
{siegeHerausfordererWimOkafor == 0: -> bot_wim_okafor_rat ->}
-> bot_wim_okafor_angebot

=== bot_wim_okafor_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She defends everything and attacks late. Take your time, you're in no hurry. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A wall like the ramparts of the old harbors. If you just run at it, it won't fall; look for the one gap. #sprecher:ambrose #stimmung:nachdenklich
- else:
    This wall has no gap for you today. Whoever charges it here learns what stone feels like. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_wim_okafor_angebot ===
+ [“Let's play.”]
    -> bot_wim_okafor_partie
+ [“Not now.”]
    Carry on. #sprecher:botWimOkafor #stimmung:neutral
    -> END

=== bot_wim_okafor_partie ===
~ spieltBotWimOkafor = true
~ ausgangHerausfordererWimOkafor = ""
~ beginnePartie("herausforderer.wimOkafor")
-> END

=== bot_wim_okafor_nachher ===
~ spieltBotWimOkafor = false
{
- ausgangHerausfordererWimOkafor == "sieg":
    {
    - siegeHerausfordererWimOkafor >= 3:
        I'm reporting you to my aunt. She's still looking for club members. #sprecher:botWimOkafor #stimmung:laechelt
    - siegeHerausfordererWimOkafor == 2:
        Through the wall a second time. I need to double the guard. #sprecher:botWimOkafor #stimmung:ueberrascht
    - else:
        Through the wall. My aunt won't believe it. #sprecher:botWimOkafor #stimmung:ueberrascht
    }
- ausgangHerausfordererWimOkafor == "niederlage":
    {
    - partienHerausfordererWimOkafor >= siegeHerausfordererWimOkafor + remisHerausfordererWimOkafor + 2:
        Secured again, seized again. By the book. #sprecher:botWimOkafor #stimmung:lacht
    - else:
        Everything secured, then seized. By the book. #sprecher:botWimOkafor #stimmung:lacht
    }
- ausgangHerausfordererWimOkafor == "remis":
    {remisHerausfordererWimOkafor >= 2:Another draw. Nobody gets through, nobody gives in.|A draw. Nobody gets through, nobody gives in.} #sprecher:botWimOkafor #stimmung:laechelt
- else:
    Carry on. #sprecher:botWimOkafor #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_wim_okafor_partie
+ [“In a moment.”]
    -> END
