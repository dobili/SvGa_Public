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

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)

// Juno als Begleiterin bei {held} (regeln/gefolge.ts, mehrere Namen mit Komma)?
=== function junoDabei() ===
~ return begleiter ? "juno"

=== function besiegtZahl() ===
~ temp zahl = 0
{bullyZaneBesiegt:
    ~ zahl++
}
{bullyRaeBesiegt:
    ~ zahl++
}
{bullyKipBesiegt:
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
- besiegtZahl() == 2:
    ~ bullyZweiterBesiegt = true
    -> clique_zweiter
- else:
    ~ bullyErsterBesiegt = true
    -> clique_erster
}

=== clique_erster ===
One of the three said nothing, for the first time. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_zweiter ===
Two of the three. The crew is getting quieter. #sprecher:erzaehler
// Wo die übrigen stehen, sagt seit 11.12.2026 (Plausibilität Akt 2) der Verlierer selbst nach der
// Rückkehr aus clique_sieg (naechsterschritt: der nächste Schritt nennt Person und Ort).
->->

=== clique_dritter ===
{ambroseFehlt():
    All three beaten, with time to think. So that's how boring nice chess is. #sprecher:erzaehler
- else:
    Three quick hands, and not one of them rattled you. A cool head beats a fast hand. #sprecher:ambrose #stimmung:stolz
}
// Kühler Kopf (Vertrag 10.12.2026): Ink gibt die Karte; hat {held} sie schon, schreibt die App
// 100 Münzen gut. Juno gratuliert (Hauptchat, Regel 9): als Begleiterin direkt, sonst am Telefon.
{bullyCliqueBesiegt and not hatKarteKuehlerKopf:
    ~ gibKarte("kuehlerKopf")
    The card "Cool Head" is yours now. #sprecher:erzaehler
- else:
    The crew is worth a hundred coins. You already have "Cool Head". #sprecher:erzaehler
}
{junoDabei():
    Juno has been watching the whole time and can't hold it in any longer. #sprecher:erzaehler
- else:
    Your phone buzzes. Juno. #sprecher:erzaehler #klang:handy
    Zane uploaded a video. You're in it. You won! All three! #sprecher:juno #stimmung:froh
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
- bullyZaneBesiegt and ausgangBullyZane == "sieg" or ausgangBullyZaneVorgabe == "sieg" or ausgangBullyZaneLangsam == "sieg": Oh, you again. Last time was luck, you know that, right? #sprecher:zane #stimmung:bitter
- bullyZaneNiederlagen > 0: Rematch? Sure. I need another clip anyway. #sprecher:zane #stimmung:lacht
- else: So? Up for a bit of speed after all? #sprecher:zane #stimmung:lacht
}
-> zane_angebot

=== zane_angebot ===
+ ["Let's play."]
    ~ bullyZaneFassung = ""
    -> zane_vor_partie
+ ["Give me time odds."]
    Time odds? Don't need it anyway. Take double, I'm still faster. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Vorgabe"
    -> zane_vor_partie
+ {bullyZaneNiederlagen >= 2} ["Three minutes and two seconds a move?"]
    {not ambroseFehlt(): Ask him for two seconds a move. Two seconds are enough for one thought. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two? Okay, grandma mode. Changes nothing. #sprecher:zane #stimmung:lacht
    ~ bullyZaneFassung = "Langsam"
    -> zane_vor_partie
+ ["Not now."]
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
    Only people who don't look walk into traps. You look. #sprecher:erzaehler
- else:
    A man who only sets traps is afraid of a real game. Let him talk. #sprecher:ambrose #stimmung:nachdenklich
}
->->

// Remis nach Zeit ohne Mattmaterial (Regel: Kapitel 0): Ambrose erklärt es als Lehre.
=== zeitremis_lehre ===
{ambroseFehlt():
    The clock ran out, but with what was left on the board, nobody could give mate. Then it's a draw. #sprecher:erzaehler
- else:
    The flag fell, yes. But with what was left, there was no way to mate. Then it's a draw; that is the rule. #sprecher:ambrose #stimmung:laechelt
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
-> rae_gegen ->
-> clique ->
-> rae_angebot

=== rae_wieder ===
{
- bullyRaeBesiegt and ausgangBullyRae == "sieg" or ausgangBullyRaeVorgabe == "sieg" or ausgangBullyRaeLangsam == "sieg": That was yesterday. Today I run faster. #sprecher:rae #stimmung:bitter
- bullyRaeNiederlagen > 0: Again? Sure. My pawns are hungry. #sprecher:rae #stimmung:lacht
- else: So, brave enough now? #sprecher:rae #stimmung:lacht
}
-> rae_angebot

=== rae_angebot ===
+ ["Let's play."]
    ~ bullyRaeFassung = ""
    -> rae_vor_partie
+ ["Give me time odds."]
    More time? Take it. The pawns run anyway. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Vorgabe"
    -> rae_vor_partie
+ {bullyRaeNiederlagen >= 2} ["Three minutes and two seconds a move?"]
    {not ambroseFehlt(): Ask for two seconds a move. Against a storm, it helps to take one breath. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two. Since it's you. Boring, but okay. #sprecher:rae #stimmung:lacht
    ~ bullyRaeFassung = "Langsam"
    -> rae_vor_partie
+ ["Not now."]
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
You lot in there play one game an afternoon. I play sixty before you've set up the pieces. #sprecher:kip #stimmung:lacht
-> kip_gegen ->
-> clique ->
-> kip_angebot

=== kip_wieder ===
{
- bullyKipBesiegt and ausgangBullyKip == "sieg" or ausgangBullyKipVorgabe == "sieg" or ausgangBullyKipLangsam == "sieg": Once doesn't count. Sit down. #sprecher:kip #stimmung:bitter
- bullyKipNiederlagen > 0: Rematch? Sure. I need the points anyway. #sprecher:kip #stimmung:lacht
- else: Still here? You've surely got a minute to spare. #sprecher:kip #stimmung:lacht
}
-> kip_angebot

=== kip_angebot ===
+ ["Let's play."]
    ~ bullyKipFassung = ""
    -> kip_vor_partie
+ ["Give me time odds."]
    Two minutes for you? Don't need it anyway. I'll flag you regardless. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Vorgabe"
    -> kip_vor_partie
+ {bullyKipNiederlagen >= 2} ["Three minutes and two seconds a move?"]
    {not ambroseFehlt(): Ask him for three minutes and two seconds a move. Then the board counts, not the hand. #sprecher:ambrose #stimmung:nachdenklich}
    Three plus two? That's practically correspondence chess. Fine. #sprecher:kip #stimmung:lacht
    ~ bullyKipFassung = "Langsam"
    -> kip_vor_partie
+ ["Not now."]
    Sure. I'm here. So is the clock. #sprecher:kip #stimmung:lacht
    -> END

=== kip_vor_partie ===
// Ansage (ansagen.json, Merkmal abtausch): Stil „vereinfacher“, er tauscht, bis nur die Uhr zählt.
One minute. You need longer just to think. I'll trade everything off, then only the clock counts. #sprecher:kip #stimmung:lacht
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
{endeBullyKip == "zeit" or endeBullyKipVorgabe == "zeit" or endeBullyKipLangsam == "zeit":Flagged. That's a skill too.|Sixty seconds. That's all I need.} #sprecher:kip #stimmung:lacht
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
