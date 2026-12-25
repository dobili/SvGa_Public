// Bullies: die Blitz-Clique Zane, Rae und Kip (Auftrag des Autors, 10.12.2026;
// docs/spiel/auftraege/bullies_auftraege_10-12.md).
//
// Zweck: Drei arrogante Blitzspieler zwischen 16 und 19: Zane (Akt 2, Bahnhofshalle Riverton,
// 3+0, Fallen), Rae (Akt 3, Hafen Silicon Bay, 3+0, Bauernsturm), Kip (Akt 4, Vorplatz der Capital
// Arena, 1+0, Flagger). Sie sprechen {held} von selbst an (regeln/ansprechen.ts; Platz und Bedingung
// in orte.json von S2), machen das „nette, langweilige“ Schach klein und spielen sich nach jedem Sieg
// auf. Warum eine Datei: Die Nebenquest „Die Blitz-Clique“ beginnt bei dem, der zuerst anspricht;
// dafür braucht es einen gemeinsamen Knoten (`clique`).
// Regel (Entscheidung 1): Spott nur über das Spiel, nie über Person, Familie oder Aussehen; danach
// immer eine Gegenstimme (Ambrose, sonst ein Gedanke), damit Einsteiger nicht entmutigt gehen.
// Nach der Partie öffnet die App denselben Einstieg wieder; `spieltBully…` heißt: Ergebnis offen.
// Die Hülle setzt `ausgangBully…`, `partienBully…`, `endeBully…` (regeln/dialogvariablen.ts).
// Zeitvorgabe und 3+2 sind eigene Begegnungen (bully.zaneVorgabe, bully.zaneLangsam);
// `bully…Fassung` merkt, welche lief. `bully…Besiegt`, `bully…Niederlagen` und `bullyCliqueBesiegt`
// rechnet die App beim Öffnen aus dem Partieprotokoll (regeln/bullies.ts); Ink liest sie nur.

EXTERNAL beginnePartie(begegnung)
EXTERNAL gibKarte(kennung)

VAR held = "Du"
VAR angesprochen = false
// Wann Ambrose da ist (maple-falls-dachboden.ink, port-delacroix-turnhalle.ink, capital-arena-aussen.ink).
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
VAR abschiedGesehen = false
VAR begleiter = ""
VAR hatKarteKuehlerKopf = false
// Nebenquest: wie viele geschlagen (bullyCliqueBesiegt rechnet die App).
VAR bullyErsterBesiegt = false
VAR bullyZweiterBesiegt = false
VAR bullyCliqueBesiegt = false
// Je Bully: Datenvertrag (Getroffen, Besiegt, Niederlagen), wie oft er angesprochen hat (S2: spricht
// an, solange `bully…Angesprochen < 2 and not bully…Gespielt`), welche Fassung lief, ob der erste
// Sieg schon besprochen ist, und das Ergebnis der Hülle je Begegnung.
VAR bullyZaneGetroffen = false
VAR bullyZaneBesiegt = false
VAR bullyZaneNiederlagen = 0
VAR bullyZaneAngesprochen = 0
VAR spieltBullyZane = false
VAR bullyZaneGespielt = false
VAR bullyZaneFassung = ""
VAR bullyZaneSiegBesprochen = false
VAR ausgangBullyZane = ""
VAR ausgangBullyZaneVorgabe = ""
VAR ausgangBullyZaneLangsam = ""
VAR endeBullyZane = ""
VAR endeBullyZaneVorgabe = ""
VAR endeBullyZaneLangsam = ""
VAR bullyRaeGetroffen = false
VAR bullyRaeBesiegt = false
VAR bullyRaeNiederlagen = 0
VAR bullyRaeAngesprochen = 0
VAR spieltBullyRae = false
VAR bullyRaeGespielt = false
VAR bullyRaeFassung = ""
VAR bullyRaeSiegBesprochen = false
VAR ausgangBullyRae = ""
VAR ausgangBullyRaeVorgabe = ""
VAR ausgangBullyRaeLangsam = ""
VAR endeBullyRae = ""
VAR endeBullyRaeVorgabe = ""
VAR endeBullyRaeLangsam = ""
VAR bullyKipGetroffen = false
VAR bullyKipBesiegt = false
VAR bullyKipNiederlagen = 0
VAR bullyKipAngesprochen = 0
VAR spieltBullyKip = false
VAR bullyKipGespielt = false
VAR bullyKipFassung = ""
VAR bullyKipSiegBesprochen = false
VAR ausgangBullyKip = ""
VAR ausgangBullyKipVorgabe = ""
VAR ausgangBullyKipLangsam = ""
VAR endeBullyKip = ""
VAR endeBullyKipVorgabe = ""
VAR endeBullyKipLangsam = ""

