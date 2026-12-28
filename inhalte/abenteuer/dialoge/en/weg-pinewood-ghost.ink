// Weg 10 vom Pinewood Camp nach Ghost Town: Karten „Canyonrand“ und „Staubstraße“ (Akt 4, Szene 97
// der Story-Bibel, Abschnitt 28 und 29; Landschaft L3 Echo Canyon).
//
// Stationen (W4): Kletterin Juniper mit Drei-Schach (Variante, noch ohne Technik: Juniper erklärt
// sie nur), Rätseltafel am Canyonrand (Runde wegPinewoodGhost.tafel, drei Aufgaben mit Schach).
// Einstiege wie in orte.json: juniper, zurueck_camp, tafel. Die Ankunft erzählt
// ghost-town-aussen.ankunft_zu_fuss.
//
// Variablen: wegPinewoodGhostTafelBestanden setzt die Hülle (R42), die übrigen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreDreischachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wegPinewoodGhostTafelBestanden = false
VAR juniperGetroffen = false
VAR varianteDreischachGelernt = false
VAR echoKarabinerGegeben = false
VAR ausgangWegPinewoodGhostDreischach = ""
VAR endeWegPinewoodGhostDreischach = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR spurPM6Gezaehlt = false
VAR seite11Gezaehlt = false
VAR finchBauerEGezaehlt = false

// ---------------------------------------------------------------- Juniper am Canyonrand

=== juniper ===
{not amplatz: -> juniper_unterwegs}
{juniperGetroffen:
    {~Three checks, three echoes. Then the game is over.|The rope holds. So does the board.|Beyond the dirt road lies Ghost Town. Nobody lives there, almost nobody.} #sprecher:juniper #stimmung:laechelt
    -> juniper_angebot
}
~ juniperGetroffen = true
{not varianteDreischachGelernt:
    ~ lehreDreischachOffen = true
}
~ varianteDreischachGelernt = true
On the canyon rim stands a woman in a climbing helmet, waving. She points down into the gorge. #sprecher:erzaehler
Juniper. We climbers play Three-Check here. #sprecher:juniper #stimmung:laechelt
Whoever gives check three times wins. #sprecher:juniper #stimmung:laechelt
With every check we shout out loud. When the third echo has died away, it's over. #sprecher:juniper #stimmung:laechelt
They call their moves to each other and wait for the echo before the next one moves. A strange, beautiful game. #sprecher:erzaehler #geraeusch:canyonrand
{not abschiedGesehen:
    But Ambrose has gone quiet. He is looking east, where the dirt road disappears. #sprecher:erzaehler
}
-> juniper_angebot

