// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreRaeuberschachOffen = false
VAR lehreTandemOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
VAR fernpartieGespielt = false
// Ort: Pinewood Camp am See im Red-Giants-Nationalpark (Akt 4): Hütten, Lagerfeuerplatz, Kanus,
// Kiosk (Story-Bibel 27.3, Weltbeschreibung 5.12, O3).
//
// Szenen der Bibel (Abschnitt 29): 95 Das Sommercamp (Betreuer Ezra, Kinder aus allen Städten:
// Dex und Mae aus Cedar Creek, Tamsin aus Riverton, Lou aus Port Delacroix; am Lagerfeuer Tandem
// und Räuberschach, Mae zeigt Sterne, Fund Marshmallow-Stock), 96 Hollis im Wald (Begegnung
// pinewoodCamp.hollis, ohne Uhr, beim ersten Sieg Zweite Chance). Kiosk: Laden pinewoodCamp.kiosk.
// Einstiege wie in orte.json: ankunft_zu_fuss, ezra, hollis, dex, mae, lou, tamsin,
// weg_crossroads, lagerfeuer, kiosk, weg_ghost.
//
// Varianten: Räuberschach ist spielbar (pinewoodCamp.raeuberschach gegen Ezra, seit 26.11.2026).
// Tandem wird nach dem ersten Abend am Feuer gespielt: mit Sam gegen Dex und Mae (Begegnung
// pinewoodCamp.tandem, Variante „tandem“, Quest pinewoodCamp.tandem, Fund tandemliste; Auftrag des
// Hauptchats 26.11.2026). Der erste Abend selbst bleibt erzählt (Kapitel 55).
// Variablen: ausgangPinewoodCampHollis setzt die Hülle (R42); die übrigen setzt diese Datei.
// Der Marshmallow-Stock kommt über gibFund; Ink merkt ihn sich selbst (stockGefunden).

EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibKarte(kennung)
EXTERNAL gibFund(kennung)
EXTERNAL oeffneLaden(kennung)

VAR tageszeit = "tag"
// Von der App gesetzt; die Morgenblöcke der Tagesabläufe beginnen um 5, „tageszeit“ heißt bis 6 noch „nacht“.
VAR stunde = 12
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR held = "Du"
VAR ankunftCampGesehen = false
VAR ezraGetroffen = false
VAR lagerfeuerGesehen = false
VAR brueckeKanuGebeten = false
VAR brueckeKanuGesehen = false
VAR stockGefunden = false
VAR varianteRaeuberschachGelernt = false
VAR varianteTandemGelernt = false
VAR ausgangPinewoodCampTandem = ""
VAR tandemlisteGeschenkt = false
VAR raeuberHolzfigurGegeben = false
VAR ausgangPinewoodCampRaeuberschach = ""
VAR endePinewoodCampRaeuberschach = ""
VAR hollisGetroffen = false
VAR hollisKarteGegeben = false
VAR ausgangPinewoodCampHollis = ""
VAR kioskGesehen = false
// Aus weg-crossroads-pinewood.ink: Wer beim Lebendschach im Wald kommandiert hat, kennt Ezra schon.
VAR lebendschachGesehen = false
// Plausibilität Nebenquests (11.12.2026): „Feldherr“ nur, wenn der Held auf der Lichtung kommandiert hat (setzt weg-crossroads-pinewood.ink).
VAR lebendschachBelohnt = false
// Aus cedar-creek-aussen.ink: die Sternennacht am Steg ist freiwillig.
VAR sternennachtGesehen = false
// Gutachten M3.4: „Es ist still“ (Kapitel 54, Schluss) fällt beim Eintritt ins Camp, nicht am Rangerhaus.
VAR esIstStillGesagt = false
// Aus Riverton (riverton-pavillon.ink): Die Nebenquest „Zuschauen“ bleibt nachholbar, auch wenn Slick
// und Ray den Pavillon verlassen haben (Befund der Chaos-Simulation, 14.11.2026).
VAR zuschauenAngeboten = false
VAR slickBeobachtenBestanden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus capital-arena-aussen.ink: Wer die Halle schon betreten hat (ältere Spielstände), darf ohne
// Lagerfeuer weiter (N3030). Hier nur gelesen.
VAR arenaGesehen = false

