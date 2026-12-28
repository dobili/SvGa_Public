// Weg 5 von Silicon Bay nach Port Delacroix: Karten „Fähre“ und „Deich“ (Akt 3, Szene 62 der
// Story-Bibel, Abschnitt 19.3).
//
// Stationen (W4): Rätseltafel im Salon (Runde wegSiliconDelacroix.tafel), Schiffskoch Mr. Ruiz als
// Straßengegner mit Uhr (Begegnung wegSiliconDelacroix.schiffskoch, Schnellschach 10 + 5, Sprüche
// erlaubt), Mr. Guidry am Deich mit einer Weisheit (Kapitel 5), Funde Flaschenpost und Muschel.
// Mama fährt mit (Helferin im Notzelt). Ambrose wird unruhig, je näher die Küste kommt.
// Einstiege wie in orte.json: schiffskoch, guidry, tafel, fund_flaschenpost,
// fund_muschel; seit Runde 6 auch kapitaen, ereignis_kapitaen, ladung, delfin, pumpenhaus, seite02,
// finch_turm_a und spur_pm3 (Dokument 15, 2.5: das Kapitänsproblem).
//
// Funde gibt gibFund; Ink merkt sie sich zusätzlich selbst.
// Runde 11 (13.11.2026): nach dem Roman (roman/akt3_teil2.md, Kapitel 35): Ambrose am Bug sagt nur
// noch die Zugnummer („Den, den sie gespielt hätte“), der Delfin, den er nicht sieht (Knoten
// delfin), am Deich die Kette und „Ich bin hier weggegangen“. Ambrose kommentiert die Funde nicht
// mehr (die Muschel nur vor dem Vorwurf, als Vorbereitung auf Claire). Klang: ambrose.verzerrt,
// delfin; „Nicht jetzt.“ statt „Später.“.
//
// Variablen: ausgangWegSiliconDelacroixSchiffskoch und wegSiliconDelacroixTafelBestanden setzt die
// Hülle (R42); „abgebrochen“ zählt wie nicht gespielt (R35).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)

VAR ankunftPortDelacroixGesehen = false
// Eingang der Fähre (Spieltest Akt 3, Bündel C): Mama begrüßt dich einmal an Bord.
VAR anBordGesehen = false
VAR bugGesehen = false
VAR kuesteInSicht = false
VAR tiefpunktGesehen = false
VAR ausgangWegSiliconDelacroixSchiffskoch = ""
VAR wegSiliconDelacroixTafelBestanden = false
VAR ruizGetroffen = false
VAR guidryGetroffen = false
VAR flaschenpostGefunden = false
VAR muschelGefunden = false
VAR kapitaenGetroffen = false
VAR kapitaensproblemBestanden = false
VAR kapitaensproblemGeloest = false
VAR angesehenLadung = false
VAR angesehenDelfin = false
VAR angesehenPumpenhaus = false
VAR seite02Gefunden = false
VAR finchTurmAGefunden = false
VAR spurPM3Gefunden = false
// Zähler der Sammelstränge (Dokument 15, Abschnitt 1), gemeinsam über alle Orte
VAR buchseiten = 0
VAR finchFiguren = 0
VAR spurenPM = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegSiliconDelacroixTafelVersucht = false

// ---------------------------------------------------------------- Mr. Ruiz, der Schiffskoch

VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Mama ist am Deich an Land gegangen, {held} fuhr zurück (Entscheidung des Autors, 22.12.2026).
VAR mamaVorausDelacroix = false
// Spieltest Akt 3 (Bündel C): Mama ist vor dir an Bord gegangen; ohne diesen Eingang stand sie
// plötzlich neben dir, ohne dass jemand sie erwähnt. Eingang der Karte, wenn noch nicht gesehen.
=== an_bord ===
~ anBordGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 25): Mama ist Begleiterin und steht schon neben dem Helden.
The ferry casts off. Mom stands beside you at the railing. #sprecher:erzaehler
Two days on the water. I haven't had a vacation in years, and now I'm sailing to work. #sprecher:mutter #stimmung:laechelt
-> END

=== schiffskoch ===
{not amplatz: -> schiffskoch_unterwegs}
{
- not ruizGetroffen: -> ruiz_erstes_treffen
- ausgangWegSiliconDelacroixSchiffskoch == "" or ausgangWegSiliconDelacroixSchiffskoch == "abgebrochen": -> ruiz_angebot
- ausgangWegSiliconDelacroixSchiffskoch == "niederlage": -> ruiz_nach_niederlage
// „Remis halten“ (Regelwerk R13a): Ein Remis nach den Regeln (Patt, Wiederholung) ist das Ziel.
- ausgangWegSiliconDelacroixSchiffskoch == "remis": -> ruiz_nach_sieg
- else: -> ruiz_nach_sieg
}

