// Nebenort N5: Sternwarte am Canyon, Karten „Felsnase“ und „Kuppel“ (Akt 3 und 4, nachts).
// Figuren: Dr. Ngata (spielt nachts per Funk Schach), Lucía (zeichnet das Sternbild Springer).
// Ansehen: Teleskop, Sternkarte, Bank, Antennenmast. Fund: Finch-Figur Bauer G (Dokument 15, 3).
// Nebenquest sternwarte.koenigsangriff (klein): Mattbilder von Dr. Ngata (Runde sternwarte.sterne).
// Erreichbar über die Sperre S9 auf dem Canyonpfad (weg-delacroix-desert.sternwarte_abzweig).

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR ambroseSprichtWieder = false
VAR ngataGetroffen = false
VAR sterneBestanden = false
VAR luciaGetroffen = false
VAR gefundenFinchBauerG = false
VAR ambroseSternwarte = 0
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR finchBauerGGezaehlt = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Ortstreue (28.11.2026): Die App setzt beim Ansprechen, ob die Figur an ihrem Szenenplatz steht
// (amplatz), nach welchem Block ihres Tagesablaufs (ablauf) und zu welcher Tageszeit (tageszeit).
VAR amplatz = true
VAR tageszeit = "tag"

=== ngata ===
{not amplatz: -> ngata_unterwegs}
{
- sterneBestanden:
    White won, says my radio partner in Chile. I say: the sky did. #sprecher:ngata #stimmung:laechelt
    -> END
- ngataGetroffen:
    -> ngata_angebot
}
~ ngataGetroffen = true
A woman with headphones sits at the desk. Numbers and letters crackle out of the radio. #sprecher:erzaehler
Dr. Ngata. I play by radio every night, with people on the other side of the Earth. #sprecher:ngata #stimmung:laechelt
Their stars are different; the moves are the same. #sprecher:ngata #stimmung:laechelt
-> ngata_angebot

=== ngata_angebot ===
{sterneBestanden: -> END}
I've collected a few mating patterns, for long nights. Want to solve them? #sprecher:ngata #stimmung:laechelt
+ [“Yes, show me.”]
    ~ beginneAufgaben("sternwarte.sterne")
    -> END
+ [“Not now.”]
    The sky isn't going anywhere. Neither are the positions. #sprecher:ngata #stimmung:laechelt
    -> END

=== lucia ===
{not amplatz: -> lucia_unterwegs}
{luciaGetroffen:
    Do you see it? Two stars up, one to the side, an L. #sprecher:lucia #stimmung:laechelt
    -> END
}
~ luciaGetroffen = true
A girl with a pencil behind her ear is drawing lines on a star chart. #sprecher:erzaehler
Lucía. I've found a constellation nobody knows yet. #sprecher:lucia #stimmung:laechelt
I'm calling it the Knight. It jumps across the whole sky. #sprecher:lucia #stimmung:laechelt
-> END

=== teleskop ===
~ ambroseSternwarte = ambroseSternwarte + 1
The moon shimmers through the big telescope. You can see craters, sharp as squares on a board. #sprecher:erzaehler
{ambroseSprichtWieder and ambroseSternwarte == 1 and not abschiedGesehen:
    Sixty-four squares, and still you never reach the end. Just like up there. #sprecher:ambrose #stimmung:nachdenklich
}
-> END

=== sternkarte ===
A star chart hangs on the wall. Someone has penciled in moves: Nf3, Bc4, and a constellation shaped like an L. #sprecher:erzaehler
-> END

=== bank ===
From the bench you can look far down into the canyon. The path below is just a dark thread now. #sprecher:erzaehler
-> END

=== antennenmast ===
An old antenna mast, tied down with wire. It hums softly in the wind. #sprecher:erzaehler
From here Dr. Ngata's radio reaches around the world. #sprecher:erzaehler
-> END

=== finch_bauer_g ===
{finchBauerGGezaehlt:
    Under the finch sign there's only dust now. #sprecher:erzaehler
    -> END
}
A little finch is drawn in chalk on the floor. Beneath it, behind a crate of photographic plates, stands a white boxwood pawn. #sprecher:erzaehler
~ finchBauerGGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerG")
-> END
// <<< Runde 6 (mittel-4)

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt lucia zu manchen Stunden
// woanders hin (Bank auf der Felsnase);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== lucia_unterwegs ===
Lucía sits outside on a bench on the rocky ledge, the star chart on her knees, the pencil behind her ear. #sprecher:erzaehler
{tageszeit == "nacht": Do you see it? Two stars up, one to the side. You see it best from out here.|When it's dark, I'll show you the Knight in the sky. Two up, one to the side.} #sprecher:lucia #stimmung:laechelt
-> END

// Ortstreue (Befund des Autors, 28.11.2026): Der Tagesablauf stellt ngata zu manchen Stunden
// woanders hin (Bank auf der Felsnase);
// dann sagt der Dialog diese kurze Fassung statt der Szene am Platz
// (app/src/abenteuer/regeln/ortstreue.ts, Prüfung pipeline/abenteuer/ortstreue.py).
=== ngata_unterwegs ===
{
- tageszeit == "tag":
    Dr. Ngata is standing outside on the rocky point by a flat stone, eating a sandwich, the radio on her belt. #sprecher:erzaehler
    Lunch. Chile only calls when it's dark. At one I'm back in the dome. #sprecher:ngata #stimmung:laechelt
- else:
    Dr. Ngata sits outside on the bench by the rocky ledge, the radio turned down low in her lap. #sprecher:erzaehler
    Chile will check in later. Until then, the sky belongs to us. #sprecher:ngata #stimmung:laechelt
}
-> END
