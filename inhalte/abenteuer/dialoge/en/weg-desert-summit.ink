// Weg 7 von Desert Springs nach Summit City: Karten „Diner“ und „Bergstraße“ (Akt 4, Szene 81 der
// Story-Bibel, Abschnitt 29; Landschaft L8 Wüstenstraße, Weltbeschreibung 5.9).
//
// Stationen (W4): Fernfahrer Earl Dubois am Diner mit der Variante Königsrennen (Buchbezug
// Kapitel 8, der König muss im Endspiel laufen), Rätseltafel (Runde wegDesertSummit.tafel, Quest
// wegDesertSummit.tafelDiner), Fund Neonbuchstabe „K“. Die Hochebene (L9) erreicht man
// seit dem 15.11.2026 vom Westrand von Summit City aus (Weltpuzzle, Ring im Süden).
// Einstiege wie in orte.json: earl, zurueck_desert, tafel, fund_neon. Die
// Ankunft in Summit City erzählt summit-city-aussen.ankunft_zu_fuss.
//
// Varianten: Königsrennen ist spielbar (Begegnung wegDesertSummit.koenigsrennen, seit 26.11.2026);
// Earl erklärt die Regel und bietet ein Rennen an.
// Variablen: wegDesertSummitTafelBestanden setzt die Hülle (R42); die übrigen setzt diese Datei.
// Der Fund „neonK“ kommt über gibFund; Ink merkt ihn sich selbst (neonGefunden), weil die Hülle
// beim Dialogende alle Ink-Variablen zurückschreibt. Bringt {held} das K zu Earl zurück, setzt
// earl_k neonRepariert: orte.json lädt dann die Fassung der Karte mit leuchtendem K
// (weg-desert-summit-diner-neon.json, zustand_der_karte, Runde 6).

// Runde 11 (13.11.2026): Kapitel 47 nach dem Roman (roman/akt4_teil1.md): Sommer, der Held ist
// fünfzehn, Mama fährt; Ambrose ist leichter und findet Gefallen an hässlichen Zügen. Earls Regel
// mit dem Kaffee, Ambrose: „Merk dir, wie der König läuft.“

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreFunkschachOffen = false
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR held = "Du"
VAR wegDesertSummitTafelBestanden = false
VAR earlGetroffen = false
VAR varianteKoenigsrennenGelernt = false
VAR dotKoenigsrennenErzaehlt = false
VAR dinerRechnungGegeben = false
VAR ausgangWegDesertSummitKoenigsrennen = ""
VAR endeWegDesertSummitKoenigsrennen = ""
VAR neonGefunden = false
VAR neonRepariert = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR kreide3Gezaehlt = false
VAR finchSpringerBGezaehlt = false
VAR seite08Gezaehlt = false
VAR spurPM4Gezaehlt = false

// ---------------------------------------------------------------- Earl und das Königsrennen

=== earl ===
{not amplatz: -> earl_unterwegs}
{earlGetroffen: -> earl_alltag}
-> diner_ankunft

// Gutachten M2.4: Auftakt von Kapitel 47 auf jedem Weg; hängt auch am Übergang weiterBergstrasse.
=== diner_ankunft ===
{earlGetroffen: -> END}
~ earlGetroffen = true
From inside the diner you hear kings sliding across boards. Outside, a man in a cap with a coffee mug leans against the wall and turns toward you. #sprecher:erzaehler
{neonGefunden or funkschachBegonnen:We've met already, I just never said my name. Earl. Been driving this road for thirty years.|Well, headed up the mountain too? I'm Earl, been driving this road for thirty years.} #sprecher:earl #stimmung:froh
-> earl_regel_erstmals

// Die Regel allein (als Tunnel): Beim Nachfragen kommt nur sie, ohne Ambrose und Vorführung
// (Lesefassung 18.11.2026: Sonst lief bei jeder Nachfrage der ganze Auftakt noch einmal).
=== earl_regel ===
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
This here's Racing Kings. Both kings run for the last rank, and giving check is forbidden. #sprecher:earl #stimmung:laechelt
First one there doesn't pay. And whoever only wants to capture along the way usually pays. #sprecher:earl #stimmung:laechelt
->->

