VAR endeHerausfordererElias = ""
// Herausforderer, Gruppe 7: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 5, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 7: Herr Kühn, Fiona, Defne, Elias, Ida, Amaya, Frau Sommer, Herr Lorenz.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Haushalte und Freundschaften (Abschnitt 2a): Herr Kühn und seine Tochter Fiona (`familieKuehn`), Defne und Frau Sommer
// treffen sich nach der Nachtschicht (`morgenrundeDesert`), Ida war Schülerin von Trainer Maier
// (`trainerUndSchuelerin`, Welle 6).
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
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotHerrKuehn = false
VAR spieltBotHerrKuehn = false
VAR ausgangHerausfordererHerrKuehn = ""
VAR siegeHerausfordererHerrKuehn = 0
VAR partienHerausfordererHerrKuehn = 0
VAR remisHerausfordererHerrKuehn = 0
VAR getroffenBotFiona = false
VAR spieltBotFiona = false
VAR ausgangHerausfordererFiona = ""
VAR siegeHerausfordererFiona = 0
VAR partienHerausfordererFiona = 0
VAR remisHerausfordererFiona = 0
VAR getroffenBotDefne = false
VAR spieltBotDefne = false
VAR ausgangHerausfordererDefne = ""
VAR siegeHerausfordererDefne = 0
VAR partienHerausfordererDefne = 0
VAR remisHerausfordererDefne = 0
VAR getroffenBotElias = false
VAR spieltBotElias = false
VAR ausgangHerausfordererElias = ""
VAR siegeHerausfordererElias = 0
VAR partienHerausfordererElias = 0
VAR remisHerausfordererElias = 0
VAR getroffenBotJuna = false
VAR spieltBotJuna = false
VAR ausgangHerausfordererJuna = ""
VAR siegeHerausfordererJuna = 0
VAR partienHerausfordererJuna = 0
VAR remisHerausfordererJuna = 0
VAR getroffenBotAmaya = false
VAR spieltBotAmaya = false
VAR ausgangHerausfordererAmaya = ""
VAR siegeHerausfordererAmaya = 0
VAR partienHerausfordererAmaya = 0
VAR remisHerausfordererAmaya = 0
VAR getroffenBotFrauSommer = false
VAR spieltBotFrauSommer = false
VAR ausgangHerausfordererFrauSommer = ""
VAR siegeHerausfordererFrauSommer = 0
VAR partienHerausfordererFrauSommer = 0
VAR remisHerausfordererFrauSommer = 0
VAR getroffenBotHerrLorenz = false
VAR spieltBotHerrLorenz = false
VAR ausgangHerausfordererHerrLorenz = ""
VAR siegeHerausfordererHerrLorenz = 0
VAR partienHerausfordererHerrLorenz = 0
VAR remisHerausfordererHerrLorenz = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Kühn

=== bot_herr_kuehn ===
{
- spieltBotHerrKuehn: -> bot_herr_kuehn_nachher
- not getroffenBotHerrKuehn: -> bot_herr_kuehn_erst
- else: -> bot_herr_kuehn_wieder
}

=== bot_herr_kuehn_erst ===
~ getroffenBotHerrKuehn = true
A man with a pencil behind his ear is bent over an old map. #sprecher:erzaehler
Kühn, architect. I build houses, move by move. #sprecher:botHerrKuehn #stimmung:laechelt
Every piece gets its best square, like every room gets its window. I like to plan far ahead. #sprecher:botHerrKuehn #stimmung:laechelt
Only when something cracks do I sometimes look too late. My daughter Fiona says I miss tactics like cracks in the plaster. #sprecher:botHerrKuehn #stimmung:laechelt
-> bot_herr_kuehn_rat ->
-> bot_herr_kuehn_angebot

=== bot_herr_kuehn_wieder ===
I've replanned. New design. Want to check it? #sprecher:botHerrKuehn #stimmung:laechelt
{siegeHerausfordererHerrKuehn == 0: -> bot_herr_kuehn_rat ->}
-> bot_herr_kuehn_angebot

