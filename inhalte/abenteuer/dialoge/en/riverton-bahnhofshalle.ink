// Ort: Bahnhofshalle von Riverton (Akt 2). Figuren: Mr. Harlan, Pops. Gegenstände: große Uhr,
// Zeitungsstand, Funde Zeitungsausschnitt und Taubenfeder; Dialog-Auslöser zugCedar.
//
// Szenen der Story-Bibel (Abschnitt 11): 30 Pops’ Zeitungsstand (Laden riverton.zeitungsstand),
// 31 Der Uhrmacher (Begegnung riverton.harlan, Wahl der Zeitklasse), 35 Flashback London 1851
// (die Uhr reist in die Erinnerung erinnerungLondon, dort am Schachtisch die Runde
// riverton.flashbackLondon; Quest riverton.flashbackLondon, erst nach den Bildschirmtischen),
// Rätsel Mr. Odums letzte Aufgabe (Runde riverton.odumAufgabe, Quest riverton.odum).
// Einstiege wie in orte.json: harlan, pops, zug, uhr, zeitungsstand, fund_zeitungsausschnitt,
// fund_taubenfeder.
//
// Runde 11 (13.11.2026): an den Roman zu Akt 2 angeglichen (Kapitel 19 und 21), Klang nach
// 21_Klangplan.md. Kleine Geschichte Mr. Harlan (Ortsblatt Riverton): A niemand spielt ohne Uhr
// mit ihm, B nach drei Partien die Lupe, C Tamsin spielt mit ihm ohne Uhr (nadelIronwood > 0),
// D eine zweite kleine Uhr „Für Leute mit Zeit“ (endeAkt3Gesehen).
//
// Variablen: ausgangRivertonHarlan, odumAufgabeBestanden, flashbackLondonBestanden setzt die Hülle
// (R42); bildschirmtischeGesehen setzt riverton-aussen.ink; Funde merkt sich Ink selbst.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL oeffneLaden(laden)
EXTERNAL gibKarte(kennung)

VAR uhrAngebotGesehen = false
VAR held = "Du"
VAR harlanGetroffen = false
VAR ausgangRivertonHarlan = ""
VAR siegeRivertonHarlan = 0
VAR lupeGeschenkt = false
VAR popsGetroffen = false
VAR bildschirmtischeGesehen = false
VAR flashbackLondonBestanden = false
VAR zeitungsausschnittGefunden = false
VAR odumAufgabeBestanden = false
VAR taubenfederGefunden = false
VAR harlanOhneUhrGesagt = false
VAR popsOdumErzaehlt = false
VAR nadelRiverton = 0
VAR slickAbschiedGesehen = false
VAR nadelIronwood = 0
VAR nadelDesertSprings = 0
VAR endeAkt3Gesehen = false
VAR londonNachgespraechGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Schachuhr vom Bücherbasar in Cedar Creek (Q27-5): den Besitz setzt die Hülle, den Merker diese
// Datei.
VAR hatSchachuhr = false
VAR schachuhrGerichtet = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR tageszeit = "tag"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Mr. Harlan

=== harlan ===
{not amplatz: -> harlan_unterwegs}
{
- not harlanGetroffen: -> harlan_erstes_treffen
- hatSchachuhr and not schachuhrGerichtet: -> harlan_schachuhr
- lupeGeschenkt and nadelIronwood > 0: -> harlan_spaeter
- ausgangRivertonHarlan == "" or ausgangRivertonHarlan == "abgebrochen": -> harlan_angebot
- siegeRivertonHarlan >= 3 and not lupeGeschenkt: -> harlan_lupe
- ausgangRivertonHarlan == "remis": -> harlan_nach_remis
- ausgangRivertonHarlan == "niederlage": -> harlan_nach_niederlage
- else: -> harlan_nach_sieg
}

