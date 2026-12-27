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
    Der Wind dreht. Morgen kommt die Fähre später. #sprecher:delphine #stimmung:nachdenklich
    -> END
}
~ delphineGetroffen = true
{leuchtfeuerAuftrag:Ich bin übrigens Delphine.|Delphine.} Ich fische hier, seit ich laufen kann. #sprecher:delphine #stimmung:laechelt
Empfang gibt es keinen, das Internet kommt nicht über das Wasser. Uns fehlt nichts. #sprecher:delphine #stimmung:laechelt
-> END

=== old_pete ===
{not amplatz: -> old_pete_unterwegs}
{netzeBestanden:
    Das Netz hält wieder. Den Turm aus Treibholz hab ich dir in die Maschen gesteckt. #sprecher:oldPete #stimmung:laechelt
    -> END
}
{peteGetroffen: -> old_pete_netze}
~ peteGetroffen = true
Ein alter Mann steht am Netzgestell und knotet. #sprecher:erzaehler
Eine Masche reißt, und das ganze Netz ist offen. Beim Schach genauso. #sprecher:oldPete #stimmung:nachdenklich
-> old_pete_netze

=== old_pete_netze ===
{netzeBestanden: -> END}
Hilf mir suchen: Wo ist das Loch? Welche Figur hängt? #sprecher:oldPete #stimmung:laechelt
+ [„Ich suche mit.“]
    ~ beginneAufgaben("pelikaninsel.netze")
    -> END
+ [„Nicht jetzt.“]
    Das Netz wartet. Die Fische nicht. #sprecher:oldPete #stimmung:laechelt
    -> END

=== netze ===
{netzeBestanden:
    Das Netz ist geflickt. Zwischen den Maschen steckt ein kleiner Turm aus Treibholz, für dich. #sprecher:erzaehler
    ~ gibFund("treibholzTurm")
    -> END
}
Netze hängen zum Trocknen am Gestell. In einem ist ein Loch, groß wie eine Faust. #sprecher:erzaehler
-> END

=== coral ===
{not amplatz: -> coral_unterwegs}
{coralGetroffen and muschelGeschenkt:
    Ich hab schon vierundzwanzig Muscheln. Noch acht, dann hab ich ein ganzes Schachspiel. #sprecher:coral #stimmung:laechelt
    -> END
}
~ coralGetroffen = true
{
- hatGummistiefel:
    ~ muschelGeschenkt = true
    Mit Stiefeln kommst du ja ins Watt! Hier, die Muschel mit dem Loch. #sprecher:coral #stimmung:ueberrascht
    Da sieht man genau ein Feld durch. #sprecher:coral #stimmung:ueberrascht
    ~ gibFund("muschelCoral")
- else:
    Komm ins Watt! Aber ohne Gummistiefel bleibst du stecken. #sprecher:coral #stimmung:laechelt
}
-> END

=== watt ===
{
- hatGummistiefel:
    Mit den Gummistiefeln geht es durch den Schlick. Bei jedem Schritt schmatzt es. #sprecher:erzaehler
- else:
    Der Schlick ist tief und kalt. Ohne Gummistiefel versinkst du bis zu den Knöcheln. #sprecher:erzaehler
}
-> END

=== leuchtfeuer ===
{
- leuchtfeuerAn:
    Das Leuchtfeuer blinkt wieder über die Bucht. Die Pelikane schauen hin. #sprecher:erzaehler
    -> END
- leuchtfeuerAuftrag and hatBatterie: -> leuchtfeuer_einsetzen
- leuchtfeuerAuftrag:
    Ohne Batterie bleibt das Leuchtfeuer dunkel. Delphine sagt, drüben in Silicon Bay gibt es eine. #sprecher:erzaehler
    -> END
}
-> leuchtfeuer_auftrag

=== leuchtfeuer_auftrag ===
~ leuchtfeuerAuftrag = true
Das Leuchtfeuer ist dunkel. Im Kasten fehlt die Batterie. #sprecher:erzaehler
Seit dem Herbststurm ist es aus. Die Batterie gibt es nur drüben in Silicon Bay. #sprecher:delphine #stimmung:nachdenklich
// Plausibilität Nebenquests (11.12.2026): Delphine bittet darum, die Fischerkasse zahlt (Münzen der Quest).
Bei Winterwind fahren die Fischer sonst im Dunkeln heim. Bringst du eine mit? Wer es wieder anmacht, bekommt die Fischerkasse, sie liegt im Kasten unter dem Feuer. #sprecher:delphine #stimmung:nachdenklich
-> END

