// Herausforderer, Gruppe 9: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 7, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 9: Oma Ilse, Tarik, Ole, Herr Yılmaz, Melek, Arjun, Nora, Bastian.
// Wo: Capital Arena (Stadthaus neben dem Café), Ghost Town (Barbier, Post, Hotel), Crossroads (Motel,
// Eisenwaren), Pinewood Camp (Strand), Staubstraße.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botGmNovak`): beim ersten Treffen Erzählzeile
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
// beim Namen (Story-Bibel 5.2).
// Querbezüge (nur im eigenen Dialog, Abschnitt 2a): Oma Ilse und Opa Walter (Capital Arena, Welle 8) sind ein Ehepaar;
// Walter ist seit dem 7.12.2026 als Brocken zur Luftkur in Summit City (33_Botbegegnungen.md, Abschnitt 9).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneGedaechtnis(kennung)
EXTERNAL gibFund(fund)

// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz (regeln/ortstreue.ts).
VAR amplatz = true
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
VAR getroffenBotOmaIlse = false
VAR spieltBotOmaIlse = false
VAR ausgangHerausfordererOmaIlse = ""
VAR siegeHerausfordererOmaIlse = 0
VAR partienHerausfordererOmaIlse = 0
VAR remisHerausfordererOmaIlse = 0
VAR getroffenBotTarik = false
VAR spieltBotTarik = false
VAR ausgangHerausfordererTarik = ""
VAR siegeHerausfordererTarik = 0
VAR partienHerausfordererTarik = 0
VAR remisHerausfordererTarik = 0
VAR getroffenBotOle = false
VAR spieltBotOle = false
VAR ausgangHerausfordererOle = ""
VAR siegeHerausfordererOle = 0
VAR partienHerausfordererOle = 0
VAR remisHerausfordererOle = 0
VAR endeHerausfordererOle = ""
VAR getroffenBotHerrYilmaz = false
VAR spieltBotHerrYilmaz = false
VAR ausgangHerausfordererHerrYilmaz = ""
VAR siegeHerausfordererHerrYilmaz = 0
VAR partienHerausfordererHerrYilmaz = 0
VAR remisHerausfordererHerrYilmaz = 0
VAR getroffenBotMelek = false
VAR spieltBotMelek = false
VAR ausgangHerausfordererMelek = ""
VAR siegeHerausfordererMelek = 0
VAR partienHerausfordererMelek = 0
VAR remisHerausfordererMelek = 0
VAR endeHerausfordererMelek = ""
VAR getroffenBotArjun = false
VAR spieltBotArjun = false
VAR ausgangHerausfordererArjun = ""
VAR siegeHerausfordererArjun = 0
VAR partienHerausfordererArjun = 0
VAR remisHerausfordererArjun = 0
VAR endeHerausfordererArjun = ""
VAR getroffenBotNora = false
VAR spieltBotNora = false
VAR ausgangHerausfordererNora = ""
VAR siegeHerausfordererNora = 0
VAR partienHerausfordererNora = 0
VAR remisHerausfordererNora = 0
VAR getroffenBotBastian = false
VAR spieltBotBastian = false
VAR ausgangHerausfordererBastian = ""
VAR siegeHerausfordererBastian = 0
VAR partienHerausfordererBastian = 0
VAR remisHerausfordererBastian = 0
// Nach dem Abspann, Abenteuer 2 „Ein Name für den Stein“ (docs/spiel/34_Nach_dem_Abspann.md):
// steinAuftragGesehen setzt ghost-town-aussen.ink (Mr. Pruitt), gaestebuchGesehen diese Datei.
// Die Gedächtnisstellung ghostTown.gaestebuch (partieformen.json) setzt über die Hülle
// ghostTownGaestebuchVersucht und ghostTownGaestebuchBestanden (regeln/dialogvariablen.ts).
VAR steinAuftragGesehen = false
VAR gaestebuchGesehen = false
VAR gefundenUmschlag = false
VAR ghostTownGaestebuchVersucht = false
VAR ghostTownGaestebuchBestanden = false

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Oma Ilse