=== bot_herr_kuehn_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He builds beautiful houses and forgets the lightning rods. One quick blow makes his building sway. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A master builder like the ones who built the Crystal Palace, patient and precise. Don't let him build in peace, disturb him with threats. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His pieces stand like columns, and yours are still wobbling. Build your own foundation first. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_kuehn_angebot ===
+ [“Let's play.”]
    -> bot_herr_kuehn_partie
+ [“Not now.”]
    Then I'll keep drawing. #sprecher:botHerrKuehn #stimmung:neutral
    -> END

=== bot_herr_kuehn_partie ===
~ spieltBotHerrKuehn = true
~ ausgangHerausfordererHerrKuehn = ""
~ beginnePartie("herausforderer.herrKuehn")
-> END

=== bot_herr_kuehn_nachher ===
~ spieltBotHerrKuehn = false
{
- ausgangHerausfordererHerrKuehn == "sieg":
    {
    - siegeHerausfordererHerrKuehn >= 3:
        Fiona says I miss cracks. With you I only see them when it's too late. #sprecher:botHerrKuehn #stimmung:laechelt
    - siegeHerausfordererHerrKuehn == 2:
        Another crash. I'm having the structure checked. #sprecher:botHerrKuehn #stimmung:ueberrascht
    - else:
        Something cracked, and I heard it too late. #sprecher:botHerrKuehn #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrKuehn == "niederlage":
    {
    - partienHerausfordererHerrKuehn >= siegeHerausfordererHerrKuehn + remisHerausfordererHerrKuehn + 2:
        Worked out again. The plan holds. #sprecher:botHerrKuehn #stimmung:lacht
    - else:
        The plan worked out. Just as drawn. #sprecher:botHerrKuehn #stimmung:lacht
    }
- ausgangHerausfordererHerrKuehn == "remis":
    {remisHerausfordererHerrKuehn >= 2:Another draw. The structure holds.|A draw. The structure holds.} #sprecher:botHerrKuehn #stimmung:laechelt
- else:
    Then I'll keep drawing. #sprecher:botHerrKuehn #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_herr_kuehn_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Fiona

=== bot_fiona ===
{
- spieltBotFiona: -> bot_fiona_nachher
- not getroffenBotFiona: -> bot_fiona_erst
- else: -> bot_fiona_wieder
}

=== bot_fiona_erst ===
~ getroffenBotFiona = true
A girl with red pigtails and a green plaid shirt pulls a homemade hat from her bag and smiles mischievously. #sprecher:erzaehler
Fiona! Coffee or hat? I sew the hats myself. #sprecher:botFiona #stimmung:laechelt
At the board I look for the elegant move. A move can look like a hat with a feather. #sprecher:botFiona #stimmung:laechelt
My father plans twenty moves, I plan just one, but it has to be beautiful. When a plain one would do, I sometimes miss it. #sprecher:botFiona #stimmung:laechelt
-> bot_fiona_rat ->
-> bot_fiona_angebot

=== bot_fiona_wieder ===
New hat, new idea. Will you play? #sprecher:botFiona #stimmung:laechelt
{siegeHerausfordererFiona == 0: -> bot_fiona_rat ->}
-> bot_fiona_angebot

=== bot_fiona_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She looks for the feather and forgets the hat. Play simply and safely, and her beauty fizzles out. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She has a sense for the beautiful, like the ladies in the salons. Where she looks for the elegant move, the simple one is often enough for you. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her elegant moves land more often than you'd think. Play solidly and wait until she wants to be too beautiful just once. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_fiona_angebot ===
+ [“Let's play.”]
    -> bot_fiona_partie
+ [“Not now.”]
    Then I'll keep sewing. #sprecher:botFiona #stimmung:neutral
    -> END

=== bot_fiona_partie ===
~ spieltBotFiona = true
~ ausgangHerausfordererFiona = ""
~ beginnePartie("herausforderer.fiona")
-> END

=== bot_fiona_nachher ===
~ spieltBotFiona = false
{
- ausgangHerausfordererFiona == "sieg":
    {
    - siegeHerausfordererFiona >= 3:
        I'll sew you a hat. A very plain one. You like that. #sprecher:botFiona #stimmung:laechelt
    - siegeHerausfordererFiona == 2:
        Again I wanted to win too beautifully. And you just play it safe. #sprecher:botFiona #stimmung:ueberrascht
    - else:
        You simply played well, and I wanted to win too beautifully. I'll remember that. #sprecher:botFiona #stimmung:ueberrascht
    }
- ausgangHerausfordererFiona == "niederlage":
    {
    - partienHerausfordererFiona >= siegeHerausfordererFiona + remisHerausfordererFiona + 2:
        Elegant enough again. Thank you, I'll take a bow. #sprecher:botFiona #stimmung:lacht
    - else:
        Well? Elegant enough? #sprecher:botFiona #stimmung:lacht
    }
- ausgangHerausfordererFiona == "remis":
    {remisHerausfordererFiona >= 2:Another draw. Suits me too.|A draw. Suits me too.} #sprecher:botFiona #stimmung:laechelt
- else:
    Then I'll keep sewing. #sprecher:botFiona #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_fiona_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Defne

=== bot_defne ===
{
- spieltBotDefne: -> bot_defne_nachher
- not getroffenBotDefne: -> bot_defne_erst
- else: -> bot_defne_wieder
}

=== bot_defne_erst ===
~ getroffenBotDefne = true
A young woman is doing sums in pencil on a slip of paper, fast and without a pause. #sprecher:erzaehler
Defne. I like calculating. Change, combinations, whatever. #sprecher:botDefne #stimmung:laechelt
I see tactics before they're there. Three moves, four moves, that's my playground. #sprecher:botDefne #stimmung:laechelt
Quiet endgames? Boring. Mrs. Sommer runs past when my shift ends, and I work out her times for her. #sprecher:botDefne #stimmung:laechelt
-> bot_defne_rat ->
-> bot_defne_angebot

=== bot_defne_wieder ===
New calculation? I'm wide awake. #sprecher:botDefne #stimmung:laechelt
{siegeHerausfordererDefne == 0: -> bot_defne_rat ->}
-> bot_defne_angebot

=== bot_defne_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She hunts for combinations like a prospector for nuggets. Trade off and lead her into a quiet endgame, she doesn't like that. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She calculates faster than the clerks in the counting houses. Give her no tactics, simplify, and she'll grow impatient. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She sees traps before you set them, and you don't see hers. Check every move for captures and checks, then check again. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_defne_angebot ===
+ [“Let's play.”]
    -> bot_defne_partie
+ [“Not now.”]
    Fine. I'll keep calculating. #sprecher:botDefne #stimmung:neutral
    -> END

=== bot_defne_partie ===
~ spieltBotDefne = true
~ ausgangHerausfordererDefne = ""
~ beginnePartie("herausforderer.defne")
-> END

=== bot_defne_nachher ===
~ spieltBotDefne = false
{
- ausgangHerausfordererDefne == "sieg":
    {
    - siegeHerausfordererDefne >= 3:
        I check the sums and you're always right. It's getting creepy. #sprecher:botDefne #stimmung:laechelt
    - siegeHerausfordererDefne == 2:
        Miscalculated again. That never happens to me twice. #sprecher:botDefne #stimmung:ueberrascht
    - else:
        Miscalculated. Me! I'm not writing that down. #sprecher:botDefne #stimmung:ueberrascht
    }
- ausgangHerausfordererDefne == "niederlage":
    {
    - partienHerausfordererDefne >= siegeHerausfordererDefne + remisHerausfordererDefne + 2:
        Three moves deep again. And right again. #sprecher:botDefne #stimmung:lacht
    - else:
        Three moves deep. Like I said. #sprecher:botDefne #stimmung:lacht
    }
- ausgangHerausfordererDefne == "remis":
    {remisHerausfordererDefne >= 2:Another draw. Score: nothing to nothing.|A draw. Score: nothing to nothing.} #sprecher:botDefne #stimmung:laechelt
- else:
    Fine. I'll keep calculating. #sprecher:botDefne #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_defne_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Elias

=== bot_elias ===
{
- spieltBotElias: -> bot_elias_nachher
- not getroffenBotElias: -> bot_elias_erst
- else: -> bot_elias_wieder
}

=== bot_elias_erst ===
~ getroffenBotElias = true
{amplatz:A man is polishing the mouthpiece of a trumpet, whistling as he works.|A man with a trumpet case is whistling softly to himself.} #sprecher:erzaehler
Elias! Trumpeter from Port Delacroix. Loud and direct, and that's how I play too. #sprecher:botElias #stimmung:laechelt
This week I'm sitting in with the Ironwood works band. We practice outside; nobody can stand it indoors. #sprecher:botElias #stimmung:lacht
My queen charges out in front like the first solo. Straight to the king, no detours. #sprecher:botElias #stimmung:laechelt
If the position holds, my queen runs into nothing. Then I just play louder. #sprecher:botElias #stimmung:laechelt
-> bot_elias_rat ->
-> bot_elias_angebot

=== bot_elias_wieder ===
New solo. Are you listening? #sprecher:botElias #stimmung:laechelt
{siegeHerausfordererElias == 0: -> bot_elias_rat ->}
-> bot_elias_angebot

=== bot_elias_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    His queen sets off like a brass band down an alley. Develop with tempo against her, and she'll have to keep running. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A trumpeter like the ones on the Mississippi paddle steamers, loud and rousing. Keep your position tight, and his queen blows into empty air. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His attack is loud, and your defense still has holes. Plug them before the queen plays right through. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_elias_angebot ===
+ [“Let's play.”]
    -> bot_elias_partie
+ [“Not now.”]
    Then I'll play for the pigeons. #sprecher:botElias #stimmung:neutral
    -> END

=== bot_elias_partie ===
~ spieltBotElias = true
~ ausgangHerausfordererElias = ""
~ beginnePartie("herausforderer.elias")
-> END

=== bot_elias_nachher ===
~ spieltBotElias = false
{
- ausgangHerausfordererElias == "sieg":
    {
    - siegeHerausfordererElias >= 3:
        I'm playing more quietly now. Only for you. #sprecher:botElias #stimmung:laechelt
    - siegeHerausfordererElias == 2:
        A wrong note again. The band is still practicing. #sprecher:botElias #stimmung:ueberrascht
    - else:
        Wrong note. I played too loud and listened too little. #sprecher:botElias #stimmung:ueberrascht
    }
- ausgangHerausfordererElias == "niederlage":
    {
    - partienHerausfordererElias >= siegeHerausfordererElias + remisHerausfordererElias + 2:
        Fanfare again! The band was listening! #sprecher:botElias #stimmung:lacht
    - else:
        {endeHerausfordererElias == "matt":Fanfare! Checkmate!|Fanfare! I win!} #sprecher:botElias #stimmung:lacht
    }
- ausgangHerausfordererElias == "remis":
    {remisHerausfordererElias >= 2:Another draw. Two trumpets, no winner.|A draw. Two trumpets, no winner.} #sprecher:botElias #stimmung:laechelt
- else:
    Then I'll play for the pigeons. #sprecher:botElias #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_elias_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Ida

=== bot_juna ===
{
- spieltBotJuna: -> bot_juna_nachher
- not getroffenBotJuna: -> bot_juna_erst
- else: -> bot_juna_wieder
}

=== bot_juna_erst ===
~ getroffenBotJuna = true
A girl is leafing through an old chess book so fast it's as if she already knows the pages. #sprecher:erzaehler
Ida. I read the old books, the ones with the sidelines. #sprecher:botJuna #stimmung:laechelt
Coach Maier up on the high plateau taught me. He says I play too fast for my age. #sprecher:botJuna #stimmung:laechelt
I have no preferences. I play what's in the old books, even what nobody plays anymore. #sprecher:botJuna #stimmung:laechelt
-> bot_juna_rat ->
-> bot_juna_angebot

=== bot_juna_wieder ===
I found a new old book. Shall we play from it? #sprecher:botJuna #stimmung:laechelt
{siegeHerausfordererJuna == 0: -> bot_juna_rat ->}
-> bot_juna_angebot

=== bot_juna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She knows the books, but not every position from real life. Leave the theory, and she has to think for herself. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    So young and already as well read as the scholars in the British Museum's reading room. Play something rare, her books end somewhere. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She knows lines you've never heard of. Play solid basic moves and learn from every game. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_juna_angebot ===
+ [“Let's play.”]
    -> bot_juna_partie
+ [“Not now.”]
    Then I'll keep reading. #sprecher:botJuna #stimmung:neutral
    -> END

=== bot_juna_partie ===
~ spieltBotJuna = true
~ ausgangHerausfordererJuna = ""
~ beginnePartie("herausforderer.juna")
-> END

=== bot_juna_nachher ===
~ spieltBotJuna = false
{
- ausgangHerausfordererJuna == "sieg":
    {
    - siegeHerausfordererJuna >= 3:
        Coach Maier will say I should read more slowly. Maybe he's right. #sprecher:botJuna #stimmung:laechelt
    - siegeHerausfordererJuna == 2:
        Another variation I don't know. I'll keep looking. #sprecher:botJuna #stimmung:ueberrascht
    - else:
        I didn't know that line. I'll look it up. #sprecher:botJuna #stimmung:ueberrascht
    }
- ausgangHerausfordererJuna == "niederlage":
    {
    - partienHerausfordererJuna >= siegeHerausfordererJuna + remisHerausfordererJuna + 2:
        Page forty-one again. The book is right. #sprecher:botJuna #stimmung:lacht
    - else:
        Page forty-one. Exactly like that. #sprecher:botJuna #stimmung:lacht
    }
- ausgangHerausfordererJuna == "remis":
    {remisHerausfordererJuna >= 2:Another draw. Just like in the footnote.|A draw. Just like in the footnote.} #sprecher:botJuna #stimmung:laechelt
- else:
    Then I'll keep reading. #sprecher:botJuna #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_juna_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Amaya

=== bot_amaya ===
{
- spieltBotAmaya: -> bot_amaya_nachher
- not getroffenBotAmaya: -> bot_amaya_erst
- else: -> bot_amaya_wieder
}

=== bot_amaya_erst ===
~ getroffenBotAmaya = true
A woman with long loose red hair and a purple top tucks a strand back and smiles kindly. #sprecher:erzaehler
Amaya, stationmaster here. The train comes when it comes. I've got time. #sprecher:botAmaya #stimmung:laechelt
At the board I defend without haste. Every piece protected, every pawn in its place, like the switches. #sprecher:botAmaya #stimmung:laechelt
Whoever wants to beat me needs a plan of twenty moves. Most people leave before then. #sprecher:botAmaya #stimmung:laechelt
-> bot_amaya_rat ->
-> bot_amaya_angebot

=== bot_amaya_wieder ===
No train in sight yet. A game? #sprecher:botAmaya #stimmung:laechelt
{siegeHerausfordererAmaya == 0: -> bot_amaya_rat ->}
-> bot_amaya_angebot

=== bot_amaya_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    She waits like a station in the desert. Bring your pieces into position and roll in slowly. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A stationmaster, calm as the stagecoach stations. You need a long plan, quick attacks bounce off her. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Her defense stands like rails set in rock. Play patiently and don't hope for quick mistakes. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_amaya_angebot ===
+ [“Let's play.”]
    -> bot_amaya_partie
+ [“Not now.”]
    Have a good trip. #sprecher:botAmaya #stimmung:neutral
    -> END

=== bot_amaya_partie ===
~ spieltBotAmaya = true
~ ausgangHerausfordererAmaya = ""
~ beginnePartie("herausforderer.amaya")
-> END

=== bot_amaya_nachher ===
~ spieltBotAmaya = false
{
- ausgangHerausfordererAmaya == "sieg":
    {
    - siegeHerausfordererAmaya >= 3:
        I'll give you a place in the timetable. Right at the top. #sprecher:botAmaya #stimmung:laechelt
    - siegeHerausfordererAmaya == 2:
        Another twenty-move plan. You don't leave early. #sprecher:botAmaya #stimmung:ueberrascht
    - else:
        A plan of twenty moves. Hats off. #sprecher:botAmaya #stimmung:ueberrascht
    }
- ausgangHerausfordererAmaya == "niederlage":
    {
    - partienHerausfordererAmaya >= siegeHerausfordererAmaya + remisHerausfordererAmaya + 2:
        On time again. The timetable holds. #sprecher:botAmaya #stimmung:lacht
    - else:
        Arrived on time. End of the line. #sprecher:botAmaya #stimmung:lacht
    }
- ausgangHerausfordererAmaya == "remis":
    {remisHerausfordererAmaya >= 2:Another draw. Both trains in the station.|A draw. Both trains in the station.} #sprecher:botAmaya #stimmung:laechelt
- else:
    Have a good trip. #sprecher:botAmaya #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_amaya_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Frau Sommer

=== bot_frau_sommer ===
{
- spieltBotFrauSommer: -> bot_frau_sommer_nachher
- not getroffenBotFrauSommer: -> bot_frau_sommer_erst
- else: -> bot_frau_sommer_wieder
}

=== bot_frau_sommer_erst ===
~ getroffenBotFrauSommer = true
A woman in a blue blouse is stretching and knocking the dust off her shoes. #sprecher:erzaehler
Sommer. I run to the canyon and back every day. #sprecher:botFrauSommer #stimmung:laechelt
At the board I save time too. Castling? Costs a move. Most of the time my king stays in the center and runs along. #sprecher:botFrauSommer #stimmung:laechelt
Mostly I'm faster. Sometimes not. Defne from the gas station works out for me afterward where. #sprecher:botFrauSommer #stimmung:laechelt
-> bot_frau_sommer_rat ->
-> bot_frau_sommer_angebot

=== bot_frau_sommer_wieder ===
New personal best! Shall we play a quick one? #sprecher:botFrauSommer #stimmung:laechelt
{siegeHerausfordererFrauSommer == 0: -> bot_frau_sommer_rat ->}
-> bot_frau_sommer_angebot

=== bot_frau_sommer_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Her king stands in the center like someone strolling across the market square. Open the lines, and it gets uncomfortable for it. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    She runs the way the messengers ran in my day, always straight ahead. Castle early and then open the lines to her king. #sprecher:ambrose #stimmung:nachdenklich
- else:
    She's faster than you, and her attack comes before yours. Secure your king first, then we'll talk about hers. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_sommer_angebot ===
+ [“Let's play.”]
    -> bot_frau_sommer_partie
+ [“Not now.”]
    Then I'll keep running. #sprecher:botFrauSommer #stimmung:neutral
    -> END

=== bot_frau_sommer_partie ===
~ spieltBotFrauSommer = true
~ ausgangHerausfordererFrauSommer = ""
~ beginnePartie("herausforderer.frauSommer")
-> END

=== bot_frau_sommer_nachher ===
~ spieltBotFrauSommer = false
{
- ausgangHerausfordererFrauSommer == "sieg":
    {
    - siegeHerausfordererFrauSommer >= 3:
        Maybe I'll castle after all. Defne will do the math for me. #sprecher:botFrauSommer #stimmung:laechelt
    - siegeHerausfordererFrauSommer == 2:
        Too slow again. My king needs training. #sprecher:botFrauSommer #stimmung:ueberrascht
    - else:
        This time I was too slow. So was the king. #sprecher:botFrauSommer #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauSommer == "niederlage":
    {
    - partienHerausfordererFrauSommer >= siegeHerausfordererFrauSommer + remisHerausfordererFrauSommer + 2:
        First again! The king is running well today. #sprecher:botFrauSommer #stimmung:lacht
    - else:
        First across the line! #sprecher:botFrauSommer #stimmung:lacht
    }
- ausgangHerausfordererFrauSommer == "remis":
    {remisHerausfordererFrauSommer >= 2:Another draw. Neck and neck.|A draw. Neck and neck.} #sprecher:botFrauSommer #stimmung:laechelt
- else:
    Then I'll keep running. #sprecher:botFrauSommer #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_frau_sommer_partie
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Herr Lorenz

=== bot_herr_lorenz ===
{
- spieltBotHerrLorenz: -> bot_herr_lorenz_nachher
- not getroffenBotHerrLorenz: -> bot_herr_lorenz_erst
- else: -> bot_herr_lorenz_wieder
}

=== bot_herr_lorenz_erst ===
~ getroffenBotHerrLorenz = true
An old man with a white beard looks around searchingly, as if looking for cracks. #sprecher:erzaehler
Lorenz. Levee keeper. I check that everything holds. #sprecher:botHerrLorenz #stimmung:laechelt
Same at the board. Every piece safe, every pawn protected. One hole in the levee, and the sea is in. #sprecher:botHerrLorenz #stimmung:laechelt
Nothing happens on its own with me. Whoever wants to win has to shake my calm. Nobody's managed that in a long time. #sprecher:botHerrLorenz #stimmung:laechelt
-> bot_herr_lorenz_rat ->
-> bot_herr_lorenz_angebot

=== bot_herr_lorenz_wieder ===
Everything's holding. Want to test it? #sprecher:botHerrLorenz #stimmung:laechelt
{siegeHerausfordererHerrLorenz == 0: -> bot_herr_lorenz_rat ->}
-> bot_herr_lorenz_angebot

=== bot_herr_lorenz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    He holds his levee, but he never builds a new one. Attack in one spot and then in a second. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    A dike reeve, like the ones who kept watch on the North Sea. He won't break on his own; stir things up and make two threats at once. #sprecher:ambrose #stimmung:nachdenklich
- else:
    His position holds like granite, and you don't have the tools to break it open yet. Play safe and watch how he plugs holes. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_lorenz_angebot ===
+ [“Let's play.”]
    -> bot_herr_lorenz_partie
+ [“Not now.”]
    Fine. I'll go take a look. #sprecher:botHerrLorenz #stimmung:neutral
    -> END

=== bot_herr_lorenz_partie ===
~ spieltBotHerrLorenz = true
~ ausgangHerausfordererHerrLorenz = ""
~ beginnePartie("herausforderer.herrLorenz")
-> END

=== bot_herr_lorenz_nachher ===
~ spieltBotHerrLorenz = false
{
- ausgangHerausfordererHerrLorenz == "sieg":
    {
    - siegeHerausfordererHerrLorenz >= 3:
        You shake my calm again and again. Nobody's managed that in a long time. #sprecher:botHerrLorenz #stimmung:laechelt
    - siegeHerausfordererHerrLorenz == 2:
        Another hole. I'll walk the levee again. #sprecher:botHerrLorenz #stimmung:ueberrascht
    - else:
        A hole. There was a hole, and I didn't see it. #sprecher:botHerrLorenz #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrLorenz == "niederlage":
    {
    - partienHerausfordererHerrLorenz >= siegeHerausfordererHerrLorenz + remisHerausfordererHerrLorenz + 2:
        Held again. The levee is old, but good. #sprecher:botHerrLorenz #stimmung:lacht
    - else:
        Held. As always. #sprecher:botHerrLorenz #stimmung:lacht
    }
- ausgangHerausfordererHerrLorenz == "remis":
    {remisHerausfordererHerrLorenz >= 2:Another draw. The levee holds, and so does the sea.|A draw. The levee holds, and so does the sea.} #sprecher:botHerrLorenz #stimmung:laechelt
- else:
    Fine. I'll go take a look. #sprecher:botHerrLorenz #stimmung:neutral
    -> END
}
+ [“One more.”]
    -> bot_herr_lorenz_partie
+ [“In a minute.”]
    -> END
