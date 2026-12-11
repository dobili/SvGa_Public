// Nebenort N4 Pelikaninsel (Akt 3, Winterwind): Delphine, Old Pete, Coral; Pelikan Bishop bleibt Belebung.
// Nebenquests pelikaninsel.netze (klein, Aufgabenrunde) und pelikaninsel.leuchtfeuer (klein, Batterie
// aus Silicon Bay; die Quelle der Batterie liegt in Silicon Bay bei mittel-3). Watt mit Gummistiefeln.

// >>> Runde 6 (mittel-4)
VAR finchFiguren = 0
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR hatGummistiefel = false
VAR hatBatterie = false
VAR delphineGetroffen = false
VAR peteGetroffen = false
VAR netzeBestanden = false
VAR coralGetroffen = false
VAR muschelGeschenkt = false
VAR leuchtfeuerAuftrag = false
VAR leuchtfeuerAn = false
VAR gefundenFinchBauerH = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR finchBauerHGezaehlt = false

=== delphine ===
{delphineGetroffen:
    The wind's turning. The ferry will be late tomorrow. #sprecher:delphine #stimmung:nachdenklich
    -> END
}
~ delphineGetroffen = true
{leuchtfeuerAuftrag:I'm Delphine, by the way.|Delphine.} I've fished here since I could walk. #sprecher:delphine #stimmung:laechelt
There's no signal, the internet doesn't make it across the water. We don't miss a thing. #sprecher:delphine #stimmung:laechelt
-> END

=== old_pete ===
{netzeBestanden:
    The net holds again. I put the driftwood rook on the rack for you. #sprecher:oldPete #stimmung:laechelt
    -> END
}
{peteGetroffen: -> old_pete_netze}
~ peteGetroffen = true
An old man stands at the net rack, tying knots. #sprecher:erzaehler
One mesh tears, and the whole net is open. Same in chess. #sprecher:oldPete #stimmung:nachdenklich
-> old_pete_netze

=== old_pete_netze ===
{netzeBestanden: -> END}
Help me look: where's the hole? Which piece is hanging? #sprecher:oldPete #stimmung:laechelt
+ [“I'll help you look.”]
    ~ beginneAufgaben("pelikaninsel.netze")
    -> END
+ [“Not now.”]
    The net can wait. The fish won't. #sprecher:oldPete #stimmung:laechelt
    -> END

=== netze ===
{netzeBestanden:
    The net is mended. Old Pete has laid a little driftwood rook beside it. #sprecher:erzaehler
    ~ gibFund("treibholzTurm")
    -> END
}
Nets hang on the rack to dry. One has a hole in it the size of a fist. #sprecher:erzaehler
-> END

=== coral ===
{coralGetroffen and muschelGeschenkt:
    I've got seventeen shells already. The eighteenth is a queen, and she's hiding. #sprecher:coral #stimmung:laechelt
    -> END
}
~ coralGetroffen = true
{
- hatGummistiefel:
    ~ muschelGeschenkt = true
    With boots you can get out on the mudflats! Here, the shell with the hole. #sprecher:coral #stimmung:ueberrascht
    You can see exactly one square through it. #sprecher:coral #stimmung:ueberrascht
    ~ gibFund("muschelCoral")
- else:
    Come out on the mudflats! But without rubber boots you'll get stuck. #sprecher:coral #stimmung:laechelt
}
-> END

=== watt ===
{
- hatGummistiefel:
    In the rubber boots you make it through the mud. It squelches with every step. #sprecher:erzaehler
- else:
    The mud is deep and cold. Without rubber boots you sink in up to your ankles. #sprecher:erzaehler
}
-> END

=== leuchtfeuer ===
{
- leuchtfeuerAn:
    The beacon is blinking over the bay again. The pelicans are watching it. #sprecher:erzaehler
    -> END
- leuchtfeuerAuftrag and hatBatterie: -> leuchtfeuer_einsetzen
- leuchtfeuerAuftrag:
    Without a battery the beacon stays dark. Delphine says there's one over in Silicon Bay. #sprecher:erzaehler
    -> END
}
-> leuchtfeuer_auftrag

=== leuchtfeuer_auftrag ===
~ leuchtfeuerAuftrag = true
The beacon on the rocky point is dark. The battery is missing from the box. #sprecher:erzaehler
It's been out since the autumn storm. You can only get the battery over in Silicon Bay. #sprecher:delphine #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): Delphine bittet darum, die Fischerkasse zahlt (Münzen der Quest).
In a winter wind the fishermen otherwise come home in the dark. Will you bring one? Whoever gets it going again gets the fishermen's kitty, it's in the box under the light. #sprecher:delphine #stimmung:nachdenklich
-> END

=== leuchtfeuer_einsetzen ===
{
- hatBatterie:
    ~ leuchtfeuerAn = true
    You put the battery in. The beacon flickers, then blinks out over the bay. #sprecher:erzaehler
    At the bottom of the box lies the pouch with the fishermen's kitty, just as Delphine said. #sprecher:erzaehler
- else:
    Without a battery the beacon stays dark. #sprecher:erzaehler
}
-> END

=== finch_bauer_h ===
{finchBauerHGezaehlt:
    Under the finch sign there's only sand now. #sprecher:erzaehler
    -> END
}
A little tin finch hangs from a post. Below it, stuck in the sand, is a white boxwood pawn. #sprecher:erzaehler
~ finchBauerHGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerH")
-> END
// <<< Runde 6 (mittel-4)
