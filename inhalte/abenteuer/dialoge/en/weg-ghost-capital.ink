// Weg 11 von Ghost Town zur Capital Arena: Karten „Seeufer“ und „Leuchtturm“ (Akt 4, Szene 102 der
// Story-Bibel, Abschnitt 28 und 29; Landschaft L7 König der Hügel).
//
// Stationen (W4): Leuchtturmwärter Abe Lindgren mit „König der Hügel“ (Variante, noch ohne Technik:
// Abe erklärt sie nur), Rätseltafel am Seeufer (Runde wegGhostCapital.tafel, Königsaktivität im
// Endspiel), Fund Leuchtturmlinse. Einstiege wie in orte.json: abe, zurueck_ghost, tafel,
// fund_linse. Die Ankunft erzählt capital-arena-aussen.ankunft_zu_fuss.
// Seit Runde 6 (Dokument 15, 2.13, Weltschachtag; Endpunkte der Sammelstränge 1.1 und 1.2):
// ereignis_weltschachtag, odette, wanderer, plakat_weltschachtag, seite12, weiter_leuchtturm
// (Sperre S12: fernpartieGespielt und novaBitteGehoert).
//
// Variablen: wegGhostCapitalTafelBestanden setzt die Hülle (R42), die übrigen setzt diese Datei.
// Den Fund merkt sich Ink zusätzlich selbst.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginneSimultan(kennung)
EXTERNAL zeigeVorfuehrung(kennung)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigDerHuegelOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR wegGhostCapitalTafelBestanden = false
VAR wegGhostCapitalSimultanBestanden = false
VAR ausgangWegGhostCapitalSimultan5 = ""
VAR ausgangWegGhostCapitalMeisterproblem = ""
VAR weltschachtagBegonnen = false
VAR weltschachtagErledigt = false
VAR abeFunkpartie = false
VAR odetteGetroffen = false
VAR odetteAmSee = false
VAR finchKoenigErhalten = false
VAR finchErledigt = false
VAR wandererGetroffen = false
VAR wandererSeitenZurueck = 0
VAR angesehenPlakatWeltschachtag = false
VAR seite12Gefunden = false
// Q22-1 (6.12.2026): Für jede zurückgegebene Seite sagt der Wanderer einen Satz, wo sie lag oder was
// ihm an dem Blatt gefällt (Dokument 15, Abschnitt 1.2), höchstens drei je Besuch; gefundenSeiteNN setzt
// die Hülle beim Fund (regeln/dialogvariablen.ts).
CONST WANDERER_KOMMENTARE = 3
VAR gefundenSeite00 = false
VAR gefundenSeite01 = false
VAR gefundenSeite02 = false
VAR gefundenSeite03 = false
VAR gefundenSeite04 = false
VAR gefundenSeite05 = false
VAR gefundenSeite06 = false
VAR gefundenSeite07 = false
VAR gefundenSeite08 = false
VAR gefundenSeite09 = false
VAR gefundenSeite10 = false
VAR gefundenSeite11 = false
VAR gefundenSeite12 = false
VAR wandererSeite00Gelesen = false
VAR wandererSeite01Gelesen = false
VAR wandererSeite02Gelesen = false
VAR wandererSeite03Gelesen = false
VAR wandererSeite04Gelesen = false
VAR wandererSeite05Gelesen = false
VAR wandererSeite06Gelesen = false
VAR wandererSeite07Gelesen = false
VAR wandererSeite08Gelesen = false
VAR wandererSeite09Gelesen = false
VAR wandererSeite10Gelesen = false
VAR wandererSeite11Gelesen = false
VAR wandererSeite12Gelesen = false
VAR fernpartieGespielt = false
VAR novaBitteGehoert = false
VAR capitalZugang = false
VAR buchseiten = 0
VAR finchFiguren = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Funde der fünfzehn Figuren (setzt die Hülle bei gibFund, regeln/dialogvariablen.ts).
VAR gefundenFinchBauerA = false
VAR gefundenFinchSpringerA = false
VAR gefundenFinchLaeuferA = false
VAR gefundenFinchBauerF = false
VAR gefundenFinchBauerG = false
VAR gefundenFinchBauerB = false
VAR gefundenFinchBauerH = false
VAR gefundenFinchTurmA = false
VAR gefundenFinchBauerC = false
VAR gefundenFinchLaeuferB = false
VAR gefundenFinchSpringerB = false
VAR gefundenFinchTurmB = false
VAR gefundenFinchBauerD = false
VAR gefundenFinchDame = false
VAR gefundenFinchBauerE = false
VAR abeGetroffen = false
VAR varianteKoenigDerHuegelGelernt = false
VAR logbuchSeiteGegeben = false
VAR ausgangWegGhostCapitalKoenigDerHuegel = ""
VAR endeWegGhostCapitalKoenigDerHuegel = ""
// Abe stellt sich beim ersten Auftritt vor, wo immer der ist (Lektorat Akt 4, Frage 4).
VAR abeVorgestellt = false
VAR linseGefunden = false
VAR angesehenFaehrterminal = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegGhostCapitalTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR hierKarte = ""
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Abe am Leuchtturm

