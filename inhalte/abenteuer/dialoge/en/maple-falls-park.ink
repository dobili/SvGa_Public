// Ort: Stadtpark von Maple Falls, Stadtrand mit Weg nach Cedar Creek (Akt 1).
// Figuren: Mr. Abernathy, Jo. Auslöser: parkbank (orte.json), bushaltestelle (neu, Bericht).
//
// Szenen der Story-Bibel (docs/spiel/05_Story_Bibel.md, Abschnitt 4): 7 Das vergessene Brett im
// Park (Rätsel-Quest mapleFalls.verlorenesBrett, Partiefragment 0), 10 Jo auf der Halfpipe
// (Straßengegnerin, Stellungsduell), 13 Aufbruch, zweiter Teil (Bus nach Cedar Creek).
// Einstiege: „bibliothekar“, „parkbank“, „skater_jo“, „bushaltestelle“.
// parkbankRaetselBestanden und ausgangMapleFallsSkaterJo setzt die Hülle
// (regeln/dialogvariablen.ts); „abgebrochen“ zählt wie nicht gespielt (Regelwerk R35).
// Die Bushaltestelle fährt mit reise() nach Cedar Creek und zurück kommt man über
// cedar-creek-aussen.bus_zurueck an diesem Auslöser an.

EXTERNAL beginneAufgaben(runde)
EXTERNAL beginnePartie(begegnung)
EXTERNAL beginneLehrpartie(begegnung)
EXTERNAL reise(karte, ausloeser)
EXTERNAL oeffneLaden(laden)
EXTERNAL gibFund(kennung)

// Lehrpartie (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante, im ganzen Spiel einmal, schont
// die Figur {held}. lehre…Offen setzt der Dialog, der die Regel lehrt; alte Spielstände bekommen kein
// Angebot. lehrpartieGespielt und lehrpartieAusgang setzt die Hülle (app/src/abenteuer/regeln/lehrpartie.ts).
VAR lehreKoenigsrennenOffen = false
VAR lehrpartieGespielt = false
VAR lehrpartieAusgang = ""
VAR lehrpartieEnde = ""
// Nur gelesen: wer gerade mit {held} geht (orte.json `begleiter`).
VAR endeAkt1Gesehen = false
// Aus cedar-creek-bibliothek.ink: die Nacht vor dem Auswärtsspiel, danach ist Samstag.
VAR nachtImLesesaal = false
VAR junoHeimGesehen = false
VAR highwayAufbruchGesehen = false
VAR ankunftSummitGesehen = false
VAR arenaGesehen = false
// Nur beim ersten Mal erzählt, danach kommt oder geht sie ohne Zeile, die den Spieler anhält
// (Hauptchat, 22.12.2026).
VAR junoEinholenErzaehlt = false
VAR ambroseNenntNamen = false
VAR held = "Du"
VAR abernathyGetroffen = false
VAR parkbankBrettGefunden = false
VAR parkbankRaetselBestanden = false
VAR abernathyBrief = false
VAR joGetroffen = false
VAR ausgangMapleFallsSkaterJo = ""
VAR siegeMapleFallsSkaterJo = 0
VAR joSiegeBesprochen = 0
// Königsrennen mit Jo (Varianten in Akt 1, 12.12.2026); die Hülle setzt den Ausgang.
VAR varianteKoenigsrennenGelernt = false
VAR ausgangMapleFallsKoenigsrennen = ""
VAR endeMapleFallsKoenigsrennen = ""
VAR aufbruchGesehen = false
VAR ankunftCedarCreekGesehen = false
// Wer mit {held} geht (regeln/gefolge.ts): Juno ab dem Ortsschild bis nach Riverton.
VAR begleiter = ""
// Nur gelesen (junoDabei).
VAR ankunftRivertonGesehen = false
VAR landstrasseMitJuno = false
VAR patelGetroffen = false
VAR hatLimo = false
VAR limoGefragt = false
VAR limoGebracht = false
VAR nadelMapleFalls = 0
VAR nadelCedarCreek = 0
VAR stegNeuGesehen = false
VAR initialenGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Aus maple-falls-dachboden.ink, port-delacroix-turnhalle.ink und weg-delacroix-desert.ink: Wann
// Ambrose da ist (wie regeln/abwesenheit.ts). Hier nur gelesen, für seinen Satz am Kiosk.
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tageszeit = "tag"
VAR hierKarte = ""
VAR ambroseSprichtWieder = false

