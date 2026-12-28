// Ort: Port Delacroix außen (Akt 3): Kai mit Booten, Ruine des Musikhauses, Zelte, Turnhalle,
// Rue des Facteurs (Story-Bibel 19.4). Ambroses Geburtsort.
//
// Szenen der Bibel: Ankunft über den Deich (Ende von Szene 62), 64 Bretter sammeln (Quest
// portDelacroix.wiederaufbau, Besuch 1: vier Häuser), 65 Batiste am Kai (Begegnung
// portDelacroix.batiste, immun gegen Sprüche; beim ersten Sieg Zweite Chance und Bauernkompass statt
// Pokerface, das keine eigene Wirkung hat), Gebäckstand von Mrs. Arceneaux (Laden
// portDelacroix.gebaeckstand), Weiterreise mit dem Wüstenzug (wenn nadelPortDelacroix oder
// clubkampfPortDelacroixGewertet).
// Seit Akt 4 führt am Kai ein Luftboot in den Bayou (bayou, wenn musikhausOffen, bayou.ink).
// Einstiege wie in orte.json: ankunft_zu_fuss, deich, bayou, batiste, arceneaux, brett_haus1 bis
// brett_haus4, gebaeckstand, wuestenzug.
//
// Roman Kapitel 41, Anfang: abschied_mama am Übergang zum Wüstenzug (Mama bleibt, Geigenkasten).
// Kapitel 37 nach dem Roman: Bretter erbitten (niemand schlägt die Tür zu), Batiste am Boot,
// Slicks Postkarte am Abend; Ambrose fehlt, in seinem Kopf ist es still „wie wenn ein Zahn fehlt“.
// Runde 11 (13.11.2026): Ankunft nach dem Roman (roman/akt3_teil2.md, Kapitel 35): die braune
// Wasserlinie an allen Häusern, die Ruine des Musikhauses, die Trompete zwischen Trauer und Tanz.
//
// Ambrose schweigt nach dem Vorwurf (Szene 63) bis zur Familie (Szene 68,
// ambroseSprichtWieder); seine Zeilen hängen daran. Variablen: ausgangPortDelacroixBatiste und
// nadelPortDelacroix setzt die Hülle (R42), die übrigen setzt Ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL oeffneLaden(laden)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

