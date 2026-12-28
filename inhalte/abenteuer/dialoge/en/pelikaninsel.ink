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
// Tagesablauf mit Leben (16.12.2026): Die App setzt beim Ansprechen amplatz und tageszeit (regeln/ortstreue.ts).
VAR amplatz = true
VAR tageszeit = "tag"
VAR gefundenFinchBauerH = false
// Zähl-Merker der Sammelstücke (Chaos-Prüfung, 14.11.2026): gesetzt erst zusammen mit dem
// Zähler und dem Fund, damit Abbrechen oder Neuladen kein Stück verliert.
VAR finchBauerHGezaehlt = false

=== delphine ===
{not amplatz: -> delphine_unterwegs}
{delphineGetroffen:
    The wind's turning. The ferry will be late tomorrow. #sprecher:delphine #stimmung:nachdenklich
    -> END
}
~ delphineGetroffen = true
{leuchtfeuerAuftrag:I'm Delphine, by the way.|Delphine.} I've fished here since I could walk. #sprecher:delphine #stimmung:laechelt
There's no signal, the internet doesn't make it across the water. We don't miss a thing. #sprecher:delphine #stimmung:laechelt
-> END

=== old_pete ===
{not amplatz: -> old_pete_unterwegs}
{netzeBestanden:
    The net holds again. I tucked the driftwood rook into the mesh for you. #sprecher:oldPete #stimmung:laechelt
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
    The net is mended. Tucked into the mesh is a little driftwood rook, for you. #sprecher:erzaehler
    ~ gibFund("treibholzTurm")
    -> END
}
Nets hang on the rack to dry. One has a hole in it the size of a fist. #sprecher:erzaehler
-> END

=== coral ===
{not amplatz: -> coral_unterwegs}
{coralGetroffen and muschelGeschenkt:
    I've got twenty-four shells already. Eight more and I'll have a whole chess set. #sprecher:coral #stimmung:laechelt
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
The beacon is dark. The battery is missing from the box. #sprecher:erzaehler
It's been out since the autumn storm. You can only get the battery over in Silicon Bay. #sprecher:delphine #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): Delphine bittet darum, die Fischerkasse zahlt (Münzen der Quest).
When the winter wind blows, the fishermen have to come home in the dark. Will you bring one? Whoever gets it going again gets the fishermen's reward money; it's in the box under the light. #sprecher:delphine #stimmung:nachdenklich
-> END

=== leuchtfeuer_einsetzen ===
{
- hatBatterie:
    ~ leuchtfeuerAn = true
    You put the battery in. The beacon flickers, then blinks out over the bay. #sprecher:erzaehler
    At the bottom of the box lies the pouch with the fishermen's reward money, just as Delphine said. #sprecher:erzaehler
- else:
    Without a battery the beacon stays dark. #sprecher:erzaehler
}
-> END

=== finch_bauer_h ===
{finchBauerHGezaehlt:
    Under the finch sign there's only the empty gap now. #sprecher:erzaehler
    -> END
}
A little tin finch hangs from a post. Below it, stuck in a gap between the planks, is a white boxwood pawn. #sprecher:erzaehler
~ finchBauerHGezaehlt = true
~ finchFiguren = finchFiguren + 1
~ gibFund("finchBauerH")
-> END
// <<< Runde 6 (mittel-4)

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== delphine_unterwegs ===
{
- tageszeit == "tag":
    {delphineGetroffen:Delphine|A woman in oilskins} is standing by the barrels, eating smoked fish out of her hand. #sprecher:erzaehler
    Lunch. This morning's fish. I'll be back at the water in a minute. #sprecher:delphine #stimmung:laechelt
- else:
    {delphineGetroffen:Delphine|A woman in oilskins} is standing by the stove in the stilt house, mending a net draped over her arm. #sprecher:erzaehler
    In the evening the net comes indoors. The wind out there doesn't need me. #sprecher:delphine #stimmung:nachdenklich
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== old_pete_unterwegs ===
{
- tageszeit == "morgen":
    {peteGetroffen:Old Pete|An old man in a knit cap} is standing by the bollard, looking across at the ferry. #sprecher:erzaehler
    First see who's coming. Then the nets. #sprecher:oldPete #stimmung:laechelt
- tageszeit == "tag":
    {peteGetroffen:Old Pete|An old man in a knit cap} is standing by the barrels, peeling an apple with his pocketknife. #sprecher:erzaehler
    Lunch. At one I'm back at the nets.{not netzeBestanden: Come by, four eyes find the hole faster.} #sprecher:oldPete #stimmung:laechelt
- tageszeit == "abend":
    {peteGetroffen:Old Pete|An old man in a knit cap} is standing at the beacon, looking out over the water. #sprecher:erzaehler
    In the evening I count the boats coming home. All of them today. #sprecher:oldPete #stimmung:laechelt
    {not netzeBestanden: From nine tomorrow I'll be looking for the hole in the big net. Four eyes find it faster. #sprecher:oldPete #stimmung:nachdenklich}
- else:
    {peteGetroffen:Old Pete|An old man in a knit cap} is standing at the round table in the stilt house, shuffling a deck of cards. #sprecher:erzaehler
    At night I play cards against myself. I always lose by a hair. #sprecher:oldPete #stimmung:lacht
    {not netzeBestanden: From nine tomorrow I'll be looking for the hole in the big net. Four eyes find it faster. #sprecher:oldPete #stimmung:nachdenklich}
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== coral_unterwegs ===
{
- tageszeit == "tag":
    {coralGetroffen:Coral|A girl with wet knees} is standing by the barrels, eating a sandwich, sand on her fingers. #sprecher:erzaehler
    Lunch break. The shells won't run away. Hardly ever. #sprecher:coral #stimmung:laechelt
- else:
    {coralGetroffen:Coral|A girl with wet knees} is standing in the stilt house, laying shells out in a row on the floor. #sprecher:erzaehler
    In the evening I sort. Tomorrow morning I'm back on the mudflats. #sprecher:coral #stimmung:laechelt
}
-> END
