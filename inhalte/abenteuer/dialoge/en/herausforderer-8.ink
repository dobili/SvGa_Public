// Herausforderer, Gruppe 8: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 6, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 8: Novak, Trainer Maier, Okoro, Lindgren, Becker, Frau Prof. Reich, Doktor Falk,
// Tanaka (Schachtitel erst ab 2400, Entscheidung des Autors 8.12.2026).
// Wo: Summit City (Stadel, Holzfällerhütte, zwei Ferienhütten, Bergstation), Hochebene (Turnhalle der Schule,
// Felstürme), Sternwarte (Kuppel).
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
// Querbezüge (nur im eigenen Dialog, Abschnitt 2a): Novak und GM Berglund (Bayou, Welle 8) sind Jugendrivalen (Novak gewann damals fast immer und führt im direkten Vergleich, Berglund zog später davon); Trainer Maier und Ida
// (Desert Springs, Welle 5) waren Trainer und Schülerin; Okoro ist der Neffe von Mr. Okoro
// (Antiquariat Desert Springs, N2876); Lindgren und Becker sind Nachbarn in den Ferienhütten.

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
VAR getroffenBotGmNovak = false
VAR spieltBotGmNovak = false
VAR ausgangHerausfordererGmNovak = ""
VAR siegeHerausfordererGmNovak = 0
VAR partienHerausfordererGmNovak = 0
VAR remisHerausfordererGmNovak = 0
VAR getroffenBotTrainerMaier = false
VAR spieltBotTrainerMaier = false
VAR ausgangHerausfordererTrainerMaier = ""
VAR siegeHerausfordererTrainerMaier = 0
VAR partienHerausfordererTrainerMaier = 0
VAR remisHerausfordererTrainerMaier = 0
VAR getroffenBotGmOkoro = false
VAR spieltBotGmOkoro = false
VAR ausgangHerausfordererGmOkoro = ""
VAR siegeHerausfordererGmOkoro = 0
VAR partienHerausfordererGmOkoro = 0
VAR remisHerausfordererGmOkoro = 0
VAR getroffenBotImLindgren = false
VAR spieltBotImLindgren = false
VAR ausgangHerausfordererImLindgren = ""
VAR siegeHerausfordererImLindgren = 0
VAR partienHerausfordererImLindgren = 0
VAR remisHerausfordererImLindgren = 0
VAR getroffenBotImBecker = false
VAR spieltBotImBecker = false
VAR ausgangHerausfordererImBecker = ""
VAR siegeHerausfordererImBecker = 0
VAR partienHerausfordererImBecker = 0
VAR remisHerausfordererImBecker = 0
VAR getroffenBotFrauProfReich = false
VAR spieltBotFrauProfReich = false
VAR ausgangHerausfordererFrauProfReich = ""
VAR siegeHerausfordererFrauProfReich = 0
VAR partienHerausfordererFrauProfReich = 0
VAR remisHerausfordererFrauProfReich = 0
VAR getroffenBotDoktorFalk = false
VAR spieltBotDoktorFalk = false
VAR ausgangHerausfordererDoktorFalk = ""
VAR siegeHerausfordererDoktorFalk = 0
VAR partienHerausfordererDoktorFalk = 0
VAR remisHerausfordererDoktorFalk = 0
VAR getroffenBotWgmTanaka = false
VAR spieltBotWgmTanaka = false
VAR ausgangHerausfordererWgmTanaka = ""
VAR siegeHerausfordererWgmTanaka = 0
VAR partienHerausfordererWgmTanaka = 0
VAR remisHerausfordererWgmTanaka = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Novak

=== bot_gm_novak ===
{
- spieltBotGmNovak: -> bot_gm_novak_nachher
- not getroffenBotGmNovak: -> bot_gm_novak_erst
- else: -> bot_gm_novak_wieder
}

