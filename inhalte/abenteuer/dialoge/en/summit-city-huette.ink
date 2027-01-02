// Ort: Hütte der Großmeisterin in Summit City (Akt 4, Club 8 „Endspielrunde in der Berghütte“):
// Kaminfeuer, leere Wände, nur ein Thermometer (Roman Kapitel 48). Figuren: Ward (Clubchefin), Kit und
// Haraldsen (Story-Bibel 27.2, Weltbeschreibung 5.10).
//
// Szenen der Bibel (Abschnitt 29): 84 Lektion Opposition (Buch Kapitel 8, Opposition und
// Schlüsselfelder), 85 Wards Erinnerung Hastings 1895 (Runde summitCity.erinnerungHastings,
// Quest gleichen Namens, Fragment 8), 86 Aufgabenreihen (Runden summitCity.reiheKit und
// summitCity.reiheHaraldsen), 87 Victor verliert (Buch Kapitel 12, Abschnitt 12.6, Kopf und
// Konzentration), 91 Clubkampf (Begegnung summitCity.clubkampf, Karten erlaubt). Nebenquest
// summitCity.studie (Balance, 15.11.2026, Regelwerk R8): Haraldsens Studie hält Ward eine Nacht wach.
// Einstiege wie in orte.json: ward, kit, haraldsen, pokal, kaminfeuer.
//
// Reihenfolge der Hauptquest summitCity.endspiel: Lektion, Kit, Haraldsen, Victors Niederlage,
// Bergstation (summit-city-bergstation.ink), Clubkampf. Variablen: reiheKitBestanden,
// reiheHaraldsenBestanden, erinnerungHastingsBestanden, ausgangSummitCityClubkampf und
// nadelSummitCity setzt die Hülle (R42); victorSeiteGegeben setzt summit-city-bergstation.ink;
// die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibKarte(kennung)
EXTERNAL setzeZustand(gegner, faktor, grund)

// Partie gegen Kit nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Haraldsen nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR zuegeDesertSpringsClubkampf = 0
VAR ausgangIronwoodClubkampf = ""
VAR serieSummitCityClubkampf = 0
VAR ausgangSummitCityHaraldsenPartie = ""
VAR siegeSummitCityHaraldsenPartie = 0
VAR ausgangSummitCityKitPartie = ""
VAR siegeSummitCityKitPartie = 0
VAR ausgangWegDesertSummitKoenigsrennen = ""
VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR held = "Du"
VAR wardBleibGesehen = false
// Drachenfest (summit-city-aussen.ink): Sol sitzt als solFest am Drachentisch, bis du dort warst
// und wieder mit Ward sprichst (Kartenwechsel, niemand verschwindet vor deinen Augen).
VAR drachenschuppeGefunden = false
VAR drachenfestVorbei = false
VAR wardLaurieGesagt = false
VAR clubkampfHeimwegGesehen = false
VAR fernpartieEndspielGesagt = false
VAR wardLektionGesehen = false
VAR reiheKitBestanden = false
VAR reiheHaraldsenBestanden = false
VAR erinnerungHastingsBestanden = false
VAR erinnerungHastingsBesprochen = false
VAR victorKriseGesehen = false
VAR brueckeWardGesehen = false
VAR victorSeiteGegeben = false
VAR ausgangSummitCityClubkampf = ""
VAR endeSummitCityClubkampf = ""
VAR zuegeSummitCityClubkampf = 0
// Below this many moves a game against Ward is short (like KURZE_PARTIE in the attic).
CONST KURZE_WARDPARTIE = 20
VAR nadelSummitCity = 0
VAR clubkampfSummitCityNadel = 0
VAR kitGetroffen = false
VAR haraldsenGetroffen = false
VAR studieAngeboten = false
VAR studieDabei = false
VAR wardStudieGesehen = false
VAR wardMuede = false
// Eingang der Hütte (19.11.2026): die Hütte beim ersten Betreten, nicht erst im Gespräch mit Ward.
VAR huetteBetreten = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Lernkarten aus den Lektionen (kit_karte, haraldsen_karte, ward_nach_erinnerung); die hatKarte…
// setzt die Hülle aus dem Besitz, wer eine Karte schon hat, bekommt keine zweite.
VAR lernkarteEndspielkompass = false
VAR lernkarteTurmregel = false
VAR lernkartePhasenblick = false
VAR hatKarteEndspielkompass = false
VAR hatKarteEndspielfibel = false
VAR hatKartePhasenblick = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert ward_nach_revanche auf den Ausgang.
VAR revancheSummitCity = false
// Karte unter dem Helden (die App setzt sie, regeln/dialogvariablen.ts): Ward sitzt abends und
// nachts auf der Parkbank in Summit City (Tagesablauf), tagsüber im Sessel in der Hütte.
VAR hierKarte = ""
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12

// ---------------------------------------------------------------- Eingang

// Beim ersten Betreten (orte.json, Feld „eingang“), nicht erst beim Gespräch mit Ward.
=== eingang ===
~ huetteBetreten = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 1): Wände hell und nicht kahl (Regale, Thermometer, Fenster).
The hut is built of light wood; a fire crackles in the fireplace. #sprecher:erzaehler #schwenk:sc7Kamin
In the armchair by the fire a woman sits reading. She doesn't look up. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ward

=== ward ===
{not amplatz: -> ward_unterwegs}
{drachenschuppeGefunden and not drachenfestVorbei:
    ~ drachenfestVorbei = true
}
{
- not wardLektionGesehen: -> ward_lektion
- nadelSummitCity > clubkampfSummitCityNadel: -> ward_nach_sieg
- revancheSummitCity: -> ward_nach_revanche
- erinnerungHastingsBestanden and not erinnerungHastingsBesprochen: -> ward_nach_erinnerung
- not (reiheKitBestanden and reiheHaraldsenBestanden and siegeSummitCityKitPartie > 0 and siegeSummitCityHaraldsenPartie > 0): -> ward_reihe_offen
- not fernpartieEndspielGesagt: -> abend_fernpartie
- not wardBleibGesehen: -> ward_bleib
- not brueckeWardGesehen: -> ward_woche
- not victorKriseGesehen: -> victor_krise
- not victorSeiteGegeben: -> ward_victor_fort
- studieDabei and nadelSummitCity == 0: -> ward_studie
- nadelSummitCity == 0 and ausgangSummitCityClubkampf == "niederlage": -> ward_nach_niederlage
- nadelSummitCity == 0: -> ward_clubkampf
- else: -> ward_alltag
}

