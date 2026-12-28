// Ort: Archiv im Keller der Stadtbibliothek von Cedar Creek (Akt 1). Gegenstände: Karton
// (Auslöser karton1858), Programmheft.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 18 Das Archiv (Hilfe-Quest
// cedarCreek.archivOrdnen), 19 1858 (akt1.erzaehlung1858, Hauptquest cedarCreek.archiv1858),
// 20 Erinnerung: New York, 1857 (Zugerraten der Partie klassik-paulsen-morphy, Runde
// cedarCreek.erinnerungNewYork). Einstiege wie in orte.json: „karton“, „programmheft“.
// Gutachten Teil K (13.11.2026): Oktober 1858 (K1.1), „Gleich.“ statt „Später.“ (K1.5), die Reibung
// nach New York in beiden Zweigen; programmheft_danach startet nach der Runde von selbst
// (runden.json „danach“, K1.7), Hale und Treppe im Stamm (K1.8).
// Den Karton 1850–1859 gibt es nach dem Umräumen oder nach dem Clubkampf (Bibel, Szene 18).
// Ambrose erwähnt 1866 nicht und nennt Hales Vornamen nicht (Bibel, Szene 19).
// Runde 11 (Roman, Kapitel 12; Dialogprüfung B2, VC53 bis VC73): Ordnen als stilles Tragen mit
// einem Verlust; 1858 nach dem Roman (Abwehr, Saal, Turm, „Hat es gestimmt?“ – „Nein.“, der stille
// Läuferzug); „Später“ an den ersten Tag gebunden (ersterTagSpaeter aus maple-falls-dachboden.ink);
// nach der Erinnerung an New York nennt Ambrose {held} zum ersten Mal beim Namen
// (ambroseNenntNamen, Knoten name_im_archiv). In Akt 1 glaubt Ambrose, das Opfer sei falsch
// gewesen; die Auflösung kommt in Akt 3 (roman/akt1_befunde.md, Abschnitt 7).
// Klang nach 21_Klangplan.md (S14 bis S17); Bilder zeitung1858, stellung1858, erinnerungNewYork.
// Eine Porträtfassung „alt“ für Ambrose ab „Leg es weg“ gibt es noch nicht (bis dahin bitter).
//
// Variablen: erinnerungNewYorkBestanden und nadelCedarCreek setzt die Hülle
// (regeln/dialogvariablen.ts); die übrigen setzt Ink selbst.

EXTERNAL beginneAufgaben(runde)

VAR rivalin = false
VAR rivale = "Victor"
VAR rv_er = "er"
VAR rv_Er = "Er"
VAR rv_ihn = "ihn"
VAR rv_Ihn = "Ihn"
VAR rv_ihm = "ihm"
VAR rv_Ihm = "Ihm"
VAR rv_sein = "sein"
VAR rv_Sein = "Sein"
VAR held = "Du"
VAR ambroseVertrauen = 0
VAR kenntHale = false
VAR okaforGetroffen = false
VAR archivGeordnet = false
VAR ordnenAngeboten = false
// Das Archiv einmal betreten (Eingang der Karte, orte.json).
VAR archivBetreten = false
VAR erzaehlung1858Gesehen = false
VAR erinnerungNewYorkBestanden = false
VAR nadelCedarCreek = 0
VAR ersterTagSpaeter = false
VAR ambroseNenntNamen = false
VAR endeAkt1Gesehen = false
VAR newYorkBesprochen = false
// Ausgang der Partie gegen Victor (setzt die Hülle): Der Vergleich „wie bei mir gegen Victor“
// passt nur nach einer Niederlage (Dialogprüfung, 17.11.2026).
VAR ausgangMapleFallsVictor = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Eingang
// Beim ersten Betreten des Archivs (orte.json, cedarCreek.archiv, eingang).

=== eingang ===
~ archivBetreten = true
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 22): Die Treppe ist gerade; der Text folgt dem Bild.
A steep wooden staircase leads down. It smells of books that got wet. #sprecher:erzaehler
A single lamp hangs from the ceiling on its cord. It flickers. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Karton

=== karton ===
{
- not okaforGetroffen: -> karton_fremd
- not archivGeordnet and (nadelCedarCreek == 0 or ordnenAngeboten): -> ordnen
- not erzaehlung1858Gesehen: -> karton_1858
- else: -> karton_alltag
}

=== karton_fremd ===
Boxes, boxes, boxes. Some of them are wet. #sprecher:erzaehler
Without permission you'd better not open anything here. #sprecher:erzaehler
Ask the lady with the book upstairs. Good manners demand it. #sprecher:ambrose #stimmung:nachdenklich
-> END

