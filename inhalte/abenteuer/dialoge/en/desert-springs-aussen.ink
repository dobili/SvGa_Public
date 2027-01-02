// Ort: Desert Springs außen (Akt 3): Hauptstraße mit Motel, Diner, Tankstelle und altem Bahnhof
// (Story-Bibel 19.6).
//
// Szenen der Bibel (Abschnitt 20): Ankunft vom Canyon, 74 Buck an der Tankstelle (Begegnung
// desertSprings.buck, Blitz, Sprüche erlaubt, beim ersten Sieg die Karte Großes Maul), 79 Abend am
// Motel (Anruf von Juno, Nachricht von Victor), 80 Rückweg und Ausblick (Ende von Akt 3, Reise
// nach Port Delacroix oder Maple Falls).
// Einstiege wie in orte.json: ankunft_zu_fuss, buck, canyon, motel, bahnhof, highway (Akt 4:
// Aufbruch über Weg 7 nach Summit City, Szene 81 der Bibel).
//
// Variablen: ausgangDesertSpringsBuck und nadelDesertSprings setzt die Hülle (R42);
// versoehnungGesehen setzt weg-delacroix-desert.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR endeAkt1Gesehen = false
VAR junoHeimGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommen oder bleiben sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR wuesteBleibenErzaehlt = false
VAR wuesteWiedersehenErzaehlt = false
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
VAR ankunftDesertSpringsGesehen = false
VAR versoehnungGesehen = false
VAR buckGetroffen = false
VAR buckKarteGegeben = false
VAR ausgangDesertSpringsBuck = ""
VAR siegeDesertSpringsBuck = 0
VAR partienDesertSpringsBuck = 0
// Spieltest Akt 3 (8.12.2026, Bündel I): Bucks Satz nach der Partie kam auch beim bloßen Ansprechen;
// das Ergebnis gilt nur gleich nach der Partie. Siege und Partien zählt die Hülle (dialogvariablen.ts).
VAR buckSpielt = false
VAR nadelDesertSprings = 0
VAR abendMotelGesehen = false
VAR endeAkt3Gesehen = false
VAR highwayAufbruchGesehen = false
VAR brueckeCanyonGesehen = false
VAR brueckeFruehlingGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus desert-springs-garage.ink, hier nur gelesen: Ohne die Partie von 1858 hat Ambrose nicht gelacht.
VAR erinnerung1858Besprochen = false
// Spruchkarten (Wunsch des Autors, 3.12.2026): Ambrose sagt bei der ersten Spruchkarte einmal, dass
// er damit nichts zu tun hat; gesetzt hier, in weg-cedar-riverton.ink, silicon-bay-aussen.ink,
// desert-springs-aussen.ink und summit-city-aussen.ink, wo die erste kommt.
VAR spruchkarteErklaert = false
VAR tageszeit = "tag"
VAR amplatz = true
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false

// ---------------------------------------------------------------- Ankunft und Wege

