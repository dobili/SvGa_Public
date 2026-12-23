// Ort: Serverraum der Akademie in Silicon Bay (Akt 3). Keine Figuren; Nova kommt dazu.
//
// Szenen der Story-Bibel (Abschnitt 20): 56 Die Spielberichte, zweiter Teil: Fund der
// Ohrempfänger (Gegenstand ohrempfaenger, passt zum Ohrstöpsel von der Glasbrücke), Nova bittet {held},
// noch nichts zu sagen (Auflösung in Akt 4). Die Quest siliconBay.spielberichte wartet auf den
// Knoten „schummelgeraete“.
// Einstiege wie in orte.json: schummelgeraete, hintertuer.
//
// Variablen: ohrstoepselGefunden (vom Weg 4, nur gelesen), ohrempfaengerGefunden (gesetzt hier,
// gelesen in der Akademie). Den Gegenstand ohrempfaenger gibt die Quest siliconBay.spielberichte.

// Runde 11 (13.11.2026): nach dem Roman (roman/akt3_teil1.md, Kapitel 33): die Schachtel mit den
// Mulden, der Stöpsel von der Glasbrücke passt in die fünfte, Nova im zu großen Pullover. Ambrose
// schweigt (er sieht seit Kapitel 32 auf das Tablet). Klang: nur Lüfter und Novas Stimme.

VAR held = "Du"
// Aus silicon-bay-aussen.ink, hier nur gelesen: Juno ist noch da (Begleiterin), bis sie heimfährt.
VAR junoHeimGesehen = false
VAR ohrstoepselGefunden = false
VAR ohrempfaengerGefunden = false
VAR novaVersprechen = false
// Aus capital-arena-halle.ink, hier nur gelesen.
VAR aussageGesehen = false
VAR angesehenHintertuer = false

=== schummelgeraete ===
{ohrempfaengerGefunden:
    The drawer is shut. A thousand green lights blink, out of rhythm. #sprecher:erzaehler
    -> END
}
// Nach ihrer Erklärung in der Arena ist Nova nicht mehr hier; die Bitte zu schweigen käme zu spät.
{aussageGesehen:
    ~ ohrempfaengerGefunden = true
    ~ novaVersprechen = true
    Cold as a refrigerator. Metal cabinets in long rows, a thousand green lights, out of rhythm. #sprecher:erzaehler
    In the third drawer of a rolling cabinet lies a white box. Inside, each in its own hollow: earpieces. Five hollows are empty. #sprecher:erzaehler
    Nova said it herself, in front of everyone. The box changes nothing about that anymore. #sprecher:erzaehler
    You pocket one of the earpieces. #sprecher:erzaehler
    -> END
}
Cold as a refrigerator. Metal cabinets in long rows, a thousand green lights, out of rhythm. #sprecher:erzaehler
So this is where ZERO lives. #sprecher:erzaehler
In the third drawer of a rolling cabinet lies a white box. Inside, each in its own hollow: earpieces. #sprecher:erzaehler
Five hollows are empty. #sprecher:erzaehler
{ohrstoepselGefunden:
    The earpiece from the glass bridge fits exactly into one of them. Four stay empty. #sprecher:erzaehler #pause:2
- else:
    Skin-colored, with a tiny hole on the side. Something metallic gleams inside. #sprecher:erzaehler
}
~ ohrempfaengerGefunden = true
// Anwesenheit (28.11.2026): Nova wartet unsichtbar in der Tür (siliconBay.novaServer, auftritt.wartet)
// und tritt mit ihrem ersten Wort herein.
Please. #sprecher:nova #stimmung:bitter #musik:aus #gehe:novaServer>7,7
Nova stands in the doorway, no camera, in a sweater that is too big for her. #sprecher:erzaehler #gehe:novaServer>7,7
She looks at the box in your hand like someone who has been waiting a year for this door to open. #sprecher:erzaehler #pause:2
Please. Not yet. #sprecher:nova #stimmung:ernst
* [“You wear these. In the tournament.”]
    -> schummelgeraete_nova

// Nova erzählt vom Vertrag. Gutachten L2.3: Der Held antwortet mit einer Handlung, nicht mit
// Worten; das Schweigen gilt als Versprechen (Auflösung in Akt 4).
=== schummelgeraete_nova ===
It's in my contract. Not like that. #sprecher:nova #stimmung:bitter
It says: technical assistance for performance optimization. #sprecher:nova #stimmung:bitter
I was fourteen. My parents signed it. #sprecher:nova #stimmung:bitter
They thought it was about training plans. #sprecher:nova #stimmung:bitter
* [“And Dr. Lin?”]
- Doesn't know. She'd quit. #sprecher:nova #stimmung:nachdenklich
Then forty kids would have no room. #sprecher:nova #stimmung:nachdenklich
Nova pulls her sleeves down over her hands. #sprecher:erzaehler
I was good, you know. Before. #sprecher:nova #stimmung:bitter
I was really good. #sprecher:nova #stimmung:bitter
I don't know how good anymore. I don't know which of the moves are mine. #sprecher:nova #stimmung:ernst #pause:2
You think of Mama's old photo: a girl over a board, her hands tucked into her sleeves. #sprecher:erzaehler
* [Look at Nova]
- If this gets out, I'm the one to blame. Not them. #sprecher:nova #stimmung:bitter
They have lawyers. I have a face. #sprecher:nova #stimmung:bitter
Give me time. I'll find a way. #sprecher:nova #stimmung:nachdenklich
But not with a box out of a drawer. #sprecher:nova #stimmung:nachdenklich
* [Put the box back]
- ~ novaVersprechen = true
{ohrstoepselGefunden:You put the box back. The earpiece from the glass bridge you keep.|You put the box back. You keep one earpiece.} #sprecher:erzaehler #pause:2
Nova sees it. She says nothing about it. #sprecher:erzaehler
Whether that was right, you can't be sure. #sprecher:erzaehler
// Spieltest Akt 3 (8.12.2026, Bündel D): Juno stand beim Geständnis daneben und sagte nichts.
{not junoHeimGesehen: Juno hasn't said a word the whole time. In the corridor she squeezes your hand briefly. She doesn't write any of it down. #sprecher:erzaehler}
-> END

// Verschlossene Tür neben dem Klimagerät (R065, 17.11.2026): Hinweis auf weitere Räume der Akademie.
=== hintertuer ===
{angesehenHintertuer:
    The door stays shut. The little light on the card reader glows red. #sprecher:erzaehler
- else:
    ~ angesehenHintertuer = true
    A gray door with a card reader. The sign says “Technical – Authorized ID only”. #sprecher:erzaehler
    Locked. #sprecher:erzaehler
}
-> END
