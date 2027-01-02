// Ort: Ironwood außen (Akt 2): Werkstor, Brücke, Elm Street, Kantine, Güterbahnhof,
// Eisenwarenfenster, alter Bahnhof, Bushaltestelle an der Schnellstraße (Story-Bibel 10.4,
// Weltbeschreibung 5.5).
//
// Szenen der Bibel: 38 Nicht Ironwood (hier als Anruf von Mama bei der Ankunft, akt2.verbot),
// 39 Weg zu Oma Ruth (Haustür, wenn elmStreetBekannt), 42 Ednas Fenster (Laden ironwood.eisenwaren,
// hatFahrrad und hatLaterne leitet die Hülle aus dem Besitz ab), 45 Gus am Güterbahnhof (Begegnung ironwood.gus),
// 49 Der Kauf (akt2.ironwoodVerkauft, Quest ironwood.clubkampf), 50 Einladung nach Silicon Bay
// (akt2.einladung, Ende der Staffel).
// Einstiege wie in orte.json: Figuren gus, edna, victor, graham_hale; Übergänge ankunft_zu_fuss,
// kanalweg, haustuer_ruth; Dialoge bus_riverton, bus_silicon_bay; Gegenstände eisenwarenfenster,
// kreidebrett.
//
// Variablen: ausgangIronwoodGus und nadelIronwood setzt die Hülle (R42); elmStreetBekannt setzt
// ironwood-kantine.ink (Big Joe nennt die Straße), mamaSpielt setzt die Kantine nach Mamas
// Partie. kaufGesehen und einladungGesehen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL setzeSzene(kennung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL zahle(muenzen)
EXTERNAL oeffneLaden(laden)

// Nur gelesen (junoDabei): wann Juno mitgeht.
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR arenaGesehen = false
VAR endeAkt1Gesehen = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR rivalin = false
VAR nietenkopfGefunden = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR abfahrtSiliconGesehen = false
VAR ankunftIronwoodGesehen = false
VAR elmStreetBekannt = false
VAR mamaSpielt = false
VAR mamaInKantine = false
VAR gusGetroffen = false
VAR ausgangIronwoodGus = ""
VAR ednaGetroffen = false
VAR hatFahrrad = false
VAR hatLaterne = false
// Lastkahn (L3): lastkahnFrei setzt Lockport, wenn Ruben Big Joes Brief liest.
VAR lastkahnFrei = false
VAR muenzen = 0
VAR nadelIronwood = 0
VAR kaufGesehen = false
VAR einladungGesehen = false
VAR dezemberGesehen = false
VAR kreidebrettGesehen = false
// Roman, Kapitel 23: Das Verbot kommt zu Hause (maple-falls-wohnzimmer.nicht_ironwood) oder hier.
VAR verbotGesehen = false
VAR held = "Du"
// Gutachten L1.2: „Und er hat mir geschrieben“ nur mit dem Umschlag aus dem Museum.
VAR umschlagGeoeffnet = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR studientageGesehen = false
VAR joeAngerufen = false
VAR weihnachtenGesehen = false
VAR einladungVerabredet = false
VAR gusAbendGesehen = false
VAR partienIronwoodGus = 0
VAR gusErgebnisZuPartie = -1
// tageszeit setzt die App beim Ansprechen (regeln/ortstreue.ts).
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Ankunft und Verbot

=== ankunft_zu_fuss ===
{ankunftIronwoodGesehen:
    The slope from the bridge leads down to Ironwood. #sprecher:erzaehler
    -> END
}
~ ankunftIronwoodGesehen = true
// Roman, Kapitel 23 und 25: Wer vorher zu Hause war, kennt das Verbot schon
// (maple-falls-wohnzimmer.nicht_ironwood); sonst kommt es hier als Anruf, trocken und ohne Pause.
// Ironwood ist grau, wie Dinge grau sind, die gearbeitet haben. Klang: tiefes Thema mit Blech und
// einem langsamen Schlag, dazu das Fauchen des Hochofens in Abständen; Lichtwechsel orange.
Ironwood is gray. Not ugly. #sprecher:erzaehler #musik:ironwood
Gray, the way things are gray that have worked. #sprecher:erzaehler
Row houses, one after another, brown and narrow. #sprecher:erzaehler #schwenk:iw5Reihenhaus
Above the factory halls the sky flares orange. A breath later comes the sound, a deep hiss. #sprecher:erzaehler #klang:hochofen #licht:ironwood
{verbotGesehen:
    On the sidewalks, kids are drawing chessboards in chalk. Real ones, eight by eight. #sprecher:erzaehler #schwenk:iw25Kreidebrett
    They can count here. #sprecher:juno #stimmung:laechelt #schwenk:juno
    I'm counting the chalk boards. Ironwood is one big board. #sprecher:juno #stimmung:laechelt
    -> END
}
~ verbotGesehen = true
~ setzeSzene("akt2.verbot")
Coach Delgado signed us up for a friendly tournament here! I told your mom. #sprecher:juno #stimmung:laechelt
Your phone rings. Mom. #sprecher:erzaehler #schwenk:held
No. #sprecher:mutter #stimmung:verschlossen
Not Ironwood. #sprecher:mutter #stimmung:verschlossen
* [“Why?”]
* [Say nothing]
- Don't ask. Please. #sprecher:mutter #stimmung:verschlossen
Not today. #sprecher:mutter #stimmung:verschlossen
She's already hung up. #sprecher:erzaehler
Your mother is afraid. Of a town – that's rare. #sprecher:ambrose #stimmung:nachdenklich
We're only looking. Looking isn't a tournament. #sprecher:juno #stimmung:laechelt
That is a distinction lawyers make. #sprecher:ambrose #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Übergänge und Busse

