// Ort: Waschsalon von Cedar Creek (Akt 1). Figur: Mr. Boateng. Gegenstand: Trockner.
//
// Szene der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 17 Die Stellung auf dem
// Trockner (Rätsel-Quest cedarCreek.trockner, Grundreihenmatt in zwei, Kapitel 7, Abschnitt 7.4).
// Einstiege wie in orte.json: „boateng“, „trockner“. Die Quest beginnt mit dem ersten Gespräch
// (Knoten boateng_erstes_treffen); der Trockner bietet das Rätsel erst danach an, damit die Runde
// nicht vor dem Start der Quest gelöst wird.
// trocknerStellungBestanden setzt die Hülle (regeln/dialogvariablen.ts).

EXTERNAL beginneAufgaben(runde)
EXTERNAL schalteSteckbrief(gegner, zeile)

VAR boatengGetroffen = false
VAR boatengLagos = false
VAR trocknerStellungBestanden = false
VAR maeGetroffen = false
VAR formularGefunden = false
VAR formularEntziffert = false
VAR okaforGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR hierKarte = ""
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== boateng ===
{not amplatz: -> boateng_unterwegs}
{
- not boatengGetroffen: -> boateng_erstes_treffen
- formularGefunden and not formularEntziffert: -> boateng_formular
- trocknerStellungBestanden and not boatengLagos: -> boateng_lagos
- trocknerStellungBestanden: -> boateng_alltag
- else: -> boateng_wartet
}

