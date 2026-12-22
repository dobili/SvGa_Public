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
    Das Schließfach steht offen und ist leer, bis auf einen vergessenen Helm. #sprecher:erzaehler
    -> END
- not hatLaterne:
    Ein Schließfach ohne Namen, die Tür klemmt. Dahinter ist es stockdunkel. #sprecher:erzaehler
    Ohne Licht siehst du nichts. #sprecher:erzaehler
    {ambroseDa():
        Edna verkauft Laternen, sagte man. Mir hätte eine Kerze genügt. #sprecher:ambrose #stimmung:laechelt
    }
    -> END
}
~ holzturmGefunden = true
Du hältst die Laterne in das klemmende Schließfach. Hinten, unter einem alten Helm, liegt ein Turm aus hellem Holz. #sprecher:erzaehler
~ gibFund("holzturm")
{
- not ambroseDa():
    -> END
- holzspringerGefunden and holzlaeuferGefunden:
    Springer, Läufer, Turm. Jetzt sind sie beisammen. #sprecher:ambrose #stimmung:stolz
- else:
    Noch einer aus demselben Holz. Irgendwo liegen die anderen. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