=== kanalweg ===
Back to the iron bridge and the canal path to Riverton. #sprecher:erzaehler
-> END

// Sperre S4 (Runde 6, 13_Wegenetz §3): Zum Alten Steinbruch geht es nur mit Laterne; die Hülle
// prüft „wenn: hatLaterne“ am Übergang, dieser Knoten nennt den Grund in der Welt.
=== steinbruch_sperre ===
{hatLaterne:
    The path to the Old Quarry runs through a dark sunken lane. You hold the lantern up and set off. #sprecher:erzaehler
- else:
    Behind the works a sunken lane leads to the Old Quarry, so dark you can't see your own feet. #sprecher:erzaehler
    Without light you won't get down there. Edna sells lanterns. #sprecher:erzaehler
}
-> END

=== haustuer_ruth ===
{elmStreetBekannt:
    Elm Street, number ten. The brown house with the window boxes. #sprecher:erzaehler #musik:aus #geraeusch:schritte_pflaster
    You knock. Inside, slippers shuffle. #sprecher:erzaehler
- else:
    Row houses, one after another. A brown house has window boxes. #sprecher:erzaehler
}
-> END

// Geht Juno gerade mit {held} (orte.json ironwood.begleiter)? Dann steigt sie mit ein, statt an der
// Haltestelle zu bleiben und in Riverton wieder dazustehen (begleitluecke-lauf.cjs, 22.12.2026).
=== function junoDabei() ===
~ return endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen)

// Zwei Halte nebeneinander (Probelauf Akt 2, 23.12.2026): Nach der Einladung zeigt der Pfeil auf den Bus nach
// Silicon Bay, von der Brücke kommend steht man aber zuerst hier. Beide Stellen führen deshalb weiter.
=== bus_riverton ===
// Wie beim Bus in Cedar Creek (Befund des Autors, 1.1.2027): Solange im Ort jemand auf {held} wartet, fährt
// der Bus ohne {held}; zu Fuß über den Kanalweg kommt man weiter weg.
{
- mamaInKantine and not mamaSpielt:
    The timetable lists the bus to Riverton. #sprecher:erzaehler
    Not now. Your mom is waiting for you at the steel board. #sprecher:juno #stimmung:laechelt
    -> END
- einladungVerabredet and not einladungGesehen:
    The timetable lists the bus to Riverton. #sprecher:erzaehler
    Not now. {tageszeit == "abend" or tageszeit == "nacht":{rivale} is waiting|Tonight {rivale} will be waiting} at the old steel bridge. #sprecher:juno #stimmung:nachdenklich
    -> END
}
{not einladungGesehen or abfahrtSiliconGesehen: -> bus_riverton_fahrt}
The sign lists two lines: Silicon Bay and Riverton. #sprecher:erzaehler
* [Silicon Bay]
    -> bus_silicon_bay
* [Riverton]
    -> bus_riverton_fahrt
* [Stay here]
    -> END

=== bus_riverton_fahrt ===
The bus to Riverton is just coming up the highway to the stop. It takes twenty minutes. #sprecher:erzaehler #fahrzeug:riverton>ankunft>abbrechbar
On foot, along the canal, it takes longer. #sprecher:erzaehler
* [Get on]
    {
    - junoDabei():
        You both get on. #sprecher:erzaehler #fahrzeug:riverton>abfahrt:held,juno,mutter
    - else:
        You get on. #sprecher:erzaehler #fahrzeug:riverton>abfahrt:held
    }
    The bus rumbles over the bridge. Below, the canal glitters. #sprecher:erzaehler #szenenbild:busKanalbruecke
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Stay here]
    -> END

