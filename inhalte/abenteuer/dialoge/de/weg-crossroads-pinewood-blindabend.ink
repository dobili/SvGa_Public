// Blindschach-Abend bei Greta an der Hütte (Akt 4, Weg Crossroads–Pinewood; Wunsch des Autors
// 14.12.2026): Blindschach soll mehrere verschieden starke Gegner haben, nicht nur Ambrose, und
// nach seinem Abschied spielbar bleiben. An jedem zweiten Abend (Dialogvariable spieleabendTag,
// gerade Spieltage, App) sitzen Gretas Freunde am Feuer vor der Hütte; Greta wartet sonst mit der
// Wahl „bis zum Spieleabend warten“ (weg-crossroads-pinewood.ink, greta_angebot).
//
// Stärke um die Stärke des Spielers (gegner.json, staerke „aktuell“ mit Versatz), blind schwerer
// als offen, deshalb nach unten verschoben wie bei den Märchenvarianten:
// Pip −400, Wendell −200, Marisol −50, Elias +50, Greta +150 (die Stärkste).
// Figuren: Pip Calder (11, Tochter des Rangers, tagsüber am Picknicktisch), Wendell Pike (72, Briefträger im Ruhestand, hat
// vierzig Jahre Fernschach per Post gespielt), Marisol Vega (29, läuft den Fernwanderweg seit drei
// Wochen), Elias Hart (48, Wärter auf dem Feuerwachturm, spielt sonst allein im Kopf).
// Eigenarten: Pip fragt mitten in der Partie, wo ihr Turm steht; Wendell sagt jeden Zug zweimal wie
// ein Diktat; Marisol geht beim Spielen um das Feuer; Elias schließt jeden Zug mit „Ende.“ wie im Funk.
// Begegnungen wegCrossroadsPinewood.blindPip … blindGreta (variante blind; die Wahl „ganz blind“
// oder „Damesteine“ zeigt die App vor jeder Blindpartie). Die Hülle setzt ausgang… und siege…
// (regeln/dialogvariablen.ts). Keine Münzen (Wirtschaft), nur beim ersten Sieg eine eigene Zeile.

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
VAR blindabendGesehen = false
VAR pipKennengelernt = false
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR ausgangWegCrossroadsPinewoodBlindPip = ""
VAR siegeWegCrossroadsPinewoodBlindPip = 0
VAR ausgangWegCrossroadsPinewoodBlindWendell = ""
VAR endeWegCrossroadsPinewoodBlindWendell = ""
VAR siegeWegCrossroadsPinewoodBlindWendell = 0
VAR ausgangWegCrossroadsPinewoodBlindMarisol = ""
VAR siegeWegCrossroadsPinewoodBlindMarisol = 0
VAR ausgangWegCrossroadsPinewoodBlindElias = ""
VAR siegeWegCrossroadsPinewoodBlindElias = 0
VAR ausgangWegCrossroadsPinewoodBlindGreta = ""
VAR siegeWegCrossroadsPinewoodBlindGreta = 0

// ---------------------------------------------------------------- Pip

=== pip ===
{not amplatz: -> pip_unterwegs}
{not blindabendGesehen:
    ~ blindabendGesehen = true
    Am Feuer vor der Hütte sitzen Gretas Freunde ohne Brett und sagen Züge an. Spieleabend, jeden zweiten Abend. #sprecher:erzaehler
}
Ein Mädchen mit Ranger-Mütze hält sich die Augen zu und zählt leise Züge. #sprecher:erzaehler
// Namenzeit (Gesamtsimulation, 22.12.2026): Pip stellt sich nur beim ersten Gespräch vor.
{pipKennengelernt:
    {~Spielst du mit mir? Ich frag auch nur zweimal, wo mein Turm steht.|Papa sagt, blind ist wie Fährtenlesen. Nur ohne Fährte.} #sprecher:pip #stimmung:froh
- else:
    ~ pipKennengelernt = true
    Ich bin Pip. Ich weiß fast immer, wo mein Turm steht. #sprecher:pip #stimmung:froh
}
+ [Blind gegen Pip spielen]
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [„Später.“]
    -> END