=== ordnen ===
// Wer einmal „Nicht jetzt“ gesagt hat, darf auch nach der Clubnadel noch ordnen (Quest
// cedarCreek.archivOrdnen beginnt hier; Befund der Gesamtsimulation).
~ ordnenAngeboten = true
// Anwesenheit (25.11.2026): Mrs. Okafor sprach hier, stand aber oben im Lesesaal. Jetzt wartet sie
// im Archiv an der Treppe (cedarCreek.okaforArchiv) und kommt herüber. Die beiden Zeilen vom Weg
// hinunter spielen beim Betreten des Archivs (eingang, Wunsch des Autors 26.11.: nichts streichen).
Mrs. Okafor comes over from the stairs. #sprecher:erzaehler #gehe:okaforArchiv>held
Here I am. All the decades in order, the early ones in the top row, the late ones in the bottom row. Just where the floor is dry. #sprecher:okafor #stimmung:laechelt
* [Get started]
    -> ordnen_wahl
* [Not now]
    No problem. The puddle isn't going anywhere. #sprecher:okafor #stimmung:lacht
    Unfortunately. #sprecher:okafor #stimmung:lacht
    -> END

=== ordnen_wahl ===
She reads out the years. “1830.” #sprecher:erzaehler
* [Bottom row]
    No. The top one. #sprecher:okafor #stimmung:laechelt
* [Top row]
    Good. #sprecher:okafor #stimmung:laechelt
- One box is so soaked that the bottom gives way. Newspapers slide out, brown and soft as autumn leaves. #sprecher:erzaehler
* [Pick them up]
    Leave them. #sprecher:okafor #stimmung:bitter
* [Leave them lying]
- Those are lost. You can't save everything. #sprecher:okafor #stimmung:bitter
She says it calmly. But she picks up every single one anyway. #sprecher:erzaehler #pause:2
The last box stands at the left end of the bottom row. It says “1850.” It stayed dry. #sprecher:erzaehler
* [Wipe off the dust]
* [Look inside, carefully]
- -> ordnen_fertig

=== ordnen_fertig ===
~ archivGeordnet = true
Where I come from we say: whoever only watches their own path falls into the hole beside it. #sprecher:okafor #stimmung:nachdenklich
I read the almanac and never looked in the box next to it. #sprecher:okafor #stimmung:bitter
I have to go up. Otherwise Prudence will close out the register wrong. You'll find your way. #sprecher:okafor #stimmung:laechelt
// Gehweg (gehweg.karten.test.ts, 7.12.2026): Das Ziel 10,2 lag in der Wand an der Treppe,
// Mrs. Okafor blieb stehen. Sie geht jetzt durch den Kellerausgang hinaus (auftrittsbild.ts).
Her steps on the wooden stairs. Then nothing. #sprecher:erzaehler #pause:2 #gehe:okaforArchiv>kellerAusgang
* [Open the box]
    -> karton_1858
* [Not now]
    -> END

// ---------------------------------------------------------------- 1858

=== karton_1858 ===
// Plausibilität Akt 1 (11.12.2026): woher eine Zeitung aus New Orleans in einen Keller in Cedar Creek kommt.
Below the years on the lid, smaller: “Estate of a collector. Chess papers from the South.” #sprecher:erzaehler
In the box lies an old newspaper, the print so small it swims before your eyes. #sprecher:erzaehler
“Crescent City Herald.” A date in October 1858. At the very bottom of the box lies a booklet. You put it on the reading table. #sprecher:erzaehler
-> erzaehlung_1858