=== bus_silicon_bay ===
{
- not einladungGesehen:
    A long-distance bus stops at the highway: “Silicon Bay.” What would you want there? #sprecher:erzaehler
    -> END
- not weihnachtenGesehen: -> weihnachten_bushalt
- abfahrtSiliconGesehen:
    The long-distance bus to Silicon Bay is just coming up the highway. It goes as far as the rest stop outside the city. #sprecher:erzaehler #fahrzeug:fernbus>ankunft
    -> bus_silicon_bay_wieder
}
-> bus_silicon_bay_abfahrt

// Szene 51 „Abfahrt im Schnee“ und 51a „Das Reisebrett“ (Akt 3).
=== bus_silicon_bay_abfahrt ===
// Roman, Kapitel 30 (Außenstelle), erster Teil: Juno weiß seit Dezember von Ambrose; Mama an der
// Haltestelle; das Reisebrett (Gegenstand gibt die Quest siliconBay, Szene akt3.abfahrt). Der Weg
// danach (Schnellstraße, Raststätte, Glasbrücke) steht in weg-ironwood-silicon.ink.
// Klang: Mamas Thema warm mit Schnee (mama.schnee).
~ abfahrtSiliconGesehen = true
{not dezemberGesehen: -> dezember_treppe ->}
You're standing at the stop by the highway. The snow is packed hard. #sprecher:erzaehler #musik:mama.schnee #szenenbild:aus #geraeusch:schnee_schritte
// Prüfrunde 24.12.2026: Der Bus kommt erst zum Einsteigen; vorher verdeckte er den ganzen Abschied.
You can already hear the bus to Silicon Bay coming along the highway. #sprecher:erzaehler #gehe:mamaBus>held
I'm on night shift. All week. #sprecher:mutter #stimmung:nachdenklich
Otherwise I'd come along. Juno, you keep an eye out. #sprecher:mutter #stimmung:nachdenklich
I always keep an eye out. #sprecher:juno #stimmung:laechelt
You'd lose your hat while you were wearing it. #sprecher:mutter #stimmung:lacht
But I'd notice. #sprecher:juno #stimmung:laechelt
Mom pulls you close, quick and tight. Since her game at the steel board she does that more often. #sprecher:erzaehler
Take a good look at everything. And don't believe everything that glitters. #sprecher:mutter #stimmung:nachdenklich
I once played a tournament in one of those glass boxes. You freeze in there, and you don't know why. #sprecher:mutter #stimmung:denktNach
Juno presses a small wooden box with stickers into your hand. On the lid, in pink letters: “Club Journal, Field Office.” #sprecher:erzaehler #bild:reisebrett
Inside, a fold-out board with magnetic pieces. #sprecher:erzaehler #bild:aus
I can only come until Wednesday. Then there's school. #sprecher:juno #stimmung:nachdenklich
So you don't forget how to lose. Play with Ambrose. #sprecher:juno #stimmung:froh
Or with me, when I call. #sprecher:juno #stimmung:froh
A board for your pocket. Mine is heavier, and more talkative. #sprecher:ambrose #stimmung:laechelt
A city made of glass. I wonder how one plays chess in it? #sprecher:ambrose #stimmung:froh
The bus is here. Mom makes room for you. #sprecher:erzaehler #fahrzeug:fernbus>ankunft #gehe:mamaBus>18,28
-> bus_silicon_bay_einsteigen

// Spätere Fahrten (22.12.2026): Schnee und Mamas Winken gehören zur ersten Abfahrt im Januar.
=== bus_silicon_bay_wieder ===
* [Get on]
    {
    - junoDabei():
        You all get on. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held,juno,mutter
    - else:
        You get on. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held
    }
    On the coast there's nothing but sand and palm trees. The bus stops at a rest stop outside the city of glass. #sprecher:erzaehler #szenenbild:fernbusKueste
    ~ reise("wegIronwoodSilicon.raststaette", "start")
    -> END
* [Not yet]
    -> END

=== bus_silicon_bay_einsteigen ===
* [Get on]
    You get on with Juno; Mom waves. #sprecher:erzaehler #fahrzeug:fernbus>abfahrt:held,juno #schwenk:mamaBus
    The bus pulls away, south along the highway. You leave the snow behind. #sprecher:erzaehler #szenenbild:fernbusWinter
    On the coast there's nothing but sand and palm trees. The bus stops at a rest stop outside the city of glass. #sprecher:erzaehler #szenenbild:fernbusKueste
    // Eindeutigkeit (11.12.2026): Die Raststätte ist 140 Felder lang; der Fahrer nennt die Richtung zur Glasbrücke.
    “Last stop,” the driver calls. “Into the city you go on foot, west along the road to the glass bridge.” #sprecher:erzaehler
    ~ reise("wegIronwoodSilicon.raststaette", "start")
    -> END
* [Not yet]
    {ambroseDa():
        Silicon Bay. We'll go when you're ready, not before. #sprecher:ambrose #stimmung:laechelt
    }
    -> END

