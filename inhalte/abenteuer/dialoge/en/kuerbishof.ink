// Nebenort N1 Kürbishof (Akt 1, Spätsommer vor dem Herbstfest): Walt Miller, Clover, Oma Miller.
// Nebenquest kuerbishof.irrgarten (klein, Aufgabenrunde statt begehbarem Irrgarten), Kürbiswaage als
// Dialogwahl, Vogelscheuche „Morphy“. Das Tor S1 auf der Landstraße gehört zu Weg 1 (niedrig-1).

// >>> Runde 6 (mittel-4)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
// Winter im Süden (S3, 25.12.2026): vom Kauf des Werks bis zur Nadel in Desert Springs, hier nur gelesen.
VAR kaufGesehen = false
VAR nadelDesertSprings = 0
VAR waltGetroffen = false
VAR cloverGetroffen = false
VAR omaGetroffen = false
VAR irrgartenBestanden = false
VAR waageGeraten = false
VAR held = "Du"

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true

=== walt ===
{waltGetroffen:
    {kaufGesehen and nadelDesertSprings < 1:The harvest festival's over. The field gets a rest now, and so do I, a little.|{nadelDesertSprings >= 1:The next harvest festival is a while off.|The harvest festival is in two weeks.} Every pumpkin has to be round by then.} #sprecher:walt #stimmung:nachdenklich
    -> END
}
~ waltGetroffen = true
{amplatz:A man in an orange cap wipes his hands on his vest.|A man in an orange cap looks your way.} #sprecher:erzaehler
Walt Miller. The gate's mostly shut, on account of the cows. #sprecher:walt #stimmung:laechelt
Whoever gets it open is welcome here. #sprecher:walt #stimmung:laechelt
-> END

=== clover ===
{irrgartenBestanden:
    You made it out! Next year I'm cutting it harder. #sprecher:clover #stimmung:ueberrascht
    -> END
}
{cloverGetroffen: -> clover_irrgarten}
~ cloverGetroffen = true
{kaufGesehen and nadelDesertSprings < 1:I'm Clover. I cut the maze in the corn myself. It's harvested now, but you can still see the paths in the stubble.|I'm Clover. I cut the maze in the corn myself, same as every year.} #sprecher:clover #stimmung:laechelt
-> clover_irrgarten

=== clover_irrgarten ===
{irrgartenBestanden: -> END}
{kaufGesehen and nadelDesertSprings < 1:I kept the position for every crossing. Find the mate and you know the way.|There's a position hanging at every crossing. Find the mate and you know the way.} #sprecher:clover #stimmung:laechelt
Dare to try? #sprecher:clover #stimmung:laechelt
+ [{kaufGesehen and nadelDesertSprings < 1:Yes, into the stubble.|Yes, into the corn.}]
    ~ beginneAufgaben("kuerbishof.irrgarten")
    -> END
+ [Not now.]
    {kaufGesehen and nadelDesertSprings < 1:The stubble's not going anywhere.|The corn's not going anywhere.} #sprecher:clover #stimmung:laechelt
    -> END

=== oma_miller ===
{omaGetroffen:
    In the old days folks came to the harvest festival in horse carts. Now they come by car. #sprecher:omaMiller #stimmung:laechelt
    The pie's still the same. #sprecher:omaMiller #stimmung:laechelt
    -> END
}
~ omaGetroffen = true
Pie, pumpkins, apple cider. And anyone who stops for a while gets a story for free. #sprecher:omaMiller #stimmung:laechelt
-> END

=== irrgarten ===
{kaufGesehen and nadelDesertSprings < 1:A sign at the stubble field:|A sign at the cornfield:} “Clover's Maze – Entrance. Exit at your own risk.” #sprecher:erzaehler
-> END

=== vogelscheuche ===
The scarecrow wears a top hat and a checkered vest. On the farm they call it Morphy. The crows would rather sit in the pumpkin patch next door. #sprecher:erzaehler
-> END

=== kuerbiswaage ===
{waageGeraten:
    The scale at the farm stand is free. The blue ribbon is yours now. #sprecher:erzaehler
    -> END
}
Three pumpkins lie next to the scale. Which one is the heaviest? #sprecher:omaMiller #stimmung:laechelt
Guess right and you get a ribbon. #sprecher:omaMiller #stimmung:laechelt
+ [The big, pale one.]
    Big isn't heavy. That one's nearly hollow inside. #sprecher:omaMiller #stimmung:laechelt
    Try again next time. #sprecher:omaMiller #stimmung:laechelt
    -> END
+ [The small, dark one.]
    ~ waageGeraten = true
    Right! Small, but dense. #sprecher:omaMiller #stimmung:laechelt
    Like a pawn just before it promotes. #sprecher:omaMiller #stimmung:laechelt
    ~ gibFund("kuerbisschleife")
    -> END
+ [The long one.]
    That one only looks heavy. Try again next time. #sprecher:omaMiller #stimmung:laechelt
    -> END
// <<< Runde 6 (mittel-4)
