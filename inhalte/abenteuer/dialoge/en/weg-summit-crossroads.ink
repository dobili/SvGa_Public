// Weg 8 von Summit City nach Crossroads: Karten „Geysirbecken“ und „Prärie“ (Akt 4, Szene 92 der
// Story-Bibel, Abschnitt 29; Landschaften L4 Atomschach und L6 Entenschach, Weltbeschreibung 5.11).
//
// Stationen (W4): Rangerin Bell am Geysir (Atomschach; Buchbezug Kapitel 1, Zählen von
// Angreifern und Verteidigern), Sturmjäger Ray Castillo, Tomás' Onkel, im Sturmkeller
// (Entenschach), Rätseltafel „vorher zählen“ (Runde wegSummitCrossroads.tafel, Quest
// wegSummitCrossroads.tafelGeysir), Fund Bisonhaar, Bisons auf dem Steg.
// Einstiege wie in orte.json: bell, ray, zurueck_summit, tafel, fund_bisonhaar, bisons,
// sturmkeller. Die Ankunft in Crossroads erzählt crossroads-aussen.ankunft_zu_fuss.
//
// Varianten: Atomschach ist spielbar (wegSummitCrossroads.atomschach, seit 26.11.2026). Entenschach
// spielt Ray im Sturmkeller (Begegnung wegSummitCrossroads.entenschach, Variante „ente“, Quest
// wegSummitCrossroads.entenschach, Fund holzente; Auftrag des Hauptchats 26.11.2026).
// Variablen: wegSummitCrossroadsTafelBestanden setzt die Hülle (R42); die übrigen setzt diese
// Datei. Das Bisonhaar kommt über gibFund; Ink merkt es sich selbst (bisonhaarGefunden).

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehreEntenschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Plausibilität Nebenquests (11.12.2026): Ray sitzt abends und nachts am Geysir (Tagesablauf); der Sturm kommt einmal.
VAR arenaGesehen = false
VAR sturmErlebt = false
VAR tageszeit = "tag"
VAR held = "Du"
VAR buchseiten = 0
VAR finchFiguren = 0
VAR spurenPM = 0
VAR wegSummitCrossroadsTafelBestanden = false
VAR bellGetroffen = false
VAR rayCastilloGetroffen = false
VAR varianteAtomschachGelernt = false
// Aus cedar-creek-bibliothek.ink (27.12.2026): Dex hat es {held} schon in Akt 1 beigebracht.
VAR atomVonDex = false
VAR geysirSinterGegeben = false
VAR ausgangWegSummitCrossroadsAtomschach = ""
VAR endeWegSummitCrossroadsAtomschach = ""
VAR varianteEntenschachGelernt = false
VAR ausgangWegSummitCrossroadsEntenschach = ""
VAR holzenteGeschenkt = false
VAR bisonhaarGefunden = false
VAR bisonsGewartet = false
VAR wegSummitCrossroadsGeysirblitzBestanden = false
VAR geysirblitzGesehen = false
VAR geysirblitzBelohnt = false
VAR spurPM5Gefunden = false
VAR finchBauerDGefunden = false
VAR seite09Gefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bell stellt sich beim ersten Auftritt vor, wo immer der ist (Lektorat Akt 4, Frage 4).
VAR bellVorgestellt = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegSummitCrossroadsTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

// ---------------------------------------------------------------- Rangerin Bell und das Atomschach

=== bell ===
{not amplatz: -> bell_unterwegs}
{bellGetroffen: -> bell_alltag}
~ bellGetroffen = true
Between the steaming pools stands {bellVorgestellt:Bell|a ranger} in a wide-brimmed hat, checking her watch. #sprecher:erzaehler
{not bellVorgestellt:Bell. Ranger. }In six minutes the big geyser erupts. Until then: want to see something crazy? #sprecher:bell #stimmung:froh
~ bellVorgestellt = true
-> bell_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== bell_regel ===
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
Atomic Chess. Every capture sets off an explosion: the capturing piece and all pieces around the square fly off the board, your own too, only pawns don't. #sprecher:bell #stimmung:laechelt
So you count first. Who's attacking, who's defending, what goes up in the air with it. #sprecher:bell #stimmung:nachdenklich
->->

=== bell_regel_erstmals ===
{varianteAtomschachGelernt: -> bell_kennt}
-> bell_regel ->
{not abschiedGesehen:
    Whoever captures without counting goes up in the air. A lesson I'd have liked to learn sooner, around eighteen fifty-eight. #sprecher:ambrose #stimmung:lachtOhneSpott
    Count attackers and defenders, {held}. Here you just count a few squares further. #sprecher:ambrose #stimmung:laechelt
}
-> bell_angebot