=== earl_regel_erstmals ===
{varianteKoenigsrennenGelernt: -> earl_kennt}
-> earl_regel ->
{not abschiedGesehen:
    A race without an attack. How strange, and yet. #sprecher:ambrose #stimmung:nachdenklich
    Here too, the one who knows the way wins. Remember how the king walks. #sprecher:ambrose #stimmung:nachdenklich
    I have a feeling you'll need it. #sprecher:ambrose #stimmung:nachdenklich
}
-> earl_angebot

=== earl_kennt ===
{dotKoenigsrennenErzaehlt:You already know Racing Kings? Then you've been to Dot's in Desert Springs. She stops here every trip and wins my coffee.|You already know Racing Kings? My buddies have carried it all the way to Maple Falls.} #sprecher:earl #stimmung:lacht
-> earl_angebot

=== earl_angebot ===
// Königsrennen wirklich spielen (Auftrag des Hauptchats, 26.11.2026; vorher nur eine Vertröstung).
Inside, two drivers set off. One stubbornly pushes his king forward, the other captures a bishop along the way and pays for the coffee. #sprecher:erzaehler
See? Run, don't capture. The window seat's free right now. Shall we race? #sprecher:earl #stimmung:laechelt
+ [“Let's race.”]
    {lehreKoenigsrennenOffen: -> lehre_earl}
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [“Another time.”]
    I'll have another coffee. The seat stays free. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_earl_danach}
{ausgangWegDesertSummitKoenigsrennen:
- "sieg":
    First across the finish line. Guess I'm paying, then. #sprecher:earl #stimmung:lacht
    {not dinerRechnungGegeben:
        ~ dinerRechnungGegeben = true
        He writes “The winner doesn't pay” across his bill and pushes it over to you. #sprecher:erzaehler
        ~ gibFund("dinerRechnung")
    }
    -> earl_nochmal
- "remis":
    {endeWegDesertSummitKoenigsrennen == "varianteRemis":Both kings at the top at the same time.|A draw. Nobody got through.} Then everybody pays for their own coffee. #sprecher:earl #stimmung:laechelt
    -> earl_nochmal
- else:
    {endeWegDesertSummitKoenigsrennen != "aufgabe":My king was faster. You captured too much along the way.|Pulled over? You don't give up on the road.} #sprecher:earl #stimmung:lacht
    -> earl_nochmal
}
-> END

=== earl_nochmal ===
Another race? #sprecher:earl #stimmung:laechelt
+ [“One more.”]
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [“Later.”]
    The road's not going anywhere. Neither am I. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_alltag ===
{~The coffee here is as black as a bishop on c8.|I once won a race in eleven moves. Haven't paid since.|It's all uphill from here to Summit City. For trucks and for chess players.} #sprecher:earl #stimmung:laechelt
+ {neonGefunden and not neonRepariert} [“I found your K.”]
    -> earl_k
+ [“Racing Kings?”]
    {lehreKoenigsrennenOffen: -> lehre_earl}
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [“Explain Racing Kings to me again.”]
    -> earl_regel ->
    -> END
+ [“See you, Earl.”]
    Safe travels. And don't leave your king in check. #sprecher:earl #stimmung:laechelt
    -> END

=== earl_k ===
~ neonRepariert = true
Earl turns the bent glass tube in his hand. Then he gets a ladder out of the truck. #sprecher:erzaehler
I said take it with you. And you bring it back to me. #sprecher:earl #stimmung:froh
A click, a hum. Above the door it glows complete again: “KING'S DINER,” pink and blue. #sprecher:erzaehler
{not abschiedGesehen:
    Since eighty-nine. And nobody missed it. #sprecher:ambrose #stimmung:nachdenklich
    I know the feeling. #sprecher:ambrose #stimmung:nachdenklich
}
The window seat is yours from today on. #sprecher:earl #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Rätseltafel

=== tafel ===
{wegDesertSummitTafelBestanden:
    On the board next to the diner it says in chalk: “Solved. Coffee's on the house.” #sprecher:erzaehler
    -> END
}
// Nach einem Fehlversuch (Rückmeldung nach dem Ergebnis, 19.11.2026; vorher bot sich die Tafel
// wortgleich neu an).
{wegDesertSummitTafelVersucht: Your marks from the last attempt are still on the board. It isn't fully solved. #sprecher:erzaehler}
A board stands next to the diner: “Three endgames. Solve them all and the coffee's free.” #sprecher:erzaehler
{not abschiedGesehen:
    Only kings and pawns. So little wood, and not one move is easy. #sprecher:ambrose #stimmung:nachdenklich
}
+ [Solve the puzzles]
    ~ beginneAufgaben("wegDesertSummit.tafel")
    -> END
+ [Walk on]
    -> END

// ---------------------------------------------------------------- Fund

=== fund_neon ===
{neonGefunden:
    Nothing but red dust behind the diner now. #sprecher:erzaehler
    -> END
}
~ neonGefunden = true
Behind the diner, in the red dust, lies a bent glass tube in the shape of a “K.” #sprecher:erzaehler
// Earl lehnt vorn an der Wand des Diners (Szene); er kommt um die Ecke nach hinten (Sichtprüfung
// 28.11.2026: Vorher sah er „aus der Hintertür“, stand aber 21 Felder weit auf dem Fernfahrerplatz).
{earlGetroffen:Earl|A man in a cap} comes around the corner of the diner with his coffee mug. #sprecher:erzaehler #gehe:earl>held
The K from King's Diner. Been broken since eighty-nine. #sprecher:earl #stimmung:laechelt
Take it, we've gotten used to it. #sprecher:earl #stimmung:laechelt
~ gibFund("neonK")
-> END

// ---------------------------------------------------------------- Wege

=== zurueck_desert ===
The road leads back to Desert Springs, through shimmering heat. #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
VAR spurenPM = 0
VAR kreideTreffpunkte = 0
VAR finchFiguren = 0
VAR buchseiten = 0
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
VAR ambroseSprichtWieder = false
VAR funkschachBegonnen = false
VAR funkschachFertig = false
VAR stunde = 12
VAR ausgangWegDesertSummitFunkschach = ""
VAR gefundenKreide3 = false
VAR hinterzimmerOffen = false
VAR gefundenFinchSpringerB = false
VAR gefundenSeite08 = false
VAR gefundenSpurPM4 = false
VAR magsGetroffen = false
VAR ausgangWegDesertSummitKreideblitz = ""
VAR ruthGetroffen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Wegsperre S17 (32_Wegsperren.md): endeAkt3Gesehen setzt desert-springs-aussen.ink,
// ankunftSummitGesehen summit-city-aussen.ink, den Ausgang die Hülle (R42), testteamStand auch die
// Wege 2 und 5; die übrigen setzt diese Datei.
VAR endeAkt3Gesehen = false
VAR ankunftSummitGesehen = false
VAR ausgangWegDesertSummitTestteam = ""
VAR testteamStand = 0
VAR testteamGitterGesehen = false
VAR testteamGitterDurch = false
VAR testteamGitterSpielt = false
VAR testteamGitterNiederlagen = 0
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR wegDesertSummitTafelVersucht = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

// ---------------------------------------------------------------- Ereignis: Schach über Funk (Dokument 15, 2.8)
// Akt 4. Das CB-Funkgerät im Fenster des Diners. Partie nach Gehör gegen Mama Bear (Begegnung
// wegDesertSummit.funkschach, variante „gehoer“): Ihr Zug kommt erst als Ansage über Funk, dann auf das
// Brett. Danach erzählt sie von ihrer summenden Fracht (Spur P4 am Sattelzug auf der Bergstraße).

=== ereignis_funkschach ===
// Mama Bear ist erst nach der ersten Funkpartie im Diner (orte.json, funkschachFertig, 28.12.2026), vorher
// sprach sie aus der Haltebucht und stand zugleich im Hinterzimmer.
// Wiederholbar (Wunsch des Autors, 27.12.2026): Tagsüber funkt Mama Bear, ab 18
// Uhr selbst im Diner (tagesablaeufe.json); dann vertröstet sie auf morgen.
{funkschachFertig and stunde >= 8 and stunde < 18:
    The radio crackles. #sprecher:erzaehler
    {held} Junior, you there? I'm on break with the board on my lap. #sprecher:mamaBear #stimmung:laechelt
    -> funkschach_nochmal
}
{funkschachFertig:
    The radio crackles. #sprecher:erzaehler
    {held} Junior, you there? We're playing again tomorrow. #sprecher:mamaBear #stimmung:laechelt
    -> END
}
{ausgangWegDesertSummitFunkschach != "" and ausgangWegDesertSummitFunkschach != "abgebrochen": -> funkschach_ende}
{funkschachBegonnen: -> funkschach_partie}
-> funkschach_start

=== funkschach_start ===
~ funkschachBegonnen = true
~ lehreFunkschachOffen = true
An old CB radio sits in the diner window. Letters and numbers come out of the speaker: “Echo four, echo two.” #sprecher:erzaehler
{not earlGetroffen:A man in a cap|Earl} comes over from the corner of the diner and sets down his coffee mug. #sprecher:erzaehler #gehe:earl>held
// Plausibilität Nebenquests (11.12.2026): Kein Wochentag im Spiel; das Turnier läuft zur Kaffeepause.
That's the truckers' radio tournament, every day at coffee break, between the desert and the mountains. One's missing today – want to fill in? #sprecher:earl #stimmung:laechelt
-> funkschach_partie

=== funkschach_partie ===
Mama Bear here, {funkschachFertig:today from the back room|on break up at the pull-out}. I'll call out my moves, you listen close. #sprecher:mamaBear #stimmung:laechelt
{earlGetroffen:Earl|The man in the cap} holds a board next to the radio. Whatever comes out of the speaker, he plays on the board for Mama Bear. #sprecher:erzaehler
{lehreFunkschachOffen: -> lehre_funk}
~ beginnePartie("wegDesertSummit.funkschach")
-> END

=== funkschach_nochmal ===
+ [“Another game over the radio.”]
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END
+ [“Over and out.”]
    -> END

// Nach der Partie (begegnungen.json `danach`).
=== funkschach_danach ===
{lehrpartieGespielt: -> lehre_funk_danach}
{ausgangWegDesertSummitFunkschach == "" or ausgangWegDesertSummitFunkschach == "abgebrochen":
    Dead spot? I'll stay on this channel. #sprecher:mamaBear #stimmung:laechelt
    -> END
}
{not funkschachFertig: -> funkschach_ende}
{ausgangWegDesertSummitFunkschach:
- "sieg": You hear better than my radio does. Point for you, Junior. #sprecher:mamaBear #stimmung:lacht
- "remis": A draw. Somebody up here just honked for both of us. #sprecher:mamaBear #stimmung:laechelt
- else: That point's riding up the mountain with me, Junior. #sprecher:mamaBear #stimmung:lacht
}
Another one? #sprecher:mamaBear #stimmung:laechelt
-> funkschach_nochmal

=== funkschach_ende ===
{funkschachFertig: -> END}
~ funkschachFertig = true
Well played, {held} Junior. From today that's your handle. #sprecher:mamaBear #stimmung:laechelt
Say, you get around. For three weeks I've been hauling sealed crates from Perfect Move up into the mountains. #sprecher:mamaBear #stimmung:nachdenklich
They hum. Crates don't hum. #sprecher:mamaBear #stimmung:nachdenklich
My rig's up at the pull-out on the mountain road. Have a look at it when you pass by. #sprecher:mamaBear #stimmung:nachdenklich
-> END

// ---------------------------------------------------------------- Funde am Diner

=== kreide3 ===
{kreide3Gezaehlt:
    The chalk knight is still there, on the sidewalk next to the diner. #sprecher:erzaehler
    -> END
}
A chalk knight is drawn on the sidewalk next to the diner. #sprecher:erzaehler
Below it, very small: “Inside, at the narrow door: knock three times.” #sprecher:erzaehler
At the very bottom a small arrow, and next to it: “Lumberjacks.” #sprecher:erzaehler
~ kreide3Gezaehlt = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide3")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        A mark on the wall, three knocks, and you have a club. I like that. #sprecher:ambrose #stimmung:laechelt
        We used to play in coffeehouses. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

=== finch_springer_b ===
{finchSpringerBGezaehlt:
    Only flowers grow in the flower box now. #sprecher:erzaehler
    -> END
}
A little tin finch is stuck in the flower box at the motel. Among the flowers lies a white boxwood knight. #sprecher:erzaehler
~ finchSpringerBGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchSpringerB")
-> END

=== seite08 ===
{seite08Gezaehlt:
    Only dust lies in the parking lot now. #sprecher:erzaehler
    -> END
}
A loose page with a single chess diagram is stuck between some old tires by the road. #sprecher:erzaehler
// Buchseiten (19.12.2026): eigener Bleistiftvermerk zur Stellung der Seite, kein Buchzitat.
Underneath, in pencil: “King first, then the pawn.” #sprecher:erzaehler #brett:fund.seite08
~ seite08Gezaehlt = true
~ buchseiten = buchseiten + 1
~ gibFund("seite08")
-> END

=== hinterzimmer_tuer ===
{
- gefundenKreide3:
    ~ hinterzimmerOffen = true
    You knock three times. From inside someone calls: “Come on in, but quietly.” #sprecher:erzaehler
- else:
    A narrow door in the side wall of the dining room. It's shut. #sprecher:erzaehler
    There's a little chalk dust on the handle. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Hinterzimmer (Treffpunkt K3)

=== mags ===
{not amplatz: -> mags_unterwegs}
{
- ausgangWegDesertSummitKreideblitz == "sieg":
    You beat me. Come back and I'll get my revenge. #sprecher:mags #stimmung:laechelt
    -> END
- ausgangWegDesertSummitKreideblitz != "" and ausgangWegDesertSummitKreideblitz != "abgebrochen":
    Played is played. That counts with the Chalk Knights. #sprecher:mags #stimmung:laechelt
    -> END
- magsGetroffen:
    -> mags_angebot
}
~ magsGetroffen = true
No screen, no clock on the wall. Just boards, chalk and coffee. #sprecher:erzaehler
Mags. I drive a reefer truck and play blitz from the center. #sprecher:mags #stimmung:laechelt
Three minutes, two seconds added. In here, you play. #sprecher:mags #stimmung:laechelt
-> mags_angebot

=== mags_angebot ===
+ [“One position, three plus two.”]
    ~ beginnePartie("wegDesertSummit.kreideblitz")
    -> END
+ [Watch first.]
    Watching's allowed. Talking isn't. #sprecher:mags #stimmung:nachdenklich
    -> END

=== ruth_keene ===
{not amplatz: -> ruth_keene_unterwegs}
{ruthGetroffen:
    Mama Bear, over and out. I say that in here too. #sprecher:ruthKeene #stimmung:lacht
    -> END
}
~ ruthGetroffen = true
{funkschachFertig:Mama Bear, we know each other from the radio. I leave the rig up top and walk down for Earl's coffee.|Mama Bear. That's my name on the radio, and that's my name in here.} #sprecher:ruthKeene #stimmung:laechelt
Nobody back here knows my real name. I don't need it, either. #sprecher:ruthKeene #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen

=== reklame ===
A big billboard: “Are you … hungry?” Next to it, a giant burger. The diner is barely two hundred steps away. #sprecher:erzaehler
-> END

=== motelschild ===
The neon sign of the Starlight Motel hums. “VACANCY,” and the V flickers. #sprecher:erzaehler
-> END

=== aussicht ===
From the rest bench you can see the first mountains to the north, blue in the haze. Summit City lies up there. #sprecher:erzaehler
-> END

=== aussicht_berg ===
Past the road the slope drops steeply. Far below lies the desert, flat as an empty board. #sprecher:erzaehler
-> END

=== wegweiser_hochebene ===
A signpost: “Summit City ↑ 2 miles. High Plateau: turn left in Summit City.” #sprecher:erzaehler
-> END

=== quelle ===
Cold water trickles from the rock into a stone trough. You take a few sips. #sprecher:erzaehler
-> END

=== spur_pm4 ===
{spurPM4Gezaehlt:
    The truck is still in the pull-out. The crates hum. #sprecher:erzaehler
    -> END
}
A truck stands in the pull-out. Next to it are Perfect Move crates, destination “Mountains.” #sprecher:erzaehler
If you put your ear to a crate, it hums. A waybill is tucked under the windshield wiper. #sprecher:erzaehler
~ spurPM4Gezaehlt = true
~ spurenPM = spurenPM + 1
~ gibFund("spurPM4")
-> END
// <<< Runde 6 (mittel-4)

// ---------------------------------------------------------------- Wegsperre S17: das Testteam

// 32_Wegsperren.md: Die drei haben die Seite gewechselt, ohne Westen, die Tablets liegen auf dem Tisch. An der Straße
// hinter der Tankstelle spielt Zoe ein Endspiel mit {held}. Anders als bei S15 und S16 öffnet nur
// der Sieg (18.11.2026): Ein Remis ist ein Fehlversuch wie die Niederlage, je Ausgang mit eigenem
// Satz. Der dritte Fehlversuch öffnet auch; testteamGitterNiederlagen zählt beide. Einstiege:
// testteam_gitter (drei Figuren), testteam_gitter_tor (Übergang weiterBergstrasse).
// Regel: Kapitel 8, Mehrbauer verwerten (Abb. 8.2: die Startstellung).
=== testteam_gitter_tor ===
{testteamGitterDurch or ankunftSummitGesehen or not endeAkt3Gesehen: -> END}
-> testteam_gitter

=== testteam_gitter ===
{testteamGitterDurch: -> testteam_gitter_danach}
{testteamGitterSpielt:
    ~ testteamGitterSpielt = false
    {ausgangWegDesertSummitTestteam == "niederlage" or ausgangWegDesertSummitTestteam == "remis":
        ~ testteamGitterNiederlagen = testteamGitterNiederlagen + 1
    }
}
{
- ausgangWegDesertSummitTestteam == "sieg": -> testteam_gitter_durch
- ausgangWegDesertSummitTestteam == "niederlage" or ausgangWegDesertSummitTestteam == "remis": -> testteam_gitter_fehlversuch
}
{not testteamGitterGesehen:
    ~ testteamGitterGesehen = true
    Behind the gas station three people stand at the road, stopping everyone who wants to go up to the championship. {testteamStand >= 1:You know them.|They wave you over.} The tablets lie on a folding table, and nobody looks at them. #sprecher:erzaehler
    No more test team. We do the testing ourselves now: anyone who wants to go up to the championship plays one position without earpieces. #sprecher:zoe #stimmung:laechelt
}
An endgame, fifteen moves. You're a pawn up. #sprecher:zoe #stimmung:laechelt
Show that it's enough. #sprecher:zoe #stimmung:laechelt
+ [“One position.”]
    -> testteam_gitter_partie
+ [“Later.”]
    We'll still be here tomorrow. #sprecher:zoe #stimmung:laechelt
    -> END

=== testteam_gitter_partie ===
~ testteamGitterSpielt = true
~ beginnePartie("wegDesertSummit.testteam")
-> END

=== testteam_gitter_fehlversuch ===
{ausgangWegDesertSummitTestteam == "remis":Holding isn't winning. With an extra pawn, that's not enough for me.|I'm not counting that anymore. I'm just remembering it.} #sprecher:zoe #stimmung:laechelt
{testteamGitterNiederlagen >= 3: -> testteam_gitter_genug}
{not abschiedGesehen:
    {ausgangWegDesertSummitTestteam == "remis":An extra pawn doesn't win by itself. You have to escort it.|Trade what hurts you, and keep what helps you.} #sprecher:ambrose #stimmung:nachdenklich
- else:
    {ausgangWegDesertSummitTestteam == "remis":The extra pawn didn't win by itself.|You traded what helped you and kept what hurt you.} #sprecher:erzaehler
}
{not wegDesertSummitTafelBestanden:
    Next to the diner stands a board with three endgames. Afterward you'll know better what you can trade. #sprecher:erzaehler
}
+ [“Once more.”]
    -> testteam_gitter_partie
+ [“Not now.”]
    -> END

=== testteam_gitter_genug ===
Zoe puts the pieces back in the box. #sprecher:erzaehler #schwenk:testteamZoe
Three honest tries. That's enough for us. #sprecher:zoe #stimmung:laechelt
Go ahead. #sprecher:zoe #stimmung:laechelt
-> testteam_gitter_offen

=== testteam_gitter_durch ===
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 39): Kein Brett, kein Tisch zwischen Zoe und dem Helden.
Zoe shakes your hand. #sprecher:erzaehler #gehe:testteamZoe>held
Played honestly. I'm writing that down. #sprecher:zoe #stimmung:laechelt
By hand. #sprecher:zoe #stimmung:laechelt
-> testteam_gitter_offen

=== testteam_gitter_offen ===
~ testteamGitterDurch = true
~ testteamStand = 3
// Spieltest 9.12.2026 (streng-0175-akt3, Nr. 41): Der Auflieger oben ist grau-silbern.
The truck up there. Our games are in it. #sprecher:benji #stimmung:nachdenklich
// Lesefassung 18.11.2026: Die Kündigung erfährt {held} erst von Nova an der Raststätte
// (crossroads-raststaette.ink); hier nur, wohin die Protokolle gehen.
In Silicon Bay there's someone who listens. Dr. Lin. #sprecher:imani #stimmung:nachdenklich
We're taking our logs to her. #sprecher:imani #stimmung:nachdenklich
-> END

=== testteam_gitter_danach ===
{~The air is thin up top. Move slowly.|Twenty thousand games. We played every one of them ourselves.} #sprecher:zoe #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt earl zu manchen Stunden
// woanders hin (Gartenbank vor dem Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== earl_unterwegs ===
{
- tageszeit == "morgen":
    Earl is standing at the counter in the dining room, putting on the first pot of coffee. #sprecher:erzaehler
    The door opens at eight. Before that the coffee's mine. #sprecher:earl #stimmung:laechelt
- tageszeit == "tag":
    Earl is standing by the stools in the dining room, eating a sandwich on his feet. #sprecher:erzaehler
    Lunch. The kings can wait. #sprecher:earl #stimmung:laechelt
- else:
    Earl sits on the garden bench by the road, cap pulled low over his face, coffee mug between his hands. #sprecher:erzaehler
    Break. The kings in there push themselves without me. #sprecher:earl #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== mags_unterwegs ===
{
- tageszeit == "morgen":
    {magsGetroffen:Mags|A woman with chalk on her fingers} is standing at the garden bench by the road, stretching her fingers. #sprecher:erzaehler
    Chalk Knights sleep late. From nine in the back room. #sprecher:mags #stimmung:laechelt
- else:
    {magsGetroffen:Mags|A woman with chalk on her fingers} is standing at the counter in the dining room, eating fries. #sprecher:erzaehler
    Lunch. Then it's back to the back room. #sprecher:mags #stimmung:laechelt
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== ruth_keene_unterwegs ===
{
- tageszeit == "morgen" or tageszeit == "tag":
    {ruthGetroffen:Mama Bear|A trucker with a radio on her belt} is standing at the counter in the dining room, drinking Earl's coffee. #sprecher:erzaehler
    Mama Bear's taking a break. Then back to the board in the back. #sprecher:ruthKeene #stimmung:lacht
- else:
    {ruthGetroffen:Mama Bear|A trucker with a radio on her belt} is sitting on the garden bench by the road, listening to the hiss of the radio. #sprecher:erzaehler
    Off the air for today. Mama Bear, out. #sprecher:ruthKeene #stimmung:lacht
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_earl ===
I'll drive the first round in first gear. Doesn't count, and nobody owes a coffee. #sprecher:earl #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("wegDesertSummit.koenigsrennen")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END

=== lehre_earl_danach ===
{lehrpartieAusgang:
- "sieg": You made it. Now you know the route. #sprecher:earl #stimmung:froh
- "remis": A draw, and I was in first gear. #sprecher:earl #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:earl #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Pulled over? That's fine too. It's a long road.|Whoops. Downhill, it even rolls in first gear.} #sprecher:earl #stimmung:nachdenklich
}
Now for real? #sprecher:earl #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegDesertSummit.koenigsrennen")
    -> END
+ [“Not now.”]
    -> END

=== lehre_funk ===
Radio check first, Junior. I'll take it easy, and it doesn't count. #sprecher:mamaBear #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreFunkschachOffen = false
    ~ beginneLehrpartie("wegDesertSummit.funkschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreFunkschachOffen = false
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END

=== lehre_funk_danach ===
{lehrpartieAusgang:
- "sieg": I hear you loud and clear. Radio check passed. #sprecher:mamaBear #stimmung:froh
- "remis": A draw in the radio check. Reception's good. #sprecher:mamaBear #stimmung:laechelt
- "abgebrochen":
    ~ lehreFunkschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:mamaBear #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Radio silence already? I'll stay on the channel.|Must have been some static. Repeat my moves to yourself once, and they'll stick.} #sprecher:mamaBear #stimmung:nachdenklich
}
And now a real one? #sprecher:mamaBear #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("wegDesertSummit.funkschach")
    -> END
+ [“Not now.”]
    -> END