// ---------------------------------------------------------------- Ankunft (Szene 95)

=== ankunft_zu_fuss ===
{ankunftCampGesehen:
    The forest opens up between the giant trees. Before you lies the lake with the camp's cabins. #sprecher:erzaehler #schwenk:pw7Bootssteg3
    -> END
}
-> ankunft_camp

=== ankunft_camp ===
// Kapitel 55 (Roman): vierzig Kinder aus dem ganzen Staat, ein Drittel kennt {held}.
{not esIstStillGesagt: -> es_ist_still ->}
~ ankunftCampGesehen = true
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 31): Zelte stehen in einer Reihe; See, Steg und Boot im zweiten Satz mit eigenem Schwenk, keine Kanus kieloben.
You sleep one night under the giant trees. #sprecher:erzaehler #uhr:nacht #szenenbild:sternenhimmel
The camp lies among the trees. Tents in a row, log cabins, the fire pit in the middle. #sprecher:erzaehler #musik:pinewood #geraeusch:camp #schwenk:pwZeltGruen #uhr:tag+1 #szenenbild:aus
Down below lies the lake, with docks and a boat. #sprecher:erzaehler #schwenk:pw7Bootssteg3
A sign made from half a tree trunk: “Pinewood Camp. Chess, Swimming, Sleeping. In that order.” #sprecher:erzaehler #bild:schild_camp #schwenk:pw27SchildCamp
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 32): im Bild sind nur wenige Kinder.
Kids from all over the state are here. You know a few of them. #sprecher:erzaehler #bild:aus
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 33): die Marshmallow-Maschine gibt es nicht im Bild.
Dex points at his machine, which turns marshmallows by itself. It almost works. #sprecher:erzaehler #schwenk:rq12MarshmallowMaschine
Mae has brought her star chart. Lou has shells in her hair and a plan. #sprecher:erzaehler #schwenk:mae
They've all known each other for a week. Mae explained the stars to everyone. #sprecher:juno #stimmung:froh
I need a second journal. #sprecher:juno #stimmung:froh
-> END

