// Ort: Konzern-Akademie in Silicon Bay, Glasbüro mit Bildschirmbrettern (Akt 3). Figuren: Dr. Lin,
// Nova, Theo.
//
// Szenen der Story-Bibel (Abschnitt 20): 55 Die Akademie (akt3.akademie), 58 Aufgabenreihe
// (Runden siliconBay.reiheTheo, siliconBay.reiheNova), 59 Warum man im Club schweigt (S2), 60
// Clubkampf (Begegnung siliconBay.clubkampf), dazu Theos Geschenk (Tablet mit ZERO) und der Weg in
// den Serverraum nach den Spielberichten (Szene 56, Variable serverraumOffen für orte.json).
// Einstiege wie in orte.json: lin, nova, theo, serverraum_zu. Die Hauptquest siliconBay.akademie
// wartet auf den Knoten „lin“; deshalb steht dort vor dem Verzweigen eine Zeile.
//
// Runde 11 (13.11.2026): Dr. Lin, Theo und Nova nach dem Roman (roman/akt3_teil1.md, Kapitel 32):
// Lins drei Fragen, Theos Kurve („menschlich“), ZERO spielt in zwölf Sekunden, Ambrose gebannt.
// Klang nach 21_Klangplan.md (zero, ambrose.gebannt). „Später“ nur in Akt 1, hier „Nicht jetzt.“.
// Kapitel 33: Ambrose verbietet das „Hm“ im Club, nach dem Sieg sagt Dr. Lin einmal „Sie“ und
// schaltet den Tisch aus (abschaltton, dann Stille S48); im Clubkampf ein Moment bei Zug 15.
//
// Variablen: reiheTheoBestanden, reiheNovaBestanden, siliconBayAuswertungBestanden,
// ausgangSiliconBayClubkampf und nadelSiliconBay setzt die Hülle (R42); ohrempfaengerGefunden setzt
// silicon-bay-serverraum.ink, zeroTabletGeschenkt merkt Theos Geschenk. clubkampfSiliconBayBesprochen und clubkampfSiliconBayNadel wie in Riverton.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
EXTERNAL gibKarte(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreAtomschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Partie gegen Theo nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
// Partie gegen Nova nach der Reihe (Wunsch des Autors 14.12.2026), Rückmeldung in clubpartien.ink.
VAR serieSiliconBayClubkampf = 0
VAR zuegeSiliconBayClubkampf = 0
VAR versoehnungGesehen = false
VAR ambroseSprichtWieder = false
VAR tiefpunktGesehen = false
VAR ausgangSiliconBayNovaPartie = ""
VAR siegeSiliconBayNovaPartie = 0
VAR ausgangSiliconBayTheoPartie = ""
VAR siegeSiliconBayTheoPartie = 0
VAR rivalin = false
VAR novaGesehen = false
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
VAR linGetroffen = false
VAR theoGetroffen = false
VAR varianteAtomschachGelernt = false
// Aus cedar-creek-bibliothek.ink (27.12.2026): Dex hat es {held} schon beigebracht.
VAR atomVonDex = false
VAR theoAtomErzaehlt = false
VAR ausgangSiliconBayAtomschach = ""
VAR endeSiliconBayAtomschach = ""
VAR novaGetroffen = false
VAR schweigenErklaert = false
VAR serverraumOffen = false
VAR reiheTheoBestanden = false
VAR reiheNovaBestanden = false
VAR siliconBayAuswertungBestanden = false
// Setzt silicon-bay-lobby.ink, wenn {rivale} sagt, dass Theo den Weg zu den Rohdaten kennt.
VAR victorFalschGesagt = false
VAR ohrempfaengerGefunden = false
VAR zeroTabletGeschenkt = false
VAR ausgangSiliconBayClubkampf = ""
VAR nadelSiliconBay = 0
VAR clubkampfSiliconBayBesprochen = false
VAR clubkampfSiliconBayNadel = 0
VAR dashKarteGegeben = false
// Lernkarten aus den Lektionen (RO11, 15.11.2026): Theo gibt nach seiner Reihe
// (Eröffnungsgrundsätze) den Zielkompass, Nova nach ihrer (Fallen) „Was droht?“. Die hatKarte…
// setzt die Hülle aus dem Besitz; wer eine Karte schon hat, bekommt keine zweite.
VAR lernkarteZielkompass = false
VAR lernkarteWasDroht = false
VAR hatKarteZielkompass = false
VAR hatKarteWasDroht = false
// Aus silicon-bay-aussen.ink (hotel_nacht), hier nur gelesen: der Hinweis aufs Hotel nach dem
// Clubkampf (der Spieler weiß aus dem Dialog, wohin; Wunsch des Autors, 19.11.2026).
VAR tabletNachtGesehen = false
// Läuft eine Revanche um eine bessere Nadel? Dann reagiert lin_nach_revanche auf den Ausgang.
VAR revancheSiliconBay = false
// Aus capital-arena-aussen.ink: Nach dem Abschied spricht Ambrose nicht mehr. Hier nur gelesen.
VAR abschiedGesehen = false
VAR epilogGesehen = false
// Die Figur hat den Helden angesprochen, nicht umgekehrt (App: regeln/ansprechen.ts, 25.11.2026).
VAR angesprochen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR tageszeit = "tag"
VAR amplatz = true
VAR reiheTheoFehlerfrei = false

// Nach dem Epilog ist Dr. Lin im Kellerclub, bis er geschafft ist (tagesablaeufe.json, fest_auf). Wer sie
// für eine Revanche hier sucht, erfährt beim Betreten einmal, wo sie ist (orte.json `eingang`).
VAR linZettelGesehen = false

=== lin_zettel ===
~ linZettelGesehen = true
Behind the glass wall the screens are glowing, but Dr. Lin's desk is empty. #sprecher:erzaehler #schwenk:19,13
On it lies a note in her handwriting: “I'm teaching down at the harbor, in the shop with the ‘Coming soon’ sign. Rematches here again later. E. L.” #sprecher:erzaehler #schwenk:held
-> END

// ---------------------------------------------------------------- Dr. Lin

=== lin ===
{not amplatz: -> lin_unterwegs}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 12): beim Ansprechen von Dr. Lin steht der Held längst im Foyer, keine Tür im Bild.
{linGetroffen:{~Silent games run across the screen boards.|Dr. Lin straightens a single wooden board on her desk.|Somewhere a fan hums; otherwise it's quiet.}|Inside the academy it's bright and cool; somewhere a fan hums.} #sprecher:erzaehler
{
- not linGetroffen: -> lin_erstes_treffen
- nadelSiliconBay > clubkampfSiliconBayNadel: -> lin_nach_sieg
- revancheSiliconBay: -> lin_nach_revanche
- clubkampfSiliconBayBesprochen: -> lin_alltag
- not (reiheTheoBestanden and reiheNovaBestanden and siegeSiliconBayTheoPartie > 0 and siegeSiliconBayNovaPartie > 0): -> lin_reihe_offen
- not schweigenErklaert: -> lin_schweigen
- nadelSiliconBay == 0 and ausgangSiliconBayClubkampf == "niederlage": -> lin_nach_niederlage
- else: -> lin_clubkampf
}

=== lin_erstes_treffen ===
~ linGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 13): der Saal hinter der Glaswand hat vier Tische mit je zwei Bildschirmen; Schwenk auf den Bildschirm an der Nordwand, damit der Saal im Bild ist.
Behind the glass wall, a bright hall. White tables in two rows, screens with chessboards glowing on each one. #sprecher:erzaehler #schwenk:sb5BildschirmC
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 13): nach dem Blick in den Saal zurück zum Helden.
It smells of nothing. #sprecher:erzaehler #schwenk:held
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 14): Dr. Lin steht jetzt an ihrem Schreibtisch (Szene und Tagesablauf) und wendet sich dem Helden zu, statt auf ihn zuzukommen.
The woman at the desk turns to you. She is the first person in this city to look you in the eye. On her lab coat: “Dr. E. Lin.” #sprecher:erzaehler #gehe:lin>held
You're the kid with the four pins. {rivale} told me about you. #sprecher:lin #stimmung:froh
Usually {rv_er} never talks about anyone. #sprecher:lin #stimmung:froh
* [“Four. Five soon.”]
- I teach children chess here. Forty a year. #sprecher:lin #stimmung:laechelt
It used to be eight, in a basement with a space heater. #sprecher:lin #stimmung:laechelt
The screens show everyone their mistake immediately. No child has to wait until I have time. #sprecher:lin #stimmung:laechelt
She hesitates. #sprecher:erzaehler #pause
I think. #sprecher:lin #stimmung:nachdenklich
Three goals in the opening? Which one is easiest to forget? #sprecher:lin #stimmung:laechelt
* [“Center, development, king. The third.”]
- Why? #sprecher:lin #stimmung:nachdenklich
* [“Because you're busy attacking.”]
- She smiles. #sprecher:erzaehler
Who taught you that? #sprecher:lin #stimmung:froh
* [“A math teacher, a librarian, a courier, a crane operator. And Mom.”]
- And I. #sprecher:ambrose #stimmung:traurig
Before you play me, Theo and Nova will test you. That's the custom here. #sprecher:lin #stimmung:laechelt
-> END

=== lin_reihe_offen ===
{
- not reiheTheoBestanden:
    Theo first. He measures everything. #sprecher:lin #stimmung:laechelt
    Don't let him rattle you. #sprecher:lin #stimmung:laechelt
- siegeSiliconBayTheoPartie == 0:
    Theo still wants a game against you before I play. He's at his screen. #sprecher:lin #stimmung:laechelt
- not reiheNovaBestanden:
    Theo is satisfied. Now Nova. #sprecher:lin #stimmung:laechelt
    She knows every trap. #sprecher:lin #stimmung:laechelt
- else:
    Nova is still waiting for your game. She's over by the ring light. #sprecher:lin #stimmung:laechelt
}
-> END

=== lin_schweigen ===
~ schweigenErklaert = true
You've passed the puzzles. Tomorrow evening we play. #sprecher:lin #stimmung:laechelt
// Spieltest Akt 3 (8.12.2026, Bündel A): „Heute Abend“ und gleich danach die Partie um 9 Uhr.
// Befund 9 des Autors (10.12.2026): Auch der Zweig mit Dashs Karte springt sonst ohne Bild in den Abend.
// Rückfrage Hauptchat (23.12.2026): Mittags bestanden hieß „Heute Abend“, und danach begann der Vormittag
// am Food-Truck. Jetzt spielt Dr. Lin immer am nächsten Abend: Nacht im Hotel, Food-Truck um sieben.
-> lin_nacht ->
Early in the morning Rosie waves you over to her food truck, the sun still low over the water. The awning is stuck, and the rush comes at noon. You carry crates until it opens. #sprecher:erzaehler #szenenbild:brueckeFoodtruckAufbau #uhr:7
At noon half the campus stands in line, laptops under their arms. Rosie hands out bags, you take the money. #sprecher:erzaehler #szenenbild:brueckeFoodtruckAndrang #uhr:13
{dashKarteGegeben: -> lin_schweigen_hm}
In the evening the academy is almost empty. Dr. Lin is waiting at her desk. #sprecher:erzaehler #uhr:abend #szenenbild:aus
-> lin_clubkampf
=== lin_nacht ===
That's enough for today. You sleep at the academy's hotel, on the twelfth floor. #sprecher:erzaehler #licht:nacht #uhr:nacht #szenenbild:hotelzimmerAbend
->->

=== lin_schweigen_hm ===
In the evening the academy is almost empty. In the dark window pane you try something out. A face, a “Hm.” #sprecher:erzaehler #uhr:abend #szenenbild:aus
No. #sprecher:ambrose #stimmung:streng
* [“With Dash it …”]
// Lektorat 19.11.2026: Die Zeit-Hinweise laufen auch im Clubkampf; Ambrose flüstert nur über die Uhr.
- In the park, people talk. At a club board, people are silent. #sprecher:ambrose #stimmung:streng
In the park you play for a lemonade. In a club, for the other player's honor. #sprecher:ambrose #stimmung:nachdenklich
Disturb your opponent there, and you don't steal their time. You steal their game. #sprecher:ambrose #stimmung:nachdenklich
And it belongs to both of you. #sprecher:ambrose #stimmung:nachdenklich
You let it go. #sprecher:erzaehler
-> lin_clubkampf

=== lin_clubkampf ===
Ready? In the opening I'll play what the theory says. #sprecher:lin #stimmung:laechelt
Let's see what you have against it. #sprecher:lin #stimmung:laechelt
+ [“I'm ready.”]
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
* [“Not yet.”]
    Take your time. Good openings need calm. #sprecher:lin #stimmung:laechelt
    -> END

=== lin_nach_niederlage ===
// Trost je Versuch (24.12.2026): serieSiliconBayClubkampf zählt die Niederlagen in Folge (regeln/niederlagenserie.ts);
// ab der dritten schlägt Ambrose eine Karte vor (Regel R34, Punkt 5).
{
- serieSiliconBayClubkampf >= 3:
    You keep coming back. I can't teach that to any program. #sprecher:lin #stimmung:laechelt
- zuegeSiliconBayClubkampf < 15:
    A short game. Those are the ones I used to learn the most from. #sprecher:lin #stimmung:laechelt
- serieSiliconBayClubkampf == 2:
    Another one for my notebook. I write down the ones I win, too. #sprecher:lin #stimmung:laechelt
- else:
    Well played. But I knew the position from theory until deep into the middlegame, and you didn't. #sprecher:lin #stimmung:laechelt
}
// Nach dem Abschied schweigt Ambrose (Entscheidung Q21-5); vorher fehlte die Bedingung.
{ambroseDa():
    {
    - serieSiliconBayClubkampf >= 3:
        {hatKarteZielkompass:Take the Goal Compass along. When the book ends, it tells you whether you've arrived.|Center, development, king. Check all three when the book ends.} #sprecher:ambrose #stimmung:laechelt
    - zuegeSiliconBayClubkampf < 15:
        She only looked it up, {held}. Play something that isn't on the page. #sprecher:ambrose #stimmung:laechelt
    - serieSiliconBayClubkampf == 2:
        The same quiet page again. Fold down a corner, {held}. #sprecher:ambrose #stimmung:laechelt
    - else:
        She plays like a very good page in a very good book. Make her close the book, {held}. #sprecher:ambrose #stimmung:laechelt
    }
}
+ [“Once more.”]
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
* [“Not now.”]
    -> END

=== lin_nach_sieg ===
~ revancheSiliconBay = false
~ clubkampfSiliconBayNadel = nadelSiliconBay
{clubkampfSiliconBayBesprochen:
    A better pin. I'm writing it in my notebook, in ink. #sprecher:lin #stimmung:froh #klang:fanfare.gedaempft
    -> END
}
~ clubkampfSiliconBayBesprochen = true
{ausgangSiliconBayClubkampf == "remis":
    A draw. Honestly fought for. #sprecher:lin #stimmung:laechelt #klang:fanfare.gedaempft
    The pin is yours. #sprecher:lin #stimmung:laechelt
    -> lin_tisch_aus
}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 19): Dr. Lin steht und kommt zum Anstecken neben den Helden.
Dr. Lin stands still for a long time. Then she takes the pin from her coat pocket: clear glass in a {nadelSiliconBay >= 3:gold|{nadelSiliconBay == 2:silver|bronze}} rim, a single pawn inside. She pins it on you. #sprecher:erzaehler #klang:fanfare.gedaempft #gehe:lin>held
I didn't teach you anything. You taught me. #sprecher:lin #stimmung:laechelt
She says it the way she'd say it to a grown-up. To you. #sprecher:erzaehler
Just this once. #sprecher:erzaehler
-> lin_tisch_aus

// Kapitel 33: Die Tische zeigen den Fehler, nicht die Angst. Danach wirkliche Stille (S48).
=== lin_tisch_aus ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): Lins Schreibtisch hat ein Holzbrett, die Bildschirmtische stehen im Saal.
Do you know what the screens don't show? They show where the mistake was. #sprecher:lin #stimmung:nachdenklich
Not why someone was afraid. #sprecher:lin #stimmung:nachdenklich
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 20): an Lins Schreibtisch gibt es keinen Bildschirmtisch; sie schaltet den Saal ab, das hört man.
She reaches under the desk and presses a switch. The hum in the whole building stops. #sprecher:erzaehler #klang:abschaltton #musik:aus #geraeusch:aus #pause:4
I've never looked at my class's game reports that closely. #sprecher:lin #stimmung:ernst
* [Stay silent]
- {ohrempfaengerGefunden:You promised. But she saw your look. And she's a teacher.|She looks at you as if waiting for something. You don't know what.} #sprecher:erzaehler
{not tabletNachtGesehen: It's gotten dark outside. Your room on the twelfth floor of the academy hotel is waiting. #sprecher:erzaehler #uhr:abend}
-> END

=== lin_alltag ===
{~{epilogGesehen:My class plays in the basement by the harbor now. I'm only here for rematches.|{abschiedGesehen:I looked at my class's game reports again. This time I slept afterward.|I looked at my class's game reports again. I'm sleeping badly.}}|Come back when you want to try a new opening.|{abschiedGesehen:A wooden board is enough. It took me a long time to notice.|The screens help. I think.}} #sprecher:lin #stimmung:nachdenklich
+ {nadelSiliconBay < 3} [“A rematch for a better pin?”]
    ~ revancheSiliconBay = true
    Gladly. No theory this time. #sprecher:lin #stimmung:laechelt
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
+ [“See you.”]
    -> END