=== bot_gm_novak_erst ===
~ getroffenBotGmNovak = true
An old gentleman in a dark suit jacket keeps his hands behind his back and thinks in whole campaigns. #sprecher:erzaehler
Novak. Tournament player, a long time ago. Now a retired tournament player, whatever that means. #sprecher:botGmNovak #stimmung:laechelt
I don't play moves, I play plans. Every piece gets its best square, one after another. If you want to beat me, you have to disrupt the plan early. #sprecher:botGmNovak #stimmung:laechelt
I learned that against Berglund. As boys we played every week, and I usually won. #sprecher:botGmNovak #stimmung:laechelt
Then he pulled away from me, all the way to grandmaster. #sprecher:botGmNovak #stimmung:laechelt
He lives somewhere in the swamp now and doesn't send me postcards. #sprecher:botGmNovak #stimmung:laechelt
-> bot_gm_novak_rat ->
-> bot_gm_novak_angebot

=== bot_gm_novak_wieder ===
The plan still stands. Want to disrupt it? #sprecher:botGmNovak #stimmung:laechelt
{siegeHerausfordererGmNovak == 0: -> bot_gm_novak_rat ->}
-> bot_gm_novak_angebot

=== bot_gm_novak_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He builds like a bridge builder, pier by pier, but slowly. Attack before the bridge is finished. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A man with a plan, like the old engineers. Disrupt him early, or he will build the bridge right over your head. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He plans the way we planned bridges: years ahead. Against plans like that, your moves are still planks over a brook. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_novak_angebot ===
+ [“Let's play.”]
    -> bot_gm_novak_partie
+ [“Not now.”]
    Fine. The plan will wait. #sprecher:botGmNovak #stimmung:neutral
    -> END

=== bot_gm_novak_partie ===
~ spieltBotGmNovak = true
~ ausgangHerausfordererGmNovak = ""
~ beginnePartie("herausforderer.gmNovak")
-> END

=== bot_gm_novak_nachher ===
~ spieltBotGmNovak = false
{
- ausgangHerausfordererGmNovak == "sieg":
    {
    - siegeHerausfordererGmNovak >= 3:
        I'll write Berglund a card. About you. #sprecher:botGmNovak #stimmung:laechelt
    - siegeHerausfordererGmNovak == 2:
        Disrupted a second time. Berglund would be delighted. #sprecher:botGmNovak #stimmung:ueberrascht
    - else:
        Disrupted. Thoroughly. The last one to manage that was Berglund. #sprecher:botGmNovak #stimmung:ueberrascht
    }
- ausgangHerausfordererGmNovak == "niederlage":
    {
    - partienHerausfordererGmNovak >= siegeHerausfordererGmNovak + remisHerausfordererGmNovak + 2:
        Every piece on its square again. Disrupt the plan earlier. #sprecher:botGmNovak #stimmung:lacht
    - else:
        Every piece on its square. That's how it's done. #sprecher:botGmNovak #stimmung:lacht
    }
- ausgangHerausfordererGmNovak == "remis":
    {remisHerausfordererGmNovak >= 2:Another draw. Two plans meeting in the middle.|A draw. Two plans meeting in the middle.} #sprecher:botGmNovak #stimmung:laechelt
- else:
    Fine. The plan will wait. #sprecher:botGmNovak #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_gm_novak_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Trainer Maier

=== bot_trainer_maier ===
{
- spieltBotTrainerMaier: -> bot_trainer_maier_nachher
- not getroffenBotTrainerMaier: -> bot_trainer_maier_erst
- else: -> bot_trainer_maier_wieder
}

=== bot_trainer_maier_erst ===
~ getroffenBotTrainerMaier = true
A man with a whistle around his neck bounces impatiently on his toes. #sprecher:erzaehler
Maier, coach. Chess training for anyone who wants it. I calculate fast, and afterward I tell you what you should have done. #sprecher:botTrainerMaier #stimmung:laechelt
Tactics, tactics, tactics. The moment I see a combination, I strike. Sometimes too fast, I admit. #sprecher:botTrainerMaier #stimmung:laechelt
My best student was Ida. She reads old books in Desert Springs now and writes to tell me I should move more slowly. #sprecher:botTrainerMaier #stimmung:laechelt
-> bot_trainer_maier_rat ->
-> bot_trainer_maier_angebot

=== bot_trainer_maier_wieder ===
Well? Back for training? Set up! #sprecher:botTrainerMaier #stimmung:laechelt
{siegeHerausfordererTrainerMaier == 0: -> bot_trainer_maier_rat ->}
-> bot_trainer_maier_angebot

=== bot_trainer_maier_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He moves like a stagecoach driver who is running late. Let him rush, and look for the stone he will trip over. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Quick as a telegraphist, and just as proud of it. Keep your pieces protected, and he will calculate into thin air. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He calculates faster than I could write. He will show you every loose piece, with an explanation. Learn from it. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_trainer_maier_angebot ===
+ [“Let's play.”]
    -> bot_trainer_maier_partie
+ [“Not now.”]
    Later, then. There's training every day. #sprecher:botTrainerMaier #stimmung:neutral
    -> END

=== bot_trainer_maier_partie ===
~ spieltBotTrainerMaier = true
~ ausgangHerausfordererTrainerMaier = ""
~ beginnePartie("herausforderer.trainerMaier")
-> END

=== bot_trainer_maier_nachher ===
~ spieltBotTrainerMaier = false
{
- ausgangHerausfordererTrainerMaier == "sieg":
    {
    - siegeHerausfordererTrainerMaier >= 3:
        You should be training me. Don't tell Ida. #sprecher:botTrainerMaier #stimmung:laechelt
    - siegeHerausfordererTrainerMaier == 2:
        Moved too fast again. Exactly what I always explain, and then I do it myself. #sprecher:botTrainerMaier #stimmung:ueberrascht
    - else:
        I moved too fast there. See? That's exactly what I always explain. #sprecher:botTrainerMaier #stimmung:ueberrascht
    }
- ausgangHerausfordererTrainerMaier == "niederlage":
    {
    - partienHerausfordererTrainerMaier >= siegeHerausfordererTrainerMaier + remisHerausfordererTrainerMaier + 2:
        Combination again! Remember where you should have defended. #sprecher:botTrainerMaier #stimmung:lacht
    - else:
        Combination! Did you see it? I'll show you where you should have defended. #sprecher:botTrainerMaier #stimmung:lacht
    }
- ausgangHerausfordererTrainerMaier == "remis":
    {remisHerausfordererTrainerMaier >= 2:Another draw. Good training for both of us.|A draw. Good training for both of us.} #sprecher:botTrainerMaier #stimmung:laechelt
- else:
    Later, then. There's training every day. #sprecher:botTrainerMaier #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_trainer_maier_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Okoro

=== bot_gm_okoro ===
{
- spieltBotGmOkoro: -> bot_gm_okoro_nachher
- not getroffenBotGmOkoro: -> bot_gm_okoro_erst
- else: -> bot_gm_okoro_wieder
}

=== bot_gm_okoro_erst ===
~ getroffenBotGmOkoro = true
A man in reading glasses mutters move sequences to himself, number after number. #sprecher:erzaehler
Okoro. You may know the name from the bookseller in Desert Springs. Samuel is my uncle. #sprecher:botGmOkoro #stimmung:laechelt
As a boy I read every chess book in his shop. Some of them twice. That's why I know the theory down to the twentieth variation. #sprecher:botGmOkoro #stimmung:laechelt
If you want to beat me, you have to lure me off the known paths. Many try. Most only end up on the next page. #sprecher:botGmOkoro #stimmung:laechelt
-> bot_gm_okoro_rat ->
-> bot_gm_okoro_angebot

=== bot_gm_okoro_wieder ===
I've read a new variation. Another game? #sprecher:botGmOkoro #stimmung:laechelt
{siegeHerausfordererGmOkoro == 0: -> bot_gm_okoro_rat ->}
-> bot_gm_okoro_angebot

=== bot_gm_okoro_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He knows the books by heart, but not your moves. Play something unusual, and he will leaf through them in vain. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A man of the library, like the quiet gentlemen at the coffeehouse in London. Leave the known paths early. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He has more pages in his head than a stagecoach full of letters. Today every road leads through his pages. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_okoro_angebot ===
+ [“Let's play.”]
    -> bot_gm_okoro_partie
+ [“Not now.”]
    Fine. I'll keep reading. #sprecher:botGmOkoro #stimmung:neutral
    -> END

=== bot_gm_okoro_partie ===
~ spieltBotGmOkoro = true
~ ausgangHerausfordererGmOkoro = ""
~ beginnePartie("herausforderer.gmOkoro")
-> END

=== bot_gm_okoro_nachher ===
~ spieltBotGmOkoro = false
{
- ausgangHerausfordererGmOkoro == "sieg":
    {
    - siegeHerausfordererGmOkoro >= 3:
        You're playing moves nobody has written down yet. I enjoy watching. #sprecher:botGmOkoro #stimmung:laechelt
    - siegeHerausfordererGmOkoro == 2:
        Another path that's in no book. Samuel is getting a long letter. #sprecher:botGmOkoro #stimmung:ueberrascht
    - else:
        That wasn't in any book. I have to write to Samuel. #sprecher:botGmOkoro #stimmung:ueberrascht
    }
- ausgangHerausfordererGmOkoro == "niederlage":
    {
    - partienHerausfordererGmOkoro >= siegeHerausfordererGmOkoro + remisHerausfordererGmOkoro + 2:
        Variation seventeen again. The books are rarely wrong. #sprecher:botGmOkoro #stimmung:lacht
    - else:
        Variation seventeen, subsection three. As predicted. #sprecher:botGmOkoro #stimmung:lacht
    }
- ausgangHerausfordererGmOkoro == "remis":
    {remisHerausfordererGmOkoro >= 2:Another draw. An ending you'll find in every collection.|A draw. An ending you'll find in every collection.} #sprecher:botGmOkoro #stimmung:laechelt
- else:
    Fine. I'll keep reading. #sprecher:botGmOkoro #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_gm_okoro_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Lindgren

=== bot_im_lindgren ===
{
- spieltBotImLindgren: -> bot_im_lindgren_nachher
- not getroffenBotImLindgren: -> bot_im_lindgren_erst
- else: -> bot_im_lindgren_wieder
}

=== bot_im_lindgren_erst ===
~ getroffenBotImLindgren = true
A woman in hiking boots carefully folds a map along its old creases. #sprecher:erzaehler
Lindgren. I'm on vacation, but I always bring a board. #sprecher:botImLindgren #stimmung:laechelt
I play solidly. I look for the safe squares and wait until the position is ripe. Hiking is the same: never stop on loose stones. #sprecher:botImLindgren #stimmung:laechelt
Next door lives Becker, a doctor. We know each other from tournaments. He waits even more patiently than I do. #sprecher:botImLindgren #stimmung:laechelt
-> bot_im_lindgren_rat ->
-> bot_im_lindgren_angebot

=== bot_im_lindgren_wieder ===
The map is folded. A game? #sprecher:botImLindgren #stimmung:laechelt
{siegeHerausfordererImLindgren == 0: -> bot_im_lindgren_rat ->}
-> bot_im_lindgren_angebot

=== bot_im_lindgren_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She only walks on solid stone. Force her onto a bridge that sways, and she will hesitate. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She never sets foot on a loose stone. Give her no opportunity, and seek out the solid squares yourself. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She waits like a ferryman for the tide. Until you make a mistake, she has time. Play calmly and safely. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_lindgren_angebot ===
+ [“Let's play.”]
    -> bot_im_lindgren_partie
+ [“Not now.”]
    Then I'll hike a little further. #sprecher:botImLindgren #stimmung:neutral
    -> END

=== bot_im_lindgren_partie ===
~ spieltBotImLindgren = true
~ ausgangHerausfordererImLindgren = ""
~ beginnePartie("herausforderer.imLindgren")
-> END

=== bot_im_lindgren_nachher ===
~ spieltBotImLindgren = false
{
- ausgangHerausfordererImLindgren == "sieg":
    {
    - siegeHerausfordererImLindgren >= 3:
        Becker will say I don't wait enough. He's right. #sprecher:botImLindgren #stimmung:laechelt
    - siegeHerausfordererImLindgren == 2:
        Another loose stone. I'll hike more carefully. #sprecher:botImLindgren #stimmung:ueberrascht
    - else:
        I was standing on a loose stone. Well spotted. #sprecher:botImLindgren #stimmung:ueberrascht
    }
- ausgangHerausfordererImLindgren == "niederlage":
    {
    - partienHerausfordererImLindgren >= siegeHerausfordererImLindgren + remisHerausfordererImLindgren + 2:
        Ripe again. I only had to wait. #sprecher:botImLindgren #stimmung:lacht
    - else:
        The position was ripe. I only had to wait. #sprecher:botImLindgren #stimmung:lacht
    }
- ausgangHerausfordererImLindgren == "remis":
    {remisHerausfordererImLindgren >= 2:Another draw. Both arrived safely.|A draw. Both arrived safely.} #sprecher:botImLindgren #stimmung:laechelt
- else:
    Then I'll hike a little further. #sprecher:botImLindgren #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_im_lindgren_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Becker

=== bot_im_becker ===
{
- spieltBotImBecker: -> bot_im_becker_nachher
- not getroffenBotImBecker: -> bot_im_becker_erst
- else: -> bot_im_becker_wieder
}

=== bot_im_becker_erst ===
~ getroffenBotImBecker = true
A man with steady hands peels an apple in one single long spiral. #sprecher:erzaehler
Becker. Surgeon, usually; on vacation now. I call it rest with a board. #sprecher:botImBecker #stimmung:laechelt
I defend without preferences. Calmly, precisely, without trembling. I wait for the one mistake, and I like waiting. #sprecher:botImBecker #stimmung:laechelt
Ms. Lindgren next door says I'm boring. She still rarely wins. #sprecher:botImBecker #stimmung:laechelt
-> bot_im_becker_rat ->
-> bot_im_becker_angebot

=== bot_im_becker_wieder ===
Pulse steady, hands steady. Another one? #sprecher:botImBecker #stimmung:laechelt
{siegeHerausfordererImBecker == 0: -> bot_im_becker_rat ->}
-> bot_im_becker_angebot

=== bot_im_becker_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He waits for your mistake the way a doctor waits for his patient. Make none, and the time will grow long for him. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A calm man with calm hands. Check every threat twice, and he will find nothing to cut. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He waits more patiently than a watchmaker. He cuts out every little mistake. Play only what you know for certain. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_becker_angebot ===
+ [“Let's play.”]
    -> bot_im_becker_partie
+ [“Not now.”]
    Fine. I have time. #sprecher:botImBecker #stimmung:neutral
    -> END

=== bot_im_becker_partie ===
~ spieltBotImBecker = true
~ ausgangHerausfordererImBecker = ""
~ beginnePartie("herausforderer.imBecker")
-> END

=== bot_im_becker_nachher ===
~ spieltBotImBecker = false
{
- ausgangHerausfordererImBecker == "sieg":
    {
    - siegeHerausfordererImBecker >= 3:
        Ms. Lindgren will be pleased. I keep losing to you. #sprecher:botImBecker #stimmung:laechelt
    - siegeHerausfordererImBecker == 2:
        Precise again. You should be operating. #sprecher:botImBecker #stimmung:ueberrascht
    - else:
        Precise. I couldn't have cut it better myself. #sprecher:botImBecker #stimmung:ueberrascht
    }
- ausgangHerausfordererImBecker == "niederlage":
    {
    - partienHerausfordererImBecker >= siegeHerausfordererImBecker + remisHerausfordererImBecker + 2:
        That one mistake again. I like to wait. #sprecher:botImBecker #stimmung:lacht
    - else:
        There was the one mistake. I only waited. #sprecher:botImBecker #stimmung:lacht
    }
- ausgangHerausfordererImBecker == "remis":
    {remisHerausfordererImBecker >= 2:Another draw. A clean suture.|A draw. A clean suture.} #sprecher:botImBecker #stimmung:laechelt
- else:
    Fine. I have time. #sprecher:botImBecker #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_im_becker_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Frau Prof. Reich

=== bot_frau_prof_reich ===
{
- spieltBotFrauProfReich: -> bot_frau_prof_reich_nachher
- not getroffenBotFrauProfReich: -> bot_frau_prof_reich_erst
- else: -> bot_frau_prof_reich_wieder
}

=== bot_frau_prof_reich_erst ===
~ getroffenBotFrauProfReich = true
A woman with a gray bun writes something in a notebook without looking up. #sprecher:erzaehler
Reich. Professor of astronomy. I'm up here for the dark sky. #sprecher:botFrauProfReich #stimmung:laechelt
At the board I trade until only a few pieces are left. In the endgame everything is as calculable as an orbit. #sprecher:botFrauProfReich #stimmung:laechelt
If you want to beat me, you have to prevent the trades. A full board is too loud for me. #sprecher:botFrauProfReich #stimmung:laechelt
-> bot_frau_prof_reich_rat ->
-> bot_frau_prof_reich_angebot

=== bot_frau_prof_reich_wieder ===
The sky isn't going anywhere, and neither is the board. A game? #sprecher:botFrauProfReich #stimmung:laechelt
{siegeHerausfordererFrauProfReich == 0: -> bot_frau_prof_reich_rat ->}
-> bot_frau_prof_reich_angebot

=== bot_frau_prof_reich_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She trades until the sky is empty. Leave pieces on the board, and she grows uneasy. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A stargazer with patience. Keep your pieces, or she will calculate you in the endgame like a comet. #sprecher:ambrose #stimmung:nachdenklich
- else:
    In the endgame she calculates more precisely than the astronomers of my day. Trading would be your downfall today. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_prof_reich_angebot ===
+ [“Let's play.”]
    -> bot_frau_prof_reich_partie
+ [“Not now.”]
    Fine. I'll keep measuring. #sprecher:botFrauProfReich #stimmung:neutral
    -> END

=== bot_frau_prof_reich_partie ===
~ spieltBotFrauProfReich = true
~ ausgangHerausfordererFrauProfReich = ""
~ beginnePartie("herausforderer.frauProfReich")
-> END

=== bot_frau_prof_reich_nachher ===
~ spieltBotFrauProfReich = false
{
- ausgangHerausfordererFrauProfReich == "sieg":
    {
    - siegeHerausfordererFrauProfReich >= 3:
        I have to change my model. Because of you. #sprecher:botFrauProfReich #stimmung:laechelt
    - siegeHerausfordererFrauProfReich == 2:
        Another deviation. That's no measurement error any more. #sprecher:botFrauProfReich #stimmung:ueberrascht
    - else:
        Interesting. A deviation from the calculation. I'll note it down. #sprecher:botFrauProfReich #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauProfReich == "niederlage":
    {
    - partienHerausfordererFrauProfReich >= siegeHerausfordererFrauProfReich + remisHerausfordererFrauProfReich + 2:
        Predictable again. I was right. #sprecher:botFrauProfReich #stimmung:lacht
    - else:
        Like an orbit. Calculable. #sprecher:botFrauProfReich #stimmung:lacht
    }
- ausgangHerausfordererFrauProfReich == "remis":
    {remisHerausfordererFrauProfReich >= 2:Another draw. A stable equilibrium.|A draw. A stable equilibrium.} #sprecher:botFrauProfReich #stimmung:laechelt
- else:
    Fine. I'll keep measuring. #sprecher:botFrauProfReich #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_prof_reich_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Doktor Falk

=== bot_doktor_falk ===
{
- spieltBotDoktorFalk: -> bot_doktor_falk_nachher
- not getroffenBotDoktorFalk: -> bot_doktor_falk_erst
- else: -> bot_doktor_falk_wieder
}

=== bot_doktor_falk_erst ===
~ getroffenBotDoktorFalk = true
An old man with white hair and beard in a gray jacket keeps taking out his radio and glancing at it. #sprecher:erzaehler
Falk. Doctor and mountain rescuer. If the radio beeps, I'm gone. #sprecher:botDoktorFalk #stimmung:laechelt
I attack before my king is safe. In the mountains you don't wait for good weather either. #sprecher:botDoktorFalk #stimmung:laechelt
Usually I've calculated it through. Only every few games does the calculation not add up. #sprecher:botDoktorFalk #stimmung:laechelt
-> bot_doktor_falk_rat ->
-> bot_doktor_falk_angebot

=== bot_doktor_falk_wieder ===
No call yet. Time for a game. #sprecher:botDoktorFalk #stimmung:laechelt
{siegeHerausfordererDoktorFalk == 0: -> bot_doktor_falk_rat ->}
-> bot_doktor_falk_angebot

=== bot_doktor_falk_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He sets off like a mountain guide without a rope. Hold firm, and soon his king will be standing in the wind. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    His king stays in the center while he charges. Parry the first attack, then go looking for his king. #sprecher:ambrose #stimmung:nachdenklich
- else:
    He charges like an avalanche and calculates correctly while doing it. Today it will roll over you, but watch how. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_doktor_falk_angebot ===
+ [“Let's play.”]
    -> bot_doktor_falk_partie
+ [“Not now.”]
    Fine. I'll stay on radio standby. #sprecher:botDoktorFalk #stimmung:neutral
    -> END

=== bot_doktor_falk_partie ===
~ spieltBotDoktorFalk = true
~ ausgangHerausfordererDoktorFalk = ""
~ beginnePartie("herausforderer.doktorFalk")
-> END

=== bot_doktor_falk_nachher ===
~ spieltBotDoktorFalk = false
{
- ausgangHerausfordererDoktorFalk == "sieg":
    {
    - siegeHerausfordererDoktorFalk >= 3:
        You're a good mountain guide. I'll follow you. #sprecher:botDoktorFalk #stimmung:laechelt
    - siegeHerausfordererDoktorFalk == 2:
        Descended again. I should wait for the weather. #sprecher:botDoktorFalk #stimmung:ueberrascht
    - else:
        This time the calculation didn't work out. Descent. #sprecher:botDoktorFalk #stimmung:ueberrascht
    }
- ausgangHerausfordererDoktorFalk == "niederlage":
    {
    - partienHerausfordererDoktorFalk >= siegeHerausfordererDoktorFalk + remisHerausfordererDoktorFalk + 2:
        At the top again. And my king didn't notice again. #sprecher:botDoktorFalk #stimmung:lacht
    - else:
        Summit reached. My king didn't even notice. #sprecher:botDoktorFalk #stimmung:lacht
    }
- ausgangHerausfordererDoktorFalk == "remis":
    {remisHerausfordererDoktorFalk >= 2:Another draw. Bivouac halfway up.|A draw. Bivouac halfway up.} #sprecher:botDoktorFalk #stimmung:laechelt
- else:
    Fine. I'll stay on radio standby. #sprecher:botDoktorFalk #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_doktor_falk_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Tanaka

=== bot_wgm_tanaka ===
{
- spieltBotWgmTanaka: -> bot_wgm_tanaka_nachher
- not getroffenBotWgmTanaka: -> bot_wgm_tanaka_erst
- else: -> bot_wgm_tanaka_wieder
}

=== bot_wgm_tanaka_erst ===
~ getroffenBotWgmTanaka = true
A woman with chalk on her hands looks upward as if searching for a line to climb. #sprecher:erzaehler
Tanaka. I climb, and I sacrifice. Both feel the same: a grab at nothing, and then it holds after all. #sprecher:botWgmTanaka #stimmung:laechelt
I'm here to climb on the coast. Today is a rest day, so I'm looking around the city. #sprecher:botWgmTanaka #stimmung:laechelt
At the board I give up pieces so the position cracks open. Usually it's sound. #sprecher:botWgmTanaka #stimmung:laechelt
And when it isn't, I've already calculated it before you can exploit it. #sprecher:botWgmTanaka #stimmung:laechelt
-> bot_wgm_tanaka_rat ->
-> bot_wgm_tanaka_angebot

=== bot_wgm_tanaka_wieder ===
I've found a new line. Shall we try it? #sprecher:botWgmTanaka #stimmung:laechelt
{siegeHerausfordererWgmTanaka == 0: -> bot_wgm_tanaka_rat ->}
-> bot_wgm_tanaka_angebot

=== bot_wgm_tanaka_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She throws pieces away like a climber her rope. Take what she gives, and hold your king tight. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She sacrifices, and usually rightly so. Do not take greedily; first check where she means to climb. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her sacrifices are calculated like the arches of a good bridge. Today the middle will give way beneath you. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_wgm_tanaka_angebot ===
+ [“Let's play.”]
    -> bot_wgm_tanaka_partie
+ [“Not now.”]
    Then I'll stroll on alone. #sprecher:botWgmTanaka #stimmung:neutral
    -> END

=== bot_wgm_tanaka_partie ===
~ spieltBotWgmTanaka = true
~ ausgangHerausfordererWgmTanaka = ""
~ beginnePartie("herausforderer.wgmTanaka")
-> END

=== bot_wgm_tanaka_nachher ===
~ spieltBotWgmTanaka = false
{
- ausgangHerausfordererWgmTanaka == "sieg":
    {
    - siegeHerausfordererWgmTanaka >= 3:
        You climb more calmly than I do. I admire that. #sprecher:botWgmTanaka #stimmung:laechelt
    - siegeHerausfordererWgmTanaka == 2:
        Grabbed at nothing again. You hold on well. #sprecher:botWgmTanaka #stimmung:ueberrascht
    - else:
        Grabbed at nothing. It happens. Well held. #sprecher:botWgmTanaka #stimmung:ueberrascht
    }
- ausgangHerausfordererWgmTanaka == "niederlage":
    {
    - partienHerausfordererWgmTanaka >= siegeHerausfordererWgmTanaka + remisHerausfordererWgmTanaka + 2:
        Held again. The grip and the sacrifice. #sprecher:botWgmTanaka #stimmung:lacht
    - else:
        It held! The sacrifice and the grip. #sprecher:botWgmTanaka #stimmung:lacht
    }
- ausgangHerausfordererWgmTanaka == "remis":
    {remisHerausfordererWgmTanaka >= 2:Another draw. Both of us stuck on the wall.|A draw. Both of us stuck on the wall.} #sprecher:botWgmTanaka #stimmung:laechelt
- else:
    Then I'll stroll on alone. #sprecher:botWgmTanaka #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_wgm_tanaka_partie
+ [“In a minute.”]
    -> END