=== ward_lektion ===
~ wardLektionGesehen = true
{
- hierKarte == "summitCity.huette":
    Eleanor Ward sits in the armchair by the fire and finishes the paragraph. Then she slips in a bookmark. #sprecher:erzaehler
- else:
    Eleanor Ward sits on the park bench, a pocket chess set on her knees. She plays the position to the end, then looks up. #sprecher:erzaehler
}
She studies you the way one studies a position. #sprecher:erzaehler
Seven. #sprecher:ward #stimmung:neutral
* [“Yes.”]
// Rückblick (2.1.2027): Die Nadel gibt es auch für ein Remis; dann hat ihn niemand geschlagen.
- {ausgangIronwoodClubkampf == "remis":How did you hold Big Joe?|How did you beat Big Joe?} #sprecher:ward #stimmung:nachdenklich
* {ausgangIronwoodClubkampf != "remis"} [“Back rank. A knight sacrifice so the rook could get down there.”]
* {ausgangIronwoodClubkampf == "remis"} [“I guarded my back rank. Every single move.”]
- And the little Castillo girl? #sprecher:ward #stimmung:nachdenklich
* {zuegeDesertSpringsClubkampf > 0 and zuegeDesertSpringsClubkampf < 30} [“A bishop sacrifice that didn't work. After that it was over quickly.”]
    Quickly. Then you haven't seen what comes after. #sprecher:ward #stimmung:nachdenklich
* {not (zuegeDesertSpringsClubkampf > 0 and zuegeDesertSpringsClubkampf < 30)} [“A bishop sacrifice that didn't work. Then forty moves of endgame.”]
    Forty moves. Then you've already seen what it looks like. #sprecher:ward #stimmung:nachdenklich
- Come to the board. #sprecher:ward #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 2): das Brett auf dem Tisch ist voll aufgebaut; Ward räumt es erst ab.
She clears the board until three pieces are left. A white king, a white pawn, a black king, nothing else. #sprecher:erzaehler #musik:aus #geraeusch:aus
* [“That's all?”]
- That's all that's left if you play long enough. #sprecher:ward #stimmung:nachdenklich
The kings face each other, one square between them. Whoever is to move comes off worse – why? #sprecher:ward #stimmung:nachdenklich
* [“Because they have to give way. Then the other king gets past.”]
* [“I don't know.”]
    Honest is good. Look at who has to step aside first here. #sprecher:ward #stimmung:neutral
- Opposition. Whoever has to move first gives way. #sprecher:ward #stimmung:nachdenklich #brett:opposition
Like in life, sometimes. #sprecher:ward #stimmung:nachdenklich
An endgame is a truth. In the opening you can bluff, in the middlegame you can dazzle, but not here. #sprecher:ward #stimmung:nachdenklich
She plays the way I would have played at fifty. If I had lived to fifty. #sprecher:ambrose #stimmung:still
First Kit, then Haraldsen. Pawns, then rooks. #sprecher:ward #stimmung:neutral #musik:karte
Then we'll see. #sprecher:ward #stimmung:neutral
-> END

=== ward_reihe_offen ===
{reiheKitBestanden and not fernpartieEndspielGesagt: -> abend_fernpartie}
{
- not reiheKitBestanden:
    Kit first. Pawn endgames. #sprecher:ward #stimmung:nachdenklich
    If you can't do those, you don't need rooks. #sprecher:ward #stimmung:nachdenklich
- siegeSummitCityKitPartie == 0:
    Kit still wants a whole game against you. She's here in the hut. #sprecher:ward #stimmung:nachdenklich
- not reiheHaraldsenBestanden:
    Now Haraldsen. He explains rooks as if they were cable cars – listen anyway. #sprecher:ward #stimmung:neutral
- else:
    Haraldsen still wants a game with you, here in the hut. Only then do I play. #sprecher:ward #stimmung:neutral
}
+ {wardBleibGesehen and not erinnerungHastingsBestanden} [“The notebook in the brown paper.”]
    -> ward_heft
+ [“See you tomorrow.”]
    -> END

// Kapitel 48, dritter Abend auf dem Weg hinunter: Die Fernpartie ist auch ein Endspiel.
=== abend_fernpartie ===
~ fernpartieEndspielGesagt = true
Enough for today. Again tomorrow, right after breakfast. #sprecher:ward #stimmung:neutral
In the evening the lights come on down in the town. #sprecher:erzaehler #uhr:abend
* [“The correspondence game. That's an endgame too.”]
- A rook against two knights. And pawns. #sprecher:ambrose #stimmung:nachdenklich
I've stared at it for a hundred and sixty years. #sprecher:ambrose #stimmung:nachdenklich
* [“Can you win it?”]
- He doesn't answer right away. #sprecher:erzaehler #pause:2
I don't know. I could attack. #sprecher:ambrose #stimmung:bitter
I could sacrifice. This I could never do. #sprecher:ambrose #stimmung:bitter
That's why you're learning it. Not me. #sprecher:ambrose #stimmung:still
-> END

=== ward_victor_fort ===
// Lektorat 27.11.2026: feste Pronomen für {rivale} (Story-Bibel 5.2a).
{rivale} isn't back yet. You know where {rv_er} ran off to. #sprecher:ward #stimmung:neutral
We won't play without {rv_ihn}. I want {rv_ihn} to watch. #sprecher:ward #stimmung:nachdenklich
-> END

=== ward_clubkampf ===
{not wardLaurieGesagt: -> ward_laurie}
You don't have to win. A draw is enough for the pin. #sprecher:ward #stimmung:nachdenklich
I simplify. I trade whatever can be traded. #sprecher:ward #stimmung:nachdenklich
Most people want to win in the middlegame, because they fear the end. #sprecher:ward #stimmung:nachdenklich
{wardMuede:
    I've hardly slept since Haraldsen's study. That's no reason to play worse. #sprecher:ward #stimmung:neutral
    But perhaps it will become one. #sprecher:ward #stimmung:neutral
}
What do you want? #sprecher:ward #stimmung:nachdenklich
+ [“The end.”]
    She nods. Nothing more. #sprecher:erzaehler
    ~ wardMuede = false
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [“Not yet.”]
    The fire will burn a while longer. #sprecher:ward #stimmung:neutral
    -> END

// Kapitel 52, vor der Partie: Mama kommt zum ersten Mal den Pfad herauf.
=== ward_laurie ===
~ wardLaurieGesagt = true
Not today. Get some sleep. You don't play for a pin when you're tired. #sprecher:ward #stimmung:neutral
The next morning Mom comes up the path. It's the first time she's been up here. #sprecher:erzaehler #uhr:morgen+1 #szenenbild:brueckeHuetteMorgen #stelle:victorHuette>9,4
{rivale} is warming up by the fire, Mr. Haraldsen's scarf around {rv_sein} neck, much too long. #sprecher:erzaehler #szenenbild:aus #gehe:mutterHuette>held
Mom and Ward look at each other across the hut. #sprecher:erzaehler
Laurie. #sprecher:ward #stimmung:nachdenklich
Mrs. Ward. #sprecher:mutter #stimmung:nachdenklich
You were the best that year. I should have told you. #sprecher:ward #stimmung:nachdenklich #pause:2 #gehe:mutterHuette>6,7
Mom says nothing. She sits down in the other wing chair and tucks her hands into her sleeves, and her eyes are shining. #sprecher:erzaehler #stelle:mutterHuette>6,6>sitzt:rechts #schwenk:8,6
* [Go to the board]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward sitzt im Sessel, der Kamin ist weit weg: die Nadel liegt auf dem Tisch.
- The pin lies next to the board. A small mountain peak in metal, plain, nothing more. #sprecher:erzaehler
-> ward_clubkampf

// Geführter Moment beim Damentausch (begegnungen.json, summitCity.clubkampf).
=== clubkampf_heimweg ===
{clubkampfHeimwegGesehen: -> END}
~ clubkampfHeimwegGesehen = true
She's leading you to where she's at home. And you're going along. #sprecher:ambrose #stimmung:laechelt
* [“Yes.”]
- Do you know what you're doing? #sprecher:ambrose #stimmung:nachdenklich
* [“I've checked it as well as I can.”]
- He laughs softly. #sprecher:erzaehler
Then I'll say no more. #sprecher:ambrose #stimmung:lacht
-> END

=== ward_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieSummitCityClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieSummitCityClubkampf >= 3:
    Lost. And you're still sitting there. #sprecher:ward #stimmung:nachdenklich
    Good. That's the part I can't teach anyone. #sprecher:ward #stimmung:nachdenklich
- zuegeSummitCityClubkampf < 15:
    Lost, and we hardly saw the endgame. #sprecher:ward #stimmung:nachdenklich
    Did you see where it turned? #sprecher:ward #stimmung:nachdenklich
- serieSummitCityClubkampf == 2:
    Lost again. In the same spot? #sprecher:ward #stimmung:nachdenklich
    A new one would be something. #sprecher:ward #stimmung:nachdenklich
- else:
    Lost. And? #sprecher:ward #stimmung:nachdenklich
    Did you see where? #sprecher:ward #stimmung:nachdenklich
}
Again, once you know. Not before. #sprecher:ward #stimmung:nachdenklich
{wardMuede: But don't wait too long. Haraldsen's study cost me the night; that won't last forever. #sprecher:ward #stimmung:neutral}
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{not abschiedGesehen:
    {
    - serieSummitCityClubkampf >= 3:
        {hatKarteEndspielkompass:Take the Endgame Compass along. Nobody on a mountain is ashamed of a compass.|King forward, count the passed pawns, opposition. Tell yourself that when the queens are gone.} #sprecher:ambrose #stimmung:nachdenklich
    - zuegeSummitCityClubkampf < 15:
        She wanted to go into the endgame with you. Next time, come along. #sprecher:ambrose #stimmung:nachdenklich
    - serieSummitCityClubkampf == 2:
        Two games, two spots. Put them side by side. #sprecher:ambrose #stimmung:nachdenklich
        If it's the same one, you know what to practice. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        She's right. Find the spot. #sprecher:ambrose #stimmung:nachdenklich
        It's usually earlier than you think. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [“I know where.”]
    ~ wardMuede = false
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [“Not now.”]
    -> END

=== ward_nach_sieg ===
~ revancheSummitCity = false
// Revanche um eine bessere Nadel: nur Wards Satz, nicht noch einmal die ganze Nadelszene mit Juno.
{clubkampfSummitCityNadel > 0:
    A better pin. Down to the last pawn, as promised. #sprecher:ward #stimmung:neutral
    ~ clubkampfSummitCityNadel = nadelSummitCity
    -> END
}
// Der Merker kommt erst ganz am Ende (ward_nadel_ende): {rivale} klatscht noch und bleibt so lange stehen.
{ausgangSummitCityClubkampf == "remis":
    {zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < KURZE_WARDPARTIE:A draw. Sooner than I like.|A draw. Down to the last pawn.} #sprecher:ward #stimmung:neutral
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward bleibt im Sessel.
    She takes the little peak from the table. A draw is enough. #sprecher:erzaehler
    -> ward_nadel
}
{endeSummitCityClubkampf == "matt":She plays it out to the end, every move, until her king has no square left.|She plays it out to the end, every move, down to the last pawn.} Then she leans back and looks at you for a long time. #sprecher:erzaehler
You beat me. Good. #sprecher:ward #stimmung:neutral #pause
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 19): Ward bleibt im Sessel.
She takes the little peak from the table. She doesn't hand it to you. #sprecher:erzaehler
Now show me how. #sprecher:ward #stimmung:nachdenklich
* [“What?”]
- Where did I lose? Not the move. #sprecher:ward #stimmung:nachdenklich
The thought. #sprecher:ward #stimmung:nachdenklich
* [Show the king coming out of the corner]
// Lektorat 1.12.2026: Earls Königsrennen am Diner ist eine Nebenbegegnung; ohne sie kein Fernfahrer.
- You show her that you spent a year learning to hide it.{ausgangWegDesertSummitKoenigsrennen != "": That a trucker showed you how it runs.|{endeSummitCityClubkampf == "matt": And that it may stay put when hers falls first.| And that in the endgame it has to run.}} #sprecher:erzaehler
That you counted as well as you could, and then went for it. #sprecher:erzaehler
You hoped. #sprecher:ward #stimmung:ueberrascht
* [“Yes.”]
- {endeSummitCityClubkampf == "matt":Against me. For forty years I believed there was nothing to hope for against me.{zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < 40: You didn't even let it reach the endgame.}|In an endgame. For forty years I believed there was nothing to hope for in an endgame.} #sprecher:ward #stimmung:nachdenklich
Only things to know. #sprecher:ward #stimmung:nachdenklich
{erinnerungHastingsBesprochen:She smiles, for the second time since you came up here.|Then she smiles. It makes her twenty years younger.} #sprecher:erzaehler
There you see how old one can get without being finished. #sprecher:ward #stimmung:laechelt
-> ward_nadel

=== ward_nadel ===
She pins it on you. The eighth. #sprecher:erzaehler #klang:fanfare
// Probelauf Akt 4 (23.12.2026): Die Kamera zeigt {rivale} und Mama; Kit und Haraldsen werden nicht genannt.
{rivale} claps, alone, three times, awkwardly. Then Mom, from her armchair, and she doesn't stop for a long time. #sprecher:erzaehler #schwenk:8,6
Juno bounces up and down next to you, her journal already open. #sprecher:erzaehler #schwenk:held
Eight! Eight! #sprecher:juno #stimmung:froh
I left a page free! #sprecher:juno #stimmung:froh
// Hauptweg (11.12.2026): Juno plant die Reise zur Meisterschaft im Tagebuch, die Strecke hat Mama ihr gesagt.
The next one is for the championship! Mom says from here we go down to the geyser basin and then to Crossroads. #sprecher:juno #stimmung:froh
// Nach dem Abschied (abschiedGesehen) antwortet Ambrose nicht mehr; die Szene endet bei Juno.
{abschiedGesehen: -> ward_nadel_ende}
* [“It wasn't a beautiful game.”]
- {zuegeSummitCityClubkampf > 0 and zuegeSummitCityClubkampf < KURZE_WARDPARTIE: -> ward_kurze_partie}
It was flawless. #sprecher:ambrose #stimmung:laechelt
Almost. One or two moves were inaccurate. #sprecher:ambrose #stimmung:froh
But it was beautiful. I didn't know something so quiet could be beautiful. #sprecher:ambrose #stimmung:froh
I'm still learning. Imagine that. #sprecher:ambrose #stimmung:lacht
-> ward_nadel_ende

=== ward_kurze_partie ===
// Beim kurzen Remis hat sich niemand verrechnet (Durchsicht der Remis-Äste, 26.12.2026).
{ausgangSummitCityClubkampf == "remis":
    It was short. And still Ward didn't beat you. #sprecher:ambrose #stimmung:laechelt
    -> ward_nadel_ende
}
It was short. She miscalculated once, and you saw it. #sprecher:ambrose #stimmung:laechelt
That is no small thing. Against her you see that once a year. #sprecher:ambrose #stimmung:froh
-> ward_nadel_ende

=== ward_nadel_ende ===
~ clubkampfSummitCityNadel = nadelSummitCity
-> END

=== ward_alltag ===
// Tee gibt es nur in der Hütte; auf der Parkbank (abends, Tagesablauf) eine Zeile zum Platz.
{~An endgame is a truth. You can't talk it away.|{hierKarte == "summitCity.huette":The tea is still steeping. The pot has a crack and has held for forty years anyway.|In the evenings I sit here and watch the cable car. It always goes all the way to the top.}|I once played seven hours for half a point. It was worth it.} #sprecher:ward #stimmung:laechelt
+ {wardBleibGesehen and not erinnerungHastingsBestanden} [“The notebook in the brown paper.”]
    -> ward_heft
+ {nadelSummitCity > 0 and nadelSummitCity < 3} [“A rematch for a better pin?”]
    ~ revancheSummitCity = true
    Gladly. Down to the last pawn again. #sprecher:ward #stimmung:laechelt
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [“See you tomorrow.”]
    -> END

// ---------------------------------------------------------------- Erinnerung Hastings 1895 (Szene 85)

// Gutachten M2.1, Roman Kapitel 49: der vierte Abend als Pflicht, nach beiden Reihen und vor Victors
// Partie; Ward bittet zu bleiben, der Held fragt nicht. (Der frühere Einstieg ward_erinnerung, nur
// noch eine Weiterleitung hierher ohne Verweis, ist am 16.11.2026 entfallen.)
=== ward_bleib ===
~ wardBleibGesehen = true
Stay. The Dragon Festival starts down in town tonight. It lasts all week. #sprecher:ward #stimmung:neutral #uhr:abend
Half the town is playing with a piece that doesn't exist. #sprecher:ward #stimmung:neutral
Big Joe called me. Said a kid was coming who counts before capturing and sacrifices anyway. #sprecher:ward #stimmung:neutral
Said the kid was Laurie's. #sprecher:ward #stimmung:neutral
I beat her in nineteen moves. She was the best I had seen that year. #sprecher:ward #stimmung:nachdenklich
I never told her. #sprecher:ward #stimmung:nachdenklich
* [“She's down there. In town.”]
// Plausibilität (11.12.2026): Ward hat Mama gesehen, als sie die Post holte; vorher kam das ohne Anlass.
- I know. I was down at noon for the mail. She stood at the dragon fountain with her hands tucked into her sleeves, like she used to. #sprecher:ward #stimmung:neutral
I'll tell her before you leave. #sprecher:ward #stimmung:neutral
It's twenty-six years too late. But some moves you still make anyway. #sprecher:ward #stimmung:nachdenklich
-> ward_heft

=== ward_heft ===
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 4): Ward bleibt im Sessel, die Regale stehen weit weg.
She pulls out a thin notebook with a brown-paper cover. #sprecher:erzaehler #musik:hastings
Hastings, 1895. An old man named Steinitz. He had been world champion, and everyone said he was finished. #sprecher:ward #stimmung:neutral
Guess. You have White. #sprecher:ward #stimmung:neutral
+ [Play the game]
    ~ beginneAufgaben("summitCity.erinnerungHastings")
    -> END
+ [“Another time.”]
    That notebook has waited fifty years. It can wait another week. #sprecher:ward #stimmung:neutral
    -> END

=== ward_nach_erinnerung ===
~ erinnerungHastingsBesprochen = true
A rook that hangs and hangs and must not be taken, because every time something worse waits behind it. #sprecher:erzaehler
* [“That's not an endgame.”]
- No. That's an attack the way an endgame player dreams one up. #sprecher:ward #stimmung:neutral
He was fifty-nine. #sprecher:ward #stimmung:neutral
{not lernkartePhasenblick:
    ~ lernkartePhasenblick = true
    With every move he knew which part of the game he was in, and what it wanted from him. Most people only know afterward. #sprecher:ward #stimmung:nachdenklich
    {not hatKartePhasenblick:
        She pulls a card from the notebook, as if it had been a bookmark: three squares, light, gray, dark. #sprecher:erzaehler
        ~ gibKarte("phasenblick")
    }
}
{ausgangSummitCityClubkampf == "":For the first time she smiles.|She smiles.} It makes her twenty years younger. #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: gleich zum Zettel, den {held} dann
// selbst erkennt.
{abschiedGesehen: -> zettel}
Eighteen ninety-five. Twenty-nine years after me. #sprecher:ambrose #stimmung:nachdenklich
I thought that afterward they only calculated. Bridge builders, everywhere. #sprecher:ambrose #stimmung:ueberrascht
And they play even more beautifully. More beautifully than we did. #sprecher:ambrose #stimmung:ueberrascht
* [“Does that make you sad?”]
- It comforts me. I believed I had missed something. #sprecher:ambrose #stimmung:froh
And all I had seen was the beginning. #sprecher:ambrose #stimmung:froh
Most people talk to themselves when they learn chess. You listen while you do it. #sprecher:ward #stimmung:nachdenklich
That's unusual. I won't ask. #sprecher:ward #stimmung:nachdenklich
-> zettel

= zettel
Between the pages is a slip of paper in an unfamiliar hand. Moves from an old correspondence game, four pairs. #sprecher:erzaehler
// Plausibilität (11.12.2026): Herkunft des Hefts; im Antiquariat in Desert Springs lag auch der Nachlass der Hales.
Ward bought the notebook years ago at the used bookstore in Desert Springs. The slip was already inside; she doesn't know who put it there. #sprecher:erzaehler
{
- abschiedGesehen:
    You know these moves. It's Ambrose's game against Hale. #sprecher:erzaehler #pause
// Lektorat 19.11.2026: Wer das Heft erst später spielt („Ein andermal.“), kennt b5 schon, und das
// Drachenfest ist vorbei.
- victorSeiteGegeben:
    My attack, shortly before b5. That's my game against Hale. #sprecher:ambrose #stimmung:nachdenklich #pause
- else:
    That's my game against Hale. #sprecher:ambrose #stimmung:ueberrascht #pause
}
* [Look outside]
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 5): Hinaussehen: der Held geht ans neue Fenster in der Nordwand.
- {victorKriseGesehen or drachenfestVorbei:Down on the square the pennants from the festival are still hanging.|Down in the valley fireworks rise, green, in the shape of something with wings.} #sprecher:erzaehler #gehe:held>4,2
{not abschiedGesehen and not victorKriseGesehen:
    A dragon on the board. Queen and knight in one piece. #sprecher:ambrose #stimmung:lacht
    In my day they would have thrown me out of the coffeehouse for that. Marvelous. #sprecher:ambrose #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Victor verliert (Szene 87)

// Spieltest Akt 4 (Bündel B, 8.12.2026): Mit der Seite aus Hales Buch kommt {rivale} mit zur Hütte
// und bleibt am Kamin (ward_laurie, ward_nadel; orte.json summitCity.victorHuette); vorher kommt
// {rv_er} nur zur eigenen Partie herein (victor_krise).
=== victor_huette ===
{not victorKriseGesehen: -> victor_krise}
{
- nadelSummitCity > 0:
    Eight pins. I counted. #sprecher:victor #stimmung:froh
- else:
    I'm just watching. Ward says whoever watches is quiet. #sprecher:victor #stimmung:laechelt
}
-> END

=== ward_woche ===
~ brueckeWardGesehen = true
Before you play on: one week up here. Wood, endgames, air. #sprecher:ward #stimmung:neutral
The next morning there's snow outside the hut, in the middle of July. Ward chops wood, and you stack the logs. She doesn't count and still knows how many there are. #sprecher:erzaehler #szenenbild:brueckeWardHolz #uhr:morgen+1
Evenings by the fire: king and pawn against king, again and again, until you see the squares before you count them. #sprecher:erzaehler #szenenbild:brueckeWardKamin #uhr:abend
A few days later you climb on snowshoes toward the mountain station. High up on the rock hangs the cable car, tiny. #sprecher:erzaehler #szenenbild:brueckeWardSchneeschuh #uhr:11+3
In the evening, Ward stands the snowshoes by the fireplace in the cabin. Someone's coming tomorrow, she says. Nothing more. #sprecher:erzaehler #szenenbild:aus #uhr:abend
-> END

=== victor_krise ===
// Kapitel 50: Victor spielt mit dem Gerät in der Tasche; das Summen ersetzt sein Thema (Musik geraet).
// Anwesenheit (28.11.2026): {rivale} kommt zur Partie herein (summitCity.victorHuette) und rennt am
// Ende hinaus.
The cabin goes quiet, and you sleep soundly. The next day it's {rivale}'s turn. #sprecher:erzaehler #musik:geraet #uhr:tag+1 #szenenbild:brueckeHuetteMorgen
Outside, the man in the gray suit is waiting. Ward won't let him into the hut. #sprecher:erzaehler #szenenbild:aus #gehe:victorHuette>6,7
In here there are players and a fire. You are neither. #sprecher:ward #stimmung:bitter
// Victoria hat noch kein Stuhlbild (N3423 Nachtrag): Die Rivalin steht, Victor sitzt.
{rivalin:
    {rivale} stands across from Ward by the wing chair and puts nothing on the table. You stand beside the board. #sprecher:erzaehler #gehe:held>8,7
- else:
    {rivale} sits down across from Ward in the wing chair and puts nothing on the table. You stand beside the board. #sprecher:erzaehler #stelle:victorHuette>6,6>sitzt:rechts #gehe:held>8,7
}
{rivale}'s right hand stays in the jacket pocket. #sprecher:erzaehler
After thirty moves {rivale} is a pawn up in a rook endgame you know. Haraldsen showed it to you: the bridge. #sprecher:erzaehler #szenenbild:hutteVictorPartie
* [Watch]
- {rivale} doesn't move. One shoulder is hunched, as if {rv_er} were listening for something. #sprecher:erzaehler #klang:geraet_summen
Something buzzes. One short, then two long. #sprecher:erzaehler
{rivale} moves the rook. Not to the fourth rank. #sprecher:erzaehler
Ward moves her king one square. The bridge can no longer be built. #sprecher:erzaehler
Move by move it slips through {rivale}'s fingers. Ward just keeps stepping into the square {rv_er} needs to pass – opposition. #sprecher:erzaehler
After seventy moves {rivale} has lost. A won endgame, a pawn up. #sprecher:erzaehler
A phone rings. The screen says “Dad.” #sprecher:erzaehler #klang:telefon
{rivale} looks at it, three seconds, four. Then {rv_er} declines the call. #sprecher:erzaehler
* [Look at {rivale}]
- {rivale} throws something gray and flat onto the table. It skids across the board and knocks over the kings. #sprecher:erzaehler #klang:figuren_kippen #musik:aus
It said plus two point one. The whole time. #sprecher:victor #stimmung:muede
I did what it told me. #sprecher:victor #stimmung:muede
{rivalin:{rivale} steps back from the wing chair. It stays where it is.|{rivale} stands up. The wing chair stays where it is.} #sprecher:erzaehler #szenenbild:aus #gehe:victorHuette>6,7
{rivale} is too well brought up to knock a chair over. #sprecher:erzaehler #gehe:victorHuette>huetteAusgang>rennt
Outside, the man in the gray suit calls out, then running footsteps on the path. Uphill, not down. #sprecher:erzaehler #pause:2
Ward picks up the black king and sets it back in place. #sprecher:erzaehler #pause
{rv_Er} plays as if {rv_er} weren't even there. #sprecher:ward #stimmung:nachdenklich
* [“{rivale} saw the bridge. {rv_Er} knew.”]
- Of course {rv_er} knew. {rv_Er} is {rivalin:the most gifted girl|the most gifted boy} I've had up here in thirty years. #sprecher:ward #stimmung:nachdenklich
But {rv_er} didn't believe it. Someone taught {rv_ihn} very thoroughly not to trust {rv_sein} own judgment. #sprecher:ward #stimmung:bitter
// Hauptweg (11.12.2026): Ward kennt den Berg seit dreißig Jahren; der Pfad aufwärts endet an der Bergstation.
The path upward only goes to the cable car's top station. What are you waiting for? I'm sixty-four. #sprecher:ward #stimmung:nachdenklich
I don't run after anyone anymore. #sprecher:ward #stimmung:nachdenklich
~ victorKriseGesehen = true
-> END

// ---------------------------------------------------------------- Kit

=== kit ===
{not amplatz: -> kit_unterwegs}
{
- not wardLektionGesehen:
    I'm Kit. Go to Ward first; she doesn't like it when people walk past her. #sprecher:kit #stimmung:nachdenklich
    -> END
- not reiheKitBestanden: -> kit_reihe
- not lernkarteEndspielkompass: -> kit_karte
- siegeSummitCityKitPartie == 0: -> kit_partie
- else: -> kit_alltag
}

// Lernkarten aus den Lektionen (RO11, 15.11.2026): Kit gibt nach ihrer Reihe (Quadrat, Opposition)
// den Endspielkompass, Haraldsen nach seiner (Turmendspiele) die Turmregel, Ward nach Hastings 1895
// den Phasenblick.
=== kit_karte ===
~ lernkarteEndspielkompass = true
Faster than me. Almost. #sprecher:kit #stimmung:lacht
{hatKarteEndspielkompass:
    I wanted to give you the card. You've already got it – typical. #sprecher:kit #stimmung:laechelt
- else:
    She hands you a card from her jacket pocket, its corners rounded by the weather: a king with a compass needle. #sprecher:erzaehler
    King out, count the passed pawn, opposition. Like a climb: look first, then go. #sprecher:kit #stimmung:laechelt
    ~ gibKarte("endspielkompass")
}
-> END

=== kit_reihe ===
{not kitGetroffen:
    ~ kitGetroffen = true
    {angesprochen:From the club table a girl in hiking boots comes toward you, her fingers still counting squares.|At the club table sits a girl in hiking boots, counting squares with her finger.} #sprecher:erzaehler
    Kit. Ward says I'm supposed to show you the pawns. #sprecher:kit #stimmung:laechelt
    She never says please. #sprecher:kit #stimmung:laechelt
}
The pawn walks, the king runs. Who's faster? #sprecher:kit #stimmung:laechelt
Count. If the king gets into the square, it catches the pawn. #sprecher:kit #stimmung:laechelt #brett:quadrat
The square, opposition, a spare tempo. My puzzles are small, but mean. #sprecher:kit #stimmung:laechelt
+ [“Show me.”]
    ~ beginneAufgaben("summitCity.reiheKit")
    -> END
+ [“Not now.”]
    The pawn waits patiently. I don't. #sprecher:kit #stimmung:lacht
    -> END

=== kit_alltag ===
{~In winter we count squares, in summer meters of altitude. Same thing.|Ward says I should run less. At the board and on the mountain.|Have you seen the marmots at the mountain station? They whistle when you whistle.} #sprecher:kit #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Haraldsen

=== haraldsen ===
{not amplatz: -> haraldsen_unterwegs}
{
- not wardLektionGesehen:
    Haraldsen, I run the cable car. Go to Ward first, young one, then come to me. #sprecher:haraldsen #stimmung:laechelt
    -> END
- not reiheKitBestanden:
    Haraldsen, I run the cable car. Kit first; pawns before rooks. #sprecher:haraldsen #stimmung:laechelt
    That's the order, on the mountain too. #sprecher:haraldsen #stimmung:laechelt
    -> END
- not reiheHaraldsenBestanden: -> haraldsen_reihe
- not lernkarteTurmregel: -> haraldsen_karte
- siegeSummitCityHaraldsenPartie == 0: -> haraldsen_partie
- not studieDabei and not wardStudieGesehen and nadelSummitCity == 0: -> haraldsen_studie
- else: -> haraldsen_alltag
}

=== haraldsen_karte ===
~ lernkarteTurmregel = true
You built the bridge. And you got across. #sprecher:haraldsen #stimmung:laechelt
{hatKarteEndspielfibel:
    I'd have a card for you. But you're already carrying it. #sprecher:haraldsen #stimmung:laechelt
    Good. #sprecher:haraldsen #stimmung:laechelt
- else:
    He sets aside the polished rook and hands you a card: a rook behind a pawn, a rope above it. #sprecher:erzaehler
    Behind the passed pawn, on the open file. Then it pushes, and it holds. #sprecher:haraldsen #stimmung:laechelt
    ~ gibKarte("endspielfibel")
}
{nadelSummitCity == 0: -> haraldsen_studie}
-> END

// Nebenquest summitCity.studie (Regelwerk R8, Ablenkung wie Sternennacht und Feier): Eine Studie, die
// Ward nicht kennt, hält sie eine Nacht wach. Haraldsen bietet sie an; der Held entscheidet.
=== haraldsen_studie ===
{studieAngeboten:
    The study is still in my pants pocket. It isn't getting any younger, and neither am I. #sprecher:haraldsen #stimmung:laechelt
- else:
    ~ studieAngeboten = true
    Haraldsen pats the pocket of his pants. It crinkles. #sprecher:erzaehler
    There's a study in there. A rook endgame, White to move and hold. #sprecher:haraldsen #stimmung:nachdenklich
    I've been carrying it around for thirty years. #sprecher:haraldsen #stimmung:nachdenklich
    Eleanor doesn't know it. If she sees it in the evening, she won't sleep all night. #sprecher:haraldsen #stimmung:lacht
    I never had the heart. Maybe you do. #sprecher:haraldsen #stimmung:laechelt
}
+ [“I'll take it to her.”]
    -> haraldsen_studie_mit
+ [“Better not.”]
    Quite right. You don't keep a grandmaster awake, not even with paper. #sprecher:haraldsen #stimmung:laechelt
    -> END

=== haraldsen_studie_mit ===
~ studieDabei = true
He gives you a slip of paper folded so many times the creases are soft as cloth. #sprecher:erzaehler
Give it to her after dinner. And don't say who it's from. #sprecher:haraldsen #stimmung:lacht
She'll know anyway. #sprecher:haraldsen #stimmung:lacht
{not abschiedGesehen:
    You want to keep her awake with an endgame? That's the friendliest bit of mischief I know. #sprecher:ambrose #stimmung:lacht
}
-> END

=== ward_studie ===
~ wardStudieGesehen = true
~ studieDabei = false
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 13): die Teekanne steht auf der Kommode, Ward am Brett.
After dinner you lay the slip of paper next to Ward's board. #sprecher:erzaehler #uhr:abend
She unfolds it and reads. Her face goes completely smooth. #sprecher:erzaehler
Haraldsen. He's been carrying this around since I moved up here. #sprecher:ward #stimmung:laechelt
And now he sends a child. #sprecher:ward #stimmung:laechelt
That doesn't hold. That can't possibly hold. #sprecher:ward #stimmung:nachdenklich
* [“Good night.”]
- She no longer hears you. She sets up the pieces without looking. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 14): das Feuer brennt im Bild weiter; kalter Tee ohne Tassen im Bild.
// Befund 9 des Autors (10.12.2026): Die Nacht vergeht sichtbar (Szenenbild), bevor der Morgen kommt.
All night the fire crackles in the hearth. Ward pushes the pieces back and forth, and you fall asleep watching. #sprecher:erzaehler #szenenbild:brueckeWardKamin #licht:nacht #uhr:nacht
In the morning she's still sitting exactly the same way. She has kept the fire going all night. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
She hasn't touched her tea; it went cold long ago. #sprecher:erzaehler
It holds. With a quiet king move – that old cable car conductor. #sprecher:ward #stimmung:lacht
~ setzeZustand("summitCity.ward", 1.4, "zustand.studieNacht")
~ wardMuede = true
-> END

=== haraldsen_reihe ===
{not haraldsenGetroffen:
    ~ haraldsenGetroffen = true
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 3): Haraldsen sitzt am Clubtisch.
    {angesprochen:An old man with a white beard, in a thick Norwegian sweater and wool cap, comes over from the board, a half-polished rook in his hand.|An old man with a white beard, in a thick Norwegian sweater and wool cap, sits at the board, polishing a rook.} #sprecher:erzaehler
    Haraldsen. I've run the cable car since it was built. #sprecher:haraldsen #stimmung:laechelt
    And I've played rook endgames for as long as I can remember. #sprecher:haraldsen #stimmung:laechelt
}
A rook behind the passed pawn. Like a cable behind the gondola. #sprecher:haraldsen #stimmung:laechelt #brett:turmhinterfreibauer
It pushes and it holds, both at once. #sprecher:haraldsen #stimmung:laechelt
And there's a position I call the bridge. You build it, then you get across. #sprecher:haraldsen #stimmung:laechelt
Philidor, Lucena. They sound like summits – and they are. #sprecher:haraldsen #stimmung:laechelt
+ [“I'm ready.”]
    ~ beginneAufgaben("summitCity.reiheHaraldsen")
    -> END
+ [“Not now.”]
    The next gondola comes in ten minutes. So will I. #sprecher:haraldsen #stimmung:laechelt
    -> END

=== haraldsen_alltag ===
{~Rook endgames are always drawn, they say. They say a lot of things.|In the mountain shop I have cable car tickets. And cards for the board.|The gondola got stuck once, a whole night long. We played blindfold chess.} #sprecher:haraldsen #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Gegenstände

=== pokal ===
A thermometer hangs on the wall. Nothing else, no trophies. #sprecher:erzaehler
-> END

=== kaminfeuer ===
{~The fire crackles. Next to it, firewood is stacked up to the ceiling.|On the mantelpiece lies a stack of score sheets, weighed down with a stone.|Even in summer there's a fire burning here. It's the only decoration Ward allows.} #sprecher:erzaehler
-> END

=== foto ===
An empty hook on the wall. Whatever once hung here, Ward has taken down. #sprecher:erzaehler
-> END

=== teekanne ===
On the round table stands a board on which a game is waiting. The teapot on the dresser is still warm. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Gutachten M2.8: Moment bei Opposition im Clubkampf (Merkmal opposition, begegnungen.json).
=== clubkampf_ah ===
Two kings, one square between them. She is to move. #sprecher:erzaehler #musik:aus #pause:2
Ah. #sprecher:ward #stimmung:ueberrascht
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht ward auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== ward_nach_revanche ===
~ revancheSummitCity = false
{
- ausgangSummitCityClubkampf == "sieg":
    Won, but no better than last time. The pin stays. #sprecher:ward #stimmung:laechelt
- ausgangSummitCityClubkampf == "remis":
    A draw. The position had nothing more to give; the pin stays. #sprecher:ward #stimmung:neutral
- ausgangSummitCityClubkampf == "niederlage":
    My turn this time. Did you see where? #sprecher:ward #stimmung:laechelt
- else:
    -> ward
}
+ {nadelSummitCity < 3} [“Once more.”]
    ~ revancheSummitCity = true
    ~ beginnePartie("summitCity.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Rückmeldung nach der Erinnerung Hastings 1895 (runden.json „danach“): Bestanden führt zu Ward wie
// bisher; nicht bestanden sagt sie etwas dazu (vorher kam nur ihr Alltag, rueckmeldung.cjs).
=== hastings_danach ===
{erinnerungHastingsBestanden: -> ward}
Steinitz wouldn't have found every move either. Not the first time. #sprecher:ward #stimmung:laechelt
+ [“Once more.”]
    ~ beginneAufgaben("summitCity.erinnerungHastings")
    -> END
+ [“Not now.”]
    The notebook will wait. It's good at that. #sprecher:ward #stimmung:laechelt
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ward zu manchen Stunden
// woanders hin (Parkbank in der Stadt, nicht im Sessel am Feuer);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ward_unterwegs ===
// Spieltest Akt 4 (097): drachenfestVorbei nur in der Hütte setzen; auf der Parkbank verschwand
// solFest vor den Augen des Spielers, während Sol schon am Gipfelfelsen stand.
{not wardLektionGesehen and tageszeit == "abend": -> ward_lektion}
{
- tageszeit == "morgen":
    Eleanor Ward is standing at the table in the mountain shop, reading the weather map, a cup of tea in her hand. #sprecher:erzaehler
    Weather first, then the board. Nine o'clock in the hut. #sprecher:ward #stimmung:nachdenklich
- tageszeit == "tag":
    Eleanor Ward is standing outside in the square, hands in her coat pockets, watching the children play. #sprecher:erzaehler
    Lunch. At one I'm back in the hut. #sprecher:ward #stimmung:nachdenklich
- else:
    Eleanor Ward sits on the park bench, a pocket chess set on her knees, playing a position out to the end. #sprecher:erzaehler
    The hut is for learning. The bench is for thinking. Come back tomorrow. #sprecher:ward #stimmung:nachdenklich
}
-> END

// Spieltest Akt 4 (097): drachenfestVorbei nur in der Hütte setzen; auf der Parkbank verschwand
// solFest vor den Augen des Spielers, während Sol schon am Gipfelfelsen stand.
{not wardLektionGesehen: -> ward_lektion}
Eleanor Ward sits on the park bench, a pocket chess set on her knees, playing a position out to the end. #sprecher:erzaehler
The hut is for learning. The bench is for thinking. Come back tomorrow. #sprecher:ward #stimmung:nachdenklich
-> END

=== mutter_huette ===
{~Go on. I'm fine sitting here.|She hasn't changed one bit. I have.|This tea is strong enough to trade rooks with.} #sprecher:mutter #stimmung:laechelt
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Kit muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.kit_partie_danach.
=== kit_partie ===
{ausgangSummitCityKitPartie == "": Square and opposition are solid. Now a whole game, down to the last pawn.|Another? The fire's still going.} #sprecher:kit #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("summitCity.kitPartie")
    -> END
+ [“Later.”]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Haraldsen muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.haraldsen_partie_danach.
=== haraldsen_partie ===
{ausgangSummitCityHaraldsenPartie == "": You know rook endgames now. Play a whole game with me, young one, I'm off today.|Another? The cable car runs without me.} #sprecher:haraldsen #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("summitCity.haraldsenPartie")
    -> END
+ [“Later.”]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kit_unterwegs ===
{
- tageszeit == "morgen":
    {kitGetroffen:Kit|A girl in a bobble hat} is standing at the market stall, waiting for a hot chocolate. #sprecher:erzaehler
    No cocoa, no endgame. At nine I'm in the hut. #sprecher:kit #stimmung:laechelt
- tageszeit == "tag":
    {kitGetroffen:Kit|A girl in a bobble hat} is standing by the backpacks in the mountain shop, trying one on. #sprecher:erzaehler
    Lunch. I'm not buying, just dreaming. At one in the hut. #sprecher:kit #stimmung:laechelt
- else:
    {kitGetroffen:Kit|A girl in a bobble hat} is sitting on a park bench, counting squares on her knee with one finger. #sprecher:erzaehler
    I count squares even in my sleep. Tomorrow at nine in the hut. #sprecher:kit #stimmung:nachdenklich
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== haraldsen_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {haraldsenGetroffen:Haraldsen|An old man with a white beard} is standing in the mountain shop, having his thermos filled. #sprecher:erzaehler
    Coffee for the gondola. The cable car runs from nine. #sprecher:haraldsen #stimmung:laechelt
- else:
    {haraldsenGetroffen:Haraldsen|An old man with a white beard} is standing down at the valley station, listening to the hum of the cable. #sprecher:erzaehler
    Gondola first, then the board. From four I'm in the hut. #sprecher:haraldsen #stimmung:laechelt
}
-> END