// ---------------------------------------------------------------- Theo

=== theo ===
{not amplatz: -> theo_unterwegs}
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15 und 16): an Theos Platz steht ein Bildschirm; Theo sitzt mit dem Rücken zum Helden.
{theoGetroffen:{~Theo is typing into a spreadsheet full of numbers.|Curves climb upward on Theo's screen.|Theo mutters percentages to himself.}|A boy your age sits in front of a screen.} #sprecher:erzaehler
{
- not theoGetroffen: -> theo_erstes_treffen
- victorFalschGesagt and not serverraumOffen: -> theo_serverraum
- not linGetroffen: -> theo_erst_lin
- not reiheTheoBestanden: -> theo_reihe
- not lernkarteZielkompass: -> theo_karte
- siegeSiliconBayTheoPartie == 0: -> theo_partie
- else: -> theo_alltag
}

=== theo_karte ===
~ lernkarteZielkompass = true
// Rückmeldung nach der Runde (Durchlauf S1, 11.12.2026): Bestanden gilt schon ab 75 %; volles Lob nur mit …Fehlerfrei (App, regeln/dialogvariablen.ts).
Center, development, king. {reiheTheoFehlerfrei:All three, every time.|You think of all three.} #sprecher:theo #stimmung:nachdenklich #brett:zentrum
Not everyone has that. #sprecher:theo #stimmung:nachdenklich
{hatKarteZielkompass:
    He holds out a card to you and then sees you already have it. He nods as if he'd expected that. #sprecher:erzaehler
- else:
    He prints out a card, still warm: a compass with three lines. #sprecher:erzaehler
    So you measure again after the opening. I always measure again too. #sprecher:theo #stimmung:laechelt
    ~ gibKarte("zielkompass")
}
-> END

=== theo_erstes_treffen ===
~ theoGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15 und 16): ein Bildschirm; Theo sitzt und dreht sich nicht um (Sitzende wenden sich nicht zu).
Numbers run across the screen. He talks without turning around. #sprecher:erzaehler
Play one. Against level six. #sprecher:theo #stimmung:nachdenklich
I want to see your curve. #sprecher:theo #stimmung:nachdenklich
His name is Theo. He doesn't mean it rudely. #sprecher:erzaehler
// Spieltest Akt 3 (8.12.2026, Bündel D): Ohne diese Zeile nannte Theo ein Ergebnis ohne Partie.
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 15): Theo hat einen Bildschirm.
You play a quick game on his screen. With each of your moves a line twitches at the edge. #sprecher:erzaehler
Seventy-one percent. Accuracy. #sprecher:theo #stimmung:nachdenklich
That's … human. #sprecher:theo #stimmung:nachdenklich
* [“Is that good?”]
- The average of a very good club player. {rivale} has eighty-nine. #sprecher:theo #stimmung:nachdenklich
Nova in tournaments, ninety-eight. #sprecher:theo #stimmung:nachdenklich
He frowns at the last number. Only briefly. #sprecher:erzaehler
In the middlegame you make a mistake every eleven moves. You can train that away – here. #sprecher:theo #stimmung:nachdenklich
-> theo_tablet