VAR hatKarteBauernkompass = false
VAR celesteNachPartieGesehen = false
VAR held = "Du"
VAR ankunftPortDelacroixGesehen = false
// Das Ende des Brettersammelns spielt beim Betreten der Turnhalle (orte.json, Eingang).
VAR bretterTurnhalleGesehen = false
VAR ambroseSprichtWieder = false
VAR brettersammelnBegonnen = false
VAR bretterGesammelt = 0
VAR brettHaus1Gesehen = false
VAR brettHaus2Gesehen = false
VAR brettHaus3Gesehen = false
VAR brettHaus4Gesehen = false
VAR batisteGetroffen = false
VAR batisteKarteGegeben = false
VAR ausgangPortDelacroixBatiste = ""
VAR arceneauxGetroffen = false
VAR nadelPortDelacroix = 0
VAR musikhausOffen = false
// Aus port-delacroix-turnhalle.ink und desert-springs: Saal fertig, Schild noch nicht aufgehängt. Hier nur gelesen.
VAR simultanGedankt = false
VAR nadelDesertSprings = 0
VAR bayouOffen = false
VAR hatGummistiefel = false
VAR nadelSummitCity = 0
VAR angesehenBauzaun = false
VAR abschiedPortDelacroixGesehen = false
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
// Aus port-delacroix-turnhalle.ink: Clubkampf gewertet (Sieg, Remis oder Notausgang nach drei
// Niederlagen). Der Wüstenzug fährt auch ohne Nadel. Hier nur gelesen.
VAR clubkampfPortDelacroixGewertet = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
VAR stunde = 12
VAR mamaVorausDelacroix = false

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftPortDelacroixGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): an den Fassaden ist kein Flutstrich gezeichnet (Bildwunsch); pd9StrichQ16 ist die Fahrbahnmarkierung. Die Türen am Kai sind fleckig.
    The levee path ends at the quay of Port Delacroix. The faded brown mark runs along every house. #sprecher:erzaehler #schwenk:pd01KreolhausRosa
    -> END
}
~ ankunftPortDelacroixGesehen = true
{mamaVorausDelacroix: At the end of the levee Mom is waiting, rubber boots on her feet. #sprecher:erzaehler}
This air. Salt and wood. #sprecher:ambrose #stimmung:fern
And tar. And something sweet that's rotting: the magnolias. #sprecher:ambrose #stimmung:fern
I know this air. #sprecher:ambrose #stimmung:fern
* [“You were born here.”]
- I left here. That's not the same thing. #sprecher:ambrose #stimmung:bitter
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 28): keine Palme im Ausschnitt, Planen nur auf der Ruine.
Narrow houses with wrought-iron balconies, shutters in green and blue. #sprecher:erzaehler #schwenk:pd01KreolhausRosa
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 29): kein Flutstrich im Bild (Bildwunsch); die Haustür des rosa Hauses ist unten fleckig. Der Schwenk bleibt am Haus (pd9StrichQ16 ist die Fahrbahnmarkierung).
// Befund des Autors 10.12.2026 (S3 577da793f): Die Flutlinie ist blass und leicht unregelmäßig gezeichnet, der Text folgt dem Bild.
Along the walls of the houses, at hip height, runs a faded brown mark, from house to house, a little higher here, a little lower there. #sprecher:erzaehler
* [“What's that?”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30): Mama spricht, die Kamera kommt zu ihr zurück.
- That's where the water stood. #sprecher:mutter #stimmung:nachdenklich #pause #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 31): die Ruine hat ein eingebrochenes Dach mit Planen und vernagelte Fenster.
Further along the quay stands a house with a caved-in roof, tarps over it, the windows boarded up. #sprecher:erzaehler #schwenk:pd18MusikhausRuine
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 32): das Schild „MAISON DE MUSIQUE“ hängt im Bild über der Tür (Bildwunsch: Ruine ohne Schild, dann der alte Satz).
Above the entrance only two bent screws are left. The sign has fallen off; inside, it lies among the planks. #sprecher:erzaehler
The music hall. My father tuned the organ in there. #sprecher:ambrose #stimmung:fern
I used to sit under the gallery and wait until he was finished. #sprecher:ambrose #stimmung:fern
* [Wait]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 33): Ambrose ist Geist neben dem Helden und kann nicht gehen; Kamera zurück zu ihm.
- He stands quite still and looks across. For a long time. #sprecher:erzaehler #schwenk:held #geist:ambrose
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): das Zelt (pd6Zelt) steht vor der Turnhalle, nicht neben der Ruine.
From a tent in front of the gym comes a trumpet, slow at first, then suddenly fast, as if it can't make up its mind. #sprecher:erzaehler #musik:karte #schwenk:pd6Zelt
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 30 und 35): Mama spricht im Bild; sie ist Begleiterin und kann nicht geführt gehen, deshalb verabschiedet sie sich zuerst und blendet dann aus.
I'm going to the relief tent, they need hands there. The tournament is in the gym. #sprecher:mutter #stimmung:ernst #schwenk:held
See you tonight. #sprecher:mutter #stimmung:ernst
She sets off, over to the tent. #sprecher:erzaehler #gehe:mutter>pd6Zelt #schwenk:pd6Zelt
-> END

=== deich ===
Back onto the levee path to the ferry. #sprecher:erzaehler
-> END

=== wuestenzug ===
{(nadelPortDelacroix > 0 or clubkampfPortDelacroixGewertet) and not abschiedPortDelacroixGesehen: -> abschied_mama}
{nadelPortDelacroix > 0 or clubkampfPortDelacroixGewertet:
    On the timetable: desert train west, stop at the canyon. The train is already waiting. Beyond the mountains lies Desert Springs. #sprecher:erzaehler
    {tageszeit == "morgen":
        It rattles for hours through flat red country until it stops at the canyon at noon. #sprecher:erzaehler #uhr:tag #szenenbild:zugWueste
    - else:
        At this hour only the slow train runs. It stops everywhere and takes all night. #sprecher:erzaehler #uhr:nacht
        Then it rattles through flat red country until it stops at the canyon. #sprecher:erzaehler #uhr:tag+1 #szenenbild:zugWueste
    }
- else:
    The timetable lists the desert train west, stop at the canyon. First you want to finish something here. #sprecher:erzaehler
}
-> END

