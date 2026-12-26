// Weg 4 von Ironwood nach Silicon Bay: Karten „Raststätte“ und „Glasbrücke“ (Akt 3, Szene 52 der
// Story-Bibel, Abschnitt 19.1). Der Bus hält an der Raststätte, den Rest geht {held} zu Fuß.
//
// Stationen (W4): Fernfahrerin Mrs. Kowalczyk mit einer Weisheit (Kapitel 1, Abschnitt 1.2),
// Rätseltafel am Kaffeeautomaten (Runde wegIronwoodSilicon.tafel, Quest
// wegIronwoodSilicon.tafelRaststaette), die Joggerin als Straßengegnerin mit Uhr 3 + 2 (Begegnung
// wegIronwoodSilicon.joggerin; immun gegen „Großes Maul“), Funde Werbe-Anstecker und Ohrstöpsel.
// Einstiege wie in orte.json: kowalczyk, joggerin, zurueck_ironwood, tafel, fund_anstecker,
// fund_ohrstoepsel. Die Ankunft in Silicon Bay erzählt silicon-bay-aussen.ankunft_zu_fuss.
// Wegsperre S16 (32_Wegsperren.md): das Testteam am Brückenkopf der Raststätte, Einstieg
// testteam_bruecke (drei Figuren); der Übergang weiterGlasbruecke springt aus glasbruecke dorthin.
//
// Runde 11 (13.11.2026): an den Roman angeglichen (roman/akt3_teil1.md, Kapitel 30): Mrs. Kowalczyk
// („Erst laden, dann fahren“), die Glasbrücke als Gegenstück zur Eisenbrücke, der Ohrstöpsel in der
// Mitte der Brücke. Klang nach 21_Klangplan.md (Akt 3). Keine Hinweise auf ein Buch (Entscheidung
// vom 13.11.2026).
//
// Variablen: ausgangWegIronwoodSiliconJoggerin und wegIronwoodSiliconTafelBestanden setzt die
// Hülle (R42), „abgebrochen“ zählt wie nicht gespielt (R35). Die Funde (Anstecker, Ohrstöpsel)
// gibt gibFund; Ink merkt sie sich zusätzlich selbst. ohrstoepselGefunden
// liest auch silicon-bay-serverraum.ink.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

VAR tabletNachtGesehen = false
VAR aussageGesehen = false
VAR held = "Du"
VAR glasbrueckeGesehen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR kreideTreffpunkte = 0
VAR spurenPM = 0
VAR wegIronwoodSiliconTafelBestanden = false
VAR ausgangWegIronwoodSiliconJoggerin = ""
VAR kowalczykGetroffen = false
VAR joggerinGetroffen = false
VAR ansteckerGefunden = false
VAR ohrstoepselGefunden = false
VAR wegIronwoodSiliconStreamBestanden = false
VAR ausgangWegIronwoodSiliconStream = ""
VAR streamGesehen = false
VAR streamBelohnt = false
VAR kreide2Gefunden = false
VAR finchBauerBGefunden = false
VAR seite04Gefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperre S16: einladungGesehen setzt ironwood-aussen.ink, ankunftSiliconBayGesehen
// silicon-bay-aussen.ink, den Ausgang die Hülle (R42), testteamStand auch Weg 2; die übrigen
// setzt diese Datei.
VAR einladungGesehen = false
VAR ankunftSiliconBayGesehen = false
VAR ausgangWegIronwoodSiliconTestteam = ""
VAR testteamStand = 0
VAR testteamBrueckeGesehen = false
VAR testteamBrueckeDurch = false
VAR testteamBrueckeSpielt = false
VAR testteamBrueckeNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegIronwoodSiliconTafelVersucht = false

// ---------------------------------------------------------------- Mrs. Kowalczyk

VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12
VAR ablauf = "szene"
// Ambroses Zeile an der Schranke der Raststätte kommt nur einmal (Urteil 172).
VAR verbotsschildAmbrose = false
=== kowalczyk ===
{not amplatz: -> kowalczyk_unterwegs}
{kowalczykGetroffen:
    {~Nobody parks in Silicon Bay. Everything drives itself there.|Pieces out first. Then the queen.|I'm heading on in a minute. Nine hours to the mountains.} #sprecher:kowalczyk #stimmung:laechelt
    -> END
}
~ kowalczykGetroffen = true
A trucker with arms like Big Joe's stands at the coffee machine and nods over at the tin board with the traps. #sprecher:erzaehler #schwenk:wsrTafel
Pieces out first. Then the queen. #sprecher:kowalczyk #stimmung:neutral #schwenk:held
I've been driving for thirty years. Load first, then drive – same thing. #sprecher:kowalczyk #stimmung:laechelt
Her name is Kowalczyk. You don't ask whether she's related to anyone. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegIronwoodSiliconTafelBestanden:
    On the board by the machine, in marker: “Solved. Coffee's still broken.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegIronwoodSiliconTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
A tin board with magnetic pieces hangs on the coffee machine, like the one at the edge of Maple Falls: “Whoever hangs here, loses.” #sprecher:erzaehler
+ [Solve the puzzles]
    ~ beginneAufgaben("wegIronwoodSilicon.tafel")
    -> END
* [Move on]
    -> END

// ---------------------------------------------------------------- Die Joggerin

=== joggerin ===
{
- not joggerinGetroffen: -> joggerin_erstes_treffen
- ausgangWegIronwoodSiliconJoggerin == "" or ausgangWegIronwoodSiliconJoggerin == "abgebrochen": -> joggerin_angebot
- ausgangWegIronwoodSiliconJoggerin == "remis": -> joggerin_nach_remis
- ausgangWegIronwoodSiliconJoggerin == "niederlage": -> joggerin_nach_niederlage
- else: -> joggerin_nach_sieg
}

=== joggerin_erstes_treffen ===
~ joggerinGetroffen = true
On the glass bridge a woman is running in place. Her watch beeps nonstop; her eyes fall on the board under your arm. #sprecher:erzaehler
Chess? Sure. #sprecher:joggerin #stimmung:laechelt
Three minutes, plus two seconds per move. My pulse stays up. #sprecher:joggerin #stimmung:laechelt
// Lektorat 20.11.2026: Nach der Abreise (tabletNachtGesehen) ist Juno nicht mehr dabei.
{not tabletNachtGesehen: She's faster. You're smarter, perhaps. #sprecher:juno #stimmung:lacht}
-> joggerin_angebot

=== joggerin_angebot ===
One position, seven moves, the clock's running. Ready? #sprecher:joggerin #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    She moves at a run, {held}. You may walk. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Go.”]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [“Not now.”]
    I'll run two more laps. #sprecher:joggerin #stimmung:laechelt
    -> END

=== joggerin_nach_niederlage ===
Pulse at a hundred and sixty, game won. Good day. #sprecher:joggerin #stimmung:lacht
{(not abschiedGesehen and not ambroseSchweigt()):
    She moved faster, not better. Once more, and this time at your pace. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Once more.”]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in joggerin_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== joggerin_nach_remis ===
A draw. Same pulse, same time – another round? #sprecher:joggerin #stimmung:laechelt
+ [“Once more.”]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
* [“Not now.”]
    -> END

=== joggerin_nach_sieg ===
{~My pulse says break. Your board says win.|Next time I'll run less beforehand.|My watch says I should rest. Yours says you won.} #sprecher:joggerin #stimmung:laechelt
+ [“Another round?”]
    ~ beginnePartie("wegIronwoodSilicon.joggerin")
    -> END
+ [“See you.”]
    -> END

// ---------------------------------------------------------------- Rückweg

=== zurueck_ironwood ===
The bus back to Ironwood is waiting at the rest stop. The driver waves. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Funde

=== fund_anstecker ===
{ansteckerGefunden:
    This is where the button was. Now only coffee stains. #sprecher:erzaehler
    -> END
}
~ ansteckerGefunden = true
~ gibFund("anstecker")
A button glints on the floor: “ZERO – Play like the future.” #sprecher:erzaehler
{tabletNachtGesehen:
    Free. Of course, you think. #sprecher:erzaehler
- else:
    Free. Of course. #sprecher:juno #stimmung:laechelt
}
-> END

=== fund_ohrstoepsel ===
// Kapitel 30: Der Stöpsel liegt in der Mitte der Brücke; der Held steckt ihn ein, ohne zu wissen,
// warum. Ambrose sagt nichts dazu (er freut sich auf die Stadt).
{ohrstoepselGefunden:
    There's nothing on the glass anymore. Below you the lights of the highway flow by. #sprecher:erzaehler
    -> END
}
In the middle of the bridge something lies on the glass. Small, skin-colored, like a pebble: an earbud. #sprecher:erzaehler
It's heavier than it should be. On one side there's a tiny hole, and something metallic gleams inside. #sprecher:erzaehler
{
- aussageGesehen:
    Since Nova's testimony you know what this is. This one isn't talking to anyone anymore. #sprecher:erzaehler
- tabletNachtGesehen:
    Somebody lost it, you think. #sprecher:erzaehler
- else:
    Somebody lost it. #sprecher:juno #stimmung:nachdenklich
}
~ gibFund("ohrstoepsel")
~ ohrstoepselGefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM2")
You pocket it. You've gotten into the habit of pocketing things. #sprecher:erzaehler
-> END

// Kapitel 30: die Glasbrücke als Gegenstück zur Eisenbrücke. Läuft beim Übergang vom Rastplatz
// auf die Brücke (orte.json, weiterGlasbruecke); ab dem zweiten Mal nur ein Satz.
=== glasbruecke ===
// Wegsperre S16: Solange die Truppe am Brückenkopf steht und nicht durchgelassen hat, führt der
// Übergang ins Gespräch mit ihr (orte.json, `wenn` am Übergang mit derselben Bedingung).
{einladungGesehen and not testteamBrueckeDurch and not ankunftSiliconBayGesehen: -> testteam_bruecke}
{glasbrueckeGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1 und 2): Der Held steht über das Ankunftsfeld 72,11 der Szene (zurueckRaststaette) mitten auf dem Glasdeck, nicht mehr über #stelle (10.12.2026).
    Glass under your shoes. Twelve meters below, the highway, a river of white and red lights. #sprecher:erzaehler
    -> END
}
~ glasbrueckeGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 1 und 2): Ankunftsfeld 72,11 auf dem Glasdeck steht in der Szene (vorher 92,19 im Baum).
The bridge is made of glass. The floor, the railing, everything. #sprecher:erzaehler
Twelve meters below, the lights of the highway flow by. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 3): Juno folgt als Begleiterin ein Feld neben dem Helden, sie hält sich nicht fest.
Juno walks close beside you, on tiptoe. #sprecher:erzaehler
How do you know this will hold? #sprecher:juno #stimmung:ueberrascht
* [“It'll hold.”]
* [“I don't know.”]
- You think of another bridge, of rust-red iron, with thousands of rivets, each one signed. You never doubted that one. #sprecher:erzaehler
// Hauptweg (S1, 11.12.2026): Am Ende der Brücke sieht man das Ziel; Juno kennt es aus der Einladung.
At the far end stand the glass towers of Silicon Bay. Juno points across. “The academy from the invitation. Somewhere in there.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Live auf der Glasbrücke
// Runde 6 (Dokument 15, 2.4): Kiki Blitz streamt auf der Aussichtsplattform. Bis die Partie mit
// Kandidatenwahl gebaut ist (mittel-2), spielt {held} eine Aufgabenrunde zu Fallen (Kapitel 4).
// Quest wegIronwoodSilicon.stream; Lohn Fund fotoLive. Spur P2 kommt mit dem Ohrstöpsel.

=== kiki ===
{not amplatz: -> kiki_unterwegs}
-> ereignis_stream

=== ereignis_stream ===
{streamBelohnt: -> stream_danach}
{ausgangWegIronwoodSiliconStream == "sieg" or ausgangWegIronwoodSiliconStream == "remis" or ausgangWegIronwoodSiliconStream == "niederlage": -> stream_ende}
{wegIronwoodSiliconStreamBestanden: -> stream_partie}
{streamGesehen: -> stream_angebot}
~ streamGesehen = true
On the viewing platform stands a ring light, and next to it a folding table with a laptop. A young woman with pink hair and headphones is talking into a camera. #sprecher:erzaehler
Eighty thousand people are watching, and here comes somebody across the bridge! #sprecher:kiki #stimmung:froh
Kiki Blitz. I play live, and today the chat picks my moves. #sprecher:kiki #stimmung:laechelt
Three suggestions, one of them is nonsense. #sprecher:kiki #stimmung:laechelt
-> stream_angebot

=== stream_angebot ===
The chat loves traps. A few to warm up first, then we play live – you in? #sprecher:kiki #stimmung:laechelt
{(not abschiedGesehen and not ambroseSchweigt()):
    You spot traps before you step into them, {held}. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“I'm in.”]
    ~ beginneAufgaben("wegIronwoodSilicon.stream")
    -> END
+ [“Not now.”]
    The stream runs until tonight. Come back! #sprecher:kiki #stimmung:laechelt
    -> END

=== stream_partie ===
// Partie mit Kandidatenwahl (mittel-2): Nach 1.e4 e5 2.Lc4 Sc6 3.Dh5 wählt der Chat zwischen g6, De7
// und Sf6. Sf6 ist der Fehler: Dxf7 ist matt (Kapitel 4, Fallenkabinett).
Warmed up? Now we go live. #sprecher:kiki #stimmung:froh
White already has the queen out, and the chat is voting on my move. #sprecher:kiki #stimmung:froh
{(not abschiedGesehen and not ambroseSchweigt()):
    One of the three suggestions is a trap, {held}. Not for you – for her. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Let's go.”]
    ~ beginnePartie("wegIronwoodSilicon.stream")
    -> END
+ [“In a minute.”]
    The chat doesn't like waiting. But okay. #sprecher:kiki #stimmung:laechelt
    -> END

=== stream_ende ===
~ streamBelohnt = true
{
- ausgangWegIronwoodSiliconStream == "sieg":
    The chat tricked me. And you saw it! #sprecher:kiki #stimmung:lacht
- ausgangWegIronwoodSiliconStream == "remis":
    A draw! Now the chat is arguing about who was better. #sprecher:kiki #stimmung:lacht
- else:
    Well played! The chat was on my side today. #sprecher:kiki #stimmung:froh
}
// Nach Novas Aussage (Prüfrunde 24.12.2026): keine Tests mehr, kein Geld von Perfect Move.
{aussageGesehen:
    The chat cheers, and the picture on the laptop just keeps running. #sprecher:erzaehler
    It used to freeze right here. Not once since Nova talked. #sprecher:kiki #stimmung:froh
    I switched sponsors, too. It's cookies now. #sprecher:kiki #stimmung:lacht
- else:
    The chat cheers. Then the picture on the laptop freezes. #sprecher:erzaehler
    On the radio mast next to the bridge a red light blinks: “Test Field Signal.” #sprecher:erzaehler
    It's like this every time they run tests. Perfect Move sponsors me. #sprecher:kiki #stimmung:still
    I'd rather not ask what they're testing. #sprecher:kiki #stimmung:still
    {(not abschiedGesehen and not ambroseSchweigt()):
        A mast that blinks when pictures drop out. Remember it. #sprecher:ambrose #stimmung:nachdenklich
    }
}
Here, a photo of the ring light, signed. The chat liked you. #sprecher:kiki #stimmung:froh
~ gibFund("fotoLive")
-> END

=== stream_danach ===
{~The chat keeps asking about you. I tell them you're traveling.|{aussageGesehen:The signal is holding. I hardly dare say it out loud.|The signal still keeps dropping. I've almost gotten used to it.}|{abschiedGesehen:I streamed your final. The chat has never gone that long without typing.|Will you play at a big tournament someday? Then maybe I'll be in the audience.}} #sprecher:kiki #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Sammelstellen an der Raststätte

=== kreide2 ===
{kreide2Gefunden:
    The chalk knight on the container is a little smudged. So is the word underneath. #sprecher:erzaehler
    -> END
}
On the wall of the container behind the rest stop, a knight is drawn in chalk. #sprecher:erzaehler
Underneath, very small: “K2. If you know the word, you're in.” #sprecher:erzaehler
At the very bottom a small arrow, and next to it: “Diner.” #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    A club without a house. The best clubs I knew had nothing but a table and a stove. #sprecher:ambrose #stimmung:laechelt
}
~ kreide2Gefunden = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide2")
-> END

=== finch_bauer_b ===
{finchBauerBGefunden:
    Only flowers grow in the planter now. #sprecher:erzaehler
    -> END
}
A little tin finch is stuck to the rim of the planter. #sprecher:erzaehler
Between the stems sits a white boxwood pawn. A square is burned into its base. #sprecher:erzaehler
~ finchBauerBGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerB")
-> END

=== seite04 ===
{seite04Gefunden:
    This is where the page was. The wind didn't leave anything behind. #sprecher:erzaehler
    -> END
}
A loose page, blown in by the wind, is caught under the puzzle board. A position is drawn on it. #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    Somebody did some calculating here on their break. Pick it up. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “Two more pawn moves and the bishop on b3 is stuck.” #sprecher:erzaehler #brett:fund.seite04
~ seite04Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite04")
-> END

// ---------------------------------------------------------------- Ansehen auf der Glasbrücke (Runde 6)

=== verbotsschild ===
The barrier next to the toll booth is down. A sign says it once more: no pedestrians, no bicycles. The highway begins behind it. #sprecher:erzaehler
{(not verbotsschildAmbrose and not abschiedGesehen and not ambroseSchweigt()):
    In my day you only had to step out of the way of a horse. Come on, let's take the path along the beach. #sprecher:ambrose #stimmung:laechelt
    ~ verbotsschildAmbrose = true
}
-> END

=== schild_smart_city ===
At the foot of the ramp stands a sign: “Smart City begins here. Please do not cover the sensors.” #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    What sensors? All I see is glass. #sprecher:ambrose #stimmung:nachdenklich
    Beautiful glass, I'll grant you. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== werbetafel_zero ===
On the billboard at the edge of the city a glass king turns, then the words appear: “ZERO. Never make a mistake again.” #sprecher:erzaehler
{(not abschiedGesehen and not ambroseSchweigt()):
    A king made of glass, turning. Never make a mistake again. #sprecher:ambrose #stimmung:nachdenklich #pause
    I never knew a player who could promise that. Not even Morphy. #sprecher:ambrose #stimmung:nachdenklich
}
-> END


// ---------------------------------------------------------------- Wegsperre S16: das Testteam

// 32_Wegsperren.md: dieselbe Truppe wie im Zedernwald, jetzt spielt Imani eine Eröffnung, die
// {held} nicht kennt (Russische Verteidigung). Regeln wie bei S15: Sieg oder Remis öffnet, die
// dritte Niederlage auch; Niederlagen zählt eine Variable. Nach dem Durchlassen der Zweifel:
// Imanis eigene Zugfolge steht als „Variante 31“ unter ZEROs Namen.
// Regel: Kapitel 2, Die Russische Verteidigung (Petroff), Abb. 2.42: die Startstellung.
=== testteam_bruecke ===
{testteamBrueckeDurch: -> testteam_bruecke_danach}
{testteamBrueckeSpielt:
    ~ testteamBrueckeSpielt = false
    {ausgangWegIronwoodSiliconTestteam == "niederlage":
        ~ testteamBrueckeNiederlagen = testteamBrueckeNiederlagen + 1
    }
}
{
- ausgangWegIronwoodSiliconTestteam == "sieg" or ausgangWegIronwoodSiliconTestteam == "remis": -> testteam_bruecke_durch
- ausgangWegIronwoodSiliconTestteam == "niederlage": -> testteam_bruecke_niederlage
}
{not testteamBrueckeGesehen:
    ~ testteamBrueckeGesehen = true
    At the bridgehead stands a folding table. {testteamStand >= 1:Behind it, the three from the cedar forest, in the same white vests.|Behind it, three people in white vests, each with a small silver logo.} #sprecher:erzaehler
    Test Field Glass Bridge. Admission after one position. #sprecher:zoe #stimmung:laechelt
    You know the first four moves. From move five on I play my own line. That's the task. #sprecher:imani #stimmung:nachdenklich
}
Twelve moves against Imani. Whoever stands better afterward wins. #sprecher:zoe #stimmung:laechelt
+ [“One position.”]
    -> testteam_bruecke_partie
+ [“Later.”]
    The bridge is made of glass. It'll still hold tomorrow. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_bruecke_partie ===
~ testteamBrueckeSpielt = true
~ beginnePartie("wegIronwoodSilicon.testteam")
-> END

=== testteam_bruecke_niederlage ===
Data point 19870. Thank you. #sprecher:zoe #stimmung:laechelt
{testteamBrueckeNiederlagen >= 3: -> testteam_bruecke_genug}
{(not abschiedGesehen and not ambroseSchweigt()):
    Only the name is unfamiliar. The pieces are the same. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Only the name was unfamiliar. The pieces were the same. #sprecher:erzaehler
}
{not wegIronwoodSiliconTafelBestanden:
    A tin board with puzzles hangs on the coffee machine. Whoever solves them sees faster what's hanging. #sprecher:erzaehler
}
+ [“Once more.”]
    -> testteam_bruecke_partie
+ [“Not now.”]
    -> END

=== testteam_bruecke_genug ===
Zoe looks at her tablet and shrugs. #sprecher:erzaehler
Three data points from the same person. The program doesn't want more than that – go on through. #sprecher:zoe #stimmung:nachdenklich
-> testteam_bruecke_offen

=== testteam_bruecke_durch ===
From move five on, that was my line. I came up with it myself, in the fall. It doesn't hold up to much, but it's mine. #sprecher:imani #stimmung:nachdenklich
She turns the tablet around. There's her sequence of moves under “ZERO, Variation 31.” #sprecher:erzaehler
Without her name. #sprecher:erzaehler
-> testteam_bruecke_offen

=== testteam_bruecke_offen ===
~ testteamBrueckeDurch = true
{testteamStand < 2:
    ~ testteamStand = 2
}
Twenty thousand reached. It says here: data set complete. #sprecher:zoe #stimmung:nachdenklich
Thank you for your participation. #sprecher:zoe #stimmung:nachdenklich
That's all it says. Benji unzips his jacket. #sprecher:erzaehler
-> END

=== testteam_bruecke_danach ===
{~We're waiting for the bus. The app doesn't send us anywhere anymore.|Variation 31. I counted. They're my moves.} #sprecher:imani #stimmung:nachdenklich
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== stream_rueckmeldung ===
{wegIronwoodSiliconStreamBestanden: -> ereignis_stream}
And … the chat is typing “F.” A trap got you. #sprecher:kiki #stimmung:lacht
Warm up again, then we'll go live. I'm here till my battery dies. #sprecher:kiki #stimmung:laechelt
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt kiki zu manchen Stunden
// woanders hin (Bank an der Glasbrücke, nachts vor der Raststätte);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== kiki_unterwegs ===
{ablauf == "nacht": Kiki sits on a bench outside the rest stop, headphones on, scrolling through the comments.|Kiki sits on a bench by the glass bridge, the ring light folded up beside her, drinking a soda.} #sprecher:erzaehler
Stream's off. The chat's asleep. Almost. #sprecher:kiki #stimmung:lacht
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== kowalczyk_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {kowalczykGetroffen:Kowalczyk|A trucker with arms like Big Joe} is standing at the coffee machine in the service building, waiting for her second cup. #sprecher:erzaehler
    The first cup is for the eyes. The second's for the head. #sprecher:kowalczyk #stimmung:laechelt
- tageszeit == "tag":
    {kowalczykGetroffen:Kowalczyk|A trucker with arms like Big Joe} is standing at a table in the service building, eating a sausage out of her hand. #sprecher:erzaehler
    Lunch. Then I drive on. Or not. #sprecher:kowalczyk #stimmung:laechelt
- else:
    {kowalczykGetroffen:Kowalczyk|A trucker with arms like Big Joe} is standing by the tires in the wash bay, giving one a testing kick. #sprecher:erzaehler
    Evenings I check the tires. Nine hours to the mountains, I don't want surprises. #sprecher:kowalczyk #stimmung:neutral
}
-> END