=== bot_oma_ilse ===
{
- spieltBotOmaIlse: -> bot_oma_ilse_nachher
- not getroffenBotOmaIlse: -> bot_oma_ilse_erst
- else: -> bot_oma_ilse_wieder
}

=== bot_oma_ilse_erst ===
~ getroffenBotOmaIlse = true
An old lady with a pearl necklace smiles at you as if she had been expecting you. #sprecher:erzaehler
I'm Ilse. I've been playing for sixty years and I'm still looking for the beautiful move. #sprecher:botOmaIlse #stimmung:laechelt
Most of the time I find it. And if not, I dream up one that's almost as beautiful. #sprecher:botOmaIlse #stimmung:laechelt
My Walter moves as fast as the wind, I take my time. That's why we've been playing each other for sixty years and are still talking to each other. #sprecher:botOmaIlse #stimmung:laechelt
Right now he's taking the mountain air up in Summit City, and we play by letter. #sprecher:botOmaIlse #stimmung:laechelt
-> bot_oma_ilse_rat ->
-> bot_oma_ilse_angebot

=== bot_oma_ilse_wieder ===
I've found a beautiful move. Would you like to see it? #sprecher:botOmaIlse #stimmung:laechelt
{siegeHerausfordererOmaIlse == 0: -> bot_oma_ilse_rat ->}
-> bot_oma_ilse_angebot

