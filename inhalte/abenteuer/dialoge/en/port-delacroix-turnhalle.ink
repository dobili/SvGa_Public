// Ort: Turnhalle von Port Delacroix (Akt 3), Ausweichquartier des Clubs nach dem Hurrikan. Figuren:
// Miss Odile (Clubchefin), Remy, Lou; Mama ist beim Vorwurf dabei (Story-Bibel 19.4).
//
// Szenen der Bibel (Abschnitt 20): 63 Der Vorwurf (Hauptquest portDelacroix.tiefpunkt, R28, R29),
// Aufgabenreihen bei Remy und Lou (Runden portDelacroix.reiheRemy, portDelacroix.reiheLou),
// 64 Auftrag zum Bretter sammeln (Start der Quest portDelacroix.wiederaufbau), 67 Clubkampf ohne
// Ambrose (Begegnung portDelacroix.clubkampf, keine Karten), 69 Benefiz-Simultan (Runde
// portDelacroix.simultan, Wiederaufbau Besuch 2) mit Remys Entschuldigung.
// Einstiege wie in orte.json: odile, remy, lou. Wer die Halle zum ersten Mal betritt und jemanden
// anspricht, erlebt zuerst den Vorwurf.
//
// Ambrose schweigt nach dem Vorwurf bis zur Familie (Szene 68) (ambroseSprichtWieder, gesetzt in
// port-delacroix-werkstatt.ink), außer einem Satz je Szene. Beim Benefiz (Szene 69) gibt Miss Odile die Karte
// Schutzengel.
// Runde 11 (13.11.2026): Der Vorwurf nach dem Roman (roman/akt3_teil2.md, Kapitel 36): Remys Mauer,
// „König nach h1“, der Stuhl fällt, „Er hat nicht ganz unrecht“, das Brett bleibt bei Miss Odile am
// Schiedsrichtertisch. Klang: remy.mauer, zero (aus Ambroses Mund), Stille S49 und S50,
// ambrose.ende. Danach fehlt Ambrose bis Kapitel 38.
// Kapitel 40 nach dem Roman: Benefiz mit Remys Entschuldigung („Du hattest nicht ganz unrecht“).
// Kapitel 39 nach dem Roman: Geigenkasten und Karten auf dem Schiedsrichtertisch, „Spiel deine
// Partie“ aus dem Kasten, im Spiel Raumklang und der erste eigene Plan (Partiemomente in
// begegnungen.json), nach dem Sieg steht die ganze Halle; Nadel als Lyra mit Grünspan.
// Variablen: reiheRemyBestanden, reiheLouBestanden, portDelacroixSimultanBestanden,
// ausgangPortDelacroixClubkampf und nadelPortDelacroix setzt die Hülle (R42); bretterGesammelt
// zählt port-delacroix-aussen.ink; die übrigen setzt diese Datei.
//
// Notausgang (Balance-Messung 27.11.2026): Miss Odile spielt ohne Karten weit über dem Leser; ein
// Leser mit 1200 gewinnt je Versuch kaum eine Partie. Nach der dritten Niederlage ohne Nadel wertet
// sie den Clubkampf als gespielt (odile_genug): keine Nadel, aber der Schritt der Hauptquest
// (Ereignis Knoten clubkampf_gewertet, den auch Sieg und Remis erreichen) und der Wüstenzug öffnen
// sich. Um die Nadel spielen geht danach weiter. Wie bei den Wegsperren (32_Wegsperren.md) zählt
// eine Variable die Niederlagen, kein Besuchszähler; ein Abbruch zählt nicht.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL gibKarte(kennung)
EXTERNAL reise(karte, ausloeser)

// Mama auf den Stufen nach dem Vorwurf (Eingang der Außenkarte, orte.json).
// Partie gegen Remy nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Lou nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR seriePortDelacroixClubkampf = 0
VAR zuegePortDelacroixClubkampf = 0
VAR nadelDesertSprings = 0
VAR ausgangPortDelacroixLouPartie = ""
VAR siegePortDelacroixLouPartie = 0
VAR ausgangPortDelacroixRemyPartie = ""
VAR siegePortDelacroixRemyPartie = 0
VAR vorwurfStufenGesehen = false

// Nach so vielen Niederlagen ohne Nadel wertet Miss Odile den Clubkampf (Notausgang).
CONST NOTAUSGANG_NIEDERLAGEN = 3

// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
VAR odileClubkampfEingeleitet = false
VAR batisteGetroffen = false
VAR leimAuftrag = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
// Aus port-delacroix-werkstatt.ink: Henri hat das alte Foto gezeigt. Hier nur gelesen.
VAR fotoAmbroseGesehen = false
VAR brettersammelnBegonnen = false
VAR bretterGesammelt = 0
VAR reiheRemyBestanden = false
VAR reiheLouBestanden = false
VAR portDelacroixSimultanBestanden = false
VAR portDelacroixSimultanVersucht = false
// Plausibilität (11.12.2026): Der Junge spricht vom Simultan erst, wenn Miss Odile es angeboten hat.
VAR simultanAngeboten = false
VAR portDelacroixSimultanPunkte = 0
VAR simultanGedankt = false
// Läuft eine freiwillige Runde für den Korb (odile_korbrunde)? Setzt und löscht nur diese Datei.
VAR simultanKorbrunde = false
VAR ausgangPortDelacroixClubkampf = ""
VAR nadelPortDelacroix = 0
VAR clubkampfPortDelacroixNadel = 0
VAR odileHandGegeben = false
VAR louGetroffen = false
VAR angesehenSpendenkasse = false
VAR angesehenNotenheft = false
VAR angesehenPlakatTurnhalle = false
// Lernkarte Planfinder (lou_karte); hatKartePlanfinder setzt die Hülle aus dem Besitz.
VAR lernkartePlanfinder = false
VAR hatKartePlanfinder = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus port-delacroix-musikhaus.ink: Das Schild hängt, das Musikhaus ist eröffnet. Hier nur gelesen.
VAR musikhausOffen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert odile_nach_revanche auf den Ausgang.
VAR revanchePortDelacroix = false
// Notausgang: Läuft gerade ein Clubkampf (gesetzt vor beginnePartie, gelesen in odile), wie oft
// ohne Nadel verloren, und ist der Clubkampf gewertet (Sieg, Remis oder Notausgang)?
VAR odileClubkampfSpielt = false
VAR odileNiederlagen = 0
VAR clubkampfPortDelacroixGewertet = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR tageszeit = "tag"
VAR reiheLouFehlerfrei = false

