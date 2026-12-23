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
    Die Schublade ist zu. Tausend grüne Lichter blinken, ohne Takt. #sprecher:erzaehler
    -> END
}
// Nach ihrer Erklärung in der Arena ist Nova nicht mehr hier; die Bitte zu schweigen käme zu spät.
{aussageGesehen:
    ~ ohrempfaengerGefunden = true
    ~ novaVersprechen = true
    Kalt wie in einem Kühlschrank. Schränke aus Metall in langen Reihen, tausend grüne Lichter, ohne Takt. #sprecher:erzaehler
    In der dritten Schublade eines Rollschranks liegt eine weiße Schachtel. Darin, je in einer Mulde: Ohrstöpsel. Fünf Mulden sind leer. #sprecher:erzaehler
    Nova hat es selbst gesagt, vor allen. Die Schachtel ändert daran nichts mehr. #sprecher:erzaehler
    Einen Stöpsel steckst du ein. #sprecher:erzaehler
    -> END
}
Kalt wie in einem Kühlschrank. Schränke aus Metall in langen Reihen, tausend grüne Lichter, ohne Takt. #sprecher:erzaehler
Hier also wohnt ZERO. #sprecher:erzaehler
In der dritten Schublade eines Rollschranks liegt eine weiße Schachtel. Darin, je in einer Mulde: Ohrstöpsel. #sprecher:erzaehler
Fünf Mulden sind leer. #sprecher:erzaehler
{ohrstoepselGefunden:
    Der Stöpsel von der Glasbrücke passt genau in eine davon. Vier bleiben leer. #sprecher:erzaehler #pause:2
- else:
    Hautfarben, mit einem winzigen Loch an der Seite. Darin glänzt etwas Metallenes. #sprecher:erzaehler
}
~ ohrempfaengerGefunden = true
// Anwesenheit (28.11.2026): Nova wartet unsichtbar in der Tür (siliconBay.novaServer, auftritt.wartet)
// und tritt mit ihrem ersten Wort herein.
Bitte. #sprecher:nova #stimmung:bitter #musik:aus #gehe:novaServer>7,7
Nova steht in der Tür, ohne Kamera, in einem Pullover, der ihr zu groß ist. #sprecher:erzaehler #gehe:novaServer>7,7
Sie sieht auf die Schachtel in deiner Hand wie jemand, der seit einem Jahr darauf wartet, dass diese Tür aufgeht. #sprecher:erzaehler #pause:2
Bitte. Noch nicht. #sprecher:nova #stimmung:ernst
* [„Du trägst das. Im Turnier.“]
    -> schummelgeraete_nova

// Nova erzählt vom Vertrag. Gutachten L2.3: Der Held antwortet mit einer Handlung, nicht mit
// Worten; das Schweigen gilt als Versprechen (Auflösung in Akt 4).
=== schummelgeraete_nova ===
Es steht in meinem Vertrag. Nicht so. #sprecher:nova #stimmung:bitter
Da steht: technische Assistenz zur Leistungsoptimierung. #sprecher:nova #stimmung:bitter
Ich war vierzehn. Meine Eltern haben unterschrieben. #sprecher:nova #stimmung:bitter
Sie dachten, es geht um Trainingspläne. #sprecher:nova #stimmung:bitter
* [„Und Dr. Lin?“]
- Weiß nichts. Sie würde kündigen. #sprecher:nova #stimmung:nachdenklich
Dann hätten vierzig Kinder keinen Raum. #sprecher:nova #stimmung:nachdenklich
Nova zieht die Ärmel über die Hände. #sprecher:erzaehler
Ich war gut, weißt du. Vorher. #sprecher:nova #stimmung:bitter
Ich war richtig gut. #sprecher:nova #stimmung:bitter
Ich weiß nicht mehr, wie gut. Ich weiß nicht mehr, welche von den Zügen meine sind. #sprecher:nova #stimmung:ernst #pause:2
Du denkst an Mamas altes Foto: ein Mädchen über einem Brett, die Hände in den Ärmeln. #sprecher:erzaehler
* [Nova ansehen]
- Wenn das rauskommt, bin ich die Schuldige. Nicht die. #sprecher:nova #stimmung:bitter
Die haben Anwälte. Ich hab ein Gesicht. #sprecher:nova #stimmung:bitter
Gib mir Zeit. Ich finde einen Weg. #sprecher:nova #stimmung:nachdenklich
Aber nicht mit einer Schachtel aus einer Schublade. #sprecher:nova #stimmung:nachdenklich
* [Die Schachtel zurücklegen]
- ~ novaVersprechen = true
{ohrstoepselGefunden:Du legst die Schachtel zurück. Den Stöpsel von der Glasbrücke behältst du.|Du legst die Schachtel zurück. Einen Stöpsel behältst du.} #sprecher:erzaehler #pause:2
Nova sieht es. Sie sagt nichts dazu. #sprecher:erzaehler
Ob das richtig war, weißt du nicht sicher. #sprecher:erzaehler
// Spieltest Akt 3 (8.12.2026, Bündel D): Juno stand beim Geständnis daneben und sagte nichts.
{not junoHeimGesehen: Juno hat die ganze Zeit kein Wort gesagt. Im Gang drückt sie dir kurz die Hand. Sie schreibt nichts davon auf. #sprecher:erzaehler}
-> END

// Verschlossene Tür neben dem Klimagerät (R065, 17.11.2026): Hinweis auf weitere Räume der Akademie.
=== hintertuer ===
{angesehenHintertuer:
    Die Tür bleibt zu. Das Lämpchen am Kartenleser leuchtet rot. #sprecher:erzaehler
- else:
    ~ angesehenHintertuer = true
    Eine graue Tür mit Kartenleser. Auf dem Schild steht „Technik – Zutritt nur mit Ausweis“. #sprecher:erzaehler
    Abgeschlossen. #sprecher:erzaehler
}
-> END
