// Ort: Umkleide des Stahlwerks, Ironwood (Akt 2). Gegenstand: Schließfach mit dem Fund
// „Turm aus Holz“ (holzturm, der letzte Teil des Figurensatzes „Waldholz“).
// Ohne Laterne ist es zu dunkel (Bibel, Szene 42: Laterne aus Ednas Laden); hatLaterne leitet die
// Hülle beim Öffnen des Dialogs aus dem Besitz ab (regeln/dialogvariablen.ts).

EXTERNAL gibFund(kennung)

VAR hatLaterne = false
VAR holzturmGefunden = false
VAR holzspringerGefunden = false
VAR holzlaeuferGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== schliessfach ===
{
- holzturmGefunden:
    The locker stands open and empty, except for a forgotten helmet. #sprecher:erzaehler
    -> END
- not hatLaterne:
    A locker with no name on it, the door sticks. Behind it, pitch darkness. #sprecher:erzaehler
    Without light you can't see a thing. #sprecher:erzaehler
    {ambroseDa():
        Edna sells lanterns, they said. A candle would have done for me. #sprecher:ambrose #stimmung:laechelt
    }
    -> END
}
~ holzturmGefunden = true
You hold the lantern up to the sticking locker. At the back, under an old helmet, lies a rook of pale wood. #sprecher:erzaehler
~ gibFund("holzturm")
{
- not ambroseDa():
    -> END
- holzspringerGefunden and holzlaeuferGefunden:
    Knight, bishop, rook. Now they're all together. #sprecher:ambrose #stimmung:stolz
- else:
    Another one from the same wood. The others are out there somewhere. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