=== abe ===
{not amplatz: -> abe_unterwegs}
{abeGetroffen:
    {~In a storm the captains look for the light. For you it's the center.|The tower is a hundred years old, and so are the steps. I count them every day.|{abschiedGesehen:I heard it on the radio. Your king was in the harbor.|Good luck in the Arena. Bring the king into harbor.}} #sprecher:abe #stimmung:laechelt
    -> abe_angebot
}
~ abeGetroffen = true
{not varianteKoenigDerHuegelGelernt:
    ~ lehreKoenigDerHuegelOffen = true
}
~ varianteKoenigDerHuegelGelernt = true
// Roman Kapitel 60: König der Hügel; Ambrose: „Wie wir alle.“ Es klingt nicht traurig.
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 12): Abe hält im Bild ein Fernrohr, das Netz hängt am Gestell, der Turm ist rot mit weißem Band.
In front of the lighthouse, red with a white band, {abeVorgestellt:Abe|a man} stands beside a net hung out to dry, a spyglass in his hand, and looks at the water. #sprecher:erzaehler #musik:leuchtturm
{not abeVorgestellt:
    ~ abeVorgestellt = true
    Abe Lindgren. I look after the tower, and the tower looks after the ships. #sprecher:abe #stimmung:laechelt
}
King of the Hill. You know it? #sprecher:abe #stimmung:laechelt
Whoever gets their king to the center first, onto one of the four squares, wins. #sprecher:abe #stimmung:laechelt
The captains played it here while they waited for better weather. The king has to get into harbor. #sprecher:abe #stimmung:laechelt
{not abschiedGesehen:
    The king has to reach the lighthouse. Like all of us. #sprecher:ambrose #stimmung:froh
    It doesn't sound sad. You act as if you hadn't heard it. #sprecher:erzaehler
}
-> abe_angebot

// König der Hügel wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur erzählt).
=== abe_angebot ===
+ [Play a game]
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 12): Das Brett liegt im Bild schon auf der Kiste.
    Abe folds up the spyglass and straightens the board on the crate. #sprecher:erzaehler
    {lehreKoenigDerHuegelOffen: -> lehre_abe}
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [“Another time.”]
    The tower will stand a while yet. #sprecher:abe #stimmung:laechelt
    -> END

=== abe_koenigderhuegel_danach ===
{lehrpartieGespielt: -> lehre_abe_danach}
{ausgangWegGhostCapitalKoenigDerHuegel:
- "sieg":
    {endeWegGhostCapitalKoenigDerHuegel == "matt":Mate instead of harbor. That gets you home in this weather too. Respect.|In harbor. In this weather, respect.} #sprecher:abe #stimmung:froh
    {not logbuchSeiteGegeben:
        ~ logbuchSeiteGegeben = true
        He tears a page out of his logbook and writes something on it: {endeWegGhostCapitalKoenigDerHuegel == "matt":“Today a king went down in the storm.”|“Today the king came into harbor.”} #sprecher:erzaehler
        ~ gibFund("logbuchSeite")
    }
    -> abe_angebot
- "remis":
    Nobody in harbor. Then you'll both wait for better weather. #sprecher:abe #stimmung:laechelt
    -> abe_angebot
- else:
    {endeWegGhostCapitalKoenigDerHuegel == "variante":My king reached the center first. Yours waited on the shore too long.|Yours never saw the harbor. It happens, in this weather.} #sprecher:abe #stimmung:laechelt
    -> abe_angebot
}
-> END

