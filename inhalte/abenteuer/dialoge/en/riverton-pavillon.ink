// Ort: Pavillon im Park von Riverton, Slicks Parkclub (Akt 2). Figuren: Slick, Tamsin, Ray.
//
// Szenen der Story-Bibel (Abschnitt 11): 29 Die Bildschirmtische, Teil im Pavillon
// (akt2.bildschirmtische), 32 Aufgabenreihe (Runden riverton.reiheTamsin, riverton.reiheRay),
// 34 Zuschauen im Pavillon (Quest riverton.zuschauen, Runde riverton.slickBeobachten), 36
// Clubkampf (Begegnung riverton.clubkampf), 37 Sonntagabend, erster Teil (Pavillon geräumt).
// Einstiege wie in orte.json: slick, tamsin, ray; Gegenstände gedenktafel, limonadenglas.
// Die Quest riverton.parkclub wartet auf den Knoten „slick“; deshalb steht dort vor dem
// Verzweigen eine Zeile (gemeldet wird der Knoten, in dem die erste Zeile steht).
//
// Runde 11 (13.11.2026): an den Roman zu Akt 2 angeglichen (Kapitel 18, 19, 22), Klang nach
// 21_Klangplan.md (Akt 2).
//
// Variablen: reiheTamsinBestanden, reiheRayBestanden, slickBeobachtenBestanden,
// ausgangRivertonClubkampf und nadelRiverton setzt die Hülle (R42). clubkampfRivertonBesprochen
// (Wahrheitswert) öffnet den Wohnwagen (orte.json, wenn); clubkampfRivertonNadel (Zahl) merkt
// sich die zuletzt gewürdigte Nadel, damit eine bessere Nadel noch einmal gewürdigt wird.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)

// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR serieRivertonClubkampf = 0
VAR zuegeRivertonClubkampf = 0
VAR hatKarteFingerzeig = false
VAR angesprochen = false
VAR slickNiederlageGesehen = false
VAR odumMomentGesehen = false
VAR held = "Du"
VAR rivertonMontagGesehen = false
VAR wohnwagenSonntag = false
VAR rivertonMontagErlebt = false
VAR sonntagRivertonGesehen = false
VAR slickGetroffen = false
VAR tamsinGetroffen = false
VAR rayGetroffen = false
VAR zuschauenAngeboten = false
VAR slickAbschiedGesehen = false
VAR londonNachgespraechGesehen = false
VAR reiheTamsinBestanden = false
VAR reiheRayBestanden = false
VAR reiheRayFehlerfrei = false
VAR slickBeobachtenBestanden = false
VAR ausgangRivertonClubkampf = ""
// Pflichtpartie gegen Ray vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung riverton.rayPartie, Questschritt parkclub).
VAR ausgangRivertonRayPartie = ""
VAR siegeRivertonRayPartie = 0
VAR remisRivertonRayPartie = 0
VAR nadelRiverton = 0
VAR clubkampfRivertonBesprochen = false
VAR clubkampfRivertonNadel = 0
VAR odumGedenktafelGesehen = false
VAR limonadenglasGesehen = false
VAR tamsinZettelGegeben = false
VAR tamsinEliErzaehlt = false
VAR moldeGefuehlt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert slick_nach_revanche auf den Ausgang.
VAR revancheRiverton = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
// tageszeit setzt die App beim Ansprechen (regeln/ortstreue.ts).
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Slick