// Ansehen am Fahrplan (Befund des Autors, 25.12.2026, IMG_3079): Nach dem Abschied fand man den Zug nicht
// wieder; wie auf den anderen Strecken fährt man vom Fahrplan aus. Fahrt wie im Übergang wuestenzug.
=== fahrplan_wueste ===
{nadelPortDelacroix == 0 and not clubkampfPortDelacroixGewertet:
    The timetable lists the desert train west, stop at the canyon. First you want to finish something here. #sprecher:erzaehler
    -> END
}
{not abschiedPortDelacroixGesehen: -> abschied_mama}
On the timetable: desert train west, stop at the canyon. The train is already waiting. Beyond the mountains lies Desert Springs. #sprecher:erzaehler
+ [Board the desert train]
    You get on. #sprecher:erzaehler #fahrzeug:wuestenzugFahrt>abfahrt:held
    {tageszeit == "morgen":
        It rattles for hours through flat red country until it stops at the canyon at noon. #sprecher:erzaehler #uhr:tag #szenenbild:zugWueste
    - else:
        At this hour only the slow train runs. It stops everywhere and takes all night. #sprecher:erzaehler #uhr:nacht
        Then it rattles through flat red country until it stops at the canyon. #sprecher:erzaehler #uhr:tag+1 #szenenbild:zugWueste
    }
    ~ reise("wegDelacroixDesert.canyonpfad", "zurueckDelacroix")
    -> END
+ [Stay a while]
    -> END

// Roman Kapitel 41, Anfang: Mama bleibt im Notzelt; der Held fährt allein mit dem Geigenkasten.
=== abschied_mama ===
~ abschiedPortDelacroixGesehen = true
// Spieltest Akt 3 (234, Bündel A und D): Abschied am Morgen, die Fahrt dauert bis Mittag, und
// der Zug fährt wirklich: am Ende reise() zum Canyonpfad, auch wenn man Mama am Bahnhof anspricht
// statt den Übergang zu nehmen (sonst blieb der Held nach dem Abschied in Port Delacroix).
In the morning the desert train heading west rolls into the station. Mom is staying here; the relief tent needs her for a few more days. #sprecher:erzaehler #gehe:mamaBahnhof>held #uhr:morgen #fahrzeug:wuestenzugFahrt>ankunft
Go, {held}. In six months you've come further than I did in twenty-five years. #sprecher:mutter #stimmung:laechelt
Beyond the canyon is Desert Springs. Miss Odile says there's a girl there who sacrifices faster than other people think. #sprecher:mutter #stimmung:laechelt
I'll catch up with you. #sprecher:mutter #stimmung:laechelt
* [Hug Mom]
- She smells of disinfectant and the sea. #sprecher:erzaehler
// Szenenbild (29.11.2026): Die Fahrt im Wüstenzug, bis der Übergang zum Canyonpfad wechselt.
// Lektorat 1.12.2026: Wer Célestes Partie (Ambrose spricht wieder) noch nicht hatte, fährt mit
// geschlossenem Deckel; sonst sprach Ambrose im Zug, bevor er bei Henri sein Schweigen bricht.
You get on. #sprecher:erzaehler #fahrzeug:wuestenzugFahrt>abfahrt:held
{celesteNachPartieGesehen:
    On the train the violin case lies on the seat beside you. The lid is open. #sprecher:erzaehler #szenenbild:wuestenzug
    Ambrose and you talk little. It's the silence of two who have quarreled and want to start over. #sprecher:erzaehler
- else:
    The train heads west. Inside, the violin case lies on the seat beside you, its lid closed. #sprecher:erzaehler #szenenbild:zugWueste
    Not a sound comes from the case. Outside, the land turns flat and then red. #sprecher:erzaehler
}
Around noon the train stops at a lonely platform by the canyon. You get off. #sprecher:erzaehler #uhr:tag
~ reise("wegDelacroixDesert.canyonpfad", "zurueckDelacroix")
-> END

// ---------------------------------------------------------------- Bretter sammeln (Besuch 1)