// Kapitel 32: Theos Geschenk. ZERO spielt gegen sich selbst, Ambrose kann nicht wegsehen.
=== theo_tablet ===
~ zeroTabletGeschenkt = true
~ gibFund("zeroTablet")
He holds out a tablet to you. White, thin, with the corporation's logo. #sprecher:erzaehler
// Plausibilität (11.12.2026): Grund für das Geschenk; jeder Gast bekommt eins, der Konzern will die Daten (Spur „Nutzerdaten“).
It's yours. Every guest of the academy gets one, they want to see your curve too. ZERO is on it, the full version. #sprecher:theo #stimmung:laechelt
With it you'll train more in a week than in a year. #sprecher:theo #stimmung:laechelt
* [“What's ZERO?”]
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 16): Theo sitzt mit dem Rücken zum Helden und sieht ihn nicht an.
- Theo stops typing for a moment, as if you'd asked what water is. #sprecher:erzaehler
The machine. The one that never loses. #sprecher:theo #stimmung:nachdenklich
White and Black set themselves up, and it plays against itself. The moves fall like rain. #sprecher:erzaehler #musik:zero
Twelve seconds, maybe thirteen, and the black king is tipped over. #sprecher:erzaehler
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 17): der Geist hat kein Bild zum Beugen; er steht hinter dem Helden.
Ambrose stands close behind you, staring at the tablet. You've never seen him stand like that. #sprecher:erzaehler #geist:ambrose
Again. #sprecher:ambrose #stimmung:gebannt #musik:ambrose.gebannt
* [Tap again]
- A different game. A sacrifice in the center, a rook left standing, and everything meshes like clockwork. #sprecher:erzaehler
Not a single mistake. Not one. #sprecher:ambrose #stimmung:gebannt
Did you see that? #sprecher:ambrose #stimmung:gebannt
The rook. It left it hanging, for seven moves, and it knew. #sprecher:ambrose #stimmung:gebannt
It simply knew. #sprecher:ambrose #stimmung:gebannt
* [“Ambrose.”]
- Again. #sprecher:ambrose #stimmung:gebannt #pause:2
Beside you it has gone quiet. #sprecher:erzaehler
-> END