=== bot_oma_ilse_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She looks for the beautiful move and overlooks the simple one. Keep it plain. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sixty years at the board, five times as long as my letters traveled across the land. She dreams, but her dreams are dangerous. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She finds moves I did not find in a whole lifetime. Watch closely; it is worth it even if you lose. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_oma_ilse_angebot ===
+ [“Let's play.”]
    -> bot_oma_ilse_partie
+ [“Not now.”]
    Another time, then. I'm not going anywhere. #sprecher:botOmaIlse #stimmung:neutral
    -> END

=== bot_oma_ilse_partie ===
~ spieltBotOmaIlse = true
~ ausgangHerausfordererOmaIlse = ""
~ beginnePartie("herausforderer.omaIlse")
-> END

=== bot_oma_ilse_nachher ===
~ spieltBotOmaIlse = false
{
- ausgangHerausfordererOmaIlse == "sieg":
    {
    - siegeHerausfordererOmaIlse >= 3:
        You found more beautiful moves than I do in a year. I'm glad of it. #sprecher:botOmaIlse #stimmung:laechelt
    - siegeHerausfordererOmaIlse == 2:
        So beautiful again. Walter is getting a long letter. #sprecher:botOmaIlse #stimmung:ueberrascht
    - else:
        Oh, that was lovely of you. I'll tell Walter. #sprecher:botOmaIlse #stimmung:ueberrascht
    }
- ausgangHerausfordererOmaIlse == "niederlage":
    {
    - partienHerausfordererOmaIlse >= siegeHerausfordererOmaIlse + remisHerausfordererOmaIlse + 2:
        Another one of those moves. Sixty years of searching, and now I find them with you. #sprecher:botOmaIlse #stimmung:lacht
    - else:
        Did you see that move? I searched sixty years for that one. #sprecher:botOmaIlse #stimmung:lacht
    }
- ausgangHerausfordererOmaIlse == "remis":
    {remisHerausfordererOmaIlse >= 2:Another draw. Walter would say: play on. I say: lovely as it is.|A draw. Walter would say: play on. I say: lovely as it is.} #sprecher:botOmaIlse #stimmung:laechelt
- else:
    Another time, then. I'm not going anywhere. #sprecher:botOmaIlse #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_oma_ilse_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Tarik

=== bot_tarik ===
{
- spieltBotTarik: -> bot_tarik_nachher
- not getroffenBotTarik: -> bot_tarik_erst
- else: -> bot_tarik_wieder
}

=== bot_tarik_erst ===
~ getroffenBotTarik = true
A man with scissors in his breast pocket carefully wipes the dust off his shoes. #sprecher:erzaehler
Tarik. I'm a barber. Hardly anyone comes by here, so I have plenty of time for endgames. #sprecher:botTarik #stimmung:laechelt
I like to trade. Whatever you take from me in the opening, I'll get back in the endgame. #sprecher:botTarik #stimmung:laechelt
An endgame is like a shave: calm, move by move, and in the end nothing is left. #sprecher:botTarik #stimmung:laechelt
-> bot_tarik_rat ->
-> bot_tarik_angebot

=== bot_tarik_wieder ===
A shave or an endgame? I offer both. #sprecher:botTarik #stimmung:laechelt
{siegeHerausfordererTarik == 0: -> bot_tarik_rat ->}
-> bot_tarik_angebot

=== bot_tarik_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He clears the board the way a barber clears a beard. Leave enough standing, and he will lack his endgame. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A patient man with a sharp blade. Avoid trades wherever you can. #sprecher:ambrose #stimmung:nachdenklich
- else:
    In the endgame he cuts more cleanly than the barber of my youth. Keep the pieces on the board as long as you can. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_tarik_angebot ===
+ [“Let's play.”]
    -> bot_tarik_partie
+ [“Not now.”]
    Fine. I'll sharpen my scissors in the meantime. #sprecher:botTarik #stimmung:neutral
    -> END

=== bot_tarik_partie ===
~ spieltBotTarik = true
~ ausgangHerausfordererTarik = ""
~ beginnePartie("herausforderer.tarik")
-> END

=== bot_tarik_nachher ===
~ spieltBotTarik = false
{
- ausgangHerausfordererTarik == "sieg":
    {
    - siegeHerausfordererTarik >= 3:
        You shave cleaner than I do. Come, I'll cut your hair for free. #sprecher:botTarik #stimmung:laechelt
    - siegeHerausfordererTarik == 2:
        Not smooth again. I'll sharpen the scissors. #sprecher:botTarik #stimmung:ueberrascht
    - else:
        Not a clean shave. That doesn't happen to me often. #sprecher:botTarik #stimmung:ueberrascht
    }
- ausgangHerausfordererTarik == "niederlage":
    {
    - partienHerausfordererTarik >= siegeHerausfordererTarik + remisHerausfordererTarik + 2:
        A clean shave again. Until nothing was left. #sprecher:botTarik #stimmung:lacht
    - else:
        Move by move, down to the last bit of stubble. Shaved clean. #sprecher:botTarik #stimmung:lacht
    }
- ausgangHerausfordererTarik == "remis":
    {remisHerausfordererTarik >= 2:Another draw. Half a haircut.|A draw. Half a haircut.} #sprecher:botTarik #stimmung:laechelt
- else:
    Fine. I'll sharpen my scissors in the meantime. #sprecher:botTarik #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_tarik_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Ole

=== bot_ole ===
{
- spieltBotOle: -> bot_ole_nachher
- not getroffenBotOle: -> bot_ole_erst
- else: -> bot_ole_wieder
}

=== bot_ole_erst ===
~ getroffenBotOle = true
A man with wet pant legs carries a paddle over his shoulder. #sprecher:erzaehler
Ole! Usually I rent out canoes at Pinewood Camp. Off season I take guests through the canals of Port Delacroix. A game comes free with it. #sprecher:botOle #stimmung:laechelt
I go forward and attack the king. Not wildly, precisely. Like paddling: every stroke lands. #sprecher:botOle #stimmung:laechelt
My courage is calculated, not guessed. #sprecher:botOle #stimmung:laechelt
-> bot_ole_rat ->
-> bot_ole_angebot

=== bot_ole_wieder ===
The water's calm. A round at the board? #sprecher:botOle #stimmung:laechelt
{siegeHerausfordererOle == 0: -> bot_ole_rat ->}
-> bot_ole_angebot

=== bot_ole_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He paddles stormily toward your king. Keep the banks closed, and he will drift off. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He attacks like an oarsman in a race, stroke after stroke. Get your king to safety early. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Every one of his strokes lands, like the rowers on the Thames. Today he will catch you, but learn his rhythm. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_ole_angebot ===
+ [“Let's play.”]
    -> bot_ole_partie
+ [“Not now.”]
    All right! I'm here if you need a canoe. #sprecher:botOle #stimmung:neutral
    -> END

=== bot_ole_partie ===
~ spieltBotOle = true
~ ausgangHerausfordererOle = ""
~ beginnePartie("herausforderer.ole")
-> END

=== bot_ole_nachher ===
~ spieltBotOle = false
{
- ausgangHerausfordererOle == "sieg":
    {
    - siegeHerausfordererOle >= 3:
        You paddle more calmly than I do. Want to help out at the camp? #sprecher:botOle #stimmung:laechelt
    - siegeHerausfordererOle == 2:
        Capsized again! The water is cold today. #sprecher:botOle #stimmung:ueberrascht
    - else:
        Capsized. I'll dry off, and then again. #sprecher:botOle #stimmung:ueberrascht
    }
- ausgangHerausfordererOle == "niederlage":
    {
    - partienHerausfordererOle >= siegeHerausfordererOle + remisHerausfordererOle + 2:
        {endeHerausfordererOle == "matt":Stroke, stroke, mate again! Every stroke counted.|Stroke, stroke, won again! Every stroke counted.} #sprecher:botOle #stimmung:lacht
    - else:
        {endeHerausfordererOle == "matt":Stroke, stroke, mate! Told you so.|Stroke, stroke, won! Told you so.} #sprecher:botOle #stimmung:lacht
    }
- ausgangHerausfordererOle == "remis":
    {remisHerausfordererOle >= 2:Another draw. We both paddled in circles.|A draw. We both paddled in circles.} #sprecher:botOle #stimmung:laechelt
- else:
    All right! I'm here if you need a canoe. #sprecher:botOle #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_ole_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Herr Yılmaz

=== bot_herr_yilmaz ===
{
- spieltBotHerrYilmaz: -> bot_herr_yilmaz_nachher
- not getroffenBotHerrYilmaz: -> bot_herr_yilmaz_erst
- else: -> bot_herr_yilmaz_wieder
}

=== bot_herr_yilmaz_erst ===
~ getroffenBotHerrYilmaz = true
A man with a mustache straightens his collar and smiles mischievously. #sprecher:erzaehler
Yılmaz, night porter. I keep watch while the guests sleep. That's when I have time for beautiful moves. #sprecher:botHerrYilmaz #stimmung:laechelt
I play everything, but best of all the move the machine only finds on second look. #sprecher:botHerrYilmaz #stimmung:laechelt
My mistakes are a dreamer's mistakes. I forgive myself for them; you may exploit them. #sprecher:botHerrYilmaz #stimmung:laechelt
-> bot_herr_yilmaz_rat ->
-> bot_herr_yilmaz_angebot

=== bot_herr_yilmaz_wieder ===
Welcome back. A room or a game? #sprecher:botHerrYilmaz #stimmung:laechelt
{siegeHerausfordererHerrYilmaz == 0: -> bot_herr_yilmaz_rat ->}
-> bot_herr_yilmaz_angebot

=== bot_herr_yilmaz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    A dreamer who chases the beautiful move. Play simply and firmly, and he will dream into thin air. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    He seeks beauty like the poets at my club. Watch your pieces when he smiles. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Even I only see his beautiful moves on second look. Today you are the guest and he is the host. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_yilmaz_angebot ===
+ [“Let's play.”]
    -> bot_herr_yilmaz_partie
+ [“Not now.”]
    Fine. The door is open. #sprecher:botHerrYilmaz #stimmung:neutral
    -> END

=== bot_herr_yilmaz_partie ===
~ spieltBotHerrYilmaz = true
~ ausgangHerausfordererHerrYilmaz = ""
~ beginnePartie("herausforderer.herrYilmaz")
-> END

=== bot_herr_yilmaz_nachher ===
~ spieltBotHerrYilmaz = false
{
- ausgangHerausfordererHerrYilmaz == "sieg":
    {
    - siegeHerausfordererHerrYilmaz >= 3:
        I'll always hold the door for you. You're welcome. #sprecher:botHerrYilmaz #stimmung:laechelt
    - siegeHerausfordererHerrYilmaz == 2:
        Dreamed more beautifully than me again. Bravo. #sprecher:botHerrYilmaz #stimmung:ueberrascht
    - else:
        Bravo. This time you did the dreaming, and it was more beautiful. #sprecher:botHerrYilmaz #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrYilmaz == "niederlage":
    {
    - partienHerausfordererHerrYilmaz >= siegeHerausfordererHerrYilmaz + remisHerausfordererHerrYilmaz + 2:
        The second look again. It's worth it. #sprecher:botHerrYilmaz #stimmung:lacht
    - else:
        Did you see that move? The second look pays off. #sprecher:botHerrYilmaz #stimmung:lacht
    }
- ausgangHerausfordererHerrYilmaz == "remis":
    {remisHerausfordererHerrYilmaz >= 2:Another draw. A balance like a good bill.|A draw. A balance like a good bill.} #sprecher:botHerrYilmaz #stimmung:laechelt
- else:
    Fine. The door is open. #sprecher:botHerrYilmaz #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_herr_yilmaz_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Melek

=== bot_melek ===
{
- spieltBotMelek: -> bot_melek_nachher
- not getroffenBotMelek: -> bot_melek_erst
- else: -> bot_melek_wieder
}

=== bot_melek_erst ===
~ getroffenBotMelek = true
A woman with glasses and a red hairband knocks the dust off her helmet. #sprecher:erzaehler
Melek. I ride, and I attack. Both best on an open road. #sprecher:botMelek #stimmung:laechelt
I'm on a long tour across the country. I'm resting here until the engine has cooled down. #sprecher:botMelek #stimmung:laechelt
As soon as a file is open, I'm through. Rook, queen, doesn't matter, as long as it's forward. #sprecher:botMelek #stimmung:laechelt
I know in advance where to brake. Against a calm defense I still have to work hard. #sprecher:botMelek #stimmung:laechelt
-> bot_melek_rat ->
-> bot_melek_angebot

=== bot_melek_wieder ===
Engine's warm. Another round? #sprecher:botMelek #stimmung:laechelt
{siegeHerausfordererMelek == 0: -> bot_melek_rat ->}
-> bot_melek_angebot

=== bot_melek_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She races off the moment a road is clear. Keep the files shut, and she will stall in the dust. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Fast as a locomotive on a straight track. Close the files before she picks up speed. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She rides faster than any train I knew. Today all you will see is her cloud of dust. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_melek_angebot ===
+ [“Let's play.”]
    -> bot_melek_partie
+ [“Not now.”]
    Then I'll ride on. Maybe. #sprecher:botMelek #stimmung:neutral
    -> END

=== bot_melek_partie ===
~ spieltBotMelek = true
~ ausgangHerausfordererMelek = ""
~ beginnePartie("herausforderer.melek")
-> END

=== bot_melek_nachher ===
~ spieltBotMelek = false
{
- ausgangHerausfordererMelek == "sieg":
    {
    - siegeHerausfordererMelek >= 3:
        I can't get through your defense. I'll take a detour. #sprecher:botMelek #stimmung:laechelt
    - siegeHerausfordererMelek == 2:
        Slowed down again. My engine needs a rest. #sprecher:botMelek #stimmung:ueberrascht
    - else:
        You stopped me cold. Respect. #sprecher:botMelek #stimmung:ueberrascht
    }
- ausgangHerausfordererMelek == "niederlage":
    {
    - partienHerausfordererMelek >= siegeHerausfordererMelek + remisHerausfordererMelek + 2:
        Full throttle again. The road was clear. #sprecher:botMelek #stimmung:lacht
    - else:
        {endeHerausfordererMelek == "matt":Open file, full throttle, mate.|Open file, full throttle, finish line.} #sprecher:botMelek #stimmung:lacht
    }
- ausgangHerausfordererMelek == "remis":
    {remisHerausfordererMelek >= 2:Another draw. Neck and neck over the line.|A draw. Neck and neck over the line.} #sprecher:botMelek #stimmung:laechelt
- else:
    Then I'll ride on. Maybe. #sprecher:botMelek #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_melek_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Arjun

=== bot_arjun ===
{
- spieltBotArjun: -> bot_arjun_nachher
- not getroffenBotArjun: -> bot_arjun_erst
- else: -> bot_arjun_wieder
}

=== bot_arjun_erst ===
~ getroffenBotArjun = true
A young man with a brown bun and big glasses, in a green checked shirt, taps a quick rhythm {amplatz:on the counter|in the air} with his finger. #sprecher:erzaehler
Arjun. I do radio. Short, long, short. I play correspondence games with people I've never seen. #sprecher:botArjun #stimmung:laechelt
I calculate tactics like a machine. Almost never a mistake. #sprecher:botArjun #stimmung:laechelt
My only weakness: I like it when things get sharp. Then sometimes I calculate one move too far. #sprecher:botArjun #stimmung:laechelt
-> bot_arjun_rat ->
-> bot_arjun_angebot

=== bot_arjun_wieder ===
New message received: you want to play? #sprecher:botArjun #stimmung:laechelt
{siegeHerausfordererArjun == 0: -> bot_arjun_rat ->}
-> bot_arjun_angebot

=== bot_arjun_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He calculates like a telegraph, but he loves the flying sparks. Play calmly, and his tension will fizzle out. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A correspondence player like me, only faster than any post. Keep the position closed, and he will have nothing to calculate. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He calculates faster than any telegraph of my day. Today his moves arrive before yours are sent. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_arjun_angebot ===
+ [“Let's play.”]
    -> bot_arjun_partie
+ [“Not now.”]
    Copy. Over and out. #sprecher:botArjun #stimmung:neutral
    -> END

=== bot_arjun_partie ===
~ spieltBotArjun = true
~ ausgangHerausfordererArjun = ""
~ beginnePartie("herausforderer.arjun")
-> END

=== bot_arjun_nachher ===
~ spieltBotArjun = false
{
- ausgangHerausfordererArjun == "sieg":
    {
    - siegeHerausfordererArjun >= 3:
        You transmit more clearly than I do. Over and out. #sprecher:botArjun #stimmung:laechelt
    - siegeHerausfordererArjun == 2:
        Another error in the signal. I'm checking the antenna. #sprecher:botArjun #stimmung:ueberrascht
    - else:
        Error in the signal. Well received. #sprecher:botArjun #stimmung:ueberrascht
    }
- ausgangHerausfordererArjun == "niederlage":
    {
    - partienHerausfordererArjun >= siegeHerausfordererArjun + remisHerausfordererArjun + 2:
        Short, long, short again. Reception good. #sprecher:botArjun #stimmung:lacht
    - else:
        {endeHerausfordererArjun == "matt":Short, long, short: mate.|Short, long, short: win.} #sprecher:botArjun #stimmung:lacht
    }
- ausgangHerausfordererArjun == "remis":
    {remisHerausfordererArjun >= 2:Another draw. Static on both ends.|A draw. Static on both ends.} #sprecher:botArjun #stimmung:laechelt
- else:
    Copy. Over and out. #sprecher:botArjun #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_arjun_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Nora

=== bot_nora ===
{
- spieltBotNora: -> bot_nora_nachher
- steinAuftragGesehen and not gaestebuchGesehen: -> nora_gaestebuch
- not getroffenBotNora: -> bot_nora_erst
- else: -> bot_nora_wieder
}

=== bot_nora_erst ===
~ getroffenBotNora = true
A woman with paint splatters on her sleeves wipes her hands on a rag. #sprecher:erzaehler
Nora. I'm restoring the old hotel, room by room. First the roof, then the windows, then the guests. #sprecher:botNora #stimmung:laechelt
That's how I play too. First everything is secure, then I attack. Never before. #sprecher:botNora #stimmung:laechelt
You can count my mistakes on one hand. I still count them twice. #sprecher:botNora #stimmung:laechelt
-> bot_nora_rat ->
-> bot_nora_angebot

=== bot_nora_wieder ===
One more room finished. Time for a game. #sprecher:botNora #stimmung:laechelt
{siegeHerausfordererNora == 0: -> bot_nora_rat ->}
-> bot_nora_angebot

=== bot_nora_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She builds safely, but slowly, like a mason in the rain. Attack before her house is standing. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She only attacks once the roof is tight. Give her no peace to build. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She builds as carefully as the finest master builders of my day. You will find no crack there today. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_nora_angebot ===
+ [“Let's play.”]
    -> bot_nora_partie
+ [“Not now.”]
    Fine. I'll keep painting. #sprecher:botNora #stimmung:neutral
    -> END

=== bot_nora_partie ===
~ spieltBotNora = true
~ ausgangHerausfordererNora = ""
~ beginnePartie("herausforderer.nora")
-> END

=== bot_nora_nachher ===
~ spieltBotNora = false
{
- ausgangHerausfordererNora == "sieg":
    {
    - siegeHerausfordererNora >= 3:
        My walls don't hold against you. I'll build thicker. #sprecher:botNora #stimmung:laechelt
    - siegeHerausfordererNora == 2:
        Another crack. I'll fetch the mortar. #sprecher:botNora #stimmung:ueberrascht
    - else:
        There was a crack in the masonry. I'll find it. #sprecher:botNora #stimmung:ueberrascht
    }
- ausgangHerausfordererNora == "niederlage":
    {
    - partienHerausfordererNora >= siegeHerausfordererNora + remisHerausfordererNora + 2:
        Held again. First safe, then attack. #sprecher:botNora #stimmung:lacht
    - else:
        Secure first, then attack. It held. #sprecher:botNora #stimmung:lacht
    }
- ausgangHerausfordererNora == "remis":
    {remisHerausfordererNora >= 2:Another draw. The shell is standing.|A draw. The shell is standing.} #sprecher:botNora #stimmung:laechelt
- else:
    Fine. I'll keep painting. #sprecher:botNora #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_nora_partie
+ [“In a minute.”]
    -> END

// Abenteuer 2 nach dem Abspann: Nora hat beim Ausräumen das Gästebuch von 1866 gefunden. Die Tinte
// ist blass, die kleine Stellung neben dem Eintrag verschwindet fast im Licht: Gedächtnisstellung
// (8 Sekunden), eine Springerstellung zu Kapitel 1 (Gangart des Springers). Ohne `danach` öffnet die
// App nach der Stellung wieder bot_nora; der Verteiler führt hierher zurück.
=== nora_gaestebuch ===
{
- ghostTownGaestebuchBestanden: -> nora_gaestebuch_ende
- ghostTownGaestebuchVersucht: -> nora_gaestebuch_nochmal
}
{getroffenBotNora:
    Nora puts down the paint roller when she sees you. #sprecher:erzaehler
- else:
    ~ getroffenBotNora = true
    A woman with paint splatters on her sleeves puts down a paint roller. Nora, she says; she is restoring the old hotel. #sprecher:erzaehler
}
Mr. Pruitt sent you? Then it's about the book. #sprecher:botNora #stimmung:laechelt
She pulls a heavy leather-bound book out from under a tarp. On the spine: Guest Book, 1865 to 1867. #sprecher:erzaehler
It was behind the wall paneling in room four. February 1866, here. #sprecher:botNora #stimmung:nachdenklich
An entry in slanted handwriting: “A. W., New Orleans, with board.” Next to it, a small position in ink. #sprecher:erzaehler
// Er starb im Zimmer über dem Laden (goldmine.logbuch, erinnerung-siedlung); der Vermerk erklärt den Eintrag im Hotel.
Below it the innkeeper noted: “Ill. Now in bed across the way, above the store.” #sprecher:erzaehler
The ink is so faded it almost disappears in the light. I'll hold the page at an angle. Memorize it quickly. #sprecher:botNora #stimmung:nachdenklich
-> nora_gaestebuch_runde

=== nora_gaestebuch_runde ===
* [Look closely]
    ~ beginneGedaechtnis("ghostTown.gaestebuch")
    -> END
* [“In a minute.”]
    The book isn't going anywhere. It spent a hundred and sixty years in the wall. #sprecher:botNora #stimmung:laechelt
    -> END

// Rückmeldung nach einem Fehlversuch (rueckmeldung.cjs): Ergebnis aufgreifen, neu nur mit Wahl.
=== nora_gaestebuch_nochmal ===
Nora looks at your position and then at the page. Something is still in a different place. #sprecher:erzaehler
The ink plays tricks. Once more? I'll hold the page steadier. #sprecher:botNora #stimmung:nachdenklich
+ [Look again]
    ~ beginneGedaechtnis("ghostTown.gaestebuch")
    -> END
+ [“Later.”]
    Fine. I'll keep painting. #sprecher:botNora #stimmung:neutral
    -> END

=== nora_gaestebuch_ende ===
~ gaestebuchGesehen = true
Nora compares your position with the page and nods. Three knights, the way a blacksmith sets them up for practice. #sprecher:erzaehler #brett:gaestebuch
Someone stayed here who practiced knight moves. With a blacksmith, I'd guess. #sprecher:botNora #stimmung:laechelt
Nora carefully separates the page from the binding and hands it to you. #sprecher:erzaehler
~ gibFund("gaestebuchseite")
That's for you. I'll take the book over to Mr. Pruitt right away, he'll put it next to the parish register. #sprecher:botNora #stimmung:laechelt
{gefundenUmschlag:“A. W., New Orleans.” And the envelope from Ironwood: “Mr. A. Whitlock, Esq.”|“A. W., New Orleans, with board.” A name, a place, a time.} That's enough for a sign. #sprecher:erzaehler
Now to the stone: down Main Street, all the way at the back of the cemetery. Mr. Pruitt will follow with the hammer. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Bastian

=== bot_bastian ===
{
- spieltBotBastian: -> bot_bastian_nachher
- not getroffenBotBastian: -> bot_bastian_erst
- else: -> bot_bastian_wieder
}

=== bot_bastian_erst ===
~ getroffenBotBastian = true
A man with a pencil behind his ear mutters move numbers like an order list. #sprecher:erzaehler
Bastian, hardware. Every screw has its drawer, and so does every variation. #sprecher:botBastian #stimmung:laechelt
I know the theory down to the sidelines. If you want to lure me out of theory, you need a very rare screw. #sprecher:botBastian #stimmung:laechelt
That rarely works. But when it does, I'm almost happier than about a win. #sprecher:botBastian #stimmung:laechelt
-> bot_bastian_rat ->
-> bot_bastian_angebot

=== bot_bastian_wieder ===
New delivery of theory. Shall we take a look? #sprecher:botBastian #stimmung:laechelt
{siegeHerausfordererBastian == 0: -> bot_bastian_rat ->}
-> bot_bastian_angebot

=== bot_bastian_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He has a drawer for every variation. Reach into one he does not know. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A dealer with a well-sorted stock. Play something off the beaten path, and he will have to search. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His stock is larger than any hardware store's of my day. Today he will find the right part for every move. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_bastian_angebot ===
+ [“Let's play.”]
    -> bot_bastian_partie
+ [“Not now.”]
    Fine. I'll keep stocking the shelves. #sprecher:botBastian #stimmung:neutral
    -> END

=== bot_bastian_partie ===
~ spieltBotBastian = true
~ ausgangHerausfordererBastian = ""
~ beginnePartie("herausforderer.bastian")
-> END

=== bot_bastian_nachher ===
~ spieltBotBastian = false
{
- ausgangHerausfordererBastian == "sieg":
    {
    - siegeHerausfordererBastian >= 3:
        I'm making you a drawer of your own. Labeled with your name. #sprecher:botBastian #stimmung:laechelt
    - siegeHerausfordererBastian == 2:
        Another screw I don't have. Wonderful, again. #sprecher:botBastian #stimmung:ueberrascht
    - else:
        I didn't have that screw in my drawers. Wonderful. #sprecher:botBastian #stimmung:ueberrascht
    }
- ausgangHerausfordererBastian == "niederlage":
    {
    - partienHerausfordererBastian >= siegeHerausfordererBastian + remisHerausfordererBastian + 2:
        In the catalog again. Drawer twelve. #sprecher:botBastian #stimmung:lacht
    - else:
        Sideline twelve. It was in the catalog. #sprecher:botBastian #stimmung:lacht
    }
- ausgangHerausfordererBastian == "remis":
    {remisHerausfordererBastian >= 2:Another draw. Fits like a nut on a bolt.|A draw. Fits like a nut on a bolt.} #sprecher:botBastian #stimmung:laechelt
- else:
    Fine. I'll keep stocking the shelves. #sprecher:botBastian #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_bastian_partie
+ [“In a minute.”]
    -> END