// Die gebrauchte Schachuhr vom Bücherbasar in Cedar Creek (Q27-5): Der Uhrmacher richtet sie und
// schenkt eine Auszeit (Karte). So bringt der Kauf in Akt 1 in Akt 2 etwas zurück.
=== harlan_schachuhr ===
~ schachuhrGerichtet = true
Mr. Harlan hears the chess clock in your bag before he sees it. #sprecher:erzaehler
That one's running slow. Hand it over. #sprecher:harlan #stimmung:nachdenklich
He opens the back, turns a tiny screw and holds it to his ear. #sprecher:erzaehler
Now it's right. And I'll give you an extra minute, for the day you need it. #sprecher:harlan #stimmung:laechelt
~ gibKarte("auszeit")
-> harlan

// Kleine Geschichte Mr. Harlan, Stufen C und D (Ortsblatt Riverton).
=== harlan_spaeter ===
{endeAkt3Gesehen:
    Mr. Harlan is turning a second, small clock in his hand. A cardboard tag dangles from it: “For people with time.” #sprecher:erzaehler
    He doesn't wind it. #sprecher:erzaehler
    Sit down. Nothing ticks here. #sprecher:harlan #stimmung:laechelt
- else:
    Mr. Harlan is holding a little peg chess set, the pieces in the middle of a game. #sprecher:erzaehler
    Tamsin comes by after school. We play without a clock, and she doesn't count. #sprecher:harlan #stimmung:laechelt
    She's the first in years who waits until I move. #sprecher:harlan #stimmung:laechelt
}
+ [“A game, Mr. Harlan?”]
    ~ beginnePartie("riverton.harlan")
    -> END
+ [Watch]
    -> END