=== erzaehlung_1858 ===
// Gutachten K1.8: Hale und die Treppe stehen im Stamm; die Wahlen sind nur Einwürfe.
~ erzaehlung1858Gesehen = true
On the third page, between an advertisement for ship passages and the price of cotton, there's a paragraph. #sprecher:erzaehler
“Mr. Hale, engineer, defeats Mr. Whitlock in their match, four to three.” #sprecher:erzaehler #bild:zeitung1858 #klang:zeitung
“Mr. Whitlock's sacrifice in the final game will long be discussed. Mr. Hale called it ‘remarkably unnecessary.’” #sprecher:erzaehler #musik:aus #pause:3
You read it twice. #sprecher:erzaehler
Put it away. #sprecher:ambrose #stimmung:bitter #pause:2
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 24): Ambrose geht als Begleiter hinter {held} her
// und steht bei den Kartons, nicht am Tisch; er geht auch nicht auf und ab.
He stands behind you among the boxes, far from the light of the lamp. For the first time he looks old. #sprecher:erzaehler
* [Hale. #gedanke]
    There are many. #sprecher:ambrose #stimmung:bitter
* [Ambrose. #gedanke]
- The lamp flickers. Somewhere water is dripping. #sprecher:erzaehler #pause:2
Four to three. Seven games, in a hall above a coffeehouse, and half the city stood on the stairs. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose.erinnerung
I was twenty-seven and the best they had. I knew it. #sprecher:ambrose #stimmung:bitter
That was the misfortune. #sprecher:ambrose #stimmung:bitter
* [And the other one? #gedanke]
* [Wait]
- He looks out over the boxes, as if someone were standing there. #sprecher:erzaehler
An engineer, a bridge builder from the North. He played the way you build a bridge. #sprecher:ambrose #stimmung:nachdenklich
Each stone on top of the last. Nothing superfluous, nothing beautiful. #sprecher:ambrose #stimmung:bitter
I found him unbearable. #sprecher:ambrose #stimmung:bitter
In the seventh game I had a winning position. A child could have won it. #sprecher:ambrose #stimmung:nachdenklich
Take a pawn and go home. #sprecher:ambrose #stimmung:nachdenklich
But I saw a sacrifice. A rook, right into the middle of his position. #sprecher:ambrose #stimmung:nachdenklich
I didn't even know whether it was sound. #sprecher:ambrose #stimmung:nachdenklich
I played it because people were standing on the stairs. I wanted them still talking about it in a hundred years. #sprecher:ambrose #stimmung:bitter
* [Was it sound? #gedanke]
* [Wait]
- -> erzaehlung_1858_nein

=== erzaehlung_1858_nein ===
No. #sprecher:ambrose #stimmung:bitter #pause:3
The word hangs in the room. #sprecher:erzaehler
There was a defense. A quiet move I hadn't reckoned with. #sprecher:ambrose #stimmung:nachdenklich
It took him forty minutes. #sprecher:ambrose #stimmung:nachdenklich
He didn't look at me while he did it. Then he moved a bishop back one square, and everything collapsed. #sprecher:ambrose #stimmung:bitter #bild:stellung1858
Remarkably unnecessary. He was right. #sprecher:ambrose #stimmung:bitter
I never forgave him for that. #sprecher:ambrose #stimmung:bitter
* {ausgangMapleFallsVictor == "niederlage"} [That's like me against {rivale}. #gedanke]
    No. You had a lost position. #sprecher:ambrose #stimmung:nachdenklich
    I had a won one, and threw it away. #sprecher:ambrose #stimmung:bitter
* [Say nothing]
- I demanded a rematch. The following year, in a long letter. #sprecher:ambrose #stimmung:bitter
He wrote back. One word. #sprecher:ambrose #stimmung:bitter
* [Which one? #gedanke]
* [Wait]
- Later. #sprecher:ambrose #stimmung:bitter #klang:spaeter #musik:aus #geraeusch:aus #pause:2
{ersterTagSpaeter: You said it to him on the first day, in the attic, without thinking. He answered so strangely. #sprecher:erzaehler}
* {kenntHale} [Hale, like {rivale}? #gedanke]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Hale, like many. #sprecher:ambrose #stimmung:nachdenklich
    But he looks at you as he says it. He doesn't know. #sprecher:erzaehler
    And he's afraid of knowing. #sprecher:erzaehler
* [Stay silent]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    He looks at you. He says nothing more. #sprecher:erzaehler
- -> END


=== karton_alltag ===
{not ambroseDa():
    The 1858 newspaper lies on top. You know what it says. #sprecher:erzaehler
    -> END
}
{~The newspaper lies on top. I know what it says.|Remarkably unnecessary. I can still hear it.} #sprecher:ambrose #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Programmheft

=== programmheft ===
{
- not erzaehlung1858Gesehen: -> programmheft_zu
- newYorkBesprochen: -> programmheft_danach
- not ambroseDa() and not abschiedGesehen: -> programmheft_still
- erinnerungNewYorkBestanden: -> programmheft_danach
- else: -> erinnerung
}

// Zwischen Tiefpunkt und Versöhnung schweigt Ambrose (22.12.2026): Seine Erinnerung wartet, bis er wieder spricht.
=== programmheft_still ===
“First American Chess Congress. New York, 1857.” Ambrose could surely tell you something about it. Not a word comes from the backpack, and you leave the booklet where it is. #sprecher:erzaehler
-> END

=== programmheft_zu ===
{archivGeordnet or nadelCedarCreek > 0:A thin, yellowed booklet, at the very bottom of the box. First the newspaper on top.|A thin, yellowed booklet. It's in a box you're not supposed to open yet.} #sprecher:erzaehler
-> END

=== erinnerung ===
“First American Chess Congress. New York, 1857.” A booklet about the congress, with an eagle on the cover. #sprecher:erzaehler #bild:erinnerungNewYork
{not ambroseDa(): -> allein}
Ambrose makes a sound you've never heard from him. #sprecher:erzaehler
I was there. I stood in the third row. #sprecher:ambrose #stimmung:stolz #musik:ambrose.walzer
A boy from my city was playing a master from the West, Paulsen. The boy's name was Morphy. #sprecher:ambrose #stimmung:laechelt
He sat there as if none of it concerned him, looking out the window. #sprecher:ambrose #stimmung:laechelt
Sit down. You play his moves. #sprecher:ambrose #stimmung:laechelt
I won't tell you anything. #sprecher:ambrose #stimmung:laechelt
* [“Let's go.”]
    ~ beginneAufgaben("cedarCreek.erinnerungNewYork")
    -> END
* [“In a minute.”]
    Very well. The boy is looking out the window anyway. #sprecher:ambrose #stimmung:laechelt
    -> END

// Nach dem Abschied (abschiedGesehen) erzählt Ambrose nicht mehr; {held} spielt die Partie allein nach.
= allein
Inside is a game, move by move: Paulsen against Morphy. #sprecher:erzaehler
* [Play through the game]
    ~ beginneAufgaben("cedarCreek.erinnerungNewYork")
    -> END
* [Put the booklet back]
    -> END

=== programmheft_danach ===
{not erinnerungNewYorkBestanden:
    The booklet lies open. The moves are waiting. #sprecher:erzaehler
    -> END
}
{newYorkBesprochen:
    The booklet from the congress. Its corners are soft from handling. #sprecher:erzaehler
    -> END
}
~ newYorkBesprochen = true
{not ambroseDa():
    Morphy sacrifices the queen, and you forget to breathe. You put the booklet back on the reading table. #sprecher:erzaehler #musik:aus
    -> END
}
He sacrificed his queen, and I forgot to breathe. Three hundred people, and you could have heard a pin drop. #sprecher:ambrose #stimmung:stolz #musik:aus #pause:2
You see? That. #sprecher:ambrose #stimmung:laechelt #musik:ambrose.walzer
That is chess. Not all this counting. #sprecher:ambrose #stimmung:laechelt
// Lektorat Akt 1, 17.11.2026: nicht mehr „Gestern hast du gesagt, Zählen ist alles“ (Roman): Den
// Satz sagt Ambrose im Spiel nie, und „gestern“ stimmt nicht in jedem Verlauf. Seine Frage „Was
// hängt?“ stellt er in jedem Verlauf (maple-falls-dachboden.ink, nach der ersten Lektion).
* [“I got all this counting from you. What's hanging?”]
    He spins around. He searches for an answer and has none. #sprecher:erzaehler #pause:2
    You got that from me. #sprecher:ambrose #stimmung:still
    ** [“So which is it, then?”]
        He looks at the board of light. Then at the newspaper – four to three. #sprecher:erzaehler
        If I knew that, perhaps I wouldn't be sitting in a box. #sprecher:ambrose #stimmung:bitter
    ** [Say nothing]
* [Say nothing]
    You think of his question: What's hanging? #sprecher:erzaehler #pause
    Don't look at me like that. The question is mine. #sprecher:ambrose #stimmung:still
- -> name_im_archiv

// Runde 11 (VC73, Roman Kapitel 12, Schluss): Ambrose nennt {held} zum ersten Mal beim Namen.
=== name_im_archiv ===
{ambroseNenntNamen: -> END}
~ ambroseNenntNamen = true
Above you the clock strikes. You don't count. #sprecher:erzaehler #klang:turmuhr #musik:aus
You put the booklet back on the reading table and the newspaper in the box. #sprecher:erzaehler
As you go to close the lid, he says: #sprecher:erzaehler
{held}. #sprecher:ambrose #stimmung:nachdenklich #pause:2
// Nach Akt 1 nennt er den Namen auch anderswo (riverton-aussen; Prüfrunde 25.12.2026, N38).
{endeAkt1Gesehen:
    He says it quietly, as if someone else were in the room. #sprecher:erzaehler
- else:
    He has never called you by name before. Always just “child.” #sprecher:erzaehler
    Or “apprentice.” #sprecher:erzaehler
}
* [“Yes?”]
* [Leave the lid open]
- I've never told anyone that. #sprecher:ambrose #stimmung:nachdenklich
He looks toward the stairs. #sprecher:erzaehler
Then again, there was never anyone to tell. #sprecher:ambrose #stimmung:nachdenklich #musik:karte
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