// ---------------------------------------------------------------- Gus

=== gus ===
{not amplatz: -> gus_unterwegs}
{einladungVerabredet and not gusAbendGesehen and not einladungGesehen: -> gus_abend}
{
- not gusGetroffen: -> gus_erstes_treffen
- ausgangIronwoodGus == "" or ausgangIronwoodGus == "abgebrochen": -> gus_angebot
- ausgangIronwoodGus == "remis": -> gus_nach_remis
- ausgangIronwoodGus == "niederlage": -> gus_nach_niederlage
- else: -> gus_nach_sieg
}

=== gus_erstes_treffen ===
~ gusGetroffen = true
At the freight yard a switchman sits on an upturned cable drum, a board and a clock in front of him. #sprecher:erzaehler
Gus. Fifteen-minute break. #sprecher:gus #stimmung:laechelt
Ten for you, five for my sandwich. #sprecher:gus #stimmung:laechelt
-> gus_angebot

=== gus_angebot ===
Ten minutes, plus five seconds a move. A position with an advantage for White. Seven moves. #sprecher:gus #stimmung:neutral
Ready? #sprecher:gus #stimmung:laechelt
+ [“Ready.”]
    {ambroseDa():
        He plays like a timetable running late: reliable, but not always on time. #sprecher:ambrose #stimmung:lacht
    }
    ~ beginnePartie("ironwood.gus")
    -> END
+ [“After your sandwich.”]
    Smart person. #sprecher:gus #stimmung:laechelt
    -> END