=== brett_haus1 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus1Gesehen: -> haus_schon_besucht
}
~ brettHaus1Gesehen = true
// Befund 17 des Autors (10.12.2026): Der Mann war nicht zu sehen; er öffnet erst auf das Klopfen.
You knock. Shuffling steps inside, then the door opens a crack. #sprecher:erzaehler #klang:knarren
An old man looks out, nods and hands you a board through the gap. One half is lighter than the other. #sprecher:erzaehler
“The dark side stood in the water. Still plays.” #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus2 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus2Gesehen: -> haus_schon_besucht
}
~ brettHaus2Gesehen = true
A woman with a baby on her hip brings pieces in a jam jar. Two pawns are missing. #sprecher:erzaehler
She's put seashells in with them. #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus3 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus3Gesehen: -> haus_schon_besucht
}
~ brettHaus3Gesehen = true
On the Rue des Facteurs a board hangs on a living room wall like a picture. A boy climbs on a chair and takes it down. #sprecher:erzaehler
“My grandfather carved that. Take it.” #sprecher:erzaehler
“Nobody plays on a wall.” #sprecher:erzaehler
-> brett_gezaehlt

=== brett_haus4 ===
{
- not brettersammelnBegonnen: -> haus_ohne_auftrag
- brettHaus4Gesehen: -> haus_schon_besucht
}
~ brettHaus4Gesehen = true
In the window of a house with a new door stands a marble board. The owner carries it out to you herself. #sprecher:erzaehler
From a kitchen nearby comes the smell of sugared dough. #sprecher:erzaehler
-> brett_gezaehlt

=== brett_gezaehlt ===
~ bretterGesammelt = bretterGesammelt + 1
{bretterGesammelt >= 4: -> bretter_vollstaendig}
{bretterGesammelt} of 4 houses. Hammering comes from every other house. #sprecher:erzaehler
{bretterGesammelt == 1: -> brett_erstes}
-> END