// ---------------------------------------------------------------- Mr. Abernathy

=== bibliothekar ===
{not amplatz: -> bibliothekar_unterwegs}
{
- not abernathyGetroffen: -> bibliothekar_sucht
- parkbankRaetselBestanden and not abernathyBrief: -> bibliothekar_brief
- abernathyBrief: -> bibliothekar_alltag
- else: -> bibliothekar_wartet
}

=== bibliothekar_sucht ===
// Szene 7 nach dem Roman, Kapitel 6, und der Dialogprüfung (VM37 bis VM42). Mr. Abernathy duzt
// {held} (Entscheidung mittel-1: ein Schulkind; das „Sie“ klang fremd). Park: Rollen auf Beton,
// Enten, der Wasserfall lauter als in der Stadt.
~ abernathyGetroffen = true
From here you can see the waterfall properly for the first time, a white ribbon in the gray cliff. #sprecher:erzaehler #schwenk:mf12WasserfallBand
On the next bench a very old man is patting down his pockets. A thermos stands beside him. #sprecher:erzaehler #schwenk:abernathy
But I had … no, those are my glasses. The board, the board! #sprecher:abernathy #stimmung:ueberrascht
Abernathy, delighted to meet you. Formerly a librarian, nowadays a searcher for things. #sprecher:abernathy #stimmung:laechelt
My travel chess set. I left it on a bench, but which one? #sprecher:abernathy #stimmung:nachdenklich
This morning I was down by the pond counting the ducks. After that I remember nothing. #sprecher:abernathy #stimmung:nachdenklich
* [“I'll look for it for you.”]
    How kind. There's a position set up on it – please don't move anything. #sprecher:abernathy #stimmung:laechelt
* [“What does it look like?”]
    Small, green, with magnetic pieces. Next to it there's a slip of paper with puzzles I can't solve. #sprecher:abernathy #stimmung:laechelt
    And there's a position set up on it. Please don't move anything. #sprecher:abernathy #stimmung:laechelt
- {ambroseDa(): A man who keeps positions. I like that. #sprecher:ambrose #stimmung:laechelt}
-> END

=== bibliothekar_wartet ===
{parkbankBrettGefunden:
    Ah, you've seen it? And the slip of paper? #sprecher:abernathy #stimmung:ueberrascht
    Whoever is to move mates in one, it says. Three times. #sprecher:abernathy #stimmung:ueberrascht
- else:
    A bench, a green board. And ducks, I think. I'm afraid that's all I know. #sprecher:abernathy #stimmung:nachdenklich
}
-> END

=== bibliothekar_brief ===
~ abernathyBrief = true
My board! And you solved the puzzles? #sprecher:abernathy #stimmung:froh
Wonderful. #sprecher:abernathy #stimmung:froh
He thanks you three times, each time for something different. #sprecher:erzaehler
The position on the board comes from a letter. It was lying open on Margaret's kitchen table when we cleared out the house. #sprecher:abernathy #stimmung:nachdenklich
Nothing but chess moves, line after line. Signed: A. W. #sprecher:abernathy #stimmung:nachdenklich
// Plausibilität Akt 1 (11.12.2026): warum er die Abschrift einem fremden Kind schenkt.
You live in Margaret's house now, don't you? Then this belongs with you more than with me. #sprecher:abernathy #stimmung:nachdenklich
You don't just throw something like that away. I copied it out – keep the copy. #sprecher:abernathy #stimmung:laechelt
// Nach dem Abschied (abschiedGesehen) erkennt {held} die Züge selbst; Ambrose spricht nicht mehr.
{not ambroseDa():
    A. W. #sprecher:erzaehler
    You recognize the moves. This is how his game against Hale begins. #sprecher:erzaehler
    -> END
}
You tuck the note away and walk on a few steps. Ambrose is quiet for a long time. #sprecher:erzaehler #pause #gehe:held>8,14
He copied it out. In pencil – on a scrap of paper. #sprecher:ambrose #stimmung:still #pause
* [“Do you know the position?”]
    Do I know it. It's mine. #sprecher:ambrose #stimmung:still
    The beginning. Four moves, and on the fourth, my gambit. #sprecher:ambrose #stimmung:still #pause
* [“What game is it?”]
    An old one. Ask me another time, {ambroseNenntNamen:{held}|child}. #sprecher:ambrose #stimmung:still
- I'm touched. And offended. #sprecher:ambrose #stimmung:lacht
There's a pawn missing. #sprecher:ambrose #stimmung:lacht
-> END

=== bibliothekar_alltag ===
{~Today I only forgot the thermos. A good day.|Margaret played by mail every Sunday. She borrowed all her chess books from me.|A librarian never stops sorting. Now I sort ducks.} #sprecher:abernathy #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Die Parkbank

=== parkbank ===
{
- not abernathyGetroffen:
    A small green board lies on the bench. It surely belongs to someone. #sprecher:erzaehler
    -> END
- not parkbankBrettGefunden: -> parkbank_fund
- not parkbankRaetselBestanden: -> parkbank_raetsel
- not abernathyBrief:
    The bench is empty. You have the green board in your backpack, for Mr. Abernathy. #sprecher:erzaehler
    -> END
- else:
    Nothing lies on the bench anymore. Mr. Abernathy has his board back. #sprecher:erzaehler
    -> END
}

=== parkbank_fund ===
~ parkbankBrettGefunden = true
On the bench lies a small green board with magnetic pieces. Next to it, a slip of paper with three little diagrams. #sprecher:erzaehler
“Whoever moves mates in one.” #sprecher:erzaehler
{ambroseDa():
    One move, {ambroseNenntNamen:{held}|apprentice}. Look where the king can still go. #sprecher:ambrose #stimmung:nachdenklich
}
-> parkbank_raetsel

=== parkbank_raetsel ===
* [Solve the puzzles]
    ~ beginneAufgaben("mapleFalls.parkbankRaetsel")
    -> END
* [Not now]
    -> END

// ---------------------------------------------------------------- Jo

=== skater_jo ===
{not amplatz: -> skater_jo_unterwegs}
{
- not joGetroffen: -> jo_erstes_treffen
- limoGefragt and hatLimo and not limoGebracht: -> jo_limo_gebracht
- ausgangMapleFallsSkaterJo == "" or ausgangMapleFallsSkaterJo == "abgebrochen": -> jo_angebot
- not limoGefragt: -> jo_limo
- ausgangMapleFallsSkaterJo == "remis": -> jo_nach_remis
- ausgangMapleFallsSkaterJo == "niederlage": -> jo_nach_niederlage
- else: -> jo_nach_sieg
}

=== jo_erstes_treffen ===
// Szene 10 nach dem Roman, Kapitel 7, und der Dialogprüfung (VM52 bis VM56).
~ joGetroffen = true
On the edge of the half-pipe lies a board so scratched you can only guess where the dark squares are. The pieces are already set up, in the middle of a position. #sprecher:erzaehler
Jo. I play for lemonade. #sprecher:skaterJo #stimmung:laechelt
Or I'll show you Racing Kings. I picked it up at the truck stop in Crossroads. #sprecher:skaterJo #stimmung:froh
-> jo_angebot

=== jo_angebot ===
Five minutes. One game. #sprecher:skaterJo #stimmung:laechelt
// After the first win Jo plays from the start (jo_duell).
{siegeMapleFallsSkaterJo >= 1: From the start this time. No head start for you. #sprecher:skaterJo #stimmung:laechelt|I don't play from the start, takes too long. #sprecher:skaterJo #stimmung:laechelt}
{siegeMapleFallsSkaterJo >= 1: Loser buys the lemonade. #sprecher:skaterJo #stimmung:laechelt|You've got the better position. Loser buys the lemonade. #sprecher:skaterJo #stimmung:laechelt}
* [“Deal.”]
    -> jo_duell
// Wunsch des Autors (27.12.2026): Königsrennen gleich beim Kennenlernen, nicht erst nach dem Duell.
+ {not varianteKoenigsrennenGelernt} [“Show me Racing Kings.”]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [“A race?”]
    -> jo_rennen
* [“Another time.”]
    I'm here. Always. #sprecher:skaterJo #stimmung:laechelt
    -> END

=== jo_duell ===
// Stellungsduell aus Abbildung 1.21 (Regelwerk C1, R13), Begegnung in begegnungen.json.
// Nach dem ersten Sieg spielt Jo von vorn (regeln/freiestart.ts, Wunsch des Autors 25.11.2026).
~ beginnePartie("mapleFalls.skaterJo")
{siegeMapleFallsSkaterJo >= 1:
    Jo sweeps the position off the board and sets up all the pieces again. Her hands are faster than her eyes. #sprecher:erzaehler
- else:
    Jo turns the board toward you. Her hands are faster than her eyes. #sprecher:erzaehler
}
-> END

=== jo_nach_sieg ===
// Jo ist pleite (deshalb holt der Held die Limo); Lektorat mittel-1, 19.11.2026.
{siegeMapleFallsSkaterJo > joSiegeBesprochen:
    ~ joSiegeBesprochen = siegeMapleFallsSkaterJo
    Okay, okay. You won. #sprecher:skaterJo #stimmung:laechelt
    I can't buy you a lemonade, I'm broke. But I'll tell everyone in the park. #sprecher:skaterJo #stimmung:laechelt
- else:
    There you are again. I've been practicing. #sprecher:skaterJo #stimmung:laechelt
}
Another one? But this time from the start, with all the pieces. #sprecher:skaterJo #stimmung:laechelt
+ [“Another one.”]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [“Show me Racing Kings.”]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [“A race?”]
    -> jo_rennen
+ [“In a bit.”]
    -> END

=== jo_nach_niederlage ===
{limoGebracht:
    Won! The lemonade was good, but winning tastes better. #sprecher:skaterJo #stimmung:lacht
- else:
    Lemonade, please. With ice. #sprecher:skaterJo #stimmung:lacht
}
{ambroseDa():
    You forgot to ask what's hanging. #sprecher:ambrose #stimmung:nachdenklich
}
+ [“Rematch.”]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [“Show me Racing Kings.”]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [“A race?”]
    -> jo_rennen
+ [“In a bit.”]
    -> END

// Remis im Stellungsduell oder Endspiel (Regelwerk R13, R13a): Vorteil unter dem Mindest-
// vorteil. Vorher ging es in jo_nach_sieg mit „gewonnen“ und Karte (schwacher Spieler im
// Spieler-Durchlauf, 19.11.2026).
=== jo_nach_remis ===
A draw! That doesn't count – another one? #sprecher:skaterJo #stimmung:laechelt
+ [“Rematch.”]
    -> jo_duell
+ {not varianteKoenigsrennenGelernt} [“Show me Racing Kings.”]
    -> jo_koenigsrennen_erstmals
+ {varianteKoenigsrennenGelernt} [“A race?”]
    -> jo_rennen
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Königsrennen mit Jo
// Varianten schon in Akt 1 (Wunsch des Autors 12.12.2026): Jo hat Königsrennen auf einer Reise an
// der Raststätte Crossroads gelernt (dort und bei Earl am Diner in Akt 4 gibt es es auch).
// Begegnung mapleFalls.koenigsrennen; ausgangMapleFallsKoenigsrennen setzt die Hülle.

=== jo_koenigsrennen_regel ===
{not varianteKoenigsrennenGelernt:
    ~ lehreKoenigsrennenOffen = true
}
~ varianteKoenigsrennenGelernt = true
Racing Kings. All the pieces start at the bottom on the first two ranks, the kings on the outside edges. #sprecher:skaterJo #stimmung:froh #brett:koenigsrennen
Whoever gets their king to the last rank first wins. If White gets there first, Black gets one more move, and if Black makes it too, it's a draw. Giving check isn't allowed. #sprecher:skaterJo #stimmung:laechelt
->->

=== jo_koenigsrennen_erstmals ===
-> jo_koenigsrennen_regel ->
The truck drivers at the truck stop play it for coffee. I play it for lemonade. #sprecher:skaterJo #stimmung:lacht
{ambroseDa():
    A race without an attack. Remember how the king walks. #sprecher:ambrose #stimmung:nachdenklich
}
Shall we race? #sprecher:skaterJo #stimmung:laechelt
+ [“Let's race.”]
    -> jo_rennen
+ [“Another time.”]
    Then I'll practice in the meantime. #sprecher:skaterJo #stimmung:laechelt
    -> END

=== jo_rennen ===
{lehreKoenigsrennenOffen: -> lehre_jo}
~ beginnePartie("mapleFalls.koenigsrennen")
Jo sets up the pieces in two rows, black on the left, white on the right. #sprecher:erzaehler
-> END

=== jo_koenigsrennen_danach ===
{lehrpartieGespielt: -> lehre_jo_danach}
{ausgangMapleFallsKoenigsrennen:
- "sieg":
    First to the top! Okay, you're faster than my skateboard. #sprecher:skaterJo #stimmung:lacht
- "remis":
    {endeMapleFallsKoenigsrennen == "varianteRemis":Both at the top at once. A draw, just like the truck drivers.|A draw. Nobody made it to the top, but nobody lost either.} #sprecher:skaterJo #stimmung:froh
- "abgebrochen":
    The race isn't going anywhere. #sprecher:skaterJo #stimmung:laechelt
- else:
    {endeMapleFallsKoenigsrennen != "aufgabe":My king got to the top first. You took too much along the way.|Giving up? Your king was still on its way.} #sprecher:skaterJo #stimmung:lacht
}
Another race? #sprecher:skaterJo #stimmung:laechelt
+ [“One more.”]
    -> jo_rennen
+ [“Explain it again.”]
    -> jo_koenigsrennen_regel ->
    -> END
+ {ausgangMapleFallsSkaterJo == ""} [“Now for lemonade.”]
    -> jo_duell
+ [“In a bit.”]
    -> END

// ---------------------------------------------------------------- Limo für Jo (Bibel, Szene 10a)
// Quest mapleFalls.limo: beginnt mit jo_limo (nach dem ersten Duell, gleich wie es ausging),
// erledigt mit jo_limo_gebracht (nur mit hatLimo; die Hülle leitet den Besitz ab, die Quest nimmt
// die Limo wieder weg). Die Limo kauft man im Kiosk von Mr. Patel (laeden.json, 5 Münzen).

=== jo_limo ===
~ limoGefragt = true
{ausgangMapleFallsSkaterJo == "niederlage":
    Loser buys the lemonade. That's how it works here. #sprecher:skaterJo #stimmung:laechelt
- else:
    The lemonade's actually on me. But I'm broke. #sprecher:skaterJo #stimmung:laechelt
    Will you get one? Then I'll tell you something. #sprecher:skaterJo #stimmung:laechelt
}
Ice-cold. Mr. Patel knows; the kiosk is up by the path. #sprecher:skaterJo #stimmung:laechelt
+ [“I'll get one.”]
    I'll wait. #sprecher:skaterJo #stimmung:neutral
    -> END
+ [“One more game first.”]
    -> jo_duell

=== jo_limo_gebracht ===
~ limoGebracht = true
You hand Jo the cold lemonade. She drinks half the bottle in one go and leans against the edge of the half-pipe. #sprecher:erzaehler
{ausgangMapleFallsSkaterJo == "niederlage":
    I always attack. I don't like moving backward – that's just how it is. #sprecher:skaterJo #stimmung:laechelt #pause
    Not on my skateboard either. #sprecher:skaterJo #stimmung:laechelt
- else:
    Thanks. {siegeMapleFallsSkaterJo >= 1:You already beat me|You already held me to a draw}, so I won't give away much more. #sprecher:skaterJo #stimmung:laechelt
    Just this much: I don't like moving backward. Rematch when the lemonade's gone. #sprecher:skaterJo #stimmung:laechelt
}
{ambroseDa():
    A lemonade for a weakness. A good trade. #sprecher:ambrose #stimmung:lacht
}
She laughs, short and rough, and tosses you the empty bottle. #sprecher:erzaehler
-> END

// ---------------------------------------------------------------- Bushaltestelle

// Geht Juno mit {held}? Ab der Landstraße über `begleiter`, nach Akt 1 bis Riverton auch über orte.json
// (mapleFalls.begleiter): In Spielständen bis 0.4.16 ist `begleiter` nach der Heimfahrt leer.
=== function junoSchonDa() ===
~ return begleiter == "juno" or (endeAkt1Gesehen and not ankunftRivertonGesehen)

=== bushaltestelle ===
// Beim ersten Mal geht es nur zu Fuß mit Juno (Roman, Kapitel 10; Entscheidung des Hauptchats
// 13.11.2026). Der Bus nach Cedar Creek ist erst nach der ersten Ankunft dort frei.
{
- not aufbruchGesehen:
    The timetable lists the bus to Cedar Creek. Today it leaves without you. #sprecher:erzaehler
    -> END
- not ankunftCedarCreekGesehen:
    A note on the timetable: “Mr. Kettering only drives to Cedar Creek on Saturdays.” #sprecher:erzaehler
    {begleiter == "juno":Juno is already with you. On foot, along the river.|Juno is waiting on the country road. On foot, along the river.} #sprecher:erzaehler
    -> END
// Probelauf Akt 1 (22.12.2026): Am Freitag nach der ersten Ankunft zurückgelaufen, fuhr der Bus doch.
- not (nachtImLesesaal or endeAkt1Gesehen):
    A note on the timetable: “Mr. Kettering only drives to Cedar Creek on Saturdays.” #sprecher:erzaehler
    Today is Friday. The way back is on foot again, along the river. #sprecher:erzaehler
    -> END
- else:
    The bus to Cedar Creek is just coming down the street and pulls up. The driver nods to you. #sprecher:erzaehler #klang:bus #schwenk:bushaltestelle #fahrzeug:bus>ankunft
}
* [Get on]
    {
    - junoSchonDa():
        You both get on. #sprecher:erzaehler #fahrzeug:bus>abfahrt:held,juno
    - else:
        You get on. #sprecher:erzaehler #fahrzeug:bus>abfahrt:held
    }
    The bus pulls away, along the country road to Cedar Creek. #sprecher:erzaehler #szenenbild:busfahrt
    {not junoSchonDa() and junoDabei():
        At the corner Juno waves her backpack, and the bus stops once more. #sprecher:erzaehler
        ~ junoEinholenErzaehlt = true
    }
    ~ reise("cedarCreek.aussen", "bushaltestelle")
    -> END
* [Not now]
    -> END

// ---------------------------------------------------------------- Kiosk (G2) und Ortsausgang (W5)
// Laden mapleFalls.kiosk mit Mr. Patel; oeffneLaden kommt mit Schritt 12 (laeden.json).
// Der Ortsausgang „landstrasse“ führt auf die Route nach Cedar Creek (weg-maple-cedar.ink).

=== kiosk ===
{patelGetroffen:
    {~Well, back again? Fresh cards just came in, and lemonade, in case Jo's thirsty again.|Welcome back. For coins you can get almost anything here, except victories.} #sprecher:patel #stimmung:laechelt
- else:
    ~ patelGetroffen = true
    A little vending cart with a colorful awning. Behind the counter a man is sorting magazines; comics and bottles of lemonade are set out in front of him. #sprecher:erzaehler
    Welcome to Patel's! Newspapers, lemonade and chess cards for the road. #sprecher:patel #stimmung:froh
    // Karten als Sammelbilder (Wunsch des Autors, 3.12.2026): eine alte Serie, noch heute gedruckt.
    The chess cards are an ancient series. They still print it, and people still collect it. #sprecher:patel #stimmung:laechelt
    You earn coins by winning. At my place, you get rid of them again. #sprecher:patel #stimmung:lacht
    {ersteLektionBesprochen and ambroseDa():
        So they still print them. Well then, I shall find my way to you through the new ones too. #sprecher:ambrose #stimmung:laechelt #pause
    }
}
{limoGefragt and not limoGebracht and not hatLimo:
    Did Jo send you? The one with the scratched-up board? #sprecher:patel #stimmung:laechelt
    She never drinks anything else. #sprecher:patel #stimmung:laechelt
    Jo has sent lots of people to fetch lemonade. But most of them never come back. #sprecher:patel #stimmung:laechelt
}
~ oeffneLaden("mapleFalls.kiosk")
-> END

// Geht Juno jenseits der Ortsgrenze mit (orte.json wegMapleCedar.begleiter)? In Maple Falls ist sie nach
// Riverton zu Hause; am Ortsschild kommt sie dazu und verabschiedet sich dort (Autor, 22.12.2026).
=== function junoDabei() ===
~ return junoSchonDa() or (endeAkt1Gesehen and not arenaGesehen and not abschiedGesehen and (not junoHeimGesehen or highwayAufbruchGesehen or ankunftSummitGesehen))

=== landstrasse ===
{
- not aufbruchGesehen:
    Here begins the country road to Cedar Creek. For today you'd rather stay in town. #sprecher:erzaehler
- ankunftCedarCreekGesehen:
    {not junoSchonDa() and junoDabei() and not junoEinholenErzaehlt:
        ~ junoEinholenErzaehlt = true
        {tageszeit == "nacht":
            At the edge of the park Juno catches up with you, out of breath. She won't let you walk alone in the dark. #sprecher:erzaehler
        - else:
            At the edge of the park Juno catches up with you, her backpack on. #sprecher:erzaehler
        }
    }
    The country road to Cedar Creek. You{junoDabei(): both} already know the way. #sprecher:erzaehler
// Begleiter auf Wegen (Wunsch des Autors, 25.11.2026): Juno steht am Ortsschild
// (mapleFalls.junoLandstrasse) und geht von hier an mit, eine Kachel hinter {held}, bis Cedar
// Creek. Vorher wartete sie nur im Text, und am Obststand legte sie einen Dollar in die Dose,
// ohne da zu sein.
- begleiter == "juno":
    // Spieltest Akt 1 (Schlussrunde 8.12.2026): Der Satz kam bei jedem Gang über die Landstraße,
    // auch beim Zurückkommen; jetzt einmal.
    {not landstrasseMitJuno: Juno walks beside you, backpack on her back. Two hours, along the river. #sprecher:erzaehler}
    ~ landstrasseMitJuno = true
- else:
    Juno is already waiting where the country road begins. Two hours, along the river. #sprecher:erzaehler
    There you are! I brought cookies. #sprecher:juno #stimmung:froh
    ~ begleiter = "juno"
    ~ landstrasseMitJuno = true
}
-> END

// ---------------------------------------------------------------- Runde 6: Steg S5

// Morscher Steg zum Wasserfall (13_Wegenetz.md, S5). Nach der ersten Clubnadel hat Mr. Pratt ihn
// selbst erneuert; dann Aussicht auf den Wasserfall und die Initialen im Geländer (Album).
=== steg ===
{nadelMapleFalls < 1:
    A red-and-white barrier in front of the dock. “CLOSED,” says the town sign, and in small print below: “Dock rotten, being replaced.” #sprecher:erzaehler
    Beneath it someone has written in ballpoint: “The town has no money.” #sprecher:erzaehler
    -> END
}
{stegNeuGesehen:
    -> steg_aussicht
}
~ stegNeuGesehen = true
The barrier is gone. The boards are new and smell of resin; only the railing is still the old one. #sprecher:erzaehler
A note on the post: “For trophies I'll build anything. Pratt.” #sprecher:erzaehler
-> steg_aussicht

=== steg_aussicht ===
From the end of the dock you can see the little waterfall, white between the gray rocks. #sprecher:erzaehler #schwenk:mf12WasserfallBand
{initialenGefunden:
    -> END
}
~ initialenGefunden = true
Someone has carved letters into the railing: “M. W. + E. C. 1952.” #sprecher:erzaehler
~ gibFund("initialen1952")
-> END

// ---------------------------------------------------------------- Runde 6: Stamm auf dem Zedernpfad (S2)

// Vor dem Übergang „zedernpfad“ (wenn: nadelCedarCreek).
=== stamm_s2 ===
{nadelCedarCreek >= 1:
    {not junoSchonDa() and junoDabei() and not junoEinholenErzaehlt:
        ~ junoEinholenErzaehlt = true
        {tageszeit == "nacht":
            At the start of the path Juno catches up with you, out of breath. She won't let you walk alone in the dark. #sprecher:erzaehler
        - else:
            At the start of the path Juno catches up with you, her backpack on. #sprecher:erzaehler
        }
    }
    -> END
- else:
    A little way past the bridge, among the first trees, a fallen cedar lies across the path. You can't get past it. #sprecher:erzaehler
    Someone will have to haul the trunk away with a rope and pulley. Maybe someone in Cedar Creek needs wood. #sprecher:erzaehler
    -> END
}

// Rückmeldung nach der Runde (runden.json `danach`; Wunsch des Autors, 19.11.2026): Rätsel gelöst oder nicht.
=== parkbank_danach ===
{parkbankRaetselBestanden:
    Three positions, three mates in one. You fold up the green board. #sprecher:erzaehler
    {ambroseDa():
        Well counted. The gentleman with the thermos is looking for his board – bring it to him. #sprecher:ambrose #stimmung:laechelt
    - else:
        Mr. Abernathy is waiting up on his bench. He's surely looking for his board already. #sprecher:erzaehler
    }
- else:
    In one position the king still slips away. The slip of paper stays on the bench. #sprecher:erzaehler
    {ambroseDa():
        One still slips away from you. Count his squares, one after another. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt abernathy zu manchen Stunden
// woanders hin (Park (Bank) und nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== bibliothekar_unterwegs ===
{ablauf == "nacht": In the diner Mr. Abernathy sits at a round table, reading a book without a cover.|Mr. Abernathy sits on a bench in the park, reading. He has forgotten his thermos again.} #sprecher:erzaehler
Reading is a kind of searching too. Just sitting down. #sprecher:abernathy #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt skaterJo zu manchen Stunden
// woanders hin (Bank am Rand des Parks, nachts Diner);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== skater_jo_unterwegs ===
{hierKarte == "mapleFalls.diner": Jo sits in the diner, the board under her chair, eating fries one at a time.|Jo sits on the long bench in the park, spinning a wheel between her fingers.} #sprecher:erzaehler
{tageszeit == "tag":Lunch break for the wheels. Back at it soon.|Quitting time for the wheels.} #sprecher:skaterJo #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)

// ---------------------------------------------------------------- Lehrpartie

=== lehre_jo ===
The first time, I ride with the brakes on. It doesn't count. It's just for learning. #sprecher:skaterJo #stimmung:laechelt
+ [“A practice game.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginneLehrpartie("mapleFalls.koenigsrennen")
    -> END
+ [“Straight to the real thing.”]
    ~ lehreKoenigsrennenOffen = false
    ~ beginnePartie("mapleFalls.koenigsrennen")
    -> END

=== lehre_jo_danach ===
{lehrpartieAusgang:
- "sieg": You made it! See, you've got to run, not capture. #sprecher:skaterJo #stimmung:froh
- "remis": A draw. Pretty close for a practice run. #sprecher:skaterJo #stimmung:laechelt
- "abgebrochen":
    ~ lehreKoenigsrennenOffen = true
    No problem. The practice game isn't going anywhere. #sprecher:skaterJo #stimmung:laechelt
    -> END
- else: {lehrpartieEnde == "aufgabe":Off the board already? The way to the top will still be there.|Oops. And I was braking. Just start running, and you'll get there.} #sprecher:skaterJo #stimmung:nachdenklich
}
Now for real? #sprecher:skaterJo #stimmung:laechelt
+ [“For real this time.”]
    ~ beginnePartie("mapleFalls.koenigsrennen")
    -> END
+ [“Not now.”]
    -> END
