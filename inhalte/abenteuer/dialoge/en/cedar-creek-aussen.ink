// Ort: Ortskern von Cedar Creek mit Bushaltestelle und Steg (Akt 1). Figuren: Rosa, Victor.
// Gegenstände: Plakat, Steg. Dialog-Auslöser: busZurueck.
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 14 Ankunft
// (akt1.ankunftCedarCreek), 21 Victor in Cedar Creek, 22 Sternennacht (Quest
// cedarCreek.sternennacht, Okafor abgelenkt), 23 Rosa am Steg (Begegnung cedarCreek.rosaDuell),
// 25 Ende von Akt 1 (akt1.ende), dazu die Rückfahrt nach Maple Falls.
// Einstiege wie in orte.json: „rosa“, „victor“, „plakat“, „steg“, „bus_zurueck“, „basar“.
// Die Ankunft (Coach, Juno, Sam) läuft beim ersten Gespräch mit irgendetwas hier draußen, weil
// beim Aussteigen kein Dialog von selbst startet (Vorschlag im Bericht mittel-1).
//
// Gutachten Teil K (13.11.2026): K1.2, K1.3, K1.9, K1.10, K1.13, K1.14, K1.16 bis K1.20 umgesetzt.
//
// Variablen: ausgangCedarCreekRosaDuell und nadelCedarCreek setzt die Hülle (regeln/dialogvariablen.ts);
// maeEingeladen setzt cedar-creek-bibliothek.ink; die übrigen setzt diese Datei.

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL setzeZustand(gegner, faktor, grund)
EXTERNAL reise(karte, ausloeser)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(laden)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreRaeuberschachOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Wer mit {held} geht (regeln/gefolge.ts); die Heimfahrt im Bus beendet Junos Begleitung.
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR ketteringAGesehen = false
VAR ketteringBGesehen = false
VAR zwillingeStreitOffen = false
VAR zwillingeAGesehen = false
VAR zwillingeBGesehen = false
// Räuberschach mit den Zwillingen (Wunsch des Autors, 27.12.2026: Varianten schon in Akt 1).
// raeuberVonZwillingen lesen Ironwood (Priya) und Crossroads: Dort kennt {held} es dann schon.
VAR varianteRaeuberschachGelernt = false
VAR raeuberVonZwillingen = false
VAR nadelMapleFalls = 0
VAR ausgangCedarCreekRaeuberschach = ""
VAR endeCedarCreekRaeuberschach = ""
VAR arenaGesehen = false
VAR begleiter = ""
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
VAR ausgangCedarCreekClubkampf = ""
VAR held = "Du"
VAR clubkampfZaehlGesagt = false
VAR erzaehlung1858Gesehen = false
VAR ambroseVertrauen = 0
VAR ankunftCedarCreekGesehen = false
VAR maeEingeladen = false
VAR siegeCedarCreekDexPartie = 0
VAR remisCedarCreekDexPartie = 0
VAR sternennachtGesehen = false
VAR rosaGetroffen = false
VAR ausgangCedarCreekRosaDuell = ""
VAR victorCedarCreekGesehen = false
VAR nadelCedarCreek = 0
VAR endeAkt1Gesehen = false
// Nur gelesen (junoDabei): wann Juno wieder mitgeht.
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
// Das Gespräch begann von selbst: eine Figur sprach an (regeln/ansprechen.ts) oder ein Auslöser im
// Vorbeigehen (regeln/ortsvorbei.ts, der Steg am Abend, 30.11.2026).
VAR angesprochen = false
VAR aufbruchRivertonGesehen = false
VAR gefundenSchluessel = false
VAR okaforGetroffen = false
VAR nachtImLesesaal = false
VAR schildCedarGesehen = false
VAR teamAngekommen = false
VAR nadelRiverton = 0
VAR nadelIronwood = 0
VAR ambroseNenntNamen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bücherbasar (Q27-5, 28.11.2026): erster Besuch erzählt, danach nur der Laden.
VAR basarGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"
// Uhr des Spiels (0 bis 23): Nachts ruht die Geschichte (regeln/nachtsheim.ts, 23.12.2026).
VAR stunde = 12
VAR hierKarte = ""
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefKetteringZugestellt diese Datei (kettering_brief).
VAR saeckeBriefe = false
VAR briefKetteringZugestellt = false
// Aus maple-falls-park.ink (Abschrift des Briefs von A. W.); hier nur gelesen (ende_akt1, Wahl „Die Fernpartie“).
VAR abernathyBrief = false
VAR reisenZuDritt = false
// Mama ist mit nach Hause gefahren und kommt mit dem Fernbus nach (desert-springs-aussen.ankunft_zu_fuss).
VAR mamaHeimgefahren = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Ankunft