// Kapitel 54, Schluss (Roman): erstes Zeichen des Abschieds, ohne das Wort; am Waldrand vor dem Camp.
=== es_ist_still ===
~ esIstStillGesagt = true
Fog hangs between the trunks. In the soft ground there are tracks, broad, with five toes. #sprecher:erzaehler #bild:baerenspuren
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 30): Mama geht nicht (Begleiter gehen keine #gehe), sie bleibt dicht beim Helden.
Mom stays close beside you. #sprecher:erzaehler
// Wer das Camp erst nach dem Abschied besucht, sieht nur die Spuren; Ambroses Satz entfällt.
{abschiedGesehen: ->->}
{held}, the position on the little board in your pocket. I can't see it in the dark anymore. #sprecher:ambrose #stimmung:nachdenklich #bild:aus
* [“What does that mean?”]
- I don't know exactly. Since the mountain station. #sprecher:ambrose #stimmung:nachdenklich
Since that move came. #sprecher:ambrose #stimmung:nachdenklich
When I close my eyes, there's nothing there anymore. For the first time since eighteen sixty-six, it's quiet. #sprecher:ambrose #stimmung:friedlich
You stop walking. #sprecher:erzaehler #pause:2
Keep going. It's good. #sprecher:ambrose #stimmung:friedlich
It's very good. I just wanted to tell you. #sprecher:ambrose #stimmung:friedlich
->->

// ---------------------------------------------------------------- Ezra

=== ezra ===
{not amplatz: -> ezra_unterwegs}
{ezraGetroffen: -> ezra_alltag}
~ ezraGetroffen = true
In front of you stands a young man with a guitar on his back and a whistle around his neck. #sprecher:erzaehler
{lebendschachBelohnt:There you are! Our king from the woods.|Ezra, I'm the counselor here. You're the chess kid everyone's talking about?} Tonight there's {lagerfeuerGesehen:another|a} campfire. #sprecher:ezra #stimmung:froh
-> ezra_regeln(varianteRaeuberschachGelernt)

// `kennt`: {held} hat Räuberschach schon gelernt (Zwillinge in Cedar Creek, Priya); dann nur ein Satz.
=== ezra_regeln(kennt) ===
{not varianteRaeuberschachGelernt:
    ~ lehreRaeuberschachOffen = true
}
~ varianteRaeuberschachGelernt = true
{not varianteTandemGelernt:
    ~ lehreTandemOffen = true
}
~ varianteTandemGelernt = true
Ezra has a guitar that's missing two strings. #sprecher:erzaehler
Bughouse! Two against two! #sprecher:ezra #stimmung:lacht
Whatever your partner captures goes into your hand, and you can drop it on the board! Anyone who talks gets tickled! #sprecher:ezra #stimmung:lacht
{kennt:
    And Losing Chess! You know it already, I can tell. Everyone who's been here takes it home. #sprecher:ezra #stimmung:lacht
- else:
    And Losing Chess: whoever loses everything wins. Capturing is compulsory. #sprecher:ezra #stimmung:laechelt
    The first one with no pieces left is the winner. #sprecher:ezra #stimmung:laechelt
}
-> ezra_angebot

// Räuberschach wirklich spielen (Auftrag des Hauptchats, 26.11.2026); Tandem folgt (mittel-4).
=== ezra_angebot ===
I've got a board in my backpack. Losing Chess, right now? #sprecher:ezra #stimmung:froh
+ [“Bring it on.”]
    {lehreRaeuberschachOffen: -> lehre_ezra}
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [“Tonight.”]
    I'll save you a spot by the fire. #sprecher:ezra #stimmung:lacht
    -> END

=== ezra_raeuberschach_danach ===
{lehrpartieGespielt: -> lehre_ezra_danach}
{ausgangPinewoodCampRaeuberschach:
- "sieg":
    Lost everything and won! That's how it's done. #sprecher:ezra #stimmung:lacht
    {not raeuberHolzfigurGegeben:
        ~ raeuberHolzfigurGegeben = true
        He presses a wooden pawn from the campfire box into your hand. One side is scorched black. #sprecher:erzaehler
        ~ gibFund("raeuberHolzfigur")
    }
    -> ezra_angebot
- "remis":
    A draw in Losing Chess. That's rare. I'll write that down. #sprecher:ezra #stimmung:laechelt
    -> ezra_angebot
- else:
    {endePinewoodCampRaeuberschach != "aufgabe":You paid too much attention. In Losing Chess, that's a mistake.|No resigning. In Losing Chess you give away pieces, not the game.} #sprecher:ezra #stimmung:lacht
    -> ezra_angebot
}
-> END

=== ezra_alltag ===
{~Canoes only with a life vest! You too, {held}!|The kiosk has lemonade and marshmallows. {tageszeit == "nacht":The marshmallows are all gone.|The marshmallows are for tonight.}|Yesterday in Losing Chess, Lou gave away her queen on the second move, on purpose. Genius.} #sprecher:ezra #stimmung:laechelt
+ {lagerfeuerGesehen} [“Shall we play Bughouse?”]
    -> tandem_angebot
+ [“A round of Losing Chess?”]
    {lehreRaeuberschachOffen: -> lehre_ezra}
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [“Explain the campfire rules to me again.”]
    -> ezra_regeln(false)
+ [“See you later.”]
    -> END

// ---------------------------------------------------------------- Lagerfeuer

// Anwesenheit (28.11.2026): Sam ist mit im Camp und steht am Feuer (pinewoodCamp.sam).
=== sam ===
{lagerfeuerGesehen:
    {~The boss lady is back. Remember that.|Bughouse? I'll take the board next to you.|{abschiedGesehen:Ten notches. None missing now.|Nine notches. One still to go.}} #sprecher:sam #stimmung:froh
- else:
    Campfire tonight. Bring your appetite. #sprecher:sam #stimmung:froh
}
-> END

=== lagerfeuer ===
{
- not ankunftCampGesehen:
    A ring of stones with a fire burning inside. #sprecher:erzaehler
    -> END
- not lagerfeuerGesehen and not brueckeKanuGesehen: -> kanu_bitte
- not lagerfeuerGesehen: -> lagerfeuer_abend
- else: -> lagerfeuer_alltag
}

=== kanu_bitte ===
~ brueckeKanuGebeten = true
A ring of stones with a small fire burning inside. It's a long time until tonight. #sprecher:erzaehler
Dex leaves the board on the folding table and comes over to you. #sprecher:erzaehler #gehe:dex>held
The fire's still a while off. Come out on the water, we've got a free canoe. Down by the canoes on the shore. #sprecher:dex #stimmung:froh
-> END

=== kanu_fahrt ===
{not brueckeKanuGebeten:
    ~ brueckeKanuGebeten = true
    Dex comes down from the campfire to the shore. #sprecher:erzaehler #gehe:dex>held
    The fire's still a while off. Come out on the water, we've got a free canoe. #sprecher:dex #stimmung:froh #szenenbild:brueckeKanuUfer
}
~ brueckeKanuGesehen = true
Dex and Mae push the canoe with the chalk board into the water. You climb into the middle. #sprecher:erzaehler #uhr:14 #szenenbild:brueckeKanuAblegen
Fish glide past under the canoe. You count them and get a different number every time. #sprecher:erzaehler #szenenbild:brueckeKanuFische
On the island you eat sandwiches and play a game on the chalk board in the canoe until the waves knock the pieces over. #sprecher:erzaehler #uhr:16 #szenenbild:brueckeKanuInsel
As you paddle back, the light turns golden. From the shore comes the smell of wood smoke. #sprecher:erzaehler #uhr:abend #szenenbild:brueckeKanuRueckfahrt
-> END

=== lagerfeuer_abend ===
// Kapitel 55 (Roman): die letzte unbeschwerte Nacht. Lagerfeuer mit Ezras Gitarre, Tandem als
// Wahnsinn, Räuberschach (held.rueckwaerts), dann der Steg mit dem Nachtstück, zum zweiten Mal.
~ lagerfeuerGesehen = true
{not varianteTandemGelernt:
    {not varianteRaeuberschachGelernt:
        ~ lehreRaeuberschachOffen = true
    }
    ~ varianteRaeuberschachGelernt = true
    {not varianteTandemGelernt:
        ~ lehreTandemOffen = true
    }
    ~ varianteTandemGelernt = true
}
// Kapitel 55 wird erzählt (Lou gewinnt das Räuberschach). Selbst spielen geht bei Ezra
// (ezra_angebot, seit 26.11.2026). VARIANTE-FEHLT: Tandem (mittel-4).
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 35): das Feuer brennt schon am Tag; Tandem am neuen Klapptisch neben dem Feuer.
In the evening the fire blazes high. At the folding table beside it you play with Sam against Dex and Mae, and pieces fly across the table. #sprecher:erzaehler #licht:nacht #musik:lagerfeuer #klang:tandem #uhr:abend #szenenbild:brueckeLagerfeuerTandem
{not ezraGetroffen:
    ~ ezraGetroffen = true
    // Lektorat 19.11.2026: Vom Lebendschach auf der Lichtung kennt man ihn schon.
    {lebendschachGesehen:
        Ezra, the counselor from the clearing, calls across the fire: “Bughouse: whatever your partner captures, you can drop. Anyone who talks gets tickled!” #sprecher:erzaehler
    - else:
        A young man with a guitar calls across the fire: “I'm Ezra! Bughouse: whatever your partner captures, you can drop.” #sprecher:erzaehler
        “Anyone who talks gets tickled!” #sprecher:erzaehler
    }
}
Knight! I need a knight! #sprecher:dex #stimmung:lacht
Sam drops a queen right into the enemy position, straight from his hand. #sprecher:erzaehler #szenenbild:brueckeLagerfeuerDame
The boss lady is back! #sprecher:sam #stimmung:froh
He gets tickled. #sprecher:erzaehler #szenenbild:brueckeLagerfeuerGitarre
// Nach dem Abschied (abschiedGesehen) spricht Ambrose nicht mehr: Der Abend läuft ohne seine Sätze.
{abschiedGesehen: -> raeuberschach}
That isn't chess. #sprecher:ambrose #stimmung:ueberrascht
* [“No.”]
- It's madness. Pieces falling from the sky. #sprecher:ambrose #stimmung:lachtOhneSpott
I would have liked to play. At twenty. #sprecher:ambrose #stimmung:lacht
I would have been unbearable. #sprecher:ambrose #stimmung:lacht
-> raeuberschach

= raeuberschach
Then Losing Chess against Lou. Everything is upside down. #sprecher:erzaehler #musik:held.rueckwaerts #szenenbild:brueckeLagerfeuerRaeuber
You put your queen out and beg for someone to take it. #sprecher:erzaehler
Lou wins. She had a plan. #sprecher:erzaehler
{not abschiedGesehen:
    A game where you give everything away, and in the end the one left with nothing has won. #sprecher:ambrose #stimmung:still #pause:2
    It's not the silliest game I've ever seen. #sprecher:ambrose #stimmung:laechelt
}
-> steg_nacht

// Am Steg: derselbe Himmelsausschnitt wie in Cedar Creek (Kapitel 14), Nachtstück zum zweiten Mal.
= steg_nacht
// Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): niemand geht zum Steg (weit weg); der Sternenhimmel über dem Feuerplatz.
The little ones may stay up late tonight. You all sit by the fire, and Mae points upward. #sprecher:erzaehler #musik:nachtstueck #teilchen:sternschnuppen #uhr:22 #szenenbild:brueckeLagerfeuerSterne
Cassiopeia. Looks like a W. #sprecher:mae #stimmung:laechelt
You don't have to name everything. #sprecher:dex #stimmung:laechelt
Yes, I do. #sprecher:mae #stimmung:laechelt
{sternennachtGesehen:The same patch of sky. Months later, five hundred miles further on. #sprecher:erzaehler}
{not stockGefunden:
    ~ stockGefunden = true
    Sam hands you a stick, blackened by the fire, with notches in the bark. #sprecher:erzaehler #gehe:sam>held #szenenbild:aus
    One for every win. Tradition. #sprecher:sam #stimmung:laechelt
    You've got eight. And one for that thing with the boss lady. #sprecher:sam #stimmung:laechelt
    The first one. In the club room. #sprecher:sam #stimmung:laechelt
    ~ gibFund("marshmallowStock")
    “I didn't win that one. I showed you something.” #sprecher:erzaehler
    Yeah. Exactly. #sprecher:sam #stimmung:laechelt
}
{abschiedGesehen:
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): man ist nicht mehr am Steg.
    {sternennachtGesehen: They're still where they always were. He said that once, on a dock in Cedar Creek. #sprecher:erzaehler}
    -> stern
}
{sternennachtGesehen:
    They're still where they always were. I've noticed that once before. #sprecher:ambrose #stimmung:nachdenklich
    // Spieltest 9.12.2026 (streng-0175-akt4, Nr. 37): man ist nicht mehr am Steg.
    On a dock in Cedar Creek. #sprecher:ambrose #stimmung:nachdenklich
    I was offended back then because no star bears my name. Do you remember? #sprecher:ambrose #stimmung:laechelt
- else:
    They're still where they always were. As a boy I wanted to become as famous as one of them. #sprecher:ambrose #stimmung:nachdenklich
    I became a footnote. You know how long. #sprecher:ambrose #stimmung:laechelt
}
* [“Six words.”]
- Six words. #sprecher:ambrose #stimmung:lachtOhneSpott
Forty children. In a hundred years nobody will remember their names. #sprecher:ambrose #stimmung:friedlich
And it won't matter in the least. #sprecher:ambrose #stimmung:friedlich
They played tonight. That was it. #sprecher:ambrose #stimmung:friedlich
That was always everything. #sprecher:ambrose #stimmung:friedlich #pause:2
-> stern

= stern
A star falls above you. Mae cries out. #sprecher:erzaehler #klang:sternschnuppe #szenenbild:brueckeLagerfeuerSterne
You make a wish and know it won't come true. That's all right. #sprecher:erzaehler
// Hauptweg (11.12.2026): Juno hat Mae den Plan geschrieben; Mae kennt die Staubstraße hinter dem Camp.
{fernpartieGespielt:Juno wrote that you've already been to Ghost Town. I'm glad you came back for the fire.|Juno wrote that you're heading to Ghost Town tomorrow. The dirt road behind the camp goes there, twenty miles.} #sprecher:mae #stimmung:nachdenklich
-> END

=== lagerfeuer_alltag ===
{~The fire crackles. A charred marshmallow lies at the edge.|Two boards are still set up by the fire. On one lies a pile of captured pieces for Bughouse.|{tageszeit == "nacht":The North Star stands above the lake. It always stays put.|Down by the lake, a paddle knocks against a canoe.}} #sprecher:erzaehler
-> tandem_angebot

=== tandem_angebot ===
// Prüfrunde 24.12.2026: Sie kommen erst um sieben (tagesablaeufe.json), die Nacht endet früher.
// Plausibilität Nebenquests (11.12.2026): Dex und Mae sind nachts zu Hause (Tagesablauf).
{tageszeit == "nacht" or stunde < 7:
    It's quiet by the fire. Dex and Mae are still asleep; Bughouse will have to wait. #sprecher:erzaehler
    -> END
}
Sam waves a knight. Dex and Mae are already signed up; only you two are missing. #sprecher:erzaehler #gehe:sam>held
Another round of Bughouse? I'll take the board next to you. #sprecher:sam #stimmung:froh
{not abschiedGesehen:
    Give Sam what he needs. Bughouse is won as a pair. #sprecher:ambrose #stimmung:laechelt
}
+ [“Let's go, two against two!”]
    Ezra blows his whistle. What you capture goes to Sam; what he captures, you can drop. #sprecher:erzaehler
    {lehreTandemOffen: -> lehre_tandem}
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [“Later.”]
    The boards will stay. The marshmallows won't. #sprecher:sam #stimmung:lacht
    -> END

// Rückmeldung nach der Partie (begegnungen.json `danach`; Wunsch des Autors, 19.11.2026).
=== tandem_danach ===
{lehrpartieGespielt: -> lehre_tandem_danach}
{ausgangPinewoodCampTandem:
- "sieg":
    Sam jumps up and throws his arms in the air. Dex gets tickled for groaning too loudly. #sprecher:erzaehler
    -> tandemliste
- "remis":
    Stalemate on one board, laughter on both. #sprecher:erzaehler
    -> tandemliste
- else:
    Dex and Mae high-five. Sam shrugs. #sprecher:erzaehler
    -> nochmal
}

= tandemliste
{tandemlisteGeschenkt: -> nochmal}
~ tandemlisteGeschenkt = true
Ezra tears a sheet from his notepad and presses it into your hand: lines for wins, circles for tickles. #sprecher:erzaehler
The circles win. Always. #sprecher:ezra #stimmung:lacht
~ gibFund("tandemliste")
-> nochmal

= nochmal
Another round? I just need one knight, then the board's ours. #sprecher:sam #stimmung:lacht
+ [“Another one!”]
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [“Tomorrow.”]
    -> END

// ---------------------------------------------------------------- Hollis im Wald (Szene 96)

=== hollis ===
{not amplatz: -> hollis_unterwegs}
{
- not hollisGetroffen: -> hollis_erstes_treffen
- ausgangPinewoodCampHollis == "" or ausgangPinewoodCampHollis == "abgebrochen": -> hollis_angebot
- ausgangPinewoodCampHollis == "remis": -> hollis_nach_remis
- ausgangPinewoodCampHollis == "niederlage": -> hollis_nach_niederlage
- else: -> hollis_nach_sieg
}

=== hollis_erstes_treffen ===
~ hollisGetroffen = true
Among the firs stands a ranger in a broad green hat, a board under her arm. #sprecher:erzaehler
Somewhere above you a woodpecker is at work. #sprecher:erzaehler
Hollis. I only play outdoors. #sprecher:hollis #stimmung:laechelt
I can't think indoors. #sprecher:hollis #stimmung:laechelt
-> hollis_angebot

=== hollis_angebot ===
A position, you have White. No clock. #sprecher:hollis #stimmung:laechelt
The forest has time, and so do we. #sprecher:hollis #stimmung:laechelt
+ [“Gladly.”]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [“Not now.”]
    I'm here, mostly. Unless there's a bear in camp. #sprecher:hollis #stimmung:lacht
    -> END

=== hollis_nach_sieg ===
{not hollisKarteGegeben:
    ~ hollisKarteGegeben = true
    Well played. Calm, like a tree growing. #sprecher:hollis #stimmung:froh
    A game that counts for nothing, only for the forest. You notice how good that feels. #sprecher:erzaehler
    Here. Everyone deserves a second chance in the forest. #sprecher:hollis #stimmung:laechelt
    On the board too. #sprecher:hollis #stimmung:laechelt
    ~ gibKarte("zweiteChance")
}
Another one? The sun's still above the treetops. #sprecher:hollis #stimmung:laechelt
+ [“Another one.”]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [“I'll head back to camp.”]
    -> END

=== hollis_nach_niederlage ===
The forest often wins. Want to try again? #sprecher:hollis #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [“Not now.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in hollis_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== hollis_nach_remis ===
A draw. This time the forest let neither of us win – once more? #sprecher:hollis #stimmung:laechelt
+ [“Rematch.”]
    ~ beginnePartie("pinewoodCamp.hollis")
    -> END
+ [“Not now.”]
    -> END

// ---------------------------------------------------------------- Die Kinder

=== dex ===
{~I beat Mae three times at Losing Chess. There, losing is winning, so she won, I think.|Bea is Mae's big sister. {abschiedGesehen:She says you never give up!|She's playing in the championship, maybe against you!}|Did you know canoes tip over? I do now.} #sprecher:dex #stimmung:lacht
-> END

=== mae ===
{~{abschiedGesehen:Bea is my sister. She wrote down your game for me, every move.|Bea is my sister, and at the championship she always plays for a draw. You'll need patience.}|Tonight you can see the Milky Way. In the city you never see it.|Stars are like pieces. You have to know where they stand.} #sprecher:mae #stimmung:laechelt
-> END

=== tamsin ===
{zuschauenAngeboten and not slickBeobachtenBestanden: -> tamsin_zuschauen_nachholen}
{~I bet it's raining in Riverton right now; it never rains here. Well, yesterday it did.|Slick said you're famous now. Are you famous?|I gave Ezra a rook in Bughouse. He lost it right away.} #sprecher:tamsin #stimmung:lacht
-> END

=== tamsin_zuschauen_nachholen ===
I wrote down Slick and Ray's game. The whole blitz game, move by move. #sprecher:tamsin #stimmung:froh
Want to see it? Watch for what Slick doesn't see. #sprecher:tamsin #stimmung:nachdenklich
+ [“Show me.”]
    ~ beginneAufgaben("riverton.slickBeobachten")
    -> END
+ [“Not now.”]
    The sheet stays in my pocket. #sprecher:tamsin #stimmung:laechelt
    -> END

=== lou ===
{~The music hall is almost finished, the roof is new! Miss Odile plays every evening.|It's so quiet here. At home you can always hear music somewhere.|Losing Chess is like jazz. You give everything away and win anyway.} #sprecher:lou #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Kiosk und Wege

=== kiosk ===
{not kioskGesehen:
    ~ kioskGesehen = true
    The camp kiosk has rolls, an old scale and a note: “Lemonade 5, marshmallows 5. Nothing for bears.” #sprecher:erzaehler
- else:
    The camp kiosk. A note hangs from the awning: “Money in the tin, please.” #sprecher:erzaehler
}
~ oeffneLaden("pinewoodCamp.kiosk")
-> END

=== weg_crossroads ===
The long-distance trail leads back under the giant trees, toward Crossroads. #sprecher:erzaehler
-> END

// Entscheidung des Autors zu N3030 (8.12.2026): Das Finale wartet, bis das Sommercamp erledigt ist.
// Der Weg nach Ghost Town (und weiter zur Capital Arena) öffnet sich erst nach dem Lagerfeuer
// (orte.json, Übergang wegGhost: „lagerfeuerGesehen oder arenaGesehen“); vorher bleibt der Held.
=== weg_ghost ===
{not lagerfeuerGesehen and not arenaGesehen:
    Behind the camp a dirt road leads east. A weathered sign: “Ghost Town, 20 miles.” #sprecher:erzaehler
    You want to leave now? There's a campfire tonight! #sprecher:juno #stimmung:ueberrascht
    The championship doesn't start for a few more days. One night by the fire is fine. #sprecher:mutter #stimmung:laechelt
    At the fire pit by the lake, the wood is already stacked. #sprecher:erzaehler
    -> END
}
Behind the camp a dirt road leads east, to the rim of a canyon. A weathered sign: “Ghost Town, 20 miles.” #sprecher:erzaehler
-> END

// >>> Runde 6 (mittel-4)
=== steg ===
The dock juts out into the lake. The water is so clear you could count the fish. #sprecher:erzaehler
-> END

=== kanus ===
// Pfeilziel (10.12.2026): Die Kanus nehmen {held} auch ohne Bitte am Feuerplatz mit; Dex lädt dann hier ein.
{ankunftCampGesehen and not brueckeKanuGesehen and not lagerfeuerGesehen: -> kanu_fahrt}
Two canoes lie on the shore, the red one upside down. Inside the green one, someone has drawn a chessboard on the bottom in chalk. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== ezra_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {ezraGetroffen:Ezra|A young man with a whistle around his neck} is standing outside the cabin with the chimney, drinking cocoa from a tin mug. #sprecher:erzaehler
    Cocoa first, then whistle. Things start at eight. #sprecher:ezra #stimmung:froh
- else:
    {ezraGetroffen:Ezra|A young man with a whistle around his neck} is standing by the benches, unpacking sandwiches for the kids. #sprecher:erzaehler
    Lunch! At one we carry on, canoes and Losing Chess. #sprecher:ezra #stimmung:froh
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== hollis_unterwegs ===
{
- tageszeit == "morgen" or (tageszeit == "nacht" and stunde < 8):
    {hollisGetroffen:Hollis|A ranger in a broad hat} is standing outside the green cabin, lacing up her boots. #sprecher:erzaehler
    From eight I'm over there among the firs. I'll bring the board. #sprecher:hollis #stimmung:laechelt
- tageszeit == "tag":
    {hollisGetroffen:Hollis|A ranger in a broad hat} is standing by a camping chair eating an apple. #sprecher:erzaehler
    Lunch. Then back outside to the board. I only play outdoors. #sprecher:hollis #stimmung:laechelt
- else:
    {hollisGetroffen:Hollis|A ranger in a broad hat} is standing at the fire pit, looking into the flames. #sprecher:erzaehler
    Evenings I don't play. Evenings I listen to the forest. Tomorrow under the trees. #sprecher:hollis #stimmung:nachdenklich
}
-> END

// ---------------------------------------------------------------- Lehrpartie

=== lehre_ezra ===
New campers get a practice round! I'll lose as badly as I can, and it doesn't count. #sprecher:ezra #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginneLehrpartie("pinewoodCamp.raeuberschach")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreRaeuberschachOffen = false
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END

=== lehre_ezra_danach ===
{lehrpartieAusgang:
- "sieg": You won! You're one of the campers now. #sprecher:ezra #stimmung:froh
- "remis": A draw in the practice round. No tickling. #sprecher:ezra #stimmung:laechelt
- "abgebrochen":
    ~ lehreRaeuberschachOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:ezra #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Giving up? It's allowed in the practice round. Just for today.|Whoops, I wasn't trying to win. Before you move, check what you'll have to capture.} #sprecher:ezra #stimmung:nachdenklich
}
Now for real? #sprecher:ezra #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("pinewoodCamp.raeuberschach")
    -> END
+ [“Not now.”]
    -> END

=== lehre_tandem ===
A practice round first? Everybody takes it easy, and nobody keeps score. #sprecher:sam #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreTandemOffen = false
    ~ beginneLehrpartie("pinewoodCamp.tandem")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreTandemOffen = false
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END

=== lehre_tandem_danach ===
{lehrpartieAusgang:
- "sieg": We won! You passed me exactly the right pieces. #sprecher:sam #stimmung:froh
- "remis": A draw. That's enough of a warm-up. #sprecher:sam #stimmung:laechelt
- "abgebrochen":
    ~ lehreTandemOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:sam #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":We're stopping? Too bad, I was just getting warmed up.|We lost, and that was just the warm-up. Pass me knights. They can jump in anywhere.} #sprecher:sam #stimmung:nachdenklich
}
And now a real one? #sprecher:sam #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("pinewoodCamp.tandem")
    -> END
+ [“Not now.”]
    -> END