=== slick ===
{not amplatz: -> slick_unterwegs}
// Lektorat Akt 2 (17.11.2026): Nach dem Clubkampf passen Uhren, Formulare und ein Slick, der
// nebenbei gewinnt, nicht mehr (er hat eben verloren, am Montag sind die Steintische fort).
// Lektorat 19.11.2026: Vor dem ersten Treffen fällt sein Name nicht; direkt nach dem Clubkampf
// regnet es noch, keine Limonade im Moment des Siegs.
{
- not slickGetroffen or ausgangRivertonClubkampf == "niederlage":
    Under the roof it smells of wet wood and lemonade. #sprecher:erzaehler
- nadelRiverton > clubkampfRivertonNadel and not clubkampfRivertonBesprochen:
    The rain is still drumming on the pavilion roof. #sprecher:erzaehler
- nadelRiverton > clubkampfRivertonNadel or clubkampfRivertonBesprochen:
    A cool wind blows from the river through the railing. #sprecher:erzaehler
- else:
    {~Rain drums on the pavilion roof; somewhere a chess clock is clicking.|Slick pushes a piece without looking and wins anyway.|Under the roof it smells of wet wood and lemonade.|A cool wind blows from the river through the railing and leafs through the score sheets.} #sprecher:erzaehler
}
{
- not slickGetroffen: -> slick_erstes_treffen
- nadelRiverton > clubkampfRivertonNadel: -> slick_nach_sieg
- revancheRiverton: -> slick_nach_revanche
- clubkampfRivertonBesprochen and not rivertonMontagGesehen: -> slick_einladung
- clubkampfRivertonBesprochen: -> slick_alltag
- not (reiheTamsinBestanden and reiheRayBestanden): -> slick_reihe_offen
- nadelRiverton == 0 and not rayPartieGeschafft(): -> slick_ray_partie_offen
- nadelRiverton == 0 and ausgangRivertonClubkampf == "niederlage": -> slick_nach_niederlage
- else: -> slick_clubkampf
}