=== ankunft_zu_fuss ===
{ankunftDesertSpringsGesehen:
    The path out of the canyon ends at the main street of Desert Springs. #sprecher:erzaehler
    // Rückkehr nach der Heimfahrt (23.12.2026): Mama stand wieder hier, ohne dass jemand sagte, wie sie herkam.
    {
    - mamaHier() and not reisenZuDritt and mamaHeimgefahren:
        ~ mamaHeimgefahren = false
        ~ wuesteWiedersehenErzaehlt = true
        Mom is already here{junoHier():, and so is Juno}. “The bus was faster than you.” #sprecher:erzaehler
    - mamaHier() and not reisenZuDritt and not wuesteWiedersehenErzaehlt:
        ~ wuesteWiedersehenErzaehlt = true
        {junoHier():Juno and Mom are|Mom is} already coming to meet you. #sprecher:erzaehler
    }
    -> END
}
// Kapitel 43 (Roman): Desert Springs ist eine Straße. Musik sparsam, Windspiel.
~ ankunftDesertSpringsGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 16): Der Schwenk zeigte nur die Tankstelle; das Diner (ohne fehlende Buchstaben) bekommt einen eigenen Schwenk.
Desert Springs is one street. A gas station. #sprecher:erzaehler #musik:desertSprings #geraeusch:wueste #schwenk:ds6TankstelleGross
A diner with a red-and-white awning, above it in red letters: DINER. #sprecher:erzaehler #schwenk:mf4Diner
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15): Das Motel hat vier bunte Türen; das Becken liegt nicht im Ausschnitt der Motelzeile.
A motel with colorful doors, each one a different color. #sprecher:erzaehler #schwenk:wds6Motelzeile
Someone has planted cacti in the empty swimming pool. #sprecher:erzaehler #schwenk:wdsPoolKakteen
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 14): Das Zwischenbild ortsschild_211 zeigt ein leeres Schild im Mittagslicht; das Kartenschild trägt die Aufschrift.
A sign at the town limits: “Desert Springs. Population: 211. Chess players: 211.” #sprecher:erzaehler #bild:ortsschild_211_abend #schwenk:ds13Ortsschild
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 17): Ambrose war in der ganzen Ankunft nicht im Bild.
Ambrose says nothing. The sign says it all. #sprecher:erzaehler #schwenk:held #geist:ambrose
// Spieltest Akt 3 (280–293, Bündel A): Nach der Versöhnung am Felsbogen kommst du nachts an;
// Mira hat „morgen“ gesagt, also erst schlafen, dann ist der nächste Tag.
{versoehnungGesehen:
    The motel still has a room free. You sleep until the sun shines through the curtain. #sprecher:erzaehler #uhr:morgen #schwenk:motel #szenenbild:brueckeMotelMorgen
}
-> END

// Wer in Desert Springs mitgeht (orte.json `begleiter`), bleibt vor Canyon und Morgenzug hier und sagt es
// (Autor, 22.12.2026; vorher fehlten beide ohne ein Wort).
=== function mamaHier() ===
~ return endeAkt3Gesehen and not arenaGesehen and not abschiedGesehen

=== function junoHier() ===
~ return endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

