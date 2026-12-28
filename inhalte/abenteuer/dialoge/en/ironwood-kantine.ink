// Ort: Werkskantine von Ironwood, Stahlwerker-Club von Big Joe (Akt 2). Figuren: Big Joe, Hank,
// Priya, Mama. Gegenstände: Pokalregal, Stahlbrett.
//
// Szenen der Story-Bibel (Abschnitt 11): 39 erster Teil (Big Joe erkennt Lauries Kind, nennt die
// Elm Street: Start der Quest ironwood.mamasFinale), 43 Mamas Partie (Begegnung ironwood.mama;
// Mama sieht das Foto zu Hause, maple-falls-wohnzimmer.mama_foto, und kommt zur Partie), 44 Die Feier (Quest ironwood.feier,
// Big Joe abgelenkt), 46 Aufgabenreihe (Runden ironwood.reiheHank, ironwood.reihePriya),
// 48 Clubkampf (Begegnung ironwood.clubkampf).
// Einstiege wie in orte.json: big_joe, hank, priya, mama, pokalregal, stahlbrett. Die Quest
// ironwood.clubkampf wartet auf „big_joe“; dort steht deshalb vor dem Verzweigen eine Zeile.
//
// Variablen: reiheHankBestanden, reihePriyaBestanden, ausgangIronwoodMama,
// ausgangIronwoodClubkampf und nadelIronwood setzt die Hülle (R42); fotoGefunden setzt
// ironwood-mamas-zimmer.ink; elmStreetBekannt, mamaSpielt (Bibel, Szene 43) und die übrigen setzt
// diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL setzeZustand(gegner, faktor, grund)
EXTERNAL gibKarte(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreRaeuberschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR endeIronwoodMama = ""
VAR serieIronwoodClubkampf = 0
VAR zuegeIronwoodClubkampf = 0
VAR clubkampfIronwoodAngesagt = false
VAR mamaMomentGesehen = false
VAR schraubstockGesehen = false
VAR stimmtEsGesehen = false
VAR held = "Du"
VAR bigJoeGetroffen = false
// L3 „Post für den Kapitän“ (14_Akt2_Leben_teil1, 4.3): Big Joe gibt nach Szene 39 einmal den
// Brief für Ruben in Lockport mit; lastkahnFrei setzt Lockport (niedrig-1), wenn Ruben ihn liest.
VAR briefFuerRuben = false
VAR lastkahnFrei = false
VAR elmStreetBekannt = false
VAR fotoGefunden = false
VAR mamaFotoGesehen = false
VAR mamaSpielt = false
VAR feierGesehen = false
VAR hankGetroffen = false
VAR priyaGetroffen = false
VAR reiheHankBestanden = false
VAR reiheHankFehlerfrei = false
VAR reihePriyaBestanden = false
VAR reihePriyaFehlerfrei = false
// Räuberschach mit Priya (Varianten in Akt 2, 12.12.2026); die Hülle setzt den Ausgang.
VAR varianteRaeuberschachGelernt = false
// Aus cedar-creek-aussen.ink (27.12.2026): Die Zwillinge haben es {held} schon beigebracht.
VAR raeuberVonZwillingen = false
VAR ausgangIronwoodRaeuberschach = ""
VAR endeIronwoodRaeuberschach = ""
VAR turnierErklaert = false
VAR ausgangIronwoodMama = ""
VAR ausgangIronwoodClubkampf = ""
// Pflichtpartie gegen Hank vor dem Clubkampf (Auftrag des Autors, 14.12.2026): nach beiden
// Aufgabenreihen, gewonnen oder remis (Begegnung ironwood.hankPartie, Questschritt clubkampf).
VAR ausgangIronwoodHankPartie = ""
VAR siegeIronwoodHankPartie = 0
VAR remisIronwoodHankPartie = 0
VAR nadelIronwood = 0
VAR clubkampfIronwoodNadel = 0
VAR pokalregalGesehen = false
// Kapitel 27 (Roman): Mama kommt in die Kantine, Big Joe hält sie fest.
VAR mamaInKantine = false
// kaufGesehen setzt ironwood-aussen.ink (Szene 49, der Kauf). Danach zeigt die Karte das Logo über
// der Schachecke, und die Pokale sind fort (S3, 23.12.2026); die Texte folgen dem.
VAR kaufGesehen = false
VAR morgenNachFeier = false
// Gutachten L1.3: Wer die Feier ablehnt, bekommt sie nicht noch einmal angeboten.
VAR feierAbgelehnt = false
VAR turnierheftBekommen = false
// Lernkarte Faktorenwaage (mama_karte); hatKarteFaktorenwaage setzt die Hülle aus dem Besitz.
VAR lernkarteFaktorenwaage = false
VAR hatKarteFaktorenwaage = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert big_joe_nach_revanche auf den Ausgang.
VAR revancheIronwood = false
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Big Joe

=== big_joe ===
{not amplatz: -> big_joe_unterwegs}
// Lektorat Akt 2 (17.11.2026): Vor „Ach, Kumpel“ baut Big Joe nicht noch einmal auf, und nach dem
// Kauf klappern keine Figuren mehr an den langen Tischen. Das Bild vom Glas bleibt dem ersten Treffen.
{
- kaufGesehen:
    Above the chess corner, where the trophies used to stand, hangs the Perfect Move sign now. Boxes are stacked by the door. #sprecher:erzaehler
// Lektorat 19.11.2026: Vor dem ersten Treffen fällt sein Name nicht, und am Morgen nach der Feier
// baut er nicht behutsam auf, er hält sich am Kaffee fest.
- not bigJoeGetroffen or (feierGesehen and not morgenNachFeier):
    The stove in the corner crackles. Boards stand set up on the tables, waiting. #sprecher:erzaehler
- nadelIronwood > clubkampfIronwoodNadel:
    It smells of coffee, iron and wet jackets. #sprecher:erzaehler
- else:
    {~The stove in the corner crackles. Boards stand set up on the tables, waiting.|Big Joe sets pieces on his steel board, one after another. Not a single clink.|It smells of coffee, iron and wet jackets.} #sprecher:erzaehler
}
{
- not bigJoeGetroffen: -> big_joe_erkennt
// Spieltest P6 Akt 2 (8.12.2026): Nach dem Sieg erst die Nadel, dann der Brief (vorher kam der
// Umschlag dazwischen, und der Satz vom Kaffee lief zweimal).
- nadelIronwood > clubkampfIronwoodNadel: -> big_joe_nach_sieg
- revancheIronwood: -> big_joe_nach_revanche
- not briefFuerRuben and not lastkahnFrei: -> big_joe_brief
- kaufGesehen: -> big_joe_nach_kauf
- ausgangIronwoodMama != "" and ausgangIronwoodMama != "abgebrochen" and not mamaSpielt: -> mama_nach_partie
- not (reiheHankBestanden and reihePriyaBestanden): -> big_joe_reihe_offen
- nadelIronwood == 0 and not hankPartieGeschafft(): -> big_joe_hank_partie_offen
- nadelIronwood == 0 and not mamaSpielt: -> big_joe_wartet
- mamaSpielt and not feierGesehen and not feierAbgelehnt and nadelIronwood == 0: -> feier_einladung
- nadelIronwood == 0 and ausgangIronwoodClubkampf == "niederlage": -> big_joe_nach_niederlage
- nadelIronwood == 0: -> big_joe_clubkampf
- else: -> big_joe_alltag
}

=== big_joe_erkennt ===
// Kapitel 25 (Roman): Big Joe erkennt Lauries Kind an der Art, wie es auf das Brett sieht. Bei
// der Frage setzt alles aus (Klangplan S35), danach kommt die Musik der Karte zurück.
~ bigJoeGetroffen = true
~ elmStreetBekannt = true
{angesprochen:From the trophy shelf comes a man who looks cast from the same iron as the stove. He sets a steel chessboard down in front of you.|At the end of the room, under the trophy shelf, stands a man who looks cast from the same iron as the stove, bent over a steel chessboard.} #sprecher:erzaehler
He sets a piece down as if it were made of glass. #sprecher:erzaehler #gehe:priya>bigJoe
A pin is like a crane hook, Priya. Whatever hangs on it can't get away. #sprecher:bigJoe #stimmung:laechelt #brett:fesselung
A skewer is a pin turned around: the more valuable piece in front, the other one behind it. Statics. #sprecher:priya #stimmung:nachdenklich #brett:turmspiess.1
Statics! #sprecher:bigJoe #stimmung:lacht
He laughs so hard the cups rattle. Then he sees you and stops. #sprecher:erzaehler
He straightens up. It takes a while for him to get all the way up. #sprecher:erzaehler
Pal. You've got a face I know. #sprecher:bigJoe #stimmung:ueberrascht
The eyes. The way you look at the board before you look at me. #sprecher:bigJoe #stimmung:nachdenklich
Are you Laurie's kid? #sprecher:bigJoe #stimmung:ueberrascht #musik:aus #pause:3
* [“Laura. Her name is Laura.”]
- Laura. #sprecher:bigJoe #stimmung:nachdenklich
His big face turns happy and sad at the same time. #sprecher:erzaehler
Yeah. Here she was Laurie. #sprecher:bigJoe #stimmung:laechelt #musik:karte
He introduces himself as Big Joe. He says it like a rank. #sprecher:erzaehler
Crane operator, thirty years, and the club just as long. #sprecher:erzaehler
Does she still tuck her hands into her sleeves? When she's thinking? #sprecher:bigJoe #stimmung:laechelt
* [“Yes.”]
- You've never thought about it. #sprecher:erzaehler
{pokalregalGesehen:
    Behind him, the gap in the shelf, the little plate beneath it: 2001. #sprecher:erzaehler
- else:
    In the trophy shelf behind him the trophies stand packed together. Except in one spot. #sprecher:erzaehler
    A gap as wide as a hand. Beneath it a little brass plate: 2001. #sprecher:erzaehler
}
~ pokalregalGesehen = true
Your grandma still lives on Elm Street. Number ten, the brown house with the window boxes. #sprecher:bigJoe #stimmung:nachdenklich
Go see her. Ruth hasn't seen you since you were this small. #sprecher:bigJoe #stimmung:nachdenklich
And when you see your mother: Big Joe says hello. #sprecher:bigJoe #stimmung:laechelt
And that he's sorry. #sprecher:bigJoe #stimmung:ernst #pause:2
Sorry for what? #sprecher:juno #stimmung:ueberrascht
You don't know. #sprecher:erzaehler
// Plausibility act 2 (11.12.2026): what became of the friendly tournament was only heard by those
// who spoke to Big Joe twice. Now Juno asks at the first meeting; Big Joe is glad of the change of subject.
~ turnierErklaert = true
He doesn't answer. He nudges the steel board straight, a hand's width. #sprecher:erzaehler
And the friendly tournament? Four boards, the coach wrote. #sprecher:juno #stimmung:nachdenklich
Your coach called it off this morning. No signature, no bus. #sprecher:bigJoe #stimmung:nachdenklich
But whoever's already here gets to play. So that's our tournament. #sprecher:bigJoe #stimmung:laechelt
-> END

=== big_joe_reihe_offen ===
// Spieltest Akt 2 (8.12.2026, Bündel G): Das Freundschaftsturnier des Coachs kam nie vor. Big Joe
// sagt einmal, was daraus wurde: Der Clubkampf ist das Turnier (Quest ironwood.turnier, Schritt 3).
{not turnierErklaert and not reiheHankBestanden:
    ~ turnierErklaert = true
    And the friendly tournament? Four boards, the coach wrote. #sprecher:juno #stimmung:ueberrascht
    Your coach called it off this morning. No signature, no bus. #sprecher:bigJoe #stimmung:nachdenklich
    But whoever's already here gets to play. So that's our tournament. #sprecher:bigJoe #stimmung:laechelt
}
{not reiheHankBestanden:
    For the pin? First Hank, then Priya, then me. #sprecher:bigJoe #stimmung:laechelt
    Hank doesn't say much, but his pins do the talking. #sprecher:bigJoe #stimmung:laechelt
- else:
    You've done Hank. Now Priya. #sprecher:bigJoe #stimmung:laechelt
    She calculates skewers like bridges. #sprecher:bigJoe #stimmung:laechelt
}
-> END

// Gutachten L1.3: Der Clubkampf kommt erst nach Mamas Partie (Roman, Kapitel 27 vor 28).
=== big_joe_wartet ===
{~You've beaten Hank and Priya, not me yet. But not today, pal.|The steel board is waiting. I just don't know for what yet.|There's a free seat at the table by the window. I don't put anyone there.} #sprecher:bigJoe #stimmung:laechelt
-> END

=== big_joe_clubkampf ===
// Kapitel 28 (Roman): der Morgen nach der Feier, dann der Schraubstock. Nadel: Zahnrad mit Turm.
{feierGesehen and not morgenNachFeier: -> morgen}
-> brett

= morgen
~ morgenNachFeier = true
Big Joe has rings under his eyes like charcoal lines. He yawns twice in a row. #sprecher:erzaehler #musik:aus
Pal, I slept three hours. If I lose today, blame your mother and the ham. #sprecher:bigJoe #stimmung:muede
* [“You could postpone it.”]
    Postpone! Around here we don't postpone, we work the shift. #sprecher:bigJoe #stimmung:lacht
* [Nod]
- -> brett

= brett
// Lektorat 20.11.2026: Nach „Noch nicht.“ sieht Mama nicht noch einmal „zum ersten Mal“ zu.
{
- clubkampfIronwoodAngesagt:
    Mom is still sitting at the club table, right by the steel board. The pin lies on the board. #sprecher:erzaehler
- else:
    ~ clubkampfIronwoodAngesagt = true
    The pin lies on the steel board. A small gear of dark metal, with a rook in the middle. #sprecher:erzaehler
    Mom is sitting at the club table, right by the steel board. For the first time, she's watching you play. #sprecher:erzaehler
    She leans forward and says three words, so quietly only you can hear them. #sprecher:erzaehler
    Back rank. Always. #sprecher:mutter #stimmung:nachdenklich
}
For the pin, pal? On my steel board. #sprecher:bigJoe #stimmung:laechelt
+ [“I'm ready.”]
    ~ beginnePartie("ironwood.clubkampf")
    -> END
+ [“Not yet.”]
    The steel board will wait. It doesn't rust. #sprecher:bigJoe #stimmung:lacht
    -> END

=== big_joe_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieIronwoodClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieIronwoodClubkampf >= 3:
    You don't give in. I know that from your mom. Another one? #sprecher:bigJoe #stimmung:laechelt
- zuegeIronwoodClubkampf < 15:
    That wasn't a shift, pal, that was a coffee break. Another one? #sprecher:bigJoe #stimmung:laechelt
- serieIronwoodClubkampf == 2:
    Still holding, pal. Another one? #sprecher:bigJoe #stimmung:laechelt
- else:
    Held tight, pal. Another one? #sprecher:bigJoe #stimmung:laechelt
}
// Ambrose nach dem verlorenen Clubkampf (schwacher Spieler im Durchlauf, 19.11.2026: vorher
// sprach nur der Clubchef). Nach dem Abschied schweigt er.
{ambroseDa():
    {
    - serieIronwoodClubkampf >= 3:
        {hatKarteFaktorenwaage:Take the Factor Scales along. They show you what you give and what you get for it.|Ask yourself before every trade: what do I give, what do I get for it?} #sprecher:ambrose #stimmung:nachdenklich
        He can hold on. You have to do the arithmetic. #sprecher:ambrose #stimmung:nachdenklich
    - zuegeIronwoodClubkampf < 15:
        Steel doesn't give way in ten minutes. Take your time with him. #sprecher:ambrose #stimmung:nachdenklich
    - serieIronwoodClubkampf == 2:
        You push in one place, and that's exactly where he's standing. #sprecher:ambrose #stimmung:nachdenklich
        Push in two places. He only has two hands. #sprecher:ambrose #stimmung:nachdenklich
    - else:
        He holds on to what he has. Give him something he can't hold. #sprecher:ambrose #stimmung:nachdenklich
    }
}
+ [“Another one.”]
    ~ beginnePartie("ironwood.clubkampf")
    -> END
+ [“Not now.”]
    -> END

=== big_joe_nach_sieg ===
~ revancheIronwood = false
// Kapitel 28, Schluss: „Ach, Kumpel“ ohne Musik; Fanfare beim Anstecken der Nadel, dann brüllt die
// Kantine; „Es war schön … Beides.“ mit ambrose.mama (Gutachten L1.7). Der Mentor-Zug kommt still
// über die Quest. Der Kauf folgt erst neun Tage später (ironwood-aussen.kauf).
// Lektorat 19.11.2026: Eine Revanche, die eine bessere Nadel bringt, spielt nicht die ganze Szene
// des ersten Siegs noch einmal (Glocken, Kantine, „Noch mal. Jetzt.“).
{clubkampfIronwoodNadel > 0:
    ~ clubkampfIronwoodNadel = nadelIronwood
    Big Joe pins the better pin on you. #sprecher:erzaehler #klang:fanfare
    A better pin, pal. {kaufGesehen:It counts between moving boxes, too.|On my steel board, every one counts.} #sprecher:bigJoe #stimmung:froh
    -> END
}
~ clubkampfIronwoodNadel = nadelIronwood
{ausgangIronwoodClubkampf == "remis":
    A draw. Honestly earned, pal. #sprecher:bigJoe #stimmung:laechelt
    He pins the gear to your jacket, next to the other pins. #sprecher:erzaehler #klang:fanfare
    {feierGesehen: Rematch once I've had some sleep! #sprecher:bigJoe #stimmung:froh}
    {ambroseDa():
        It was sound. We'll make up the beautiful part later. #sprecher:ambrose #stimmung:lachtOhneSpott
    }
    -> END
}
Ah, pal. Ah, pal. #sprecher:bigJoe #stimmung:muede #musik:aus
He tips over his king with one finger. On the steel it makes a soft sound. #sprecher:erzaehler #pause
Next to the table Mom has both hands over her mouth. #sprecher:erzaehler
Back rank. You told the kid, Laurie. #sprecher:bigJoe #stimmung:froh
Thirty years, and you still know me. #sprecher:bigJoe #stimmung:froh
He pins the gear to your jacket, next to the other pins. #sprecher:erzaehler #klang:fanfare
{feierGesehen:
    Rematch once I've had some sleep! #sprecher:bigJoe #stimmung:froh
}
Big Joe laughs so loudly the windows rattle. #sprecher:erzaehler
{ambroseDa():
    In all the noise, Ambrose says something. You almost don't catch it. #sprecher:erzaehler #pause
    It was beautiful, and it was sound. Both. #sprecher:ambrose #stimmung:still #musik:ambrose.mama
}
-> END

// Lektorat Akt 2 (17.11.2026): Nach dem Kauf räumt der Club die Kantine. Hank, Priya und Mama sind
// fort (orte.json, wenn); Big Joe holt die letzten Kisten, bis er in Akt 4 nach Crossroads fährt.
// Das Stahlbrett steht seit dem Kauf in seiner Garage (ironwood-aussen.kauf).
=== big_joe_nach_kauf ===
Big Joe stands between the boxes, tearing off packing tape. The sound echoes through the empty room. #sprecher:erzaehler
{~The garage is cramped, pal, but it's ours. I'm only here to fetch what belongs to us.|Thirty years, pal. And the boxes got packed in two hours.|Laurie said she'll help paint. The garage is getting green, like the flower boxes at Ruth's.} #sprecher:bigJoe #stimmung:nachdenklich
+ {mamaSpielt and not feierGesehen} [“Is there still going to be a party?”]
    // Wer die Feier abgelehnt hat, kann sie nachholen (Nebenquest ironwood.feier), jetzt in der Garage.
    In the garage, pal. We've still got ham. #sprecher:bigJoe #stimmung:lacht
    -> feier
+ {nadelIronwood < 3} [“Rematch for a better pin?”]
    ~ revancheIronwood = true
    Always, pal. The big steel board's already in the garage. For the two of us, the small one here will do. #sprecher:bigJoe #stimmung:laechelt
    ~ beginnePartie("ironwood.clubkampf")
    -> END
+ [“See you later, Big Joe.”]
    -> END

=== big_joe_brief ===
Big Joe pulls a crumpled envelope out of his breast pocket and presses it into your hand. #sprecher:erzaehler
Pal, you'll be passing along the canal. Lockport, the lock village. Give this to Captain Ruben, on the quay. #sprecher:bigJoe #stimmung:nachdenklich
The man hasn't had any cargo since summer. #sprecher:bigJoe #stimmung:nachdenklich
{ambroseDa():
    Lockport. Along the canal, {held}. Boatmen don't like to wait. #sprecher:ambrose #stimmung:laechelt
}
~ briefFuerRuben = true
-> END

=== big_joe_alltag ===
{~Pal, the cafeteria's been our living room for thirty years.|Laurie's playing again. I never thought I'd live to see it.|A pin is like a crane hook: whatever hangs on it can't get away.} #sprecher:bigJoe #stimmung:laechelt
+ {mamaSpielt and not feierGesehen} [“Is there going to be a party tonight?”]
    // Wer die Feier einmal abgelehnt hat, kann sie nachholen; sonst bliebe die Nebenquest
    // ironwood.feier für immer offen.
    -> feier
+ {nadelIronwood > 0 and nadelIronwood < 3} [“Rematch for a better pin?”]
    ~ revancheIronwood = true
    Always, pal. #sprecher:bigJoe #stimmung:lacht
    ~ beginnePartie("ironwood.clubkampf")
    -> END
+ [“See you later, Big Joe.”]
    -> END

// ---------------------------------------------------------------- Die Feier

=== feier_einladung ===
Tonight we celebrate, pal! Laurie's back. #sprecher:bigJoe #stimmung:froh
Are you staying? It'll get late. #sprecher:bigJoe #stimmung:laechelt
* [“I'm staying.”]
    -> feier
* [“I'd rather turn in early.”]
    ~ feierAbgelehnt = true
    Tomorrow's another day, pal. The ham will keep. #sprecher:bigJoe #stimmung:laechelt
    -> END

=== feier ===
// Kapitel 28 (Roman): das Fest; bei Big Joes Pokal wird es kurz leise.
~ feierGesehen = true
{not kaufGesehen:
    First Big Joe sends you shopping with Priya: bread, juice, streamers. At the register Priya adds faster than the register. #sprecher:erzaehler #szenenbild:brueckeFeierEinkauf
    Then Hank stands on the ladder hanging garlands and grumbles at every single one. When the third one falls down again, he gives up. #sprecher:erzaehler #szenenbild:brueckeFeierGirlanden
}
{kaufGesehen:
    Big Joe gets a ham out of the chest freezer in his garage. Priya gives a speech about load-bearing structures. You all applaud. #sprecher:erzaehler #musik:ironwood.feier #uhr:abend #szenenbild:feierGarage
- else:
    Big Joe fetches a ham from the cold room. #sprecher:erzaehler #musik:ironwood.feier #uhr:abend #szenenbild:aus
    Priya gives a speech about load-bearing structures. You all applaud. #sprecher:erzaehler #schwenk:priya
}
Hank, who usually says three words a day, tells Mom what became of everyone. In order, with years. #sprecher:erzaehler #schwenk:hank
Laurie first came {kaufGesehen:to the cafeteria|here} at nine, holding her father's hand. Touched the steel board and said: It's cold. #sprecher:bigJoe #stimmung:froh #schwenk:held
I'd already bought the trophy for 2001. Beforehand. #sprecher:bigJoe #stimmung:nachdenklich
That's how sure I was. #sprecher:bigJoe #stimmung:nachdenklich
Where is it? #sprecher:mutter #stimmung:ueberrascht #musik:aus
In the cupboard. {kaufGesehen:Over in the house.|At my place.} #sprecher:bigJoe #stimmung:traurig
I couldn't give it back. And I couldn't put it on display either. #sprecher:bigJoe #stimmung:traurig
Mom lays her hand on his arm. Nothing more. #sprecher:erzaehler #pause:2
You've never seen Mom like this: red cheeks, sleeves pushed up, between Big Joe, Hank and Priya, who call her Laurie. #sprecher:erzaehler #musik:ironwood.feier
At one o'clock Big Joe sings. At half past one Juno's eyes close. #sprecher:erzaehler #uhr:1
// Spieltest Akt 2 (8.12.2026, Bündel A): Die Feier endet in der Nacht; Big Joes Morgen danach
// (big_joe_clubkampf.morgen) beginnt am Morgen, nicht um halb zwei in freier Oberwelt.
{kaufGesehen:
    In the morning you all go back to the cafeteria. There are still boxes to carry. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
- else:
    In the morning the cafeteria smells of cold coffee. #sprecher:erzaehler #uhr:morgen #szenenbild:brueckeKantineMorgen
}
~ setzeZustand("ironwood.bigJoe", 1.4, "zustand.schlechtGeschlafen")
-> END

// ---------------------------------------------------------------- Mama

=== mama ===
{
// Hinweis, falls das Gespräch über das Foto zu Hause verloren ging (etwa durch Neuladen mitten im
// Dialog): Oma Ruth bietet die Heimfahrt dann noch einmal an (Chaos-Prüfung, 14.11.2026).
- fotoGefunden and not mamaFotoGesehen:
    There's a free seat at the table by the window. Mom hasn't seen the photo in your bag yet. #sprecher:erzaehler
    Grandma Ruth on Elm Street knows when the next bus home leaves. #sprecher:erzaehler
    -> END
- not mamaFotoGesehen:
    There's a free seat at the table by the window. Big Joe never puts anyone there. #sprecher:erzaehler
    -> END
- not mamaInKantine: -> mama_ankunft
- ausgangIronwoodMama == "" or ausgangIronwoodMama == "abgebrochen": -> mama_partie_angebot
- not mamaSpielt: -> mama_nach_partie
- not lernkarteFaktorenwaage: -> mama_karte
- else: -> mama_alltag
}

// Kapitel 27, zweiter Teil (Roman): Stille beim Eintreten, dann das Ironwood-Thema warm.
=== mama_ankunft ===
// Nach der Partie öffnet die App den Dialog wieder, mit dem sie begann: hier den Eingangsdialog.
// Dann gleich zur Reaktion auf das Ergebnis, nicht noch einmal die Ankunft (schwacher
// Spieler-Durchlauf, 24.11.2026).
{mamaInKantine: -> mama}
~ mamaInKantine = true
// Szenenbild (29.11.2026): Fahrt und Warten vor Oma Ruths Haus, bevor die Kantine zu sehen ist.
You drive on Saturday, in the car, Juno in the back seat. Mom talks about the weather the whole way. #sprecher:erzaehler #szenenbild:autofahrtIronwood #uhr:10+2
At the iron bridge she goes quiet. #sprecher:erzaehler
In front of the house with the window boxes she sits for a minute, hands on the steering wheel. #sprecher:erzaehler #pause:2
What she and Grandma Ruth say at the door, you don't know. You stay in the car. #sprecher:erzaehler
Some things don't belong to you. #sprecher:erzaehler
In the cafeteria the stove is rumbling. Hank and Priya are already there, in their work jackets. #sprecher:erzaehler #musik:aus #schwenk:hank #szenenbild:aus #gehe:held>19,15>nebenbei
// Auftritt (Befund des Autors, 26.11.2026): Mama wartet unsichtbar in der Tür (orte.json,
// auftritt.wartet „nicht mamaInKantine“) und kommt mit dieser Zeile herein, zu Big Joe.
When Mom appears in the doorway, it goes as quiet as a church. #sprecher:erzaehler #schwenk:kantineAusgang #gehe:mama>18,17>nebenbei
// Mama geht nebenbei durch den Raum (gehdauer.py, 3.12.2026: 26 Felder, sonst 8 s gesperrt); sie
// spricht erst vier Zeilen später, die Zeilen dazwischen erzählen ihren Weg.
// Der Held geht nebenbei mit nach vorn (Spieler-Durchlauf 29.11.2026: Vom Eingang bis zum
// Stahlbrett war „Weiter“ bei „Am Stahlbrett“ über 8 Sekunden gesperrt).
Big Joe straightens up. He says nothing, she says nothing. #sprecher:erzaehler #schwenk:bigJoe
// Spieltest P6 Akt 2 (8.12.2026): Die Umarmung kam, bevor Mama nach 26 Feldern da war.
Her footsteps on the floorboards are the only sound. #sprecher:erzaehler #gehe:mama>25,9
She walks the whole length of the long room. #sprecher:erzaehler #gehe:mama>30,8;held>34,7>nebenbei
He comes three steps toward her and holds her as if she might break. #sprecher:erzaehler #gehe:bigJoe>31,8 #schwenk:bigJoe #pause:2
Laurie. #sprecher:bigJoe #stimmung:ueberrascht
You could have rung the bell again. #sprecher:mutter #stimmung:bitter
I know. #sprecher:bigJoe #stimmung:bitter
I would have opened the door. #sprecher:mutter #stimmung:nachdenklich
I know. Now. #sprecher:bigJoe #stimmung:nachdenklich #musik:karte #gehe:bigJoe>33,6>nebenbei;mama>33,7>nebenbei
-> mama_partie_angebot

// Gehdauer (gehdauer.py, 3.12.2026): Kommt {held} nach einer abgebrochenen Partie wieder herein,
// beginnt der Weg an der Tür (26 Felder); der Held geht nebenbei, der Dialog wartet nicht.
=== mama_partie_angebot ===
At the steel board. Mom has White. #sprecher:erzaehler #gehe:held>34,7>nebenbei #schwenk:held
She looks at the pieces, one after another, as if she had to remember their names. #sprecher:erzaehler
+ [“I'm ready.”]
    Her hand trembles as she touches the first pawn. Queen's pawn, two squares. You put yours against it, and she pushes the one next to it. #sprecher:erzaehler
    Queen's Gambit. She got that from me. #sprecher:bigJoe #stimmung:froh
    ~ beginnePartie("ironwood.mama")
    -> END
+ [“In a minute, Mom.”]
    I'm not running away. Not anymore. #sprecher:mutter #stimmung:laechelt
    -> END

=== mama_nach_partie ===
// Nach der Partie nur Ergebnis, Heft und „Ab jetzt fahre ich mit“ (Gutachten L1.1); der Moment
// selbst liegt in der Partie (mama_moment_angriff).
~ mamaSpielt = true
{ausgangIronwoodMama:
- "sieg":
    {endeIronwoodMama == "aufgabe":Mom lays down her king.|You played it to the end.} You won. #sprecher:erzaehler
    It's the only thing that day that doesn't matter. #sprecher:erzaehler
- "remis":
    You played it to the end. A draw. #sprecher:erzaehler
    It's the only thing that day that doesn't matter. #sprecher:erzaehler
- else:
    {endeIronwoodMama == "aufgabe":You lay down your king.|You played it to the end.} Mom won. #sprecher:erzaehler
    It's the only thing that day that doesn't matter. #sprecher:erzaehler
}
{turnierheftBekommen: -> heft_satz ->}
And from now on I'm coming along. To the tournaments. #sprecher:mutter #stimmung:froh
Somebody has to keep an eye on the clock. #sprecher:mutter #stimmung:froh
You play too slowly. #sprecher:mutter #stimmung:laechelt
Your mother, if I may say so, plays better than she lies. #sprecher:ambrose #stimmung:lachtOhneSpott
Juno glues the photo into her journal. #sprecher:erzaehler
With glitter. This time, yes. #sprecher:juno #stimmung:froh
-> END

// ---------------------------------------------------------------- Partiemomente (Roman, Kap. 27/28)
// Feste Momente in den Partien (begegnungen.json, momente). Sie sagen nichts über die Stellung,
// was nicht in jeder Partie stimmt: Die Engine wartet nicht auf das Bild aus dem Roman.

=== mama_moment_rost ===
Mom slows down. She calculates, pulls her hand back and says a word you've never heard from her. #sprecher:erzaehler
Rusty. Like an old gate. #sprecher:mutter #stimmung:lachtOhneSpott
There's oil in the cupboard. #sprecher:bigJoe #stimmung:lacht
-> END

=== mama_moment_angriff ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{mamaMomentGesehen: -> END}
~ mamaMomentGesehen = true
// Gutachten L1.1: Das Bild von 2001 und „Ich hab ihn gesehen“ fallen in der Partie, unabhängig vom
// Ausgang; als Einblendung, nicht als Aussage über die Stellung der Engine.
// Spieltest P6 Akt 2 (8.12.2026): Der Moment kommt nach Zug 28 in jeder Stellung (Mama hatte
// schon keine Dame mehr). Deshalb erzählt er das Bild von 2001, nicht das Brett.
Mom plays faster now, beautiful and determined, the way she used to. #sprecher:erzaehler
Then a picture slides in front of the board, the final of 2001. Her queen, far forward. #sprecher:erzaehler #musik:aus #bild:schraege
Behind it, on the same diagonal, the square her rook wanted. And her opponent's bishop, in the corner. #sprecher:erzaehler
You go cold. It isn't this game. But Mom looks at the board as if it were. #sprecher:erzaehler #pause:2
* [“Ambrose.”]
- I see it. #sprecher:ambrose #stimmung:ueberrascht
* [“What do I do?”]
- He is silent. The stove rumbles. #sprecher:erzaehler #pause:2
You play chess. With your mother. #sprecher:ambrose #stimmung:nachdenklich #bild:aus
She didn't come here to be spared. #sprecher:ambrose #stimmung:nachdenklich
Mom's hand is already hovering over the board. Then she stops. #sprecher:erzaehler
She isn't looking at her attack. Her eyes travel along the diagonals, square by square, into every corner. #sprecher:erzaehler #pause:3
Big Joe has closed his eyes. Mom pulls her hand back. #sprecher:erzaehler
I saw it. The bishop. #sprecher:mutter #stimmung:hatIhnGesehen #musik:mama.vollstaendig
This time I saw it. #sprecher:mutter #stimmung:hatIhnGesehen
She grips the edge of the table with both hands. Big Joe's eyes are wet, and he couldn't care less. #sprecher:erzaehler
-> END

=== clubkampf_schraubstock ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{schraubstockGesehen: -> END}
~ schraubstockGesehen = true
He puts a piece down, and it stays there. Then the next one beside it. #sprecher:erzaehler
Each one holds one of yours in place. #sprecher:erzaehler
Whatever hangs on it can't get away. #sprecher:bigJoe #stimmung:nachdenklich
That's chess too. No spark, not a single one. #sprecher:ambrose #stimmung:laechelt
And yet everything stands exactly where it has to. #sprecher:ambrose #stimmung:laechelt #pause
The bridge builder would have liked him. #sprecher:ambrose #stimmung:still #pause
-> END

=== clubkampf_stimmt_es ===
// Lektorat 19.11.2026: Der Moment kommt einmal, nicht in jeder Revanche wieder.
{stimmtEsGesehen: -> END}
~ stimmtEsGesehen = true
// Gutachten L1.5: die Wahlen hintereinander, damit „Dann spiel es.“ immer fällt.
{feierGesehen:Big Joe rubs his face with both hands. When he takes them away, it takes him a moment to find the board again.|Big Joe rubs his face with both hands. Then he looks at the board for a long time.} #sprecher:erzaehler
Back rank. Always. #sprecher:erzaehler
Is it sound? #sprecher:ambrose #stimmung:nachdenklich #musik:aus #pause:2
This time he's the one asking. Not you. #sprecher:erzaehler
* [Count. Three times.]
- * [“It's sound.”]
- Then play it. #sprecher:ambrose #stimmung:froh
And look him in the face while you do. That's half of it. #sprecher:ambrose #stimmung:laechelt
-> END

// Kapitel 27: Mamas Satz unter dem Finale (Tunnel, nur mit dem blauen Heft).
=== heft_satz ===
Mom opens the blue notebook, gets up and takes the ballpoint pen out of Big Joe's breast pocket without asking. #sprecher:erzaehler #gehe:mama>bigJoe
Under “Final. May 12, 2001” she writes a single sentence: “It happens to everyone. Me too.” #sprecher:erzaehler #bild:heft_neuer_satz #gehe:held>34,7>nebenbei
She turns the page. On the next page there are three sentences in your handwriting. #sprecher:erzaehler #bild:aus #schwenk:mama
You've been writing in my notebook. #sprecher:mutter #stimmung:ueberrascht
* [“Grandma said …”]
- I know what Grandma said. Keep writing. #sprecher:mutter #stimmung:laechelt
->->

// Lernkarte aus der Lektion (RO11, 15.11.2026): Nach dem Damengambit erklärt Mama, was der Bauer
// kauft, und gibt die Faktorenwaage.
=== mama_karte ===
~ lernkarteFaktorenwaage = true
Queen's Gambit. A pawn offered, and in return time and the center. #sprecher:mutter #stimmung:nachdenklich #brett:damengambit
Anyone who only counts pieces will never understand it. #sprecher:mutter #stimmung:nachdenklich
{hatKarteFaktorenwaage:
    But you've known that for a long time. You even have the card for it. #sprecher:mutter #stimmung:laechelt
- else:
    She lays a card in front of you, worn at the corners: a scale with four pans. #sprecher:erzaehler
    This was in my old chess box at Grandma Ruth's. Put everything on the scale, not just the wood. #sprecher:mutter #stimmung:laechelt
    ~ gibKarte("faktorenwaage")
}
-> END

=== mama_alltag ===
{~Back rank, always the back rank. Don't tell Joe.|I bought myself a pocket chess set. For the night shift.|Twenty-five years. And the pieces feel like yesterday.} #sprecher:mutter #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Hank und Priya

=== hank ===
{not amplatz: -> hank_unterwegs}
{
// Hanks Reihe erst nach Big Joe: Die Quest „Clubkampf in Ironwood“ wartet zuerst auf Big Joe und
// dann auf Hanks Reihe; vorher bestanden, hing sie für immer (Chaos-Prüfung, 14.11.2026).
- not bigJoeGetroffen:
    A man in overalls stands alone between the tables and barely looks up. #sprecher:erzaehler
    See Big Joe first. He decides who plays here. #sprecher:hank #stimmung:neutral
    -> END
- not hankGetroffen:
    ~ hankGetroffen = true
    A man in overalls stands alone between the tables and watches you come over. #sprecher:erzaehler
    Hank. Pinned. #sprecher:hank #stimmung:neutral
    Can't move. Like me after the night shift. #sprecher:hank #stimmung:laechelt
    -> hank_reihe
- not reiheHankBestanden: -> hank_reihe
- reihePriyaBestanden and nadelIronwood == 0 and not hankPartieGeschafft(): -> hank_partie
- else:
    {~Well done. That's all I'm saying.|Night shift, then chess, then sleep. Mostly.} #sprecher:hank #stimmung:laechelt
    -> END
}

=== hank_reihe ===
Pins. Want some? #sprecher:hank #stimmung:laechelt
+ [“Yes.”]
    ~ beginneAufgaben("ironwood.reiheHank")
    -> END
+ [“In a minute.”]
    -> END

// Partie gegen Hank bestanden: einmal gewonnen oder remis (zählt wie bei den Clubpartien).
=== function hankPartieGeschafft() ===
~ return siegeIronwoodHankPartie + remisIronwoodHankPartie > 0

=== big_joe_hank_partie_offen ===
The puzzles are done, pal. But a game against Hank comes with it. #sprecher:bigJoe #stimmung:laechelt
If you can last a game against Hank, you can last mine. He's standing between the tables. #sprecher:bigJoe #stimmung:laechelt
-> END

// Pflichtpartie gegen Hank (Auftrag des Autors, 14.12.2026), nach beiden Aufgabenreihen.
=== hank_partie ===
{ausgangIronwoodHankPartie == "niederlage": -> hank_partie_wieder}
Hank points at an empty chair without a word. #sprecher:erzaehler #schwenk:hank
Puzzles are one shift. A game is the whole week. #sprecher:hank #stimmung:neutral
You playing? #sprecher:hank #stimmung:neutral
* [“I'm playing.”]
    Hank nods once. #sprecher:erzaehler #schwenk:hank
    ~ beginnePartie("ironwood.hankPartie")
    -> END
* [“In a minute.”]
    I'm here. #sprecher:hank #stimmung:neutral
    -> END

=== hank_partie_wieder ===
Another shift? #sprecher:hank #stimmung:neutral
* [“One more.”]
    ~ beginnePartie("ironwood.hankPartie")
    -> END
* [“Later.”]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`).
=== hank_partie_danach ===
{ausgangIronwoodHankPartie:
- "sieg":
    Well played. That's all I'll say. #sprecher:hank #stimmung:laechelt
    Go to Big Joe. He's at the steel board. #sprecher:hank #stimmung:neutral
    -> END
- "remis":
    A draw. Nobody got loose. #sprecher:hank #stimmung:neutral
    That's enough. Go to Big Joe, he's at the steel board. #sprecher:hank #stimmung:laechelt
    -> END
- "niederlage":
    Hank is already setting up the pieces again. #sprecher:erzaehler #schwenk:hank
    Let go too early. Then it was over. #sprecher:hank #stimmung:neutral
    Another one? #sprecher:hank #stimmung:neutral
    * [“One more.”]
        ~ beginnePartie("ironwood.hankPartie")
        -> END
    * [“Later.”]
        -> END
- else:
    -> hank
}

=== priya ===
{not amplatz: -> priya_unterwegs}
{
- not priyaGetroffen:
    ~ priyaGetroffen = true
    A young woman with a hard hat and a notebook waves at you. In the notebook: bridges and chess diagrams. #sprecher:erzaehler
    {bigJoeGetroffen:I'm Priya, the one with the statics. Co-op student.|Priya. Co-op student.} #sprecher:priya #stimmung:froh
    I want to build bridges someday. And skewers are like a statics calculation! #sprecher:priya #stimmung:laechelt
    {reiheHankBestanden: -> priya_reihe}
    But Hank first. Big Joe wants it that way. #sprecher:priya #stimmung:laechelt
    Engineering: foundation first. #sprecher:priya #stimmung:laechelt
    -> END
- not reiheHankBestanden:
    Hank first, then me. Foundation first! #sprecher:priya #stimmung:laechelt
    -> END
- not reihePriyaBestanden: -> priya_reihe
- else:
    {~In a skewer the more valuable piece stands in front. It has to move, and the one behind it falls. Statics!|Attack the valuable piece first, then take the one behind it. Engineering.|The bridge over the canal is old, but well calculated. I wonder who built it?} #sprecher:priya #stimmung:laechelt
    -> priya_wahl
}

=== priya_reihe ===
Skewers and false protection. Ready for a little statics? #sprecher:priya #stimmung:laechelt
+ [“Ready.”]
    ~ beginneAufgaben("ironwood.reihePriya")
    -> END
+ [“In a minute.”]
    -> END

// ---------------------------------------------------------------- Räuberschach mit Priya
// Varianten schon in Akt 2 (Wunsch des Autors 12.12.2026): Priya hat Räuberschach als Kind im
// Ferienlager Pinewood bei Ezra gelernt (dort gibt es es in Akt 4 auch). Begegnung
// ironwood.raeuberschach; ausgangIronwoodRaeuberschach setzt die Hülle.

=== priya_wahl ===
+ {not varianteRaeuberschachGelernt} [“What's Losing Chess?”]
    -> priya_raeuberschach_erstmals
+ {varianteRaeuberschachGelernt} [“A game of Losing Chess?”]
    {raeuberVonZwillingen and ausgangIronwoodRaeuberschach == "": -> priya_kennt_zwillinge}
    -> priya_raeuber
+ [“See you later.”]
    -> END

=== priya_kennt_zwillinge ===
You know it? Who taught you? #sprecher:priya #stimmung:ueberrascht
* [“Some twins in Cedar Creek.”]
- Then they were at summer camp in Pinewood too. Ezra, the counselor, gives away his queen there on the second move. On purpose. #sprecher:priya #stimmung:lacht
-> priya_raeuber

=== priya_raeuberschach_regel ===
{not varianteRaeuberschachGelernt:
    ~ lehreRaeuberschachOffen = true
}
~ varianteRaeuberschachGelernt = true
Losing Chess. Whoever gets rid of all their pieces first wins. And capturing is compulsory: if you can capture, you must. #sprecher:priya #stimmung:froh #brett:raeuberschach
The king is just an ordinary piece. There's no check, and it can be captured too. #sprecher:priya #stimmung:laechelt
->->

=== priya_raeuberschach_erstmals ===
-> priya_raeuberschach_regel ->
At summer camp in Pinewood, Ezra, the counselor, won with it every evening. He gave away his queen on the second move, on purpose. #sprecher:priya #stimmung:lacht
{ambroseDa():
    Losing in order to win. A strange kind of statics. #sprecher:ambrose #stimmung:nachdenklich
}
One game? #sprecher:priya #stimmung:laechelt
+ [“One game.”]
    -> priya_raeuber
+ [“Another time.”]
    I'm here. Between two shifts. #sprecher:priya #stimmung:laechelt
    -> END

=== priya_raeuber ===
{lehreRaeuberschachOffen: -> lehre_priya}
~ beginnePartie("ironwood.raeuberschach")
Priya closes her notebook and pushes her pieces forward as if she can't get rid of them fast enough. #sprecher:erzaehler #schwenk:priya
-> END

=== priya_raeuberschach_danach ===
{lehrpartieGespielt: -> lehre_priya_danach}
{ausgangIronwoodRaeuberschach:
- "sieg":
    All gone! You gave yours away better than I did. #sprecher:priya #stimmung:lacht
- "remis":
    A draw in Losing Chess. I'm writing that down. #sprecher:priya #stimmung:froh
- "abgebrochen":
    We'll keep playing when you have time. #sprecher:priya #stimmung:laechelt
- else:
    {endeIronwoodRaeuberschach != "aufgabe":Mine are all gone! You paid too much attention, and in Losing Chess that's a mistake.|You're giving up? In Losing Chess you give away pieces, not the game.} #sprecher:priya #stimmung:lacht
}
Another one? #sprecher:priya #stimmung:laechelt
+ [“Another one.”]
    -> priya_raeuber
+ [“Explain it again.”]
    -> priya_raeuberschach_regel ->
    -> END
+ [“Later.”]
    -> END

// ---------------------------------------------------------------- Gegenstände

=== pokalregal ===
{kaufGesehen:
    The shelf is empty. The trophies are in Big Joe's garage. #sprecher:erzaehler
    Only the brass plate is still there: 2001. #sprecher:erzaehler
    -> END
}
{pokalregalGesehen:
    The gap in the shelf is still there, as wide as a hand. Beneath it the brass plate: 2001. #sprecher:erzaehler
    -> END
}
~ pokalregalGesehen = true
Thirty years of the works club stand packed together in the trophy shelf. #sprecher:erzaehler
Except in one spot. A gap as wide as a hand. #sprecher:erzaehler #bild:pokalluecke_2001
Beneath it a little brass plate: 2001. #sprecher:erzaehler
-> END

=== stahlbrett ===
{kaufGesehen:
    Where the steel board stood there's an empty crate now. Hank and Priya carried the board out. #sprecher:erzaehler
    -> END
}
A chessboard of steel. The squares ground bright and tempered dark, the welds along the edge as thick as fingers. #sprecher:erzaehler #bild:stahlbrett
{ambroseDa():
    Steel for the board, wood for the pieces. A man who knows what has to be hard and what doesn't. #sprecher:ambrose #stimmung:laechelt
}
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Hank, sonst wie bisher.
=== hank_reihe_danach ===
{not reiheHankBestanden: -> hank}
{reiheHankFehlerfrei:All pinned. Nobody ran off.|Pinned is pinned. Nobody's running off now.} #sprecher:hank #stimmung:laechelt
Now Priya. She'll calculate skewers at you till your head buzzes. #sprecher:hank #stimmung:neutral
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Priya, sonst wie bisher.
=== priya_reihe_danach ===
{not reihePriyaBestanden: -> priya}
{reihePriyaFehlerfrei:The statics hold! Every skewer landed.|The statics hold! The skewers landed.} #sprecher:priya #stimmung:froh
{hankPartieGeschafft():Now there's only Big Joe left. He plays for the pin himself.|Now Hank wants to play you, a whole game. Only then Big Joe.} #sprecher:priya #stimmung:laechelt
And after that I'll show you Losing Chess. I brought it back from summer camp in Pinewood. #sprecher:priya #stimmung:froh
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht big_joe auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== big_joe_nach_revanche ===
~ revancheIronwood = false
{
- ausgangIronwoodClubkampf == "sieg":
    You won, pal. Not enough for a better pin, though. #sprecher:bigJoe #stimmung:laechelt
    Cleanly played all the same. #sprecher:bigJoe #stimmung:laechelt
- ausgangIronwoodClubkampf == "remis":
    A draw, pal. Like a shift without an accident; the pin stays. #sprecher:bigJoe #stimmung:neutral
- ausgangIronwoodClubkampf == "niederlage":
    This time I won, pal. You keep your pin. #sprecher:bigJoe #stimmung:laechelt
    You earned it. #sprecher:bigJoe #stimmung:laechelt
- else:
    -> big_joe
}
+ {nadelIronwood < 3} [“Once more.”]
    ~ revancheIronwood = true
    ~ beginnePartie("ironwood.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt bigJoe zu manchen Stunden
// woanders hin (Bank vor dem Blumenbeet draußen (nachts ist er in der Kantine am Platz));
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== big_joe_unterwegs ===
Big Joe sits outside on a bench in front of the flowerbed, jacket open, a thermos between his boots. #sprecher:erzaehler
Shift's over. {kaufGesehen:Later I've still got some tidying up to do.|The cafeteria gets me back later.} #sprecher:bigJoe #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt hank zu manchen Stunden
// woanders hin (Bank am Bahnsteig (nachts ist er in der Kantine am Platz));
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== hank_unterwegs ===
Hank sits alone on a bench on the platform, pushing a piece across his knee with his thumb. #sprecher:erzaehler
Off work. #sprecher:hank #stimmung:neutral
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt priya zu manchen Stunden
// woanders hin (Bank am Bahnsteig (nachts in der Kantine am Platz));
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== priya_unterwegs ===
Priya sits on a bench on the platform, her hard hat beside her, sketching a bridge in her notebook. #sprecher:erzaehler
Off work. The statics keep calculating anyway, in my head. #sprecher:priya #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_priya ===
The first time, I build with soft concrete. It's just for learning, so it doesn't count. #sprecher:priya #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("ironwood.raeuberschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("ironwood.raeuberschach")
    -> END

=== lehre_priya_danach ===
{lehrpartieAusgang:
- "sieg": You won! You've got the statics down. #sprecher:priya #stimmung:froh
- "remis": A draw. The foundation's in place, at least. #sprecher:priya #stimmung:laechelt
- "abgebrochen":
    ~ lehreRaeuberschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:priya #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You stopped building? All right. The concrete is still soft anyway.|I won, even with soft concrete. Before you move, check what you'll have to capture.} #sprecher:priya #stimmung:nachdenklich
}
And now a real one? #sprecher:priya #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("ironwood.raeuberschach")
    -> END
+ [“Not now.”]
    -> END
