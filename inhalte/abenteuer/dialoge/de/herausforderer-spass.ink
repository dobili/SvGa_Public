// Herausforderer, Spaß-Bots: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 8 und 9, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots
// Kiki, Onkel Otto, Tante Hilde, Bodo.
// Aufbau je Bot wie in herausforderer-1.ink: beim ersten Treffen Erzählzeile und Vorstellung
// (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann das Angebot.
// Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das Ergebnis
// noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und `siegeHerausforderer…`
// (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): `einschaetzung` und `einschaetzungGrob`
// setzt die App beim Ansprechen; Ambrose spricht nur, wenn er da ist (`ambroseFehlt`) und nennt
// {held} hier nicht beim Namen. Die Zeilen nennen keine Uhrzeit und keine Möbel (Ortstreue).

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
// Aus maple-falls-dachboden.ink, port-delacroix-turnhalle.ink, weg-delacroix-desert.ink und
// capital-arena-aussen.ink: Wann Ambrose da ist. Hier nur gelesen.
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
VAR abschiedGesehen = false
// Die App setzt beim Ansprechen eines Bots (regeln/herausforderer.ts, herausfordererVariablen).
VAR einschaetzung = "ebenbuertig"
VAR einschaetzungGrob = "gleich"
// Ambroses Gespür (Wunsch des Autors, 3.12.2026): Beim ersten Bot, bei dem Ambrose da ist, sagt er
// einmal, woher seine Einschätzung kommt (Ende jedes *_rat). Gilt für alle herausforderer-*.ink.
VAR ambroseGespuerErklaert = false
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotKiki = false
VAR spieltBotKiki = false
VAR ausgangHerausfordererKiki = ""
VAR siegeHerausfordererKiki = 0
VAR partienHerausfordererKiki = 0
VAR remisHerausfordererKiki = 0
VAR getroffenBotOnkelOtto = false
VAR spieltBotOnkelOtto = false
VAR ausgangHerausfordererOnkelOtto = ""
VAR siegeHerausfordererOnkelOtto = 0
VAR partienHerausfordererOnkelOtto = 0
VAR remisHerausfordererOnkelOtto = 0
VAR getroffenBotTanteHilde = false
VAR spieltBotTanteHilde = false
VAR ausgangHerausfordererTanteHilde = ""
VAR siegeHerausfordererTanteHilde = 0
VAR partienHerausfordererTanteHilde = 0
VAR remisHerausfordererTanteHilde = 0
VAR getroffenBotBodo = false
VAR spieltBotBodo = false
VAR ausgangHerausfordererBodo = ""
VAR siegeHerausfordererBodo = 0
VAR partienHerausfordererBodo = 0
VAR remisHerausfordererBodo = 0
VAR endeHerausfordererBodo = ""

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Kiki

=== bot_kiki ===
{
- spieltBotKiki: -> bot_kiki_nachher
- not getroffenBotKiki: -> bot_kiki_erst
- else: -> bot_kiki_wieder
}

=== bot_kiki_erst ===
~ getroffenBotKiki = true
Ein Mädchen mit Zuckerwatte im Haar hüpft auf und ab. #sprecher:erzaehler
Ich bin Kiki! Nein, nicht die Kiki mit dem Stream. Die andere. Die ohne Ringlicht. #sprecher:botKiki #stimmung:laechelt
Alle fragen, ob ich berühmt bin. Ich sag dann: Noch nicht! #sprecher:botKiki #stimmung:laechelt
Beim Schach ziehe ich einfach irgendwas. Onkel Otto sagt, das ist wie ein Los: Manchmal gewinnt man. #sprecher:botKiki #stimmung:laechelt
-> bot_kiki_rat ->
-> bot_kiki_angebot

=== bot_kiki_wieder ===
Noch ein Los? Äh, eine Partie? #sprecher:botKiki #stimmung:laechelt
{siegeHerausfordererKiki == 0: -> bot_kiki_rat ->}
-> bot_kiki_angebot

