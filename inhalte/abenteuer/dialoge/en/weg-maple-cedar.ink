// Route 1 von Maple Falls nach Cedar Creek: Karten „Landstraße“ und „Flussweg“ (Akt 1, W5 in
// docs/spiel/08_Wege_und_Entdeckungen.md).
//
// Stationen (W4): Rätseltafel am Ortsausgang (drei Mattaufgaben), Wanderer mit einer Weisheit aus
// Kapitel 1 bis 3, Straßengegnerin Nia (Jos Freundin, Blitz 3 + 2, Stellungsduell aus
// Abbildung 3.77), Fund „altes Partieformular“ (E4, wird später im Archiv von Cedar Creek
// entschlüsselt), Rastbank am Fluss, Ortsschild von Cedar Creek.
// Einstiege: „tafel“, „wanderer“, „gegnerin“, „fund_formular“, „fund_muenzen“, „rast“,
// „schild_cedar“.
//
// Runde 11 (13.11.2026): Teil B2 der Dialogprüfung (docs/spiel/22_Dialogpruefung.md, VC1 bis
// VC25) und der Roman zu Akt 1 (roman/akt1_teil3.md, Kapitel 10) eingearbeitet. Maßstab ist der
// Roman: Auf der Landstraße schweigt Ambrose; sein erster Satz fällt am Stein der Fährstelle
// (Knoten und Auslöser „faehrstein“; die Rastbank „rast“ zeigt nur hinüber). „Später“ fällt in
// Akt 1 nur dreimal (erster Tag, Archiv, Steg); hier heißen die Wahlen „Nicht jetzt.“.
//
// Kennungen (zweiteilig, wie die Schemas verlangen): Begegnung „wegMapleCedar.nia“ (Variable
// ausgangWegMapleCedarNia, R42), Runde „wegMapleCedar.tafel“ (runden.json, Variable in der
// Langform wegMapleCedarTafelBestanden, damit sie nicht mit anderen Tafeln kollidiert). Beide setzt die Hülle (regeln/dialogvariablen.ts); „abgebrochen“ zählt wie
// nicht gespielt (R35). gibFund kommt mit Schritt 11. Auslöser wie in orte.json: tafel,
// fundFormular, rast, fundMuenzen, schildCedar; Figuren wanderer und gegnerin.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDracheOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR stunde = 12
VAR begleiter = ""
VAR endeAkt1Gesehen = false
VAR ankunftRivertonGesehen = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommt oder geht sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR junoHeimgehenErzaehlt = false
VAR ambroseNenntNamen = false
VAR buchseiten = 0
VAR finchFiguren = 0
VAR held = "Du"
VAR wegMapleCedarTafelBestanden = false
VAR wandererBesuche = 0
VAR niaGetroffen = false
VAR niaAmRand = false
VAR ausgangWegMapleCedarNia = ""
// Ausgang des Duells mit Jo im Park (setzt die Hülle): Nia spricht nur dann von Jo, wenn {held}
// wirklich gegen sie gespielt hat (Dialogprüfung, 17.11.2026).
VAR ausgangMapleFallsSkaterJo = ""
VAR formularGefunden = false
VAR muenzenGefunden = false
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR wegMapleCedarFinchFallenBestanden = false
VAR odetteGetroffen = false
VAR endeAkt3Gesehen = false
VAR odetteAmSee = false
// Der Drache vom Flohmarkt (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1). dracheVonOdette
// lesen Summit City und Crossroads: Dort kennt {held} die Regel dann schon.
VAR varianteDracheGelernt = false
VAR dracheVonOdette = false
VAR ausgangWegMapleCedarDrache = ""
VAR endeWegMapleCedarDrache = ""
VAR partienWegMapleCedarDrache = 0
VAR flohmarktKarteErhalten = false
VAR seite00Gefunden = false
VAR finchBauerAGefunden = false
VAR gatterOffenGesehen = false
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR adaGetroffen = false
VAR faehrsteinGesehen = false
VAR tafelGesehen = false
VAR junoWegErzaehlt = false
VAR schildCedarGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR hierKarte = ""
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{not amplatz: -> tafel_unterwegs}
{wegMapleCedarTafelBestanden:
    The magnetic pieces on the board are still where you left them when you solved it. Nobody has moved them. #sprecher:erzaehler
    {junoErzaehltNoch(): -> juno_weg}
    -> END
}
// Erster Blick: aus der VAR, nicht aus dem Besuchszähler; die App beginnt jeden Dialog als neue
// Geschichte, „tafel == 1“ galt deshalb immer (python -m pipeline.abenteuer.inkbesuche, 17.11.2026).
{not tafelGesehen: Behind the park the town simply stops. A sign: “Maple Falls, pop. 2,140.” #sprecher:erzaehler}
Below the town sign stands a metal board with magnetic pieces: “Puzzle at the edge of town. Solve it and you may leave. If you don't, you may leave anyway.” #sprecher:erzaehler
{not tafelGesehen and junoDabei():
    Mr. Pratt does that. A new one every month – nobody knows why. #sprecher:juno #stimmung:froh
}
~ tafelGesehen = true
* [Solve the puzzles]
    ~ beginneAufgaben("wegMapleCedar.tafel")
    -> END
* [Walk on]
    {junoErzaehltNoch(): -> juno_weg}
    -> END

// Nach der Runde an der Tafel (runden.json, „danach“; startet, sobald die Ergebniskarte zu ist):
// Wer die Aufgaben löst, hört Junos Erzählung hier statt nach „Weitergehen“ (Lektorat Akt 1,
// 17.11.2026). Eine abgebrochene Runde hat keine Ergebniskarte; dann erzählt Juno beim nächsten
// Blick auf die Tafel.
=== tafel_danach ===
{wegMapleCedarTafelBestanden:
    The last magnetic piece clacks onto the tin. The puzzle is solved. #sprecher:erzaehler
- else:
    The magnetic pieces slide back into place. The puzzle waits. #sprecher:erzaehler
}
{junoErzaehltNoch(): -> juno_weg}
-> END

// Junos Erzählung steht noch aus: genau einmal, und nur auf dem ersten Weg nach Cedar Creek
// (danach stimmt „noch niemand hat gewonnen“ nicht mehr, und Juno geht nicht mehr mit).
=== function junoErzaehltNoch() ===
~ return not junoWegErzaehlt and nadelCedarCreek == 0

// Runde 11 (Dialogprüfung B2, „Fehlt im Spiel“; Roman Kapitel 10): Juno erzählt auf der
// Landstraße. Läuft genau einmal, beim ersten Verlassen der Tafel, gleich auf welchem Weg
// (Weitergehen, nach der Runde oder beim Blick auf die gelöste Tafel); merkt es in junoWegErzaehlt.
=== juno_weg ===
~ junoWegErzaehlt = true
The country road winds along between the fields and the river. The sky is very big. #sprecher:erzaehler
My sister Carla was on the team for three years. Then came the car. #sprecher:juno #stimmung:nachdenklich
Now she acts like she was never interested. #sprecher:juno #stimmung:nachdenklich
Nobody from Maple Falls has ever beaten Mrs. Okafor. #sprecher:juno #stimmung:nachdenklich
* [“Nobody?”]
    The coach did once. Three years ago. #sprecher:juno #stimmung:froh
    She still talks about it. #sprecher:juno #stimmung:froh
* [Look at the sky]
    You keep looking up. In the city you never had this much sky. #sprecher:erzaehler
- -> END

// ---------------------------------------------------------------- Wanderer

=== wanderer ===
~ wandererBesuche = wandererBesuche + 1
{
- wandererBesuche == 1: -> wanderer_erstes
- wandererBesuche == 2: -> wanderer_zweites
- else: -> wanderer_drittes
}

=== wanderer_erstes ===
A man with a backpack and a walking stick stands at the roadside, leaning on the stick. A pocket chess set peeks out of his pocket. #sprecher:erzaehler
To Cedar Creek? Two hours. #sprecher:wanderer #stimmung:laechelt
I play a game in my head along the way. #sprecher:wanderer #stimmung:laechelt
By the bridge I'm usually mated. #sprecher:wanderer #stimmung:lacht
-> END

=== wanderer_zweites ===
On the road again? #sprecher:wanderer #stimmung:laechelt
Today I captured a pawn at the gate. By the river I regretted it. #sprecher:wanderer #stimmung:nachdenklich
-> END

=== wanderer_drittes ===
{~The road is half the game. The other half is the board.|I'm moving on. Good luck in Cedar Creek!} #sprecher:wanderer #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Nia

=== gegnerin ===
{not amplatz: -> gegnerin_unterwegs}
{
- not niaGetroffen: -> nia_erstes_treffen
- ausgangWegMapleCedarNia == "" or ausgangWegMapleCedarNia == "abgebrochen": -> nia_angebot
- ausgangWegMapleCedarNia == "remis": -> nia_nach_remis
- ausgangWegMapleCedarNia == "niederlage": -> nia_nach_niederlage
- else: -> nia_nach_sieg
}

=== nia_erstes_treffen ===
~ niaGetroffen = true
A girl with a skateboard under her arm is half blocking the way. A chessboard is stuck to the board. #sprecher:erzaehler
{ausgangMapleFallsSkaterJo == "" or ausgangMapleFallsSkaterJo == "abgebrochen":
    There's a board sticking out of your backpack. So you play. #sprecher:nia #stimmung:laechelt
    I'm Nia. Usually I play in the park in Maple Falls, with Jo. #sprecher:nia #stimmung:laechelt
- else:
    You're the kid who beat Jo in the park? Or the one she beat? #sprecher:nia #stimmung:laechelt
    Whatever. I'm Nia. #sprecher:nia #stimmung:laechelt
}
-> nia_angebot

=== nia_angebot ===
Blitz. Three minutes. #sprecher:nia #stimmung:laechelt
You get White and the better position, I'm nice. #sprecher:nia #stimmung:laechelt
Ten moves. Keep your advantage and you can pass. #sprecher:nia #stimmung:neutral
Otherwise you carry my board all the way to Cedar Creek. #sprecher:nia #stimmung:lacht
* [“Deal.”]
    -> nia_duell
* [“Not now.”]
    I'm fast. You're not, see you in a bit. #sprecher:nia #stimmung:laechelt
    -> nia_an_den_rand ->
    -> END

=== nia_duell ===
// Ambrose schweigt auf dem ersten Weg bis zum Fluss (Roman, Kapitel 10).
{faehrsteinGesehen and ambroseDa(): She had the pieces set up before I could say “Good day.” #sprecher:ambrose #stimmung:ueberrascht}
~ beginnePartie("wegMapleCedar.nia")
Nia's pieces are on her board so fast you can barely watch. #sprecher:erzaehler
-> END

=== nia_nach_sieg ===
Okay, okay. You're faster than you look. One more? #sprecher:nia #stimmung:ueberrascht
{faehrsteinGesehen and ambroseDa(): She was fast. You were there. #sprecher:ambrose #stimmung:laechelt}
+ [“One more.”]
    -> nia_duell
+ [“I have to move on.”]
    Tell Jo I played extra slow. It's not true, but tell her. #sprecher:nia #stimmung:lacht
    -> nia_an_den_rand ->
    -> END

=== nia_nach_niederlage ===
Carry the board! Just kidding – another round? #sprecher:nia #stimmung:lacht
{faehrsteinGesehen and ambroseDa(): Three minutes. That's how long it took a gentleman to take off his hat. #sprecher:ambrose #stimmung:laechelt}
+ [“Rematch.”]
    -> nia_duell
+ [“Not now.”]
    -> nia_an_den_rand ->
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in nia_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== nia_nach_remis ===
A draw! Nobody carries the board – another round? #sprecher:nia #stimmung:laechelt
+ [“Rematch.”]
    -> nia_duell
+ [“Not now.”]
    -> nia_an_den_rand ->
    -> END

// Figuren vom Fahrweg (Ergänzung des Autors, 21.12.2026): Nia rollt nach dem Gespräch an den Rand
// (tagesablaeufe.json fest_auf „nicht niaAmRand“).
=== nia_an_den_rand ===
{niaAmRand: ->->}
Nia pushes off and rolls her board to the side of the road. #sprecher:erzaehler #gehe:gegnerin>84,14
Otherwise I'll hold up every car around here. #sprecher:nia #stimmung:lacht
~ niaAmRand = true
->->

// ---------------------------------------------------------------- Fund

=== fund_formular ===
{formularGefunden:
    The old score sheet lay here in the grass. Now there's only grass. #sprecher:erzaehler
    -> END
}
~ formularGefunden = true
In the grass under a bush, a yellowed sheet is tucked into a tin box. #sprecher:erzaehler
A score sheet, closely written, the ink faded. #sprecher:erzaehler
// Anfang für „Eine alte Handschrift“ (2.1.2027): Bisher führte nichts vom Fund zu Mr. Boateng.
You can't read the old handwriting. Maybe someone in Cedar Creek can. #sprecher:erzaehler
~ gibFund("formular1857")
// Gutachten K1.11: Vor dem Fluss schweigt Ambrose (Roman Kapitel 10); die Handschrift erkennt er
// erst beim Entziffern im Waschsalon.
{faehrsteinGesehen and ambroseDa():
    Keep it safe, {ambroseNenntNamen:{held}|child}. #sprecher:ambrose #stimmung:traurig
- else:
    The backpack stays silent. #sprecher:erzaehler #pause:2
}
-> END

=== fund_muenzen ===
{muenzenGefunden:
    The old box under the tree is empty. #sprecher:erzaehler
    -> END
}
~ muenzenGefunden = true
A small wooden box sits under the big tree. Coins jingle inside. #sprecher:erzaehler
~ gibFund("muenzenFlussweg")
// Dialogprüfung, 17.11.2026: Die Kiste liegt vor der Fährstelle; bis dorthin schweigt Ambrose.
{faehrsteinGesehen and ambroseDa(): Coins under a tree. Someone made a wish here and then thought better of it. #sprecher:ambrose #stimmung:nachdenklich|The backpack stays silent. #sprecher:erzaehler #pause:2}
-> END

// ---------------------------------------------------------------- Rast und Schild

=== rast ===
// Rastbank am Flussweg (Auslöser „rast“, 86,13). Die Fährstelle mit Stein und Silas liegt dreißig
// Felder weiter westlich und hat ihren eigenen Auslöser „faehrstein“ (Knoten faehrstein); bis zum
// 28.11.2026 spielte auch die Bank den Fährstein-Dialog, Silas stand dabei weit außer Sicht
// (Sichtprüfung). Die Bank zeigt nur noch hinüber.
{faehrsteinGesehen:
    A bench by the path, looking out over the river. Further west you can see the dock of the old ferry crossing. #sprecher:erzaehler
- else:
    A bench by the path, looking out over the river. Further west, where the bank flattens out, a big stone lies in the grass, with a dock next to it. #sprecher:erzaehler
}
-> END

=== schild_cedar ===
// VC19, VC20: Gründungsjahr statt Witz; die Uhr spricht. Am Ende des Flusswegs stehen die Zedern.
~ schildCedarGesehen = true
It gets quiet here. The first cedars stand beside the road. {junoDabei():Even Juno talks more quietly.} #sprecher:erzaehler
A wooden sign: “Cedar Creek. Founded 1851.” #sprecher:erzaehler
From far ahead, beyond the trees, a clock strikes, slowly, stroke after stroke. #sprecher:erzaehler #klang:turmuhr
-> END

// ---------------------------------------------------------------- Runde 6: Gatter S1 (Kürbishof)

// Läuft vor dem Übergang „kuerbishof“ (wenn: wegMapleCedarTafelBestanden). Walt Miller lässt nur
// herein, wer die Tafel am Ortsausgang gelöst hat (13_Wegenetz.md, S1).
=== gatter_s1 ===
{wegMapleCedarTafelBestanden:
    {gatterOffenGesehen:
        -> END
    }
    ~ gatterOffenGesehen = true
    // Plausibilität Akt 1 (11.12.2026): Walt wusste von der Tafel, ohne dass es ihm jemand sagte.
    // Jetzt hängt sein Zettel auch hier, und er fragt.
    The dirt road leads up to the farm. Up among the pumpkins a man in an orange cap waves. #sprecher:erzaehler
    “Here about the note on the gate?” he calls. “Solved the puzzles?” You nod. “Then come on up!” #sprecher:erzaehler
    -> END
- else:
    The gate is shut. A note on the post: “Cows got loose. Out looking. W. Miller.” #sprecher:erzaehler
    Below it, smaller: “If you've solved the puzzles at the edge of town, you may help.” #sprecher:erzaehler
    -> END
}

// ---------------------------------------------------------------- Runde 6: Flohmarkt (15, 2.1)

// Odette Finch, Problemkomponistin mit dem Wohnmobil „Gambit“. Erst nach der ersten Clubnadel
// (Samstag). Drei Finch-Fallen (Runde wegMapleCedar.finchFallen, Matt in eins), Lohn: die Karte
// der Finch-Jagd und ein Problemheft.
=== ereignis_flohmarkt ===
{nadelMapleFalls < 1:
    The RV “Gambit” is parked in the driveway, the door shut. #sprecher:erzaehler
    A note is wedged behind the windshield: “Yard sale this weekend.” #sprecher:erzaehler
    -> END
}
// Nach Akt 1 bleibt Odette, bis die Karte vergeben ist. Wer sie nie getroffen hat, trifft sie ab Akt 4 am
// Seeufer (orte.json, beide Bedingungen schließen sich aus; S2, 23.12.2026).
{endeAkt1Gesehen and (flohmarktKarteErhalten or odetteAmSee or (endeAkt3Gesehen and not odetteGetroffen)):
    Lamps and boxes still stand on the tables. {odetteGetroffen:Odette isn't here right now.|No one is here.} #sprecher:erzaehler
    -> END
}
{flohmarktKarteErhalten: -> flohmarkt_spaeter}
{wegMapleCedarFinchFallenBestanden: -> flohmarkt_karte}
{odetteGetroffen: -> flohmarkt_angebot}
~ odetteGetroffen = true
Lamps, crates and a bicycle without a chain lie on the tables. Next to the RV an old lady sits on a camping chair and laughs. #sprecher:erzaehler #gehe:held>odette
Odette Finch. Problem booklets, fifty cents apiece. #sprecher:odette #stimmung:laechelt
But first I'll set you a trap. #sprecher:odette #stimmung:laechelt
-> flohmarkt_angebot

=== flohmarkt_angebot ===
Mate in one. Looks like stalemate, but it isn't. #sprecher:odette #stimmung:laechelt #gehe:held>odette
I've got three of them, each one meaner than the last. #sprecher:odette #stimmung:lacht
// Dialogprüfung, 17.11.2026: Auf dem ersten Weg schweigt Ambrose bis zur Fährstelle.
{faehrsteinGesehen and ambroseDa(): Puzzles like these used to run in the newspapers. Beautiful and mean. #sprecher:ambrose #stimmung:laechelt}
// Vor jeder Auswahl, solange der Drache neu ist: auch wer Odette aus einem alten Spielstand kennt, sieht ihn.
{not varianteDracheGelernt: A small chess piece with wings sits on her knee. #sprecher:erzaehler}
* [Solve the traps]
    ~ beginneAufgaben("wegMapleCedar.finchFallen")
    -> END
+ {not varianteDracheGelernt} [“Is that a dragon?”]
    -> drache_erstmals
+ {varianteDracheGelernt} [“A game with the dragon?”]
    -> drache_partie
* [Not now]
    I'll be here for a while. The traps aren't going anywhere. #sprecher:odette #stimmung:laechelt
    -> END

=== flohmarkt_karte ===
~ flohmarktKarteErhalten = true
Odette claps her hands. #sprecher:erzaehler
All three! Then you're just right for my last big puzzle. #sprecher:odette #stimmung:froh
She gives you a map with sixteen empty boxes. #sprecher:erzaehler
Sixteen white boxwood pieces. Fifteen lie hidden along the paths, and each one has its square burned underneath. #sprecher:odette #stimmung:laechelt
I'll keep the king until you have them all. #sprecher:odette #stimmung:laechelt
~ gibFund("finchKarte")
Wherever one lies, I've painted a finch. And take the booklet with you, three puzzles for the road. #sprecher:odette #stimmung:laechelt
~ gibFund("problemheft")
{faehrsteinGesehen and ambroseDa(): Fifteen pieces. That'll be a long walk, {ambroseNenntNamen:{held}|apprentice}. A lovely one. #sprecher:ambrose #stimmung:lacht}
-> END

=== flohmarkt_spaeter ===
Have you seen a finch yet? The pieces never lie without a sign. #sprecher:odette #stimmung:laechelt
Odette tapes a box shut. #sprecher:erzaehler
{not varianteDracheGelernt: A small chess piece with wings stands on the box. #sprecher:erzaehler}
We'll meet again. I drive farther than you think. #sprecher:odette #stimmung:laechelt
+ {not varianteDracheGelernt} [“Is that a dragon?”]
    -> drache_erstmals
+ {varianteDracheGelernt} [“A game with the dragon?”]
    -> drache_partie
+ [“Goodbye.”]
    -> END

// ---------------------------------------------------------------- Der Drache vom Flohmarkt
// Wunsch des Autors (27.12.2026): Die Varianten begegnen einem schon in Akt 1, freiwillig. Odette hat
// den Drachen vom Drachenfest in Summit City (Akt 4) mitgebracht; dort heißt es dann „Das kenne ich!“
// (summit-city-aussen.drachenfest_regel). Begegnung wegMapleCedar.drache, die Variablen setzt die Hülle.
// Ambrose schweigt auf dem ersten Weg bis zum Stein der Fährstelle; solange staunt Juno.

=== drache_regel ===
It moves like a queen and jumps like a knight. All in one piece. #sprecher:odette #stimmung:laechelt #brett:drache
It starts next to the board. When a piece from your back row moves for the first time, you can put the dragon on the square it just left. #sprecher:odette #stimmung:laechelt
We each get one. Checkmate is checkmate, same as always. #sprecher:odette #stimmung:laechelt
->->

=== drache_erstmals ===
Odette holds the piece out to you, green and a little worn. #sprecher:erzaehler
A dragon, yes. From the Dragon Festival in Summit City, way up in the mountains. #sprecher:odette #stimmung:froh
{not varianteDracheGelernt:
    ~ lehreDracheOffen = true
}
~ varianteDracheGelernt = true
~ dracheVonOdette = true
-> drache_regel ->
{begleiter == "juno": A queen that can jump? That is so unfair. I want one too. #sprecher:juno #stimmung:lacht}
{faehrsteinGesehen and ambroseDa(): In my day there were no dragons on the board. I would have liked one. #sprecher:ambrose #stimmung:lacht}
Up there they play it once a year. With me, it's every day. A game? #sprecher:odette #stimmung:lacht
+ [“Bring on the dragon.”]
    -> drache_partie
+ [“Not now.”]
    The dragon can wait. It's made of wood. #sprecher:odette #stimmung:laechelt
    -> END

=== drache_partie ===
{lehreDracheOffen: -> lehre_odette}
~ beginnePartie("wegMapleCedar.drache")
Odette puts one dragon next to your pieces and one next to hers. #sprecher:erzaehler
-> END

=== drache_danach ===
{lehrpartieGespielt: -> lehre_odette_danach}
{ausgangWegMapleCedarDrache:
- "sieg":
    You won, and against a dragon. Not many people can say that. #sprecher:odette #stimmung:lacht
- "remis":
    A draw. Two dragons, and neither one got its fill. #sprecher:odette #stimmung:laechelt
- "abgebrochen":
    We can finish when you have time. Dragons live a long time. #sprecher:odette #stimmung:laechelt
- else:
    {endeWegMapleCedarDrache != "aufgabe":This time my dragon was stronger. Keep yours away from the pawns, they'll trap it.|Giving up? The dragon might still have helped you.} #sprecher:odette #stimmung:laechelt
}
{partienWegMapleCedarDrache == 1 and ausgangWegMapleCedarDrache != "abgebrochen": If you ever get to Summit City, tell them you already know the dragon. #sprecher:odette #stimmung:froh}
Another one? #sprecher:odette #stimmung:laechelt
+ [“Another one.”]
    -> drache_partie
+ [“Explain it again.”]
    -> drache_regel ->
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Runde 6: Sammelstellen

=== seite00 ===
{seite00Gefunden:
    There's nothing left in the grass. #sprecher:erzaehler
    -> END
}
A sheet of paper is stuck in the grass by the roadside, a little damp. #sprecher:erzaehler
// Runde 11: Kein Buchverweis (Entscheidung vom 10.11.2026, Befund in 22_Dialogpruefung.md); ein
// loses Blatt mit einer Stellung. Die Sammlung „buchseiten“ bleibt als Zähler bestehen.
A loose page with a drawn position. Someone has written “White to move” underneath in pencil. #sprecher:erzaehler #brett:fund.seite00
// Plausibilität Nebenquests (11.12.2026): Der Sammler stempelt jede Seite mit einer festen Anschrift, bevor er sie verliert.
In the margin, a small stamp: “Finder, please bring to the lighthouse on the Great Lakes.” #sprecher:erzaehler
~ seite00Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite00")
{faehrsteinGesehen and ambroseDa(): A position the wind brought. Keep it, you never know. #sprecher:ambrose #stimmung:nachdenklich|The backpack stays silent. #sprecher:erzaehler #pause:2}
-> END

=== finch_bauer_a ===
{finchBauerAGefunden:
    There's nothing under the bench anymore, only the tin sign with the finch on the post. #sprecher:erzaehler
    -> END
}
A tin sign with a finch hangs on the post next to the bench. Something is wedged under the bench. #sprecher:erzaehler
A white boxwood pawn. A square is burned into the underside of its base. #sprecher:erzaehler
~ finchBauerAGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerA")
-> END

// ---------------------------------------------------------------- Runde 6: Stamm auf dem Zedernpfad (S2)

// Vor dem Übergang „zedernZurueckPark“ (wenn: nadelCedarCreek). Mr. Dunmore räumt den Stamm nach
// der Clubnadel von Cedar Creek.
// Geht Juno auch in Maple Falls mit (bis Riverton, orte.json mapleFalls.begleiter)? Dann bleibt sie nicht
// am Ortsschild zurück.
=== function junoSchonDa() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not ankunftRivertonGesehen)

// Geht Juno jenseits der Ortsgrenze mit (orte.json wegMapleCedar.begleiter)? In Maple Falls ist sie nach
// Riverton zu Hause; am Ortsschild kommt sie dazu und verabschiedet sich dort (Autor, 22.12.2026).
=== function junoDabei() ===
~ return junoSchonDa() or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

// Übergang „zurueckPark“ (orte.json) von der Landstraße nach Maple Falls.
=== zurueck_park ===
{reisenZuDritt:
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = true
    Mom takes your backpack. “I'll go put the kettle on.” #sprecher:erzaehler
    {not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno runs ahead, to the house with the red roof. #sprecher:erzaehler}
// Nach dem Highway geht Juno auch ohne Mama mit (Hauptchat, 23.12.2026): derselbe Satz, sonst verschwände sie still.
- else:
    {(highwayAufbruchGesehen or ankunftSummitGesehen) and not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno runs ahead, to the house with the red roof. #sprecher:erzaehler}
}
{not junoSchonDa() and junoDabei() and not junoHeimgehenErzaehlt:
    At the town sign Juno stops. #sprecher:erzaehler
    -> juno_geht_heim
}
-> END

=== juno_geht_heim ===
~ junoHeimgehenErzaehlt = true
I'm heading home. See you later! #sprecher:juno #stimmung:froh
-> END

=== stamm_s2 ===
{reisenZuDritt:
    ~ reisenZuDritt = false
    ~ mamaHeimgefahren = true
    Mom takes your backpack. “I'll go put the kettle on.” #sprecher:erzaehler
    {not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno runs ahead, to the house with the red roof. #sprecher:erzaehler}
// Nach dem Highway geht Juno auch ohne Mama mit (Hauptchat, 23.12.2026): derselbe Satz, sonst verschwände sie still.
- else:
    {(highwayAufbruchGesehen or ankunftSummitGesehen) and not junoSchonDa() and junoDabei() and junoHeimgehenErzaehlt: Juno runs ahead, to the house with the red roof. #sprecher:erzaehler}
}
{nadelCedarCreek >= 1:
    {not junoSchonDa() and junoDabei() and not junoHeimgehenErzaehlt:
        At the end of the path Juno stops. #sprecher:erzaehler
        -> juno_geht_heim
    }
    -> END
- else:
    A cedar lies across the path; a storm knocked it down. You can't get over it. #sprecher:erzaehler
    Beyond the trunk you can already see the park of Maple Falls. #sprecher:erzaehler
    -> END
}

// ================================================================ Runde 11: Roman, Kapitel 10
// Neu gegenüber der Story-Bibel (docs/spiel/roman/akt1_teil3.md, Tabelle am Ende): Ada und die
// Krähen, die Ehrlichkeitskasse in drei Stufen, Silas am Stein der Fährstelle mit Ambroses erster
// eigener Erinnerung (nur beim ersten Besuch), Tessa in vier Stufen. Stimmung: frei, Sommerende,
// Atem holen (Dokument 19, Abschnitt 4; Ortsblatt „Weg“ in Dokument 20).
//
// Stufen der kleinen Geschichten (Dokument 20, Ortsblatt Weg). Die Spalte B des Ortsblatts („nach
// der Nadel von Maple Falls“) liegt vor dem ersten Weg; deshalb zählt hier der erste Weg als A:
//   A erster Weg (nadelCedarCreek == 0), B nach der Nadel von Cedar Creek (bis zur Nadel von
//   Riverton), C in Akt 2 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0).
//
// Auslöser für die Karten (fehlen noch, Karten baut ein anderer Helfer):
//   apfelstand  Landstraße, Kasse am Apfelstand (Gegenstand)   → weg-maple-cedar.apfelstand
//   ada         Landstraße, Figur „Ada“ (heute Statistin apfelverkaeuferin) → weg-maple-cedar.ada
//   Fährstelle  Flussweg, Stein mit eingeritztem Brett: Auslöser „faehrstein“ auf dem Stein (58,21)
//   tessa       Landstraße, Flussweg oder Zedernpfad je Stufe (heute Statistin joggerin) → weg-maple-cedar.tessa
// Ada und Silas sprechen mit eigener Kennung (Namen in texte/de.json); ein Porträt gibt es noch
// nicht, die App zeigt dann keines.

// ---------------------------------------------------------------- Ehrlichkeitskasse

=== apfelstand ===
{
- nadelIronwood > 0: -> apfelstand_d
- nadelRiverton > 0: -> apfelstand_c
- nadelCedarCreek > 0: -> apfelstand_b
- else: -> apfelstand_a
}

=== apfelstand_a ===
A market stall with a striped roof: apples and a tin box with a slot. Nobody sells here; you pay on your own. #sprecher:erzaehler
A note on the stall says: “Apples $1. Syrup $4. Please be honest.” #sprecher:erzaehler
Juno puts a dollar in the box and takes two apples. She gives you one. #sprecher:erzaehler
// Spieltest 8.12.2026 abends (Akt 1, Szene 029): Der Stand sprang hier in Adas Dialog, auch wenn
// Ada nach ihrem Tagesablauf auf der Bank am Wegrand saß (außer Bild). Ada spricht man jetzt selbst an.
-> END

=== apfelstand_b ===
Now there's a note stuck to the tin box, in big letters. #sprecher:erzaehler
“Whoever it was can put it back. I won't ask.” #sprecher:erzaehler
{ambroseDa():
    A woman who doesn't ask. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== apfelstand_c ===
The note is still on the box. Underneath, someone has taped an apple seed. #sprecher:erzaehler
“All square again,” it says next to it in Ada's handwriting. “With interest.” #sprecher:erzaehler
{ambroseDa():
    An apple seed as an apology. I like that. #sprecher:ambrose #stimmung:lacht
}
-> END

=== apfelstand_d ===
The cash box adds up, and the note is still there. Next to it, a newspaper clipping in a plastic sleeve. #sprecher:erzaehler
A photo of the jogger, arms raised, a finish tape behind her. She herself isn't here today. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ada und die Krähen

=== ada ===
{not amplatz: -> ada_unterwegs}
{adaGetroffen: -> ada_alltag}
~ adaGetroffen = true
Next to the stall stands a woman in rubber boots, two buckets at her feet. #sprecher:erzaehler
The cash box almost always adds up. Almost. #sprecher:ada #stimmung:laechelt
She looks out at the field. #sprecher:erzaehler
Three crows, two scarecrows. Who wins? #sprecher:ada #stimmung:laechelt #klang:kraehen
* [“The crows. Three against two.”]
    She looks at you, properly, for the first time. #sprecher:erzaehler
    They teach counting in school these days, huh? #sprecher:ada #stimmung:lacht
* [“The scarecrows. They don't run away.”]
    True, they won't run away. But it's three against two. #sprecher:ada #stimmung:laechelt
- She takes the lid off the box, counts with moving lips and sighs. #sprecher:erzaehler #klang:kasse_muenzen
Six missing again this week. I won't ask who. #sprecher:ada #stimmung:nachdenklich
I'll just write a note. #sprecher:ada #stimmung:nachdenklich
Over by the field a man lifts two fingers in greeting, and that's all. #sprecher:erzaehler
Otis. Talks to the cows. #sprecher:ada #stimmung:laechelt
Gate shut when you leave. #sprecher:ada #stimmung:neutral
-> END

=== ada_alltag ===
{
- nadelRiverton > 0: The cash box adds up. I'll leave the note up anyway. #sprecher:ada #stimmung:laechelt
You never know. #sprecher:ada #stimmung:laechelt
- nadelCedarCreek > 0: The note's up. Let's see who reads it. #sprecher:ada #stimmung:nachdenklich
- else: Three crows, two scarecrows. Like I said: the crows win. #sprecher:ada #stimmung:laechelt
}
-> END

// ---------------------------------------------------------------- Silas am Stein der Fährstelle

=== faehrstein ===
{faehrsteinGesehen: -> faehrstein_spaeter}
~ faehrsteinGesehen = true
{not ambroseDa(): -> faehrstein_ohne}
// Gutachten K1.12: Ambroses erster Satz seit dem Aufbruch, mit Porträt und Pause, vor dem Stein.
It's nicer here. #sprecher:ambrose #stimmung:still
Since setting out he has hardly said a word. #sprecher:erzaehler #pause:2
Where the bank is flat, a big stone lies in the grass. Lines are carved into it, eight by eight. #sprecher:erzaehler
At the end of the dock an old man stands fishing. The bucket next to him is empty. #sprecher:erzaehler
My grandfather ferried people across here. Back when there was no bridge yet. #sprecher:silas #stimmung:nachdenklich
The ferrymen played on the stone while they waited. With pebbles – light ones and dark ones. #sprecher:silas #stimmung:laechelt
* [Put your hand on the stone]
    The stone is warm from the sun. #sprecher:erzaehler
* [“Are the fish biting today?”]
    He pulls in the line. The hook is empty. #sprecher:erzaehler
    They know when I'm coming. #sprecher:silas #stimmung:laechelt
- I traveled for days on roads like that one up there. In a carriage that felt every rut. #sprecher:ambrose #stimmung:nachdenklich
By the river, at least, you can think. #sprecher:ambrose #stimmung:nachdenklich
* [“Where did you travel to?”]
    He doesn't answer right away. #sprecher:erzaehler #pause:2
    North. It was a long time ago. #sprecher:ambrose #stimmung:bitter
* [Say nothing]
- I played on something like this too. On a quay, on a barrel, with buttons. #sprecher:ambrose #stimmung:laechelt
I was nine. #sprecher:ambrose #stimmung:laechelt
I lost to a sailor from Marseille and cried. He gave me an orange. #sprecher:ambrose #stimmung:laechelt
I haven't thought of that since … I didn't know I still remembered it. #sprecher:ambrose #stimmung:lacht
{junoDabei(): Juno didn't hear anything. She's photographing the stone for the journal. #sprecher:erzaehler}
-> END

// Erst nach dem Abschied am Stein: Silas erzählt, Ambrose schweigt.
=== faehrstein_ohne ===
Where the bank is flat, a big stone lies in the grass. Lines are carved into it, eight by eight. #sprecher:erzaehler
My grandfather ferried people across here. Back when there was no bridge yet. #sprecher:silas #stimmung:nachdenklich
The ferrymen played on the stone while they waited. With pebbles – light ones and dark ones. #sprecher:silas #stimmung:laechelt
-> END

=== faehrstein_spaeter ===
The stone with the carved board. You feel the lines more than you see them. #sprecher:erzaehler
{nadelCedarCreek == 0 and stunde >= 6 and stunde < 22: Nothing again. The fish know when I'm coming. #sprecher:silas #stimmung:laechelt}
-> END

// ---------------------------------------------------------------- Tessa, die Joggerin

=== tessa ===
{
- nadelIronwood > 0: -> tessa_d
- nadelRiverton > 0: -> tessa_c
- nadelCedarCreek > 0: -> tessa_b
- else: -> tessa_a
}

// Vorbeilauf (orte.json `auftritt.vorbei`, regeln/vorbeilauf.ts; Befund des Autors 28.11.2026):
// Tessa wartet unsichtbar außerhalb des Bildes, bis der Held in die Nähe ihres Platzes kommt.
// Dann beginnt dieses Gespräch von selbst, das erste `#gehe` holt sie herein, das letzte lässt sie
// zum Kartenrand weiterlaufen (`>nebenbei`: Der Held kann schon wieder gehen). Danach steht sie
// auf dieser Karte nicht mehr (Merker tessaLandstrasseGesehen, tessaFlussGesehen, tessaZedernGesehen).
=== tessa_a ===
A woman comes running along the road, red in the face. She stops next to you, panting. #sprecher:erzaehler #gehe:tessa>held>rennt
Two – more – miles! Half – way! #sprecher:joggerin #stimmung:laechelt
And off she runs again. #sprecher:erzaehler #gehe:tessa>zurueckPark>rennt>nebenbei
-> END

=== tessa_b ===
The jogger comes toward you along the river, without panting this time. #sprecher:erzaehler #gehe:tessaFluss>held>rennt
To the dock! All the way! #sprecher:joggerin #stimmung:froh
More tomorrow! #sprecher:joggerin #stimmung:froh
She runs on and doesn't look back. #sprecher:erzaehler #gehe:tessaFluss>zurueckLandstrasse>rennt>nebenbei
-> END

=== tessa_c ===
Under the cedars someone runs toward you, steadily, unhurried. The jogger. #sprecher:erzaehler #gehe:tessaZedern>held>rennt
She just raises a hand and runs on. She no longer needs her breath for talking. #sprecher:erzaehler #gehe:tessaZedern>zedernZurueckPark>rennt>nebenbei
{ambroseDa():
    The whole distance. Who would have thought? #sprecher:ambrose #stimmung:laechelt
    She probably didn't either. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== tessa_d ===
There's no sign of the jogger today. #sprecher:erzaehler
A newspaper clipping hangs at the apple stand. Maybe Ada knows more. #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== flohmarkt_rueckmeldung ===
{wegMapleCedarFinchFallenBestanden: -> ereignis_flohmarkt}
One of them got you. It just looks like stalemate. #sprecher:odette #stimmung:lacht
Come back if you want to see them again. I'll be here for a while. #sprecher:odette #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ada zu manchen Stunden
// woanders hin (Bank am Wegrand der Landstraße);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ada_unterwegs ===
{ablauf == "nacht": Ada is still sitting on the bench by the roadside, looking into the darkness over the meadow.|Ada sits on the bench by the roadside, her rubber boots off.} #sprecher:erzaehler
The buckets are empty. You never know what'll come in next. #sprecher:ada #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt gegnerin zu manchen Stunden
// woanders hin (Bank am Flussweg);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== gegnerin_unterwegs ===
{hierKarte == "wegMapleCedar.zedernpfad":Nia sits on a log bench among the cedars|Nia sits on a bench by the river path}, the skateboard across her knees, tapping on the board stuck to it. #sprecher:erzaehler
{hierKarte == "wegMapleCedar.zedernpfad":Blitz again in a bit. At noon I'm slow.|Blitz again tomorrow. Today I'm slow.} #sprecher:nia #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt pratt zu manchen Stunden
// woanders hin (Bank am Steg des Flusswegs);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== tafel_unterwegs ===
Mr. Pratt, the janitor, sits on a bench by the river path, sorting little magnetic pieces into a tin. #sprecher:erzaehler
He nods to you. You'll find his puzzle board below the town sign. #sprecher:erzaehler
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_odette ===
The first time, I'll let my dragon stay half asleep. It's just for learning, so it doesn't count yet. #sprecher:odette #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDracheOffen = false
    ~ beginneLehrpartie("wegMapleCedar.drache")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDracheOffen = false
    ~ beginnePartie("wegMapleCedar.drache")
    -> END

=== lehre_odette_danach ===
{lehrpartieAusgang:
- "sieg": See? Now you know all the places it can reach. #sprecher:odette #stimmung:froh
- "remis": A draw. My dragon mostly snored. #sprecher:odette #stimmung:laechelt
- "abgebrochen":
    ~ lehreDracheOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:odette #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Had enough already? My dragon is still asleep.|It went sleepwalking. It does that sometimes.} #sprecher:odette #stimmung:nachdenklich
}
And now a real one? #sprecher:odette #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegMapleCedar.drache")
    -> END
+ [“Not now.”]
    -> END
