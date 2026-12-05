// Nebenort N3 Alter Steinbruch bei Ironwood (Akt 2): Ansehen Graffiti und Bagger, Finch-Figur Bauer F.
// Die Sperre S4 (Laterne) sitzt am Übergang in Ironwood (mittel-2).
VAR held = "Du"

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
EXTERNAL gibFund(kennung)
VAR gefundenFinchBauerF = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR finchBauerFGezaehlt = false

=== finch_bauer_f ===
{finchBauerFGezaehlt:
    Only the chalk finch is left on the rock. #sprecher:erzaehler
    -> END
}
At the foot of the rock face someone has drawn a finch in chalk. In a crack below it sits a white pawn carved from boxwood. #sprecher:erzaehler
~ finchBauerFGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerF")
-> END

=== graffiti ===
A spray-painted wolf on the rock face, a crown beside it. Someone was here long before you came. #sprecher:erzaehler
-> END

=== bagger ===
An old excavator, its bucket resting in the gravel. Nobody has moved it in years. #sprecher:erzaehler
A bird's nest sits on the seat. #sprecher:erzaehler
-> END
// <<< Runde 6 (mittel-4)