// ---------------------------------------------------------------- Der Vorwurf

=== vorwurf ===
~ tiefpunktGesehen = true
The tournament is in the school gym. Folding tables stand under the basketball hoop, a rescued board on each one. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 36): der Held ist schon durch die Tür herein und steht beim Schiedsrichtertisch.
When you came in, it got quieter for a moment. You're a stranger here, with five pins, one of them glass. #sprecher:erzaehler
The glass one, where did you get that? #sprecher:remy #stimmung:bitter #gehe:remy>held
From Silicon Bay, right? They were here, after the storm. #sprecher:remy #stimmung:bitter
With a truck. We thought they were bringing blankets. #sprecher:remy #stimmung:bitter
They brought screens, forty of them. So the kids would have something to do. #sprecher:remy #stimmung:bitter
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 41): kein Trompetenkasten im Bild, Remy hält die Trompete.
He lifts his trumpet a little, as if to prove something. #sprecher:erzaehler
Here, people help with their hands. #sprecher:remy #stimmung:bitter
* [Go to the first board]
// Spieltest 9.12.2026 (Nr. 38): Zeitsprung über zwei Runden, dann sitzen Held und Remy am Brett (#stelle … >sitzt).
- You win the first round, the second ends in a draw. In the third, you sit across from Remy. #sprecher:erzaehler #stelle:held>7,8>sitzt:oben
He builds a wall of pawns. After thirty-five moves you stand much worse. #sprecher:erzaehler #musik:remy.mauer #stelle:remy>7,6>sitzt:unten
You count. It doesn't help. #sprecher:erzaehler
Nothing is hanging, there's only this wall, and it's coming closer. #sprecher:erzaehler
* [“Ambrose. Please.”]
- A pause. Then his voice, flat, fast, as if reading something off. #sprecher:erzaehler #pause:2
King to h1. #sprecher:ambrose #stimmung:nachdenklich #musik:zero
* [“What?”]
- King. One corner over. #sprecher:ambrose #stimmung:nachdenklich
Now. #sprecher:ambrose #stimmung:nachdenklich
Your king seems to be safe. Moving it makes no sense to you. #sprecher:erzaehler
* [“Why?”]
- Play it. #sprecher:ambrose #stimmung:nachdenklich
-> vorwurf_zug

=== vorwurf_zug ===
Since the attic you haven't played a single move you didn't understand. You play it. #sprecher:erzaehler
Six moves later your king is no longer on the line everything is aiming at. Your rook breaks through Remy's wall. #sprecher:erzaehler
He loses in twelve moves. He understands it in three. #sprecher:erzaehler
// Spieltest 9.12.2026 (Nr. 39): Remy springt auf (#gehe hebt das Sitzen auf); ein Geräusch für den Stuhl fehlt noch.
Remy jumps up and turns red. His voice is too loud for the gym. #sprecher:erzaehler #gehe:remy>8,6 #musik:aus #geraeusch:aus #pause:3
The other games stand still. #sprecher:erzaehler
That's impossible. Nobody finds that move. #sprecher:remy #stimmung:wuetend
King to the corner, for no reason. #sprecher:remy #stimmung:wuetend
You bent down. You whispered into your backpack. #sprecher:remy #stimmung:bitter
What's in there? #sprecher:remy #stimmung:bitter
* [Open the backpack]
    -> vorwurf_brett