// Mitläufer der Cliquen (Wunsch des Autors 14.12.2026): je Ort zwei; `bully…Besiegt` und
// `bully…Niederlagen` rechnet die App wie bei den Anführern (regeln/bullies.ts).
VAR bullyDanteGetroffen = false
VAR bullyDanteBesiegt = false
VAR bullyDanteNiederlagen = 0
VAR bullyDanteAngesprochen = 0
VAR spieltBullyDante = false
VAR bullyDanteSiegBesprochen = false
VAR ausgangBullyDante = ""
VAR bullyJojoGetroffen = false
VAR bullyJojoBesiegt = false
VAR bullyJojoNiederlagen = 0
VAR bullyJojoAngesprochen = 0
VAR spieltBullyJojo = false
VAR bullyJojoSiegBesprochen = false
VAR ausgangBullyJojo = ""
VAR bullyMikaGetroffen = false
VAR bullyMikaBesiegt = false
VAR bullyMikaNiederlagen = 0
VAR bullyMikaAngesprochen = 0
VAR spieltBullyMika = false
VAR bullyMikaSiegBesprochen = false
VAR ausgangBullyMika = ""
VAR bullyBrickGetroffen = false
VAR bullyBrickBesiegt = false
VAR bullyBrickNiederlagen = 0
VAR bullyBrickAngesprochen = 0
VAR spieltBullyBrick = false
VAR bullyBrickSiegBesprochen = false
VAR ausgangBullyBrick = ""
VAR bullyTreyGetroffen = false
VAR bullyTreyBesiegt = false
VAR bullyTreyNiederlagen = 0
VAR bullyTreyAngesprochen = 0
VAR spieltBullyTrey = false
VAR bullyTreySiegBesprochen = false
VAR ausgangBullyTrey = ""
VAR bullySloaneGetroffen = false
VAR bullySloaneBesiegt = false
VAR bullySloaneNiederlagen = 0
VAR bullySloaneAngesprochen = 0
VAR spieltBullySloane = false
VAR bullySloaneSiegBesprochen = false
VAR ausgangBullySloane = ""
VAR nadelRiverton = 0
VAR nadelSiliconBay = 0
VAR vorrundeGeschafft = false

// Ortstreue (Tagesabläufe, 16.12.2026): Die Clique zieht nachmittags vor den Handyladen und abends
// vor den Bahnhof; die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht.
VAR amplatz = true

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)

// Juno als Begleiterin bei {held} (regeln/gefolge.ts, mehrere Namen mit Komma)?
=== function junoDabei() ===
~ return begleiter ? "juno"

=== function besiegtZahl() ===
// Eine Clique ist still, wenn Anführer und beide Mitläufer geschlagen sind (14.12.2026).
~ temp zahl = 0
{bullyZaneBesiegt and bullyDanteBesiegt and bullyJojoBesiegt:
    ~ zahl++
}
{bullyRaeBesiegt and bullyMikaBesiegt and bullyBrickBesiegt:
    ~ zahl++
}
{bullyKipBesiegt and bullyTreyBesiegt and bullySloaneBesiegt:
    ~ zahl++
}
~ return zahl

// ---------------------------------------------------------------- gemeinsam

// Questbeginn (bullies.clique): wer zuerst anspricht.
=== clique ===
Three of them, and they all play like time is running out on them. #sprecher:erzaehler
->->

// Nach jedem ersten Sieg über einen von ihnen: Schritte der Nebenquest (Variablen für die App).
=== clique_sieg ===
{
- besiegtZahl() >= 3:
    -> clique_dritter
- besiegtZahl() == 2 and not bullyZweiterBesiegt:
    ~ bullyZweiterBesiegt = true
    -> clique_zweiter
- besiegtZahl() == 1 and not bullyErsterBesiegt:
    ~ bullyErsterBesiegt = true
    -> clique_erster
- else:
    ->->
}

=== clique_erster ===
The first clique has gone quiet. None of the three says a word anymore. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_zweiter ===
Two cliques are quiet. It's getting calmer. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_dritter ===
{ambroseFehlt():
    All three cliques beaten, with time to think. So that's how boring nice chess is. #sprecher:erzaehler
- else:
    Nine quick hands, and not one of them rattled you. A cool head beats a fast hand. #sprecher:ambrose #stimmung:stolz
}
// Kühler Kopf (Vertrag 10.12.2026): Ink gibt die Karte; hat {held} sie schon, schreibt die App
// 100 Münzen gut. Juno gratuliert (Hauptchat, Regel 9): als Begleiterin direkt, sonst am Telefon.
{bullyCliqueBesiegt and not hatKarteKuehlerKopf:
    ~ gibKarte("kuehlerKopf")
    The card “Cool Head” is yours now. #sprecher:erzaehler
- else:
    The clique is worth a hundred coins. You already have “Cool Head.” #sprecher:erzaehler
}
{junoDabei():
    Juno has been watching the whole time and can't hold it in any longer. #sprecher:erzaehler
- else:
    Your phone buzzes. Juno. #sprecher:erzaehler #klang:handy
    Zane uploaded a video. You're in it. You won! Against all of them! #sprecher:juno #stimmung:froh
}
Nice chess won. I'm gluing this in, with extra glitter. #sprecher:juno #stimmung:froh
->->

// ---------------------------------------------------------------- Zane (Akt 2, Fallen)

=== zane ===
{
- spieltBullyZane: -> zane_nachher
- not bullyZaneGetroffen: -> zane_ansprechen
- else: -> zane_wieder
}

