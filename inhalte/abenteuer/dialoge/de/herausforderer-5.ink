// Herausforderer, Gruppe 5: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 3, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 5: Nele, Lars, Jana, Frau Demir, Johanna, Marco, Katrin, Frau Romero.
// Ironwood (Pförtnerhaus, blaues und graues Stadthaus, Werkstatt, Werkhof, Museum, Kantine), Steinbruch (Bude).
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botDennis`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte, seine Familie), dann Ambroses
// Einschätzung, dann das Angebot. Nach der Partie öffnet die App denselben Knoten wieder;
// `spieltBot…` sagt, dass das Ergebnis noch nicht besprochen ist, die Hülle setzt
// `ausgangHerausforderer…` und `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…`
// füllt die Liste „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen (Story-Bibel 5.2).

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
VAR getroffenBotNele = false
VAR spieltBotNele = false
VAR ausgangHerausfordererNele = ""
VAR siegeHerausfordererNele = 0
VAR partienHerausfordererNele = 0
VAR remisHerausfordererNele = 0
VAR getroffenBotLars = false
VAR spieltBotLars = false
VAR ausgangHerausfordererLars = ""
VAR siegeHerausfordererLars = 0
VAR partienHerausfordererLars = 0
VAR remisHerausfordererLars = 0
VAR getroffenBotJana = false
VAR spieltBotJana = false
VAR ausgangHerausfordererJana = ""
VAR siegeHerausfordererJana = 0
VAR partienHerausfordererJana = 0
VAR remisHerausfordererJana = 0
VAR getroffenBotFrauDemir = false
VAR spieltBotFrauDemir = false
VAR ausgangHerausfordererFrauDemir = ""
VAR siegeHerausfordererFrauDemir = 0
VAR partienHerausfordererFrauDemir = 0
VAR remisHerausfordererFrauDemir = 0
VAR getroffenBotJohanna = false
VAR spieltBotJohanna = false
VAR ausgangHerausfordererJohanna = ""
VAR siegeHerausfordererJohanna = 0
VAR partienHerausfordererJohanna = 0
VAR remisHerausfordererJohanna = 0
VAR getroffenBotMarco = false
VAR spieltBotMarco = false
VAR ausgangHerausfordererMarco = ""
VAR siegeHerausfordererMarco = 0
VAR partienHerausfordererMarco = 0
VAR remisHerausfordererMarco = 0
VAR getroffenBotKatrin = false
VAR spieltBotKatrin = false
VAR ausgangHerausfordererKatrin = ""
VAR siegeHerausfordererKatrin = 0
VAR partienHerausfordererKatrin = 0
VAR remisHerausfordererKatrin = 0
VAR getroffenBotFrauRomero = false
VAR spieltBotFrauRomero = false
VAR ausgangHerausfordererFrauRomero = ""
VAR siegeHerausfordererFrauRomero = 0
VAR partienHerausfordererFrauRomero = 0
VAR remisHerausfordererFrauRomero = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Nele

=== bot_nele ===
{
- spieltBotNele: -> bot_nele_nachher
- not getroffenBotNele: -> bot_nele_erst
- else: -> bot_nele_wieder
}

=== bot_nele_erst ===
~ getroffenBotNele = true
{amplatz:Im Pförtnerhaus behält eine Frau die Bildschirme der Torkameras im Blick.|Eine Frau mit blonden Locken nickt dir zu.} #sprecher:erzaehler
Nele, Pförtnerin. Hier kommt keiner vorbei, den ich nicht gesehen habe. #sprecher:botNele #stimmung:nachdenklich
Am Brett stehe ich wie eine Mauer und warte auf deinen Fehler. Ich greife selten an. Aber ich verzeihe noch seltener. #sprecher:botNele #stimmung:laechelt
Frau Demir und Katrin aus dem Werk kommen manchmal auf eine Partie herein. Gegen beide halte ich die Mauer. #sprecher:botNele #stimmung:laechelt
-> bot_nele_rat ->
-> bot_nele_angebot

=== bot_nele_wieder ===
Tor zu, Brett auf. Bereit? #sprecher:botNele #stimmung:laechelt
{siegeHerausfordererNele == 0: -> bot_nele_rat ->}
-> bot_nele_angebot

=== bot_nele_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie wartet wie ein Wächter am Tor. Mach keinen Fehler, dann hat sie nichts zu tun. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Mauer, gewiss. Aber auch Mauern haben Tore. Suche ihres in Ruhe, ohne Hast. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Mauer ist hoch, und jeder Fehler wird bestraft. Spiel heute nur sichere Züge. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_nele_angebot ===
+ [„Spielen wir.“]
    -> bot_nele_partie
+ [„Nicht jetzt.“]
    Dann halte ich weiter Wache. #sprecher:botNele #stimmung:neutral
    -> END

=== bot_nele_partie ===
~ spieltBotNele = true
~ ausgangHerausfordererNele = ""
~ beginnePartie("herausforderer.nele")
-> END

=== bot_nele_nachher ===
~ spieltBotNele = false
{
- ausgangHerausfordererNele == "sieg":
    {
    - siegeHerausfordererNele >= 3:
        Dich lasse ich ab jetzt einfach durch. Am Tor und am Brett. #sprecher:botNele #stimmung:laechelt
    - siegeHerausfordererNele == 2:
        Schon wieder durch die Mauer. Ich muss neue Steine holen. #sprecher:botNele #stimmung:ueberrascht
    - else:
        Durch die Mauer. Respekt. #sprecher:botNele #stimmung:ueberrascht
    }
- ausgangHerausfordererNele == "niederlage":
    {
    - partienHerausfordererNele >= siegeHerausfordererNele + remisHerausfordererNele + 2:
        Wieder gehalten. Die Mauer ist dicker, als sie aussieht. #sprecher:botNele #stimmung:laechelt
    - else:
        Mauer gehalten. Fehler bestraft. So ist das am Tor. #sprecher:botNele #stimmung:laechelt
    }
- ausgangHerausfordererNele == "remis":
    {remisHerausfordererNele >= 2:Schon wieder remis. Keiner kommt durch.|Remis. Keiner kommt durch.} #sprecher:botNele #stimmung:laechelt
- else:
    Dann halte ich weiter Wache. #sprecher:botNele #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_nele_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Lars

=== bot_lars ===
{
- spieltBotLars: -> bot_lars_nachher
- not getroffenBotLars: -> bot_lars_erst
- else: -> bot_lars_wieder
}

=== bot_lars_erst ===
~ getroffenBotLars = true
{amplatz:Ein Mann in Arbeitsjacke klopft sich Steinstaub von den Ärmeln und nickt dir zu.|Ein Mann in Arbeitsjacke klopft sich Steinstaub von den Ärmeln und sieht zu dir herüber.} #sprecher:erzaehler
Lars, Vorarbeiter. Ich passe hier auf, dass jeder Stein dahin fällt, wo er soll. #sprecher:botLars #stimmung:laechelt
Am Brett bin ich ausgeglichen und geduldig. Ich mache keine großen Pläne und keine großen Fehler. #sprecher:botLars #stimmung:nachdenklich
Mein Zwillingsbruder Holger hat die Scheune am Kanalweg. Ich bin eine Minute älter. Das sage ich ihm jedes Mal. #sprecher:botLars #stimmung:lacht
-> bot_lars_rat ->
-> bot_lars_angebot

=== bot_lars_wieder ===
Schicht ist vorbei. Eine Partie? #sprecher:botLars #stimmung:laechelt
{siegeHerausfordererLars == 0: -> bot_lars_rat ->}
-> bot_lars_angebot

=== bot_lars_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er spielt so verlässlich wie ein Steinmetz. Spiele sauber, und er gibt dir eine Chance. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Wie sein Bruder: geduldig und ohne Tricks. Wer beide schlägt, hat viel verstanden. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er ist geduldig, und du noch zu eilig. Bau deine Stellung erst auf, dann greife an. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_lars_angebot ===
+ [„Spielen wir.“]
    -> bot_lars_partie
+ [„Nicht jetzt.“]
    Gut. Der Stein läuft nicht weg. #sprecher:botLars #stimmung:neutral
    -> END

=== bot_lars_partie ===
~ spieltBotLars = true
~ ausgangHerausfordererLars = ""
~ beginnePartie("herausforderer.lars")
-> END

=== bot_lars_nachher ===
~ spieltBotLars = false
{
- ausgangHerausfordererLars == "sieg":
    {
    - siegeHerausfordererLars >= 3:
        Na gut. Du bist besser als wir beide. Jetzt hab ich's gesagt. #sprecher:botLars #stimmung:laechelt
    - siegeHerausfordererLars == 2:
        Schon wieder geschlagen. Das erzähle ich Holger erst recht nicht. #sprecher:botLars #stimmung:ueberrascht
    - else:
        Geschlagen. Das erzähle ich Holger lieber nicht. #sprecher:botLars #stimmung:ueberrascht
    }
- ausgangHerausfordererLars == "niederlage":
    {
    - partienHerausfordererLars >= siegeHerausfordererLars + remisHerausfordererLars + 2:
        Wieder geduldig gewesen. Mehr braucht es nicht. #sprecher:botLars #stimmung:laechelt
    - else:
        Geduld. Mehr braucht es nicht. #sprecher:botLars #stimmung:laechelt
    }
- ausgangHerausfordererLars == "remis":
    {remisHerausfordererLars >= 2:Schon wieder remis. Wie gegen meinen Bruder.|Remis. Wie gegen meinen Bruder.} #sprecher:botLars #stimmung:laechelt
- else:
    Gut. Der Stein läuft nicht weg. #sprecher:botLars #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_lars_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Jana

=== bot_jana ===
{
- spieltBotJana: -> bot_jana_nachher
- not getroffenBotJana: -> bot_jana_erst
- else: -> bot_jana_wieder
}

=== bot_jana_erst ===
~ getroffenBotJana = true
{amplatz:Eine junge Frau murmelt Züge vor sich hin, als läse sie ein Gedicht.|Eine junge Frau murmelt leise Züge vor sich hin, als läse sie ein Gedicht.} #sprecher:erzaehler
Oh, Besuch. Ich bin Jana. Ich suche gerade eine elegante Lösung. #sprecher:botJana #stimmung:laechelt
Ich spiele ausgeglichen. Aber wenn ich zwischen einem nüchternen und einem schönen Zug wählen kann, nehme ich den schönen. #sprecher:botJana #stimmung:nachdenklich
Meine Schwester Johanna skatet gerade drüben in Riverton, die Plätze dort sind glatter, sagt sie. Sie lässt ihren König in der Mitte. Ich lasse meinen träumen. #sprecher:botJana #stimmung:lacht
-> bot_jana_rat ->
-> bot_jana_angebot

=== bot_jana_wieder ===
Ich habe eine neue Idee. Magst du sie prüfen? #sprecher:botJana #stimmung:laechelt
{siegeHerausfordererJana == 0: -> bot_jana_rat ->}
-> bot_jana_angebot

=== bot_jana_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie träumt von Schönheit und übersieht das Nötige. Spiel nüchtern, das ist hier die Kunst. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein schöner Zug ist nicht immer ein guter. Prüfe ihre Ideen, sie sind nicht alle richtig. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Auch ihre Träume sind stärker als deine Pläne. Lerne von ihren eleganten Zügen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_jana_angebot ===
+ [„Spielen wir.“]
    -> bot_jana_partie
+ [„Nicht jetzt.“]
    Dann träume ich noch ein bisschen. #sprecher:botJana #stimmung:neutral
    -> END

=== bot_jana_partie ===
~ spieltBotJana = true
~ ausgangHerausfordererJana = ""
~ beginnePartie("herausforderer.jana")
-> END

=== bot_jana_nachher ===
~ spieltBotJana = false
{
- ausgangHerausfordererJana == "sieg":
    {
    - siegeHerausfordererJana >= 3:
        Johanna sagt, ich soll aufhören zu träumen. Gegen dich vielleicht. #sprecher:botJana #stimmung:laechelt
    - siegeHerausfordererJana == 2:
        Schon wieder nüchtern geschlagen. Aber mein Zug war wieder schön. #sprecher:botJana #stimmung:ueberrascht
    - else:
        Nüchtern geschlagen. Und doch, war mein Zug nicht schön? #sprecher:botJana #stimmung:ueberrascht
    }
- ausgangHerausfordererJana == "niederlage":
    {
    - partienHerausfordererJana >= siegeHerausfordererJana + remisHerausfordererJana + 2:
        Schon wieder elegant! Noch ein Gedicht. #sprecher:botJana #stimmung:lacht
    - else:
        Die elegante Lösung! Hast du sie gesehen? #sprecher:botJana #stimmung:lacht
    }
- ausgangHerausfordererJana == "remis":
    {remisHerausfordererJana >= 2:Schon wieder remis. Halb Traum, halb Wirklichkeit.|Remis. Halb Traum, halb Wirklichkeit.} #sprecher:botJana #stimmung:laechelt
- else:
    Dann träume ich noch ein bisschen. #sprecher:botJana #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_jana_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Demir

=== bot_frau_demir ===
{
- spieltBotFrauDemir: -> bot_frau_demir_nachher
- not getroffenBotFrauDemir: -> bot_frau_demir_erst
- else: -> bot_frau_demir_wieder
}

=== bot_frau_demir_erst ===
~ getroffenBotFrauDemir = true
{amplatz:Eine Frau mit einem Bleistift hinter dem Ohr rollt einen Plan der Walzstraße zusammen und hebt den Kopf.|Eine Frau mit einem Bleistift hinter dem Ohr hebt den Kopf, als du näherkommst.} #sprecher:erzaehler
Demir, Ingenieurin im Werk. Ich rechne, bevor ich baue. #sprecher:botFrauDemir #stimmung:nachdenklich
Am Brett tausche ich ab, was stört, und steuere mit klarem Plan ins Endspiel. #sprecher:botFrauDemir #stimmung:laechelt
Taktische Fallen stelle ich nicht gern. Ich umgehe sie lieber. Katrin aus der Werkstatt sagt, das sei langweilig. Sie verliert trotzdem. #sprecher:botFrauDemir #stimmung:laechelt
-> bot_frau_demir_rat ->
-> bot_frau_demir_angebot

=== bot_frau_demir_wieder ===
Der Plan ist fertig. Spielen wir ihn durch? #sprecher:botFrauDemir #stimmung:laechelt
{siegeHerausfordererFrauDemir == 0: -> bot_frau_demir_rat ->}
-> bot_frau_demir_angebot

=== bot_frau_demir_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie baut eine Brücke ins Endspiel. Bleib im Mittelspiel und stelle ihr eine Falle. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Plan wie eine Eisenbahnbrücke, sauber berechnet. Gib ihr keine Gelegenheit zu tauschen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Pläne tragen weiter als deine. Achte im Endspiel auf jeden Bauern. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_demir_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_demir_partie
+ [„Nicht jetzt.“]
    In Ordnung. Ich zeichne weiter. #sprecher:botFrauDemir #stimmung:neutral
    -> END

=== bot_frau_demir_partie ===
~ spieltBotFrauDemir = true
~ ausgangHerausfordererFrauDemir = ""
~ beginnePartie("herausforderer.frauDemir")
-> END

=== bot_frau_demir_nachher ===
~ spieltBotFrauDemir = false
{
- ausgangHerausfordererFrauDemir == "sieg":
    {
    - siegeHerausfordererFrauDemir >= 3:
        Katrin wird sagen, Planen hilft auch nicht immer. Ausnahmsweise hat sie recht. #sprecher:botFrauDemir #stimmung:laechelt
    - siegeHerausfordererFrauDemir == 2:
        Zweimal in eine Falle. Ich rechne neu. #sprecher:botFrauDemir #stimmung:ueberrascht
    - else:
        Eine Falle. Ich hätte sie umgehen sollen. Notiert. #sprecher:botFrauDemir #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauDemir == "niederlage":
    {
    - partienHerausfordererFrauDemir >= siegeHerausfordererFrauDemir + remisHerausfordererFrauDemir + 2:
        Wieder wie geplant. Die Rechnung stimmt. #sprecher:botFrauDemir #stimmung:laechelt
    - else:
        Wie geplant. Danke. #sprecher:botFrauDemir #stimmung:laechelt
    }
- ausgangHerausfordererFrauDemir == "remis":
    {remisHerausfordererFrauDemir >= 2:Schon wieder remis. Die Rechnung geht genau auf.|Remis. Die Rechnung geht genau auf.} #sprecher:botFrauDemir #stimmung:laechelt
- else:
    In Ordnung. Ich zeichne weiter. #sprecher:botFrauDemir #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_demir_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Johanna

=== bot_johanna ===
{
- spieltBotJohanna: -> bot_johanna_nachher
- not getroffenBotJohanna: -> bot_johanna_erst
- else: -> bot_johanna_wieder
}

=== bot_johanna_erst ===
~ getroffenBotJohanna = true
{amplatz:Eine junge Frau mit aufgeschürften Knien kommt herüber, die Hände in den Taschen.|Eine junge Frau mit aufgeschürften Knien sieht zu dir herüber, die Hände in den Taschen.} #sprecher:erzaehler
Yo! Johanna. Ich bin übers Wochenende aus Ironwood rübergekommen, weil der Platz hier so schön glatt ist. #sprecher:botJohanna #stimmung:lacht
Am Brett lasse ich den König in der Mitte und stürme mit den Bauern vor. Sieht wild aus. Ist es auch. #sprecher:botJohanna #stimmung:lacht
Meine Schwester Jana wohnt in Ironwood im blauen Stadthaus und träumt von schönen Zügen. Ich träume vom Vorwärtsgehen. #sprecher:botJohanna #stimmung:laechelt
-> bot_johanna_rat ->
-> bot_johanna_angebot

=== bot_johanna_wieder ===
{partienHerausfordererJohanna > 0:Noch ein|Jetzt ein} Ritt übers Brett? #sprecher:botJohanna #stimmung:laechelt
{siegeHerausfordererJohanna == 0: -> bot_johanna_rat ->}
-> bot_johanna_angebot

=== bot_johanna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihr König steht mitten auf der Straße. Öffne die Mitte, dann ist er schutzlos. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie stürmt mit allem nach vorn. Bring deinen König in Sicherheit, dann greife ihren an. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihr Sturm ist wild, und deine Mauer noch dünn. Rochiere früh und halte stand. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_johanna_angebot ===
+ [„Spielen wir.“]
    -> bot_johanna_partie
+ [„Nicht jetzt.“]
    Okay, ich dreh noch eine Runde. #sprecher:botJohanna #stimmung:neutral
    -> END

=== bot_johanna_partie ===
~ spieltBotJohanna = true
~ ausgangHerausfordererJohanna = ""
~ beginnePartie("herausforderer.johanna")
-> END

=== bot_johanna_nachher ===
~ spieltBotJohanna = false
{
- ausgangHerausfordererJohanna == "sieg":
    {
    - siegeHerausfordererJohanna >= 3:
        Okay, vielleicht rochiere ich mal. Jana wird lachen. #sprecher:botJohanna #stimmung:laechelt
    - siegeHerausfordererJohanna == 2:
        Mein König stand schon wieder blöd. Ich seh's ja ein. #sprecher:botJohanna #stimmung:ueberrascht
    - else:
        Mein König stand blöd. Wieder mal. #sprecher:botJohanna #stimmung:ueberrascht
    }
- ausgangHerausfordererJohanna == "niederlage":
    {
    - partienHerausfordererJohanna >= siegeHerausfordererJohanna + remisHerausfordererJohanna + 2:
        Schon wieder volle Fahrt! Hat schon wieder gepasst! #sprecher:botJohanna #stimmung:lacht
    - else:
        Volle Fahrt voraus! Hat gepasst! #sprecher:botJohanna #stimmung:lacht
    }
- ausgangHerausfordererJohanna == "remis":
    {remisHerausfordererJohanna >= 2:Schon wieder remis. Kurz vor der Mauer gebremst.|Remis. Kurz vor der Mauer gebremst.} #sprecher:botJohanna #stimmung:laechelt
- else:
    Okay, ich dreh noch eine Runde. #sprecher:botJohanna #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_johanna_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Marco

=== bot_marco ===
{
- spieltBotMarco: -> bot_marco_nachher
- not getroffenBotMarco: -> bot_marco_erst
- else: -> bot_marco_wieder
}

=== bot_marco_erst ===
~ getroffenBotMarco = true
{amplatz:Vor den alten Fotos übt ein Mann mit Namensschild leise seine Führung.|Ein Mann mit Namensschild sitzt da und übt leise seine Führung.} #sprecher:erzaehler
Marco, ich mache die Führungen hier. Alles nach Plan, alles in Reihenfolge. #sprecher:botMarco #stimmung:laechelt
Am Brett genauso: Die Eröffnung spiele ich nach der Theorie. Wenn die Theorie zu Ende ist, suche ich lieber ruhige Wege. #sprecher:botMarco #stimmung:nachdenklich
Meine Mutter kocht drüben in der Kantine. Sie sagt, ich kenne die Theorie und sie die Töpfe. Am Brett schlägt sie mich trotzdem manchmal. #sprecher:botMarco #stimmung:lacht
-> bot_marco_rat ->
-> bot_marco_angebot

=== bot_marco_wieder ===
Die nächste Führung beginnt gleich. Vorher eine Partie? #sprecher:botMarco #stimmung:laechelt
{siegeHerausfordererMarco == 0: -> bot_marco_rat ->}
-> bot_marco_angebot

=== bot_marco_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er kennt die Theorie wie ein Fremdenführer seine Sätze. Weiche früh von der Theorie ab. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Museum am Brett, alles an seinem Platz. Bring Unruhe hinein, wenn seine Theorie endet. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Theorie reicht weiter als deine. Spiele solide und lerne die Grundideen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_marco_angebot ===
+ [„Spielen wir.“]
    -> bot_marco_partie
+ [„Nicht jetzt.“]
    Dann zur Führung. Sie fängt gleich an. #sprecher:botMarco #stimmung:neutral
    -> END

=== bot_marco_partie ===
~ spieltBotMarco = true
~ ausgangHerausfordererMarco = ""
~ beginnePartie("herausforderer.marco")
-> END

=== bot_marco_nachher ===
~ spieltBotMarco = false
{
- ausgangHerausfordererMarco == "sieg":
    {
    - siegeHerausfordererMarco >= 3:
        Meine Mutter wird sagen, das kommt von zu viel Theorie. Sie hat vermutlich recht. #sprecher:botMarco #stimmung:laechelt
    - siegeHerausfordererMarco == 2:
        Schon wieder etwas, das ich nicht kannte. Ich ergänze die Führung. #sprecher:botMarco #stimmung:ueberrascht
    - else:
        Das kannte ich nicht. Interessant. Und ärgerlich. #sprecher:botMarco #stimmung:ueberrascht
    }
- ausgangHerausfordererMarco == "niederlage":
    {
    - partienHerausfordererMarco >= siegeHerausfordererMarco + remisHerausfordererMarco + 2:
        Wieder die Theorie. Es lohnt sich, sie zu kennen. #sprecher:botMarco #stimmung:laechelt
    - else:
        Die Theorie gewinnt. Wie im Museum. #sprecher:botMarco #stimmung:laechelt
    }
- ausgangHerausfordererMarco == "remis":
    {remisHerausfordererMarco >= 2:Schon wieder remis. Ein Ausstellungsstück für die Vitrine.|Remis. Ein Ausstellungsstück für die Vitrine.} #sprecher:botMarco #stimmung:laechelt
- else:
    Dann zur Führung. Sie fängt gleich an. #sprecher:botMarco #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_marco_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Katrin

=== bot_katrin ===
{
- spieltBotKatrin: -> bot_katrin_nachher
- not getroffenBotKatrin: -> bot_katrin_erst
- else: -> bot_katrin_wieder
}

=== bot_katrin_erst ===
~ getroffenBotKatrin = true
{amplatz:Eine Frau im grünen Karohemd legt einen Schraubenschlüssel weg und grinst dich an.|Eine Frau im grünen Karohemd wischt sich die Hände an einem Lappen ab und grinst dich an.} #sprecher:erzaehler
Katrin. Ich repariere, was im Werk kaputtgeht. Und das ist viel. #sprecher:botKatrin #stimmung:lacht
Am Brett greife ich mit der Dame vorneweg an. Nach Hause lasse ich sie nicht gern. #sprecher:botKatrin #stimmung:laechelt
Wenn du meinen Königsangriff überstehst, werde ich nervös. Frau Demir sagt, ich soll mehr planen. Ich sage, ich bin Mechanikerin. #sprecher:botKatrin #stimmung:laechelt
-> bot_katrin_rat ->
-> bot_katrin_angebot

=== bot_katrin_wieder ===
Die Dame ist geölt. Los? #sprecher:botKatrin #stimmung:laechelt
{siegeHerausfordererKatrin == 0: -> bot_katrin_rat ->}
-> bot_katrin_angebot

=== bot_katrin_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie stürmt mit der Dame wie ein Dampfkessel ohne Ventil. Überstehe den Druck, dann platzt der Kessel. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ihre Dame kommt früh. Jage sie mit kleinen Figuren und entwickle dabei. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihr Angriff ist heiß, und deine Verteidigung kalt. Decke deinen König, sonst wird es schnell. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_katrin_angebot ===
+ [„Spielen wir.“]
    -> bot_katrin_partie
+ [„Nicht jetzt.“]
    Schon gut. Ich hab eh noch zu schrauben. #sprecher:botKatrin #stimmung:neutral
    -> END

=== bot_katrin_partie ===
~ spieltBotKatrin = true
~ ausgangHerausfordererKatrin = ""
~ beginnePartie("herausforderer.katrin")
-> END

=== bot_katrin_nachher ===
~ spieltBotKatrin = false
{
- ausgangHerausfordererKatrin == "sieg":
    {
    - siegeHerausfordererKatrin >= 3:
        Frau Demir hat recht, ich sollte planen. Sag ihr das bloß nicht. #sprecher:botKatrin #stimmung:laechelt
    - siegeHerausfordererKatrin == 2:
        Schon wieder überstanden! Jetzt bin ich richtig nervös. #sprecher:botKatrin #stimmung:ueberrascht
    - else:
        Angriff überstanden. Mist. Ich werde nervös. #sprecher:botKatrin #stimmung:ueberrascht
    }
- ausgangHerausfordererKatrin == "niederlage":
    {
    - partienHerausfordererKatrin >= siegeHerausfordererKatrin + remisHerausfordererKatrin + 2:
        Schon wieder rums! Die Dame ist heute nicht zu bremsen. #sprecher:botKatrin #stimmung:lacht
    - else:
        Dame vorneweg, und rums. So mag ich es. #sprecher:botKatrin #stimmung:lacht
    }
- ausgangHerausfordererKatrin == "remis":
    {remisHerausfordererKatrin >= 2:Schon wieder remis. Die Dame hat sich festgefahren.|Remis. Die Dame hat sich festgefahren.} #sprecher:botKatrin #stimmung:laechelt
- else:
    Schon gut. Ich hab eh noch zu schrauben. #sprecher:botKatrin #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_katrin_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Romero

=== bot_frau_romero ===
{
- spieltBotFrauRomero: -> bot_frau_romero_nachher
- not getroffenBotFrauRomero: -> bot_frau_romero_erst
- else: -> bot_frau_romero_wieder
}

=== bot_frau_romero_erst ===
~ getroffenBotFrauRomero = true
{amplatz:Eine Frau mit Haarband probiert von einem großen Löffel und nickt zufrieden.|Eine Frau mit Haarband nickt dir zu, als kenne sie dich schon vom Mittagessen.} #sprecher:erzaehler
Romero. Ich koche hier für die ganze Schicht. #sprecher:botFrauRomero #stimmung:laechelt
Am Brett schlage ich zu, wenn Material zu holen ist, und rechne dafür gern eine Variante durch. Einen Bauern verschenke ich nie freiwillig. #sprecher:botFrauRomero #stimmung:lacht
Mein Sohn Marco macht die Führungen im Museum. Er kennt die Theorie. Ich kenne die Töpfe und das Material. #sprecher:botFrauRomero #stimmung:laechelt
-> bot_frau_romero_rat ->
-> bot_frau_romero_angebot

=== bot_frau_romero_wieder ===
{amplatz:Eintopf ist fertig. Eine Partie noch dazu?|Die Küche hat Pause. Zeit für eine Partie?} #sprecher:botFrauRomero #stimmung:laechelt
{siegeHerausfordererFrauRomero == 0: -> bot_frau_romero_rat ->}
-> bot_frau_romero_angebot

=== bot_frau_romero_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie greift nach jedem Bauern wie nach einer Kartoffel. Lege ihr einen hin, der vergiftet ist. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie rechnet, bevor sie nimmt. Zähle selbst genau, dann verschenkst du nichts. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie holt sich alles, was du liegen lässt. Lass heute nichts liegen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_romero_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_romero_partie
+ [„Nicht jetzt.“]
    Dann rühre ich weiter. #sprecher:botFrauRomero #stimmung:neutral
    -> END

=== bot_frau_romero_partie ===
~ spieltBotFrauRomero = true
~ ausgangHerausfordererFrauRomero = ""
~ beginnePartie("herausforderer.frauRomero")
-> END

=== bot_frau_romero_nachher ===
~ spieltBotFrauRomero = false
{
- ausgangHerausfordererFrauRomero == "sieg":
    {
    - siegeHerausfordererFrauRomero >= 3:
        Du würdest in meiner Küche nichts anbrennen lassen. Das ist ein Kompliment. #sprecher:botFrauRomero #stimmung:laechelt
    - siegeHerausfordererFrauRomero == 2:
        Schon wieder zu gierig. Das Rezept muss ich ändern. #sprecher:botFrauRomero #stimmung:ueberrascht
    - else:
        Ich war wohl zu gierig. Merk ich mir. #sprecher:botFrauRomero #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauRomero == "niederlage":
    {
    - partienHerausfordererFrauRomero >= siegeHerausfordererFrauRomero + remisHerausfordererFrauRomero + 2:
        Wieder Material. Und wieder satt. #sprecher:botFrauRomero #stimmung:lacht
    - else:
        Material ist Material. Guten Appetit. #sprecher:botFrauRomero #stimmung:lacht
    }
- ausgangHerausfordererFrauRomero == "remis":
    {remisHerausfordererFrauRomero >= 2:Schon wieder remis. Gleich viel auf beiden Tellern.|Remis. Gleich viel auf beiden Tellern.} #sprecher:botFrauRomero #stimmung:laechelt
- else:
    Dann rühre ich weiter. #sprecher:botFrauRomero #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_romero_partie
+ [„Gleich.“]
    -> END
