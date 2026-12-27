// Nebenschauplatz Bayou (Akt 4, Rückkehr in den Süden, Story-Bibel Abschnitt 28; Landschaft L5
// Nebelschach). Karte „Bootssteg im Bayou“, erreichbar von Port Delacroix nach der Eröffnung des
// Musikhauses.
//
// Luftbootführer Theron erklärt Nebelschach und spielt es mit dir (Begegnung bayou.nebelschach,
// Variante „nebel“, eigene Bot-Logik in app/src/abenteuer/varianten; Quest bayou.nebelschach, Fund
// nebelhorn; Auftrag des Hauptchats 26.11.2026, vorher nur erzählt). Einstiege wie in orte.json: theron,
// zurueck_delacroix, nebel; seit Runde 6 auch pepe, ereignis_hausboot, luftboot,
// sperre_hochwasser, seite05 und finch_bauer_c (Dokument 15, 2.6: die Kiste im Hausboot).
// ausgangBayouHausboot und ausgangBayouNebelschach setzt die Hülle (R42), alle anderen Variablen
// diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreNebelschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Plausibilität Nebenquests (11.12.2026): Nebel nur morgens (Theron: „Morgens, wenn der Nebel liegt“); die App setzt tageszeit.
VAR tageszeit = "tag"
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR hatGummistiefel = false
VAR theronGetroffen = false
VAR varianteNebelschachGelernt = false
VAR ausgangBayouNebelschach = ""
VAR nebelhornGeschenkt = false
VAR bayouNebelGesehen = false
VAR pepeGetroffen = false
VAR hausbootFormularGesehen = false
VAR ausgangBayouHausboot = ""
VAR hausbootErledigt = false
VAR angesehenLuftboot = false
VAR hochwasserGesehen = false
VAR seite05Gefunden = false
VAR finchBauerCGefunden = false
VAR buchseiten = 0
VAR finchFiguren = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false

=== theron ===
{not amplatz: -> theron_unterwegs}
{theronGetroffen: -> theron_alltag}
~ theronGetroffen = true
A flat airboat with a giant propeller is tied up at the dock. A man with flying goggles on his forehead waves. #sprecher:erzaehler
Theron. I take folks through the bayou. #sprecher:theron #stimmung:laechelt
In the mornings, when the fog is down, we play Fog Chess. #sprecher:theron #stimmung:laechelt
-> theron_regel ->
{not abschiedGesehen:
    Just like life: you never see the whole board. But you move anyway. #sprecher:ambrose #stimmung:friedlich
    Remember where his pieces last stood. In the fog, your memory plays too. #sprecher:ambrose #stimmung:nachdenklich
}
-> theron_angebot

// Die Regel allein (als Tunnel), auch zum Nachfragen.
=== theron_regel ===
{not varianteNebelschachGelernt:
    ~ lehreNebelschachOffen = true
}
~ varianteNebelschachGelernt = true
You only see the squares your pieces can reach. The fog swallows the rest. #sprecher:theron #stimmung:neutral
There's no check, because half the time you can't even see the attacker. Whoever captures the king wins. #sprecher:theron #stimmung:laechelt
->->

