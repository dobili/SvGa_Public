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
    {kaufGesehen and nadelDesertSprings < 1:Das Herbstfest ist vorbei. Jetzt hat der Acker Pause, und ich auch ein bisschen.|{nadelDesertSprings >= 1:Bis zum nächsten Herbstfest ist es noch hin.|Das Herbstfest ist in zwei Wochen.} Bis dahin muss jeder Kürbis rund sein.} #sprecher:walt #stimmung:nachdenklich
    -> END
}
~ waltGetroffen = true
{amplatz:Ein Mann mit oranger Kappe wischt sich die Hände an der Weste ab.|Ein Mann mit oranger Kappe sieht dir entgegen.} #sprecher:erzaehler
Walt Miller. Das Tor ist meistens zu, wegen der Kühe. #sprecher:walt #stimmung:laechelt
Wer es aufbekommt, ist hier willkommen. #sprecher:walt #stimmung:laechelt
-> END

=== clover ===
{irrgartenBestanden:
    Du bist rausgekommen! Nächstes Jahr schneide ich ihn schwerer. #sprecher:clover #stimmung:ueberrascht
    -> END
}
{cloverGetroffen: -> clover_irrgarten}
~ cloverGetroffen = true
{kaufGesehen and nadelDesertSprings < 1:Ich bin Clover. Den Irrgarten im Mais hab ich selbst geschnitten. Jetzt ist geerntet, aber die Gänge siehst du noch in den Stoppeln.|Ich bin Clover. Den Irrgarten im Mais hab ich selbst geschnitten, wie jedes Jahr.} #sprecher:clover #stimmung:laechelt
-> clover_irrgarten

=== clover_irrgarten ===
{irrgartenBestanden: -> END}
{kaufGesehen and nadelDesertSprings < 1:Zu jeder Kreuzung hab ich die Stellung aufgehoben. Wer das Matt findet, weiß den Weg.|An jeder Kreuzung hängt eine Stellung. Wer das Matt findet, weiß den Weg.} #sprecher:clover #stimmung:laechelt
Traust du dich? #sprecher:clover #stimmung:laechelt
+ [{kaufGesehen and nadelDesertSprings < 1:Ja, rein in die Stoppeln.|Ja, rein in den Mais.}]
    ~ beginneAufgaben("kuerbishof.irrgarten")
    -> END
+ [Nicht jetzt.]
    {kaufGesehen and nadelDesertSprings < 1:Die Stoppeln laufen nicht weg.|Der Mais läuft nicht weg.} #sprecher:clover #stimmung:laechelt
    -> END

=== oma_miller ===
{omaGetroffen:
    Früher kamen zum Herbstfest die Leute mit Pferdewagen. Heute mit dem Auto. #sprecher:omaMiller #stimmung:laechelt
    Der Kuchen ist derselbe. #sprecher:omaMiller #stimmung:laechelt
    -> END
}
~ omaGetroffen = true
Kuchen, Kürbisse, Apfelsaft. Und wer stehen bleibt, bekommt eine Geschichte gratis. #sprecher:omaMiller #stimmung:laechelt
-> END

=== irrgarten ===
{kaufGesehen and nadelDesertSprings < 1:Ein Schild am Stoppelfeld:|Ein Schild am Maisfeld:} „Clovers Irrgarten – Eingang. Ausgang auf eigene Gefahr.“ #sprecher:erzaehler
-> END

=== vogelscheuche ===
Die Vogelscheuche trägt Zylinder und eine karierte Weste. Auf dem Hof heißt sie Morphy. Die Krähen sitzen lieber nebenan im Kürbisfeld. #sprecher:erzaehler
-> END

=== kuerbiswaage ===
{waageGeraten:
    Die Waage am Hofladen ist frei. Die blaue Schleife hängt jetzt bei dir. #sprecher:erzaehler
    -> END
}
Drei Kürbisse liegen neben der Waage. Welcher ist am schwersten? #sprecher:omaMiller #stimmung:laechelt
Wer richtig rät, bekommt eine Schleife. #sprecher:omaMiller #stimmung:laechelt
+ [Der große, helle.]
    Groß ist nicht schwer. Der ist innen fast hohl. #sprecher:omaMiller #stimmung:laechelt
    Versuch es nächstes Mal wieder. #sprecher:omaMiller #stimmung:laechelt
    -> END
+ [Der kleine, dunkle.]
    ~ waageGeraten = true
    Richtig! Klein, aber dicht. #sprecher:omaMiller #stimmung:laechelt
    Wie ein Bauer kurz vor der Umwandlung. #sprecher:omaMiller #stimmung:laechelt
    ~ gibFund("kuerbisschleife")
    -> END
+ [Der längliche.]
    Der sieht nur schwer aus. Versuch es nächstes Mal wieder. #sprecher:omaMiller #stimmung:laechelt
    -> END
// <<< Runde 6 (mittel-4)
