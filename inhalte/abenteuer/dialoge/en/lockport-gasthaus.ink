// Nebenort N2 Lockport, Gasthaus „Zur Schleuse“ (14_Akt2_Leben_teil1.md, 4.1, 4.3 L2, 4.4;
// riverton.md 4.11).
//
// Wirt Henrik Dahl bittet um Hilfe mit seinem Boot (L2, Quest lockport.taue; die Aufgaben stellt
// der Auslöser henriksBoot auf der Außenkarte). Ansehen: Kegelbahn, Foto der Schleuse im
// Hochwasser, Tafel „Kegelkönig des Monats“. Fund: Kegel mit Kerbe (kegelKerbe).
// Einstiege wie in orte.json: henrik, fund_kegel, kegelbahn, foto_hochwasser, kegelkoenig.

EXTERNAL gibFund(kennung)

VAR held = "Du"
VAR henrikGetroffen = false
VAR taueAngenommen = false
VAR taueErledigt = false
VAR kegelKerbeGefunden = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Henrik (L2)

=== henrik ===
{taueErledigt: -> henrik_danach}
{taueAngenommen: -> henrik_wartet}
{henrikGetroffen: -> henrik_angebot}
~ henrikGetroffen = true
Behind the bar an old man is polishing a glass. #sprecher:erzaehler
Henrik Dahl. Bowling King from 1979 to 1994. #sprecher:henrik #stimmung:laechelt
-> henrik_angebot

=== henrik_angebot ===
My rowboat has to come ashore for the winter. But it hangs on four ropes, and if you loosen the wrong one, the whole thing tips over. #sprecher:henrik #stimmung:laechelt
* [I'll take a look]
    ~ taueAngenommen = true
    -> henrik_tipp
* [Later]
    The boat can wait. Winter can't. #sprecher:henrik #stimmung:laechelt
    -> END

=== henrik_tipp ===
See the pin in the middle? That one holds up all the others. #sprecher:henrik #stimmung:laechelt
If it falls, they all fall. #sprecher:henrik #stimmung:laechelt
The boat is at the quay above the lock, in front of the shipyard shed. #sprecher:henrik #stimmung:laechelt
-> END

=== henrik_wartet ===
One rope holds the next. Find the one everything hangs on. #sprecher:henrik #stimmung:laechelt
-> END

=== henrik_danach ===
All nine! … Well, eight. #sprecher:henrik #stimmung:laechelt
-> END

// ---------------------------------------------------------------- Ansehen und Fund

=== fund_kegel ===
{kegelKerbeGefunden:
    The pin with the notch is back in its rack. #sprecher:erzaehler
    -> END
}
~ kegelKerbeGefunden = true
At the end of the lane stands a pin with a deep notch. #sprecher:erzaehler
Henrik calls over from the bar. #sprecher:erzaehler #schwenk:henrik
Back in 1979 I knocked down all nine, and that one fell last. The notch is from the celebrating. #sprecher:henrik #stimmung:laechelt
~ gibFund("kegelKerbe")
-> END

=== kegelbahn ===
The ball rumbles down the lane. Eight pins fall; one wobbles and stays standing. #sprecher:erzaehler
-> END

=== foto_hochwasser ===
A photo of the lock during a flood: only the cranks still poke out of the water, and next to it stands Imogen in rubber boots. #sprecher:erzaehler
-> END

=== kegelkoenig ===
The board reads “Bowling King of the Month.” Beneath it, not wiped off in over thirty years: Henrik. #sprecher:erzaehler
{ambroseDa():
    Some thrones simply stay occupied. #sprecher:ambrose #stimmung:laechelt
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