=== bell_kennt ===
{atomVonDex:
    You already know Atomic Chess? From Dex in Cedar Creek? His grandma stood right here with a notebook and wrote down every explosion. #sprecher:bell #stimmung:lacht
    -> bell_angebot
}
You already know Atomic Chess? Then you've met Theo, the boy from Silicon Bay with the spreadsheet. His class was here in the spring. #sprecher:bell #stimmung:lacht
-> bell_angebot

=== bell_angebot ===
// Atomschach wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur eine Vertröstung).
Bell draws a board in the sinter with the toe of her boot. A bishop captures on e5, and she wipes half the center away with her foot. #sprecher:erzaehler
That's what it looks like. I brought the board from the station. One game before Old Patience comes? #sprecher:bell #stimmung:froh
+ [“Let's play.”]
    {lehreAtomschachOffen: -> lehre_bell}
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [“Another time.”]
    The geyser won't wait, but I will. #sprecher:bell #stimmung:laechelt
    -> END

=== bell_atomschach_danach ===
{lehrpartieGespielt: -> lehre_bell_danach}
{ausgangWegSummitCrossroadsAtomschach:
- "sieg":
    Boom! And my king is gone. You counted first, I saw that. #sprecher:bell #stimmung:lacht
    {not geysirSinterGegeben:
        ~ geysirSinterGegeben = true
        She presses a piece of white sinter into your hand. #sprecher:erzaehler
        That's from the edge of the pool. Still warm. For you. #sprecher:bell #stimmung:froh
        ~ gibFund("geysirSinter")
    }
    -> bell_nochmal
- "remis":
    A draw. Old Patience too: today she's erupting halfway, twice. #sprecher:bell #stimmung:laechelt
    -> bell_nochmal
- else:
    {endeWegSummitCrossroadsAtomschach == "variante":Your king stood next to the wrong square. One capture, and everything blows up.|My game this time, and no king went flying.} #sprecher:bell #stimmung:lacht
    -> bell_nochmal
}
-> END

=== bell_nochmal ===
Another one? #sprecher:bell #stimmung:froh
+ [“Another one.”]
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [“Later.”]
    I'm here till evening. #sprecher:bell #stimmung:laechelt
    -> END

=== bell_alltag ===
{~The geyser keeps to the clock. I set mine by it.|Stay on the boardwalks. The ground here is thin as a promise.|The bison belong here. We're just visiting.} #sprecher:bell #stimmung:laechelt
+ [“A game of Atomic Chess?”]
    {lehreAtomschachOffen: -> lehre_bell}
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [“Explain Atomic Chess to me again.”]
    -> bell_regel ->
    -> END
+ [“See you, Bell.”]
    -> END

// ---------------------------------------------------------------- Ray Castillo und das Entenschach

=== ray ===
{not amplatz: -> ray_unterwegs}
{rayCastilloGetroffen: -> ray_alltag}
~ rayCastilloGetroffen = true
At the edge of the wheat fields stands a dented car full of antennas. A man looks through binoculars toward the horizon. #sprecher:erzaehler
Ray Castillo. Storm chaser. #sprecher:rayCastillo #stimmung:laechelt
Something's brewing back there. #sprecher:rayCastillo #stimmung:laechelt
Castillo? That's the name of Mira and Tomás in Desert Springs, too. #sprecher:erzaehler
You ask him about it. #sprecher:erzaehler
You know my niece and nephew? Then you're the reason Mira talks about nothing but sacrifices on the phone. #sprecher:rayCastillo #stimmung:lacht
When the storm comes, we go down to the cellar. And in the cellar we play Duck Chess. #sprecher:rayCastillo #stimmung:lacht
-> ray_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== ray_regel ===
{not varianteEntenschachGelernt:
    ~ lehreEntenschachOffen = true
}
~ varianteEntenschachGelernt = true
After every move you put a duck on an empty square. The duck belongs to nobody. #sprecher:rayCastillo #stimmung:laechelt
Nobody can pass through it, nobody can capture it. #sprecher:rayCastillo #stimmung:laechelt
We call it the Twister. It always stands exactly where you wanted to go. #sprecher:rayCastillo #stimmung:lacht
->->

=== ray_regel_erstmals ===
-> ray_regel ->
{not abschiedGesehen:
    A piece that only stands in the way. I've known people like that. #sprecher:ambrose #stimmung:laechelt
    Put the duck where he wanted to go. Then he has two opponents, you and the storm. #sprecher:ambrose #stimmung:laechelt
}
-> ray_angebot

=== ray_angebot ===
{sturmErlebt:The wind still hasn't let up. Another one down in the cellar?|The sky's turning green. Into the cellar!} #sprecher:rayCastillo #stimmung:lacht
~ sturmErlebt = true
+ [“Let's play with the Twister.”]
    Downstairs: a table, a board and a wooden duck. Above you the wind howls. #sprecher:erzaehler
    {lehreEntenschachOffen: -> lehre_ray}
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [“Not now.”]
    The next storm's sure to come. Then we'll sit downstairs again. #sprecher:rayCastillo #stimmung:laechelt
    -> END

=== ray_alltag ===
{~See that cloud there? That one's harmless, the one next to it isn't.|Say hi to Mira for me. And tell Tomás to fix my car.|A storm is like an attack. You see it coming if you look.} #sprecher:rayCastillo #stimmung:laechelt
+ [“A game in the cellar?”]
    -> ray_angebot
+ [“Explain Duck Chess to me again.”]
    -> ray_regel ->
    -> ray_angebot
+ [“See you, Ray.”]
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== ray_danach ===
{lehrpartieGespielt: -> lehre_ray_danach}
{ausgangWegSummitCrossroadsEntenschach:
- "sieg":
    You placed the Twister better than I did. Not everyone manages that. #sprecher:rayCastillo #stimmung:froh
    -> holzente
- "remis":
    A draw. The storm couldn't make up its mind, and neither could we. #sprecher:rayCastillo #stimmung:laechelt
    -> holzente
- else:
    The duck stood exactly where you wanted to go. Told you so. #sprecher:rayCastillo #stimmung:lacht
    -> nochmal
}

= holzente
{holzenteGeschenkt: -> nochmal}
~ holzenteGeschenkt = true
Ray presses the wooden duck into your hand. #sprecher:erzaehler
It's survived three tornadoes. Take it. I'll carve myself a new one. #sprecher:rayCastillo #stimmung:laechelt
~ gibFund("holzente")
-> nochmal

= nochmal
Another one? The wind won't die down that fast. #sprecher:rayCastillo #stimmung:laechelt
+ [“Once more.”]
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegSummitCrossroadsTafelBestanden:
    The board at the boardwalk says: “Solved. Count first, then capture.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegSummitCrossroadsTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
A rangers' board hangs on the wooden boardwalk: “Count first. Three positions before the geyser comes.” #sprecher:erzaehler
{not abschiedGesehen:
    The rangers ask what I asked you in the attic. You don't need me for that anymore. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Solve the puzzles]
    ~ beginneAufgaben("wegSummitCrossroads.tafel")
    -> END
+ [Walk on]
    -> END

// ---------------------------------------------------------------- Bisons und Fund

=== bisons ===
{bisonsGewartet:
    The bison are grazing next to the boardwalk now. One lifts its head and keeps chewing. #sprecher:erzaehler
    -> END
}
Three bison stand in the middle of the boardwalk. They look at you. #sprecher:erzaehler
They don't move. #sprecher:erzaehler
+ [Wait]
    ~ bisonsGewartet = true
    You wait. Nobody honks. #sprecher:erzaehler #geraeusch:praerie
    {not arenaGesehen and not abschiedGesehen:Juno draws a bison in the journal, with glitter. #sprecher:erzaehler}
    After forty minutes the bison trot aside. #sprecher:erzaehler
    {not abschiedGesehen:
        Patience. The heaviest piece on any board. #sprecher:ambrose #stimmung:nachdenklich
    }
    -> END
+ [Sneak past carefully]
    The biggest bison snorts. You change your mind. #sprecher:erzaehler
    -> END

=== fund_bisonhaar ===
{bisonhaarGefunden:
    Only steam hangs at the fence now. #sprecher:erzaehler
    -> END
}
~ bisonhaarGefunden = true
A thick tuft of brown fur hangs on the fence. #sprecher:erzaehler
{not abschiedGesehen:
    An animal that gets out of nobody's way. That's what I call bearing. #sprecher:ambrose #stimmung:laechelt
}
~ gibFund("bisonhaar")
-> END

// ---------------------------------------------------------------- Sturmkeller und Wege

=== sturmkeller ===
{varianteEntenschachGelernt:
    {tageszeit == "abend" or tageszeit == "nacht":
        The storm cellar hatch is open. It's dark downstairs, the cellar is empty. In the evenings people play over by the geyser. #sprecher:erzaehler
        -> END
    }
    The storm cellar hatch is open. Downstairs: a table, a board and a wooden duck. #sprecher:erzaehler
    + [Climb down and play with Ray]
        -> ray_angebot
    + [Walk on]
        -> END
- else:
    A cellar hatch in the middle of the prairie. Painted on it: “In a storm, in here. Ray.” #sprecher:erzaehler
    -> END
}

=== zurueck_summit ===
The boardwalk leads back, uphill to Summit City. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Ereignis: Der Geysirblitz
// Runde 6 (Dokument 15, 2.10): Bell und die Schulklasse aus Summit City lösen Aufgaben, bis Old
// Patience ausbricht. Bis die Uhr als Geysir gebaut ist, eine Aufgabenrunde mit sechs Endspielen
// (Kapitel 9). Quest wegSummitCrossroads.geysirblitz; Lohn Fund rangerabzeichen.

=== ereignis_geysirblitz ===
{geysirblitzBelohnt: -> geysirblitz_danach}
{wegSummitCrossroadsGeysirblitzBestanden: -> geysirblitz_ende}
{geysirblitzGesehen: -> geysirblitz_angebot}
{tageszeit == "abend" or tageszeit == "nacht":
    The benches on the platform are empty. The summer school class comes back tomorrow morning. #sprecher:erzaehler
    -> END
}
~ geysirblitzGesehen = true
// Plausibilität Nebenquests (11.12.2026): Auf den Bänken sitzt niemand; die Klasse ist bei Lehrerin und Bus (Statisten weiter oben).
On the platform at the big geyser, boards lie on the empty benches; the summer school class is gathering around its teacher. A ranger stands in front of them with a watch. #sprecher:erzaehler
{not bellVorgestellt:
    ~ bellVorgestellt = true
    I'm Bell, the ranger here. You're just in time. #sprecher:bell #stimmung:froh
}
Geyser blitz! Old Patience erupts every nine minutes. #sprecher:bell #stimmung:froh
Until then you solve as many puzzles as you can. #sprecher:bell #stimmung:froh
-> geysirblitz_angebot

=== geysirblitz_angebot ===
Six endgames. Whoever's done before the water comes gets my badge – are you in? #sprecher:bell #stimmung:laechelt
{not abschiedGesehen:
    In the endgame every tempo counts, {held}, and here nature is counting too. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“I'm in.”]
    ~ beginneAufgaben("wegSummitCrossroads.geysirblitz")
    -> END
+ [“Not now.”]
    Old Patience waits for nobody. But she comes back. #sprecher:bell #stimmung:laechelt
    -> END

=== geysirblitz_ende ===
~ geysirblitzBelohnt = true
Behind you something hisses, then a white column rises into the sky. Bell cheers like a kid. #sprecher:erzaehler
Done before the water. Not many manage that. #sprecher:bell #stimmung:froh
Bell pins a brass badge on your jacket. #sprecher:erzaehler
~ gibFund("rangerabzeichen")
-> END

=== geysirblitz_danach ===
{~The class wanted to know if you're coming back next year.|Old Patience is punctual. More punctual than any bus.|There's a permit application on the info board. Read it if you want to get angry.} #sprecher:bell #stimmung:laechelt
-> END

=== geysir_ausbruch ===
{~The ground trembles, then Old Patience shoots a white column into the sky. Drops rain down on the boardwalks.|Old Patience is quiet. Only a thin thread of steam rises.|The pool around the geyser is bubbling. Any moment now.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstellen im Geysirbecken

=== spur_pm5 ===
{spurPM5Gefunden:
    The application is still on the info board. Someone has drawn a bison next to it. #sprecher:erzaehler
    -> END
}
On the info board of the ranger hut hangs an application with the Perfect Move logo: “Cooling for Summit data center. Withdrawal of geyser water.” Across it, in red letters: “Denied.” #sprecher:erzaehler
{not bellVorgestellt:
    ~ bellVorgestellt = true
    A ranger in a wide-brimmed hat stops next to you. Her name tag says “Bell.” #sprecher:erzaehler
}
Over my dead body. And over the bison's. #sprecher:bell #stimmung:bitter
{not abschiedGesehen:
    Anyone who wants to cool calculating machines with geysers needs a great many of them. #sprecher:ambrose #stimmung:laechelt
}
~ spurPM5Gefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM5")
-> END

=== finch_bauer_d ===
{finchBauerDGefunden:
    Only warm sinter lies under the boardwalk now. #sprecher:erzaehler
    -> END
}
A chalk finch is drawn on the post of the boardwalk. Below it, in the shadow of the planks, lies a white boxwood pawn. #sprecher:erzaehler
A square is burned into the underside of its base. #sprecher:erzaehler
~ finchBauerDGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerD")
-> END

// ---------------------------------------------------------------- Prärie: Sturmkeller und Windrad

=== seite09 ===
{seite09Gefunden:
    This is where the page lay. The wind left nothing behind. #sprecher:erzaehler
    -> END
}
A loose sheet has caught on the storm cellar hatch. A position is drawn on it. #sprecher:erzaehler
{not abschiedGesehen:
    The storm carries everything somewhere. Even positions. #sprecher:ambrose #stimmung:nachdenklich
}
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “Rook endings are always drawn.” Someone else has added “almost.” #sprecher:erzaehler #brett:fund.seite09
~ seite09Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite09")
-> END

=== windrad ===
{~The windmill squeaks with every turn, like an old door.|The windmill stands still. Ray says that means the storm is coming.|Under the windmill stands a bucket full of water, freshly pumped.} #sprecher:erzaehler
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== geysirblitz_rueckmeldung ===
{wegSummitCrossroadsGeysirblitzBestanden: -> ereignis_geysirblitz}
The water was faster. No badge this time. #sprecher:bell #stimmung:laechelt
The next eruption's sure to come. Then we'll try again. #sprecher:bell #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ray zu manchen Stunden
// woanders hin (Bank an der Infotafel am Geysirbecken);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ray_unterwegs ===
{
- tageszeit == "tag":
    Ray Castillo is standing by the scarecrow at the cornfield, eating a sandwich, eyes on the sky. #sprecher:erzaehler
    Lunch. The storm won't wait, but it takes its time. #sprecher:rayCastillo #stimmung:laechelt
- else:
    Ray Castillo sits on a bench by the info board, binoculars around his neck, watching the steam over the pool. #sprecher:erzaehler
    The horizon isn't going anywhere. I'll look again later. #sprecher:rayCastillo #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== bell_unterwegs ===
{
- tageszeit == "tag":
    {bellVorgestellt:Bell|A ranger in a wide-brimmed hat} is standing in the grass at the edge of the prairie, eating a sandwich, a watch in her other hand. #sprecher:erzaehler
    Lunch. It's quiet out here, no geyser hissing. At one I'm back at the pools. #sprecher:bell #stimmung:froh
- else:
    {bellVorgestellt:Bell|A ranger in a wide-brimmed hat} is standing at the ranger hut, writing something in a notebook. #sprecher:erzaehler
    Logging eruptions, every day. In the daytime I'm by the big pools. #sprecher:bell #stimmung:froh
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_bell ===
The first tour is always a guided one. I'll make sure you don't get burned, and it doesn't count. #sprecher:bell #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("wegSummitCrossroads.atomschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END

=== lehre_bell_danach ===
{lehrpartieAusgang:
- "sieg": Tour over, all visitors in one piece. #sprecher:bell #stimmung:froh
- "remis": A draw. The geyser's disappointed, I'm not. #sprecher:bell #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:bell #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Tour cut short. That's allowed. The geyser will go off again later.|You slipped off the boardwalk. Before you capture, count what blows up with it.} #sprecher:bell #stimmung:nachdenklich
}
And now a real one? #sprecher:bell #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegSummitCrossroads.atomschach")
    -> END
+ [“Not now.”]
    -> END

=== lehre_ray ===
The first time, it's only a breeze. I'll play whichever way the wind blows, and it doesn't count. #sprecher:rayCastillo #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreEntenschachOffen = false
    ~ beginneLehrpartie("wegSummitCrossroads.entenschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreEntenschachOffen = false
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END

=== lehre_ray_danach ===
{lehrpartieAusgang:
- "sieg": You made it through! You parked the duck well. #sprecher:rayCastillo #stimmung:froh
- "remis": A draw. The duck is satisfied. #sprecher:rayCastillo #stimmung:laechelt
- "abgebrochen":
    ~ lehreEntenschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:rayCastillo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Back to the cellar already? In this little breeze? All right then.|The breeze blew you over. Put the duck where I want to go.} #sprecher:rayCastillo #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:rayCastillo #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegSummitCrossroads.entenschach")
    -> END
+ [“Not now.”]
    -> END