=== bot_kiki_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie zieht, wie man Lose zieht: blind und fröhlich. Pass auf deine Figuren auf, der Rest kommt von selbst. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Kind am Losstand, das jeden Zug aus dem Eimer fischt. Bleib wach, manchmal zieht sie den Hauptgewinn. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie zieht wild, aber heute ist das Glück auf ihrer Seite. Halte deine Figuren beisammen. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_kiki_angebot ===
+ [„Spielen wir.“]
    -> bot_kiki_partie
+ [„Nicht jetzt.“]
    Dann zieh ich eben ein Los! #sprecher:botKiki #stimmung:neutral
    -> END

=== bot_kiki_partie ===
~ spieltBotKiki = true
~ ausgangHerausfordererKiki = ""
~ beginnePartie("herausforderer.kiki")
-> END

=== bot_kiki_nachher ===
~ spieltBotKiki = false
{
- ausgangHerausfordererKiki == "sieg":
    {
    - siegeHerausfordererKiki >= 3:
        Du hast immer den Hauptgewinn. Bist du berühmt? #sprecher:botKiki #stimmung:laechelt
    - siegeHerausfordererKiki == 2:
        Schon wieder eine Niete! Die Lose sind heute schlecht. #sprecher:botKiki #stimmung:ueberrascht
    - else:
        Niete! Na gut, beim nächsten Mal. #sprecher:botKiki #stimmung:ueberrascht
    }
- ausgangHerausfordererKiki == "niederlage":
    {
    - partienHerausfordererKiki >= siegeHerausfordererKiki + remisHerausfordererKiki + 2:
        Schon wieder Hauptgewinn! Das gibt's doch nicht! #sprecher:botKiki #stimmung:lacht
    - else:
        Hauptgewinn! Ich hab gewonnen! #sprecher:botKiki #stimmung:lacht
    }
- ausgangHerausfordererKiki == "remis":
    {remisHerausfordererKiki >= 2:Noch mal unentschieden! Remis! Ist das ein Trostpreis?|Remis! Ist das ein Trostpreis?} #sprecher:botKiki #stimmung:laechelt
- else:
    Dann zieh ich eben ein Los! #sprecher:botKiki #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_kiki_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Onkel Otto

=== bot_onkel_otto ===
{
- spieltBotOnkelOtto: -> bot_onkel_otto_nachher
- not getroffenBotOnkelOtto: -> bot_onkel_otto_erst
- else: -> bot_onkel_otto_wieder
}

=== bot_onkel_otto_erst ===
~ getroffenBotOnkelOtto = true
Ein Mann im hellgrünen Hemd, die Finger rosa von Zuckerwatte, lacht laut über einen Witz, den nur er gehört hat. #sprecher:erzaehler
Onkel Otto, so nennen mich hier alle, nicht nur Kiki und Bodo. Zuckerwatte gefällig? #sprecher:botOnkelOtto #stimmung:laechelt
Beim Schach nehme ich, was ich kriegen kann. Und wenn nichts zu nehmen ist, zieh ich irgendwas. Hauptsache, es dreht sich. #sprecher:botOnkelOtto #stimmung:laechelt
Meine Hilde sagt, ich spiele, wie ich Zuckerwatte mache: viel Luft, wenig drin. #sprecher:botOnkelOtto #stimmung:laechelt
-> bot_onkel_otto_rat ->
-> bot_onkel_otto_angebot

=== bot_onkel_otto_wieder ===
Ah, mein Lieblingskunde! Noch eine Runde? #sprecher:botOnkelOtto #stimmung:laechelt
{siegeHerausfordererOnkelOtto == 0: -> bot_onkel_otto_rat ->}
-> bot_onkel_otto_angebot

=== bot_onkel_otto_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er schnappt nach allem wie ein Kind nach Süßem. Biete ihm nichts Ungedecktes an. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Zuckerbäcker am Brett: Er nimmt alles, was süß aussieht. Und manchmal greift er blind daneben. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er nascht dir die Figuren weg, eine nach der anderen. Halte sie heute fester. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_onkel_otto_angebot ===
+ [„Spielen wir.“]
    -> bot_onkel_otto_partie
+ [„Nicht jetzt.“]
    Dann eben Zuckerwatte. #sprecher:botOnkelOtto #stimmung:neutral
    -> END

=== bot_onkel_otto_partie ===
~ spieltBotOnkelOtto = true
~ ausgangHerausfordererOnkelOtto = ""
~ beginnePartie("herausforderer.onkelOtto")
-> END

=== bot_onkel_otto_nachher ===
~ spieltBotOnkelOtto = false
{
- ausgangHerausfordererOnkelOtto == "sieg":
    {
    - siegeHerausfordererOnkelOtto >= 3:
        Hilde sagt, ich soll mehr Zucker reintun. Beim Schach, meint sie. #sprecher:botOnkelOtto #stimmung:laechelt
    - siegeHerausfordererOnkelOtto == 2:
        Schon wieder ausverkauft! Du bist mein bester Kunde. #sprecher:botOnkelOtto #stimmung:ueberrascht
    - else:
        Ausverkauft! Na, war trotzdem lecker. #sprecher:botOnkelOtto #stimmung:ueberrascht
    }
- ausgangHerausfordererOnkelOtto == "niederlage":
    {
    - partienHerausfordererOnkelOtto >= siegeHerausfordererOnkelOtto + remisHerausfordererOnkelOtto + 2:
        Schon wieder alles eingesackt! Heute dreht sich alles! #sprecher:botOnkelOtto #stimmung:lacht
    - else:
        Alles eingesackt, was herumlag. Wie am Stand! #sprecher:botOnkelOtto #stimmung:lacht
    }
- ausgangHerausfordererOnkelOtto == "remis":
    {remisHerausfordererOnkelOtto >= 2:Schon wieder remis. Eine halbe Portion für jeden.|Remis. Eine halbe Portion für jeden.} #sprecher:botOnkelOtto #stimmung:laechelt
- else:
    Dann eben Zuckerwatte. #sprecher:botOnkelOtto #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_onkel_otto_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Tante Hilde

=== bot_tante_hilde ===
{
- spieltBotTanteHilde: -> bot_tante_hilde_nachher
- not getroffenBotTanteHilde: -> bot_tante_hilde_erst
- else: -> bot_tante_hilde_wieder
}

=== bot_tante_hilde_erst ===
~ getroffenBotTanteHilde = true
Eine ältere Frau im gelb-weiß karierten Kleid lächelt freundlich. #sprecher:erzaehler
Tante Hilde. Mein Otto macht die Zuckerwatte, ich passe auf, dass keiner zu viele Dosen umwirft. #sprecher:botTanteHilde #stimmung:laechelt
Beim Schach bin ich vorsichtig. Erst gut aufpassen, dann noch mal aufpassen, und dann zieh ich doch irgendwas Verrücktes. Weiß selbst nicht, warum. #sprecher:botTanteHilde #stimmung:laechelt
Kiki und Bodo, unsere Nichte und unser Neffe, spielen noch wilder als ich. #sprecher:botTanteHilde #stimmung:laechelt
-> bot_tante_hilde_rat ->
-> bot_tante_hilde_angebot

=== bot_tante_hilde_wieder ===
Na, noch einmal? Ich pass diesmal auch gut auf. #sprecher:botTanteHilde #stimmung:laechelt
{siegeHerausfordererTanteHilde == 0: -> bot_tante_hilde_rat ->}
-> bot_tante_hilde_angebot

=== bot_tante_hilde_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie passt auf und vergisst dann, worauf. Warte geduldig, ihre Fehler kommen von allein. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine vorsichtige Dame mit einem Würfel in der Tasche. Spiel solide; irgendwann rollt der Würfel gegen sie. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Heute rollt ihr Würfel öfter richtig, als dir lieb ist. Pass gut auf. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_tante_hilde_angebot ===
+ [„Spielen wir.“]
    -> bot_tante_hilde_partie
+ [„Nicht jetzt.“]
    Dann pass ich weiter auf die Dosen auf. #sprecher:botTanteHilde #stimmung:neutral
    -> END

=== bot_tante_hilde_partie ===
~ spieltBotTanteHilde = true
~ ausgangHerausfordererTanteHilde = ""
~ beginnePartie("herausforderer.tanteHilde")
-> END

=== bot_tante_hilde_nachher ===
~ spieltBotTanteHilde = false
{
- ausgangHerausfordererTanteHilde == "sieg":
    {
    - siegeHerausfordererTanteHilde >= 3:
        Du passt besser auf als ich. Pass doch mal auf die Dosen auf. #sprecher:botTanteHilde #stimmung:laechelt
    - siegeHerausfordererTanteHilde == 2:
        Ach je, schon wieder nicht aufgepasst. #sprecher:botTanteHilde #stimmung:ueberrascht
    - else:
        Ach je, da hab ich mal wieder nicht aufgepasst. #sprecher:botTanteHilde #stimmung:ueberrascht
    }
- ausgangHerausfordererTanteHilde == "niederlage":
    {
    - partienHerausfordererTanteHilde >= siegeHerausfordererTanteHilde + remisHerausfordererTanteHilde + 2:
        Schon wieder gewonnen! Und ich weiß immer noch nicht, wie. #sprecher:botTanteHilde #stimmung:lacht
    - else:
        Gewonnen! Und ich weiß nicht mal, wie. #sprecher:botTanteHilde #stimmung:lacht
    }
- ausgangHerausfordererTanteHilde == "remis":
    {remisHerausfordererTanteHilde >= 2:Schon wieder remis. Wie schön, keiner muss traurig sein.|Remis. Wie schön, keiner muss traurig sein.} #sprecher:botTanteHilde #stimmung:laechelt
- else:
    Dann pass ich weiter auf die Dosen auf. #sprecher:botTanteHilde #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_tante_hilde_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Bodo

=== bot_bodo ===
{
- spieltBotBodo: -> bot_bodo_nachher
- not getroffenBotBodo: -> bot_bodo_erst
- else: -> bot_bodo_wieder
}

=== bot_bodo_erst ===
~ getroffenBotBodo = true
Ein großer Kerl im gelben T-Shirt pfeift die Musik von der Bühne mit. #sprecher:erzaehler
Bodo! Ich wär lieber beim Autoscooter, aber den gibt's hier nicht. Also das Karussell. Viel zu langsam. #sprecher:botBodo #stimmung:laechelt
Beim Schach heißt es: Vollgas auf den König! Und wenn mir nichts einfällt, rumms, irgendein Zug. #sprecher:botBodo #stimmung:laechelt
Tante Hilde sagt, ich hab das Tempo von Onkel Otto geerbt. Und Kiki das Glück. #sprecher:botBodo #stimmung:laechelt
-> bot_bodo_rat ->
-> bot_bodo_angebot

=== bot_bodo_wieder ===
Noch eine Runde? Diesmal schneller! #sprecher:botBodo #stimmung:laechelt
{siegeHerausfordererBodo == 0: -> bot_bodo_rat ->}
-> bot_bodo_angebot

=== bot_bodo_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er greift an wie ein Bock, der durch den Zaun will, mal hier, mal da. Bleib ruhig, der Zaun hält. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Raufbold vom Rummelplatz, wie zu meiner Zeit. Er stürmt und zieht dann blind daneben. Halte deinen König geschützt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rumpelt drauflos, und heute trifft er oft. Bau erst deinen Schutz, dann sehen wir weiter. #sprecher:ambrose #stimmung:nachdenklich
}
{
- einschaetzung == "leicht":
    {~Wenn du wach bleibst, ist das ein Spaziergang am Ufer.|Gewiss, das schaffst du. Nur nicht leichtsinnig werden.|Das sollte gehen. Unterschätz es trotzdem nicht, Hochmut kommt vor dem Matt.|Hier bist du stärker. Spiel trotzdem jeden Zug, als wär's der letzte.|Das ist zu schaffen. Zähl trotzdem, bevor du schlägst.|Ein freundlicher Gegner für heute. Freundlich heißt nicht harmlos.|Du bist im Vorteil. Verschenk ihn nicht in den ersten zehn Zügen.|Gut machbar. Nimm dir trotzdem Zeit, die hast du.} #sprecher:ambrose #stimmung:laechelt
- einschaetzung == "sehrSchwer":
    {~Heute ist das eine Nummer zu groß für dich, ein Ruderboot neben einem Raddampfer. Mit ein paar guten Karten in der Hand ist es trotzdem zu schaffen.|Das wird eine Lehrstunde, keine Partie. Spiel deine Karten aus, oder komm wieder, wenn du gewachsen bist.|Der Gegner ist stärker als du, das sage ich dir lieber vorher. Aber Stärkere verlieren auch, wenn sie dich unterschätzen.|Steil bergauf, mein Kind. Nimm Karten mit, und schau, wie weit du kommst.|Ich an deiner Stelle würde vorsichtig spielen und viel lernen. Gewinnen ist schwer, aber nicht verboten.} #sprecher:ambrose #stimmung:nachdenklich
- einschaetzung == "aussichtslos":
    {~Ehrlich gesagt: Das ist heute noch eine Nummer zu groß für dich. Komm wieder, wenn du gewachsen bist, oder wirf alle Karten in die Waagschale.|Herrje. Gegen diesen Gegner wärst du heute eine Kerze im Sturm. Heb dir die Partie für später auf, oder setz jede Karte ein, die du hast.|Das ist ein Berg ohne Weg, jedenfalls heute. Wenn du willst, versuch es. Aber nimm jede Karte mit.|Weit über dir. Ich halte dich nicht ab, nur sag hinterher nicht, ich hätte dich nicht gewarnt.} #sprecher:ambrose #stimmung:nachdenklich
}
// Woher die Einschätzung kommt, einmal je Spielstand (Wunsch des Autors, 3.12.2026): der Blick des
// Meisters und das Gehör des Geistes, ohne Zahlen. Je Bot eine Abschrift (Stitch `gespuer`), kein
// gemeinsamer Tunnel: Die Prüfwerkzeuge kennen keinen Aufrufstapel (inkfluss.py).
{not ambroseGespuerErklaert: -> gespuer}
->->

= gespuer
~ ambroseGespuerErklaert = true
* [Woher weißt du das? #gedanke]
- Ich habe ein Leben lang Gegner gelesen: wie sie eine Figur halten, was sie erzählen und was sie auslassen. #sprecher:ambrose #stimmung:nachdenklich
Und seit ich tot bin, höre ich mehr. Unter starken Händen summt das Brett tiefer, als Lebende es hören. #sprecher:ambrose #stimmung:nachdenklich
Zahlen höre ich keine, nur ob es leicht wird oder schwer. Mein Ohr hat sich darin selten geirrt. #sprecher:ambrose #stimmung:laechelt
->->

=== bot_bodo_angebot ===
+ [„Spielen wir.“]
    -> bot_bodo_partie
+ [„Nicht jetzt.“]
    Dann eben nicht. Brumm, brumm. #sprecher:botBodo #stimmung:neutral
    -> END

=== bot_bodo_partie ===
~ spieltBotBodo = true
~ ausgangHerausfordererBodo = ""
~ beginnePartie("herausforderer.bodo")
-> END

=== bot_bodo_nachher ===
~ spieltBotBodo = false
{
- ausgangHerausfordererBodo == "sieg":
    {
    - siegeHerausfordererBodo >= 3:
        Du fährst besser als ich. Wie auf dem Autoscooter. #sprecher:botBodo #stimmung:laechelt
    - siegeHerausfordererBodo == 2:
        Schon wieder Totalschaden! Noch mal! #sprecher:botBodo #stimmung:ueberrascht
    - else:
        Rumms, Totalschaden! Nochmal? #sprecher:botBodo #stimmung:ueberrascht
    }
- ausgangHerausfordererBodo == "niederlage":
    {
    - partienHerausfordererBodo >= siegeHerausfordererBodo + remisHerausfordererBodo + 2:
        {endeHerausfordererBodo == "matt":Schon wieder Vollgas und Matt! Brumm!|Schon wieder Vollgas und gewonnen! Brumm!} #sprecher:botBodo #stimmung:lacht
    - else:
        {endeHerausfordererBodo == "matt":Vollgas und Matt! So geht das!|Vollgas und gewonnen! So geht das!} #sprecher:botBodo #stimmung:lacht
    }
- ausgangHerausfordererBodo == "remis":
    {remisHerausfordererBodo >= 2:Noch mal unentschieden! Remis? Langweilig. Wie das Karussell.|Remis? Langweilig. Wie das Karussell.} #sprecher:botBodo #stimmung:laechelt
- else:
    Dann eben nicht. Brumm, brumm. #sprecher:botBodo #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_bodo_partie
+ [„Gleich.“]
    -> END