=== gus_nach_sieg ===
{gusErgebnisZuPartie != partienIronwoodGus:
    Break's over, game lost. Good day for you. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
Another one? I'll borrow five minutes from tomorrow. #sprecher:gus #stimmung:laechelt
+ [“Another one, now.”]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [“Enjoy your lunch.”]
    -> END

=== gus_nach_niederlage ===
{gusErgebnisZuPartie != partienIronwoodGus:
    Break's over, game won. By me. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
Rematch? I can stretch the break. #sprecher:gus #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [“Tomorrow.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in gus_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== gus_nach_remis ===
{gusErgebnisZuPartie != partienIronwoodGus:
    A draw. The break wasn't long enough for either of us to win. #sprecher:gus #stimmung:laechelt
}
~ gusErgebnisZuPartie = partienIronwoodGus
+ [“Rematch.”]
    ~ beginnePartie("ironwood.gus")
    -> END
+ [“Tomorrow.”]
    -> END

// ---------------------------------------------------------------- Edna

=== edna ===
{not amplatz: -> edna_unterwegs}
{ednaGetroffen:
    {~Buy the good stuff. Buy cheap and you buy twice.|Lanterns, screws, bike parts. It holds.|Joe's been buying his screws from me for thirty years. For the steel board, he says.} #sprecher:edna #stimmung:laechelt
    -> edna_laden
}
~ ednaGetroffen = true
In front of a shop window full of screws, lanterns and bike chains stands an old lady with reading glasses. #sprecher:erzaehler
Edna. Hardware. #sprecher:edna #stimmung:stolz
What you buy here holds. #sprecher:edna #stimmung:stolz
{
- hatFahrrad and hatLaterne:
    You've already got a bike and a lantern, I see. Good choice. #sprecher:edna #stimmung:laechelt
    You always need screws. #sprecher:edna #stimmung:laechelt
- hatFahrrad:
    You've already got a bike. But a lantern for dark corners? #sprecher:edna #stimmung:neutral
    The locker room at the works is pitch dark. #sprecher:edna #stimmung:neutral
- else:
    In the store there's a bike for anyone who doesn't have one. And lanterns for dark corners. #sprecher:edna #stimmung:neutral
}
// Plausibility act 2 (11.12.2026): reason for the wooden rook in the locker (ironwood-umkleide.schliessfach).
Somebody on the early shift left something made of wood in his locker in the locker room. Wanted to come back with a lantern. Never did. #sprecher:edna #stimmung:nachdenklich
-> edna_laden

=== edna_laden ===
~ oeffneLaden("ironwood.eisenwaren")
-> END

// ---------------------------------------------------------------- Victor und Graham Hale

=== victor ===
{
- nadelIronwood > 0 and not studientageGesehen: -> studientage_einladung
- not kaufGesehen:
    {rivale} stands at the factory gate looking at the tablet. {rv_Er} doesn't look up. #sprecher:erzaehler
    -> END
- not einladungVerabredet: -> einladung_verabreden
- else:
    // Steht erst nach der Nadel am Werkstor (orte.json, wenn; Gutachten L1.3).
    -> END
}

=== victor_bruecke ===
// Probelauf act 2 (23.12.2026): after the sale {rivale} still stood at the factory gate; talking there
// in the evening sent the hero on a 20-second run to the bridge. Now {rivale} waits at the bridge
// (ironwood.victorBruecke) once the meeting is set, and the hero walks there.
{gusAbendGesehen or tageszeit == "abend" or tageszeit == "nacht": -> einladung}
Tonight, I said. #sprecher:victor #stimmung:nachdenklich
-> END

=== graham_hale ===
{not amplatz: -> graham_hale_unterwegs}
{
- nadelIronwood > 0 and not studientageGesehen: -> studientage_einladung
- not kaufGesehen:
    Graham Hale is on the phone at the edge of the market square, his back to the people. #sprecher:erzaehler
    -> END
- abschiedGesehen:
    Graham Hale is on the phone at the edge of the market square. #sprecher:erzaehler
    “No, not tonight. Tonight I'm playing chess.” #sprecher:erzaehler
    -> END
- kaufGesehen:
    Graham Hale is on the phone at the edge of the market square. #sprecher:erzaehler
    “Yes, signed. Yes, from Monday.” #sprecher:erzaehler
    -> END
- else:
    // Steht erst nach der Nadel am Werkstor (orte.json, wenn; Gutachten L1.3).
    -> END
}

=== kauf ===
// Kapitel 29 (Roman): kein Thema, nur Wind und fernes Werk; unter Graham Hales Rede der glatte
// Konzernton. Big Joe kommt heraus: Stille, nur das Klirren der Pokale.
// Anwesenheit (28.11.2026): Die Szene spielt vor der Kantine hinter dem Werkstor, damit Big Joe,
// Hank, Priya und Mama sichtbar aus der Tür kommen (ironwood.bigJoeKauf usw., auftritt.wartet).
Mom has driven you here. {mamaSpielt:She went straight inside, to Big Joe.|She is still parking the car.} #sprecher:erzaehler #musik:aus #stelle:held>65,22
People stand together behind the gate, as if at a shift change. #sprecher:erzaehler #stelle:victor>66,23
Nobody talks loudly. #sprecher:erzaehler #stelle:grahamHale>66,21
A new sign hangs on the factory gate, white and glossy: “Perfect Move Training Center Ironwood. Opening in January.” #sprecher:erzaehler #musik:aus #bild:{imDunkeln():schild_werkstor_abend|schild_werkstor}
Underneath, smaller: “On the premises of the former works cafeteria.” #sprecher:erzaehler #bild:{imDunkeln():schild_werkstor_abend|schild_werkstor}
The club stays, of course. At the new tables, at the same times, free of charge. #sprecher:grahamHale #stimmung:laechelt #klang:konzern #bild:aus
With a coach who never gets tired. #sprecher:grahamHale #stimmung:laechelt
He believes it. That's the terrible part. #sprecher:erzaehler
He really thinks it's a gift. #sprecher:erzaehler
Big Joe comes out. He's carrying a cardboard box in front of his belly, the trophies sticking out the top and clinking with every step. #sprecher:erzaehler #geraeusch:pokale #gehe:bigJoeKauf>65,21
He doesn't look at Graham Hale. Behind him, Hank and Priya carry the steel board, the two of them together. #sprecher:erzaehler #gehe:hankKauf>64,20;priyaKauf>66,20
{rivale} stands beside Graham Hale, all in white, {rv_sein} hands in {rv_sein} jacket pockets, and watches Big Joe go: the big hands holding the box as if it were made of glass. #sprecher:erzaehler
Father. Maybe … #sprecher:victor #stimmung:nachdenklich #pause
Graham Hale turns around. Friendly – questioning. #sprecher:erzaehler
Nothing. #sprecher:victor #stimmung:bitter
{mamaSpielt:
    Mom crosses the square and takes the box from Big Joe. Together they lift it into the van. #sprecher:erzaehler #gehe:mamaKauf>bigJoeKauf
}
It starts to snow. The first flakes of the year settle on the sign and on the roof of the black car. #sprecher:erzaehler #musik:mama.schnee #teilchen:schnee
~ kaufGesehen = true
-> END

=== studientage_einladung ===
Before anyone says anything, Juno's phone buzzes. #sprecher:erzaehler
Mrs. Okafor! Study days at the library, the whole fall break. Ivy and Jonah are coming too. #sprecher:juno #stimmung:froh
Anyone who wants can sleep in the reading room. Between the endgame books. #sprecher:juno #stimmung:froh
* [“Let's go.”]
    -> studientage
* [“Later.”]
    The library isn't going anywhere. Neither is Mrs. Okafor. #sprecher:juno #stimmung:laechelt
    -> END

= studientage
~ studientageGesehen = true
In the evening you take the bus to Cedar Creek. #sprecher:erzaehler #szenenbild:brueckeStudientageBus #uhr:abend #licht:abend
For three days you read endgames until you could set them up in your sleep. Mrs. Okafor keeps handing down one more book from the ladder. #sprecher:erzaehler #szenenbild:brueckeStudientageLesesaal #uhr:tag+1 #licht:tag
On the library steps you play blitz against Ivy and Jonah. Ivy wins twice; Jonah says she cheated. #sprecher:erzaehler #szenenbild:brueckeStudientageZwillinge #uhr:abend+3 #licht:abend
After nine days you ride home. Juno sleeps against your shoulder, the journal on her lap. #sprecher:erzaehler #szenenbild:brueckeStudientageBus #uhr:17+5 #licht:tag
~ reise("mapleFalls.aussen", "start")
-> END

=== joe_ruft_an ===
~ joeAngerufen = true
Your phone buzzes. Mom. #sprecher:erzaehler
Joe called. They're selling the works. #sprecher:mutter #stimmung:verschlossen
I'm driving over. Now. If you want to come, I'll pick you up. #sprecher:mutter #stimmung:verschlossen
* [“I'm coming.”]
- Juno squeezes onto the back seat, next to Mom's bag. Mom says nothing the whole drive. Only at the iron bridge does she take one deep breath. #sprecher:erzaehler #szenenbild:autofahrtIronwood
~ reise("ironwood.aussen", "pfoertnerTuer")
-> END


=== weihnachten_anruf ===
Your phone buzzes. Mom. #sprecher:erzaehler
Grandma Ruth is asking if we'll come for Christmas. Joe too. He says the steel board is already in the garage. #sprecher:mutter #stimmung:laechelt
* [“We're coming.”]
- -> weihnachten_folge

=== dezember_treppe ===
// Probelauf act 2 (23.12.2026): this scene used to play at the bus stop in January ("In December …"
// after New Year). It now comes before Christmas Eve, in the order of the days; saves that already
// have Christmas behind them hear it at the bus stop (dezemberGesehen).
~ dezemberGesehen = true
In December, on the steps outside school, Juno asks for the third time what else happened on the bridge. #sprecher:erzaehler #musik:mama.schnee #szenenbild:brueckeDezemberTreppe
And why you stared at a railing for so long afterward. #sprecher:erzaehler
* [“Somebody lives in the board.”]
- She doesn't laugh. She leafs far back in the journal, all the way to September, and turns it around to face you. #sprecher:erzaehler
In pink ink, between a lost game and a sticker: “{held} talks to the board. Don't ask. Not yet.” #sprecher:erzaehler #bild:tagebuch_september
I waited. What's his name? #sprecher:juno #stimmung:froh #bild:aus
Is he nice? Can he see me? #sprecher:juno #stimmung:froh
Does he think my moves are terrible? #sprecher:juno #stimmung:froh
Tell her that her rook died an honorable death in Cedar Creek. #sprecher:ambrose #stimmung:lachtOhneSpott
She beams for a week. #sprecher:erzaehler
->->

=== weihnachten_folge ===
~ weihnachtenGesehen = true
Christmas is still a few weeks away. The days get short, and every morning it's a little colder. #sprecher:erzaehler
-> dezember_treppe ->
On Christmas Eve Grandma Ruth shows Mom how to cut out cinnamon stars. Mom still knows how. Juno has flour on her nose. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenKueche #uhr:abend+25 #licht:abend
The day after Christmas Mom and Joe play at the steel board in the garage until after midnight. Half the street watches. #sprecher:erzaehler #szenenbild:brueckeWeihnachtenStahlbrett #uhr:nacht+2 #licht:nacht
On New Year's Eve the fireworks go up over the smokestacks. Juno writes a J in the air with a sparkler. #sprecher:erzaehler #szenenbild:brueckeSilvesterWerk #uhr:nacht+5
// Ort nach dem Zeitsprung (Autor, 25.12.2026): Man landet, wo die Erzählung endet, also zu Hause.
After New Year's you all drive back home. #sprecher:erzaehler #uhr:morgen+3 #licht:tag
~ reise("mapleFalls.wohnzimmer", "start")
-> END


=== weihnachten_bushalt ===
// Mama wartet an der Haltestelle (ironwood.mamaBus, 18,28) und kommt zum Helden (Befund S1, 11.12.2026).
The tournament isn't until January. Come on, let's go home. #sprecher:mutter #stimmung:laechelt #gehe:mamaBus>held
Grandma Ruth is asking, by the way, if we'll come for Christmas. Joe too. He says the steel board is already in the garage. #sprecher:mutter #stimmung:laechelt
* [“We're coming.”]
- -> weihnachten_folge


// Big Joe, Hank, Priya und Mama tragen beim Verkauf die Kisten hinaus (orte.json, ironwood.bigJoeKauf
// usw.). Sie stehen nur während dieses Gesprächs auf dem Platz; der Knoten ist ihr Pflichtdialog.
=== kauf_danach ===
They carry the boxes to the van. #sprecher:erzaehler
-> END

=== einladung_verabreden ===
{rivale} stands at the factory gate, hands in {rv_sein} jacket pockets. #sprecher:erzaehler
{tageszeit == "abend" or tageszeit == "nacht":Not here.|Tonight.} At the old steel bridge over the canal, at the edge of town. Come alone. #sprecher:victor #stimmung:nachdenklich
// Plausibility act 2 (11.12.2026): whoever has already played Gus doesn't hear "when you'll finally play".
{
- tageszeit == "abend" or tageszeit == "nacht":
    ~ gusAbendGesehen = true
    The steel bridge is over there, past the bus stop. I'll come along as far as the end of the bridge. #sprecher:juno #stimmung:nachdenklich
- partienIronwoodGus > 0:
    That's hours away. Gus at the freight yard is bound to want another game, rematch or not. #sprecher:juno #stimmung:laechelt
- else:
    {gusGetroffen:That's hours away. Gus at the freight yard keeps asking when you'll finally play him.|That's hours away. At the freight yard there's someone sitting on a cable drum playing against himself. We could go there.} #sprecher:juno #stimmung:laechelt
}
~ einladungVerabredet = true
-> END

=== gus_abend ===
~ gusAbendGesehen = true
{not gusGetroffen:
    ~ gusGetroffen = true
    At the freight yard a switchman sits on an upturned cable drum, a board and a clock in front of him. Gus. #sprecher:erzaehler
}
Sit down. I've got time until the evening shift comes. #sprecher:gus #stimmung:laechelt
* [Play]
- You play game after game. In between, Gus switches a freight car and comes back as if nothing had happened. Juno counts the freight cars and loses track at forty-seven. #sprecher:erzaehler
When the lamps along the track come on, Gus pushes the pieces together. #sprecher:erzaehler #uhr:abend
// Plausibility act 2 (11.12.2026): Gus only knows about the meeting from what he saw.
Go. A while ago someone all in white came by here, heading for the steel bridge, checking the time over and over. I think that's for you. #sprecher:gus #stimmung:nachdenklich
-> END


=== einladung ===
// Kapitel 29, Ende von Akt 2: Victors Thema zum ersten Mal unsicher; bei „J. H.“ Ambroses und
// Victors Thema gleichzeitig. Ambrose legt diesmal die Hand auf die Niete (Kapitel 24 nur darüber).
~ einladungGesehen = true
At the old steel bridge over the canal, at the edge of town. Juno stays back at the end of the bridge. {rivale} comes alone, without the tablet. #sprecher:erzaehler #musik:victor.unsicher #uhr:abend #gehe:held>5,29;victorBruecke>6,29;juno>10,28
{rivale} doesn't seem to know what to do with {rv_sein} hands. #sprecher:erzaehler
{held}. #sprecher:victor #stimmung:nachdenklich
You've got four. #sprecher:victor #stimmung:nachdenklich
* [“Yes.”]
- I played Big Joe once. At an exhibition match. #sprecher:victor #stimmung:nachdenklich
Afterward he bought me a hot chocolate. I didn't know what to do with it. #sprecher:victor #stimmung:nachdenklich
I don't drink hot chocolate. #sprecher:victor #stimmung:nachdenklich
{rivale} holds out a card to you, white with silver lettering: “Perfect Move Academy Youth Tournament. Silicon Bay.” #sprecher:erzaehler #bild:einladung_silber
Come. Then you'll see what you're playing against. #sprecher:victor #stimmung:nachdenklich
{rivale} doesn't leave, but looks at the railing between you. #sprecher:erzaehler #bild:aus
More than three seconds. #sprecher:erzaehler #pause:3
And maybe then you'll tell me whether I'm on the right side. #sprecher:victor #stimmung:muede
{rivale} walks off toward the highway without looking back and is soon out of sight. #sprecher:erzaehler #figur:victorBruecke:aus
{rivalin:A Hale daughter|A Hale son} who asks. That's new. #sprecher:ambrose #stimmung:ueberrascht
On the first post of the railing, small and neat: J. H. #sprecher:erzaehler
Ambrose lays his hand on it. {nietenkopfGefunden:This time he leaves it there.|He leaves it there a long time.} #sprecher:erzaehler #musik:ambrose.victor
He signed everything. Every rivet. #sprecher:ambrose #stimmung:riss
What an unbearable, conscientious man. #sprecher:ambrose #stimmung:riss
{umschlagGeoeffnet:
    His voice breaks. #sprecher:erzaehler #pause:2
    And he wrote to me. #sprecher:ambrose #stimmung:riss
}
// Spieltest Akt 2 (8.12.2026, Bündel G): Juno folgt als Begleiterin und steht schon da.
Juno has been waiting a few steps away, the journal under her jacket. #sprecher:erzaehler #gehe:juno>held
What did {rivale} want? #sprecher:juno #stimmung:nachdenklich
* [Show her the card]
- She reads. She turns the card over and reads the back out loud. #sprecher:erzaehler
// Hauptweg (11.12.2026): Die Einladung nennt die Anreise wie jede Turniereinladung; Juno kennt den Fernbus von der Haltestelle.
“Getting here: long-distance bus to the rest stop on the highway, then on foot across the glass bridge.” The bus stops here on the highway. The sign is at the bus stop. #sprecher:juno #stimmung:froh
She opens the journal and writes across the page: “Silicon Bay.” #sprecher:erzaehler
After a moment's thought, a question mark after it. In glitter. #sprecher:erzaehler #bild:tagebuch_silicon_bay
-> END

// ---------------------------------------------------------------- Gegenstände

=== eisenwarenfenster ===
Through the hardware store window you see screws in jars, three lanterns, a bike chain and a handwritten sign: “It holds.” #sprecher:erzaehler
-> END

=== kreidebrett ===
{kreidebrettGesehen:
    The chalk board is half smudged. Someone has drawn a new rook next to it. #sprecher:erzaehler
    -> END
}
~ kreidebrettGesehen = true
One of the chalk boards is freshly drawn, the pieces are pebbles. #sprecher:erzaehler
The h-file is wider than the a-file. But there are eight. #sprecher:juno #stimmung:laechelt
{ambroseDa():
    A board of chalk, pieces of stone. We had no more than that, and it was enough. #sprecher:ambrose #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Anleger am Kanal (Runde 6)

=== anleger ===
{lastkahnFrei:
    The Ashford Belle, the barge from Lockport, is tied up at the landing. Captain Ruben sits on the quay next to the barge and raises a hand. #sprecher:erzaehler
    The trip costs 5 coins. #sprecher:ruben #stimmung:laechelt
    * {muenzen >= 5} [Take the Ashford Belle to Lockport (5 coins)]
        ~ zahle(5)
        // Szenenbild (Wunsch des Autors 30.11.2026): Die Fahrt bekommt einen Satz und ein Bild statt des stummen Sprungs.
        The Belle casts off. Poplars drift past until the Lockport lock comes into view. #sprecher:erzaehler #szenenbild:kahnPappeln
        ~ reise("lockport.aussen", "kai")
        -> END
    * {muenzen < 5} [Ride along (5 coins)]
        You don't have enough coins. Ruben grumbles. #sprecher:erzaehler
        Come back when you've got the fare. #sprecher:ruben #stimmung:laechelt
        -> END
    * [Stay here]
        -> END
- else:
    An empty landing on the black canal. No barge has tied up here in a long time. #sprecher:erzaehler
    -> END
}

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt grahamHale zu manchen Stunden
// woanders hin (Bank am Bahnsteig, nachts Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== graham_hale_unterwegs ===
{abschiedGesehen:
    {ablauf == "nacht": In the cafeteria Graham Hale stands at a table, phone at his ear. He listens more than he talks.|Graham Hale sits on a bench on the platform, on the phone. He listens more than he talks.} #sprecher:erzaehler
    I have fewer appointments than I used to. That will take some getting used to. #sprecher:grahamHale #stimmung:laechelt
    -> END
}
{ablauf == "nacht": In the cafeteria Graham Hale stands at a table, phone at his ear, looking at the clock above the counter.|Graham Hale sits on a bench on the platform, on the phone. He has loosened his tie, nothing more.} #sprecher:erzaehler
I don't have time. I only have appointments. #sprecher:grahamHale #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt gus zu manchen Stunden
// woanders hin (lange Bank am Zaun, nachts Kantine);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== gus_unterwegs ===
{ablauf == "nacht": In the cafeteria Gus stands at a table, a mug in his hand, counting the trains going by outside.|Gus sits on a long bench by the fence, the chess clock on his knee, not letting it run.} #sprecher:erzaehler
On break. So is the clock. #sprecher:gus #stimmung:laechelt
-> END

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Abends steht Edna im Museum vor den alten
// Fotos. Dort erzählt ihr Dialog nicht vom Verkaufsfenster.
=== edna_unterwegs ===
The old lady from the hardware window stands in the museum in front of the old photos, reading glasses on her nose. #sprecher:erzaehler
Quitting time. Tomorrow morning I'll count screws again; tonight I'm looking at the people who used to need them. #sprecher:edna #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

=== function imDunkeln() ===
// Abend oder Nacht nach der Uhr (tageszeit setzt die App, regeln/ortstreue.ts): Abendfassung eines Bildes.
~ return tageszeit == "abend" or tageszeit == "nacht"