// ---------------------------------------------------------------- Rätseltafel, Fund und Rückweg

=== tafel ===
{wegGhostCapitalTafelBestanden:
    Someone has drawn a lighthouse in chalk on the board by the shore path. Below it: “Solved.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegGhostCapitalTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
A board with three diagrams stands by the shore path: “In the endgame the king is a piece. Bring it forward!” #sprecher:erzaehler
+ [Solve the puzzles]
    ~ beginneAufgaben("wegGhostCapital.tafel")
    -> END
+ [Walk on]
    -> END

=== fund_linse ===
{linseGefunden:
    Where the lens stood there is only a pale patch in the dust. #sprecher:erzaehler
    -> END
}
In the keeper's house an old lens of thick glass stands on a stand, almost as big as a child. #sprecher:erzaehler
{not abeVorgestellt:
    ~ abeVorgestellt = true
    A man with a netting needle stands in the doorway and comes in. #sprecher:erzaehler #gehe:abeWaerterhaus>held
    Abe Lindgren, I look after the tower here. #sprecher:abe #stimmung:laechelt
}
// Plausibilität (11.12.2026): Abe hat einen Grund, die Linse herzugeben (die neue brennt, die alte soll nicht im Schuppen verstauben).
That one brought a hundred ships home. Since the new one's been burning, it just sits here in the dust. #sprecher:abe #stimmung:laechelt #gehe:abeWaerterhaus>held
You're on your way home, sooner or later. Take it along, then it lights one more home. #sprecher:abe #stimmung:laechelt
{not abeGetroffen:
    My board is out by the tower. Come by before you move on. #sprecher:abe #stimmung:laechelt
}
~ gibFund("leuchtturmlinse")
~ linseGefunden = true
-> END

=== zurueck_ghost ===
The path leads back west, to Ghost Town. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Sperre S12 am Seeufer (Runde 6)

=== weiter_leuchtturm ===
~ capitalZugang = fernpartieGespielt and novaBitteGehoert
{not capitalZugang:
    The guard pushes a barrier in front of the shore path. #sprecher:erzaehler
    “Registered players only today. Tomorrow, maybe.” #sprecher:erzaehler
    You think of Ghost Town. And of Nova. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Der Weltschachtag (Runde 6)
// Dokument 15, 2.13. Simultan gegen fünf Bekannte (partieformen.json, wegGhostCapital.simultan: fünf
// Stellungsduelle aus Kapitel 6, Abschnitt 6.8, „Den Vorteil verwerten“; drei Punkte bestehen),
// Abes Partie gegen das Publikum (erzählt).

=== ereignis_weltschachtag ===
{
- weltschachtagErledigt: -> weltschachtag_danach
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> weltschachtag_nochmal
- weltschachtagBegonnen: -> weltschachtag_angebot
}
~ weltschachtagBegonnen = true
On the shore stands a stage with two flags, black and white. In front of it a long table with five boards. The five opponents are already seated; you know most of them. #sprecher:erzaehler
// Plausibilität Nebenquests (11.12.2026): Grund, warum die Gegner aus fünf Städten am See sitzen.
{abschiedGesehen:They were all at the championship at the Capital Arena and are staying by the lake for a few more days.|They are all on their way to the championship at the Capital Arena.} The special ferry for World Chess Day dropped them off here. #sprecher:erzaehler
{not abeVorgestellt:
    ~ abeVorgestellt = true
    Abe Lindgren, lighthouse keeper. Today I'm also the arbiter. #sprecher:abe #stimmung:laechelt
}
World Chess Day! FIDE was founded on July 20, 1924, and today the whole shore is playing. #sprecher:abe #stimmung:laechelt
Five boards, five opponents, and you go from board to board. Like the great masters. #sprecher:abe #stimmung:laechelt
There's already a position on every board where you're better. Now you just have to bring it home. #sprecher:abe #stimmung:laechelt
-> weltschachtag_angebot

// Die fünf Gegner an der langen Tafel (Befund des Autors, 28.12.2026: dort saßen Fremde). Jeder sitzt an
// dem Brett, an dem man gegen ihn spielt (simultan1 bis simultan5 von links nach rechts). Wer zuerst
// jemanden an der Tafel anspricht, wird zu Abe geschickt; danach beginnt das Simultan auch hier.
=== tafel_slick ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
Five boards at once? Then you'll be tired by the time you get to mine. #sprecher:slick #stimmung:laechelt
-> tafel_weiter

=== tafel_big_joe ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
You walk, I sit. That's how I like chess. #sprecher:bigJoe #stimmung:laechelt
-> tafel_weiter

=== tafel_okafor ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
On my board you have Black. Take your time, only the lake whispers here. #sprecher:okafor #stimmung:laechelt
-> tafel_weiter

=== tafel_celeste ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
No laptop today. Just the board and the waves. #sprecher:celeste #stimmung:laechelt
-> tafel_weiter

=== tafel_hollis ===
{
- wegGhostCapitalSimultanBestanden: -> weltschachtag_abschluss
- ausgangWegGhostCapitalSimultan5 != "" and ausgangWegGhostCapitalSimultan5 != "abgebrochen": -> tafel_nochmal
}
I only play outdoors. This is just right. #sprecher:hollis #stimmung:laechelt
-> tafel_weiter

=== tafel_nochmal ===
Not enough yet, you need three points. The boards are already set up again. #sprecher:erzaehler
-> tafel_weiter

=== tafel_weiter ===
{not weltschachtagBegonnen:
    The arbiter stands up front by the stage. It only starts with him. #sprecher:erzaehler
    -> END
}
+ [Start the simul]
    ~ beginneSimultan("wegGhostCapital.simultan")
    -> END
+ [Not yet]
    -> END

=== weltschachtag_angebot ===
+ [Start the simul]
    ~ beginneSimultan("wegGhostCapital.simultan")
    -> END
+ [“In a moment. Ice cream first.”]
    The ice cream melts, the boards don't. We'll wait. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
    -> END

=== weltschachtag_nochmal ===
Not quite. An advantage is like a fish on the line: you still have to land it – another round? #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
-> weltschachtag_angebot

=== weltschachtag_abschluss ===
Five boards, five hands over the table. Everyone applauds, even those who lost. #sprecher:erzaehler
And now the game against the world. I play against everyone here, and everyone votes on the next move. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
You get to make one suggestion. #sprecher:abe #stimmung:laechelt
+ [Suggest the knight to the center]
    -> weltschachtag_funk
+ [Suggest castling]
    -> weltschachtag_funk

=== weltschachtag_funk ===
~ abeFunkpartie = true
The audience raises their hands. Your move wins the vote. #sprecher:erzaehler
Abe scratches his head and smiles. #sprecher:erzaehler
Good vote. That goes in the logbook. #sprecher:abe #stimmung:laechelt #schwenk:abeUfer
And a photo for you, so you won't forget the day. #sprecher:abe #stimmung:laechelt
~ gibFund("fotoWeltschachtag")
{not abschiedGesehen:
    So many people at one board. That's how it used to be on the quay, at the barrels. #sprecher:ambrose #stimmung:friedlich
}
// Erst am Schluss: Dann gehen Abe und die fünf Gegner; wer vorher neu lädt, bekommt den Abschluss noch einmal.
~ weltschachtagErledigt = true
-> END

=== weltschachtag_danach ===
{~The stage is still up, and the boards stay until evening.|The ice cream truck has a “Castling” flavor today: vanilla with a chocolate core.|Abe is still radioing the game against the world across the whole country.} #sprecher:erzaehler
-> END

=== plakat_weltschachtag ===
{angesehenPlakatWeltschachtag:
    “July 20. World Chess Day at the lakeshore.” #sprecher:erzaehler
    -> END
}
~ angesehenPlakatWeltschachtag = true
At the foot of the lighthouse stands a sign: “July 20. World Chess Day at the lakeshore. All boards welcome.” #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Odette Finch (Ende der Finch-Jagd, 15, 1.1)
// Fünfzehn Figuren: zehn an den Wegen, je eine im Steinbruch, in der Sternwarte, auf der Pelikaninsel,
// auf der Hochebene und im Bayou; den König gibt Odette selbst. Odette zählt die Funde der Hülle
// (gefundenFinch…), nicht finchFiguren: Ein Fund steht sofort im Spielstand, so kann kein Neuladen
// mitten in einem Fund-Dialog die Zählung verstellen (Chaos-Prüfung, 14.11.2026). Ihr Hinweis nennt
// das Versteck der ersten fehlenden Figur, damit niemand die ganze Welt absuchen muss. Ab 15 Figuren stellt sie Schwarz auf: das Meisterproblem
// ist die Falle von Légal mit allen 16 weißen Figuren (Vorführung finchFalle, Lösung 5.Sxe5!), hier als
// Stellungsduell wegGhostCapital.meisterproblem, bis die Form „Weiß zieht und gewinnt“ fertig ist.

=== odette ===
{not amplatz: -> odette_unterwegs}
{
- finchErledigt: -> odette_danach
- ausgangWegGhostCapitalMeisterproblem == "sieg": -> odette_geloest
- finchKoenigErhalten: -> odette_nochmal
- finchGefunden() >= 15: -> odette_koenig
- not odetteGetroffen: -> odette_erstes
- else: -> odette_hinweis
}

=== odette_erstes ===
~ odetteGetroffen = true
~ odetteAmSee = true
Next to the bench stands an old lady who laughs when she sees you. #sprecher:erzaehler
Odette Finch. My RV is called Gambit, and I'm waiting here for someone to find my pieces. #sprecher:odette #stimmung:laechelt
-> odette_hinweis

=== odette_hinweis ===
{finchGefunden() == 0:
    Sixteen white boxwood pieces, fifteen of them lying along the paths. Wherever a little finch sits, it's worth a look. #sprecher:odette #stimmung:laechelt
- else:
    You have {finchGefunden()} of 15. I'll give you a hint for one: it's {finchVersteck()}. #sprecher:odette #stimmung:laechelt
}
-> END

// Wie viele der fünfzehn Figuren gefunden sind (Funde der Hülle).
=== function finchGefunden() ===
~ return eins(gefundenFinchBauerA) + eins(gefundenFinchSpringerA) + eins(gefundenFinchLaeuferA) + eins(gefundenFinchBauerF) + eins(gefundenFinchBauerG) + eins(gefundenFinchBauerB) + eins(gefundenFinchBauerH) + eins(gefundenFinchTurmA) + eins(gefundenFinchBauerC) + eins(gefundenFinchLaeuferB) + eins(gefundenFinchSpringerB) + eins(gefundenFinchTurmB) + eins(gefundenFinchBauerD) + eins(gefundenFinchDame) + eins(gefundenFinchBauerE)

=== function eins(wahr) ===
{wahr:
    ~ return 1
}
~ return 0

// Das Versteck der ersten fehlenden Figur in der Reihenfolge der Reise.
=== function finchVersteck() ===
{
- not gefundenFinchBauerA:
    ~ return "at the bench on the river path, just past Maple Falls"
- not gefundenFinchSpringerA:
    ~ return "in a hollow log on the road to Riverton"
- not gefundenFinchLaeuferA:
    ~ return "at the foot of the bridge on the road to Ironwood"
- not gefundenFinchBauerF:
    ~ return "in the Old Quarry"
- not gefundenFinchBauerG:
    ~ return "in the observatory by the canyon"
- not gefundenFinchBauerB:
    ~ return "in a flower tub at the rest stop on the highway to Silicon Bay"
- not gefundenFinchBauerH:
    ~ return "on Pelican Island"
- not gefundenFinchTurmA:
    ~ return "in the life-ring box at the ferry landing, on the coast road to Port Delacroix"
- not gefundenFinchBauerC:
    ~ return "by a fish trap on the dock in the bayou"
- not gefundenFinchLaeuferB:
    ~ return "in a crack by the rock arch in the canyon"
- not gefundenFinchSpringerB:
    ~ return "in the window box at the motel on the way up into the mountains"
- not gefundenFinchTurmB:
    ~ return "in the sports-equipment crate at the school on the high plateau"
- not gefundenFinchBauerD:
    ~ return "under a boardwalk at the geyser basin"
- not gefundenFinchDame:
    ~ return "in the fork of a branch by the giant trees on the long trail"
- not gefundenFinchBauerE:
    ~ return "at the lookout on the canyon rim on the way to Echo Canyon"
- else:
    ~ return "already with you"
}

=== odette_koenig ===
~ finchKoenigErhalten = true
All fifteen! You're faster than the last three put together. #sprecher:odette #stimmung:ueberrascht
Here's the white king. I had it in my pocket the whole time. #sprecher:odette #stimmung:laechelt
Now I'll set up Black. #sprecher:odette #stimmung:laechelt
~ gibFund("finchKoenig")
White to move and win. Finch's last trap, and the oldest. #sprecher:odette #stimmung:nachdenklich
+ [Solve the master problem]
    ~ beginnePartie("wegGhostCapital.meisterproblem")
    -> END
+ [“I'll be back.”]
    I'm not going anywhere. Neither is my RV, it doesn't start well. #sprecher:odette #stimmung:lacht
    -> END

=== odette_nochmal ===
Once more? White to move and win. #sprecher:odette #stimmung:laechelt
Look at the knight, and then look at your queen. #sprecher:odette #stimmung:laechelt
+ [Try the master problem again]
    ~ beginnePartie("wegGhostCapital.meisterproblem")
    -> END
+ [“Another time.”]
    -> END

=== odette_geloest ===
~ finchErledigt = true
Solved! Then the set is yours. #sprecher:odette #stimmung:laechelt
Finch's boxwood, sixteen white, sixteen black. #sprecher:odette #stimmung:laechelt
~ gibFund("finchsBuchsbaum")
And now I'll show you where the trap comes from. Légal set it in Paris around 1750. #sprecher:odette #stimmung:laechelt
~ zeigeVorfuehrung("finchFalle")
{not abschiedGesehen:
    A problem wants to be solved. This one has waited a long time. #sprecher:ambrose #stimmung:friedlich
}
-> END

=== odette_danach ===
{~I'm already composing the next one. This time I'll hide it on the moon.|Gambit's starting again. Maybe I'll drive to the sea.|Whoever builds a trap is happiest when someone finds the way out.} #sprecher:odette #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Der Wanderer (Buchseiten, 15, 1.2)
// Er sitzt am Weg neben der Tafel. Für jede Seite fünf Münzen (über den Fund); hier dankt er nur.
// Das gedruckte Buch schenkt er nach dem Finale in Capital (capital-arena-aussen.wanderer_buch).

=== wanderer ===
{
- buchseiten == 0 and not wandererGetroffen: -> wanderer_erstes
- buchseiten > wandererSeitenZurueck: -> wanderer_seiten
- else: -> wanderer_danach
}

=== wanderer_erstes ===
~ wandererGetroffen = true
A man with a yellow backpack sits on the bench by the path, counting the pages in his book. #sprecher:erzaehler
My old chess book. It's falling apart, and on every path the wind took a page from me. Thirteen are missing. #sprecher:wanderer #stimmung:nachdenklich
-> END

=== wanderer_seiten ===
{not wandererGetroffen: A man with a yellow backpack sits on the bench by the path, counting the pages in his book. Then he sees what you have in your hand. #sprecher:erzaehler}
~ wandererGetroffen = true
~ wandererSeitenZurueck = buchseiten
You've got my pages! Wait, I'll smooth them out, every single one. #sprecher:wanderer #stimmung:ueberrascht
~ temp kommentiert = 0
~ temp uebrig = 0
{gefundenSeite00 and not wandererSeite00Gelesen:
    ~ wandererSeite00Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        The one from the grass by the country road. It was the first to fly off, just past Maple Falls. #sprecher:wanderer #stimmung:laechelt
        Everything is still in its place. From here, every game is possible. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite00
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite01 and not wandererSeite01Gelesen:
    ~ wandererSeite01Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Gravel in the corners. That one lay by the railroad embankment, didn't it? The train surely carried it a while. #sprecher:wanderer #stimmung:laechelt
        The king who goes for an early walk. I did it once too. Only once. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite01
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite02 and not wandererSeite02Gelesen:
    ~ wandererSeite02Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        // Plausibilität Nebenquests (11.12.2026): Er verliert die Seiten selbst unterwegs (wanderer_erstes); diese riss ihm der Wind auf der Fähre weg.
        Salt on the edge. The wind tore this one out of my hand on the ferry. I thought it was in the sea. #sprecher:wanderer #stimmung:laechelt
        The bishop presses, and Black asks back with a pawn. That's how two old acquaintances talk. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite02
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite03 and not wandererSeite03Gelesen:
    ~ wandererSeite03Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        The one from the plateau. The wind up there makes you keep every position in your head. #sprecher:wanderer #stimmung:laechelt
        A pawn gone, open roads instead. Brave people started like that. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite03
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite04 and not wandererSeite04Gelesen:
    ~ wandererSeite04Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        A coffee ring. Of course, the rest stop. People who wait there like to calculate. #sprecher:wanderer #stimmung:laechelt
        A bishop that feels too comfortable. Two pawn moves and it never gets out. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite04
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite05 and not wandererSeite05Gelesen:
    ~ wandererSeite05Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Moss on the back. Nothing dries in the bayou. I'll put it under the mattress tonight. #sprecher:wanderer #stimmung:laechelt
        Two pawns one behind the other. They can't protect each other and get in each other's way. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite05
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite06 and not wandererSeite06Gelesen:
    ~ wandererSeite06Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Red dust. That one lay under the rock arch, I can tell by the color. #sprecher:wanderer #stimmung:laechelt
        The chains are locked. Now each side runs on its own wing, and whoever arrives first wins. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite06
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite07 and not wandererSeite07Gelesen:
    ~ wandererSeite07Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        The one from the canal, and still dry. I wouldn't have expected that of it. #sprecher:wanderer #stimmung:laechelt
        One knight, king and queen at once. A good day needs nothing more. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite07
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite08 and not wandererSeite08Gelesen:
    ~ wandererSeite08Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        A tire print right across the pieces. They're all still standing on their squares. #sprecher:wanderer #stimmung:laechelt
        First the king, then the pawn. Whoever turns that around often keeps only the king. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite08
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite09 and not wandererSeite09Gelesen:
    ~ wandererSeite09Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        This one took shelter in the storm cellar. Clever sheet. #sprecher:wanderer #stimmung:laechelt
        Rook endings are almost always drawn, they say. That almost has cost me many games. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite09
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite10 and not wandererSeite10Gelesen:
    ~ wandererSeite10Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Among the giant sequoias? Every position looks small there. Here it's big again. #sprecher:wanderer #stimmung:laechelt
        A king doing two things at once: chasing the other pawn and helping his own. And in the end it's enough. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite10
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite11 and not wandererSeite11Gelesen:
    ~ wandererSeite11Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Oil stains. This one spent the night in an old workshop. #sprecher:wanderer #stimmung:laechelt
        The game from the opera box. White developed, Black counted pawns. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite11
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{gefundenSeite12 and not wandererSeite12Gelesen:
    ~ wandererSeite12Gelesen = true
    {
    - kommentiert < WANDERER_KOMMENTARE:
        Still damp from the lake. I nearly gave up on it. #sprecher:wanderer #stimmung:laechelt
        In the end you always ask the same: what's the threat, what do I want? After that, moving is easier. #sprecher:wanderer #stimmung:nachdenklich #brett:fund.seite12
        ~ kommentiert = kommentiert + 1
    - else:
        ~ uebrig = uebrig + 1
    }
}
{uebrig > 0:
    I'll read the others later, in peace. #sprecher:wanderer #stimmung:laechelt
}
{buchseiten >= 13:
    All thirteen. Now I'll have them bound back in. #sprecher:wanderer #stimmung:laechelt
    Come visit me on the plaza in front of the Capital Arena. #sprecher:wanderer #stimmung:laechelt
- else:
    {buchseiten} of 13. The rest are still somewhere between here and Maple Falls. #sprecher:wanderer #stimmung:laechelt
}
-> END

=== wanderer_danach ===
{~Every page took its own path. I should have tied them down.|I've been carrying that book around for years. Every page has a position that means something to me.|The wind here is friendlier. It only takes hats.} #sprecher:wanderer #stimmung:laechelt
{wandererSeitenZurueck < 13: There were thirteen, and I have {wandererSeitenZurueck} of them back. {wandererSeitenZurueck == 12:The last one is still|The rest are} along the roads between the towns, wherever the wind set {wandererSeitenZurueck == 12:it|them} down. #sprecher:wanderer #stimmung:nachdenklich}
-> END

=== seite12 ===
{seite12Gefunden:
    Only the water rocks at the landing now. #sprecher:erzaehler
    -> END
}
A sheet is stuck to a post at the landing. A loose page with a single chess diagram. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “What's the threat? What do I want? Only then move.” #sprecher:erzaehler #brett:fund.seite12
~ seite12Gefunden = true
~ buchseiten = buchseiten + 1
~ gibFund("seite12")
-> END

// ---------------------------------------------------------------- Ansehen am Seeufer (Runde 6)

=== faehrterminal ===
{angesehenFaehrterminal:
    A note hangs on the timetable: “Special trip on July 20, World Chess Day.” #sprecher:erzaehler
    -> END
}
~ angesehenFaehrterminal = true
A small ferry terminal with a timetable under glass. The ferry crosses the lake twice a day, three times on Sundays. #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt odette zu manchen Stunden
// woanders hin (Bank am Seeufer);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== odette_unterwegs ===
{
- tageszeit == "morgen":
    Odette Finch is standing on the lakeshore, pant legs rolled up, throwing breadcrumbs into the grass for the finches. #sprecher:erzaehler
    Mornings the finches come first. At nine I'm at the lighthouse. #sprecher:odette #stimmung:laechelt
- tageszeit == "tag":
    Odette Finch is standing by a flat rock eating a sandwich. She leaves the crumbs for the finches. #sprecher:erzaehler
    Lunch. The finches and I share. #sprecher:odette #stimmung:laechelt
- else:
    Odette Finch sits on a bench by the lake, a blanket over her knees, scattering breadcrumbs in the grass. For tomorrow morning. #sprecher:erzaehler
    Have a seat. The lake is big enough for two. #sprecher:odette #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== abe_unterwegs ===
{hierKarte == "wegGhostCapital.waerterhaus":
    {abeGetroffen:Abe|An old man in a keeper's jacket} is standing at the table in the keeper's house, buttoning his jacket. #sprecher:erzaehler
    Mats had the night, I've got the day. At ten I'll be at the tower. #sprecher:abe #stimmung:laechelt
    -> END
}
{abeGetroffen:Abe|An old man in a keeper's jacket} is standing on the lakeshore, looking across at the lighthouse, hands behind his back. #sprecher:erzaehler
Lunch. At two I'm back at the tower. #sprecher:abe #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_abe ===
We'll make the first trip in calm seas. I'll leave you room, and it doesn't count. #sprecher:abe #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreKoenigDerHuegelOffen = false
    ~ beginneLehrpartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreKoenigDerHuegelOffen = false
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END

=== lehre_abe_danach ===
{lehrpartieAusgang:
- "sieg": You made it. Now you know the way in. #sprecher:abe #stimmung:froh
- "remis": A draw in calm seas. That's good for the nerves too. #sprecher:abe #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigDerHuegelOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:abe #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Turned around? A smart captain knows when to wait.|Capsized in calm seas. It happens. Keep an eye on the center.} #sprecher:abe #stimmung:nachdenklich
}
Now for real? #sprecher:abe #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegGhostCapital.koenigDerHuegel")
    -> END
+ [“Not now.”]
    -> END
