// Ort: Sommerjahrmarkt hinter der Raststätte in Crossroads (Nebenort N6, Akt 4; 13_Wegenetz,
// Abschnitt 5; Ortsdokument docs/spiel/orte/jahrmarkt.md).
//
// Runde 6: der Schachtürke von Schaustellerin Dolores (drin sitzt ihr Sohn Ike und freut sich über
// jeden, der das Geheimnis errät), Riesenrad und Losbude zum Ansehen, Darlenes Lieferung
// (Quest crossroads.lieferung, Schritt dolores_lieferung).
// Einstiege wie in orte.json: schachautomat, riesenrad, losbude; Figur Dolores: dolores.
// Schachgeschichte nur aus Dokument 16, Abschnitt 4 (Kempelens Türke, 1770).

EXTERNAL gibFund(kennung)

// Plausibilität Nebenquests (11.12.2026): Dolores sitzt abends auf der Tribüne (Tagesablauf); dort nimmt sie die Kiste an.
VAR tageszeit = "tag"
VAR held = "Du"
VAR doloresGetroffen = false
VAR tuerkeGeheimnisGeloest = false
VAR lieferungFuerDolores = false
VAR lieferungAbgegeben = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true

// ---------------------------------------------------------------- Der Schachtürke

=== dolores ===
{not amplatz: -> dolores_unterwegs}
-> schachautomat

=== schachautomat ===
{tageszeit == "abend" or tageszeit == "nacht": -> schachautomat_abends}
{lieferungFuerDolores and not lieferungAbgegeben: -> dolores_lieferung}
{tuerkeGeheimnisGeloest: -> schachautomat_danach}
{not doloresGetroffen: -> dolores_erstes_treffen}
-> schachautomat_raten

=== dolores_erstes_treffen ===
~ doloresGetroffen = true
Behind a wooden cabinet with a board on top waits a puppet in a top hat and a red coat. Beside it stands a woman in a coat covered in stars. #sprecher:erzaehler
Dolores, showwoman. This here is the Chess Turk. #sprecher:dolores #stimmung:froh
He has never lost. #sprecher:dolores #stimmung:froh
The first one was built by Wolfgang von Kempelen, in 1770. It played against Napoleon and against Benjamin Franklin. #sprecher:dolores #stimmung:laechelt
-> schachautomat_raten

=== schachautomat_raten ===
Whoever guesses how he works gets a coin. Well? #sprecher:dolores #stimmung:laechelt
+ [“Someone's sitting inside.”]
    -> schachautomat_geloest
+ [“Clockwork with lots and lots of gears.”]
    That's what everyone says. The gears are real, that much is true. #sprecher:dolores #stimmung:lacht
    -> END
+ [“Magnets under the board.”]
    Not bad. But then who moves the magnets? #sprecher:dolores #stimmung:laechelt
    -> END

=== schachautomat_geloest ===
~ tuerkeGeheimnisGeloest = true
Three knocks come from inside the cabinet. A flap opens, and a boy with a flashlight grins out. #sprecher:erzaehler
Busted! I'm Ike. #sprecher:ike #stimmung:froh
Nobody's guessed that all week. Here, your coin. #sprecher:ike #stimmung:froh
{not abschiedGesehen:
    There was a person in Kempelen's box too. A strong player who could make himself very small. #sprecher:ambrose #stimmung:laechelt
}
~ gibFund("geheimnisTuerke")
-> END

=== schachautomat_danach ===
{~Ike waves from the flap and quickly shuts it again.|Dolores puts a finger to her lips: the business lives on the mystery.|The Turk has won three times today. Ike is tired.} #sprecher:erzaehler
-> END

=== dolores_lieferung ===
~ lieferungAbgegeben = true
Darlene's crate! Light bulbs at last. #sprecher:dolores #stimmung:froh
My last spare one has been in the Ferris wheel since yesterday. #sprecher:dolores #stimmung:froh
Tell Darlene the cotton candy's on the house. And there's something in it for you too. #sprecher:dolores #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen

=== riesenrad ===
{~The Ferris wheel turns slowly. From the very top you can see the crossroads and the prairie all the way to the horizon.|A gondola rocks in the wind. A couple sits inside, sharing a cotton candy.|In the evening the spokes of the Ferris wheel glow in every color.} #sprecher:erzaehler
-> END

=== losbude ===
{~At the raffle booth Buster calls out: “Every ticket wins! Almost every one!”|On the raffle booth's shelf, plush bison sit next to a chessboard with glitter pieces.|Buster counts out tickets and loses count every single time.} #sprecher:erzaehler
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt dolores zu manchen Stunden
// woanders hin (oben auf der Tribüne);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== schachautomat_abends ===
The automaton's puppet holds its hands still above the board. It only plays again when Dolores winds it up during the day. #sprecher:erzaehler
-> END

=== dolores_unterwegs ===
{lieferungFuerDolores and not lieferungAbgegeben: -> dolores_lieferung}
{
- tageszeit == "morgen":
    Dolores is standing at the market stall picking out apples, her coat full of stars over her arm. #sprecher:erzaehler
    The doll's still asleep. Guessing starts at nine. #sprecher:dolores #stimmung:laechelt
- tageszeit == "tag":
    Dolores is standing at a beer bench eating a pretzel, her coat full of stars over her arm. #sprecher:erzaehler
    Lunch. The doll waits; she's patient. #sprecher:dolores #stimmung:laechelt
- else:
    Dolores leans against the end of the spectator benches, her star-covered coat around her shoulders, watching the string lights. #sprecher:erzaehler
    The puppet is off duty. Tomorrow you can guess again. #sprecher:dolores #stimmung:laechelt
}
-> END
