// Ort: Drechslerei von Mr. Dunmore in Cedar Creek (Akt 1, Karte cedarCreek.drechslerei).
//
// Runde 11 (Roman zu Akt 1, Dokument 20, Ortsblatt Cedar Creek): kleine Geschichte von Mr. Dunmore,
// der für den Club einen Figurensatz dreht und am Springer scheitert. Sie hat mit dem Ort zu tun,
// nicht mit {held}; der Spieler muss sie nicht sehen, um weiterzukommen (Dokument 19, Abschnitt 6).
// Stufen wie auf dem Weg: A bis zur Nadel von Cedar Creek, B danach bis zur Nadel von Riverton,
// C in Akt 2 (nadelRiverton > 0), D nach Akt 2 (nadelIronwood > 0). In Stufe D dreht er einen
// zweiten Satz „für jemanden weiter flussab“ (Slick, Dokument 19, 5.4).
//
// Mr. Dunmore spricht mit der Kennung „dunmore“ (Name in texte/de.json, noch ohne Porträt und
// ohne Figur in orte.json). Auslöser für die Karte (fehlt noch): dunmore (Figur an der
// Drechselbank) → cedar-creek-drechslerei.dunmore. Für jede Stufe braucht die Karte ein Ding
// (Satz ohne Springer, drei missratene Springer auf der Fensterbank, zweiter Satz).

// Erstszene erlebt: Beim nächsten Ansprechen genügt ein kurzer Satz (wiederholszene.cjs, 22.12.2026).
VAR dunmoreCGesehen = false
VAR dunmoreAGesehen = false
VAR nadelCedarCreek = 0
VAR nadelRiverton = 0
VAR nadelIronwood = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Bücherbasar (Q27-5): den Besitz setzt die Hülle (hat + Gegenstand), den Merker diese Datei.
VAR hatGluecksbringer = false
VAR gluecksbauerErkannt = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR ablauf = "szene"
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== dunmore ===
{not amplatz: -> dunmore_unterwegs}
// Beim ersten Besuch stellt ihn erst dunmore_a vor (Prüfrunde 24.12.2026, N30).
{hatGluecksbringer and not gluecksbauerErkannt and (dunmoreAGesehen or nadelCedarCreek > 0): -> dunmore_gluecksbauer}
{
- nadelIronwood > 0: -> dunmore_d
- nadelRiverton > 0: -> dunmore_c
- nadelCedarCreek > 0: -> dunmore_b
- else: -> dunmore_a
}

// Der Glücksbauer vom Bücherbasar (Q27-5): Mr. Dunmore hat ihn gedreht. Einmal, dann weiter wie
// sonst.
=== dunmore_gluecksbauer ===
~ gluecksbauerErkannt = true
Mr. Dunmore notices the little wooden pawn on your leather cord and stops the lathe. #sprecher:erzaehler
That one's mine. Made from what was left over from the club set. #sprecher:dunmore #stimmung:laechelt
Pawns are easy. They've got no head, just a will to go forward. #sprecher:dunmore #stimmung:laechelt
-> dunmore

=== dunmore_a ===
{dunmoreAGesehen:
    The knight is still missing. #sprecher:erzaehler
    The mane. Don't ask. #sprecher:dunmore #stimmung:nachdenklich
    -> END
}
~ dunmoreAGesehen = true
Shavings on the floor, resin in the air. A man in an apron is turning a piece of maple on the lathe. #sprecher:erzaehler
On the shelf stands a chess set of light and dark wood. One knight is missing. #sprecher:erzaehler
For the club. All done except the horse. #sprecher:dunmore #stimmung:nachdenklich
The mane won't cooperate. #sprecher:dunmore #stimmung:nachdenklich
* [“May I watch?”]
    Watching is free. Talking costs you a shaving. #sprecher:dunmore #stimmung:laechelt
* [“Why is the knight so hard?”]
    Everything else is round. The horse has a head – heads are hard. #sprecher:dunmore #stimmung:laechelt
- {ambroseDa(): A craftsman driven to despair by a knight. Welcome to chess, sir. #sprecher:ambrose #stimmung:lacht}
-> END

=== dunmore_b ===
Three knights lie on the windowsill. One has ears that are too short, one is cross-eyed, one looks like a dog. #sprecher:erzaehler
He puts a fourth block of wood on the bench. #sprecher:erzaehler
The horse won't cooperate. Not yet. #sprecher:dunmore #stimmung:nachdenklich
-> END

=== dunmore_c ===
{dunmoreCGesehen:
    Next comes a whole set. Thirty-two pieces, and four of them are horses. #sprecher:dunmore #stimmung:laechelt
    He sighs and puts a block on the bench. #sprecher:erzaehler
    -> END
}
~ dunmoreCGesehen = true
The knight is finished. It's a little crooked and looks very proud. #sprecher:erzaehler
It's over at the club, on the long table. Mrs. Okafor says it always looks the wrong way. #sprecher:dunmore #stimmung:laechelt
I say: it's looking where it wants to go. #sprecher:dunmore #stimmung:laechelt
{ambroseDa():
    A knight with a mind of its own. Those are the best ones. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== dunmore_d ===
On the workbench stands a second set, half finished. This time the knights were made first. #sprecher:erzaehler
For someone further downriver. Someone who had the pavilion taken from him. #sprecher:dunmore #stimmung:nachdenklich
// Plausibility act 2 (11.12.2026): how Dunmore knows about the pavilion: Slick wrote to him, because
// old Odum had his pieces turned here (riverton-bahnhofshalle.pops_odum).
Old Odum from Riverton always had his pieces turned by me. Now his boy has written to me. #sprecher:dunmore #stimmung:nachdenklich
He plays under a bridge now. #sprecher:dunmore #stimmung:nachdenklich
He's got a roof, he writes. No walls. #sprecher:dunmore #stimmung:nachdenklich
Still needs pieces, though. #sprecher:dunmore #stimmung:nachdenklich
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dunmore zu manchen Stunden
// woanders hin (Stammbank an der Wiese, nicht in der Werkstatt);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== dunmore_unterwegs ===
{ablauf == "nacht": Mr. Dunmore is still sitting on his usual bench by the meadow. A knight without a mane pokes out of his apron pocket.|Mr. Dunmore sits outside on a bench, whittling a leftover piece of maple with his pocketknife. Wood curls fall on his shoes.} #sprecher:erzaehler
The lathe needs a rest now and then too. I don't, but it does. #sprecher:dunmore #stimmung:laechelt
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