=== vorwurf_brett ===
// Spieltest Akt 3 (Bündel C): Mama ist im Notzelt (Anwesenheit 28.11.2026), nicht am Rand der Halle.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 40): nur wenige Leute in der Halle.
Everyone in the gym is looking at you. Nobody says a word. #sprecher:erzaehler
You pull out the board. Old wood, dark corners. #sprecher:erzaehler
* [“It's just a board.”]
- Then I'll talk to mine too. #sprecher:remy #stimmung:bitter
You're cheating. Like them with their screens, only more old-fashioned. #sprecher:remy #stimmung:bitter
You didn't understand the move. You played it because someone told you to. #sprecher:erzaehler
Ninety-eight percent. #sprecher:erzaehler
* [“Ambrose. Say something.”]
- He doesn't look at Remy, and not at you. He looks at the king in the corner. #sprecher:erzaehler
He's not entirely wrong. #sprecher:ambrose #stimmung:still #pause:4
Only you hear it. It's the worst thing he has ever said to you. #sprecher:erzaehler
* [“That was the machine's move. From the tablet.”]
- It was correct. #sprecher:ambrose #stimmung:nachdenklich
* [“It wasn't mine!”]
- The gym hears it. It doesn't understand, but it hears. #sprecher:erzaehler
You take the board in both hands. It's as heavy as on the first day. #sprecher:erzaehler
* [“Then I'll play without you.”]
    -> vorwurf_ende

// Ambroses Thema endet hier und fehlt bis Kapitel 38 (Klangplan S51).
=== vorwurf_ende ===
He doesn't answer. He nods, just once, like someone accepting a verdict. #sprecher:erzaehler #musik:ambrose.ende
At the arbiter's table stands a woman with white hair. You lay the board down in front of her. #sprecher:erzaehler #gehe:held>odile
* [“I resign the game. The one against him.”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 42): Miss Odile sieht zum Helden.
- The woman glances at the board, then back at you. She waits. #sprecher:erzaehler
* [“Write down zero. The board stays here as long as I'm playing.”]
- She looks at you for a long time. She has very calm hands. #sprecher:erzaehler
The water took the house, not the music. Sit down, child. #sprecher:odile #stimmung:laechelt
We'll start over. #sprecher:odile #stimmung:laechelt
// Anwesenheit (28.11.2026): Mama ist im Notzelt, nicht in der Halle. Der Held geht hinaus; auf den
// Stufen vor der Turnhalle wartet sie (portDelacroix.mamaStufen, Eingang der Außenkarte).
You go out into the rain. #sprecher:erzaehler
~ reise("portDelacroix.aussen", "turnhalleTuer")
-> END

=== vorwurf_stufen ===
~ vorwurfStufenGesehen = true
// Spieltest Akt 3 (Bündel A und C): Das Turnier dauert bis zum Abend („Wir sehen uns heute Abend“);
// Mama kommt aus dem Notzelt und weiß es von den anderen, denn sie war nicht in der Halle.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 43): Mama kommt jetzt wirklich vom Zelt (mamaStufen startet neben pd6Zelt); kein Kittel im Bild.
The woman with the white hair hands you a list: the older people in the relief tent need blankets. You hand them out, cot by cot. #sprecher:erzaehler #szenenbild:brueckeNotzeltDecken #uhr:11
In the afternoon Mom takes a child's temperature, and you hold the water bottle. #sprecher:erzaehler #szenenbild:brueckeNotzeltMama #uhr:15
Evening has come. Mom comes over from the relief tent and stops close beside you. She doesn't ask anything. #sprecher:erzaehler #gehe:mamaStufen>held #uhr:abend #szenenbild:aus
She smells of disinfectant and the sea. #sprecher:erzaehler
They already told us in the tent. I know how that feels. When a whole hall is looking at you. #sprecher:mutter #stimmung:nachdenklich
Almost. #sprecher:mutter #stimmung:laechelt #pause
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 34): das Zelt steht vor der Turnhalle, die Ruine ist 14 Felder entfernt.
From the tent in front of the gym comes the trumpet. It only plays the slow part. #sprecher:erzaehler #schwenk:pd6Zelt
// Eindeutigkeit (11.12.2026): Mama kennt Remy aus dem Notzelt und sagt, wo man ihn morgen findet (nächster Schritt: Reihe Remy).
That's Remy. He helps in the tent every evening. During the day he stands at his board in the gym. Talk to him tomorrow. #sprecher:mutter #stimmung:nachdenklich #schwenk:held
-> END

// ---------------------------------------------------------------- Miss Odile

=== odile ===
~ temp neueNiederlage = false
{odileClubkampfSpielt:
    ~ odileClubkampfSpielt = false
    {ausgangPortDelacroixClubkampf == "niederlage" and nadelPortDelacroix == 0:
        ~ odileNiederlagen = odileNiederlagen + 1
        ~ neueNiederlage = true
    }
}
{hierKarte == "portDelacroix.musikhaus": -> odile_musikhaus}
{not amplatz: -> odile_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
- portDelacroixSimultanBestanden and not simultanGedankt: -> odile_nach_simultan
- simultanKorbrunde: -> odile_nach_korbrunde
- portDelacroixSimultanVersucht and not portDelacroixSimultanBestanden: -> odile_simultan_nochmal
- nadelPortDelacroix > clubkampfPortDelacroixNadel: -> odile_nach_partie
- revanchePortDelacroix: -> odile_nach_revanche
- ausgangPortDelacroixClubkampf == "niederlage" and not odileHandGegeben: -> odile_nach_partie
- odileNiederlagen >= NOTAUSGANG_NIEDERLAGEN and not clubkampfPortDelacroixGewertet: -> odile_genug
- neueNiederlage: -> odile_nach_niederlage
- not brettersammelnBegonnen: -> odile_bretter
- bretterGesammelt >= 4 and not leimAuftrag: -> odile_leim
- else: -> odile_alltag
}

=== odile_bretter ===
// Kapitel 37: Das Brett liegt im Geigenkasten; der Held sammelt Bretter mit dem Handkarren.
~ brettersammelnBegonnen = true
// Spieltest Akt 3 (Bündel A): Das Bretter-Sammeln beginnt am Tag nach dem Turnier.
The woman with the white hair is called Miss Odile. She's a music teacher and has run the club for thirty years. #sprecher:erzaehler
That's enough for today. There's a cot free in the relief tent, next to your mom. Come and see me in the morning. #sprecher:odile #stimmung:nachdenklich
You spend the night on a cot in the relief tent, next to Mom. Outside, the water is draining away. #sprecher:erzaehler #licht:nacht #uhr:nacht #szenenbild:brueckeNotzeltNacht
The next morning the gym is empty except for the folding tables. #sprecher:erzaehler #uhr:morgen #szenenbild:aus
Miss Odile lays your board in an empty violin case and closes the lid. #sprecher:erzaehler
It's dry in there. Fetch it when you need it, not before. #sprecher:odile #stimmung:nachdenklich
* [Nod]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 44): kein Handkarren im Bild; er steht draußen.
- For the boards she lends you a handcart; it's standing outside the door. #sprecher:erzaehler
We have eleven boards for forty children. Before the storm every family here had one; go and ask. #sprecher:odile #stimmung:nachdenklich
{reiheRemyBestanden and reiheLouBestanden and siegePortDelacroixRemyPartie > 0 and siegePortDelacroixLouPartie > 0:You've got Remy and Lou behind you. If you want to play for the pin: I'm here.|And if you want to play for the pin: first Remy, then Lou, then me.} #sprecher:odile #stimmung:laechelt
-> END

// Gutachten L3.4, Roman Kapitel 38: Miss Odile schickt den Helden mit dem Geigenkasten zum
// Klavierbauer in der Rue des Facteurs.
=== odile_leim ===
~ leimAuftrag = true
{fotoAmbroseGesehen:Henri on the Rue des Facteurs has glue, the good kind, for the boards that have warped.|A piano maker lives on the Rue des Facteurs. He has glue, the good kind, for the boards that have warped.} #sprecher:odile #stimmung:laechelt
She sends the violin case along with you. #sprecher:erzaehler
* [“It's heavy.”]
- It's meant to be. #sprecher:odile #stimmung:laechelt #pause
{
- not odileHandGegeben:
    // Bretter vor der Nadel (N76, 25.12.2026): Pfeil und Tagebuch zeigen dann auf Remy.
    {
    - not reiheRemyBestanden or siegePortDelacroixRemyPartie == 0: The glue can wait. First you play for the pin: Remy, then Lou, then me. #sprecher:odile #stimmung:laechelt
    - not reiheLouBestanden or siegePortDelacroixLouPartie == 0: The glue can wait. First you play for the pin: Lou is next, then me. #sprecher:odile #stimmung:laechelt
    - else: The glue can wait. First you play for the pin, against me. Tell me when you're ready. #sprecher:odile #stimmung:laechelt
    }
- ambroseSprichtWieder: And after that you can help me with the music hall roof. Go ahead and ask me right away. #sprecher:odile #stimmung:laechelt
}
-> END

=== odile_alltag ===
// Sicherung für alte Spielstände: Wer schon eine Nadel hat, hat den Clubkampf gespielt.
{nadelPortDelacroix > 0 and not clubkampfPortDelacroixGewertet: -> clubkampf_gewertet ->}
{
- bretterGesammelt >= 4 and leimAuftrag and not ambroseSprichtWieder and not portDelacroixSimultanBestanden: -> odile_vor_simultan ->
- bretterGesammelt >= 4 and ambroseSprichtWieder and not portDelacroixSimultanBestanden: There you are. I've been thinking about the music hall roof. #sprecher:odile #stimmung:laechelt
- else: {~Pawns are the melody. The pieces just play along.|Listen to the rhythm of the position. Not to the noise in the hall.} #sprecher:odile #stimmung:laechelt
}
+ {bretterGesammelt >= 4 and ambroseSprichtWieder and not portDelacroixSimultanBestanden} [“What else can I do for the music hall?”]
    -> odile_simultan
+ {simultanGedankt and nadelDesertSprings == 0 and tageszeit != "abend" and tageszeit != "nacht"} [“Another round for the basket?”]
    -> odile_korbrunde
+ {reiheRemyBestanden and reiheLouBestanden and siegePortDelacroixRemyPartie > 0 and siegePortDelacroixLouPartie > 0 and nadelPortDelacroix == 0} [“I'd like to play for the pin.”]
    -> odile_clubkampf
+ {nadelPortDelacroix > 0 and nadelPortDelacroix < 3} [“A rematch for a better pin?”]
    -> odile_clubkampf
+ [“See you later, Miss Odile.”]
    -> END

// Befund des Autors (25.12.2026, IMG_3075): Nadel zuerst, dann die Bretter. Der Pfeil zeigte auf Miss
// Odile, sie sagte nur einen Alltagssatz. Jetzt sagt sie, was vor dem Simultan fehlt (Umwege in
// quests.json, portDelacroix.wiederaufbau, Schritt 2).
=== odile_vor_simultan ===
{
- not odileHandGegeben:
    For the music hall roof I'm planning a simul: you at three boards at once, against the kids. #sprecher:odile #stimmung:nachdenklich
    {
    - not reiheRemyBestanden or siegePortDelacroixRemyPartie == 0: But first you play for the pin. Start with Remy, then Lou, then me. #sprecher:odile #stimmung:laechelt
    - not reiheLouBestanden or siegePortDelacroixLouPartie == 0: But first you play for the pin. Lou is next, then me. #sprecher:odile #stimmung:laechelt
    - else: But first you play for the pin. Against me. Tell me when you're ready. #sprecher:odile #stimmung:laechelt
    }
- not fotoAmbroseGesehen:
    The glue first. I can't sit the kids down at warped boards. #sprecher:odile #stimmung:nachdenklich
    Go see Henri, the piano maker, in the workshop on the Rue des Facteurs. After that you play here for the roof: a simul against the kids. #sprecher:odile #stimmung:laechelt
- else:
    Henri is bringing me the glue himself. Until it's dry, we have time. #sprecher:odile #stimmung:nachdenklich
    Go back to his workshop while you wait. His daughter Céleste says chess is for old people. Show her a game. #sprecher:odile #stimmung:laechelt
    After that I need you here, for a simul against the kids. #sprecher:odile #stimmung:laechelt
}
->->

=== odile_clubkampf ===
{nadelPortDelacroix > 0:
    Once more? Good. #sprecher:odile #stimmung:laechelt
    I'll play slowly again. #sprecher:odile #stimmung:laechelt
    -> odile_clubkampf_wahl
}
// Lektorat 20.11.2026: Nach „Noch nicht“ läuft die Einleitung nicht noch einmal.
{odileClubkampfEingeleitet:
    Miss Odile sets up the pieces again. The violin case stands closed next to the arbiter's table. #sprecher:erzaehler
    -> odile_clubkampf_wahl
}
~ odileClubkampfEingeleitet = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 47): abends sind wenige Leute in der Halle, niemand kommt herein.
It's evening. A few people have come into the gym to see who it is that whispers into a backpack. #sprecher:erzaehler #musik:aus #uhr:abend
You set the violin case next to the arbiter's table, closed. Your cards lie on the table, face down. #sprecher:erzaehler #gehe:odile>15,6
// Spieltest 9.12.2026 (Nr. 48): Miss Odile und der Held sitzen am Tisch bei der Spendenkasse (#stelle … >sitzt).
Miss Odile sits down across the table from you, in a dress with little treble clefs. #sprecher:erzaehler #stelle:odile>14,6>sitzt:unten #schwenk:odile
A plan is not a sprint. I mean to play slowly. #sprecher:odile #stimmung:laechelt #stelle:held>14,8>sitzt:oben
You'll think nothing is happening. #sprecher:odile #stimmung:laechelt
Something is happening the whole time. Listen to the pawns. #sprecher:odile #stimmung:laechelt
* [Lay your hands on the table]
- Before you begin, you hear him. From the case, ten feet away. #sprecher:erzaehler
Three words. #sprecher:erzaehler
Play your game. #sprecher:ambrose #stimmung:still
Then he's gone, and you're alone with sixty-four squares. #sprecher:erzaehler
-> odile_clubkampf_wahl

=== odile_clubkampf_wahl ===
+ [“I'm ready.”]
    // Erst hier gilt die Revanche als begonnen: Wer vorher „Noch nicht.“ sagt, bekommt danach
    // keine Reaktion auf eine alte Partie.
    ~ revanchePortDelacroix = nadelPortDelacroix > 0
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [“Not yet.”]
    Good. You practice a melody before you play it. #sprecher:odile #stimmung:laechelt
    -> END

=== odile_nach_partie ===
~ revanchePortDelacroix = false
~ clubkampfPortDelacroixNadel = nadelPortDelacroix
{nadelPortDelacroix > 0 and not clubkampfPortDelacroixGewertet: -> clubkampf_gewertet ->}
{
- ausgangPortDelacroixClubkampf == "sieg" and not odileHandGegeben:
    A plan. Your first. #sprecher:erzaehler
    {zuegePortDelacroixClubkampf > 0 and zuegePortDelacroixClubkampf < 15:It was ugly and over quickly, and it's yours.|It was ugly and slow, and it's yours.} #sprecher:erzaehler
    Miss Odile looks at it. She nods, in time with something only she can hear. #sprecher:erzaehler #musik:held.vollstaendig
    My king. Always my poor king. #sprecher:odile #stimmung:lacht
    My husband told me that for forty years. #sprecher:odile #stimmung:lacht
- ausgangPortDelacroixClubkampf == "sieg":
    Miss Odile tips over her king and smiles. #sprecher:erzaehler
- ausgangPortDelacroixClubkampf == "remis":
    A draw. Two voices, one chord. #sprecher:odile #stimmung:laechelt
- else:
    Miss Odile has won. She doesn't look as if she's won. #sprecher:erzaehler
}
{not odileHandGegeben: -> odile_hand}
{nadelPortDelacroix > 0:
    A better pin. No cards at all. #sprecher:odile #stimmung:laechelt
- else:
    Once more, if you like. I'm here until the music hall stands again. #sprecher:odile #stimmung:laechelt
}
-> END

// Schritt 4 der Hauptquest portDelacroix.tiefpunkt wartet auf diesen Knoten (quests.json): Sieg
// oder Remis (Nadel) oder der Notausgang (odile_genug). Er setzt nur die Marke und kehrt zurück.
=== clubkampf_gewertet ===
~ clubkampfPortDelacroixGewertet = true
->->

// Niederlage ohne Nadel nach der ersten (die erste beantwortet odile_hand): ein Satz zum Ausgang
// und die nächste Partie, vor dem Notausgang.
=== odile_nach_niederlage ===
{
- odileNiederlagen == 2:
    Miss Odile puts the pieces back, slowly, one after another. #sprecher:erzaehler #schwenk:odile
    You played faster than the first time. That wasn't better. #sprecher:odile #stimmung:nachdenklich
- zuegePortDelacroixClubkampf < 15:
    That short? That was an upbeat, not a game. Listen to the pawns, not to the clock. #sprecher:odile #stimmung:nachdenklich
- seriePortDelacroixClubkampf >= 3:
    You know my song by now. Sing it slower next time, and you'll hear the wrong note. #sprecher:odile #stimmung:nachdenklich
- else:
    My game again. Listen to the pawns, not to the clock. #sprecher:odile #stimmung:nachdenklich
}
+ [“Once more.”]
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [“Not now.”]
    Good. You practice a melody before you play it. #sprecher:odile #stimmung:laechelt
    -> END

// Notausgang nach der dritten Niederlage ohne Nadel (Balance-Messung 27.11.2026): Der Clubkampf
// gilt als gespielt, eine Nadel gibt es nicht; um sie spielen bleibt offen (odile_alltag).
=== odile_genug ===
Miss Odile doesn't set the pieces up again. She lays both hands flat beside the board. #sprecher:erzaehler #schwenk:odile
Three times you've played against me. Three times your own game, without a word from the case. #sprecher:odile #stimmung:nachdenklich
That's why the club set up this match. Not to see who wins. #sprecher:odile #stimmung:nachdenklich
I'll write it in the score book as played. There's no pin for it; that you earn at the board. #sprecher:odile #stimmung:neutral
-> clubkampf_gewertet ->
{ambroseSprichtWieder and not abschiedGesehen:
    She's right. Losing to her teaches you something. No shame in it. #sprecher:ambrose #stimmung:still
- else:
    Not a word comes from the violin case. But you have the feeling he was listening. #sprecher:erzaehler
}
// Hauptweg (11.12.2026): Miss Odile kennt die Strecke; der Wüstenzug fährt am Bahnhof ab, hält am Canyon, dort beginnt der Canyonpfad.
The train west leaves without a pin too, mornings from the station. It stops at the canyon, and from there the old canyon trail leads to Desert Springs. And the board here stays set up until you want to play for it. #sprecher:odile #stimmung:laechelt
-> END

// Kapitel 39: Sie steht auf, und die ganze Halle steht mit ihr. Remy nickt einmal.
=== odile_hand ===
~ odileHandGegeben = true
// Spieltest 9.12.2026 (Nr. 49): Miss Odile steht vom Brett auf (Kapitel 39).
She stands up. She isn't tall. #sprecher:erzaehler #gehe:odile>15,6
But when she stands, the whole gym stands with her, and it goes quiet. #sprecher:erzaehler
That was your game. Everyone here saw it. #sprecher:odile #stimmung:laechelt
Nobody claps. But faces that wouldn't look at you after the tournament are looking at you. #sprecher:erzaehler
Remy stands between the tables, the trumpet under his arm. He says nothing. #sprecher:erzaehler #schwenk:remy
He nods. Once. #sprecher:erzaehler #pause
{nadelPortDelacroix > 0:
    The pin is a little brass lyre, tarnished green where the salt water was. Miss Odile pins it on you, next to the glass one. #sprecher:erzaehler #gehe:odile>held #schwenk:held
}
// Hauptweg (11.12.2026): Miss Odile kennt die Strecke; der Wüstenzug fährt am Bahnhof ab, hält am Canyon, dort beginnt der Canyonpfad.
Tomorrow morning the desert train leaves westward from the station. It stops at the canyon, and from there the old canyon trail leads to Desert Springs. Mira Castillo plays there, in a garage by the motel. #sprecher:odile #stimmung:laechelt #schwenk:odile
* [Go to the arbiter's table]
- You lay your hand on the violin case. You don't open it. #sprecher:erzaehler #schwenk:held
Not yet. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Benefiz-Simultan (Besuch 2)

=== odile_simultan ===
~ simultanAngeboten = true
The boards are here, now we need money for the roof. #sprecher:odile #stimmung:nachdenklich
Will you play a simul against the town's children? Every child puts a dollar in the cash box. #sprecher:odile #stimmung:laechelt
+ [“I'll play.”]
    -> simultan_aufbau
+ [“Not now.”]
    The children are waiting. They're practicing knight moves in the meantime. #sprecher:odile #stimmung:laechelt
    -> END

// Befund 15 des Autors (10.12.2026, Foto 16): Erzählt wurde ein Simultan gegen drei Kinder, gespielt
// wurden Rätsel. Jetzt sitzen die Kinder an ihren Tischen, der Held geht von Brett zu Brett, und an
// jedem Brett steht eine Stellung, die er halten muss (partieformen.json, portDelacroix.simultan:
// drei Stellungsduelle, mindestens 2 Punkte). Nach dem letzten Brett öffnet die App Miss Odile wieder.
=== simultan_aufbau ===
Three tables, three children. Lou sits down at the table on the left and sets up the pieces as if she's in a hurry. #sprecher:erzaehler #stelle:lou>3,10>sitzt:unten #schwenk:3,10
At the second table stands a boy from the relief tent. He doesn't want to sit; standing, he can see over the board better. #sprecher:erzaehler #schwenk:notzeltjunge
At the third, Remy sits down, arms crossed. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #schwenk:7,6
Miss Odile has set up a position on every board where you stand a little better. #sprecher:erzaehler #schwenk:held
You just have to hold it. #sprecher:odile #stimmung:laechelt
Next to each board stands a clock for you: fifteen minutes at Lou's, eight at the boy's, three at Remy's. #sprecher:erzaehler
-> simultan_runde

=== simultan_runde ===
You go to Lou. She moves fast, pawns first, as always. #sprecher:erzaehler #gehe:held>lou
Then to the boy. He waits until you arrive and only moves his knight when you look. #sprecher:erzaehler #gehe:held>notzeltjunge
Then to Remy. He doesn't look at you, only at the board. #sprecher:erzaehler #gehe:held>remy
One move at each board, then the next table. While you're standing at board one, your other clocks keep running. #sprecher:erzaehler
+ [Play the simul]
    {simultanGedankt:
        ~ simultanKorbrunde = true
        ~ portDelacroixSimultanPunkte = -1
    }
    ~ beginneSimultan("portDelacroix.simultan")
    -> END
+ [“In a moment.”]
    The children stay seated. Lou is setting up the pieces for the second time. #sprecher:erzaehler #schwenk:3,10
    -> END

// Freiwillige Runde für den Korb (Idee des Autors, 25.12.2026): nur tagsüber und bis zur Nadel in der Wüste,
// danach steht Miss Odile im Musikhaus. Die Punkte −1 heißen „abgebrochen“: dann bleibt es beim Alltag.
=== odile_korbrunde ===
Lou runs to the table on the left; the boy is already standing at the second. #sprecher:erzaehler #stelle:lou>3,10>sitzt:unten #schwenk:3,10
Remy sits down at the third. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #schwenk:7,6
The clocks are back at the start: fifteen minutes, eight, three. #sprecher:erzaehler #schwenk:held
-> simultan_runde

=== odile_nach_korbrunde ===
~ simultanKorbrunde = false
{portDelacroixSimultanPunkte < 0: -> odile_alltag}
{
- portDelacroixSimultanPunkte >= 3: Three points from three boards. Hear that basket? It doesn't sound hollow anymore. #sprecher:odile #stimmung:laechelt
- portDelacroixSimultanPunkte >= 2: A few more dollars. That's enough for a handful of roof tiles. #sprecher:odile #stimmung:laechelt
- portDelacroixSimultanPunkte >= 1: The children were strong today. It's enough for one roof tile. #sprecher:odile #stimmung:laechelt
- else: Today the applause belongs to the children. I'll take their dollars anyway. #sprecher:odile #stimmung:laechelt
}
Thank you. The children will be talking about it all evening. #sprecher:odile #stimmung:laechelt
-> END

// Nach einem Simultan unter zwei Punkten (portDelacroixSimultanVersucht ohne Bestanden): nur noch alte
// Spielstände. Seit den drei Uhren (25.12.2026) zählt das Simultan nach dem ersten Durchgang immer.
=== odile_simultan_nochmal ===
{portDelacroixSimultanPunkte >= 1: Close. There are a few dollars in the basket, but it's not enough for the roof yet.|The children won and they're thrilled. The basket is almost empty.} #sprecher:odile #stimmung:nachdenklich
Once more? The children are happy to stay seated. #sprecher:odile #stimmung:laechelt
+ [Another round]
    -> simultan_runde
+ [“Later.”]
    The boards stay set up. #sprecher:odile #stimmung:laechelt
    -> END

// Befund 15 (10.12.2026): Der Junge aus dem Notzelt spielt im Simultan am zweiten Brett.
=== notzeltjunge ===
{not simultanAngeboten:
    “I practiced knight moves all morning,” the boy says. “In case someone ever plays me.” #sprecher:erzaehler
    -> END
}
“I'm on the second board,” the boy says. “I practiced knight moves all morning.” #sprecher:erzaehler
{portDelacroixSimultanVersucht: “This time I'll pay more attention.”|“You start on the left, then it's my turn. I'll wait here.”} #sprecher:erzaehler
-> END

=== odile_nach_simultan ===
// Kapitel 40: Remys Entschuldigung; der Held gibt ihm halb recht. Miss Odile gibt die Karte
// Schutzengel (Szene 69).
~ simultanGedankt = true
After the last move, each child puts a dollar in the basket, Remy last of all. #sprecher:erzaehler
{
- portDelacroixSimultanPunkte >= 3: Three boards, three points. The people in the relief tent added a lot more; the basket is full. #sprecher:erzaehler
- portDelacroixSimultanPunkte >= 2: The people in the relief tent added something too. The basket is a good half full. #sprecher:erzaehler
- portDelacroixSimultanPunkte >= 1: The people in the relief tent added a few coins. The bottom of the basket is covered. #sprecher:erzaehler
- else: The children won, and they cheer. All that's in the basket is their three dollars. #sprecher:erzaehler
}
Remy stays seated at the third board. #sprecher:erzaehler #stelle:remy>7,6>sitzt:unten #gehe:held>remy
{batisteGetroffen:I've been watching you, all these days. With the cart, at Batiste's.|I've been watching you, all these days. With the cart.} #sprecher:remy #stimmung:still
You talk to the board. I don't know why. #sprecher:remy #stimmung:nachdenklich
But you play alone. #sprecher:remy #stimmung:nachdenklich
I'm sorry. The glass people brought us screens when we needed blankets. #sprecher:remy #stimmung:nachdenklich
* [“You weren't entirely wrong. That move wasn't mine.”]
- Remy looks at you for a long time. Then he takes the trumpet out of its case and plays the fast part. #sprecher:erzaehler #musik:odile.tanz
The whole gym claps along. Lou pulls a man from the relief tent into the middle to dance. #sprecher:erzaehler #gehe:lou>9,9>nebenbei
Miss Odile presses a card into your hand: a little angel with a shield. #sprecher:erzaehler #gehe:odile>held
So you don't lose something important to you again. #sprecher:odile #stimmung:laechelt
~ gibKarte("schutzengel")
She lays her hand on the violin case at your side. #sprecher:erzaehler
Keep it. It hasn't carried a violin in a long time; now it has a job again. #sprecher:odile #stimmung:laechelt
{nadelDesertSprings > 0:And now we'll hang the sign on the music hall together.|And when you come back from the desert, we'll hang the sign on the music hall together.} #sprecher:odile #stimmung:laechelt
You look at it. The lid is open. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Remy

=== remy ===
{hierKarte == "portDelacroix.musikhaus": -> remy_versoehnt}
{not amplatz: -> remy_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
// Erst die Reihe, dann die Versöhnung: Wer das Simultan vor Remys Reihe spielt, darf die Reihe
// nicht verlieren (Sackgasse in der Gesamtsimulation, 10.11.2026).
- not brettersammelnBegonnen: -> remy_erst_odile
- not reiheRemyBestanden: -> remy_reihe
- siegePortDelacroixRemyPartie == 0: -> remy_partie
- simultanGedankt: -> remy_versoehnt
- else: -> remy_alltag
}

=== remy_reihe ===
Remy is polishing his trumpet and doesn't look at you. #sprecher:erzaehler
You want to play for the pin? Then show me you understand pawns, without whispering. #sprecher:remy #stimmung:bitter
+ [“Give me your puzzles.”]
    ~ beginneAufgaben("portDelacroix.reiheRemy")
    -> END
+ [“Not now.”]
    Then don't. I'll practice scales in the meantime. #sprecher:remy #stimmung:bitter
    -> END

=== remy_erst_odile ===
Remy points with his chin toward the arbiter's table. #sprecher:erzaehler
Miss Odile first. She has your board. #sprecher:remy #stimmung:bitter
-> END
=== remy_alltag ===
{~Scales, every day. Even without a roof.|My grandmother says I should be nicer. I'm nice, to people I know.|Perfect Move wanted to give us screens. We wanted a roof.} #sprecher:remy #stimmung:nachdenklich
-> END

=== remy_versoehnt ===
// Nach der Eröffnung (musikhausOffen) redet Remy nicht mehr von ihr (Ansprechprobe, 19.11.2026).
{musikhausOffen:
    {~My piece from the opening is never quite finished. I play it a little differently every Tuesday.|You hung the sign straight, I measured. Straight enough.|The trumpet sounds better in the music hall than in the gym. The wood sings along.} #sprecher:remy #stimmung:laechelt
    -> END
}
{~Want to hear what I'm playing at the opening of the music hall? It's not finished yet.|You play like someone who's lost something. I know what that's like: the storm nearly took my trumpet too.|Come to the opening. I'll play, you hang the sign.} #sprecher:remy #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lou

=== lou ===
{hierKarte == "portDelacroix.musikhaus": -> lou_alltag}
{not amplatz: -> lou_unterwegs}
{
- not tiefpunktGesehen: -> vorwurf
- not brettersammelnBegonnen or not reiheRemyBestanden: -> lou_warten
- not reiheLouBestanden: -> lou_reihe
- not lernkartePlanfinder: -> lou_karte
- siegePortDelacroixLouPartie == 0: -> lou_partie
- else: -> lou_alltag
}

// Lernkarte aus der Lektion (RO11, 15.11.2026): Nach ihrer Reihe (Pläne mit Läufern) gibt Lou den
// Planfinder.
=== lou_karte ===
~ lernkartePlanfinder = true
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
{reiheLouFehlerfrei:You found one in every position. A plan, I mean.|You found some in my positions. Plans, I mean.} #sprecher:lou #stimmung:laechelt
{hatKartePlanfinder:
    You've already got the card? Then I'll put it with the shells. #sprecher:lou #stimmung:laechelt
- else:
    From the egg carton, between two shells, she pulls out a card: a board with an arrow pointing to one wing. #sprecher:erzaehler
    First ask where. Then how. #sprecher:lou #stimmung:laechelt
    That one's for you. I've already got the plan in my head. #sprecher:lou #stimmung:laechelt
    ~ gibKarte("planfinder")
}
-> END

=== lou_warten ===
{not louGetroffen:
    {angesprochen:A girl comes over to you, an egg carton full of shells in her hands, one kind per compartment.|A girl is sorting shells into an egg carton, one kind per compartment.} #sprecher:erzaehler
}
~ louGetroffen = true
{brettersammelnBegonnen:Lou. First Remy, then me.|Lou. First Miss Odile, then Remy, then me.} #sprecher:lou #stimmung:neutral
That's the order. Remy made it up. #sprecher:lou #stimmung:laechelt
-> END

=== lou_reihe ===
{not louGetroffen:
    ~ louGetroffen = true
    {angesprochen:A girl comes over to you, an egg carton full of shells in her hands, one kind per compartment.|A girl is sorting shells into an egg carton, one kind per compartment.} #sprecher:erzaehler
    Lou. I collect shells and plans. #sprecher:lou #stimmung:laechelt
}
I've got a plan. It isn't finished yet, but it's good. #sprecher:lou #stimmung:laechelt
Can you find one in my positions too? With bishops. #sprecher:lou #stimmung:laechelt
Bishops are important for plans. #sprecher:lou #stimmung:laechelt
+ [“Show me.”]
    ~ beginneAufgaben("portDelacroix.reiheLou")
    -> END
+ [“Not now.”]
    Okay. A plan needs time. #sprecher:lou #stimmung:laechelt
    -> END

=== lou_alltag ===
{musikhausOffen:
    {~My shell shelf stands next to the piano. The shells hear music every day now.|Miss Odile says a plan isn't a sprint. I still like to run, now even through a whole hall.|In the music hall I've got my own table with a board from the town. You brought it.} #sprecher:lou #stimmung:laechelt
    -> END
}
{~This shell has eleven ridges, this one twelve. That's a plan, I think.|Miss Odile says a plan isn't a sprint. I still like to run.|When the music hall is finished, I'll get a shelf for my shells.} #sprecher:lou #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen (Runde 6)

=== spendenkasse ===
{musikhausOffen:
    The basket is empty. The note now says: “Thank you.” #sprecher:erzaehler
    -> END
}
{angesehenSpendenkasse:
    There is more in the basket than before. Someone has added a note: “For new boards.” #sprecher:erzaehler
    -> END
}
~ angesehenSpendenkasse = true
A basket with a note on it: “For the music hall.” Inside: coins, a button and a bus ticket. #sprecher:erzaehler
-> END

=== notenheft ===
{angesehenNotenheft:
    The sheet music is drying. The pages ripple, the notes stay. #sprecher:erzaehler
    -> END
}
~ angesehenNotenheft = true
A book of sheet music, swollen from the flood. On the cover, in pencil: “Don't throw away. Still plays.” #sprecher:erzaehler
{ambroseSprichtWieder and not abschiedGesehen: Music and chess. Neither gets worse for getting wet. #sprecher:ambrose #stimmung:laechelt}
-> END

=== plakat_turnhalle ===
{angesehenPlakatTurnhalle:
    “We keep playing.” Someone has drawn a heart next to it. #sprecher:erzaehler
    -> END
}
~ angesehenPlakatTurnhalle = true
A hand-painted poster on the wall: “We keep playing. Every evening, as long as the light lasts.” #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): bestanden ein Satz von Remy, sonst wie bisher.
=== remy_reihe_danach ===
{not reiheRemyBestanden: -> remy}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 45): Remy hält die Trompete danach weiter.
Remy tucks the trumpet under his arm. #sprecher:erzaehler
You understand pawns. Without whispering – good. #sprecher:remy #stimmung:nachdenklich
Lou has puzzles too. With plans. #sprecher:remy #stimmung:neutral
Listen to her, she talks fast. #sprecher:remy #stimmung:neutral
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht odile auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== odile_nach_revanche ===
~ revanchePortDelacroix = false
{
- ausgangPortDelacroixClubkampf == "sieg":
    You won, but the pin stays the same. The rhythm was right all the same. #sprecher:odile #stimmung:laechelt
- ausgangPortDelacroixClubkampf == "remis":
    A draw. Two voices, one chord – your pin stays. #sprecher:odile #stimmung:neutral
- ausgangPortDelacroixClubkampf == "niederlage":
    This time I had the rhythm. Your pin stays as it is. #sprecher:odile #stimmung:laechelt
- else:
    -> odile
}
+ {nadelPortDelacroix < 3} [“Once more.”]
    ~ revanchePortDelacroix = true
    ~ odileClubkampfSpielt = true
    ~ beginnePartie("portDelacroix.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lou zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lou_unterwegs ===
{
- tageszeit == "tag":
    Lou is standing in the coffee shop, sorting sugar packets by color. #sprecher:erzaehler
    White, brown, white. That's not a plan. That's a pattern. #sprecher:lou #stimmung:laechelt
- else:
    Lou is sitting outside on the bench by the tracks, sorting shells by the number of their ridges. #sprecher:erzaehler
    Eleven, twelve, eleven. That's not a plan. That's a pattern. #sprecher:lou #stimmung:laechelt
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt remy zu manchen Stunden
// woanders hin (Bank an den Gleisen draußen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== remy_unterwegs ===
{
- tageszeit == "morgen":
    Remy is standing outside by the pastry stand, the trumpet in its case at his feet, waiting. #sprecher:erzaehler
    Too early. The gym's still locked. #sprecher:remy #stimmung:bitter
- tageszeit == "tag":
    {simultanGedankt:Remy is standing in the coffee shop, eating a sandwich, and raises a hand.|Remy is standing in the coffee shop eating a sandwich, not looking at you.} #sprecher:erzaehler
    Lunch. After that I'm back in the gym. #sprecher:remy #stimmung:bitter
- else:
    Remy is sitting outside on the bench by the tracks, the trumpet in its case on his lap, and {simultanGedankt:moves over a little|doesn't look up}. #sprecher:erzaehler
    {simultanGedankt:Done for the day. Sit down if you like. #sprecher:remy #stimmung:laechelt|Done for the day. You too. #sprecher:remy #stimmung:bitter}
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Remy muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.remy_partie_danach.
=== remy_partie ===
{ausgangPortDelacroixRemyPartie == "": The puzzles were one thing. Now a real game, no help from the club.|One more. I'll attack again, you know that.} #sprecher:remy #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("portDelacroix.remyPartie")
    -> END
+ [“Later.”]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Lou muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.lou_partie_danach.
=== lou_partie ===
{ausgangPortDelacroixLouPartie == "": You know the bishop plans now. Show me you can play them.|Another one? I've got time, the shells aren't going anywhere.} #sprecher:lou #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("portDelacroix.louPartie")
    -> END
+ [“Later.”]
    -> END

// Nach der Eröffnung verbringen Odile, Remy und Lou den Abend im Musikhaus (tagesablaeufe.json, 28.12.2026):
// Vorher war der Saal leer, obwohl der Text dort Figuren und Trompete hörte.
=== odile_musikhaus ===
Miss Odile stands between the tables and closes her eyes for a moment. #sprecher:erzaehler
{~Listen. Pieces and a trumpet. That's how this house has always sounded.|In the evening the hall belongs to everyone. During the day you'll find me in the gym, with the kids.} #sprecher:odile #stimmung:laechelt
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== odile_unterwegs ===
{
- tageszeit == "morgen":
    Miss Odile is standing in the coffee shop with a mug of black coffee and doesn't sit down. #sprecher:erzaehler
    I unlock the gym at nine. Come then. Before that I'm just a person with coffee. #sprecher:odile #stimmung:laechelt
- else:
    Miss Odile is standing outside the gym by the pastry stand, eating a beignet out of a paper bag. #sprecher:erzaehler
    Ten minutes for lunch. Then back in the gym, and we'll talk. #sprecher:odile #stimmung:laechelt
}
-> END

// Mitspieler am Turniertag (Auftrag 23.12.2026): Zwei Paare sitzen an den Klapptischen, bis Remys Vorwurf
// das Turnier beendet (orte.json, wenn: nicht tiefpunktGesehen).
=== mitspieler ===
{~Both are looking at the board. Neither looks up.|A hand hovers over a pawn and pulls back again.|A game is being played here. You move on quietly.} #sprecher:erzaehler
-> END
