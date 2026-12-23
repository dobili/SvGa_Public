// Nebenort N7 Goldmine bei Ghost Town (Akt 4, Sperre S11): Stollen mit Kammer der Bergleute, Lore und Goldader.
// Nebenquests goldmine.letzteSchicht (Logbuch von 1866) und goldmine.lorenendspiel (Turmendspiele),
// beide klein. Lichtkreis der Laterne und Tönung kommen von mittel-2.

// >>> Runde 6 (mittel-4)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR hatLaterne = false
VAR grabGesehen = false
VAR goldmineOffen = false
VAR logbuchGefunden = false
VAR lorenBestanden = false
VAR goldaderGefunden = false
VAR ambroseSprichtWieder = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR lorenVersucht = false

// Sperre S11: Laterne und Pruitts Geschichte (nach dem Grab). Der Dialog setzt goldmineOffen, die Hülle
// prüft danach `wenn` am Übergang goldmine in Ghost Town.
=== eingang ===
{
- hatLaterne and grabGesehen: -> eingang_offen
- not grabGesehen:
    The mine entrance is boarded up. A plank reads: “No trespassing. Pruitt.” #sprecher:erzaehler
- else:
    Behind the boards it is pitch dark. Nobody goes in here without a light. #sprecher:erzaehler
}
-> END

// Auftragslogik (1.12.2026): Die Quest goldmine.letzteSchicht beginnt hier, nicht in „eingang“ (das
// läuft auch vor dem vernagelten Stollen). Vorher verlangte sie ein Logbuch, von dem niemand sprach.
=== eingang_offen ===
~ goldmineOffen = true
The boards in front of the mine entrance are only leaning there now. You push them aside. The lantern throws a circle of light onto the rock. #sprecher:erzaehler
// Plausibilität (11.12.2026): Pruitt hat die Bretter für euch gelockert, weil ihr am Grab nach dem Fremden gefragt habt;
// der Zettel sagt, warum im Grubenlogbuch etwas über ihn steht.
{not logbuchGefunden: A note in Pruitt's handwriting is tucked into the first beam: “For the ones with the lantern. Gideon kept the shift log, and he wrote your stranger into it too. It’s in the chamber at the back. No farther than the chamber! You can keep the old miner’s lamp. Pruitt.” #sprecher:erzaehler}
-> END

=== logbuch ===
{logbuchGefunden:
    The table drawer is still stuck open. It's empty. #sprecher:erzaehler
    -> END
}
-> logbuch_gefunden

=== logbuch_gefunden ===
~ logbuchGefunden = true
The table drawer sticks, then it gives. Inside lies a logbook, its pages warped by water. The last entry is from 1866. #sprecher:erzaehler
“February 1866. Gideon the blacksmith fetches two candles for the sick stranger above the store. Says he is still writing a letter.” #sprecher:erzaehler
~ gibFund("logbuch1866")
Behind it an old miner's lamp is stowed away. #sprecher:erzaehler
~ gibFund("grubenlampe1866")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        By candlelight. I remember the smell of wax. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

=== lore ===
{lorenBestanden:
    The mine cart stands back on its track. Under the chalk marks, in Pruitt's hand: rook behind the passed pawn. #sprecher:erzaehler
    -> END
}
{lorenVersucht:
    The mine cart still sits crooked on the track. You've smudged a few chalk marks, but the endgames aren't solved. #sprecher:erzaehler
- else:
    // Plausibilität Nebenquests (11.12.2026): Die Kreidestriche stammen aus Pruitts Jahren als Goldsucher; den Satz liest man darunter.
    A mine cart on the track. On the sleepers, chalk marks from Mr. Pruitt's years as a prospector: lots of little endgames. #sprecher:erzaehler
}
+ [Solve the endgames.]
    ~ beginneAufgaben("goldmine.loren")
    -> END
+ [Move on.]
    -> END

=== goldader ===
{goldaderGefunden:
    The gold vein glitters in the lantern light. It has nothing more to give. #sprecher:erzaehler
    -> END
}
~ goldaderGefunden = true
// Plausibilität Nebenquests (11.12.2026): Pruitt hat dreißig Jahre gesucht; das Korn hat er selbst für die Laternenträger hingelegt.
A thin gold vein glitters in the rock face. Below it a gold nugget lies on a slip of paper: “My first and only, after thirty years. For you. P.” #sprecher:erzaehler
~ gibFund("goldkorn")
-> END
// <<< Runde 6 (mittel-4)