=== leuchtfeuer_einsetzen ===
{
- hatBatterie:
    ~ leuchtfeuerAn = true
    Du setzt die Batterie ein. Das Leuchtfeuer flackert, dann blinkt es über die Bucht. #sprecher:erzaehler
    Unten im Kasten liegt der Beutel mit der Fischerkasse, wie Delphine gesagt hat. #sprecher:erzaehler
- else:
    Ohne Batterie bleibt das Leuchtfeuer dunkel. #sprecher:erzaehler
}
-> END

=== finch_bauer_h ===
{finchBauerHGezaehlt:
    Unter dem Finkenzeichen ist nur noch die leere Ritze. #sprecher:erzaehler
    -> END
}
An einem Pfahl hängt ein kleiner Fink aus Blech. Darunter, in einer Ritze zwischen den Bohlen, steckt ein weißer Bauer aus Buchsbaum. #sprecher:erzaehler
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
    {delphineGetroffen:Delphine|Eine Frau in Ölzeug} steht bei den Fässern und isst geräucherten Fisch aus der Hand. #sprecher:erzaehler
    Mittag. Der Fisch von heute früh. Gleich bin ich wieder am Wasser. #sprecher:delphine #stimmung:laechelt
- else:
    {delphineGetroffen:Delphine|Eine Frau in Ölzeug} steht im Pfahlhaus am Ofen und flickt ein Netz, das über ihren Arm hängt. #sprecher:erzaehler
    Abends kommt das Netz in die Stube. Der Wind draußen braucht mich nicht. #sprecher:delphine #stimmung:nachdenklich
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== old_pete_unterwegs ===
{
- tageszeit == "morgen":
    {peteGetroffen:Old Pete|Ein alter Mann mit Wollmütze} steht am Poller und sieht zur Fähre hinüber. #sprecher:erzaehler
    Erst gucken, wer kommt. Dann die Netze. #sprecher:oldPete #stimmung:laechelt
- tageszeit == "tag":
    {peteGetroffen:Old Pete|Ein alter Mann mit Wollmütze} steht bei den Fässern und schält einen Apfel mit dem Taschenmesser. #sprecher:erzaehler
    Mittag. Um eins hänge ich wieder an den Netzen.{not netzeBestanden: Komm vorbei, vier Augen finden das Loch schneller.} #sprecher:oldPete #stimmung:laechelt
- tageszeit == "abend":
    {peteGetroffen:Old Pete|Ein alter Mann mit Wollmütze} steht am Leuchtfeuer und sieht aufs Wasser hinaus. #sprecher:erzaehler
    Abends zähle ich die Boote, die heimkommen. Heute alle. #sprecher:oldPete #stimmung:laechelt
    {not netzeBestanden: Morgen ab neun suche ich das Loch im großen Netz. Vier Augen finden es schneller. #sprecher:oldPete #stimmung:nachdenklich}
- else:
    {peteGetroffen:Old Pete|Ein alter Mann mit Wollmütze} steht im Pfahlhaus am runden Tisch und mischt ein Kartenspiel. #sprecher:erzaehler
    Nachts spiel ich Karten gegen mich selbst. Ich verliere immer knapp. #sprecher:oldPete #stimmung:lacht
    {not netzeBestanden: Morgen ab neun suche ich das Loch im großen Netz. Vier Augen finden es schneller. #sprecher:oldPete #stimmung:nachdenklich}
}
-> END

// Tagesablauf mit Leben (16.12.2026): Fassung je Tageszeit, passend zum Platz im Tagesablauf
// (inhalte/abenteuer/tagesablaeufe.json, Prüfung pipeline/abenteuer/ortstreue.py).
=== coral_unterwegs ===
{
- tageszeit == "tag":
    {coralGetroffen:Coral|Ein Mädchen mit nassen Knien} steht bei den Fässern und isst ein Butterbrot, Sand an den Fingern. #sprecher:erzaehler
    Mittagspause. Die Muscheln laufen nicht weg. Fast nie. #sprecher:coral #stimmung:laechelt
- else:
    {coralGetroffen:Coral|Ein Mädchen mit nassen Knien} steht im Pfahlhaus und legt Muscheln in einer Reihe auf den Boden. #sprecher:erzaehler
    Abends sortiere ich. Morgen früh geh ich wieder ins Watt. #sprecher:coral #stimmung:laechelt
}
-> END