=== theron_angebot ===
{tageszeit == "morgen":The fog's still down. One game before it lifts?|The fog's gone. Doesn't matter: I'll only tell you what your pieces can see. One game?} #sprecher:theron #stimmung:laechelt
+ [“Let's play in the fog.”]
    {lehreNebelschachOffen: -> lehre_theron}
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [“Explain it to me again.”]
    -> theron_regel ->
    -> theron_angebot
+ [“Not now.”]
    The fog comes back every morning. So do I. #sprecher:theron #stimmung:laechelt
    -> END

=== theron_alltag ===
{~In the fog you only see where your pieces can go. The rest is patience.|That alligator over there is Bernard. He doesn't play.|Rush in the fog and you'll run aground on a sandbar.} #sprecher:theron #stimmung:laechelt
-> theron_angebot

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== nebel_danach ===
{lehrpartieGespielt: -> lehre_theron_danach}
{ausgangBayouNebelschach:
- "sieg":
    The fog lifts, and there's your move, right where I didn't see it. Well played. #sprecher:theron #stimmung:froh
    -> nebelhorn
- "remis":
    A draw. In the fog that's almost a win for both of us. #sprecher:theron #stimmung:laechelt
    -> nebelhorn
- else:
    My king was behind the reeds the whole time. You never saw him. #sprecher:theron #stimmung:lacht
    -> nochmal
}

= nebelhorn
{nebelhornGeschenkt: -> nochmal}
~ nebelhornGeschenkt = true
// Plausibilität (11.12.2026): Theron hat ein neues Horn; das alte gibt er nach der Nebelpartie her.
He hands you a dented horn from the airboat. #sprecher:erzaehler
The old one. There's been a new one on the boat since summer, this one sounds off. Anyone who plays in the fog like you should have one. #sprecher:theron #stimmung:laechelt
In the fog you call instead of looking. Then the others answer, and you know where they are. #sprecher:theron #stimmung:laechelt
~ gibFund("nebelhorn")
-> nochmal

= nochmal
Another game? {tageszeit == "morgen":The fog will hang around a while yet.|We'll imagine the fog again.} #sprecher:theron #stimmung:laechelt
+ [“One more.”]
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [“Not now.”]
    -> END

=== nebel ===
{bayouNebelGesehen:
    The fog has lifted. The water glitters between the cypresses. #sprecher:erzaehler
    -> END
}
~ bayouNebelGesehen = true
{tageszeit == "morgen":Thick fog lies over the water. Somewhere something splashes, somewhere a bird calls.|Shreds of the morning fog still hang between the cypresses. Somewhere something splashes, somewhere a bird calls.} #sprecher:erzaehler
{tageszeit == "morgen":You can barely see three boat lengths. That's roughly what Fog Chess feels like.|In the mornings, they say here, you can barely see three boat lengths. That's roughly what Fog Chess feels like.} #sprecher:erzaehler
-> END

=== zurueck_delacroix ===
The airboat takes you back to the quay at Port Delacroix. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Die Kiste im Hausboot (Runde 6)
// Dokument 15, 2.6. Pépé Thibodeaux will alte Partieformulare aus dem Café des Exilés verbrennen.
// Auf einem steht Ambroses Handschrift; {held} spielt die Stellung nach dem 20. Zug weiter, mit
// Ambroses Seite (Begegnung bayou.hausboot).

=== pepe ===
{not amplatz: -> pepe_unterwegs}
{
- hausbootErledigt: -> pepe_danach
- ausgangBayouHausboot != "" and ausgangBayouHausboot != "abgebrochen": -> pepe_nach_partie
- hausbootFormularGesehen: -> pepe_angebot
- not pepeGetroffen: -> pepe_erstes
- else: -> pepe_kiste
}

=== pepe_erstes ===
~ pepeGetroffen = true
By the houseboat an old man stands next to a dented tin box. He's holding a match. #sprecher:erzaehler
Thibodeaux. Everybody calls me Pépé. #sprecher:pepe #stimmung:bitter
The box goes in the fire tonight. Nobody reads this stuff anymore. #sprecher:pepe #stimmung:bitter
-> pepe_kiste

=== pepe_kiste ===
Score sheets from the Café des Exilés, 1852. My great-grandfather poured coffee there. Go on, have a look before they burn. #sprecher:pepe #stimmung:laechelt
+ [Leaf through the score sheets]
    -> pepe_formular
+ [“Please don't burn them.”]
    Then tell me what they're good for. Have a look first. #sprecher:pepe #stimmung:neutral
    -> END

=== pepe_formular ===
~ hausbootFormularGesehen = true
Yellowed sheets, neatly written in columns. Your eye catches on one: the same slanted handwriting as the notes in the board. #sprecher:erzaehler
{abschiedGesehen:
    It's Ambrose's handwriting. A game against a dockworker. #sprecher:erzaehler
    He never told you about it. #sprecher:erzaehler
- else:
    Wait. Show me that sheet. #sprecher:ambrose #stimmung:fern
    That's my handwriting. I lost to a dockworker, back then. #sprecher:ambrose #stimmung:fern
    I never told anyone. #sprecher:ambrose #stimmung:fern
}
After move 20 the score sheet stops. Nobody wrote down the rest, and it's White to move. #sprecher:erzaehler
-> pepe_angebot

=== pepe_angebot ===
+ [Play on from the position on Ambrose's side]
    Go on, then. I want to see if the old stuff is still worth anything. #sprecher:pepe #stimmung:laechelt
    ~ beginnePartie("bayou.hausboot")
    -> END
+ [“Not now.”]
    The box can wait. So can the match. #sprecher:pepe #stimmung:laechelt
    -> END

=== pepe_nach_partie ===
~ hausbootErledigt = true
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr; dann erzählt die Szene.
{
- abschiedGesehen and ausgangBayouHausboot == "sieg": White wins. You'd have loved to show him. #sprecher:erzaehler
- abschiedGesehen and ausgangBayouHausboot == "remis": A draw. He'd probably have signed for that back then. #sprecher:erzaehler
- abschiedGesehen: Lost. Still, it was good to finish his game. #sprecher:erzaehler
- ausgangBayouHausboot == "sieg": Not this time. Not this time! #sprecher:ambrose #stimmung:froh
- ausgangBayouHausboot == "remis": A draw. I'd have signed for that back then. #sprecher:ambrose #stimmung:laechelt
- else: Lost again. And you know what? #sprecher:ambrose #stimmung:laechelt
It's still lovely to have played it once more. #sprecher:ambrose #stimmung:laechelt
}
Pépé puts the match back in the box. #sprecher:erzaehler
Fine. Then nothing burns today. #sprecher:pepe #stimmung:laechelt
I'll take the pages to the music hall, that's where they belong. You keep that one. #sprecher:pepe #stimmung:laechelt
~ gibFund("formularCafeDesExiles")
-> END

=== pepe_danach ===
{~The pages are in the music hall now, nice and dry. Henri reads one every evening.|My great-grandfather would've bought you a coffee. All I've got is water, but plenty of it.|Hear the frogs? They play too, just without a board.} #sprecher:pepe #stimmung:laechelt
-> END

=== ereignis_hausboot ===
{hausbootErledigt:
    The houseboat rocks gently. The tin box is empty. #sprecher:erzaehler
    -> END
}
At the end of the dock lies a houseboat. A lantern is burning{tageszeit == "morgen" or tageszeit == "tag":, even though it's daytime}. #sprecher:erzaehler
-> pepe

// ---------------------------------------------------------------- Ansehen und Sperre S8

=== luftboot ===
{angesehenLuftboot:
    Theron's airboat rocks at the dock. The propeller is still. #sprecher:erzaehler
    -> END
}
~ angesehenLuftboot = true
A flat boat with a propeller as big as a barn door. On the bench lies a chessboard with a stone on it, against the wind. #sprecher:erzaehler
-> END

=== sperre_hochwasser ===
// Nur beim ersten Mal ein Satz; danach geht der Held ohne Unterbrechung durch.
{hochwasserGesehen: -> END}
~ hochwasserGesehen = true
// Lektorat 1.12.2026: Den Bayou erreicht man im Sommer auch ohne Gummistiefel.
The water stands ankle-deep over the planks. {hatGummistiefel:In rubber boots you can make it, slowly.|It's warm. You take off your shoes and go barefoot, slowly.} #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstränge (Dokument 15, Abschnitt 1)

=== seite05 ===
{seite05Gefunden:
    There's only moss on the bank now. #sprecher:erzaehler
    -> END
}
A sheet of paper is stuck to a root on the bank. A loose page with a single chess diagram. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “Two pawns one behind the other on the c-file?” #sprecher:erzaehler #brett:fund.seite05
~ seite05Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite05")
-> END

=== finch_bauer_c ===
{finchBauerCGefunden:
    The fish trap is empty except for mud. #sprecher:erzaehler
    -> END
}
A little tin finch hangs from the fish trap at the dock. Stuck between the meshes is a white boxwood pawn. #sprecher:erzaehler
~ finchBauerCGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerC")
{abschiedGesehen:
    A square is burned into the base of the pawn. #sprecher:erzaehler
- else:
    A square is burned into the base of the pawn. Who hides chess pieces in fish traps? #sprecher:ambrose #stimmung:ueberrascht
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== theron_unterwegs ===
{
- tageszeit == "tag":
    {theronGetroffen:Theron|A man with flying goggles on his forehead} is standing at the table in the crawfish shack, peeling crawfish. #sprecher:erzaehler
    Lunch. Peeling crawfish is like Fog Chess: you feel more than you see. #sprecher:theron #stimmung:laechelt
- else:
    {theronGetroffen:Theron|A man with flying goggles on his forehead} is standing at the far end of the dock, watching the evening mist. #sprecher:erzaehler
    The propeller's asleep. Tomorrow morning in the fog again. #sprecher:theron #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pepe_unterwegs ===
{
- tageszeit == "morgen":
    {pepeGetroffen:Pépé|An old man} is standing by the rowboat, tipping rainwater out of a tin can. #sprecher:erzaehler
    This boat's leaked for forty years. So have I. Later at the houseboat. #sprecher:pepe #stimmung:bitter
- else:
    {pepeGetroffen:Pépé|An old man} is standing in the crawfish shack eating cornbread out of his hand. #sprecher:erzaehler
    Lunch. Then back to the houseboat. #sprecher:pepe #stimmung:bitter
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_theron ===
The first game is a test ride. I'll steer with one eye closed, and it doesn't count. #sprecher:theron #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreNebelschachOffen = false
    ~ beginneLehrpartie("bayou.nebelschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreNebelschachOffen = false
    ~ beginnePartie("bayou.nebelschach")
    -> END

=== lehre_theron_danach ===
{lehrpartieAusgang:
- "sieg": You made it through. Now you know what it's like to steer in the fog. #sprecher:theron #stimmung:froh
- "remis": A draw. Nobody ran aground. #sprecher:theron #stimmung:laechelt
- "abgebrochen":
    ~ lehreNebelschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:theron #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Turned back? No problem. The bayou isn't going anywhere.|There was someone in the reeds after all. Keep an eye on where your king can be hit from.} #sprecher:theron #stimmung:nachdenklich
}
And now a real one? #sprecher:theron #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("bayou.nebelschach")
    -> END
+ [“Not now.”]
    -> END