=== pip_danach ===
{ausgangWegCrossroadsPinewoodBlindPip:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindPip == 1:
        Pip nimmt die Hände von den Augen. #sprecher:erzaehler
        Ich hab gewusst, wo mein Turm steht. Die ganze Zeit. #sprecher:pip #stimmung:ueberrascht
    - else:
        Schon wieder. Nächstes Mal schreib ich mir den Turm auf die Hand. #sprecher:pip #stimmung:lacht
    }
- "remis":
    Remis! Das sag ich Papa. #sprecher:pip #stimmung:froh
- "niederlage":
    Gewonnen! Und ich hab nur einmal gefragt, wo mein Turm steht. #sprecher:pip #stimmung:froh
- else:
    Aufgehört? Okay. Ich weiß sowieso nicht mehr, wo alles war. #sprecher:pip #stimmung:lacht
}
+ [„Noch eine.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindPip")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Wendell

=== wendell ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    Am Feuer vor der Hütte sitzen Gretas Freunde ohne Brett und sagen Züge an. Spieleabend, jeden zweiten Abend. #sprecher:erzaehler
}
Ein alter Mann sitzt auf der Bank am Feuer, eine Postmütze im Schoß. #sprecher:erzaehler
{~Wendell. Vierzig Jahre Fernschach, per Post. Eine Partie hat sechs Jahre gedauert. Heute geht es schneller.|Ich sage jeden Zug zweimal. Springer f3. Springer f3. Gewohnheit vom Diktieren.|Setz dich. Ich hab Zeit, ich hab immer Zeit.} #sprecher:wendell #stimmung:laechelt
+ [Blind gegen Wendell spielen]
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [„Später.“]
    -> END

=== wendell_danach ===
{ausgangWegCrossroadsPinewoodBlindWendell:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindWendell == 1:
        {endeWegCrossroadsPinewoodBlindWendell == "matt":Matt. Matt.|Gewonnen. Gewonnen.} #sprecher:wendell #stimmung:lacht
        Wendell lacht leise. #sprecher:erzaehler
        Das hätte ich früher erst nach drei Briefen gemerkt. #sprecher:wendell #stimmung:lacht
    - else:
        Du bist schneller als die Post. Das ist kein Kunststück, aber trotzdem. #sprecher:wendell #stimmung:laechelt
    }
- "remis":
    Remis. Remis. Das haben wir früher auf eine Postkarte geschrieben und beide unterschrieben. #sprecher:wendell #stimmung:laechelt
- "niederlage":
    Du hast deinen Läufer vergessen. Schreib ihn dir im Kopf zweimal auf. #sprecher:wendell #stimmung:nachdenklich
- else:
    Abgebrochen. Wie eine Partie, deren Gegner verzogen ist. #sprecher:wendell #stimmung:nachdenklich
}
+ [„Noch eine.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindWendell")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Marisol

=== marisol ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    Am Feuer vor der Hütte sitzen Gretas Freunde ohne Brett und sagen Züge an. Spieleabend, jeden zweiten Abend. #sprecher:erzaehler
}
Eine Frau mit staubigen Wanderstiefeln geht um das Feuer, Runde um Runde. #sprecher:erzaehler
{~Marisol. Drei Wochen auf dem Trail. Wenn ich sitze, schlafe ich ein, also spiele ich im Gehen.|Ich mach keine Pausen, auch nicht zwischen den Zügen. Bereit?|Am Tag zähle ich Schritte, am Abend Züge.} #sprecher:marisol #stimmung:froh
+ [Blind gegen Marisol spielen]
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [„Später.“]
    -> END