// Gutachten L3.10: der Rahmen beim ersten Brett, gleich an welchem Haus.
=== brett_erstes ===
Knocking on strangers' doors, in a town where {abschiedPortDelacroixGesehen:they once|yesterday they} said you cheat. Nobody slams the door. #sprecher:erzaehler
{ambroseSprichtWieder:
    // Erst später im Spiel gesammelt (Prüfrunde 24.12.2026): Ambrose spricht längst wieder.
    {not abschiedGesehen: Look at the edges. Somebody learned on every one of them. #sprecher:ambrose #stimmung:laechelt}
    -> END
}
Nobody is talking beside you. Nobody says “move fourteen.” #sprecher:erzaehler
It's quiet in your head, for the first time since summer. It's good. #sprecher:erzaehler #pause
And it's like a missing tooth. #sprecher:erzaehler
-> END

=== bretter_vollstaendig ===
// Anwesenheit (28.11.2026): Odile und Remy sind in der Turnhalle; das Ende spielt deshalb dort
// (Eingang der Turnhalle, bretter_turnhalle), nicht vor dem letzten Haus.
Four boards on the cart. You push it to the gym. #sprecher:erzaehler
~ reise("portDelacroix.turnhalle", "turnhalleAusgang")
-> END

=== bretter_nacht ===
It's too late for today. {abschiedPortDelacroixGesehen:Miss Odile finds you a bed for the night.|You sleep in the relief tent next to Mom.} #sprecher:erzaehler #licht:nacht #uhr:nacht
->->

=== bretter_turnhalle ===
~ bretterTurnhalleGesehen = true
// Das Bild zeigt die Halle bei Tag; abends und nachts zeigt die Kamera Miss Odile.
{tageszeit == "abend" or tageszeit == "nacht":
    In the gym Miss Odile sorts what you've brought. What doesn't match, she puts together anyway. #sprecher:erzaehler #musik:odile #schwenk:odile
- else:
    In the gym Miss Odile sorts what you've brought. What doesn't match, she puts together anyway. #sprecher:erzaehler #musik:odile #szenenbild:bretterTurnhalle
}
She sings softly while she works, something in French that sounds very old. #sprecher:erzaehler
At the other end Remy is tuning his trumpet. He looks at the cart. #sprecher:erzaehler #schwenk:remy
Then he looks away. #sprecher:erzaehler
* {not abschiedPortDelacroixGesehen} [Go to the tent]
* {abschiedPortDelacroixGesehen} [Go outside]
- Remy packs away his trumpet. He and Lou head out, down to the harbor. #sprecher:erzaehler #gehe:remy>turnhalleAusgang>nebenbei;lou>turnhalleAusgang>nebenbei #szenenbild:aus
// Uhrfolge (10.12.2026): Beginnt die Stundenbrücke erst am Abend, vergeht zuerst die Nacht.
{tageszeit == "abend" or tageszeit == "nacht": -> bretter_nacht ->}
At the quay Remy rehearses with the brass band. You listen from a bollard. #sprecher:erzaehler #szenenbild:brueckeProbeKai #uhr:13
Later Remy keeps playing on his own, the trumpet against the water. #sprecher:erzaehler #szenenbild:brueckeKaiAbend #uhr:17
{abschiedPortDelacroixGesehen:
    // Mama und das Feldbett im Notzelt gibt es nach der Abreise nicht mehr.
    In the evening things quiet down in the gym. Miss Odile counts the boards once more. There are four more of them. #sprecher:erzaehler #schwenk:odile #uhr:abend #szenenbild:aus
    // Ort nach dem Zeitsprung (25.12.2026): Der Abend spielt in der Turnhalle, also bleibt {held} dort.
    -> END
}
In the evening there's a postcard at your spot in the tent, forwarded by Juno. On the front, a bridge in the rain. #sprecher:erzaehler #musik:riverton.postkarte #schwenk:held #uhr:abend #szenenbild:aus
“Maple Falls! We play under the old stone bridge now.” #sprecher:erzaehler
“We've got a roof, no walls. Tamsin says that counts as a pavilion.” #sprecher:erzaehler
“Eleven kids last Saturday. The stone sits in the middle.” #sprecher:erzaehler
“Bring the knight by sometime, we miss it. – S.” #sprecher:erzaehler
You read it three times. #sprecher:erzaehler
{ausgangPortDelacroixBatiste == "sieg": Then you set up Batiste's position on Juno's travel board and play it through alone until you understand what you did. #sprecher:erzaehler}
// Spieltest Akt 3 (231, Bündel D): „Zum Zelt gehen“ führt hinaus vor die Turnhalle.
~ reise("portDelacroix.aussen", "turnhalleTuer")
-> END

=== haus_ohne_auftrag ===
A house with a freshly painted door. Inside, someone is clearing boxes. #sprecher:erzaehler
-> END

=== haus_schon_besucht ===
// Spieltest Akt 3 (Bündel B): nachts winkt niemand mehr.
{tageszeit == "nacht":You've been here before. The windows are dark.|You've been here before. Someone waves to you from the window.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Mr. Batiste am Kai

=== batiste ===
{not amplatz: -> batiste_unterwegs}
{
- not batisteGetroffen: -> batiste_erstes_treffen
- ausgangPortDelacroixBatiste == "" or ausgangPortDelacroixBatiste == "abgebrochen": -> batiste_angebot
- ausgangPortDelacroixBatiste == "remis": -> batiste_nach_remis
- ausgangPortDelacroixBatiste == "niederlage": -> batiste_nach_niederlage
- else: -> batiste_nach_sieg
}

=== batiste_erstes_treffen ===
~ batisteGetroffen = true
A boat lies keel-up on two trestles on the quay. A man is brushing pitch into the seams. #sprecher:erzaehler
A board sits on a bucket. #sprecher:erzaehler
{tiefpunktGesehen:You're the kid with the backpack.|New here, with a backpack. It shows.} #sprecher:batiste #stimmung:nachdenklich
* [“Yes.”]
- {tiefpunktGesehen: -> batiste_remy}
Anyone who's come a long way needs a break. I've got one, right here. #sprecher:batiste #stimmung:laechelt
-> batiste_setz_dich
=== batiste_remy ===
Hm. Remy's a good boy. #sprecher:batiste #stimmung:nachdenklich
In the storm he held his trumpet over his head, four hours straight. #sprecher:batiste #stimmung:nachdenklich
Anyone who's done something like that gets touchy when somebody shows up with glass on their jacket. #sprecher:batiste #stimmung:nachdenklich
-> batiste_setz_dich
=== batiste_setz_dich ===
Sit down. No clock. #sprecher:batiste #stimmung:laechelt
Clocks are for people who have somewhere to be. #sprecher:batiste #stimmung:laechelt
-> batiste_angebot

=== batiste_angebot ===
A position where nothing is hanging and everything depends on which pawn goes where. He talks while he plays, about the water. #sprecher:erzaehler
+ [“Okay.”]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [“Not now.”]
    I'm here. So is the boat. #sprecher:batiste #stimmung:laechelt
    -> END

=== batiste_nach_sieg ===
{not batisteKarteGegeben:
    ~ batisteKarteGegeben = true
    {tiefpunktGesehen:You don't win pretty. But alone.|You don't win pretty. But you win.} #sprecher:erzaehler
    {tiefpunktGesehen:There you go. And this time nobody heard it.|There you go. No clock at all.} #sprecher:batiste #stimmung:laechelt
    Make a face like the water. Then nobody knows what's underneath. #sprecher:batiste #stimmung:laechelt
    Not even you, for a while. #sprecher:batiste #stimmung:laechelt
    // „Kühler Kopf“ hat schon Mr. Quinn geschenkt; Batiste gibt den Bauernkompass (Bauer um Bauer,
    // ohne Uhr; Dokument 11 schlug ihn für Port Delacroix vor).
    {hatKarteBauernkompass:
        He slides one card across the board, for a second try. He sees you already have the compass, and nods. #sprecher:erzaehler
        ~ gibKarte("zweiteChance")
    - else:
        He slides two cards across the board to you. One for a second try, one with a pawn and a compass needle. #sprecher:erzaehler
        Which pawn goes where. That's the whole thing. #sprecher:batiste #stimmung:nachdenklich
        ~ gibKarte("zweiteChance")
        ~ gibKarte("bauernkompass")
    }
- else:
    Well played. No words, just moves. #sprecher:batiste #stimmung:laechelt
    That's how I like it. #sprecher:batiste #stimmung:laechelt
}
+ [“Another game.”]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [“Thank you, Mr. Batiste.”]
    -> END

=== batiste_nach_niederlage ===
Young folks talk. The water doesn't listen. #sprecher:batiste #stimmung:laechelt
Once more? #sprecher:batiste #stimmung:laechelt
+ [“Once more.”]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in batiste_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== batiste_nach_remis ===
Level. The water's standing still – once more? #sprecher:batiste #stimmung:laechelt
+ [“Once more.”]
    ~ beginnePartie("portDelacroix.batiste")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Mrs. Arceneaux am Gebäckstand

=== arceneaux ===
{not amplatz: -> arceneaux_unterwegs}
{arceneauxGetroffen:
    {~Beignets, fresh from the fryer! Half price for helpers.|Remy's my grandson. He's hotheaded, but a good boy.|{musikhausOffen:The music hall is back. I ordered the cakes for the opening from myself.|The music hall is coming back. I've already ordered the cakes for the opening – from myself.}} #sprecher:arceneaux #stimmung:laechelt
    -> arceneaux_laden
}
~ arceneauxGetroffen = true
In front of the gym there's a pastry stand, powdered sugar everywhere. An old lady wipes her hands on her apron. #sprecher:erzaehler
Arceneaux. Whoever helps gets pastry. #sprecher:arceneaux #stimmung:lacht
Whoever doesn't help gets pastry too, but with a guilty conscience. #sprecher:arceneaux #stimmung:lacht
I've got cards too. The proceeds go to the music hall. #sprecher:arceneaux #stimmung:laechelt
-> arceneaux_laden

=== arceneaux_laden ===
~ oeffneLaden("portDelacroix.gebaeckstand")
-> END

// Tagesablauf mit Leben (16.12.2026): Der Stand ist von 8 bis 19 Uhr besetzt (tagesablaeufe.json).
=== gebaeckstand ===
{stunde < 8 or stunde >= 19: -> gebaeckstand_zu}
-> arceneaux

// ---------------------------------------------------------------- Luftboot in den Bayou (Akt 4)

=== bayou ===
// Sperre S8 (13_Wegenetz): offen nach dem Musikhaus, im Winter nur mit Gummistiefeln; im Sommer
// (Akt 4, erkennbar an der Nadel von Summit City) ohne Stiefel. Der Übergang prüft bayouOffen.
~ bayouOffen = musikhausOffen and (hatGummistiefel or nadelSummitCity > 0)
{
- not musikhausOffen:
    On the path into the bayou a note is stuck to a tree: “Bayou trips and Fog Chess in the morning mist, once the music hall is open again.” Below it, a little painted propeller. #sprecher:erzaehler
- not bayouOffen:
    The marsh path is under water. Without rubber boots you won't get any further. #sprecher:erzaehler
- else:
    // Lektorat 1.12.2026: Im Sommer (Akt 4) geht es auch ohne Henriks Gummistiefel (Nebenquest Lockport).
    The marsh path leads out into the bayou. The water gurgles around {hatGummistiefel:your boots|your shoes}. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== bauzaun ===
{
- musikhausOffen:
    The construction fence is gone. Above the door hangs a sign like the one inside, freshly painted, and the door stands open. #sprecher:erzaehler #schwenk:44,35
- simultanGedankt and nadelDesertSprings > 0:
    // Befund des Autors (27.12.2026): Sobald der Saal fertig ist, steht auch außen das hergerichtete Haus ohne Bauzaun
    // (Fassung port-delacroix-aussen-musikhaus-neu.json); das Schild fehlt noch, bis der Held es aufhängt.
    The construction fence is gone. The roof is new and the windows are whole again. Only the sign is still missing. #sprecher:erzaehler #schwenk:44,35
- angesehenBauzaun:
    {tageszeit == "nacht":Behind the construction fence it's quiet. The hammering starts again tomorrow.|Behind the construction fence someone is hammering. The music hall is coming back.} #sprecher:erzaehler
- else:
    ~ angesehenBauzaun = true
    A construction fence with blue tarp in front of the music hall. A sign: “No entry. Music allowed.” #sprecher:erzaehler
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt batiste zu manchen Stunden
// woanders hin (Bank am Rand der Turnhalle);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== batiste_unterwegs ===
{
- tageszeit == "morgen":
    Mr. Batiste is standing on the dock, looking at the water. There's still pitch on his hands. #sprecher:erzaehler
    First you look at the water, then at the boat. The water tells you what the boat needs. #sprecher:batiste #stimmung:laechelt
- tageszeit == "tag":
    Mr. Batiste is standing in the coffee shop, eating a sandwich on his feet. #sprecher:erzaehler
    Lunch. The boat won't run off, it's lying keel up. #sprecher:batiste #stimmung:laechelt
- tageszeit == "abend":
    Mr. Batiste sits on the bench at the edge of the gym, watching the children chase each other around the boards. There's still pitch on his hands. #sprecher:erzaehler
    The boat has to dry overnight. Till then, I'm watching. #sprecher:batiste #stimmung:laechelt
- else:
    Mr. Batiste sits on the bench at the edge of the gym. The children are asleep already; he keeps his voice low. #sprecher:erzaehler
    Home is too quiet for me. Here at least somebody's breathing. #sprecher:batiste #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== arceneaux_unterwegs ===
{
- tageszeit == "morgen":
    {arceneauxGetroffen:Mrs. Arceneaux|An old lady with flour on her apron} is standing in the coffee shop, a tray of beignets in her hands. #sprecher:erzaehler
    At eight my stand is outside the gym. Before that I bake for everyone else. #sprecher:arceneaux #stimmung:lacht
- else:
    {arceneauxGetroffen:Mrs. Arceneaux|An old lady with flour on her apron} is standing in the gym, handing the last beignets from a paper bag to the children. #sprecher:erzaehler
    The stand's closed for today. Tomorrow at eight again, outside the gym. #sprecher:arceneaux #stimmung:lacht
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== gebaeckstand_zu ===
{
- stunde < 8:
    The pastry stand is covered with a cloth. It already smells of hot fat and powdered sugar. #sprecher:erzaehler
- else:
    The pastry stand is covered with a cloth. It still smells of powdered sugar. #sprecher:erzaehler
}
-> END