// Drei-Schach wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher erklärte Juniper nur).
=== juniper_angebot ===
A game? The board's down on the ledge, and the echo is free. #sprecher:juniper #stimmung:laechelt
+ [“Let's play.”]
    {lehreDreischachOffen: -> lehre_juniper}
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END
+ [“Another time.”]
    I'll hang around here a while longer. #sprecher:juniper #stimmung:lacht
    -> END

=== juniper_dreischach_danach ===
{lehrpartieGespielt: -> lehre_juniper_danach}
{ausgangWegPinewoodGhostDreischach:
- "sieg":
    Three echoes for you! They'll hear that all the way to Ghost Town. #sprecher:juniper #stimmung:froh
    {not echoKarabinerGegeben:
        ~ echoKarabinerGegeben = true
        Here, my old carabiner. Three notches, one for each echo. #sprecher:juniper #stimmung:froh
        ~ gibFund("echoKarabiner")
    }
    -> juniper_angebot
- "remis":
    No third echo, for either of us. The canyon is disappointed. #sprecher:juniper #stimmung:laechelt
    -> juniper_angebot
- else:
    {endeWegPinewoodGhostDreischach == "variante":My third echo. Your king was too exposed; every check echoes twice there.|Quiet already? It never even got to a third echo.} #sprecher:juniper #stimmung:lacht
    -> juniper_angebot
}
-> END

// ---------------------------------------------------------------- Rätseltafel und Rückweg

=== tafel ===
{wegPinewoodGhostTafelBestanden:
    On the board at the canyon rim, someone has written in chalk: “Solved. Echo!” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegPinewoodGhostTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
A board with three diagrams stands by the path above the canyon: “A check with consequences. Can you find it?” #sprecher:erzaehler
+ [Solve the puzzles]
    ~ beginneAufgaben("wegPinewoodGhost.tafel")
    -> END
+ [Move on]
    -> END

=== zurueck_camp ===
The path leads back into the forest, to Pinewood Camp. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR spurenPM = 0
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR ambroseSprichtWieder = false
VAR tankstelleGesehen = false
VAR ausgangWegPinewoodGhostZ1 = ""
VAR z1Fertig = false
VAR z1Gesehen = false
VAR gefundenSpurPM6 = false
VAR gefundenSeite11 = false
VAR gefundenFinchBauerE = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegPinewoodGhostTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Ereignis: Das Gespenst der Tankstelle (Dokument 15, 2.12)
// Akt 4. Draußen die verlassene Tankstelle, drinnen der Greifarm Z-1 (Innenraum wegPinewoodGhost.tankstelle).
// Buch und Bruch (begegnungen.json, wegPinewoodGhost.z1): Z-1 spielt die Hauptvariante des Italieners
// (Giuoco Pianissimo, 20 Halbzüge) in voller Stärke; weicht {held} ab, zittert der Arm und spielt auf Stufe 2.

=== ereignis_tankstelle ===
{tankstelleGesehen:
    The old gas station. A solar panel gleams on the roof, much too new for the sheet metal beneath it. #sprecher:erzaehler
    -> END
}
~ tankstelleGesehen = true
An abandoned gas station, the pumps covered in dust. A brand-new solar panel gleams on the roof. #sprecher:erzaehler
A sound comes from inside: clack. Pause – clack. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Die Quelle steht an der Tür; die Kinder vom Camp haben es hingeschrieben.
Chalked on the gas station door: “A ghost plays chess here at night. Do not disturb! The kids from Pinewood Camp.” #sprecher:erzaehler
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Ghosts don't play in gas stations. I should know. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== greifarm ===
{
- z1Fertig:
    Z-1 has set the pieces up again. Its little screen reads: “Next game?” #sprecher:erzaehler
    -> END
- ausgangWegPinewoodGhostZ1 != "" and ausgangWegPinewoodGhostZ1 != "abgebrochen": -> greifarm_ende
- z1Gesehen: -> greifarm_angebot
}
-> greifarm_start

=== greifarm_start ===
~ z1Gesehen = true
In front of a table with a board stands a robotic arm bearing the Perfect Move logo. A cable runs up to the solar panel. #sprecher:erzaehler
Letters glow on its base: “Prototype Z-1. Ready. White begins.” #sprecher:erzaehler
Below it a clock starts up: five minutes per side, three seconds per move. A machine doesn't like to wait. #sprecher:erzaehler
-> greifarm_angebot

=== greifarm_angebot ===
+ [Sit down at the table.]
    The arm twitches, then sets a pawn on e4. Clack. #sprecher:erzaehler
    ~ beginnePartie("wegPinewoodGhost.z1")
    -> END
+ [Better not.]
    The arm lowers again. The screen reads: “Waiting.” #sprecher:erzaehler
    -> END

=== greifarm_ende ===
{z1Fertig: -> END}
~ z1Fertig = true
The arm trembles as soon as the opening is over. Then a spare metal pawn drops out of its magazine and rolls to your feet. #sprecher:erzaehler
“Thank you for the game.” #sprecher:greifarm #stimmung:neutral
~ gibFund("bauerZ1")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        A sewing machine with ambition. Let it play; it has no one else. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Funde und Ansehen

=== spur_pm6 ===
{spurPM6Gezaehlt:
    The remains of a label are still stuck to the door. #sprecher:erzaehler
    -> END
}
A nameplate is stuck to the door: “Prototype Z-1, Perfect Move Test Lab. Do not remove.” It's already half peeled off. #sprecher:erzaehler
~ spurPM6Gezaehlt = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM6")
-> END

=== seite11 ===
{seite11Gezaehlt:
    Only dust lies in front of the gas pumps now. #sprecher:erzaehler
    -> END
}
In the dust in front of the gas pumps lies a loose page, barely oily and with a single chess diagram. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “White has developed everything. Black has counted pawns.” #sprecher:erzaehler #brett:fund.seite11
~ seite11Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite11")
-> END

=== finch_bauer_e ===
{finchBauerEGezaehlt:
    At the lookout there's only the tin finch sign now. #sprecher:erzaehler
    -> END
}
Next to the bench at the lookout hangs a little tin finch. Beneath it, between two stones, lies a white boxwood pawn. #sprecher:erzaehler
~ finchBauerEGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerE")
-> END

=== kletterwand ===
A climbing wall with two routes juts out over the edge. The holds are colorful, the ropes new. #sprecher:erzaehler
-> END

=== wagen ===
A car wreck, pale with sand. In the glove compartment lies a road map from 1989. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt juniper zu manchen Stunden
// woanders hin (Bank am Canyonrand);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== juniper_unterwegs ===
{
- tageszeit == "morgen":
    Juniper is standing on the dusty road between rubble and cacti, coiling her rope. #sprecher:erzaehler
    Mornings I walk to the canyon. At nine I'm at the rim. #sprecher:juniper #stimmung:lacht
- tageszeit == "tag":
    Juniper is standing by a stool in the gas station, downing a lemonade in one go. #sprecher:erzaehler
    Lunch. The rope's waiting at the canyon rim. #sprecher:juniper #stimmung:lacht
- else:
    Juniper sits on a bench at the canyon rim, the rope coiled beside her, gazing down into the gorge. #sprecher:erzaehler
    Quitting time for the rope. The echo keeps working. #sprecher:juniper #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_juniper ===
The first time, we climb with a rope. I've got you, and it doesn't count. #sprecher:juniper #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreDreischachOffen = false
    ~ beginneLehrpartie("wegPinewoodGhost.dreischach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreDreischachOffen = false
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END

=== lehre_juniper_danach ===
{lehrpartieAusgang:
- "sieg": You're up! And I hardly had to hold the rope. #sprecher:juniper #stimmung:froh
- "remis": A draw on the rope. Nobody fell. #sprecher:juniper #stimmung:laechelt
- "abgebrochen":
    ~ lehreDreischachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:juniper #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Back down already? Good. You don't have to go all the way up every time.|You slipped, but the rope holds. Watch your king. Every check counts.} #sprecher:juniper #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:juniper #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegPinewoodGhost.dreischach")
    -> END
+ [“Not now.”]
    -> END