=== ankunft ===
// Runde 11 (VC26 bis VC30, Roman Kapitel 10 und 11): ein Knoten für beide Wege. {held} und Juno
// kommen am Freitag still an; Coach und Bus kommen erst am Samstagmorgen (team_kommt). Ambrose
// spricht in dieser Szene nur am Plakat. Klang: Stille S12 (Turmuhr, vier Schläge), dann die
// Musik der Karte.
~ ankunftCedarCreekGesehen = true
{not schildCedarGesehen: Somewhere between the trees a clock strikes, slowly, stroke after stroke. #sprecher:erzaehler #klang:turmuhr #musik:aus #pause:3}
Cedar Creek is smaller than Maple Falls and looks older. In the middle, where other towns have a church, stands the library. #sprecher:erzaehler #musik:karte #schwenk:mf2Bibliothek
// Befund des Autors (23.12.2026): Der Held stand bei der Ankunft weit weg und außerhalb des Bildes und rief
// den Zwillingen zu. Ihr Streit wartet jetzt gegenüber der Bibliothek, bis man in ihre Nähe kommt
// (zwillinge_streit, orte.json Auslöser zwillingeStreit mit `vorbei`, nur am Tag).
~ zwillingeStreitOffen = true
{stunde >= 21 or stunde < 7: -> ankunft_nacht}
Even the street whispers here. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor is expecting us. The coach isn't coming until tomorrow, on the bus. #sprecher:juno #stimmung:neutral
-> END

=== ankunft_nacht ===
The street is empty. Hardly a window is still lit. #sprecher:erzaehler
Even the street whispers here. #sprecher:juno #stimmung:laechelt #schwenk:held
Mrs. Okafor is expecting us, but not at this hour. We'll wait until it's light. The coach only comes after that, with the bus. #sprecher:juno #stimmung:neutral
-> END

// ---------------------------------------------------------------- Plakat

=== plakat ===
{not ankunftCedarCreekGesehen: -> ankunft}
{nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt}
A big, glossy poster: “Perfect Move – Chess for the Future. Coming soon to your town.” #sprecher:erzaehler
On it, a child smiling into a screen. It is the only shiny thing for miles. #sprecher:erzaehler
{not ambroseDa(): -> END}
A poster that threatens. And smiles while it does. #sprecher:ambrose #stimmung:streng
* [“That's {rivale}'s father's company.”]
    I see. Then the threat has a name. #sprecher:ambrose #stimmung:nachdenklich
* [“Maybe it's not so bad.”]
    Maybe. #sprecher:ambrose #stimmung:nachdenklich #pause
- -> END

// ---------------------------------------------------------------- Bücherbasar

// Bücherbasar der Bibliothek (Q27-5, Empfehlung umgesetzt 28.11.2026): ein Tisch neben der
// Haltestelle mit drei Gegenständen (laeden.json, cedarCreek.basar), bezahlt wird in eine
// Blechdose. Warum: Wer sparsam spielt, hatte nach Maple Falls alles gekauft und in Cedar Creek
// keinen Laden; Münzen waren in Akt 1 kaum etwas wert. Die Gegenstände greifen später Mr. Dunmore
// (Glücksbauer), Mrs. Okafor (Schachbuch) und Mr. Harlan in Riverton (Schachuhr) auf.
=== basar ===
{not ankunftCedarCreekGesehen: -> ankunft}
{basarGesehen:
    The library's book sale. The tin box rattles softly. #sprecher:erzaehler
    -> basar_laden
}
~ basarGesehen = true
On a table next to the bus stop sit boxes of books and odds and ends. A cardboard sign: “Library Book Sale. Prices on the slips. Money in the tin.” #sprecher:erzaehler
Beside it, a tin box with a slot. Nobody is watching. #sprecher:erzaehler
Among the books lie an old chess clock, a well-thumbed chess book and a small wooden pawn on a leather cord. #sprecher:erzaehler
{ambroseDa(): A till without a cashier. In my day I would have taken it for a trap. #sprecher:ambrose #stimmung:laechelt}
-> basar_laden

= basar_laden
~ oeffneLaden("cedarCreek.basar")
-> END

// ---------------------------------------------------------------- Steg

=== steg ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- nadelCedarCreek > 0 and not endeAkt1Gesehen and not erzaehlung1858Gesehen: -> steg_vor_archiv
- nadelCedarCreek > 0 and not endeAkt1Gesehen and angesprochen: -> steg_abend
- nadelCedarCreek > 0 and not endeAkt1Gesehen: -> ende_akt1
- maeEingeladen and not sternennachtGesehen and not nachtImLesesaal and nadelCedarCreek == 0: -> sterne_angebot
- not gefundenSchluessel: -> fund_schluessel
- else: -> steg_alltag
}

// Gutachten K1.3: Der Abend am Steg setzt die Geschichte von 1858 voraus (Treppe, siebenundzwanzig).
// Befund des Autors 30.11.2026: Der Steg beginnt im Vorbeigehen (orte.json, `vorbei` am Auslöser
// „steg“); der Hinweis muss dann allein verständlich sein: wohin und warum erst dorthin. Er kommt
// wieder, wenn {held} den Steg verlässt und wiederkommt, nicht im Stehen (regeln/vorbeilauf.ts).
=== steg_vor_archiv ===
Ambrose stops and looks across at the dock. He says nothing. #sprecher:erzaehler #schwenk:47,14 #geist:ambrose #pause:2
Down in the library archive, the box with the years 1850 to 1859 is still waiting. That first, you think. Then the dock. #sprecher:erzaehler #schwenk:held
-> END

// Befund des Autors 30.11.2026: Im Vorbeigehen beginnt der Abend am Steg von selbst; wer nur zu Rosa
// will, darf vorbeigehen (sonst endete Akt 1 mit dem Bus, ehe das Duell gespielt war). Die Antwort
// ist ein Gedanke: Ambrose hört ihn, Juno nicht. Wer den Steg selbst ansieht (Aktionsknopf), will
// hin: ohne Frage gleich ende_akt1.
=== steg_abend ===
Ambrose stops and looks across at the dock, as if something were waiting there. #sprecher:erzaehler #schwenk:47,14 #geist:ambrose
* [Go out on the dock with him]
    -> ende_akt1
* [In a moment. Something else first. #gedanke]
    He nods without turning around. #sprecher:erzaehler #schwenk:held #geist:ambrose
    -> END

=== sterne_angebot ===
// Anwesenheit (25.11.2026): Mae, Dex und Mrs. Okafor stehen jetzt am Steg (cedarCreek.maeSteg,
// dexSteg, okaforSteg), solange die Sternennacht aussteht; Maes Teleskop steht schon dort.
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 25, 26): Die drei stehen am Fernrohr beim roten
// Schuppen, oberhalb des Stegs, die Decke (rv8Plane) liegt darunter; Juno geht mit {held}. Niemand hat ein
// Bild für das Sitzen am Boden, also erzählt der Text kein Hinsetzen.
It is getting dark. Above the dock, by the big telescope, Mae and Dex have spread out a blanket. #sprecher:erzaehler #uhr:abend #schwenk:46,15
Mrs. Okafor has brought a thermos. #sprecher:erzaehler
There you are! It's about to start! #sprecher:mae #stimmung:froh
* [Go over to them]
    -> sterne
// Nicht zu verpassen (19.11.2026): Die Nacht im Lesesaal beginnt erst nach den Sternen (sterne_ende).
// Wer müde ist, wird von Mae überredet; vorher ging die Szene hier verloren, in der Simulation in
// neun von zwölf Läufen.
* [“I'm too tired. Another time.”]
    Just a few minutes! The first one's bound to come soon. #sprecher:mae #stimmung:froh
    Juno takes you by the sleeve and pulls you along to the telescope. #sprecher:erzaehler
    -> sterne

=== sterne ===
// Runde 11 (VC77 bis VC81, Roman Kapitel 14): weit, warm, zärtlich. Keine Erklärung der
// Spielwirkung; die Müdigkeit zeigt sich erst am Morgen am Brett. Ambroses Erinnerung nur, wenn
// die Hand auf dem Brett liegt (sterne_ambrose). Klang: Stille S20 bis zur ersten Sternschnuppe,
// dann das Nachtstück.
// sternennachtGesehen erst am Ende (sterne_ende): Wer mitten in der Nacht abbricht, bekommt die
// Sternennacht am Steg wieder angeboten, sonst bliebe die Quest offen (19.11.2026).
Will you help me set it up? The moon first, then we wait until it's properly dark. #sprecher:mae #stimmung:froh
You find the moon, then the evening star, then Saturn, which in this telescope looks like a button with a hat. Mrs. Okafor pours cocoa from the thermos, twice. #sprecher:erzaehler
Mae has aimed the telescope, which is taller than she is. #sprecher:erzaehler #musik:aus #geraeusch:grillen #licht:nacht #teilchen:sternschnuppen #uhr:nacht #gehe:held>45,16 #schwenk:held
Dex has rigged up a red lamp, “so your eyes don't get a fright.” Every few minutes it goes out. #sprecher:erzaehler
That one's Cassiopeia. It looks like a W. #sprecher:mae #stimmung:laechelt
And that's the Big Dipper, and that … #sprecher:mae #stimmung:laechelt
Mae. You don't have to name everything. #sprecher:dex #stimmung:laechelt
Yes, I do. Otherwise you don't know what you're seeing. #sprecher:mae #stimmung:laechelt
* {ambroseDa()} [Put your hand on the board]
    The board is in your backpack, wrapped in its towel. You rest your hand on it. #sprecher:erzaehler
    -> sterne_ambrose ->
* [Look up]
    Above the cedars, more stars come out than you have ever seen. #sprecher:erzaehler
- There! #sprecher:mae #stimmung:froh
That was a plane. #sprecher:dex #stimmung:laechelt
Then a streak across the sky, bright and already gone. #sprecher:erzaehler #bild:sternenhimmel #klang:sternschnuppe #pause
Did you make a wish? #sprecher:juno #stimmung:laechelt #musik:nachtstueck
* [Nod]
* [Look up]
- You're not allowed to say it. #sprecher:mae #stimmung:laechelt
You did make a wish. It has to do with the board, and with someone who still owes a move. #sprecher:erzaehler #pause
Mrs. Okafor pulls her cardigan tighter around her shoulders. #sprecher:erzaehler
When I was your age, my uncle taught me chess. On a rooftop in Lagos. #sprecher:okafor #stimmung:laechelt
He said: Patience, Grace. The night is long, and your opponent tires before you do. #sprecher:okafor #stimmung:laechelt #pause
For sixty years I believed that was advice about chess. #sprecher:okafor #stimmung:nachdenklich
* [Keep looking up]
* [Close your eyes]
- -> sterne_ende

// Eigener Knoten, damit die Quest „Sternennacht am Steg“ erst hier endet (sie beginnt bei Maes
// Einladung): Wer mitten in der Nacht abbricht, bekommt sie am Steg wieder angeboten. Ablehnen geht
// nicht mehr (sterne_angebot, okafor_bis_morgen; 19.11.2026), deshalb bleibt sie nie offen.
=== sterne_ende ===
~ sternennachtGesehen = true
Mrs. Okafor had said half an hour. She stays until after midnight. #sprecher:erzaehler #uhr:1
You count eleven shooting stars. #sprecher:erzaehler
Dex's lamp goes out for good. Nobody misses it. #sprecher:erzaehler
~ setzeZustand("cedarCreek.okafor", 1.3, "zustand.schlechtGeschlafen")
// Die Nacht verbringen {held} und Juno im Lesesaal (Roman, Kapitel 10 und 14).
~ nachtImLesesaal = true
// Befund des Autors 30.11.2026 („teleportiert“): Der Weg zur Bibliothek ist zu sehen. {held} geht
// in zwei Zeilen bis vor die Tür (je unter 8 Sekunden; Juno folgt, regeln/gefolge.ts), Mrs. Okafor
// geht voraus und hinein (`>nebenbei`, ihr Weg ist länger als eine Zeile). Erst dann der Wechsel.
At some point you roll up the blanket. Mae puts the cap on the telescope. #sprecher:erzaehler
Mrs. Okafor walks ahead with the thermos and unlocks the library. #sprecher:erzaehler #gehe:okaforSteg>bibliothekTuer>nebenbei #gehe:held>34,20
You follow with Juno, across the quiet street to the library. Inside, two sleeping bags are waiting in front of the chess table. #sprecher:erzaehler #gehe:held>23,17
// Auftritt (26.11.2026): Der Text bringt {held} in den Lesesaal, also geht die Szene dorthin. Sonst
// stand {held} um Mitternacht noch am Steg, und der Coach und Sam (nachtImLesesaal) kamen dort an,
// Stunden vor ihrem Bus am Morgen (team_kommt).
~ reise("cedarCreek.bibliothek", "bibliothekAusgang")
-> END

=== ende_akt1 ===
// Runde 11 (VC95 bis VC104, Roman Kapitel 16): leise, entschlossen; am Schluss ein Schatten, den
// niemand ausdeutet. Erst der Fehler („Lass mich“ kam als Partiemoment im Clubkampf), dann der
// Wunsch als Folge. Hier fällt das dritte „Später“. Klang nach 21_Klangplan.md (S25, S26).
// Porträtfassung „lacht ohne Spott“ gibt es noch nicht.
~ endeAkt1Gesehen = true
// Befund des Autors 30.11.2026: Es war Tag, der Schritt hieß „Am Abend“. Jetzt wartet {held} hier
// bis zum Abend (Juno hat es nach dem Clubkampf vorgeschlagen), und die Uhr springt mit dieser Zeile.
Juno takes off her shoes and crouches barefoot in the creek. She counts stones that look like pawns and stops at twenty-one. #sprecher:erzaehler #szenenbild:brueckeBachSteine
You stay by the creek until the afternoon is gone. The shoes lie in the grass, Juno is counting clouds. #sprecher:erzaehler #szenenbild:brueckeBachAbend #uhr:abend #licht:abend
// Spieltest 8.12.2026 abends (streng-akt1-051-100, Nr. 31): kein rotes Wasser, niemand
// sitzt; der Text folgt dem Bild ({held} steht, Ambrose als Begleiter daneben; Geländer seit dem Bilder-Helfer).
The sun hangs low over the creek. The water glitters. #sprecher:erzaehler #musik:cedarCreek.steg #szenenbild:aus
You walk to the end of the planks, the board under your arm without its towel. Ambrose stops beside you. #sprecher:erzaehler #gehe:held>52,15
-> fehler_am_steg ->
* [“What is it you actually want?”]
* [“You find counting boring. What do you want?”]
- What I want. #sprecher:ambrose #stimmung:nachdenklich
A fish jumps. The rings spread apart. #sprecher:erzaehler #pause:2
One game without a flaw. #sprecher:ambrose #stimmung:nachdenklich #musik:ambrose
He says it just like that. Not proudly. The way you admit something. #sprecher:erzaehler
One. Right from beginning to end, and beautiful from beginning to end. #sprecher:ambrose #stimmung:nachdenklich
All my life I believed you had to choose. Hale played correctly, and I played beautifully. #sprecher:ambrose #stimmung:nachdenklich
* [Listen]
- He won. And I told myself it was worth it. #sprecher:ambrose #stimmung:bitter #pause
I almost had it. The one game – on this board. #sprecher:ambrose #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): Von der Fernpartie weiß {held} nur durch Abernathys Abschrift.
* {abernathyBrief} [“The correspondence game.”]
* {not abernathyBrief} [“Which game?”]
* [Look at the board]
- Against him. By letter. Every move on the road for days, sometimes weeks. #sprecher:ambrose #stimmung:nachdenklich
I never played so slowly. So honestly. #sprecher:ambrose #stimmung:laechelt
All that was missing was his reply. One move. #sprecher:ambrose #stimmung:nachdenklich #pause:2
* [“And he never replied.”]
* [Wait]
- Someone said: Later. #sprecher:ambrose #stimmung:traurig #musik:aus #pause:3
The word lies between you on the dock. #sprecher:erzaehler
* [“Then we'll play it now.”]
    ~ ambroseVertrauen = ambroseVertrauen + 1
    Ambrose stares at you. #sprecher:erzaehler
    You don't know what you're saying. #sprecher:ambrose #stimmung:ueberrascht
    ** [“No. But I'm saying it anyway.”]
    ** [“I'll get better. You'll teach me.”]
    -- -> ende_akt1_lachen
* [“I'm not good enough. Not yet.”]
    No. Not yet. #sprecher:ambrose #stimmung:nachdenklich #pause:2
    ** [“But I'll get better. And then we'll play it.”]
        ~ ambroseVertrauen = ambroseVertrauen + 1
        You don't know what you're saying. #sprecher:ambrose #stimmung:ueberrascht
        -> ende_akt1_lachen

// Gutachten K1.2: Das Lachen ohne Spott fällt in jedem Zweig.
=== ende_akt1_lachen ===
Ambrose laughs. For the first time without mockery. #sprecher:erzaehler #musik:aus
It sounds like someone who has been holding his breath for a very long time. #sprecher:erzaehler #pause:4
A child. By all the saints. #sprecher:ambrose #stimmung:lacht
A child with an eraser for a queen. #sprecher:ambrose #stimmung:lacht #figur:kettering:aus
-> ende_akt1_bus

=== ende_akt1_bus ===
// Gehdauer (gehdauer.py, 3.12.2026): Der Weg zum Bus ist lang; die nächste Zeile legt das Szenenbild
// der Fahrt darüber, also wartet der Dialog nicht auf den Weg (`>nebenbei`).
// Befund des Autors (22.12.2026): Juno will mit {held} nach Riverton, stand aber nach der Fahrt wieder am
// Schachclub, und {held} ging allein bis Cedar Creek. Jetzt geht sie ab der Haltestelle durchgehend mit;
// `begleiter` endet erst mit der Ankunft in Riverton (riverton-aussen.ink, dort gilt orte.json).
~ begleiter = "juno"
// Mr. Kettering sitzt am Steuer: Eine Zeile vorher, noch außer Bild, ist er an der Haltestelle ausgeblendet.
Behind you, the bus honks. Mr. Kettering drives the way he has driven for thirty-one years. #sprecher:erzaehler #klang:bus_hupe #schwenk:37,27 #fahrzeug:bus>ankunft
// Szenenbild (Befund des Autors 29.11.2026): Die Fahrt steht als Bild über der Karte, statt dass alle an
// der Haltestelle warten, bis der Dialog mit der Reise endet (dialog/szenenbild.ts).
You get on. Coach and Sam are already inside. Mr. Kettering shuts the door behind you. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,juno
The Widow. – The Henhouse. – Careful, Long Otis. #sprecher:kettering #stimmung:laechelt #musik:busfahrt #geraeusch:bus_innen #szenenbild:busfahrt
Sam falls asleep after the third bend, head on the chess case. #sprecher:erzaehler
Up front, the coach is working something out on a score sheet. Not a chess problem: numbers with dollar signs. #sprecher:erzaehler
* [Ask Juno what the coach is calculating]
    No idea. She turned the sheet over when I looked. #sprecher:juno #stimmung:nachdenklich
* [Look out of the window]
    Outside, the cedars go by, one after another. #sprecher:erzaehler
- Two club pins. A maple leaf, a book. {sternennachtGesehen:Shooting stars: eleven.} #sprecher:juno #stimmung:laechelt
Her phone buzzes. Her face changes. #sprecher:erzaehler #klang:handy
My cousin. From Riverton. They've got a club in the park there, always have. It's being reorganized. #sprecher:juno #stimmung:laechelt
A photo: a row of tables with screens, and nobody sitting at them. #sprecher:erzaehler #bild:fotoRiverton #musik:aus #klang:konzern
Underneath: “With Perfect Move. Isn't it great?” #sprecher:erzaehler #pause:2
// Grundsatz des Autors (11.12.2026, hauptweg.py): Akt 2 beginnt am Steg (Übergang zedernwald); das sagt Juno hier.
Riverton is past the cedar woods. That's where we're going. #sprecher:juno #stimmung:nachdenklich
The board is in your backpack. Black to move. #sprecher:erzaehler
Later, you think. But not for much longer. #sprecher:erzaehler
// Zeitereignisse (Befund des Autors 20.12.2026): Die Wochen bis Oktober vergehen hier, nach der
// Heimfahrt. Vorher erzählte sie der Waldweg (zedernwald), wenn {held} schon allein nach Cedar Creek
// gegangen war: „Ihr seid mit dem Bus gefahren“, und die Wochen vergingen am Waldrand.
// Akt 1 als Aushängeschild (25.12.2026): Der Akt endete auf einer Wegbeschreibung. Jetzt endet er mit
// Junos Frage und dem Aufbruch; ihr Bild (Schultor) steht dabei zuletzt.
Weeks have passed since the club match. There are pumpkins on Mrs. Calloway's porch now. Every afternoon she loses to an eight-year-old and is delighted about it. #sprecher:erzaehler #szenenbild:brueckeHerbstVeranda
In the club room the rain drummed on the window, week after week. Coach Delgado looked over Sam's and Juno's shoulders, game after game. #sprecher:erzaehler #szenenbild:brueckeHerbstClubtraining
Every morning Juno was already waving to you in front of the school. She hasn't stopped talking about Riverton since. #sprecher:erzaehler #szenenbild:brueckeHerbstSchule
It's October now. Juno comes toward you with her backpack on. #sprecher:erzaehler #uhr:morgen #licht:tag
The forest trail to Riverton starts at the dock in Cedar Creek. #sprecher:juno #stimmung:nachdenklich
I want to see it before they've changed everything. #sprecher:juno #stimmung:nachdenklich
Are you coming? #sprecher:juno #stimmung:nachdenklich
* [“I've got the board with me.”]
* [“What do you think is going on there?”]
    No idea. That's why. #sprecher:juno #stimmung:nachdenklich
- Then let's go, child. I lay in a crate long enough. #sprecher:ambrose #stimmung:laechelt
// Lektorat 19.11.2026: Die Heimfahrt ist erzählt; danach steht {held} in Maple Falls, nicht am Steg.
~ reise("mapleFalls.park", "bushaltestelle")
-> END

=== fehler_am_steg ===
// Lektorat 19.11.2026: Ohne den Moment „Lass mich“ (Partie früher gewonnen) spricht Ambrose nur von
// dem, was er gesehen hat; nach einem Remis hat {held} niemanden geschlagen.
{clubkampfZaehlGesagt:I would have cost you the game.|Today I saw a hole in her king's position. I kept quiet.} #sprecher:ambrose #stimmung:bitter
// Lektorat 27.11.2026: „Hast du aber nicht.“ widersprach der Fassung „Ich habe geschwiegen.“
* [{clubkampfZaehlGesagt:“But you didn't.”|“Good thing you kept quiet.”}]
* [“I counted. The way you taught me.”]
- {clubkampfZaehlGesagt:Because you asked. I would not have asked. I never asked.|Because you counted. I would not have counted. I never counted.} #sprecher:ambrose #stimmung:nachdenklich
{clubkampfZaehlGesagt:One hole in a king's position, and I am twenty-seven again and want the staircase to applaud.|In the old days I would have thrown the rook in, just so the staircase would applaud.} #sprecher:ambrose #stimmung:bitter
You don't play beautifully, {ambroseNenntNamen:{held}|apprentice}. I say that without malice. #sprecher:ambrose #stimmung:nachdenklich
You play like someone who locks up the house before leaving. First the windows, then the door. #sprecher:ambrose #stimmung:laechelt
In my day I would not even have said good morning to someone like that. #sprecher:ambrose #stimmung:laechelt
{ausgangCedarCreekClubkampf == "remis":And today you held a woman I would not be sure of beating.|And today you beat a woman I would not be sure of beating.} #sprecher:ambrose #stimmung:stolz
->->

// Runde 11 (Roman, Kapitel 14): Ambrose in der Sternennacht, nur mit dem Brett. Bereitet Port
// Delacroix vor (Geburtsort, Vater Klavierbauer; akt1_befunde.md, Abschnitt 7), ohne es zu nennen.
// Tunnel aus „sterne“.
=== sterne_ambrose ===
They are still where they always were. Everything else has changed: lights without flames, carriages without horses. #sprecher:ambrose #stimmung:still
Where I was born, I used to sit on the quay at night. My father built pianos and delivered them upriver. #sprecher:ambrose #stimmung:nachdenklich
He came home late. #sprecher:ambrose #stimmung:nachdenklich
I would look up and think that one day I would be as well known as one of those. One with a name. #sprecher:ambrose #stimmung:nachdenklich
{okaforGetroffen:A footnote. Six words.|No star bears my name. Not even a newspaper.} #sprecher:ambrose #stimmung:still #pause:2
// Befund des Autors 30.11.2026: „Antworten kannst du ihm nicht“ widersprach den Gedankenantworten
// (Blickpunkte, ambrose-blick.ink). Laut nicht, vor den anderen; in Gedanken schon (`#gedanke`).
You can't answer him out loud, not in front of the others. In your thoughts you can. #sprecher:erzaehler
* [I know your name. That's one already. #gedanke]
    He looks up for a long time. #sprecher:erzaehler
    A child under this sky knows it. Perhaps that is enough. #sprecher:ambrose #stimmung:still
* [Keep your hand on the board]
* [Look up]
- ->->

=== fund_schluessel ===
// Übergreifender Fund E4.2 (Bibel, Szene 23): Auflösung in Riverton bei Mrs. Albescu (Szene 33).
// gefundenSchluessel setzt die Hülle bei gibFund (regeln/dialogvariablen.ts). Runde 11 (VC84,
// VC85, Roman Kapitel 14): Rosa sagt es einfach, Ambrose schweigt.
{nachtImLesesaal and tageszeit == "morgen": In the morning there is mist on the creek. Somewhere a fishing line whirs. #sprecher:erzaehler #klang:angelschnur}
// Plausibilität Akt 1 (11.12.2026): erst der Anlass (etwas blitzt), dann das Bücken; Rosa sagt, warum er niemandem fehlt.
Something glints in the reeds by the dock, where the water moves the stalks. You crouch down: a big key with a round bow, rusty except for one bright spot. #sprecher:erzaehler
// Ohne Rosa (nachts, im Waschsalon) hebt {held} den Schlüssel allein auf (S2, 23.12.2026).
{rosaAmBach():
    // Spieltest 8.12.2026 abends (streng-akt1-101-143, Nr. 5): Rosa steht auf dem Steg, ohne Angel im Bild.
    {not rosaGetroffen: At the end of the dock stands a woman in a straw hat, her fishing rod in a holder beside her, looking at the water. She doesn't turn around. #sprecher:erzaehler}
    An angler lost that. A good two years ago. He never came back. #sprecher:rosa #stimmung:nachdenklich #schwenk:rosa
    Take it with you. Maybe you'll find the lock. #sprecher:rosa #stimmung:laechelt
}
~ gibFund("schluessel")
-> END

=== steg_alltag ===
{
- nadelCedarCreek > 0:
    The dock lies quiet. From the stop, the buses run back to Maple Falls. #sprecher:erzaehler
- (siegeCedarCreekDexPartie > 0 or remisCedarCreekDexPartie > 0) and not maeEingeladen and not nachtImLesesaal:
    // Pfeillücke (24.12.2026): Die Nacht am Steg beginnt erst nach Maes Einladung in der Bibliothek.
    The creek glitters under the dock. #sprecher:erzaehler
    The girl with the checkmate patterns is looking for you, apprentice. Over there, with the books. #sprecher:ambrose #stimmung:laechelt
- else:
    The creek glitters under the dock. {sternennachtGesehen:This is where you counted eleven shooting stars.|You could probably see the stars well from here in the evening.} #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Rosa

=== rosa ===
{not amplatz: -> rosa_unterwegs}
{
- not ankunftCedarCreekGesehen: -> ankunft
- not rosaGetroffen: -> rosa_erstes_treffen
- ausgangCedarCreekRosaDuell == "" or ausgangCedarCreekRosaDuell == "abgebrochen": -> rosa_angebot
- ausgangCedarCreekRosaDuell == "remis": -> rosa_nach_remis
- ausgangCedarCreekRosaDuell == "niederlage": -> rosa_nach_niederlage
- else: -> rosa_nach_sieg
}

=== rosa_erstes_treffen ===
~ rosaGetroffen = true
{gefundenSchluessel:The woman in the straw hat does turn around now. From her vest pocket she pulls a small board with magnetic pieces.|At the end of the dock stands a woman in a straw hat. From her vest pocket she pulls a small board with magnetic pieces.} #sprecher:erzaehler
Easy, easy. The fish can tell when you fidget. #sprecher:rosa #stimmung:laechelt
So can your opponent. I'm Rosa. #sprecher:rosa #stimmung:laechelt
-> rosa_angebot

=== rosa_angebot ===
I'll set something up for you. You have White and get to attack. #sprecher:rosa #stimmung:laechelt
Ten moves. No fidgeting. #sprecher:rosa #stimmung:laechelt
* [“Deal.”]
    -> rosa_duell
* [“Not now.”]
    The fish will wait. So will I. #sprecher:rosa #stimmung:laechelt
    -> END

=== rosa_duell ===
~ beginnePartie("cedarCreek.rosaDuell")
// textgegenstand (9.12.2026, handlung_ort): kein Tisch auf der Karte; die Partie zeigt das Brett.
Rosa flips open the magnetic board and holds it out to you. The pieces click into their squares. #sprecher:erzaehler
-> END

=== rosa_nach_sieg ===
No fidgeting. Good. #sprecher:rosa #stimmung:laechelt
Another round while the fish are asleep? #sprecher:rosa #stimmung:laechelt
{ambroseDa():
    Steady hands, steady head. I didn't have that at your age. #sprecher:ambrose #stimmung:laechelt
}
+ [“One more.”]
    -> rosa_duell
+ [“Not now.”]
    -> END

=== rosa_nach_niederlage ===
Fidgeted. The advantage swam away. Want to try again? #sprecher:rosa #stimmung:laechelt
Easy, easy. The king isn't going anywhere. #sprecher:rosa #stimmung:laechelt
+ [“Rematch.”]
    -> rosa_duell
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in rosa_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== rosa_nach_remis ===
Held, but not built on. A draw. Want to try again? #sprecher:rosa #stimmung:laechelt
+ [“Rematch.”]
    -> rosa_duell
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Victor

=== victor ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- not victorCedarCreekGesehen: -> victor_tablet
- else: -> victor_alltag
}

=== victor_tablet ===
// Runde 11 (VC74 bis VC76, Roman Kapitel 13): erst sieht man ihn verlieren, dann kommt die Frage;
// der Riss ist eine gemessene Stille von drei Sekunden (#pause:3). Victor durchgehend kalt; die
// Porträtfassung „Riss“ für genau eine Zeile gibt es noch nicht (bis dahin muede). Klang: Stillen
// S18 und S19 (21_Klangplan.md), Victors Thema beim Gehen.
Someone is standing at the bus stop. Upright, feet together, the tablet in both hands. #sprecher:erzaehler #musik:aus #schwenk:victor
The poster hangs above {rv_ihm}. #sprecher:erzaehler
{rv_Er} makes a move. The program answers instantly. #sprecher:erzaehler #klang:tablet
A soft click, like a fingernail on glass. #sprecher:erzaehler
* [“Are you playing against that thing?”]
    I'm training. My father is at the town hall. #sprecher:victor #stimmung:kalt
    The county has three libraries. He wants all three. #sprecher:victor #stimmung:kalt
    For screens. It's more efficient. #sprecher:victor #stimmung:kalt
* [Walk on quietly]
    {rv_Er} doesn't look up. Click. #sprecher:erzaehler #klang:tablet
    -> END
- On the screen it goes very fast and very precisely. {rv_Er} is losing. #sprecher:erzaehler
Slowly, move by move, against something that never hesitates. #sprecher:erzaehler
* [“Do you ever win?”]
    A draw. Once a month. #sprecher:victor #stimmung:kalt
    My father says a draw against weaker players is a loss. Against this, it's a success. #sprecher:victor #stimmung:bitter
* [Leave]
    -> END
- {rv_Er} taps “New Game.” #sprecher:erzaehler
* [“Do you actually enjoy it?”]
    ~ victorCedarCreekGesehen = true
    {rv_Sein} hand stops above the screen. #sprecher:erzaehler #geraeusch:aus #pause:3
    That's not a question you ask during training. #sprecher:victor #stimmung:muede
    {rv_Er} makes a move. The program answers. #sprecher:erzaehler #klang:tablet
    But {rv_er} needed three seconds. You counted. #sprecher:erzaehler
    -> victor_weg
* [Leave]
    -> END

=== victor_weg ===
Only when {rv_er} looks back at the tablet do you hear Ambrose again. #sprecher:erzaehler #musik:victor
{rv_Er} holds {rv_sein} head the way he did. A little to one side – when he was calculating. #sprecher:ambrose #stimmung:nachdenklich
* [“The way who did?”]
    No answer. #sprecher:erzaehler #pause:2
* [Say nothing]
- -> END

=== victor_alltag ===
{rivale} keeps playing on {rv_sein} tablet. {rv_Er} doesn't look up. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Rückfahrt

// Geht Juno gerade mit {held}? Bis Riverton über `begleiter`, danach wie in orte.json (cedarCreek.begleiter).
// Wer mitgeht, steigt sichtbar mit ein (Befund des Autors, 22.12.2026).
=== function junoDabei() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

// Bahnsteig (Hauptchat, 22.12.2026): Von Riverton fährt der Zug hierher, jetzt auch zurück, sobald
// man einmal dort war (orte.json zugRiverton); der erste Weg bleibt zu Fuß. Der Text behauptet keinen Zug im Bild.
=== zug_riverton ===
On the timetable: Cedar Creek to Riverton. The next train will be here in a moment. #sprecher:erzaehler
* [Take the train to Riverton]
    {junoDabei():The two of you get|You get} on, and the train jolts into motion. On the way it starts to rain. Outside, cedars, the embankment and fields go by. #sprecher:erzaehler #szenenbild:zugRegen
    ~ reise("riverton.aussen", "bahnhof")
    -> END
* [Stay a while]
    -> END

=== bus_zurueck ===
{
- not ankunftCedarCreekGesehen: -> ankunft
- nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt
- endeAkt1Gesehen:
    // Spieltest 8.12.2026 abends (Nr. 3, 32): „golden vom Abendlicht“ zeigte das Bild nicht.
    The timetable says Maple Falls. The bus comes around whenever someone wants a ride. #sprecher:erzaehler
- nadelCedarCreek > 0:
    // Plausibilität Akt 1 (11.12.2026): Warum der Bus vor sieben nach Maple Falls fährt.
    At seven the bus takes the team home. Before that Mr. Kettering has to go to Maple Falls for fuel anyway; anyone who wants can ride along. #sprecher:erzaehler
- else:
    // Lektorat der Lesefassung, 17.11.2026: nicht mehr „fährt jede Stunde“; in Maple Falls hängt der
    // Zettel „Mr. Kettering fährt nach Cedar Creek nur samstags“, deshalb gehen die beiden zu Fuß.
    The Cedar Creek bus stop. {teamAngekommen:The away match is still on.|Tomorrow is the club match.} #sprecher:erzaehler
    // Lektorat Akt 1, 17.11.2026: Am Freitag steht Mr. Kettering schon hier, obwohl er „nur samstags“
    // nach Cedar Creek fährt. Er wohnt im Ort; die Fahrt hinüber am Freitag ist seine Leerfahrt.
    {teamAngekommen: Mr. Kettering has to go to Maple Falls for fuel anyway. At seven he'll be back for the team. #sprecher:erzaehler}
    {not teamAngekommen: Mr. Kettering lives here. Today he drives the bus back to Maple Falls empty; tomorrow morning he brings the team. #sprecher:erzaehler}
}
// Lektorat 19.11.2026: Nach dem Gespräch mit Kettering zurück zu den Wahlen, ohne die Einleitung.
// Lektorat 20.11.2026 (Story-Bibel, Ablauf Akt 1: „Der Bus … bleibt für die Rückfahrt“): Die
// Vorhut schläft erst im Lesesaal; vorher fährt der Bus ohne {held}.
{not nachtImLesesaal and not endeAkt1Gesehen: You're not going back yet. You two are the advance party. #sprecher:erzaehler}
- (wahl)
+ {nachtImLesesaal or endeAkt1Gesehen} [Ride to Maple Falls]
    {
    - teamAngekommen and not endeAkt1Gesehen:
        The bus is still waiting in the bay. Mr. Kettering opens the door for you. #sprecher:erzaehler #schwenk:37,27
    - else:
        The bus pulls up to the stop. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>ankunft
    }
    {
    - junoDabei():
        You both get on. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,juno,mutter,kettering
    - else:
        You get on. #sprecher:erzaehler #schwenk:37,27 #fahrzeug:bus>abfahrt:held,kettering
    }
    The bus rolls along the country road. Behind you the cedars grow smaller. #sprecher:erzaehler #szenenbild:busfahrtZedern
    {reisenZuDritt:
        ~ reisenZuDritt = false
        ~ mamaHeimgefahren = true
        In Maple Falls Mom goes ahead to unlock the door, and Juno runs over to the house with the red roof. #sprecher:erzaehler
    }
    ~ reise("mapleFalls.park", "bushaltestelle")
    -> END
+ [Talk to the bus driver]
    -> kettering
+ [Stay a while longer]
    -> END

// ---------------------------------------------------------------- Ankunft zu Fuß (W5)
// Ankunft über den Flussweg: dieselbe Szene wie „ankunft“ (Runde 11, VC30).

// Anwesenheit (25.11.2026): Die Ankunft lief am Ende des Flusswegs, also auf dessen Karte, und
// erzählte schon die Zwillinge auf der Bibliothekstreppe. Jetzt spielt sie beim Betreten von Cedar
// Creek (Eingang der Karte cedarCreek.aussen, orte.json), wo die Zwillinge stehen.
=== ankunft_zu_fuss ===
The river path ends. Ahead of you lies the main street of Cedar Creek. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Zedernpfad nach Maple Falls
// Übergang „zedernpfad“ (orte.json, wenn: nadelCedarCreek): Der Pfad ist bis zur zweiten Nadel
// gesperrt, wie auf der Seite des Parks (maple-falls-park.stamm_s2, Kartengutachten Akt 1).

=== zedernpfad_zu ===
{nadelCedarCreek >= 1:
    -> END
- else:
    The path leads in among the cedars, toward Maple Falls. A few steps in, a fallen trunk lies across the way. #sprecher:erzaehler
    You can't get over it from this side. The bus is quicker anyway. #sprecher:erzaehler
    -> END
}

// ---------------------------------------------------------------- Aufbruch nach Riverton (Akt 2)
// Übergang „zedernwald“ am Steg (orte.json, wenn: endeAkt1Gesehen): läuft vor dem Wechsel auf
// die Route wegCedarRiverton. Erstes Mal: Szene 26 der Bibel (akt2.aufbruch); die Quest
// riverton.parkclub beginnt danach mit dem Betreten des Zedernwalds.

=== zedernwald ===
{
- not endeAkt1Gesehen:
    A narrow forest track leads in among the cedars, far away from here. Today you have things to do in Cedar Creek. #sprecher:erzaehler
    -> END
- aufbruchRivertonGesehen:
    The forest track to Riverton.{junoDabei(): Juno is already walking a little way ahead.} #sprecher:erzaehler
    -> END
}
// Runde 11 (Roman, Kapitel 17, Szene 26): Oktober; Juno zeigt jeden Tag dasselbe Foto (die Reihe
// Bildschirmtische, wie im Bus am Ende von Akt 1); Coach Delgado hat eine Sitzung im Schulamt und
// sieht dabei zum Bildschirm; Mama fragt weniger. Den Baumwitz sagt Ambrose nur hier (nicht mehr bei
// der Ankunft in Akt 1). Musik: das Klavier von Cedar Creek mit gehendem Bass (Klangplan Akt 2).
~ aufbruchRivertonGesehen = true
// Zeitereignisse (20.12.2026): Die Wochen bis Oktober erzählt jetzt das Ende von Akt 1 (ende_akt1_bus).
Juno holds out her phone. The same photo as on the bus: a meadow, a row of tables with screens. #sprecher:erzaehler
She shows it to you every day. As if it might change if you look at it often enough. #sprecher:erzaehler
We have to go there. Before it's gone. #sprecher:juno #stimmung:ueberrascht #schwenk:juno
* [“Before what's gone?”]
    I don't know. Whatever was there before. #sprecher:juno #stimmung:nachdenklich
* [Nod]
- Coach Delgado can't come. A meeting at the school board. #sprecher:erzaehler #schwenk:held
// Spieltest 8.12.2026 abends (Bündel E, 141): {held} war nicht dabei, also erzählt es Juno.
Juno says the coach glanced at the screen on her desk as she said it. #sprecher:erzaehler
On your phone, a message from Mom: “Riverton. Take the train back, before it gets dark.” #sprecher:erzaehler
She didn't ask why. She asks less these days. #sprecher:erzaehler
* [“Let's go, then. On foot through the forest.”]
    On foot! We'll take the train back. #sprecher:juno #stimmung:froh
    An adventure with a return ticket. #sprecher:juno #stimmung:froh
* [“And what if we're too late?”]
    Then at least we'll see what's there now. And I'll write it down. #sprecher:juno #stimmung:laechelt
- Trees older than I am. Finally, someone my own age. #sprecher:ambrose #stimmung:lacht
-> END

// ================================================================ Runde 11: Roman, Kapitel 10
// Geänderter Ablauf (docs/spiel/roman/akt1_teil3.md, „Neu gegenüber der Story-Bibel“): {held}
// und Juno kommen am Freitag zu Fuß an, schlafen im Lesesaal, das Team kommt am Samstag mit dem
// Bus. Der Bus bleibt für die Rückfahrt und zum Hin- und Herfahren. Die Turmuhr schlägt bei der
// Ankunft (Klang turmuhr, neu; Dokument 21 ordnet ihn zu); die Ankunft selbst steht im Knoten
// „ankunft“ oben. Stimmung: still, dann forschend.

// Anwesenheit (25.11.2026): Coach und Sam stehen an der Haltestelle, solange das Team noch nicht
// angekommen ist (cedarCreek.coachCedar, samCedar); teamAngekommen erst am Ende, sonst verschwänden
// sie mitten im Gespräch, und am Schluss gehen sie zur Bibliothek.
=== team_kommt ===
// Author finding on 0.4.2 (19.12.2026): coach, Sam and Mr. Kettering waited at the stop before the bus
// came. Now they wait unseen (orte.json auftritt.wartet) and step out of the bus.
From the street you hear the bus from Maple Falls, rolling up to the stop. #sprecher:erzaehler #schwenk:37,27 #klang:bus #uhr:morgen #fahrzeug:bus>ankunft>aus:kettering,coachCedar,samCedar
Then a two-finger whistle. #sprecher:erzaehler #klang:pfiff_finger #gehe:coachCedar>held;samCedar>held;kettering>40,28>nebenbei
Morning, advance party! Is the library still standing? #sprecher:coachDelgado #stimmung:laechelt
I slept on the bus. With my head on the chess case, and that thing is hard. #sprecher:sam #stimmung:laechelt
* {sternennachtGesehen} [“We saw eleven shooting stars.”]
    Eleven? And I was asleep – typical. #sprecher:sam #stimmung:ueberrascht
* [“We slept in sleeping bags. Between the shelves.”]
    Between books? I'd never have fallen asleep there. #sprecher:sam #stimmung:lacht
    Yes, I would. #sprecher:sam #stimmung:lacht
- Club match this morning. Until then: clear heads, pieces sorted. #sprecher:coachDelgado #stimmung:froh #klang:pfiff
The bus waits until this evening. Mr. Kettering will drive us back. #sprecher:coachDelgado #stimmung:neutral
~ teamAngekommen = true
// Gehdauer (gehdauer.py, 3.12.2026): Der Weg zur Bibliothekstür ist bis zu 32 Felder lang; als letzte
// Zeile wartet der Dialog nicht darauf, der Held kann gleich weitergehen.
The coach and Sam walk ahead to the library. #sprecher:erzaehler #gehe:coachCedar>bibliothekTuer>nebenbei;samCedar>bibliothekTuer>nebenbei
-> END

// ---------------------------------------------------------------- Mr. Kettering, der Busfahrer
// Kleine Geschichte (Dokument 20, Cedar Creek). Stufen wie auf dem Weg: A bis zur Nadel von Cedar
// Creek, B danach bis zur Nadel von Riverton, C in Akt 2, D nach Akt 2 (nadelIronwood). Spricht
// mit eigener Kennung „kettering“ (noch ohne Porträt). Einstieg: Wahl in bus_zurueck.

=== kettering ===
{not amplatz: -> kettering_unterwegs}
// Lektorat der Lesefassung, 17.11.2026: Am Samstagmorgen kommt zuerst der Bus mit dem Team. Sonst las
// Mr. Kettering an der Haltestelle Zeitung, und gleich darauf klapperte sein Bus erst heran.
{nachtImLesesaal and not teamAngekommen and not endeAkt1Gesehen: -> team_kommt}
{saeckeBriefe and not briefKetteringZugestellt: -> kettering_brief}
{
- nadelIronwood > 0: -> kettering_d
- nadelRiverton > 0: -> kettering_c
- nadelCedarCreek > 0: -> kettering_b
- else: -> kettering_a
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Der Brief aus Mr. Teagues Postsack ging an
// Amos Kettering, den Landvermesser, der die Strecke abgesteckt hat. Er wusste schon: „Fährt doch.“

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Mr. Kettering macht mittags Pause auf der
// Stammbank am Platz und liest nachmittags eine Viertelstunde Zeitung in der Bibliothek. Seine
// Story-Momente (Team kommt, Brief) halten ihn mit fest_wenn an der Haltestelle.
=== kettering_unterwegs ===
{hierKarte == "cedarCreek.bibliothek":Mr. Kettering stands in the reading room, reading the newspaper back to front.|Mr. Kettering stands beside the log bench on the meadow, eating a sandwich out of wax paper.} #sprecher:erzaehler
{hierKarte == "cedarCreek.bibliothek":Ten minutes of newspaper. I know the route by heart, the news I don't.|Lunch break. Even a bus driver has to eat.} #sprecher:kettering #stimmung:laechelt
-> END

=== kettering_brief ===
~ briefKetteringZugestellt = true
You hold the letter out to Mr. Kettering. He reads the address twice. #sprecher:erzaehler #gehe:held>kettering
“To Mr. Amos Kettering, Surveyor, Cedar Creek.” That's my great-grandfather. He staked out the route, peg by peg. #sprecher:kettering #stimmung:ueberrascht
Back then the bends didn't have names yet. #sprecher:kettering #stimmung:laechelt
He reads, and at the last sentence he laughs, loud and long. #sprecher:erzaehler
“The gentlemen from the railroad say no wagon will ever run on this route. I say: It will run anyway.” #sprecher:kettering #stimmung:lacht
A hundred and sixty years, and he was right. This goes up next to the timetable. #sprecher:kettering #stimmung:froh
Tell the man at the museum the line is still running. #sprecher:kettering #stimmung:laechelt
-> bus_zurueck.wahl

=== kettering_a ===
{ketteringAGesehen:
    Well, fourth board? I'm right here if you need anything. #sprecher:kettering #stimmung:laechelt #gehe:held>kettering
- else:
    ~ ketteringAGesehen = true
    The bus driver strokes his gray mustache. #sprecher:erzaehler #gehe:held>kettering
    Thirty-one years I've been driving this route. Every bend has a name. #sprecher:kettering #stimmung:laechelt
    Most of them I gave out myself. #sprecher:kettering #stimmung:laechelt
}
+ [“Which bend is the nicest?”]
    The Widow. Right after it you can see the waterfall. #sprecher:kettering #stimmung:laechelt
+ [“Doesn't it get boring?”]
    The bends stay the same. The people don't. #sprecher:kettering #stimmung:laechelt
- -> bus_zurueck.wahl

=== kettering_b ===
{ketteringBGesehen:
    Still under review. Still running, too. #sprecher:kettering #stimmung:laechelt #gehe:held>kettering
    -> bus_zurueck.wahl
}
~ ketteringBGesehen = true
The line's under review, they told me. What there is to review, I couldn't say. #sprecher:kettering #stimmung:nachdenklich #gehe:held>kettering
He looks down the street. #sprecher:erzaehler
I'll keep driving it, anyway, as long as they let me. #sprecher:kettering #stimmung:nachdenklich
-> bus_zurueck.wahl

=== kettering_c ===
A new timetable hangs at the bus stop. The columns are shorter than they used to be. #sprecher:erzaehler #gehe:held>kettering
Mr. Kettering glances over at it and says nothing. He nods to you and puts his hands in his pockets. #sprecher:erzaehler
-> bus_zurueck.wahl

=== kettering_d ===
The new timetable has been pasted over. Written on it in ballpoint pen: “Still runs anyway.” #sprecher:erzaehler #gehe:held>kettering
Thirty-one years. And a few months, but who's counting? #sprecher:kettering #stimmung:laechelt
{ambroseDa():
    A man who won't give up his route. He would have driven stagecoaches too. #sprecher:ambrose #stimmung:laechelt
}
-> bus_zurueck.wahl

// ================================================================ Runde 11: Roman, Kapitel 11
// Kleine Geschichte der Zwillinge Ivy und Jonah Pell (Dokument 20, Cedar Creek), draußen auf der
// Bibliothek, auf dem Gehweg gegenüber (Spieltest 8.12.2026 abends: nicht auf der Treppe): A bis zur
// Nadel von Cedar Creek, B danach bis zur Nadel von Riverton. Ab Stufe C sitzen sie drinnen
// (cedar-creek-bibliothek.zwillinge). Kennungen ivy und jonah.

=== zwillinge ===
{not amplatz: -> zwillinge_unterwegs}
{zwillingeStreitOffen and nadelCedarCreek == 0: -> zwillinge_streit}
{
- nadelRiverton > 0:
    The twins whisper to each other and wave you on. Today it's a secret, not chess. #sprecher:erzaehler
    -> END
- nadelCedarCreek > 0: -> zwillinge_b
- else: -> zwillinge_a
}

// Erste Begegnung, im Vorbeigehen gegenüber der Bibliothek (bis zum 23.12.2026 Teil der Ankunft).
=== zwillinge_streit ===
~ zwillingeStreitOffen = false
Across from the library, on the sidewalk, stand two children with the very same face, chess pieces in their hands and no board. #sprecher:erzaehler
I won! #sprecher:ivy #stimmung:laechelt
You moved the rook when I wasn't looking! #sprecher:jonah #stimmung:bitter
You never look! #sprecher:ivy #stimmung:lacht
* [“So who won?”]
    Both point at themselves. Then at each other. #sprecher:erzaehler
* [Walk past quietly]
    They fall silent and watch you go. #sprecher:erzaehler
- -> END

=== zwillinge_a ===
{zwillingeAGesehen:
    The twins are holding their rooks out at each other again. Nobody has moved. #sprecher:erzaehler
    He's still watching. #sprecher:ivy #stimmung:lacht
    -> zwillinge_klappbrett
}
~ zwillingeAGesehen = true
// Gutachten K1 (Nachtrag): Der Streit steht schon in zwillinge_streit; hier eine neue Runde.
The twins are still standing on the sidewalk. Now each of them has a rook in their fist. #sprecher:erzaehler
This time I'm watching the whole time. #sprecher:jonah #stimmung:nachdenklich
Then you'll never move! #sprecher:ivy #stimmung:lacht
* [“So who won?”]
    Both point at themselves. Then at each other. #sprecher:erzaehler
    Then at themselves again. #sprecher:erzaehler
* [Walk past quietly]
    As you walk past, they fall silent and watch you go. #sprecher:erzaehler
    Two rooks and no board. That will never come to an end. #sprecher:ambrose #stimmung:lacht
    -> END
- Two rooks and no board. That will never come to an end. #sprecher:ambrose #stimmung:lacht
-> zwillinge_klappbrett

=== zwillinge_b ===
{zwillingeBGesehen:
    Ivy draws a tally mark on the slip of paper. Jonah draws one next to it. #sprecher:erzaehler
    Thirteen all, says Miss Ashby. She can count. #sprecher:ivy #stimmung:lacht
    -> zwillinge_klappbrett
}
~ zwillingeBGesehen = true
The twins are standing on the sidewalk again. Ivy now has a slip of paper with tally marks. #sprecher:erzaehler
Miss Ashby from the library keeps the list. She's the referee; the list hangs on the counter. #sprecher:ivy #stimmung:laechelt
Thirteen to twelve. For me. #sprecher:jonah #stimmung:laechelt
For me! #sprecher:ivy #stimmung:bitter
-> zwillinge_klappbrett

// ---------------------------------------------------------------- Räuberschach mit den Zwillingen
// Wunsch des Autors (27.12.2026): Die Varianten begegnen einem schon in Akt 1, freiwillig. Die beiden
// kennen es wie Priya aus dem Ferienlager Pinewood; zu ihrem Streit passt das Spiel, in dem gewinnt,
// wer alles verliert. Nur an ihrem Platz auf dem Gehweg. Begegnung cedarCreek.raeuberschach.

=== zwillinge_klappbrett ===
// Erst nach der ersten Clubnadel: Wer gewöhnliche Partien kennt, versteht, was hier andersherum ist.
{nadelMapleFalls < 1: -> END}
{raeuberVonZwillingen: -> zwillinge_raeuber_wieder}
Jonah brings out a small folding board. #sprecher:erzaehler #schwenk:jonah
There's one game we never fight about. You win by losing everything. #sprecher:jonah #stimmung:laechelt
+ [“How does it work?”]
    -> zwillinge_raeuber_erstmals
+ [“Not now.”]
    -> END

=== zwillinge_raeuber_wieder ===
Losing Chess? I bet I'll lose first again. So I win. #sprecher:ivy #stimmung:lacht
+ [“One game.”]
    -> zwillinge_raeuber
+ [“Explain it again.”]
    -> zwillinge_raeuber_regel ->
    -> END
+ [“Not now.”]
    -> END

=== zwillinge_raeuber_regel ===
Losing Chess. Everything is backward here: Whoever runs out of pieces first wins. And if you can capture, you have to. #sprecher:ivy #stimmung:froh #brett:raeuberschach
This bishop has to take the pawn, whether it wants to or not. #sprecher:jonah #stimmung:laechelt #brett:raeuberschach
There's no check. You can give away your king too. #sprecher:ivy #stimmung:lacht
->->

=== zwillinge_raeuber_erstmals ===
{not varianteRaeuberschachGelernt:
    ~ lehreRaeuberschachOffen = true
}
~ varianteRaeuberschachGelernt = true
~ raeuberVonZwillingen = true
-> zwillinge_raeuber_regel ->
We learned it at summer camp in Pinewood. #sprecher:jonah #stimmung:laechelt
{ambroseDa():
    Giving everything away in order to win. In my day we called that reckless. #sprecher:ambrose #stimmung:lacht
}
Play me! Jonah will watch to see if I cheat. #sprecher:ivy #stimmung:froh
+ [“One game.”]
    -> zwillinge_raeuber
+ [“Not now.”]
    Then we'll practice losing until you're back. #sprecher:ivy #stimmung:lacht
    -> END

=== zwillinge_raeuber ===
{lehreRaeuberschachOffen: -> lehre_zwillinge}
~ beginnePartie("cedarCreek.raeuberschach")
Jonah unfolds the board. Ivy counts the pieces, twice to be safe. #sprecher:erzaehler #schwenk:jonah
-> END

=== zwillinge_raeuber_danach ===
{lehrpartieGespielt: -> lehre_zwillinge_danach}
{ausgangCedarCreekRaeuberschach:
- "sieg":
    You lost everything. So you won! #sprecher:ivy #stimmung:ueberrascht
    No tally mark for Ivy. #sprecher:jonah #stimmung:lacht
- "remis":
    A draw. Nobody lost properly. #sprecher:jonah #stimmung:nachdenklich
- "abgebrochen":
    We can finish when you have time. #sprecher:ivy #stimmung:laechelt
- else:
    {endeCedarCreekRaeuberschach != "aufgabe":All gone! I won, and Jonah watched the whole time.|Giving up? That's not the same as losing!} #sprecher:ivy #stimmung:lacht
}
Another one? #sprecher:ivy #stimmung:laechelt
+ [“Another one.”]
    -> zwillinge_raeuber
+ [“Explain it again.”]
    -> zwillinge_raeuber_regel ->
    -> END
+ [“Not now.”]
    -> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt zwillinge zu manchen Stunden
// woanders hin (Ivy auf der Bank am Bach, Jonah daneben, nicht vor der Bibliothek);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== zwillinge_unterwegs ===
// Spieltest 8.12.2026 abends (streng-akt1-101-143, Nr. 12): Die Bank hat einen Platz; Jonah steht daneben.
{hierKarte == "cedarCreek.waschsalon":The twins sit on the waiting bench in the laundromat, reading a comic together. Each of them holds on to one page.|The twins are at the bench by the creek. Ivy is swinging her legs, Jonah is counting boats.} #sprecher:erzaehler
{hierKarte == "cedarCreek.waschsalon":We're racing. Whoever wants to turn the page first loses.|Nobody wins today. We agreed: a draw until tomorrow.} #sprecher:ivy #stimmung:lacht
{hierKarte == "cedarCreek.waschsalon":I want to turn the page.|Until tomorrow morning.} #sprecher:jonah #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt rosa zu manchen Stunden
// woanders hin (Bank am Bach);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== rosa_unterwegs ===
{hierKarte == "cedarCreek.waschsalon":Rosa sits on the waiting bench in the laundromat, watching the drum turn.|Rosa is sitting on the bench by the creek, looking at the dark water.} #sprecher:erzaehler
The fish are on a break now. So am I. #sprecher:rosa #stimmung:laechelt
-> END

// Rosa sagt beim Schlüssel, wem er gehörte; nachts und im Waschsalon ist sie nicht am Bach (Tagesablauf).
=== function rosaAmBach() ===
~ return (stunde >= 5 and stunde < 10) or (stunde >= 12 and stunde < 23)

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_zwillinge ===
The first time, I'll lose extra slowly. So you can see how it works. It won't go on the list. #sprecher:ivy #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("cedarCreek.raeuberschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END

=== lehre_zwillinge_danach ===
{lehrpartieAusgang:
- "sieg": You won! That's exactly how it works. #sprecher:ivy #stimmung:froh
- "remis": A draw. We'll practice that some more. #sprecher:ivy #stimmung:laechelt
- "abgebrochen":
    ~ lehreRaeuberschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:ivy #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Stopping already? I hadn't even finished losing yet.|Oh. I was trying to lose slowly. And then I won by accident.} #sprecher:ivy #stimmung:nachdenklich
}
Ready for one that counts? #sprecher:ivy #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("cedarCreek.raeuberschach")
    -> END
+ [“Not now.”]
    -> END