=== zane_ansprechen ===
~ bullyZaneGetroffen = true
~ bullyZaneAngesprochen = bullyZaneAngesprochen + 1
{angesprochen:A boy in a black hoodie steps into your path, phone in hand.|The boy in the black hoodie doesn't even look up from his phone.} #sprecher:erzaehler
// Clique zu dritt (Auftrag des Autors, 14.12.2026): Dante und Jojo stehen neben Zane in der Halle.
{amplatz:Dante and Jojo laugh behind him. Jojo holds a phone up at you.|Dante and Jojo laugh beside him. Jojo holds a phone up at you.} #sprecher:erzaehler
// Plausibility act 2 (11.12.2026): Zane knows club and glitter notebook because he looks: the pin
// on the jacket, Juno next to {held} or seen with {held} at the station earlier.
Maple Falls, says the pin on your jacket. You're from that club. The ones with all the thinking time. #sprecher:zane #stimmung:lacht
I'm Zane. Three minutes, not a second more. You still play with thinking time like grandpa, right? #sprecher:zane #stimmung:lacht
{junoDabei():And your friend there with the glitter notebook glues the games in, right? Cute. Nice, boring, waiting-room chess.|And your friend with the glitter notebook, saw her with you earlier, glues the games in, right? Cute. Nice, boring, waiting-room chess.} #sprecher:zane #stimmung:lacht
-> zane_gegen ->
-> clique ->
Rae and Kip play like me. Beat me and maybe they'll listen. You won't, though. #sprecher:zane #stimmung:lacht
-> zane_angebot

=== zane_wieder ===
{
- bullyZaneBesiegt: Oh, you again. Last time was luck, you know that, right? #sprecher:zane #stimmung:bitter
- bullyZaneNiederlagen > 0: Rematch? Sure. I need another clip anyway. #sprecher:zane #stimmung:lacht
- else: So? Up for a bit of speed after all? #sprecher:zane #stimmung:lacht
}
-> zane_angebot

=== zane_angebot ===
+ [“Let's play.”]
    ~ bullyZaneFassung = ""
    -> zane_vor_partie
+ [“Give me time odds.”]
    Time odds? Don't need it anyway. Take double, I'm still faster. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Vorgabe"
    -> zane_vor_partie
+ {bullyZaneNiederlagen >= 2} [“Three minutes and two seconds a move?”]
    {not ambroseFehlt(): Well asked. Two seconds are enough for one thought. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two? Okay, grandma mode. Changes nothing. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Langsam"
    -> zane_vor_partie
+ [“Not now.”]
    Sure. Run off. I'll be here a while. #sprecher:zane #stimmung:lacht
    -> END

=== zane_vor_partie ===
// Ansage (ansagen.json, Merkmal linie): Wayward Queen und Halloween als Weiß, Stafford und Englund
// als Schwarz, alles Fallenlinien. Kein „f-Bauer“: Halloween und Englund zielen nicht auf f7.
I've got traps that aren't in any book. Watch where you step. #sprecher:zane #stimmung:lacht
~ spieltBullyZane = true
~ bullyZaneGespielt = true
~ ausgangBullyZane = ""
~ ausgangBullyZaneVorgabe = ""
~ ausgangBullyZaneLangsam = ""
~ endeBullyZane = ""
~ endeBullyZaneVorgabe = ""
~ endeBullyZaneLangsam = ""
{
- bullyZaneFassung == "Vorgabe":
    ~ beginnePartie("bully.zaneVorgabe")
- bullyZaneFassung == "Langsam":
    ~ beginnePartie("bully.zaneLangsam")
- else:
    ~ beginnePartie("bully.zane")
}
-> END

=== zane_nachher ===
~ spieltBullyZane = false
{
- ausgangBullyZane == "sieg" or ausgangBullyZaneVorgabe == "sieg" or ausgangBullyZaneLangsam == "sieg": -> zane_nach_sieg_held
- ausgangBullyZane == "niederlage" or ausgangBullyZaneVorgabe == "niederlage" or ausgangBullyZaneLangsam == "niederlage": -> zane_nach_sieg_bully
- ausgangBullyZane == "remis" or ausgangBullyZaneVorgabe == "remis" or ausgangBullyZaneLangsam == "remis": -> zane_remis
- else:
    Quit? Typical. If you don't have time, don't play me. #sprecher:zane #stimmung:lacht
    -> zane_ende
}

=== zane_nach_sieg_bully ===
{endeBullyZane == "zeit" or endeBullyZaneVorgabe == "zeit" or endeBullyZaneLangsam == "zeit":Clock's out. Should've moved faster.|As expected. That one goes in my highlights.} #sprecher:zane #stimmung:lacht
Nice chess, boring result. Next! #sprecher:zane #stimmung:lacht
-> zane_gegen ->
-> zane_ende

=== zane_nach_sieg_held ===
{bullyZaneSiegBesprochen:
    Zane puts his phone away and takes it right back out. #sprecher:erzaehler
    It was the battery. It was at three percent. #sprecher:zane #stimmung:bitter
    -> zane_ende
}
~ bullyZaneSiegBesprochen = true
Zane looks at the board. Then at his phone. Then at the board again. He says nothing. #sprecher:erzaehler
That was just the phone. It buzzed. #sprecher:zane #stimmung:bitter
{bullyRaeBesiegt and bullyKipBesiegt: Okay. Okay. Maybe thinking time isn't just for grandpas. #sprecher:zane #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyRaeBesiegt: Rae plays at the harbor in Silicon Bay. She'll teach you some speed. #sprecher:zane #stimmung:bitter}
    {not bullyKipBesiegt: And Kip hangs out on the plaza outside the Capital Arena. Thinking time won't save you there. #sprecher:zane #stimmung:bitter}
}
-> zane_ende

=== zane_remis ===
{endeBullyZane == "zeitRemis" or endeBullyZaneVorgabe == "zeitRemis" or endeBullyZaneLangsam == "zeitRemis":
    I flagged you! Your clock was at zero! #sprecher:zane #stimmung:bitter
    -> zeitremis_lehre ->
- else:
    A draw? That's like losing, only more boring. #sprecher:zane #stimmung:bitter
}
-> zane_ende

// Gegenstimme nach Zanes Spott (Entscheidung 1): Ambrose, sonst ein Gedanke von {held}.
// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== zane_ende ===
~ bullyZaneFassung = ""
~ ausgangBullyZane = ""
~ ausgangBullyZaneVorgabe = ""
~ ausgangBullyZaneLangsam = ""
~ endeBullyZane = ""
~ endeBullyZaneVorgabe = ""
~ endeBullyZaneLangsam = ""
-> END

=== zane_gegen ===
{ambroseFehlt():
    // Nach einer Niederlage stimmt „Du siehst hin“ nicht (N73, 25.12.2026).
    {ausgangBullyZane == "niederlage" or ausgangBullyZaneVorgabe == "niederlage" or ausgangBullyZaneLangsam == "niederlage":Let him talk. He'll give you a rematch any time.|Only people who don't look walk into traps. You look.} #sprecher:erzaehler
- else:
    Anyone who only sets traps is afraid of a real game. Let him talk. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// Remis nach Zeit ohne Mattmaterial (Regel: Kapitel 0): Ambrose erklärt es als Lehre.
=== zeitremis_lehre ===
{ambroseFehlt():
    Your clock ran out, but the other side had too little left to give mate. Then it's a draw. #sprecher:erzaehler
- else:
    The flag fell, yes. But the other side had too little left to give mate. Then it's a draw; that is the rule. #sprecher:ambrose #stimmung:laechelt
    Remember it: to win on time, you still need pieces that could give mate. #sprecher:ambrose #stimmung:laechelt
}
->->

// ---------------------------------------------------------------- Rae (Akt 3, Bauernsturm)

=== rae ===
{
- spieltBullyRae: -> rae_nachher
- not bullyRaeGetroffen: -> rae_ansprechen
- else: -> rae_wieder
}

=== rae_ansprechen ===
~ bullyRaeGetroffen = true
~ bullyRaeAngesprochen = bullyRaeAngesprochen + 1
{angesprochen:A girl in an olive bomber jacket pops a bubble of gum and points at you.|The girl in the olive bomber jacket pops a bubble of gum.} #sprecher:erzaehler
{bullyZaneGetroffen:It's you. Zane told me about you. Plays with thinking time and castles like a good kid.|You look like someone who castles first. And then thinks some more.} #sprecher:rae #stimmung:lacht
I'm Rae. I don't make plans. I push pawns until your whole side's on fire. #sprecher:rae #stimmung:lacht
Your club builds little houses around the king. Nice. I tear them down. #sprecher:rae #stimmung:lacht
Mika and Brick laugh behind her. Mika points her phone at you. #sprecher:erzaehler
-> rae_gegen ->
-> clique ->
-> rae_angebot

=== rae_wieder ===
{
- bullyRaeBesiegt: That was last time. Today I run faster. #sprecher:rae #stimmung:bitter
- bullyRaeNiederlagen > 0: Again? Sure. My pawns are hungry. #sprecher:rae #stimmung:lacht
- else: So, brave enough now? #sprecher:rae #stimmung:lacht
}
-> rae_angebot

=== rae_angebot ===
+ [“Let's play.”]
    ~ bullyRaeFassung = ""
    -> rae_vor_partie
+ [“Give me time odds.”]
    More time? Take it. The pawns run anyway. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Vorgabe"
    -> rae_vor_partie
+ {bullyRaeNiederlagen >= 2} [“Three minutes and two seconds a move?”]
    {not ambroseFehlt(): Good. Against a storm, it helps to take one breath. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two. Since it's you. Boring, but okay. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Langsam"
    -> rae_vor_partie
+ [“Not now.”]
    Chickening out? Okay. I'll stay here, I've got time. You don't. #sprecher:rae #stimmung:lacht
    -> END

=== rae_vor_partie ===
// Ansage (ansagen.json, Merkmal linie): Königsgambit und Bird als Weiß, Holländisch als Schwarz;
// jede Linie schiebt im ersten oder zweiten Zug den f-Bauern (dazu gewichte.bauernzugOhneNot).
I'll run my pawns right in your face. Right from the start. #sprecher:rae #stimmung:lacht
~ spieltBullyRae = true
~ bullyRaeGespielt = true
~ ausgangBullyRae = ""
~ ausgangBullyRaeVorgabe = ""
~ ausgangBullyRaeLangsam = ""
~ endeBullyRae = ""
~ endeBullyRaeVorgabe = ""
~ endeBullyRaeLangsam = ""
{
- bullyRaeFassung == "Vorgabe":
    ~ beginnePartie("bully.raeVorgabe")
- bullyRaeFassung == "Langsam":
    ~ beginnePartie("bully.raeLangsam")
- else:
    ~ beginnePartie("bully.rae")
}
-> END

=== rae_nachher ===
~ spieltBullyRae = false
{
- ausgangBullyRae == "sieg" or ausgangBullyRaeVorgabe == "sieg" or ausgangBullyRaeLangsam == "sieg": -> rae_nach_sieg_held
- ausgangBullyRae == "niederlage" or ausgangBullyRaeVorgabe == "niederlage" or ausgangBullyRaeLangsam == "niederlage": -> rae_nach_sieg_bully
- ausgangBullyRae == "remis" or ausgangBullyRaeVorgabe == "remis" or ausgangBullyRaeLangsam == "remis":
    {endeBullyRae == "zeitRemis" or endeBullyRaeVorgabe == "zeitRemis" or endeBullyRaeLangsam == "zeitRemis":
        Time's up! That one's mine! #sprecher:rae #stimmung:bitter
        -> zeitremis_lehre ->
    - else:
        A draw. Yawn. I'd have won if you weren't so careful. #sprecher:rae #stimmung:bitter
    }
    -> rae_ende
- else:
    Stopped? The pawns were just getting going. #sprecher:rae #stimmung:lacht
    -> rae_ende
}

=== rae_nach_sieg_bully ===
{endeBullyRae == "zeit" or endeBullyRaeVorgabe == "zeit" or endeBullyRaeLangsam == "zeit":Clock's empty. And so are your little houses.|See? Building little houses gets you nowhere.} #sprecher:rae #stimmung:lacht
She pops a bubble, right on the last move. #sprecher:erzaehler
-> rae_gegen ->
-> rae_ende

=== rae_nach_sieg_held ===
{bullyRaeSiegBesprochen:
    Luck. The pawns had a bad day. #sprecher:rae #stimmung:bitter
    -> rae_ende
}
~ bullyRaeSiegBesprochen = true
Rae forgets her bubble. It quietly collapses. #sprecher:erzaehler
The board was crooked. For real. #sprecher:rae #stimmung:bitter
{bullyZaneBesiegt and bullyKipBesiegt: Okay. Little houses hold up sometimes. Don't tell anyone. #sprecher:rae #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyZaneBesiegt: Zane hangs around the station hall in Riverton. At least he'll film you. #sprecher:rae #stimmung:bitter}
    {not bullyKipBesiegt: And Kip hangs out on the plaza outside the Capital Arena. Your luck runs out there. #sprecher:rae #stimmung:bitter}
}
-> rae_ende

// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== rae_ende ===
~ bullyRaeFassung = ""
~ ausgangBullyRae = ""
~ ausgangBullyRaeVorgabe = ""
~ ausgangBullyRaeLangsam = ""
~ endeBullyRae = ""
~ endeBullyRaeVorgabe = ""
~ endeBullyRaeLangsam = ""
-> END

=== rae_gegen ===
{ambroseFehlt():
    A pawn that runs ahead leaves holes behind it. You know that. #sprecher:erzaehler
- else:
    Every pawn she pushes leaves a square empty behind it. Collect the squares. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// ---------------------------------------------------------------- Kip (Akt 4, Flagger)

=== kip ===
{
- spieltBullyKip: -> kip_nachher
- not bullyKipGetroffen: -> kip_ansprechen
- else: -> kip_wieder
}

=== kip_ansprechen ===
~ bullyKipGetroffen = true
~ bullyKipAngesprochen = bullyKipAngesprochen + 1
{angesprochen:A tall boy in a red-and-white track jacket pushes his sunglasses up and waves you over with his can.|The boy in the red-and-white track jacket pushes his sunglasses up.} #sprecher:erzaehler
{
- bullyZaneBesiegt or bullyRaeBesiegt: So it's you. The others say you got lucky. I'm Kip. With me there's no luck. #sprecher:kip #stimmung:stolz
- bullyZaneGetroffen or bullyRaeGetroffen: So it's you. Heard about you. I'm Kip. The others are my students. #sprecher:kip #stimmung:stolz
- else: I'm Kip. I play bullet. One minute. You know what that is? #sprecher:kip #stimmung:stolz
}
Trey, in the same red-and-white track jacket, grins. Sloane is already filming. #sprecher:erzaehler
You guys in there play one game an afternoon. I play sixty before you've set up the pieces. #sprecher:kip #stimmung:lacht
-> kip_gegen ->
-> clique ->
-> kip_angebot

=== kip_wieder ===
{
- bullyKipBesiegt: Once doesn't count. Sit down. #sprecher:kip #stimmung:bitter
- bullyKipNiederlagen > 0: Rematch? Sure. I need the points anyway. #sprecher:kip #stimmung:lacht
- else: Still here? You've surely got a minute to spare. #sprecher:kip #stimmung:lacht
}
-> kip_angebot

=== kip_angebot ===
+ [“Let's play.”]
    ~ bullyKipFassung = ""
    -> kip_vor_partie
+ [“Give me time odds.”]
    Two minutes for you? Don't need it anyway. I'll flag you regardless. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Vorgabe"
    -> kip_vor_partie
+ {bullyKipNiederlagen >= 2} [“Three minutes and two seconds a move?”]
    {not ambroseFehlt(): Well asked. Then the board counts, not the hand. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two? That's practically correspondence chess. Fine. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Langsam"
    -> kip_vor_partie
+ [“Not now.”]
    Sure. I'm here. So is the clock. #sprecher:kip #stimmung:lacht
    -> END

=== kip_vor_partie ===
// Ansage (ansagen.json, Merkmal abtausch): Stil „vereinfacher“, er tauscht, bis nur die Uhr zählt.
{bullyKipFassung == "":One minute. You need longer just to think.|More time won't help you either.} I'll trade everything off, then only the clock counts. #sprecher:kip #stimmung:lacht
~ spieltBullyKip = true
~ bullyKipGespielt = true
~ ausgangBullyKip = ""
~ ausgangBullyKipVorgabe = ""
~ ausgangBullyKipLangsam = ""
~ endeBullyKip = ""
~ endeBullyKipVorgabe = ""
~ endeBullyKipLangsam = ""
{
- bullyKipFassung == "Vorgabe":
    ~ beginnePartie("bully.kipVorgabe")
- bullyKipFassung == "Langsam":
    ~ beginnePartie("bully.kipLangsam")
- else:
    ~ beginnePartie("bully.kip")
}
-> END

=== kip_nachher ===
~ spieltBullyKip = false
{
- ausgangBullyKip == "sieg" or ausgangBullyKipVorgabe == "sieg" or ausgangBullyKipLangsam == "sieg": -> kip_nach_sieg_held
- ausgangBullyKip == "niederlage" or ausgangBullyKipVorgabe == "niederlage" or ausgangBullyKipLangsam == "niederlage": -> kip_nach_sieg_bully
- ausgangBullyKip == "remis" or ausgangBullyKipVorgabe == "remis" or ausgangBullyKipLangsam == "remis":
    {endeBullyKip == "zeitRemis" or endeBullyKipVorgabe == "zeitRemis" or endeBullyKipLangsam == "zeitRemis":
        Zero! Your clock says zero! That's a win! #sprecher:kip #stimmung:bitter
        -> zeitremis_lehre ->
    - else:
        A draw. Doesn't count. #sprecher:kip #stimmung:bitter
    }
    -> kip_ende
- else:
    Quit. I'm writing it down as a win. #sprecher:kip #stimmung:lacht
    -> kip_ende
}

=== kip_nach_sieg_bully ===
{endeBullyKip == "zeit" or endeBullyKipVorgabe == "zeit" or endeBullyKipLangsam == "zeit":Flagged. That's a skill too.|{bullyKipFassung == "Langsam":See? More time, same result.|Sixty seconds. That's all I need.}} #sprecher:kip #stimmung:lacht
He takes a sip from his can and is already looking for the next one. #sprecher:erzaehler
-> kip_gegen ->
-> kip_ende

=== kip_nach_sieg_held ===
{bullyKipSiegBesprochen:
    It was the sun. It was in my eyes. #sprecher:kip #stimmung:bitter
    -> kip_ende
}
~ bullyKipSiegBesprochen = true
Kip pushes his sunglasses back down. For a while he says nothing. #sprecher:erzaehler
That was just the phone. Got a message. #sprecher:kip #stimmung:bitter
{bullyZaneBesiegt and bullyRaeBesiegt: All three. Okay. Maybe we'll play with more time sometime. Just to try it. #sprecher:kip #stimmung:bitter}
-> clique_sieg ->
{besiegtZahl() < 3:
    {not bullyZaneBesiegt: Zane hangs around the station hall in Riverton. Ask him how losing works. #sprecher:kip #stimmung:bitter}
    {not bullyRaeBesiegt: Rae plays at the harbor in Silicon Bay. She's already waiting for you. #sprecher:kip #stimmung:bitter}
}
-> kip_ende

// Nach jeder Rückmeldung (Spieltest der Simulation, 10.12.2026): Fassung und Ergebnisse leeren.
// Sonst wechselt der Stand mit jeder Revanche, und Spiel wie Simulation sehen jedes Mal Neues.
=== kip_ende ===
~ bullyKipFassung = ""
~ ausgangBullyKip = ""
~ ausgangBullyKipVorgabe = ""
~ ausgangBullyKipLangsam = ""
~ endeBullyKip = ""
~ endeBullyKipVorgabe = ""
~ endeBullyKipLangsam = ""
-> END

=== kip_gegen ===
{ambroseFehlt():
    Whoever needs the clock to win has already given up on the board. #sprecher:erzaehler
- else:
    A fast hand is not a fast mind. Don't let him rush you. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// ---------------------------------------------------------------- Dante (Zanes Clique)

=== dante ===
{
- spieltBullyDante: -> dante_nachher
- bullyDanteBesiegt: -> dante_still
- not bullyDanteGetroffen: -> dante_ansprechen
- else: -> dante_wieder
}

=== dante_ansprechen ===
~ bullyDanteGetroffen = true
~ bullyDanteAngesprochen = bullyDanteAngesprochen + 1
A tall boy in a black hoodie doesn't even look up from his phone. #sprecher:erzaehler
I'm Dante. I move before you even know where your knight is. #sprecher:dante #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> dante_angebot

=== dante_wieder ===
~ bullyDanteAngesprochen = bullyDanteAngesprochen + 1
{
- nadelRiverton > 0 and bullyDanteAngesprochen <= 3: Club chess, yawn. A pin for playing slowly. #sprecher:dante #stimmung:spoettisch
- else: {~Premoves, that's all I'm saying. I don't think, I move.|You're still calculating? I'm three moves ahead.|Bullet is chess for people with reflexes. Your club plays chess for retirees.} #sprecher:dante #stimmung:spoettisch
}
{amplatz:You think of the long games at the club. None of them was boring.|You think of the long games at the club. Not one of them was boring.} #sprecher:erzaehler
-> dante_angebot

=== dante_angebot ===
+ [“Then play.”]
    ~ spieltBullyDante = true
    ~ ausgangBullyDante = ""
    ~ beginnePartie("bully.dante")
    -> END
+ [Walk on]
    -> END

=== dante_nachher ===
~ spieltBullyDante = false
{
- ausgangBullyDante == "sieg": -> dante_nach_sieg_held
- ausgangBullyDante == "niederlage":
    Dante laughs without looking up from his phone. #sprecher:erzaehler
    Way too slow. #sprecher:dante #stimmung:spoettisch
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullyDante == "remis":
    A draw. Yawn. #sprecher:dante #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:dante #stimmung:lacht
}
-> END

=== dante_nach_sieg_held ===
~ ausgangBullyDante = ""
{bullyDanteSiegBesprochen:
    Luck. Not next time. #sprecher:dante #stimmung:kleinlaut
    -> END
}
~ bullyDanteSiegBesprochen = true
Dante puts his phone away. For the first time he looks at you. #sprecher:erzaehler
-> clique_sieg ->
-> END

=== dante_still ===
Dante taps at his phone and pretends he hasn't seen you. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Jojo (Zanes Clique)

=== jojo ===
{
- spieltBullyJojo: -> jojo_nachher
- bullyJojoBesiegt: -> jojo_still
- not bullyJojoGetroffen: -> jojo_ansprechen
- else: -> jojo_wieder
}

=== jojo_ansprechen ===
~ bullyJojoGetroffen = true
~ bullyJojoAngesprochen = bullyJojoAngesprochen + 1
A girl in a neon-green cap pops a bubble. #sprecher:erzaehler
Jojo. I win on time. Always. That's a win too. #sprecher:jojo #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> jojo_angebot

=== jojo_wieder ===
~ bullyJojoAngesprochen = bullyJojoAngesprochen + 1
{
- nadelRiverton > 0 and bullyJojoAngesprochen <= 3: Congrats on the pin. Only took three hours. #sprecher:jojo #stimmung:spoettisch
- else: {~You've got two minutes left? I've got enough for three games.|Normal chess is like homework. With a clock it's a game.|Your club drinks tea between moves, right?} #sprecher:jojo #stimmung:spoettisch
}
{amplatz:You think of the long games at the club. None of them was boring.|You think of the long games at the club. Not one of them was boring.} #sprecher:erzaehler
-> jojo_angebot

=== jojo_angebot ===
+ [“Then play.”]
    ~ spieltBullyJojo = true
    ~ ausgangBullyJojo = ""
    ~ beginnePartie("bully.jojo")
    -> END
+ [Walk on]
    -> END

=== jojo_nachher ===
~ spieltBullyJojo = false
{
- ausgangBullyJojo == "sieg": -> jojo_nach_sieg_held
- ausgangBullyJojo == "niederlage":
    Jojo laughs out loud and taps her watch. #sprecher:erzaehler
    Time's up! #sprecher:jojo #stimmung:spoettisch
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullyJojo == "remis":
    A draw. Yawn. #sprecher:jojo #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:jojo #stimmung:lacht
}
-> END

=== jojo_nach_sieg_held ===
~ ausgangBullyJojo = ""
{bullyJojoSiegBesprochen:
    Luck. Not next time. #sprecher:jojo #stimmung:kleinlaut
    -> END
}
~ bullyJojoSiegBesprochen = true
Jojo forgets her gum. The bubble collapses. #sprecher:erzaehler
-> clique_sieg ->
-> END

=== jojo_still ===
Jojo chews and looks away. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Mika (Raes Clique)

=== mika ===
{
- spieltBullyMika: -> mika_nachher
- bullyMikaBesiegt: -> mika_still
- not bullyMikaGetroffen: -> mika_ansprechen
- else: -> mika_wieder
}

=== mika_ansprechen ===
~ bullyMikaGetroffen = true
~ bullyMikaAngesprochen = bullyMikaAngesprochen + 1
A girl with a pink streak holds her phone in your face. #sprecher:erzaehler
Hi, chat! I'm Mika, and this here is a club kid. Let's see how long they last. #sprecher:mika #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> mika_angebot

=== mika_wieder ===
~ bullyMikaAngesprochen = bullyMikaAngesprochen + 1
{
- nadelSiliconBay > 0 and bullyMikaAngesprochen <= 3: Chat, look: a club pin. How cute. #sprecher:mika #stimmung:spoettisch
- else: {~Chat says you play like a robot. That's not a compliment.|I'll check you, check you, check you till you cry. For the video.|Boring chess gets no clicks.} #sprecher:mika #stimmung:spoettisch
}
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> mika_angebot

=== mika_angebot ===
+ [“Then play.”]
    ~ spieltBullyMika = true
    ~ ausgangBullyMika = ""
    ~ beginnePartie("bully.mika")
    -> END
+ [Walk on]
    -> END

=== mika_nachher ===
~ spieltBullyMika = false
{
- ausgangBullyMika == "sieg": -> mika_nach_sieg_held
- ausgangBullyMika == "niederlage":
    Mika films your face. #sprecher:erzaehler
    This is going to be a clip, chat. #sprecher:mika #stimmung:spoettisch
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullyMika == "remis":
    A draw. Yawn. #sprecher:mika #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:mika #stimmung:lacht
}
-> END

=== mika_nach_sieg_held ===
~ ausgangBullyMika = ""
{bullyMikaSiegBesprochen:
    Luck. Not next time. #sprecher:mika #stimmung:kleinlaut
    -> END
}
~ bullyMikaSiegBesprochen = true
Mika lowers her phone. #sprecher:erzaehler
Okay. We'll cut that out. #sprecher:mika #stimmung:nachdenklich
-> clique_sieg ->
-> END

=== mika_still ===
{amplatz:Mika films the harbor, not you.|Mika films the market stalls, not you.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Brick (Raes Clique)

=== brick ===
{
- spieltBullyBrick: -> brick_nachher
- bullyBrickBesiegt: -> brick_still
- not bullyBrickGetroffen: -> brick_ansprechen
- else: -> brick_wieder
}

=== brick_ansprechen ===
~ bullyBrickGetroffen = true
~ bullyBrickAngesprochen = bullyBrickAngesprochen + 1
A stocky boy in an orange beanie leans on his skateboard. #sprecher:erzaehler
Brick. I push the pawns, and then you're done for the day. #sprecher:brick #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> brick_angebot

=== brick_wieder ===
~ bullyBrickAngesprochen = bullyBrickAngesprochen + 1
{
- nadelSiliconBay > 0 and bullyBrickAngesprochen <= 3: A pin. Can you eat it? #sprecher:brick #stimmung:spoettisch
- else: {~Club chess is a waste of time. Three minutes is enough for anything.|Castling? I never castle. Pointless.|You guys talk for an hour after every game. We play ten.} #sprecher:brick #stimmung:spoettisch
}
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> brick_angebot

=== brick_angebot ===
+ [“Then play.”]
    ~ spieltBullyBrick = true
    ~ ausgangBullyBrick = ""
    ~ beginnePartie("bully.brick")
    -> END
+ [Walk on]
    -> END

=== brick_nachher ===
~ spieltBullyBrick = false
{
- ausgangBullyBrick == "sieg": -> brick_nach_sieg_held
- ausgangBullyBrick == "niederlage":
    Brick yawns for show. #sprecher:erzaehler
    Obviously. #sprecher:brick #stimmung:spoettisch
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullyBrick == "remis":
    A draw. Yawn. #sprecher:brick #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:brick #stimmung:lacht
}
-> END

=== brick_nach_sieg_held ===
~ ausgangBullyBrick = ""
{bullyBrickSiegBesprochen:
    Luck. Not next time. #sprecher:brick #stimmung:kleinlaut
    -> END
}
~ bullyBrickSiegBesprochen = true
Brick steps off his skateboard and says nothing for a while. #sprecher:erzaehler
-> clique_sieg ->
-> END

=== brick_still ===
Brick rolls a little way off on his skateboard. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Trey (Kips Clique)

=== trey ===
{
- spieltBullyTrey: -> trey_nachher
- bullyTreyBesiegt: -> trey_still
- not bullyTreyGetroffen: -> trey_ansprechen
- else: -> trey_wieder
}

=== trey_ansprechen ===
~ bullyTreyGetroffen = true
~ bullyTreyAngesprochen = bullyTreyAngesprochen + 1
A boy in the same red-and-white track jacket as Kip adjusts his sunglasses. #sprecher:erzaehler
Trey. You want the final? Cute. Out here we play real chess, one minute. #sprecher:trey #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> trey_angebot

=== trey_wieder ===
~ bullyTreyAngesprochen = bullyTreyAngesprochen + 1
{
- vorrundeGeschafft  and bullyTreyAngesprochen <= 3: Got through the prelims? Anyone can, with thinking time. #sprecher:trey #stimmung:spoettisch
- else: {~In the hall they play with two hours. Two hours! For one game!|A tournament with thinking time is a reading hour.|The real players stand outside.} #sprecher:trey #stimmung:spoettisch
}
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> trey_angebot

=== trey_angebot ===
+ [“Then play.”]
    ~ spieltBullyTrey = true
    ~ ausgangBullyTrey = ""
    ~ beginnePartie("bully.trey")
    -> END
+ [Walk on]
    -> END

=== trey_nachher ===
~ spieltBullyTrey = false
{
- ausgangBullyTrey == "sieg": -> trey_nach_sieg_held
- ausgangBullyTrey == "niederlage":
    Trey pushes his sunglasses up his nose and turns away. #sprecher:erzaehler
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullyTrey == "remis":
    A draw. Yawn. #sprecher:trey #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:trey #stimmung:lacht
}
-> END

=== trey_nach_sieg_held ===
~ ausgangBullyTrey = ""
{bullyTreySiegBesprochen:
    Luck. Not next time. #sprecher:trey #stimmung:kleinlaut
    -> END
}
~ bullyTreySiegBesprochen = true
Trey takes off his sunglasses. Without them he looks younger. #sprecher:erzaehler
-> clique_sieg ->
-> END

=== trey_still ===
Trey looks straight through you, sunglasses on. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sloane (Kips Clique)

=== sloane ===
{
- spieltBullySloane: -> sloane_nachher
- bullySloaneBesiegt: -> sloane_still
- not bullySloaneGetroffen: -> sloane_ansprechen
- else: -> sloane_wieder
}

=== sloane_ansprechen ===
~ bullySloaneGetroffen = true
~ bullySloaneAngesprochen = bullySloaneAngesprochen + 1
A girl in a red bomber jacket holds her phone up. #sprecher:erzaehler
Sloane. I'll set you a trap and you'll walk right in. All the club kids do. #sprecher:sloane #stimmung:grossspurig
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> clique ->
-> sloane_angebot

=== sloane_wieder ===
~ bullySloaneAngesprochen = bullySloaneAngesprochen + 1
{
- vorrundeGeschafft  and bullySloaneAngesprochen <= 3: Oh, a pin. Wear it, then everyone can see from a distance who plays slow. #sprecher:sloane #stimmung:spoettisch
- else: {~Checkmate on move four. Done it a hundred times.|You guys learn openings from books. I learn them so you fall for them.|Normal chess is so predictable.} #sprecher:sloane #stimmung:spoettisch
}
You think of the long games at the club. None of them was boring. #sprecher:erzaehler
-> sloane_angebot

=== sloane_angebot ===
+ [“Then play.”]
    ~ spieltBullySloane = true
    ~ ausgangBullySloane = ""
    ~ beginnePartie("bully.sloane")
    -> END
+ [Walk on]
    -> END

=== sloane_nachher ===
~ spieltBullySloane = false
{
- ausgangBullySloane == "sieg": -> sloane_nach_sieg_held
- ausgangBullySloane == "niederlage":
    Sloane holds up her phone and laughs. #sprecher:erzaehler
    Fell for it! #sprecher:sloane #stimmung:spoettisch
    You think of the long games at the club. None of them was boring. #sprecher:erzaehler
- ausgangBullySloane == "remis":
    A draw. Yawn. #sprecher:sloane #stimmung:gelangweilt
- else:
    Quit? Typical club. #sprecher:sloane #stimmung:lacht
}
-> END

=== sloane_nach_sieg_held ===
~ ausgangBullySloane = ""
{bullySloaneSiegBesprochen:
    Luck. Not next time. #sprecher:sloane #stimmung:kleinlaut
    -> END
}
~ bullySloaneSiegBesprochen = true
Sloane lowers her phone and stares at the board. #sprecher:erzaehler
-> clique_sieg ->
-> END

=== sloane_still ===
Sloane scrolls on her phone and doesn't look up. #sprecher:erzaehler
-> END