=== theo_erst_lin ===
We do the test officially. Check in with Dr. Lin first, then I'll measure. #sprecher:theo #stimmung:neutral
-> END

=== theo_reihe ===
Opening principles. I want to see whether you know them or just use them. #sprecher:theo #stimmung:nachdenklich
+ [Solve the puzzles]
    ~ beginneAufgaben("siliconBay.reiheTheo")
    -> END
* [“Not now.”]
    I'll save the appointment. #sprecher:theo #stimmung:neutral
    -> END

=== theo_serverraum ===
~ serverraumOffen = true
// Plausibilität Nebenquests (11.12.2026): Theo weiß nur von den Berichten, wenn der Held sagt, dass {rivale} ihn schickt (victorFalschGesagt, silicon-bay-lobby).
* [“{rivale} sent me. Where's the raw data?”]
- Theo glances around. Then he lowers his voice. #sprecher:erzaehler
The raw data is downstairs in the server room. Nobody locks it, everything here is on camera anyway. #sprecher:theo #stimmung:nachdenklich
-> END

=== theo_alltag ===
{not varianteAtomschachGelernt: -> theo_atomschach}
{atomVonDex and not theoAtomErzaehlt: -> theo_atom_kennt}
{~You've increased your accuracy by two percent. Not bad for a human.|I believe in numbers, but I believe you too. Weird, right?|ZERO beat itself again today. Is that a win?} #sprecher:theo #stimmung:laechelt
-> theo_atomschach_angebot

=== theo_atom_kennt ===
~ theoAtomErzaehlt = true
Theo turns around on his chair to face you. On the screen a chessboard explodes into little squares. #sprecher:erzaehler #schwenk:theo
That's Atomic Chess. I bet you don't know it. #sprecher:theo #stimmung:froh
* [“I do. Dex in Cedar Creek showed me.”]
- Then you know you have to count first. I've calculated every explosion in a spreadsheet. I still lose to Bell, up at the geyser. #sprecher:theo #stimmung:ueberrascht
-> theo_atomschach_angebot

=== theo_atomschach ===
~ theoAtomErzaehlt = true
{not varianteAtomschachGelernt:
    ~ lehreAtomschachOffen = true
}
~ varianteAtomschachGelernt = true
Theo turns around on his chair. On the screen a chessboard explodes into little squares. #sprecher:erzaehler #schwenk:theo
This is Atomic Chess. I learned it on the class trip, up at the geyser, from a ranger called Bell. #sprecher:theo #stimmung:froh
Whoever captures sets off an explosion: the capturing piece and every piece around the square fly off the board, your own too, only pawns stay. #sprecher:theo #stimmung:laechelt
I worked out every explosion in a spreadsheet. I still lose to Bell. #sprecher:theo #stimmung:nachdenklich
{ambroseDa():
    A game in which capturing is dangerous. Like a powder keg with rules. #sprecher:ambrose #stimmung:lacht
}
-> theo_atomschach_angebot

=== theo_atomschach_angebot ===
+ [“A game of Atomic Chess.”]
    He pushes the keyboard aside and pulls a board out from under the desk. #sprecher:erzaehler
    {lehreAtomschachOffen: -> lehre_theo}
    ~ beginnePartie("siliconBay.atomschach")
    -> END
+ [“See you later.”]
    -> END

=== theo_atomschach_danach ===
{lehrpartieGespielt: -> lehre_theo_danach}
{ausgangSiliconBayAtomschach:
- "sieg":
    You counted first. My spreadsheet says that was the only way. #sprecher:theo #stimmung:froh
- "remis":
    A draw. Both kings still there, that almost never happens in Atomic Chess. #sprecher:theo #stimmung:laechelt
- else:
    {endeSiliconBayAtomschach == "variante":One capture too early, and everything blows up. That's in my spreadsheet now too.|I won this time, and your king didn't even blow up. That's in my spreadsheet now too.} #sprecher:theo #stimmung:laechelt
}
-> theo_atomschach_angebot

// ---------------------------------------------------------------- Nova

=== nova ===
{
- not novaGetroffen: -> nova_erstes_treffen
- not reiheTheoBestanden: -> nova_erst_theo
- not reiheNovaBestanden: -> nova_reihe
- not lernkarteWasDroht: -> nova_karte
- siegeSiliconBayNovaPartie == 0: -> nova_partie
- ohrempfaengerGefunden: -> nova_danach
- else: -> nova_alltag
}

=== nova_erstes_treffen ===
~ novaGetroffen = true
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 18): wer Nova anspricht, steht neben ihr in der Stuhlreihe, nicht hinter ihr.
{angesprochen:Nova Sinclair comes toward you from the ring light. Behind her, a camera on a tripod, its red light off.|A few steps from the ring light sits Nova Sinclair, bent over her screen. By the wall, the ring light and a camera on a tripod, its red light off.} #sprecher:erzaehler
{angesprochen:She stops in front of you and smiles.|When she notices you looking at her, she smiles.} {novaGesehen:The smile from the podium in Riverton.|A smile for the camera.} #sprecher:erzaehler
It switches on and off again. #sprecher:erzaehler #pause
-> END

=== nova_erst_theo ===
Theo first. He needs his numbers, or he gets nervous. #sprecher:nova #stimmung:laechelt
-> END

=== nova_reihe ===
Traps. I know every one. #sprecher:nova #stimmung:laechelt
The question is whether you see them before you fall in. #sprecher:nova #stimmung:laechelt
+ [Solve the puzzles]
    ~ beginneAufgaben("siliconBay.reiheNova")
    -> END
* [“Not now.”]
    -> END

=== nova_karte ===
~ lernkarteWasDroht = true
You saw almost every one before you fell in. Most people only ask afterward what I was up to. #sprecher:nova #stimmung:laechelt
{hatKarteWasDroht:
    You've already got the card. Good. #sprecher:nova #stimmung:laechelt
    Then keep asking beforehand. #sprecher:nova #stimmung:laechelt
- else:
    She pulls a card out of her camera bag, a red arrow on it. #sprecher:erzaehler
    Before every move, ask what the other person wants. I do that too. #sprecher:nova #stimmung:nachdenklich
    Not just at the board. #sprecher:nova #stimmung:nachdenklich
    ~ gibKarte("wasDroht")
}
-> END

=== nova_danach ===
Nova looks at you and then quickly away. #sprecher:erzaehler
Not yet. Please. #sprecher:nova #stimmung:ernst
-> END

=== nova_alltag ===
{~No photo? Good, I don't really like photos.|You play as if it's fun for you. How do you do that?|I have to get to an appointment. I always have an appointment.} #sprecher:nova #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Serverraum-Tür

=== serverraum_zu ===
{serverraumOffen:
    The door to the server room is open a crack. Cold air drifts out. #sprecher:erzaehler
- else:
    The door says “Server Room – Staff Only.” It isn't locked. #sprecher:erzaehler
    You have no business down there. Not yet. #sprecher:erzaehler
}
-> END

// Revanche um eine bessere Nadel, die keine bessere Nadel brachte (Spieler-Durchlauf mit schwachem
// Spieler, 19.11.2026): Vorher folgte nur ein Alltagssatz, jetzt geht lin auf den Ausgang ein.
// Abgebrochen: keine Reaktion, weiter wie sonst.
=== lin_nach_revanche ===
~ revancheSiliconBay = false
{
- ausgangSiliconBayClubkampf == "sieg":
    A win, but not a better pin. I'm writing it down anyway. #sprecher:lin #stimmung:laechelt
    In pencil. #sprecher:lin #stimmung:laechelt
- ausgangSiliconBayClubkampf == "remis":
    A draw. A clean result, but no new pin. #sprecher:lin #stimmung:neutral
- ausgangSiliconBayClubkampf == "niederlage":
    My turn this time. Come back when you want to try a new opening. #sprecher:lin #stimmung:laechelt
// Lektorat 20.11.2026: Nach einer abgebrochenen Revanche nicht noch eine Einleitungszeile.
- else:
    -> lin_alltag
}
+ {nadelSiliconBay < 3} [“Once more.”]
    ~ revancheSiliconBay = true
    ~ beginnePartie("siliconBay.clubkampf")
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lin zu manchen Stunden
// woanders hin (Bank am Hafen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lin_unterwegs ===
{
- tageszeit == "morgen":
    Dr. Lin stands at the coffee kiosk in the old town with a paper cup, reading on her phone. #sprecher:erzaehler
    Coffee first, then algorithms. The academy opens at nine. #sprecher:lin #stimmung:laechelt
- tageszeit == "tag":
    Dr. Lin stands outside on the campus, eating a sandwich on her feet. #sprecher:erzaehler
    Ten minutes without a screen. Then I'm back at the academy. #sprecher:lin #stimmung:laechelt
- else:
    Dr. Lin sits on a bench at the harbor, her shoes beside her, watching the boats. #sprecher:erzaehler
    Screens need breaks too. I left mine at the academy. #sprecher:lin #stimmung:laechelt
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt theo zu manchen Stunden
// woanders hin (Bank an den Pollern am Hafen);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== theo_unterwegs ===
{
- tageszeit == "morgen":
    Theo stands outside on the campus, counting the delivery robots. Twice. #sprecher:erzaehler
    Twelve. Both times. Now the day can start. #sprecher:theo #stimmung:nachdenklich
- tageszeit == "tag":
    Theo stands outside the bakery in the old town, a pretzel in his hand, counting the salt grains. #sprecher:erzaehler
    Too many to count. I'm eating it anyway. #sprecher:theo #stimmung:nachdenklich
- else:
    Theo sits on a bench at the harbor, counting the bollards. Twice. #sprecher:erzaehler
    Seven. Both times. That calms me down. #sprecher:theo #stimmung:nachdenklich
}
-> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Theo muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.theo_partie_danach.
=== theo_partie ===
{ausgangSiliconBayTheoPartie == "": You passed the quiz. Now I want to see if you can do it at the board too. A whole game.|Another one? My curve says I win this time.} #sprecher:theo #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("siliconBay.theoPartie")
    -> END
+ [“Later.”]
    -> END

// Pflichtpartie nach der Reihe (Wunsch des Autors 14.12.2026): Nova muss geschlagen werden, bevor
// der Clubchef spielt (quests.json, Ausgang nur Sieg). Rückmeldung in clubpartien.nova_partie_danach.
=== nova_partie ===
{ausgangSiliconBayNovaPartie == "": Spotting traps is one thing. Now play someone who sets them.|Another? This time I'll set them better.} #sprecher:nova #stimmung:laechelt
+ [Sit down and play]
    ~ beginnePartie("siliconBay.novaPartie")
    -> END
+ [“Later.”]
    -> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_theo ===
Statistically, everyone loses their first game. So I'll play the first one badly. It won't go in the spreadsheet. #sprecher:theo #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreAtomschachOffen = false
    ~ beginneLehrpartie("siliconBay.atomschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreAtomschachOffen = false
    ~ beginnePartie("siliconBay.atomschach")
    -> END

=== lehre_theo_danach ===
{lehrpartieAusgang:
- "sieg": You counted. The spreadsheet would love this one, if I were allowed to put it in. #sprecher:theo #stimmung:froh
- "remis": A draw at half power. Interesting. #sprecher:theo #stimmung:laechelt
- "abgebrochen":
    ~ lehreAtomschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:theo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":You gave up. I don't have a column for that in the spreadsheet yet.|That wasn't planned. Before you capture, count everything that blows up with it.} #sprecher:theo #stimmung:nachdenklich
}
Now for real? #sprecher:theo #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("siliconBay.atomschach")
    -> END
+ [“Not now.”]
    -> END