=== slick_erstes_treffen ===
// Kapitel 18: Slick redet schnell und verstummt bei Mr. Odum (Stille S29: die Trompete setzt aus).
~ slickGetroffen = true
Stone tables with boards set into them, worn smooth by a great many hands. #sprecher:erzaehler
{angesprochen:A guy with a courier bag comes over, already talking before he gets there:|In the middle of the pavilion stands a guy with a courier bag, talking without taking a breath.} #sprecher:erzaehler #schwenk:slick
Two attacks, one move. That's called a fork, and I eat with it. #sprecher:slick #stimmung:froh #brett:bauerngabel.1
Shame about your rook. #sprecher:slick #stimmung:froh
{angesprochen:He grins at you.|Then he really looks at you.} #sprecher:erzaehler
Customers! #sprecher:slick #stimmung:lacht
Slick. Marcus, really, but nobody calls me that. #sprecher:slick #stimmung:laechelt
Not even my mother. #sprecher:slick #stimmung:laechelt
* [“We're from Maple Falls.”]
* [Point to the pins]
- Maple Falls! Two pins, look at that. #sprecher:slick #stimmung:laechelt
Delgado's and old Okafor's. #sprecher:slick #stimmung:laechelt
Okafor once made me wait forty moves. Forty. #sprecher:slick #stimmung:lacht
I got old doing it. #sprecher:slick #stimmung:lacht
This here is the park club. Since 1953. Mr. Odum ran it for forty years. #sprecher:slick #stimmung:nachdenklich #musik:aus
In the spring he handed it to me, and then he … #sprecher:slick #stimmung:nachdenklich #pause:2
Well. Me, then. #sprecher:slick #stimmung:bitter
* [“What's going to happen to the pavilion?”]
* [Look out at the lawn]
- The city council leased out the lawn. The pavilion too. #sprecher:slick #stimmung:bitter #musik:karte
It's supposed to become a training center. #sprecher:slick #stimmung:bitter
They let us keep the pavilion. Until Sunday. #sprecher:slick #stimmung:bitter
Sunday's the last game. Who's playing it? #sprecher:tamsin #stimmung:nachdenklich #schwenk:tamsin
Who do you think. If it's ending, then with guests. #sprecher:slick #stimmung:laechelt #schwenk:held
Before that, Tamsin and Ray will quiz you. #sprecher:slick #stimmung:laechelt
Ambrose isn't standing next to you. He stands at the edge of the pavilion, where the roof ends, looking out at the tables. #sprecher:erzaehler #geist:ambrose #gehe:ambrose>24,10
-> END

=== slick_reihe_offen ===
{not reiheTamsinBestanden:
    Tamsin first, then Ray. Tamsin counts the seconds, Ray counts the bus stops. #sprecher:slick #stimmung:laechelt
- else:
    You got through Tamsin. Now Ray. #sprecher:slick #stimmung:laechelt
    He's slow, but he catches everyone. #sprecher:slick #stimmung:laechelt
}
-> END

=== slick_clubkampf ===
// Kapitel 22: Sonntag, Regen auf Blech, alle sind gekommen. Slick redet nicht. Die Zeit wählt
// {held} im Spiel; die Wahl hier ist die Antwort im Gespräch (lang ist die ehrliche Fassung).
// Momente in der Partie stehen in begegnungen.json (riverton.clubkampf). Musik riverton.clubkampf.
// Gutachten K2.9: erst die Frage, dann der Sonntag.
Sunday's the last game. Are you ready? #sprecher:slick #stimmung:nachdenklich
* [“I'm ready.”]
* [“Not yet.”]
    There's still time until Sunday. Not much. #sprecher:slick #stimmung:nachdenklich
    -> END
// Spieltest Akt 2 (8.12.2026, Bündel A): Der Sonntag stellt die Uhr einmal auf den nächsten Tag,
// nach einer abgebrochenen Partie läuft der Knoten wieder, ohne noch einen Tag zu springen.
- {sonntagRivertonGesehen:
    The rain drums so loudly on the tin roof that you have to shout. #sprecher:erzaehler #musik:riverton.clubkampf #gehe:popsPavillon>14,20>nebenbei;harlanPavillon>11,20>nebenbei;albescuPavillon>15,20>nebenbei
- else:
    ~ sonntagRivertonGesehen = true
    On Sunday it really pours. It drums so loudly on the tin roof that you have to shout. #sprecher:erzaehler #musik:riverton.clubkampf #gehe:popsPavillon>14,20>nebenbei;harlanPavillon>11,20>nebenbei;albescuPavillon>15,20>nebenbei #uhr:14+1 #szenenbild:brueckeSonntagRegen
}
Everyone came anyway. Pops, Mr. Harlan and Mrs. Albescu stand at the railing, coats wet, watching. #sprecher:erzaehler #schwenk:13,20 #szenenbild:aus
Slick waits between the stone tables and the big floor board. The courier bag still hangs from his shoulder, but he doesn't touch it. #sprecher:erzaehler #schwenk:slick
He hardly talks. #sprecher:erzaehler
Blitz? Three minutes. #sprecher:slick #stimmung:laechelt
The way it should be. #sprecher:slick #stimmung:laechelt
Haste is his horse. Don't climb on with him. #sprecher:ambrose #stimmung:nachdenklich
* [“Forty-five minutes.”]
    At the railing, Pops and Mr. Harlan mutter. Tamsin rolls her eyes. #sprecher:erzaehler #schwenk:harlanPavillon
    Slick grins, crooked, with one corner of his mouth. #sprecher:erzaehler #schwenk:slick
    Okafor's spoiled you. #sprecher:slick #stimmung:lacht
    Fine. Long, then. #sprecher:slick #stimmung:laechelt
    Something of this ought to last, after all. #sprecher:slick #stimmung:laechelt
* [“Blitz. Three minutes.”]
    Brave. Or dumb. #sprecher:slick #stimmung:froh
    We'll find out. #sprecher:slick #stimmung:froh
- He leans forward, and for a moment he's the Slick from the first day again. #sprecher:erzaehler
This is the last table with real pieces. If you lose, you lose to Riverton. #sprecher:slick #stimmung:nachdenklich
~ beginnePartie("riverton.clubkampf")
-> END

// Gutachten K2.10: Mr. Odums Satz als geführter Moment, mit der stehenden Hand (Partiemoment
// schachGegeben in begegnungen.json).
=== clubkampf_odum ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{odumMomentGesehen: -> END}
~ odumMomentGesehen = true
Slick's hand stops in midair, above the board. #sprecher:erzaehler #pause:2
Mr. Odum always said it. Marcus, you run forward, and behind you the house is burning. #sprecher:slick #stimmung:nachdenklich
Every time. Fourteen years. #sprecher:slick #stimmung:nachdenklich
-> END

=== slick_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieRivertonClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
// Lektorat 19.11.2026: Der Applaus gehört zum Sonntag, nicht zu jedem späteren Ansprechen.
{not slickNiederlageGesehen: At the railing they applaud. He was their man. #sprecher:erzaehler}
~ slickNiederlageGesehen = true
{
- serieRivertonClubkampf >= 3:
    You don't give up. I like that, even when I win. #sprecher:slick #stimmung:laechelt
- zuegeRivertonClubkampf < 15:
    I usually only win that fast at blitz. #sprecher:slick #stimmung:laechelt
- serieRivertonClubkampf == 2:
    Me again. I don't write it down, I just tell everybody. #sprecher:slick #stimmung:laechelt
- else:
    Well fought. But Riverton stays with me. #sprecher:slick #stimmung:laechelt
}
Once more, while the pavilion's still here? #sprecher:slick #stimmung:laechelt
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{ambroseDa():
    {
    - serieRivertonClubkampf >= 3:
        {hatKarteFingerzeig:A card helps against hurry. Play the Pointer, and look at the piece before you move.|A rule helps against hurry. Keep your hand in your lap until you know the move.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeRivertonClubkampf < 15:
        That was his rhythm. Next time you set it. #sprecher:ambrose #stimmung:nachdenklich
    - serieRivertonClubkampf == 2:
        Did you hear how much he talks? Someone who talks that much doesn't want you to think. #sprecher:ambrose #stimmung:nachdenklich
        Let him talk, and think. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        He plays fast so that you'll play fast. Play slowly, and he's left alone with his hurry. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [“Once more.”]
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [“Not now.”]
    -> END

=== slick_nach_sieg ===
~ revancheRiverton = false
// Kapitel 22: Slick nimmt den König in die Hand; Applaus wie Regen, dann die Fanfare; die Nadel
// als grünes Achteck mit Uhr; „Lang spielen. Ich.“
~ clubkampfRivertonNadel = nadelRiverton
{clubkampfRivertonBesprochen:
    A better pin, won under the bridge. The stairs count just the same. #sprecher:slick #stimmung:froh
    -> END
}
~ clubkampfRivertonBesprochen = true
{ausgangRivertonClubkampf == "remis":
    A draw. That's fair. #sprecher:slick #stimmung:laechelt
    We both knew it. #sprecher:slick #stimmung:laechelt
- else:
    Slick doesn't tip over his king. He picks it up and looks at it. #sprecher:erzaehler #musik:aus #pause:2
}
That was the last game in this pavilion. Good thing it was a real one. #sprecher:slick #stimmung:ernst
A round of applause for Maple Falls! Come on! #sprecher:slick #stimmung:lacht #klang:applaus_regen
Admission was free, so clap! #sprecher:slick #stimmung:lacht
They clap. It sounds like more rain. #sprecher:erzaehler #klang:fanfare.riverton
He fastens the pin to your jacket, a little octagon of green tin with a clock on it, and holds you by the shoulder for a moment. #sprecher:erzaehler
Hardly talked. Me. #sprecher:slick #stimmung:laechelt
Who'd have thought. #sprecher:slick #stimmung:laechelt
-> slick_einladung

=== slick_alltag ===
// Kapitel 22: Montag im Pavillon (Stille S33: nur der Konzernton, wo vorher die Uhren klopften).
// Nach dem Abschied sitzt Slick draußen am Brunnen (tagesablaeufe.json, 24.12.2026): dort gilt slick_unterwegs.
// Den Montag gibt es einmal; danach sitzt Slick auf der Treppe (Lektorat mittel-1, 19.11.2026: nach
// einer verlorenen Revanche spielte er den Montag noch einmal).
{rivertonMontagGesehen:
    Slick nods at you. The stone slab with the hollow is already in his courier bag. #sprecher:erzaehler
    My trailer's down by the river. The door's open, come in if you like. #sprecher:slick #stimmung:laechelt
    -> slick_alltag_wahl
}
-> slick_alltag_wahl

// Befund des Autors (1.1.2027): Nach dem Sieg kam gleich die Bildfolge, und der Pavillon war umgebaut. Jetzt lädt
// Slick erst in seinen Wohnwagen ein; dort vergeht der Abend (riverton-wohnwagen.sonntag), dann kommt die Nachricht
// vom Umbau, und alle gehen zusammen hinüber. Der „Montag“ in den Variablen heißt nur noch so (alte Spielstände).
=== slick_einladung ===
Slick folds the chess clocks shut, one after another, and stacks them in a box. #sprecher:erzaehler #schwenk:slick
Tomorrow they start remodeling. I'm not sitting around here till then. I've got a trailer down by the river. #sprecher:slick #stimmung:ernst
Come along. We're not done playing tonight. #sprecher:slick #stimmung:laechelt
+ [“We're coming.”]
    You run through the rain, down to the river. Slick runs ahead, the courier bag over his head. #sprecher:erzaehler #schwenk:slick
    ~ wohnwagenSonntag = true
    ~ reise("riverton.wohnwagen", "wohnwagenAusgang")
    -> END
+ [“In a minute.”]
    Don't keep me waiting. I'm no good at waiting. #sprecher:slick #stimmung:laechelt
    -> END

=== montag ===
// Eingang des Pavillons nach dem Schnitt (orte.json `eingang`, wenn rivertonMontagGesehen und
// nicht rivertonMontagErlebt): die Bildschirmtische, Slick mit der Steinplatte. Nach einer Revanche
// öffnet die App den Dialog wieder: dann gleich zu Slick.
{rivertonMontagErlebt: -> slick}
~ rivertonMontagErlebt = true
There are screen tables in the pavilion. Six of them, three on each side, white. #sprecher:erzaehler #szenenbild:aus #musik:konzern.flaeche #gehe:held>14,13>nebenbei #schwenk:4,12
Perfect Move crates stand along the edge. #sprecher:erzaehler #schwenk:4,18
The stone tables are gone. #sprecher:erzaehler #pause:2 #schwenk:held
Behind the crates one stone slab is still leaning, the one with the hollow. Slick pulls it out and slides it into the courier bag. Without the talking he looks younger. #sprecher:erzaehler #schwenk:slick
I'm taking this one. Nobody here will notice. #sprecher:slick #stimmung:laechelt
* [Wait]
- He pulls the strap tight. #sprecher:erzaehler #schwenk:held
Then we'll just play on the stairs under the old stone bridge. You've got a roof there. #sprecher:slick #stimmung:laechelt
Come back over to my place. There's something I have to pack. #sprecher:slick #stimmung:laechelt
-> slick_alltag_wahl

=== slick_alltag_wahl ===
+ {nadelRiverton < 3} [“A rematch for a better pin?”]
    ~ revancheRiverton = true
    Under the bridge? Always. #sprecher:slick #stimmung:laechelt
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [“See you soon, Slick.”]
    -> END

// ---------------------------------------------------------------- Tamsin

=== tamsin ===
{
- not tamsinGetroffen: -> tamsin_erstes_treffen
- not reiheTamsinBestanden: -> tamsin_reihe
- not zuschauenAngeboten: -> tamsin_zuschauen
- not slickBeobachtenBestanden: -> tamsin_zuschauen_wieder
- else: -> tamsin_alltag
}

=== tamsin_erstes_treffen ===
~ tamsinGetroffen = true
{angesprochen:A girl gets up from the floor, takes her chess clock along and comes over to you, still counting backward out loud. Behind her, Slick makes a move.|On the floor, a chess clock beside her, a girl counts backward out loud while Slick makes a move.} #sprecher:erzaehler
Five, four, three, two – fork! See? #sprecher:tamsin #stimmung:froh #brett:damengabel
Don't think. Just look. I'm Tamsin. #sprecher:tamsin #stimmung:laechelt
-> tamsin_reihe

=== tamsin_reihe ===
My puzzles are knights pointing at two pieces at once. You find them before I get to zero. #sprecher:tamsin #stimmung:laechelt
+ [“Ready.”]
    ~ beginneAufgaben("riverton.reiheTamsin")
    -> END
+ [“In a sec.”]
    I'll count to a thousand in the meantime. Backward. #sprecher:tamsin #stimmung:lacht
    -> END

=== tamsin_zuschauen ===
// Kapitel 19: Zuschauen bei Slick gegen Ray; Tamsins Zettel mit Slicks Eröffnungen.
~ zuschauenAngeboten = true
// Quests verfehlen (20.11.2026): Im geräumten Pavillon (nach slickAbschiedGesehen) steht Tamsin noch,
// bis das Zuschauen bestanden ist; Slick und Ray sind fort, sie hat die Partie mitgeschrieben.
{slickAbschiedGesehen:
    I wrote down Slick and Ray before the screens came. The whole blitz game. #sprecher:tamsin #stimmung:froh
- else:
    Want to see something? I wrote down Slick and Ray playing blitz, move by move. #sprecher:tamsin #stimmung:laechelt
}
Don't watch the moves. Watch what Slick doesn't see. #sprecher:tamsin #stimmung:nachdenklich
+ [“I'll watch.”]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [“Not now.”]
    {
    - slickAbschiedGesehen:
        Okay. The note stays in my pocket. #sprecher:tamsin #stimmung:laechelt
    - clubkampfRivertonBesprochen:
        Okay. The two of them play anywhere there's a free step now. #sprecher:tamsin #stimmung:nachdenklich
    - else:
        Okay. But don't miss it. #sprecher:tamsin #stimmung:nachdenklich
        Those two won't be playing here much longer. #sprecher:tamsin #stimmung:nachdenklich
    }
    -> END

=== tamsin_zuschauen_wieder ===
{slickAbschiedGesehen:The note with Slick and Ray? Want to see it?|My note with Slick and Ray? Want to see it?} #sprecher:tamsin #stimmung:laechelt
+ [“Yes.”]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [“Not now.”]
    -> END

=== tamsin_alltag ===
{not tamsinZettelGegeben: -> tamsin_zettel}
{nadelRiverton == 0 and not tamsinEliErzaehlt: -> tamsin_eli}
{~Five minutes is enough for any game. Almost any.|He only looks forward. Every time!|The screen tables don't count out loud. Boring.} #sprecher:tamsin #stimmung:laechelt
-> END

=== tamsin_zettel ===
~ tamsinZettelGegeben = true
// Gutachten K2.15: Die Entdeckung gehört dem Helden; Tamsin sagt nur die zwei Sätze.
He only looks forward. #sprecher:tamsin #stimmung:nachdenklich #pause
Never back. #sprecher:tamsin #stimmung:nachdenklich
She writes something on a slip of paper and pushes it over to you: “Scotch. Always. And the Evans when he's in a good mood.” #sprecher:erzaehler
You didn't get that from me. #sprecher:tamsin #stimmung:laechelt
-> END

=== tamsin_eli ===
// Kapitel 19, Schluss: Eli am Bildschirmtisch in der Dämmerung.
~ tamsinEliErzaehlt = true
{tageszeit == "morgen" or tageszeit == "tag":
    Will you copy today's games with me? Otherwise Slick throws the notebook away when it's full. #sprecher:tamsin #stimmung:nachdenklich
    You lean on the railing and copy move after move. Tamsin counts, from memory, the seconds Slick took for every move. #sprecher:erzaehler #uhr:abend
}
{londonNachgespraechGesehen:Outside it's long since dark.|Outside it's getting dark.} The six tables keep glowing, white and patient. A boy sits at one of them, alone. #sprecher:erzaehler #musik:konzern.flaeche #uhr:abend
That's Eli. He used to come here. #sprecher:tamsin #stimmung:nachdenklich
He doesn't like to talk. #sprecher:tamsin #stimmung:nachdenklich
She shrugs, but she doesn't look away. #sprecher:erzaehler
The table doesn't talk either. Maybe that's why. #sprecher:tamsin #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Ray

=== ray ===
{
- not rayGetroffen: -> ray_erstes_treffen
- not reiheTamsinBestanden: -> ray_erst_tamsin
- not reiheRayBestanden: -> ray_reihe
- nadelRiverton == 0 and not rayPartieGeschafft(): -> ray_partie
- else: -> ray_alltag
}

=== ray_erstes_treffen ===
~ rayGetroffen = true
{angesprochen:An elderly man in his best brown felt hat comes up to you.|An elderly man in his best brown felt hat waits in the pavilion, as if he kept a timetable.} #sprecher:erzaehler #schwenk:ray
Ray. Drove a bus for thirty years, played here for sixty, both on a schedule. #sprecher:ray #stimmung:laechelt
{reiheTamsinBestanden: -> ray_reihe}
-> ray_erst_tamsin

=== ray_erst_tamsin ===
Tamsin first, then me. A bus serves its stops in order too. #sprecher:ray #stimmung:laechelt
-> END

=== ray_reihe ===
// Kapitel 19: die Mulde im Stein (Neu gegenüber der Story-Bibel); kehrt in Kapitel 22 wieder.
Two stops, one bus. The opponent can only get off at one. #sprecher:ray #stimmung:laechelt
So you drive to the other. #sprecher:ray #stimmung:laechelt
{not moldeGefuehlt: -> ray_mulde}
-> ray_reihe_wahl

=== ray_mulde ===
~ moldeGefuehlt = true
He walks over to the stone table and lays his big hand on the stone. #sprecher:erzaehler #gehe:ray>18,9;held>20,10
This is where I lost to Odum in sixty-nine. And seventy-two. #sprecher:ray #stimmung:laechelt
And every year after. The stone is thinner here than over there – feel it. #sprecher:ray #stimmung:laechelt
* [Put your hand on the stone]
* [Nod]
    You nod. Then you put your hand down after all. #sprecher:erzaehler
- It's true. A shallow hollow where hands have rested for sixty years. #sprecher:erzaehler #pause:2
A fork is a move that delivers two letters at once. #sprecher:ambrose #stimmung:laechelt
Ambrose says it kindly. But between two sentences he looks away, out over the railing. #sprecher:erzaehler
-> ray_reihe_wahl

=== ray_reihe_wahl ===
+ [“Show me.”]
    ~ beginneAufgaben("riverton.reiheRay")
    -> END
+ [“In a moment.”]
    I'll wait. I'm used to waiting. #sprecher:ray #stimmung:laechelt
    -> END

=== ray_alltag ===
// Lektorat Akt 2 (17.11.2026): „war unsere Endhaltestelle“ und der Weg nach Ironwood erst nach dem
// letzten Spiel; vorher steht der Pavillon noch, und von Ironwood war keine Rede.
{nadelRiverton > 0:
    {~The pavilion was our last stop. We'll see where the next one is.|Slick moves too fast. The old man told him so for fourteen years.|{slickAbschiedGesehen:If you're going to Ironwood: the bus stops at the highway. But the canal path is nicer.|The bus stops at the highway. But the canal path is nicer, wherever you're going.}} #sprecher:ray #stimmung:nachdenklich
- else:
    Slick moves too fast. The old man told him so for fourteen years. #sprecher:ray #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Gegenstände

// Partie gegen Ray bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function rayPartieGeschafft() ===
~ return siegeRivertonRayPartie + remisRivertonRayPartie > 0

=== slick_ray_partie_offen ===
You've got the puzzles. But Ray wants to see you at the board first. #sprecher:slick #stimmung:laechelt #schwenk:slick
Sixty years here. Whoever plays me plays him first. That's how it is. #sprecher:slick #stimmung:laechelt
Ray straightens his felt hat and nods to you. #sprecher:erzaehler #schwenk:ray
-> END

// Pflichtpartie gegen Ray (Auftrag des Autors, 14.12.2026), nach beiden Aufgabenreihen.
=== ray_partie ===
{ausgangRivertonRayPartie == "niederlage": -> ray_partie_wieder}
Ray sets his hat down next to the board, brim up. #sprecher:erzaehler #schwenk:ray
Puzzles are stops. A game is the whole line. #sprecher:ray #stimmung:laechelt
I drive slowly. But I always arrive. #sprecher:ray #stimmung:laechelt
* [“All aboard.”]
    Hop on. No tickets needed. #sprecher:ray #stimmung:laechelt
    ~ beginnePartie("riverton.rayPartie")
    -> END
* [“In a minute.”]
    There's always another bus. #sprecher:ray #stimmung:laechelt
    -> END

=== ray_partie_wieder ===
Another trip down the line? #sprecher:ray #stimmung:laechelt
* [“One more.”]
    ~ beginnePartie("riverton.rayPartie")
    -> END
* [“Later.”]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== ray_partie_danach ===
{ausgangRivertonRayPartie:
- "sieg":
    Ray puts his hat back on and taps the brim. #sprecher:erzaehler #schwenk:ray
    End of the line. For me. A clean run. #sprecher:ray #stimmung:froh
    Now Slick. He's over there, pretending he wasn't watching. #sprecher:ray #stimmung:laechelt
    -> END
- "remis":
    A draw. We both arrived, just not at each other. #sprecher:ray #stimmung:laechelt
    That's enough for Slick. He's over there, pretending he wasn't watching. #sprecher:ray #stimmung:laechelt
    -> END
- "niederlage":
    Ray knocks twice on the table, like on a bus door. #sprecher:erzaehler #schwenk:ray
    You got off too early. Two stops too early. #sprecher:ray #stimmung:nachdenklich
    I'm happy to drive the route again. #sprecher:ray #stimmung:laechelt
    * [“One more.”]
        ~ beginnePartie("riverton.rayPartie")
        -> END
    * [“Later.”]
        -> END
- else:
    -> ray
}

=== gedenktafel ===
{odumGedenktafelGesehen:
    The brass shines at the edges, where many hands have brushed over it. #sprecher:erzaehler
    -> END
}
~ odumGedenktafelGesehen = true
By the railing above the river stands a small plaque under a wooden roof, with a brass plate: “For Elias Odum, who showed generations of children the game of chess here.” #sprecher:erzaehler
{ambroseDa():
    A teacher who gets a plaque. That's more than most masters get. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== limonadenglas ===
{limonadenglasGesehen:
    The glass is full, the lemonade warm. Whoever loses drinks it anyway. #sprecher:erzaehler
    -> END
}
~ limonadenglasGesehen = true
A glass of lemonade stands on a little table by the railing, with three notes stuck to it: “Slick vs. Ray,” “Tamsin vs. Slick,” “Slick vs. everybody.” #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Ray, sonst wie bisher.
=== ray_reihe_danach ===
{not reiheRayBestanden: -> ray}
{reiheRayFehlerfrei:Every puzzle solved. Mr. Odum would have built you a can trophy.|Solved. Mr. Odum would have built you a can trophy.} #sprecher:ray #stimmung:laechelt
{rayPartieGeschafft():Slick's playing for the pin. He's already waiting for you.|Before Slick lets you at his board, you play me. A whole game, on schedule.} #sprecher:ray #stimmung:nachdenklich
{not rayPartieGeschafft() and nadelRiverton == 0: -> ray_partie}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Tamsin, dann weiter wie bisher.
=== tamsin_reihe_danach ===
{not reiheTamsinBestanden: -> tamsin}
You were faster than me. I was only at three hundred twelve. #sprecher:tamsin #stimmung:lacht
Ray has puzzles for you too. #sprecher:tamsin #stimmung:laechelt
-> tamsin

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden Tamsins Zettel (oder ein Satz, wenn er schon gegeben ist), sonst wie bisher.
=== zuschauen_danach ===
{not slickBeobachtenBestanden: -> tamsin}
{not tamsinZettelGegeben: -> tamsin_zettel}
Did you see? He only looks forward. #sprecher:tamsin #stimmung:nachdenklich
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht slick auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== slick_nach_revanche ===
~ revancheRiverton = false
{
- ausgangRivertonClubkampf == "sieg":
    A win, but no better pin. Under the bridge every win counts anyway. #sprecher:slick #stimmung:laechelt
- ausgangRivertonClubkampf == "remis":
    A draw. The stairs watched and said nothing – your pin stays. #sprecher:slick #stimmung:neutral
- ausgangRivertonClubkampf == "niederlage":
    Me today. Your pin stays where it is. #sprecher:slick #stimmung:laechelt
    Come back whenever you like. #sprecher:slick #stimmung:laechelt
- else:
    -> slick
}
+ {nadelRiverton < 3} [“Once more.”]
    ~ revancheRiverton = true
    ~ beginnePartie("riverton.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt slick zu manchen Stunden
// woanders hin (Bank am Brunnen, nachts Bahnhofshalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== slick_unterwegs ===
{ablauf == "nacht": In the station hall Slick sits on a bench, his backpack beside him on the floor, playing blitz against himself in his head.|Slick sits on a bench by the fountain, turning a lemonade can in his hand.} #sprecher:erzaehler
// Spieltest P6 Akt 2 (8.12.2026): Nach dem Clubkampf sagt er, wo es weitergeht.
{rivertonMontagGesehen:No pavilion, no games for now. Blitz is back on the stairs under the stone bridge.|{~Blitz later. Right now it's break time, even for me.|Even I have to catch my breath sometimes. Rarely, but it happens.}} #sprecher:slick #stimmung:lacht
-> END

// Zuschauer beim Clubkampf (Fund des Autors 8.12.2026): Pops, Harlan und Albescu stehen am Geländer,
// solange der Clubkampf aussteht (orte.json, riverton.popsPavillon und Geschwister).
=== zuschauer ===
{~“Shh. It's about to start.”|“We're only here to watch. You play.”|“We're keeping our fingers crossed.”} #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