// Nach drei Siegen schenkt Harlan seine Lupe (docs/spiel/05, Szene 31a; Quest riverton.lupe gibt
// den Gegenstand); nur so, nicht im Laden (Antwort des Autors zu Q20-3).
=== harlan_lupe ===
// Kapitel 19: eine kleine Lupe aus Messing, kein Gerät; Ambrose lobt die Ehrlichkeit, nicht den Nutzen.
~ lupeGeschenkt = true
He reaches into his vest pocket and puts something in your hand. A small brass magnifying glass, the folding kind, rubbed shiny. #sprecher:erzaehler
Fifty years of clockwork. You don't see the gears with it. #sprecher:harlan #stimmung:nachdenklich
You see where it catches. #sprecher:harlan #stimmung:nachdenklich
In my case, I think too long. You're allowed to know that. #sprecher:harlan #stimmung:nachdenklich
Most don't want to know; they just want to be faster. #sprecher:harlan #stimmung:nachdenklich
{ambroseDa():
    An honest tool. It only shows what is there anyway. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== harlan_erstes_treffen ===
// Kapitel 19: Pops stellt ihn vor; die große Uhr tickt so laut, dass man es im Bauch spürt.
~ harlanGetroffen = true
Under the big clock stands a man with magnifying spectacles, quietly counting the ticks. Nothing else about him moves. #sprecher:erzaehler
The man at the newsstand calls over to you. #sprecher:erzaehler #schwenk:pops
Mr. Harlan. Watchmaker. #sprecher:pops #stimmung:laechelt
Winds that one up there every morning, forty-two years now. #sprecher:pops #stimmung:laechelt
If you play him, bring time. Or take some away from him. #sprecher:pops #stimmung:lacht
I played him once, at my cousin's. An hour for twelve moves. #sprecher:juno #stimmung:ueberrascht #schwenk:held
And then he won. #sprecher:juno #stimmung:ueberrascht
Mr. Harlan raises his head, very slowly. Behind the lenses his eyes are huge. #sprecher:erzaehler
-> harlan_angebot

=== harlan_angebot ===
One position, ten moves. With a clock? #sprecher:harlan #stimmung:laechelt
He looks up at the big clock. #sprecher:erzaehler
Haste is the enemy of the mainspring. And of the balance wheel, but very well. #sprecher:harlan #stimmung:laechelt
{ambroseDa():
    A man who weighs every move for ten minutes. Don't give him ten minutes. #sprecher:ambrose #stimmung:laechelt
}
+ [“Let's play.”]
    ~ beginnePartie("riverton.harlan")
    -> END
+ [“Not now.”]
    I have time. It's my only wealth. #sprecher:harlan #stimmung:laechelt
    -> END

=== harlan_nach_sieg ===
// Kapitel 19: Der Sieg fühlt sich nicht gut an; die Zeitwahl bekommt ein Gewissen (Stufe A).
He takes off his magnifying spectacles and rubs his nose. #sprecher:erzaehler
The balance wheel ticks the same for everyone. Just not for me. #sprecher:harlan #stimmung:nachdenklich
{not harlanOhneUhrGesagt: -> harlan_ohne_uhr}
-> harlan_noch_eine

=== harlan_ohne_uhr ===
~ harlanOhneUhrGesagt = true
* [“With more time you would have won.”]
    With enough time I almost always win. #sprecher:harlan #stimmung:laechelt
    He smiles, a little crookedly. #sprecher:erzaehler
    That's why nobody plays me without a clock anymore. #sprecher:harlan #stimmung:nachdenklich #pause
* [Nod]
    // Lektorat 19.11.2026: Der Satz trägt die nächste Wahl („Ohne Uhr, wenn Sie wollen.“).
    You nod. He smiles, a little crookedly. #sprecher:erzaehler
    That's why nobody plays me without a clock anymore. #sprecher:harlan #stimmung:nachdenklich #pause
- -> harlan_noch_eine

=== harlan_noch_eine ===
+ [“Another game? Without a clock, if you like.”]
    ~ beginnePartie("riverton.harlan")
    -> END
+ [“Goodbye, Mr. Harlan.”]
    -> END

=== harlan_nach_niederlage ===
Slow is a speed too. Again? #sprecher:harlan #stimmung:laechelt
+ [“Again.”]
    ~ beginnePartie("riverton.harlan")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in harlan_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== harlan_nach_remis ===
A draw. The train is on time, but no faster. One more? #sprecher:harlan #stimmung:laechelt
+ [“Again.”]
    ~ beginnePartie("riverton.harlan")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Pops

=== pops ===
{not amplatz: -> pops_unterwegs}
{
- popsGetroffen and harlanGetroffen and not popsOdumErzaehlt: -> pops_odum
- popsGetroffen:
    // Lektorat Akt 2 (17.11.2026): Slicks zwei Limos nur vor dem letzten Spiel.
    {nadelRiverton == 0:
        {~A newsstand is a library you can eat. Want a sandwich?|Pocket chess sets for thirty years. Those screens out there sell better, for now.|Slick buys a soda every morning; today he bought two. He's nervous.} #sprecher:pops #stimmung:laechelt
    - else:
        {~A newsstand is a library you can eat. Want a sandwich?|Pocket chess sets for thirty years. {nadelDesertSprings >= 1:They outlast any screen.|Those screens out there sell better, for now.}} #sprecher:pops #stimmung:laechelt
    }
    -> pops_laden
}
~ popsGetroffen = true
A round, friendly man behind a newsstand. From under the counter he brings out a box of pocket chess sets, in every color. #sprecher:erzaehler
Pops. Newspapers, soda, pocket chess – for thirty years. #sprecher:pops #stimmung:laechelt
A newsstand is a library you can eat. Have a look around. #sprecher:pops #stimmung:laechelt
For coins you can get cards for the road here. #sprecher:pops #stimmung:laechelt
-> pops_laden

// Kapitel 19: Pops erzählt von Mr. Odum, ohne dass man fragt (etwa eine Minute; Musik riverton.pops).
// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Pops macht mittags eine kurze Pause vor dem
// Bahnhof und spät abends eine auf dem Bahnsteig. Dort erzählt der Dialog nicht vom Zeitungsstand.
=== pops_unterwegs ===
{hierKarte == "riverton.aussen" and tageszeit == "nacht":Pops stands on the platform, looking down the tracks, hands in his pockets.|Pops stands outside the station, collar turned up, eating a sandwich from his own stand.} #sprecher:erzaehler
{tageszeit == "nacht":The last train's gone through. Five minutes of quiet, then I lock the papers away.|Lunch break. My wife says the stand will run off if I don't watch it. It never does.} #sprecher:pops #stimmung:laechelt
-> END

=== pops_odum ===
~ popsOdumErzaehlt = true
Pops is bundling newspapers. He talks without you having asked. #sprecher:erzaehler #musik:riverton.pops
Old Odum came every morning at seven, for forty years. Opened the paper from the back, at the chess column. #sprecher:pops #stimmung:nachdenklich
He picked up Slick in the park at twelve. A boy who collected bottles and talked too fast. #sprecher:pops #stimmung:laechelt
He died in March, in his sleep. In April the city council met. #sprecher:pops #stimmung:bitter #pause
* [“And the pavilion?”]
* [Listen]
- He wouldn't have allowed it. He'd have sat down in front of the bulldozers and started a game. #sprecher:pops #stimmung:laechelt
And nobody would have dared disturb him before it was over. #sprecher:pops #stimmung:laechelt
He ties up the bundle. #sprecher:erzaehler
Slick's a good kid. But he thinks he has to be louder than the old man. #sprecher:pops #stimmung:nachdenklich
// Gutachten K2.16: Nach diesem Satz kein Ladenfenster; der Laden öffnet beim nächsten Mal.
So nobody notices he isn't the old man. #sprecher:pops #stimmung:nachdenklich #pause:2
-> END

=== pops_laden ===
~ oeffneLaden("riverton.zeitungsstand")
-> END

// ---------------------------------------------------------------- Zug nach Cedar Creek

=== zug ===
// Wie beim Bus in Cedar Creek (Befund des Autors, 1.1.2027): Zwischen dem letzten Spiel und dem Abschied im
// Wohnwagen fährt der Zug nicht, sonst säße {held} zu Hause, während Slick wartet.
{nadelRiverton > 0 and not slickAbschiedGesehen:
    The train to Cedar Creek stands ready to leave at the platform. #sprecher:erzaehler
    Not now. Slick is waiting for us. #sprecher:juno #stimmung:laechelt
    -> END
}
The train to Cedar Creek stands ready to leave at the platform. Through the windows you see commuters with wet umbrellas. #sprecher:erzaehler
* [Get on]
    The train jolts into motion. Outside, fields, cedars and the railroad embankment roll past. #sprecher:erzaehler #szenenbild:zugRegen
    ~ reise("cedarCreek.aussen", "bahnhof")
    -> END
* [Stay a little longer]
    -> END

// ---------------------------------------------------------------- Die große Uhr

=== uhr ===
// Kapitel 21: Am Samstagabend ist der Zug weg; Juno schläft; neun Uhrschläge werden Hufschlag
// (Klang uhr_hufschlag). Nach der Erinnerung das Nachgespräch (london_nachgespraech).
{
- flashbackLondonBestanden and not londonNachgespraechGesehen: -> london_nachgespraech
- flashbackLondonBestanden:
    The big clock ticks. {ambroseDa():Ambrose looks at the tall windows and says nothing.} #sprecher:erzaehler
    -> END
- not bildschirmtischeGesehen:
    A clock as big as a wagon wheel. It ticks so loudly you can feel it in your stomach. #sprecher:erzaehler
    -> END
}
// Lektorat 20.11.2026: Nach „Nicht jetzt“ nicht noch einmal Zug, Juno, Klavierbauer und neun Schläge.
// Zwischen Tiefpunkt und Versöhnung schweigt Ambrose (22.12.2026): Seine Erinnerung wartet, bis er wieder spricht.
{not ambroseDa() and not abschiedGesehen: -> uhr_still}
{uhrAngebotGesehen: -> uhr_wieder}
// Bild und Satz (23.12.2026): Das Bild zeigt einen Tresen am Fluss, keinen Zeitungsstand (siehe de).
There is still time before the train, so you sit down in the café on the promenade. Chess clocks stand on the counter, and the regulars line up to play blitz against you. #sprecher:erzaehler #szenenbild:brueckeImbissBlitz
In the evening you take one more walk along the promenade and then head back to the station. #sprecher:erzaehler #szenenbild:brueckeRivertonAbend #uhr:abend #licht:abend #stelle:juno>14,5>sitzt:unten
Your train is gone. The next one leaves in fifty minutes. #sprecher:erzaehler #szenenbild:aus
// Prüfrunde 25.12.2026 (N37): Juno hat kein Schlafbild; sie sitzt müde auf der Bank.
Juno sits on the bench, the journal on her lap. She can hardly keep her eyes open. #sprecher:erzaehler
{nadelDesertSprings >= 1:Beyond the tall windows the park lies in darkness.|Through the tall windows the tables in the park glow, white and still.} #sprecher:erzaehler
// Nach dem Abschied (abschiedGesehen) erzählt Ambrose nicht mehr; die Uhr führt allein nach London.
{not ambroseDa(): -> uhr_schlag}
I was young once too. That was a long time ago. #sprecher:ambrose #stimmung:laechelt
He doesn't look at the windows. He looks up at the clock. #sprecher:erzaehler
My father built pianos. He traveled to London for the wood, once a year. #sprecher:ambrose #stimmung:nachdenklich
When I was twenty, he took me along. #sprecher:ambrose #stimmung:nachdenklich
I was supposed to learn how to test spruce. You knock on it and listen. #sprecher:ambrose #stimmung:laechelt
I heard nothing. I was thinking of something else. #sprecher:ambrose #stimmung:laechelt
* [“Of what?”]
* [Listen]
- -> uhr_schlag

=== uhr_still ===
The big clock ticks loudly. Ambrose would be telling you something about the old days now. He stays silent. #sprecher:erzaehler
-> END

// Eigener Knoten (Befund des Autors 13.12.2026, Bahnhof Riverton): Die Quest flashbackLondon beginnt
// erst hier, wo die Erinnerung angeboten wird, nicht schon beim ersten Blick auf die Uhr.
=== uhr_schlag ===
~ uhrAngebotGesehen = true
The clock strikes, heavy and slow. #sprecher:erzaehler #klang:uhr_hufschlag #musik:aus
With every stroke the hall grows brighter, and the echo turns into hooves on cobblestones. #sprecher:erzaehler
{ambroseDa():
    Come. I'll show you. #sprecher:ambrose #stimmung:laechelt
}
* [Go along]
    ~ reise("erinnerungLondon.strand", "ankunft")
    -> END
* [“Not now.”]
    {ambroseDa():
        The coffeehouse has been waiting for a hundred and seventy-five years. It can wait another hour. #sprecher:ambrose #stimmung:laechelt
    }
    -> END

=== uhr_wieder ===
Juno yawns. The clock ticks loudly. #sprecher:erzaehler
{ambroseDa():
    The coffeehouse is still waiting. Come. #sprecher:ambrose #stimmung:laechelt
}
* [Go along]
    ~ reise("erinnerungLondon.strand", "ankunft")
    -> END
* [“Not now.”]
    -> END

// Kapitel 21, Schluss: der Gedanke, der Ambrose in Akt 3 trägt. Wer alles sieht, muss nicht hoffen.
// Musik ambrose.zweifel (Ambroses Kopf mit dem Konzernton). Juno merkt es und schreibt nichts auf.
=== london_nachgespraech ===
~ londonNachgespraechGesehen = true
You're standing under the clock again. Juno sits on the bench, blinking. #sprecher:erzaehler #stelle:juno>14,5>sitzt:unten
Your hands are your own. #sprecher:erzaehler
{not ambroseDa(): -> END}
They call it the Immortal Game. Still today, I suppose. #sprecher:ambrose #stimmung:nachdenklich
* [“Yes.”]
* [Nod]
- He is quiet for a long time. Outside, beyond the windows, {nadelDesertSprings >= 1:the park lies in darkness|the tables glow}. #sprecher:erzaehler #pause:2
These machines. They would never play that. #sprecher:ambrose #stimmung:nachdenklich
Both rooks and the queen. They would calculate that something else is safer. #sprecher:ambrose #stimmung:nachdenklich
Or would they? #sprecher:ambrose #stimmung:fern #musik:ambrose.zweifel #pause:2
If they see everything, every move to the end, then they see that too. Then they know it works before they lift a hand. #sprecher:ambrose #stimmung:nachdenklich
They wouldn't have to hope. #sprecher:ambrose #stimmung:nachdenklich
{held}. What if they could play the game I never played? #sprecher:ambrose #stimmung:fern
* [“I don't know.”]
* [Stay silent]
- Juno gets up and comes over. She looks at you, tired, then more closely. #sprecher:erzaehler #gehe:juno>13,3
You're so quiet. Something wrong? #sprecher:juno #stimmung:nachdenklich
* [“No.”]
- She doesn't believe you. She doesn't write anything down. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Zeitungsstand und Funde

=== zeitungsstand ===
Newspapers from three states, candy in jars and, if you ask, pocket chess sets. #sprecher:erzaehler
{abschiedGesehen:The local paper's headline reads: “Perfect Move Stripped of Championship.” The chess column has gotten bigger again.|The local paper's headline reads: “Perfect Move Takes Over Park Club.” The chess column has gotten smaller.} #sprecher:erzaehler
-> END

=== fund_zeitungsausschnitt ===
{
- odumAufgabeBestanden:
    Behind the rack there's only dust now. Mr. Odum's puzzle is solved. #sprecher:erzaehler
    -> END
- zeitungsausschnittGefunden: -> odum_aufgabe
}
~ zeitungsausschnittGefunden = true
Behind the newspaper rack a yellowed clipping is stuck: a chess column, a puzzle, and below it in pencil “E. O.” #sprecher:erzaehler
~ gibFund("zeitungsausschnitt")
{not popsGetroffen:
    The man behind the newsstand leans over. #sprecher:erzaehler
}
That's Mr. Odum's handwriting. His last puzzle. #sprecher:pops #stimmung:nachdenklich
He never solved it, Slick says. #sprecher:pops #stimmung:nachdenklich
-> odum_aufgabe

=== odum_aufgabe ===
Want to give it a try? For Elias. #sprecher:pops #stimmung:laechelt
+ [“I'll try.”]
    ~ beginneAufgaben("riverton.odumAufgabe")
    -> END
+ [“Not now.”]
    That puzzle is old. It isn't going anywhere. #sprecher:pops #stimmung:laechelt
    -> END

=== fund_taubenfeder ===
{taubenfederGefunden:
    Only watch springs lie on Mr. Harlan's bench now. He collects them. #sprecher:erzaehler
    -> END
}
~ taubenfederGefunden = true
On the bench next to {harlanGetroffen:Mr. Harlan|the man with the magnifying spectacles} lies a gray pigeon feather. He slides it over to you without looking up. #sprecher:erzaehler
~ gibFund("taubenfeder")
{ambroseDa():
    A feather. People used to write down games with those. #sprecher:ambrose #stimmung:laechelt
    I did too. #sprecher:ambrose #stimmung:laechelt
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt harlan zu manchen Stunden
// woanders hin (grüne Bank unter dem Stationsschild (nachts in der Halle am Platz));
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== harlan_unterwegs ===
Mr. Harlan is sitting outside on the green bench under the station sign, winding his pocket watch. #sprecher:erzaehler
{~The big clock runs without me. It has to learn that.|Out here it ticks louder. Or I hear better.} #sprecher:harlan #stimmung:laechelt
-> END

=== plakat_meisterschaft ===
Next to the kiosk stands a sign with a poster: “State Championship. Capital Arena.” In one corner someone has stuck a small photo of the pavilion. #sprecher:erzaehler #schwenk:19,7
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