=== marisol_danach ===
{ausgangWegCrossroadsPinewoodBlindMarisol:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindMarisol == 1:
        Marisol bleibt zum ersten Mal stehen. #sprecher:erzaehler
        Okay. Das war gut. #sprecher:marisol #stimmung:ueberrascht
    - else:
        Ich lauf noch eine Runde und denk darüber nach. #sprecher:marisol #stimmung:lacht
    }
- "remis":
    Remis. Wir sind beide gleich weit gekommen. #sprecher:marisol #stimmung:laechelt
- "niederlage":
    Du hast zu früh angegriffen. Auf dem Trail heißt das: zu schnell bergauf. #sprecher:marisol #stimmung:laechelt
- else:
    Pause? Ich nicht. Komm wieder, wenn du ausgeruht bist. #sprecher:marisol #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindMarisol")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Elias

=== elias ===
{not blindabendGesehen:
    ~ blindabendGesehen = true
    Am Feuer vor der Hütte sitzen Gretas Freunde ohne Brett und sagen Züge an. Spieleabend, jeden zweiten Abend. #sprecher:erzaehler
}
Ein Mann in grüner Uniformjacke steht am Feuer, die Hände in den Taschen. #sprecher:erzaehler
{~Elias. Ich sitze die Woche über allein auf dem Feuerwachturm. Da spiele ich gegen mich selbst. Ende.|Ich sage meine Züge kurz. Läufer c4. Ende.|Ich gewinne meistens gegen mich. Das macht misstrauisch. Ende.} #sprecher:elias #stimmung:nachdenklich
+ [Blind gegen Elias spielen]
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [„Später.“]
    -> END

=== elias_danach ===
{ausgangWegCrossroadsPinewoodBlindElias:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindElias == 1:
        Elias nimmt die Hände aus den Taschen. #sprecher:erzaehler
        Verstanden. Gut gespielt. Ende. #sprecher:elias #stimmung:ueberrascht
    - else:
        Noch einmal verloren. Ich melde es weiter. Ende. #sprecher:elias #stimmung:laechelt
    }
- "remis":
    Remis. Keine besonderen Vorkommnisse. Ende. #sprecher:elias #stimmung:laechelt
- "niederlage":
    Dein Springer stand nicht da, wo du dachtest. Ende. #sprecher:elias #stimmung:nachdenklich
- else:
    Verbindung abgebrochen. Ende. #sprecher:elias #stimmung:nachdenklich
}
+ [„Noch eine.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindElias")
    -> END
+ [„Später.“]
    -> END

// ---------------------------------------------------------------- Greta (Angebot in weg-crossroads-pinewood.ink)

=== greta_danach ===
{ausgangWegCrossroadsPinewoodBlindGreta:
- "sieg":
    {siegeWegCrossroadsPinewoodBlindGreta == 1:
        Greta macht die Augen auf. #sprecher:erzaehler
        Das hat hier lange keiner geschafft. Die anderen müssen den Kaffee bezahlen. #sprecher:greta #stimmung:froh
    - else:
        Schon wieder. Ich schreib die Partie ins Hüttenbuch. #sprecher:greta #stimmung:lacht
    }
- "remis":
    Remis gegen mich, blind. Das steht morgen im Hüttenbuch. #sprecher:greta #stimmung:laechelt
- "niederlage":
    Du hast lange gut gesehen. Dann wurde es dunkel. Das kommt mit der Zeit. #sprecher:greta #stimmung:laechelt
- else:
    Aufgehört. Der Kaffee ist trotzdem gut. #sprecher:greta #stimmung:laechelt
}
+ [„Noch eine.“]
    ~ beginnePartie("wegCrossroadsPinewood.blindGreta")
    -> END
+ [„Später.“]
    -> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== pip_unterwegs ===
Pip steht unter einem Riesenbaum und legt den Kopf in den Nacken, um die Spitze zu sehen. #sprecher:erzaehler
Der ist älter als alle Schachbücher zusammen. Nachher bin ich wieder bei den Hütten. #sprecher:pip #stimmung:froh
-> END