=== ruiz_erstes_treffen ===
~ ruizGetroffen = true
In the galley a man in a chef's hat is stirring a pot. A board sits on the counter between the onions. #sprecher:erzaehler
Ruiz, ship's cook. Two days to Port Delacroix, and nobody on board will play with me. #sprecher:schiffskoch #stimmung:laechelt
// Lektorat 20.11.2026: Nach der Ankunft bleibt Mama im Notzelt; auf späteren Fahrten ist sie nicht an Bord.
// Spieltest Akt 3 (Fund 158): Mama setzt sich dazu und bleibt sichtbar, statt zum Kaffee zu gehen.
{mamaAnBord(): Mom leans against the counter next to you. #sprecher:erzaehler}
{mamaAnBord(): Go ahead and play. I'll watch. #sprecher:mutter #stimmung:laechelt}
-> ruiz_angebot

=== ruiz_angebot ===
Ten minutes each and five more seconds after every move, while the soup simmers. An endgame: you have Black, and your job is to hold the draw. #sprecher:schiffskoch #stimmung:laechelt
+ [“Deal.”]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [“After dinner.”]
    Good answer. The soup comes first. #sprecher:schiffskoch #stimmung:laechelt
    -> END

=== ruiz_nach_sieg ===
You play the way I cook: not too fast, not too slow. Another one? #sprecher:schiffskoch #stimmung:laechelt
+ [“Another one.”]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [“Not now.”]
    -> END

=== ruiz_nach_niederlage ===
Burnt. It happens. #sprecher:schiffskoch #stimmung:lacht
Once more, while the sea is calm? #sprecher:schiffskoch #stimmung:lacht
+ [“Rematch.”]
    ~ beginnePartie("wegSiliconDelacroix.schiffskoch")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Mr. Guidry am Deich

=== guidry ===
{not amplatz: -> guidry_unterwegs}
{guidryGetroffen:
    {~Every sandbag counts. So does every pawn.|The town is getting back on its feet, slowly. But it's standing.} #sprecher:guidry #stimmung:nachdenklich
    -> END
}
~ guidryGetroffen = true
On the levee, men and women in rubber boots are stacking sandbags. One straightens up, a hand on the small of his back. #sprecher:erzaehler
Every sandbag holds up the next one. Like pawns that protect each other. #sprecher:guidry #stimmung:nachdenklich
Hindsight is always twenty-twenty. #sprecher:guidry #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Rätseltafel und Rückweg

=== tafel ===
{wegSiliconDelacroixTafelBestanden:
    On the board in the lounge someone has drawn a seagull in chalk. Beneath it: “Solved.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegSiliconDelacroixTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
In the ferry's lounge hangs a board with three diagrams: “Understand the pawns, and you understand the game.” #sprecher:erzaehler
+ [Solve the puzzles]
    ~ beginneAufgaben("wegSiliconDelacroix.tafel")
    -> END
+ [Back on deck]
    -> END

// ---------------------------------------------------------------- Funde

=== fund_flaschenpost ===
{flaschenpostGefunden:
    Only spray glitters at the railing now. #sprecher:erzaehler
    -> END
}
~ flaschenpostGefunden = true
Wedged between two life rings is a bottle with a rolled-up note inside. On it, a chess diagram and “Who can find the move?” #sprecher:erzaehler
~ gibFund("flaschenpost")
-> END

=== fund_muschel ===
{muschelGefunden:
    Only pebbles lie on the levee now. #sprecher:erzaehler
    -> END
}
~ muschelGefunden = true
At the foot of the levee lies a shell with a small round hole, as if made for a necklace. #sprecher:erzaehler
~ gibFund("muschelMitLoch")
{not tiefpunktGesehen: My sister collected those. She strung them together and wore them on Sundays. #sprecher:ambrose #stimmung:fern}
-> END

// ---------------------------------------------------------------- Das Kapitänsproblem (Runde 6)
// Dokument 15, 2.5. Kapitän Amadou Fall hat das Brett von seinem Vorgänger geerbt. Die Runde
// wegSiliconDelacroix.kapitaensproblem setzt kapitaensproblemBestanden (Hülle, R42).

=== kapitaen ===
{
- kapitaensproblemGeloest: -> kapitaen_danach
- kapitaensproblemBestanden: -> kapitaen_horn
- not kapitaenGetroffen: -> kapitaen_erstes
- else: -> kapitaen_angebot
}

=== kapitaen_erstes ===
~ kapitaenGetroffen = true
At the helm stands a man with a white beard and a white cap. He nods toward the cabin wall. #sprecher:erzaehler
Fall, Amadou Fall. You want to see the board. #sprecher:kapitaen #stimmung:laechelt
Everyone wants to see the board. #sprecher:kapitaen #stimmung:laechelt
My predecessor left it to me, with three words: Move and win. In thirty years nobody has solved it. #sprecher:kapitaen #stimmung:nachdenklich
Three passengers wrote their solutions on slips of paper and tucked them into the frame. All three wrong. #sprecher:kapitaen #stimmung:lacht
Whoever solves it gets to blow the horn once. #sprecher:kapitaen #stimmung:lacht
-> kapitaen_angebot

=== kapitaen_angebot ===
+ [Check the slips and solve the board]
    ~ beginneAufgaben("wegSiliconDelacroix.kapitaensproblem")
    -> END
+ [“When do we dock?”]
    -> kapitaen_anlegen
+ [“Back to Silicon Bay, please.”]
    -> zurueck_fahrt
+ [“Not now.”]
    The board isn't going anywhere. It's nailed down. #sprecher:kapitaen #stimmung:lacht
    -> END

=== kapitaen_horn ===
Thirty years. #sprecher:kapitaen #stimmung:nachdenklich
He points to the cord next to the bell. #sprecher:erzaehler
Pull. Hard. #sprecher:kapitaen #stimmung:laechelt
A deep note rolls across the water. On a fishing boat far off, someone waves back. #sprecher:erzaehler
~ gibFund("kapitaensmuetze")
He pulls a blue cap from his coat pocket and puts it on your head. #sprecher:erzaehler
That one's yours now. Mine stays where it is. #sprecher:kapitaen #stimmung:laechelt
// Teil 85 (23.12.2026): Der Rahmen hängt vier Reihen über dem Steuer; der Kapitän geht hin. Zuletzt, weil
// die Zettel mit kapitaensproblemGeloest erst nach dem Gespräch verschwinden (Hauptchat).
Then he walks to the cabin, takes the three slips from the frame and puts them in his breast pocket. #sprecher:erzaehler #gehe:kapitaen>12,67 #schwenk:kapitaen
~ kapitaensproblemGeloest = true
-> END

=== kapitaen_danach ===
{~You can hear that horn all the way to Port Delacroix. Now everyone knows someone solved the board.|My predecessor would have laughed. He always said the solution would come aboard one day.|No more slips. The only thing next to the board now is your name.} #sprecher:kapitaen #stimmung:laechelt
+ [“When do we dock?”]
    -> kapitaen_anlegen
+ [“Back to Silicon Bay, please.”]
    -> zurueck_fahrt
+ [“See you later.”]
    -> END

// Befund 14 des Autors (10.12.2026): Auf dem Schiff ist kein Bodenfleck mehr der Übergang. An Land geht
// es über den Kapitän oder „Ansehen“ an der Reling am Bug, zurück über ihn oder die Reling am Heck.
=== kapitaen_anlegen ===
Whenever you're ready. I'll bring her in as soon as the coast is there. #sprecher:kapitaen #stimmung:laechelt
{not bugGesehen: -> bug_fahrt ->}
-> anlegen

=== reling_bug ===
{not bugGesehen: -> bug_fahrt ->}
Up ahead lies the coast, flat and green. The levee comes closer. #sprecher:erzaehler #szenenbild:aus
+ [Go ashore]
    -> anlegen
+ [Stay on board a little longer]
    -> END

=== anlegen ===
The Gulf Star docks at the levee. The ramp slams down on the concrete. #sprecher:erzaehler #szenenbild:aus
~ reise("wegSiliconDelacroix.deich", "zurueckFaehre")
-> END

=== reling_heck ===
{kuesteInSicht:
    Behind the stern there is only water up to the horizon. Silicon Bay is two days back. #sprecher:erzaehler
- else:
    Behind the stern lies Silicon Bay, its glass towers already small in the haze. #sprecher:erzaehler
}
The Gulf Star only sails back once the flood relief containers are ashore in Port Delacroix. It says so on the timetable by the cabin. #sprecher:erzaehler
+ [Stay aboard and ride back]
    -> rueckfahrt
+ [Back on deck]
    -> END

// Wunsch des Autors (11.12.2026): Ein Kapitän dreht nicht um, nur weil jemand an Bord zurück will.
// Die Gulf Star bringt erst die Hochwasserhilfe (Container auf dem Achterdeck) nach Port Delacroix;
// wer an Bord bleibt, fährt mit der nächsten Fahrt zurück (Zeitsprung, dann reise).
=== zurueck_fahrt ===
Turn around? I've got flood relief on the aft deck. In Port Delacroix they're waiting for every sandbag. #sprecher:kapitaen #stimmung:nachdenklich
First we dock at the levee. Whoever stays aboard rides back with me as soon as we've unloaded. #sprecher:kapitaen #stimmung:laechelt
+ [Stay aboard and ride back]
    -> rueckfahrt
+ [“Port Delacroix it is, then.”]
    -> END

=== rueckfahrt ===
{not bugGesehen: -> bug_fahrt ->}
{
- kuesteInSicht:
    At the levee the containers are unloaded. Helpers in rubber boots carry sandbags up the embankment; you stay on board. #sprecher:erzaehler #uhr:abend #szenenbild:aus
    {mamaAnBord():
        ~ mamaVorausDelacroix = true
        Mom picks up her bag and goes ashore with them. “They need me over at the levee. Come after me when you're ready.” #sprecher:erzaehler
    }
}
At night the Gulf Star casts off again. #sprecher:erzaehler #uhr:nacht #licht:nacht #figur:mutter:aus
Two days of nothing but water and a flat coast. #sprecher:erzaehler #uhr:morgen+2 #szenenbild:brueckeFaehreMorgen
Then the glass towers of Silicon Bay rise out of the haze. #sprecher:erzaehler #szenenbild:aus
~ reise("siliconBay.hafen", "faehre")
-> END

=== ereignis_kapitaen ===
{kapitaensproblemGeloest:
    The board hangs on the cabin wall. Under the frame, in chalk: “Solved.” #sprecher:erzaehler
    -> END
}
A framed board hangs on the cabin wall. Three slips of paper are tucked into the frame, each with a different first move. #sprecher:erzaehler
-> kapitaen

// ---------------------------------------------------------------- Ansehen auf Fähre und Deich

=== ladung ===
{angesehenLadung:
    The containers are well lashed down. Flood relief for Port Delacroix. #sprecher:erzaehler
    -> END
}
~ angesehenLadung = true
On the aft deck stand containers marked “Flood Relief.” One is open: sandbags, blankets, canned food. #sprecher:erzaehler
-> END

=== delfin ===
{angesehenDelfin:
    The water is calm. #sprecher:erzaehler
    {not abschiedGesehen and not ambroseSchweigt():
        Ambrose stands at the bow, looking ahead. #sprecher:erzaehler #geist:ambrose
    }
    -> END
}
~ angesehenDelfin = true
Beside the ship a dolphin leaps, gray and gleaming, and is gone again. #sprecher:erzaehler #klang:delfin
{mamaAnBord(): Mom cries out like a child. #sprecher:erzaehler}
{bugGesehen and (not abschiedGesehen and not ambroseSchweigt()):
    You turn around to Ambrose. He didn't see it. #sprecher:erzaehler #geist:ambrose
    He is looking ahead, at the coast. #sprecher:erzaehler
}
-> END

// Gutachten L3.5: Ambrose am Bug als Pflichtereignis beim Übergang auf den Deich (orte.json,
// weiterDeich); einmal.
=== bug ===
-> reling_bug

=== bug_fahrt ===
~ bugGesehen = true
Mom spends a lot of time at the railing. The two of you play on Juno's travel board, which slides around with every wave – she wins more often. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 26): der Held steht am Bugauslöser, Ambrose erscheint als Geist neben ihm.
Ambrose stands beside you at the bow. He used to greet your mistakes with a sigh. #sprecher:erzaehler #musik:ambrose.verzerrt #geist:ambrose
Now he says the move number. #sprecher:erzaehler
Move fourteen. #sprecher:ambrose #stimmung:nachdenklich
* [“What happened there?”]
- The bishop. There was a better one. #sprecher:ambrose #stimmung:nachdenklich
* [“Which one?”]
- The one the machine would have played. #sprecher:ambrose #stimmung:fern
He talks about ZERO as if it sat at the board with you. #sprecher:erzaehler #pause
// Spieltest Akt 3 (Bündel A): Die Fahrt dauert zwei Tage (Ruiz); die Uhr springt auf den dritten Morgen.
// Die Küste erscheint am Südrand der Karte (wf18KuesteFaehre, wenn kuesteInSicht), 9.12.2026.
~ kuesteInSicht = true
On the third morning, the coast emerges up ahead from the haze as a brown line. #sprecher:erzaehler #uhr:morgen+2 #szenenbild:brueckeFaehreMorgen
->->

=== pumpenhaus ===
{angesehenPumpenhaus:
    The pump hums. The water flows where it belongs. #sprecher:erzaehler
    -> END
}
~ angesehenPumpenhaus = true
In the pump house an old pump hums. A note hangs on the door: “Running. Please don't kick.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sammelstränge (Dokument 15, Abschnitt 1)

=== seite02 ===
{seite02Gefunden:
    Nothing flutters at the railing anymore. #sprecher:erzaehler
    -> END
}
A sheet of paper has caught on the railing, wet with spray. On it, a hand-drawn position. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “The bishop on b5 asks, the pawn on a6 asks back.” #sprecher:erzaehler #brett:fund.seite02
~ seite02Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite02")
-> END

=== finch_turm_a ===
{finchTurmAGefunden:
    Only the life jackets are left in the chest. #sprecher:erzaehler
    -> END
}
A little tin finch is stuck to the life-jacket chest. Under the lid lies a white boxwood rook. #sprecher:erzaehler
A square is burned into the bottom of the rook. #sprecher:erzaehler
~ finchTurmAGefunden = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchTurmA")
-> END

=== spur_pm3 ===
{spurPM3Gefunden:
    The survey van stands locked in the marsh. #sprecher:erzaehler
    -> END
}
// Plausibilität (11.12.2026): Die Mappe lag ohne Grund im Gras; die Tür des Messwagens klemmt, der Wind hat sie herausgeweht.
The back door of the white survey van is stuck half open, rattling in the wind. In the grass in front of it lies a folder, blown out. On the cover: “Flood relief: 40 screen tables, user data Port Delacroix.” #sprecher:erzaehler
~ spurPM3Gefunden = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM3")
-> END

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026).
=== kapitaen_rueckmeldung ===
{kapitaensproblemBestanden: -> ereignis_kapitaen}
The slip isn't quite right. The horn stays silent. #sprecher:kapitaen #stimmung:nachdenklich
Have another look at the three slips. The board's nailed down; it'll wait. #sprecher:kapitaen #stimmung:lacht
-> END

// Lektorat 19.11.2026: Zwischen Tiefpunkt (Port Delacroix) und Céleste schweigt Ambrose auch hier;
// wer in dieser Zeit zurückkommt, hörte ihn sonst (wie regeln/abwesenheit.ts, ambroseSprichtJetzt).
=== function ambroseSchweigt() ===
~ return tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt guidry zu manchen Stunden
// woanders hin (Sitzreihe an Deck der Fähre);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== guidry_unterwegs ===
{
- tageszeit == "morgen" or tageszeit == "tag":
    Mr. Guidry is standing at the table in the levee hut, drinking coffee from a tin mug. #sprecher:erzaehler
    Coffee first, then sandbags. The sandbags wait, the coffee doesn't. #sprecher:guidry #stimmung:nachdenklich
- else:
    Mr. Guidry sits on a row of deck seats, his rubber boots beside him, rubbing his back. #sprecher:erzaehler
    The sandbags are lying down. Now I'm lying down a bit too. #sprecher:guidry #stimmung:nachdenklich
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt schiffskoch zu manchen Stunden
// woanders hin (Sitzreihe vor dem Salon der Fähre);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schiffskoch_unterwegs ===
{
- tageszeit == "tag":
    Mr. Ruiz is standing on the dock by the levee, apron still on, looking at the water. #sprecher:erzaehler
    Break. Twenty minutes without onions. #sprecher:schiffskoch #stimmung:laechelt
- else:
    Mr. Ruiz sits outside on a row of seats in front of the lounge, his chef's hat beside him, eating his own soup. #sprecher:erzaehler
    The galley's closed. The soup simmers overnight. #sprecher:schiffskoch #stimmung:laechelt
}
-> END

// Fährt Mama auf der Gulf Star mit (orte.json wegSiliconDelacroix.begleiter)?
=== function mamaAnBord() ===
~ return not ankunftPortDelacroixGesehen and not mamaVorausDelacroix