=== canyon ===
The path leads back into the canyon, to the rock arch. #sprecher:erzaehler
{mamaHier() and not reisenZuDritt and not wuesteBleibenErzaehlt:
    ~ wuesteBleibenErzaehlt = true
    {junoHier():Juno and Mom stay|Mom stays} in Desert Springs and {junoHier():wave|waves} after you. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Buck an der Tankstelle

=== buck ===
{not amplatz: -> buck_unterwegs}
{
- not buckGetroffen: -> buck_erstes_treffen
- not buckSpielt or ausgangDesertSpringsBuck == "" or ausgangDesertSpringsBuck == "abgebrochen": -> buck_angebot
- ausgangDesertSpringsBuck == "remis": -> buck_nach_remis
- ausgangDesertSpringsBuck == "niederlage": -> buck_nach_niederlage
- else: -> buck_nach_sieg
}

=== buck_erstes_treffen ===
~ buckGetroffen = true
At the gas station, a board sits on the hood of a pickup. A man with a toothpick leans next to it. #sprecher:erzaehler #klang:zapfsaeule
The sign at the town limits? Not quite right, that 211. The pastor refuses. #sprecher:buck #stimmung:lacht
But his wife plays for two. #sprecher:buck #stimmung:lacht
He spits out the toothpick. #sprecher:erzaehler
Buck. Out here nobody drives slow. #sprecher:buck #stimmung:laechelt
Not at the board either. #sprecher:buck #stimmung:laechelt
-> buck_angebot

=== buck_angebot ===
Three minutes, two seconds per move. One position, you've got White. #sprecher:buck #stimmung:laechelt
So, you game? #sprecher:buck #stimmung:laechelt
+ [“Sure.”]
    {versoehnungGesehen and not abschiedGesehen:
        He talks as fast as he moves. A chatterbox rarely has time to double-check. #sprecher:ambrose #stimmung:laechelt
    }
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [“Not now.”]
    The gas station's always open. So am I. #sprecher:buck #stimmung:lacht
    -> END

=== buck_nach_sieg ===
~ buckSpielt = false
{not buckKarteGegeben:
    ~ buckKarteGegeben = true
    // Auf den Sieg statt auf einen erfundenen Moment der Partie (Lektorat mittel-1, 19.11.2026).
    Buck stares at the board, then slams the hood so hard it rattles. #sprecher:erzaehler
    Beaten! At my own pump! #sprecher:buck #stimmung:lacht
    Here, I won this card off a trucker once. It's called Big Mouth, and you've earned it. #sprecher:buck #stimmung:lacht
    {versoehnungGesehen and not abschiedGesehen: That was almost fine. #sprecher:ambrose #stimmung:laechelt}
    ~ gibKarte("grossesMaul")
    // Spruchkarten (Wunsch des Autors, 3.12.2026): Sammelbilder derselben Serie, auf denen der Spruch
    // steht; {held} sagt ihn selbst, Ambrose braucht es dafür nicht. Einmal je Spielstand (spruchkarteErklaert).
    {not spruchkarteErklaert and versoehnungGesehen and not abschiedGesehen:
        ~ spruchkarteErklaert = true
        A saying card from the same series as your Pointer. You say the saying yourself; that's your business, not mine. #sprecher:ambrose #stimmung:laechelt
    }
}
{
- siegeDesertSpringsBuck >= 3:
    You again. I'll repaint the sign: someone out here drives faster than Buck. Another? #sprecher:buck #stimmung:lacht
- siegeDesertSpringsBuck == 2:
    Twice! This is getting embarrassing for the gas station – another round? #sprecher:buck #stimmung:lacht
- else:
    Fast and good. You don't see that much out here – another round? #sprecher:buck #stimmung:laechelt
}
+ [“One more.”]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [“I have to move on.”]
    Safe travels! Even on foot, out here everything counts as a drive. #sprecher:buck #stimmung:laechelt
    -> END

=== buck_nach_niederlage ===
~ buckSpielt = false
{
- partienDesertSpringsBuck >= siegeDesertSpringsBuck + 2:
    Too slow again! But you're catching up, I can hear it in the engine. Again? #sprecher:buck #stimmung:lacht
- else:
    Too slow at the pump! Again? #sprecher:buck #stimmung:lacht
}
+ [“Rematch.”]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in buck_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== buck_nach_remis ===
~ buckSpielt = false
A draw! Filling up isn't enough, you've got to drive off too. One more? #sprecher:buck #stimmung:laechelt
+ [“Rematch.”]
    ~ buckSpielt = true
    ~ beginnePartie("desertSprings.buck")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Abend am Motel

=== motel ===
{
- nadelDesertSprings > 0 and not abendMotelGesehen: -> abend_motel
- else:
    {~The neon sign of the Spring Motel hums. The yellow arrow flickers.|In front of the motel stands a deck chair. On the table next to it, a correspondence chess letter with stamps from all over the world.} #sprecher:erzaehler
    -> END
}

=== abend_motel ===
// Kapitel 46 (Roman): Nacht am Beckenrand, Sternschnuppen (#teilchen), eigenes Stück motel.nacht;
// Victors Nachricht mit victor.maschine.
~ abendMotelGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): Der Held stand mitten im Becken und kann nicht sitzen; jetzt steht er am Rand.
At night you sit at the edge of the pool, the cacti below you. The stars reach all the way down to the ground. #sprecher:erzaehler #licht:nacht #teilchen:sternschnuppen #musik:motel.nacht #uhr:nacht #stelle:held>9,32 #szenenbild:motelPoolNacht
Your phone buzzes. Juno. #sprecher:erzaehler #klang:handy
Seven! I counted again. #sprecher:juno #stimmung:froh
Leaf, book, octagon, gear, glass, lyre, cactus. The cactus gets glitter. #sprecher:juno #stimmung:froh
How is he? #sprecher:juno #stimmung:nachdenklich
He stands at the edge of the pool and looks up. #sprecher:erzaehler #geist:ambrose
* {erinnerung1858Besprochen} [“He laughed. For a quarter of an hour.”]
    About what? #sprecher:juno #stimmung:ueberrascht
    ** [“About himself.”]
* {not erinnerung1858Besprochen} [“Better. He's arguing with me again.”]
- Oh. Oh, that's good. #sprecher:juno #stimmung:laechelt
I'm writing that down. #sprecher:juno #stimmung:laechelt
After she hangs up, there's one more message. No greeting, from {rivale}. #sprecher:erzaehler
“Word about Port Delacroix got around. Cheaters don't lug an old board around.” #sprecher:erzaehler
“I believe you. Because of the board.” #sprecher:erzaehler
A minute later: “State championship in the summer. Nova's playing too.” #sprecher:erzaehler
“My father got me a trainer. It's not a person.” #sprecher:erzaehler
You don't like that last sentence. #sprecher:erzaehler #pause
// Befund des Autors (11.12.2026): Danach war nicht klar, wohin es geht; Mamas Nachricht nennt den Bahnhof.
The last message is from Mom: “I'm coming on the train from Port Delacroix. Pick me up at the station.” #sprecher:erzaehler #schwenk:bahnhof
The glowing slate from Theo, the boy with the numbers. It's in your backpack. #sprecher:ambrose #stimmung:nachdenklich #musik:motel.nacht #schwenk:held
Give it back to him when you see him. #sprecher:ambrose #stimmung:nachdenklich
I don't need it anymore. #sprecher:ambrose #stimmung:still
* [“Are you sure?”]
- No. But I hope so. #sprecher:ambrose #stimmung:lachtOhneSpott
And I've tested it as well as I can. #sprecher:ambrose #stimmung:lachtOhneSpott
-> END

// ---------------------------------------------------------------- Bahnhof und Ende von Akt 3

=== bahnhof ===
{
- abendMotelGesehen and not brueckeCanyonGesehen: -> canyon_tage
- abendMotelGesehen and not endeAkt3Gesehen: -> bahnhof_ende
- endeAkt3Gesehen: -> bahnhof_fahrten
- else:
    The timetable on the platform lists a single train a day: the morning train to Port Delacroix. There's a used bookstore in the hall. #sprecher:erzaehler #schwenk:ds6BahnhofAlt
    -> END
}

=== canyon_tage ===
~ brueckeCanyonGesehen = true
A note hangs on the timetable: the train from Port Delacroix won't come until the day after tomorrow. #sprecher:erzaehler #schwenk:bahnhof
Mira picks you up with a rope over her shoulder. At the rock arch she climbs ahead, you follow, and she calls out every hold. #sprecher:erzaehler #szenenbild:brueckeCanyonKlettern #uhr:10+1
At night a small fire burns under the arch. Above you the Milky Way; Mira counts shooting stars, and you count along. #sprecher:erzaehler #szenenbild:brueckeCanyonSterne #uhr:nacht
On the second morning you're back at the station. The morning train will be here soon. #sprecher:erzaehler #szenenbild:aus #uhr:morgen+1 #schwenk:bahnhof
-> END

=== bahnhof_ende ===
// Kapitel 46, Schluss: Mama holt {held} ab; Mamas Thema, Schluss auf dem Endspielmotiv.
// Spieltest Akt 3 (Bündel A): Mama kommt nach der Nacht am Becken mit dem Morgenzug.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 35): Bild noch nachtdunkel, kein Zug am Bahnsteig.
// Befund Probelauf Akt 3 (23.12.2026): Das Ereignis beginnt, wo {held} gerade steht (Zeitbrücke); der Zug
// hielt außer Sicht, und Mama lief durch die Stadt. Jetzt steht {held} beim Einfahren am Bahnsteig.
The morning train whistles. You run to the platform. #sprecher:erzaehler #musik:mama.schnee #uhr:morgen #licht:tag #szenenbild:zugWueste
Mom arrives from Port Delacroix. Sunburn on her nose, the blue notebook under her arm. #sprecher:erzaehler #szenenbild:aus #stelle:held>30,9 #fahrzeug:morgenzug>ankunft>aus:mamaZug
It's gotten thicker. #sprecher:erzaehler #gehe:mamaZug>held
Port Delacroix says hello. They're roofing the music hall, and Miss Odile says you're hanging the sign. #sprecher:mutter #stimmung:froh
And after that: Summit City. Grandmaster Ward. #sprecher:mutter #stimmung:laechelt
I've already put in for vacation. #sprecher:mutter #stimmung:laechelt
* [“Who's that?”]
- The best in the state. She once beat me in nineteen moves, when I was sixteen. #sprecher:mutter #stimmung:lacht
She plays endgames as if she had all the time in the world. Cold as a mountain. #sprecher:mutter #stimmung:nachdenklich
// Befund des Autors (Spieltest 0.3.195, 11.12.2026): Nach dem Akt war nicht klar, wohin es geht.
But first we go home. The bus leaves from the end of Main Street, where the highway begins. #sprecher:mutter #stimmung:laechelt
I called the motel from the train about a room. Dot's lending us her car in the summer. #sprecher:mutter #stimmung:laechelt
Then we'll drive up the highway to Summit City. #sprecher:mutter #stimmung:laechelt
Halfway there we should stop at the diner on the desert road, for the cherry pie. #sprecher:mutter #stimmung:laechelt
An endgame. On Juno's travel board stands a position that has waited generations for a single move. #sprecher:erzaehler #musik:endspiel
Black to move. #sprecher:erzaehler #pause:3
~ endeAkt3Gesehen = true
-> END

=== bahnhof_fahrten ===
// Szenenbild (30.11.2026): der Zug aus dem Wüstenbahnhof, für beide Ziele; das Bild „wuestenzug“
// zeigt den Geigenkasten der Fahrt aus Port Delacroix und passt hier nicht.
// Spieltest Akt 3 (Bündel A und C): Fahrten dauern (Uhr), und Mama bleibt im Motel, solange ihr
// noch nicht auf dem Highway aufgebrochen seid (sie ist Begleiterin nur in der Wüste und danach).
On the timetable: train to Port Delacroix and Cedar Creek. It's about to leave. Where to? #sprecher:erzaehler #fahrzeug:morgenzug>ankunft>abbrechbar
// Befund des Autors (11.12.2026): Der Bahnhof bot nur Zugfahrten, der Weg geht aber über den Highway.
{endeAkt3Gesehen and not highwayAufbruchGesehen:
    {brueckeFruehlingGesehen:Mom shakes her head with a smile. “Dot's waiting at the end of Main Street. The highway, not the train.”|Mom shakes her head. “We're taking the bus home, from the end of Main Street. The train here only goes to Port Delacroix and Cedar Creek.”} #sprecher:erzaehler
}
+ [“To Port Delacroix.”]
    // Hauptchat 11.12.2026: Mama ist erst ab endeAkt3 in Desert Springs (Begleiterin hier, nicht in Port Delacroix
    // oder Maple Falls). Vor dem Frühling wartet sie auf den gemeinsamen Fernbus, danach mit Dot auf die Highwayfahrt.
    {endeAkt3Gesehen and not highwayAufbruchGesehen:
        {brueckeFruehlingGesehen:Mom stays with Dot. “Say hello to Miss Odile. We'll wait here for you, then it's up the highway.”|Mom stays here; the room is paid until the bus leaves. “Say hello to Miss Odile for me. And come back, we're going home together.”} #sprecher:erzaehler
    }
    {highwayAufbruchGesehen and mamaHier():
        Juno and Mom stay here. #sprecher:erzaehler
        Go ahead. We'll wait for you here. #sprecher:mutter #stimmung:laechelt
    }
    You get on. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held
    The train rolls out of the little station, out into the desert. The mesas stay in the window for a long time. #sprecher:erzaehler #szenenbild:zugWueste
    // Lauf S4 nach dem Abspann (11.12.2026): Wer abends oder nachts abfährt, kommt nicht „am Abend“ an.
    {
    - tageszeit == "abend" or tageszeit == "nacht":
        All night the train rattles through the desert. In the morning it pulls into Port Delacroix. #sprecher:erzaehler #uhr:morgen
    - else:
        In the evening the train pulls into Port Delacroix. #sprecher:erzaehler #uhr:abend
    }
    ~ reisenZuDritt = false
    ~ reise("portDelacroix.aussen", "wuestenzug")
    -> END
+ [“Home, to Maple Falls.”]
    // Entscheidung des Autors (22.12.2026): Wer in Desert Springs mitgeht, fährt mit nach Hause und geht dort
    // an seinen Platz; vorher blieb Mama laut Text hier und stand bei der Ankunft im Wohnzimmer.
    {endeAkt3Gesehen and not highwayAufbruchGesehen:
        {brueckeFruehlingGesehen:Mom glances over at the highway once more. “All right. Home first. Dot can wait a few days.”|Mom thinks for a moment. “All right, the train it is. I'll cancel the room.”} #sprecher:erzaehler
    }
    {
    - mamaHier() and junoHier():
        You all get on. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held,mutter,juno
    - mamaHier():
        You both get on. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held,mutter
    - else:
        You get on. #sprecher:erzaehler #fahrzeug:morgenzug>abfahrt:held
    }
    The train rolls out of the little station. The desert shrinks behind you until forests come again. #sprecher:erzaehler #szenenbild:zugWueste
    It isn't until the next morning that it stops in Cedar Creek, at the end of the line. #sprecher:erzaehler #uhr:morgen
    From there the bus goes to Maple Falls. #sprecher:erzaehler #szenenbild:busfahrtZedern
    {mamaHier():
        ~ mamaHeimgefahren = true
        In Maple Falls Mom goes ahead to unlock the door.{highwayAufbruchGesehen: Juno runs over to the house with the red roof.} #sprecher:erzaehler
    }
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [“Not yet.”]
    -> END

// ---------------------------------------------------------------- Highway nach Summit City (Akt 4)

=== fruehling ===
~ brueckeFruehlingGesehen = true
First you go home. Mom has to get back to the hospital, and you to school. The long-distance bus takes you to Maple Falls. #sprecher:erzaehler #szenenbild:fernbusWinter
In March, you and Lily draw a chalk board on the park path. The lanterns come on, and you draw knights until they disappear in the dark. #sprecher:erzaehler #szenenbild:brueckeKreidenacht #uhr:abend+30
At Easter, Big Joe hides eggs in Grandma Ruth's garden, one in an empty chess box. Grandma Ruth laughs until she has to sit down. #sprecher:erzaehler #szenenbild:brueckeOsternJoe #uhr:11+30
On the last day of school, Juno holds up her bus ticket: summer vacation, Desert Springs. You hold your report card next to it. #sprecher:erzaehler #szenenbild:brueckeZeugnis #uhr:17+29
In June the long-distance bus brings you back to Desert Springs. Mom is already there. #sprecher:erzaehler #szenenbild:aus #uhr:abend+1
Dot's still filling up the car, then she'll bring it over. She'll honk when she's here. #sprecher:mutter #stimmung:laechelt
-> END

=== highway ===
{not endeAkt3Gesehen:
    At the end of the main street, the highway north begins. The desert is too far to cross on foot. #sprecher:erzaehler
    -> END
}
{highwayAufbruchGesehen:
    The highway leads north, through the desert, toward the mountains. #sprecher:erzaehler
    -> END
}
// Spieltest Akt 3 (Bündel A): Bis zum Sommer vergehen Monate; die Uhr springt mit.
{not brueckeFruehlingGesehen: -> fruehling}
-> highway_aufbruch ->
-> END

// Zeitbrücke B6, Ereignis (zeitbruecken.json fruehlingHupe, 11.12.2026): Nach dem Frühling hupt Dots
// Auto nach etwa einer Minute freiem Spiel, wo {held} gerade ist; danach geht die Fahrt los.
=== highway_hupe ===
{highwayAufbruchGesehen: -> END}
-> highway_aufbruch ->
~ reise("wegDesertSummit.diner", "zurueckDesert")
-> END

// Aufbruch im Sommer (über den Highway-Auslöser oder Dots Hupe): Quest versoehnung, Schritt 8.
=== highway_aufbruch ===
From the end of Main Street a horn honks twice. It's summer, and you're fifteen. #sprecher:erzaehler #uhr:9 #fahrzeug:highwayFahrt>ankunft
// Dots Auto (S3, 11.12.2026: dsDotsAuto, kleiner Wagen in verblichenem Türkis) wie im Bild beschrieben.
Dot's car waits by the highway: a little turquoise hatchback, its paint bleached by the desert sun, the bumper polished bright. #sprecher:erzaehler #schwenk:dsDotsAuto
// Entscheidung des Autors (8.12.2026): Mama und Juno fahren mit nach Summit City. Juno kommt in
// den Sommerferien mit dem Bus nach Desert Springs und folgt ab hier (orte.json `begleiter`:
// highwayAufbruchGesehen).
Juno came in on the morning bus from Maple Falls. Summer break. She's already sitting in the back of Dot's car, the journal on her knees. #sprecher:erzaehler
She gave you a page in it, empty, with a glitter frame: For what's still to come. #sprecher:erzaehler
At the end of the main street the highway begins. Mom jingles the car key. #sprecher:erzaehler
Dot brought us her car, and she's staying here. Three weeks of vacation, the three of us, and we'll see more than from the train. #sprecher:mutter #stimmung:laechelt #schwenk:held
A carriage without horses. In my day you took the stagecoach, and it didn't always take you. #sprecher:ambrose #stimmung:lacht
Mom takes the wheel, and you sit next to her. In the back, Juno slides over to the middle. #sprecher:erzaehler #fahrzeug:highwayFahrt>abfahrt:held,mutter,juno
* [Drive on]
// Szenenbild (29.11.2026): die Fahrt auf dem Highway bis zum Diner; danach wechselt der Übergang die Karte.
- Ambrose has been lighter since the canyon. He praises a pawn that simply moves forward one square. #sprecher:erzaehler #szenenbild:wuestenhighway
// Ereignisfolge (8.12.2026): erst unter dem Szenenbild, damit die Meisterschaftsfassung (Autos, Banner)
// und Juno nicht vor den Augen des Helden erscheinen.
~ highwayAufbruchGesehen = true
Ugly. And perfectly right. #sprecher:ambrose #stimmung:lacht
I'm beginning to enjoy ugly moves. Don't tell anyone. #sprecher:ambrose #stimmung:lacht
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 37, 38): Das Szenenbild zeigt nur den Highway, und die Ankunft liegt weit vor Diner und Tankstelle.
The road shimmers. After an hour a diner appears, a silver dining car by the roadside. There's cherry pie there, Mom says. #sprecher:erzaehler #uhr:10 #szenenbild:wuestenhighwayDiner
We'll leave Dot's car behind the diner, she'll pick it up there. We're walking up the mountain. #sprecher:mutter #stimmung:laechelt
->->

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== buck_unterwegs ===
{
- tageszeit == "morgen":
    {buckGetroffen:Buck|A man with a toothpick} is standing by the pumps at the gas station, watching the numbers. #sprecher:erzaehler
    Gas first, then chess. From nine I play. #sprecher:buck #stimmung:laechelt
- tageszeit == "tag":
    {buckGetroffen:Buck|A man with a toothpick} is standing at the fridge in the gas station shop, holding a cold bottle to the back of his neck. #sprecher:erzaehler
    Midday heat. At one I'm playing outside again. #sprecher:buck #stimmung:lacht
- else:
    {buckGetroffen:Buck|A man with a toothpick} is standing outside the diner, chewing on his toothpick. #sprecher:erzaehler
    Done for the day. The board stays on the hood, nobody steals here. Tomorrow at nine again. #sprecher:buck #stimmung:laechelt
}
-> END