=== boateng_erstes_treffen ===
// Runde 11 (VC45, VC51, Roman Kapitel 11): Bild statt Vorstellung; das Brummen von Anfang an.
// Dauergeräusch und Radio kommen von der Karte (waschmaschine, 21_Klangplan.md B1).
~ boatengGetroffen = true
// Auftragslogik (1.12.2026): Vorher „Mrs. Okafor hat dich mit einem Sack Tischdecken herübergeschickt“,
// ohne dass sie je darum gebeten hätte und ohne Übergabe. Der Waschsalon liegt einfach gegenüber.
Machines hum, warm air, the smell of soap. At the counter next to the vending machine stands an old man with very large, calm hands, a basket of colorful laundry beside him. #sprecher:erzaehler #klang:waschmaschine
That position there has been up since Monday. #sprecher:boateng #stimmung:nachdenklich
The machine spins, you think. Both take twelve minutes. #sprecher:boateng #stimmung:laechelt
Every week there's a new position taped to that dryer. Whoever solves it gets one free wash. #sprecher:boateng #stimmung:laechelt
* [“I'll give it a try.”]
    Go ahead. Mate in two. #sprecher:boateng #stimmung:laechelt
* [“I don't have any laundry with me.”]
    Then you'll have a voucher for next time. That's something too. #sprecher:boateng #stimmung:laechelt
- -> END

=== boateng_wartet ===
The machine's almost done. Are you? #sprecher:boateng #stimmung:laechelt
-> END

=== trockner ===
{
- not boatengGetroffen:
    A board is taped to one of the dryers. Next to it, a note: “Please ask the owner.” #sprecher:erzaehler
    -> END
- trocknerStellungBestanden:
    A new position is already taped to the dryer. For next week. #sprecher:erzaehler
    -> END
- else: -> trockner_raetsel
}

=== trockner_raetsel ===
// Gutachten K1.15: Ambrose schweigt im Waschsalon; der Held findet es selbst.
The pieces tremble slightly because the machine is running. Mate in two. #sprecher:erzaehler #klang:trockner_figuren
* [Solve the position]
    ~ beginneAufgaben("cedarCreek.trocknerStellung")
    -> END
* [Not now]
    -> END

=== boateng_lagos ===
// Runde 11 (VC47 bis VC50, Roman Kapitel 11): Die Lagos-Geschichte als Pointe, Ambrose schweigt.
// Danach steht die Geschichte als Steckbriefzeile von Mrs. Okafor im Clubtagebuch.
~ boatengLagos = true
Mr. Boateng nods, pulls off the packing tape and sets up a new position. #sprecher:erzaehler
A young woman showed me the old one. Fifty years ago. #sprecher:boateng #stimmung:nachdenklich
She came from Lagos and played tournaments all over the state. #sprecher:boateng #stimmung:nachdenklich
The men didn't like that. #sprecher:boateng #stimmung:bitter
He smiles down at the board. #sprecher:erzaehler
She waited. Always. #sprecher:boateng #stimmung:froh
Until someone attacked too soon. #sprecher:boateng #stimmung:froh
* [“What became of her?”]
    He smooths out the packing tape. #sprecher:erzaehler #pause:2
* [Don't ask]
    He smooths out the packing tape and takes his time. #sprecher:erzaehler #pause:2
- She puts books on shelves. Next door. #sprecher:boateng #stimmung:laechelt
// Steckbrief von Mrs. Okafor, Zeile 3 (Freitext steckbrief.okafor.lagos, gegner.json).
~ schalteSteckbrief("cedarCreek.okafor", 3)
-> END

=== boateng_alltag ===
{~The machine spins, you think. Both take twelve minutes.|Your voucher's good. Come back with laundry.|Next week a smothered mate. Don't tell anyone.} #sprecher:boateng #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Das alte Partieformular (E4.1)
// Quest cedarCreek.partieformular: beginnt mit boateng_formular, erledigt mit
// boateng_formular_entziffert (Partiefragment 2). Voraussetzung ist der Fund formular1857 auf
// Route 1; formularGefunden setzt weg-maple-cedar.ink, weil die Hülle Funde nicht als
// Dialogvariable meldet.

=== boateng_formular ===
// Plausibilität Akt 1 (11.12.2026): Niemand hatte {held} zu Mr. Boateng geschickt. Jetzt fällt ihm das
// Formular am Ladentisch auf, und warum er die alte Schrift lesen kann, sagt er gleich.
You set your backpack on the counter. On top lies the yellowed score sheet from the tin box. Mr. Boateng sees it and puts on a second pair of glasses. #sprecher:erzaehler
Oh. That's old. #sprecher:boateng #stimmung:ueberrascht
Very old. Give me a moment and one load of laundry's worth of time. #sprecher:boateng #stimmung:nachdenklich
-> boateng_formular_entziffert

=== boateng_formular_entziffert ===
~ formularEntziffert = true
That's an old hand. My grandfather still wrote like that; he was a teacher in Accra. #sprecher:boateng #stimmung:nachdenklich
The moves are in the old English notation, K for King, Kt for Knight. #sprecher:boateng #stimmung:nachdenklich
Line by line he writes the moves out in modern notation on a slip of paper and hands it to you. #sprecher:erzaehler
// Gutachten K1.6: Welche Partie es ist, bleibt offen bis zum Steg.
{not ambroseDa():
    They are his moves. In his own hand. #sprecher:erzaehler #pause:2
- else:
    Those are my moves. In my own hand. #sprecher:ambrose #stimmung:traurig #pause:2
    I had forgotten how I used to write. #sprecher:ambrose #stimmung:nachdenklich
}
* [“Thank you, Mr. Boateng.”]
    My pleasure. Bring more if you find any. #sprecher:boateng #stimmung:laechelt
* [“Your grandfather taught you that?”]
    Every Sunday, with ink and a ruler. He was strict, and I'm still grateful to him. #sprecher:boateng #stimmung:laechelt
- -> END

// Gutachten K1.15: nach der Trocknerrunde von selbst (runden.json „danach“). Mae hat dem Helden
// das Bild vorher gezeigt (Roman Kapitel 12); ohne Mae nur die Maschine.
=== trockner_danach ===
{trocknerStellungBestanden:
    // Abschluss der Quest (2.1.2027): Mr. Boatengs Lohn stand nirgends, und er ist nicht immer da.
    {maeGetroffen: There's a picture like that in Mae's notebook. #sprecher:erzaehler|The machine spins. The pieces hold. #sprecher:erzaehler}
    At the bottom of the note, in small print: “Solved it? Then one wash is yours.” #sprecher:erzaehler
- else:
    The machine keeps running. So does the position. #sprecher:erzaehler
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt boateng zu manchen Stunden
// woanders hin (grüne Bank am Bahnsteig);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== boateng_unterwegs ===
// S3 (9.12.2026): Der Wäschekorb (cc4Waeschekorb) steht rechts neben der grünen Bank.
{hierKarte == "cedarCreek.bibliothek":Mr. Boateng sits in the reading room in front of an open newspaper, his eyes closed.|{ablauf == "nacht": Mr. Boateng is still sitting on the green bench on the platform. The laundromat windows are dark.|Mr. Boateng sits on the green bench on the platform, the laundry basket beside him, watching the tracks.}} #sprecher:erzaehler
{hierKarte == "cedarCreek.bibliothek":Lunch break. At least nothing spins in here.|The machines are done for the day. So am I, for a bit.} #sprecher:boateng #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
