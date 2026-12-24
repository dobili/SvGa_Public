// Herausforderer, Gruppe 6: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 4, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 6: Herr Hartmann, David, Igor, Herr Vogel, Miriam, Samira, Frau Wagner, Günter.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Haushalte und Freundschaften (Abschnitt 2a): David und Samira sind Geschwister (`geschwisterAltstadt`), Igor und Miriam ein
// Ehepaar am Hafen (`hafenpaar`), Herr Vogel und Günter alte Freunde (`alteFreundeBucht`).
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen.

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
// Die App setzt beim Ansprechen (regeln/ortstreue.ts), ob die Figur an ihrem Platz steht
// (amplatz): Frau Wagner ist morgens in der Waschhalle, ab 13 Uhr an der Kasse im Rasthaus.
VAR amplatz = true
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotHerrHartmann = false
VAR spieltBotHerrHartmann = false
VAR ausgangHerausfordererHerrHartmann = ""
VAR siegeHerausfordererHerrHartmann = 0
VAR partienHerausfordererHerrHartmann = 0
VAR remisHerausfordererHerrHartmann = 0
VAR getroffenBotDavid = false
VAR spieltBotDavid = false
VAR ausgangHerausfordererDavid = ""
VAR siegeHerausfordererDavid = 0
VAR partienHerausfordererDavid = 0
VAR remisHerausfordererDavid = 0
VAR getroffenBotIgor = false
VAR spieltBotIgor = false
VAR ausgangHerausfordererIgor = ""
VAR siegeHerausfordererIgor = 0
VAR partienHerausfordererIgor = 0
VAR remisHerausfordererIgor = 0
VAR getroffenBotHerrVogel = false
VAR spieltBotHerrVogel = false
VAR ausgangHerausfordererHerrVogel = ""
VAR siegeHerausfordererHerrVogel = 0
VAR partienHerausfordererHerrVogel = 0
VAR remisHerausfordererHerrVogel = 0
VAR getroffenBotMiriam = false
VAR spieltBotMiriam = false
VAR ausgangHerausfordererMiriam = ""
VAR siegeHerausfordererMiriam = 0
VAR partienHerausfordererMiriam = 0
VAR remisHerausfordererMiriam = 0
VAR getroffenBotSamira = false
VAR spieltBotSamira = false
VAR ausgangHerausfordererSamira = ""
VAR siegeHerausfordererSamira = 0
VAR partienHerausfordererSamira = 0
VAR remisHerausfordererSamira = 0
VAR getroffenBotFrauWagner = false
VAR spieltBotFrauWagner = false
VAR ausgangHerausfordererFrauWagner = ""
VAR siegeHerausfordererFrauWagner = 0
VAR partienHerausfordererFrauWagner = 0
VAR remisHerausfordererFrauWagner = 0
VAR getroffenBotGuenter = false
VAR spieltBotGuenter = false
VAR ausgangHerausfordererGuenter = ""
VAR siegeHerausfordererGuenter = 0
VAR partienHerausfordererGuenter = 0
VAR remisHerausfordererGuenter = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Hartmann

=== bot_herr_hartmann ===
{
- spieltBotHerrHartmann: -> bot_herr_hartmann_nachher
- not getroffenBotHerrHartmann: -> bot_herr_hartmann_erst
- else: -> bot_herr_hartmann_wieder
}

=== bot_herr_hartmann_erst ===
~ getroffenBotHerrHartmann = true
Ein Mann mit Glatze, Brille und weißem Bart im grünen Pullover holt ein dickes Heft voller Varianten hervor und blättert darin. #sprecher:erzaehler
Hartmann. Ich unterrichte Eröffnungen. Zwanzig Züge Theorie kenne ich auswendig, solange du sie mitspielst. Weichst du ab, bin ich auf mich gestellt. #sprecher:botHerrHartmann #stimmung:laechelt
Als Student habe ich jede Partie aus den alten Turnierbüchern nachgespielt, eine nach der anderen. #sprecher:botHerrHartmann #stimmung:laechelt
Nur wenn die Theorie endet, werde ich unsicher. Im Mittelspiel helfen keine Notizen mehr. #sprecher:botHerrHartmann #stimmung:laechelt
-> bot_herr_hartmann_rat ->
-> bot_herr_hartmann_angebot

=== bot_herr_hartmann_wieder ===
Ich habe eine neue Variante gelernt, siebenundzwanzig Züge tief. Kennst du sie? #sprecher:botHerrHartmann #stimmung:laechelt
{siegeHerausfordererHerrHartmann == 0: -> bot_herr_hartmann_rat ->}
-> bot_herr_hartmann_angebot

=== bot_herr_hartmann_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Gelehrter, der nur bis zur letzten Seite seines Buches sieht. Verlasse früh die bekannten Pfade, dann steht er im Nebel. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er kennt die Landkarte, aber nicht das Gelände. Bring ihn ins Mittelspiel, wo ihm kein Buch mehr hilft. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Eröffnungen sitzen wie die Predigt eines Pfarrers, Wort für Wort. Spiele schlicht und sicher, dann kommst du heil ins Mittelspiel. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_hartmann_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_hartmann_partie
+ [„Nicht jetzt.“]
    Dann lese ich weiter. #sprecher:botHerrHartmann #stimmung:neutral
    -> END

=== bot_herr_hartmann_partie ===
~ spieltBotHerrHartmann = true
~ ausgangHerausfordererHerrHartmann = ""
~ beginnePartie("herausforderer.herrHartmann")
-> END

=== bot_herr_hartmann_nachher ===
~ spieltBotHerrHartmann = false
{
- ausgangHerausfordererHerrHartmann == "sieg":
    {
    - siegeHerausfordererHerrHartmann >= 3:
        Du solltest unterrichten, nicht ich. Nun ja, vielleicht wir beide. #sprecher:botHerrHartmann #stimmung:laechelt
    - siegeHerausfordererHerrHartmann == 2:
        Schon wieder etwas, das in keinem Buch steht. Ich brauche ein neues Heft. #sprecher:botHerrHartmann #stimmung:ueberrascht
    - else:
        Das stand in keinem Buch. Ich schreibe es mir auf. #sprecher:botHerrHartmann #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrHartmann == "niederlage":
    {
    - partienHerausfordererHerrHartmann >= siegeHerausfordererHerrHartmann + remisHerausfordererHerrHartmann + 2:
        Wieder nach der Theorie. Sie lohnt sich, wie man sieht. #sprecher:botHerrHartmann #stimmung:lacht
    - else:
        Ganz nach Theorie. Fast bis zum Ende. #sprecher:botHerrHartmann #stimmung:lacht
    }
- ausgangHerausfordererHerrHartmann == "remis":
    {remisHerausfordererHerrHartmann >= 2:Schon wieder remis. Theoretisch einwandfrei.|Remis. Theoretisch einwandfrei.} #sprecher:botHerrHartmann #stimmung:laechelt
- else:
    Dann lese ich weiter. #sprecher:botHerrHartmann #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_hartmann_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- David

=== bot_david ===
{
- spieltBotDavid: -> bot_david_nachher
- not getroffenBotDavid: -> bot_david_erst
- else: -> bot_david_wieder
}

=== bot_david_erst ===
~ getroffenBotDavid = true
Ein Mann in violettem Pullover und hellblauer Hose wippt leise zu einer Melodie, die nur er hört. #sprecher:erzaehler
David. Willkommen! Ich suche Platten, die keiner kennt, und am Brett Züge, die schön klingen. #sprecher:botDavid #stimmung:laechelt
Mein Vater hatte ein Schachbrett und einen Plattenspieler, mehr brauchte er nicht. Ich habe beides geerbt. #sprecher:botDavid #stimmung:laechelt
Manchmal suche ich so lange den schönen Zug, dass ich den einfachen überhöre. Meine Schwester Samira malt diese Woche die Schleuse in Lockport, sie opfert noch lieber als ich. #sprecher:botDavid #stimmung:laechelt
-> bot_david_rat ->
-> bot_david_angebot

=== bot_david_wieder ===
Neue Platte, neue Ideen. Spielst du mit? #sprecher:botDavid #stimmung:laechelt
{siegeHerausfordererDavid == 0: -> bot_david_rat ->}
-> bot_david_angebot

=== bot_david_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hört Musik, wo nur Züge sind. Spiele die schlichte Note, die er überhört. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Träumer wie ich, nur mit Melodien statt Gedichten. Lass ihn seine schönen Züge suchen und nimm dir die unscheinbaren. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Melodien sind kühn, und du kennst die Noten noch nicht alle. Spiele einfach und sicher, lass ihn träumen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_david_angebot ===
+ [„Spielen wir.“]
    -> bot_david_partie
+ [„Nicht jetzt.“]
    Dann lege ich noch eine auf. #sprecher:botDavid #stimmung:neutral
    -> END

=== bot_david_partie ===
~ spieltBotDavid = true
~ ausgangHerausfordererDavid = ""
~ beginnePartie("herausforderer.david")
-> END

=== bot_david_nachher ===
~ spieltBotDavid = false
{
- ausgangHerausfordererDavid == "sieg":
    {
    - siegeHerausfordererDavid >= 3:
        Ich lege dir mal eine Platte auf, die keiner kennt. Du hast sie dir verdient. #sprecher:botDavid #stimmung:laechelt
    - siegeHerausfordererDavid == 2:
        Schon wieder. Du hörst das Brett besser als ich. #sprecher:botDavid #stimmung:ueberrascht
    - else:
        Du hast besser zugehört als ich. Schön. #sprecher:botDavid #stimmung:ueberrascht
    }
- ausgangHerausfordererDavid == "niederlage":
    {
    - partienHerausfordererDavid >= siegeHerausfordererDavid + remisHerausfordererDavid + 2:
        Schon wieder der Schlussakkord. Noch ein schönes Lied. #sprecher:botDavid #stimmung:lacht
    - else:
        Hörst du das? Das war der Schlussakkord. #sprecher:botDavid #stimmung:lacht
    }
- ausgangHerausfordererDavid == "remis":
    {remisHerausfordererDavid >= 2:Schon wieder remis. Wie ein Lied, das offen endet.|Remis. Wie ein Lied, das offen endet.} #sprecher:botDavid #stimmung:laechelt
- else:
    Dann lege ich noch eine auf. #sprecher:botDavid #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_david_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Igor

=== bot_igor ===
{
- spieltBotIgor: -> bot_igor_nachher
- not getroffenBotIgor: -> bot_igor_erst
- else: -> bot_igor_wieder
}

=== bot_igor_erst ===
~ getroffenBotIgor = true
Ein schlanker junger Mann mit blondem Haar und türkisem Hemd zieht eine Liste aus der Hosentasche, zählt halblaut vor sich hin und hakt Zahlen ab. #sprecher:erzaehler
Igor, Hafenmeister. Ich zähle Kisten. Was auf keiner Liste steht, gehört mir. #sprecher:botIgor #stimmung:laechelt
Am Brett ist es genauso. Ein Bauer, der allein steht, ist Fracht ohne Besitzer. Ich nehme ihn. #sprecher:botIgor #stimmung:laechelt
Meine Frau Miriam sagt, ich soll erst schauen, ob der Bauer vergiftet ist. Manchmal höre ich zu spät auf sie. #sprecher:botIgor #stimmung:laechelt
-> bot_igor_rat ->
-> bot_igor_angebot

=== bot_igor_wieder ===
Neue Lieferung. Hast du {partienHerausfordererIgor > 0:wieder }etwas ungedeckt gelassen? #sprecher:botIgor #stimmung:laechelt
{siegeHerausfordererIgor == 0: -> bot_igor_rat ->}
-> bot_igor_angebot

=== bot_igor_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Zöllner, der jede Münze zählt. Lass ihn zählen und greif derweil seinen König an. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er nimmt alles, was ungedeckt liegt, wie die Schauerleute in den Docks. Decke deine Bauern und biete ihm nur Ware, an der er sich verschluckt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Gegen ihn kostet jeder lose Bauer sofort einen Bauern. Deck alles, bevor du an Angriff denkst. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_igor_angebot ===
+ [„Spielen wir.“]
    -> bot_igor_partie
+ [„Nicht jetzt.“]
    Gut. Ich zähle weiter. #sprecher:botIgor #stimmung:neutral
    -> END

=== bot_igor_partie ===
~ spieltBotIgor = true
~ ausgangHerausfordererIgor = ""
~ beginnePartie("herausforderer.igor")
-> END

=== bot_igor_nachher ===
~ spieltBotIgor = false
{
- ausgangHerausfordererIgor == "sieg":
    {
    - siegeHerausfordererIgor >= 3:
        Ich höre jetzt auf Miriam. Wegen dir. #sprecher:botIgor #stimmung:laechelt
    - siegeHerausfordererIgor == 2:
        Schon wieder verzählt. Miriam wird lachen. #sprecher:botIgor #stimmung:ueberrascht
    - else:
        Da war etwas vergiftet. Steht jetzt auf der Liste. #sprecher:botIgor #stimmung:ueberrascht
    }
- ausgangHerausfordererIgor == "niederlage":
    {
    - partienHerausfordererIgor >= siegeHerausfordererIgor + remisHerausfordererIgor + 2:
        Wieder alles gezählt. Die Liste wird lang. #sprecher:botIgor #stimmung:lacht
    - else:
        Alles gezählt. Alles meins. #sprecher:botIgor #stimmung:lacht
    }
- ausgangHerausfordererIgor == "remis":
    {remisHerausfordererIgor >= 2:Schon wieder remis. Die Rechnung geht auf.|Remis. Die Rechnung geht auf.} #sprecher:botIgor #stimmung:laechelt
- else:
    Gut. Ich zähle weiter. #sprecher:botIgor #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_igor_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Herr Vogel

=== bot_herr_vogel ===
{
- spieltBotHerrVogel: -> bot_herr_vogel_nachher
- not getroffenBotHerrVogel: -> bot_herr_vogel_erst
- else: -> bot_herr_vogel_wieder
}

=== bot_herr_vogel_erst ===
~ getroffenBotHerrVogel = true
{amplatz:Ein alter Herr mit Fernglas und Notizbuch steht in seinem Pfahlhaus und zählt durchs Fenster die Pelikane auf den Pfählen.|Ein alter Herr mit Fernglas und Notizbuch zählt Pelikane und schreibt jede Zahl auf.} #sprecher:erzaehler
Vogel heiße ich, und Pelikane zähle ich. Passt fast, nicht wahr? #sprecher:botHerrVogel #stimmung:laechelt
Am Brett tausche ich ab, bis nur noch wenige Figuren übrig sind. Dann wird es ruhig, wie auf dieser Insel. #sprecher:botHerrVogel #stimmung:laechelt
In der Eröffnung bin ich zu schlagen, das gebe ich zu. Mein alter Freund Günter läuft drüben in der Stadt und greift jeden an. Ich warte lieber. #sprecher:botHerrVogel #stimmung:laechelt
-> bot_herr_vogel_rat ->
-> bot_herr_vogel_angebot

=== bot_herr_vogel_wieder ===
Drei Pelikane mehr als beim letzten Mal. Und du? {partienHerausfordererHerrVogel > 0:Wieder ein|Lust auf ein} Endspiel? #sprecher:botHerrVogel #stimmung:laechelt
{siegeHerausfordererHerrVogel == 0: -> bot_herr_vogel_rat ->}
-> bot_herr_vogel_angebot

=== bot_herr_vogel_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er freut sich auf das Endspiel wie ein Fischer auf den Feierabend. Greif früh an, bevor er abtauschen kann. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein geduldiger Mann, der seine Stunde im Endspiel abwartet. Halte die Figuren auf dem Brett und entscheide vorher. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel ist er zu Hause, und du bist dort noch Gast. Tausche nicht ab, such dein Glück in der Eröffnung. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_vogel_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_vogel_partie
+ [„Nicht jetzt.“]
    Dann zähle ich weiter. #sprecher:botHerrVogel #stimmung:neutral
    -> END

=== bot_herr_vogel_partie ===
~ spieltBotHerrVogel = true
~ ausgangHerausfordererHerrVogel = ""
~ beginnePartie("herausforderer.herrVogel")
-> END

=== bot_herr_vogel_nachher ===
~ spieltBotHerrVogel = false
{
- ausgangHerausfordererHerrVogel == "sieg":
    {
    - siegeHerausfordererHerrVogel >= 3:
        Günter würde sagen: Angriff ist die beste Verteidigung. Das sage ich ihm nicht. #sprecher:botHerrVogel #stimmung:laechelt
    - siegeHerausfordererHerrVogel == 2:
        Schon wieder erwischt. Ich hätte die Pelikane zählen sollen. #sprecher:botHerrVogel #stimmung:ueberrascht
    - else:
        Du hast mich erwischt. Ich habe wohl zu lange gewartet. #sprecher:botHerrVogel #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrVogel == "niederlage":
    {
    - partienHerausfordererHerrVogel >= siegeHerausfordererHerrVogel + remisHerausfordererHerrVogel + 2:
        Wieder Geduld. Ruhig wie die Insel. #sprecher:botHerrVogel #stimmung:lacht
    - else:
        Geduld. Damit fühle ich mich wohl. #sprecher:botHerrVogel #stimmung:lacht
    }
- ausgangHerausfordererHerrVogel == "remis":
    {remisHerausfordererHerrVogel >= 2:Schon wieder remis. Zwei Könige und ein bisschen Wind.|Remis. Zwei Könige und ein bisschen Wind.} #sprecher:botHerrVogel #stimmung:laechelt
- else:
    Dann zähle ich weiter. #sprecher:botHerrVogel #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_vogel_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Miriam

=== bot_miriam ===
{
- spieltBotMiriam: -> bot_miriam_nachher
- not getroffenBotMiriam: -> bot_miriam_erst
- else: -> bot_miriam_wieder
}

=== bot_miriam_erst ===
~ getroffenBotMiriam = true
Eine Frau knotet ruhig einen Haken an eine Schnur, ohne hinzusehen. #sprecher:erzaehler
Miriam. Köder, Haken, Schnur. Und Ruhe. #sprecher:botMiriam #stimmung:laechelt
Ich verteidige. Wer angreift, muss etwas wagen. Ich muss nur nichts falsch machen. #sprecher:botMiriam #stimmung:laechelt
Mein Mann Igor drüben am Hafen nimmt alles, was ihm vor die Füße fällt. Ich warte, bis jemand anbeißt. #sprecher:botMiriam #stimmung:laechelt
-> bot_miriam_rat ->
-> bot_miriam_angebot

=== bot_miriam_wieder ===
Der Köder liegt aus. Beißt du an? #sprecher:botMiriam #stimmung:laechelt
{siegeHerausfordererMiriam == 0: -> bot_miriam_rat ->}
-> bot_miriam_angebot

=== bot_miriam_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ruhig wie ein stiller Teich. Bau langsam Druck auf, irgendwann reißt ihre Schnur. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie macht wenig falsch, darum musst du es richtig machen. Geduld und ein klarer Plan schlagen sie, kein Ungestüm. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Verteidigung ist ein Netz, und du schwimmst noch hinein. Greif nicht blindlings an, sonst zieht sie dich an Land. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_miriam_angebot ===
+ [„Spielen wir.“]
    -> bot_miriam_partie
+ [„Nicht jetzt.“]
    Gut. Ich habe Zeit. #sprecher:botMiriam #stimmung:neutral
    -> END

=== bot_miriam_partie ===
~ spieltBotMiriam = true
~ ausgangHerausfordererMiriam = ""
~ beginnePartie("herausforderer.miriam")
-> END

=== bot_miriam_nachher ===
~ spieltBotMiriam = false
{
- ausgangHerausfordererMiriam == "sieg":
    {
    - siegeHerausfordererMiriam >= 3:
        Vielleicht sollte ich einen anderen Köder nehmen. Bei dir. #sprecher:botMiriam #stimmung:laechelt
    - siegeHerausfordererMiriam == 2:
        Schon wieder nicht angebissen. Du bist ein alter Fisch. #sprecher:botMiriam #stimmung:ueberrascht
    - else:
        Du hast nicht angebissen. Respekt. #sprecher:botMiriam #stimmung:ueberrascht
    }
- ausgangHerausfordererMiriam == "niederlage":
    {
    - partienHerausfordererMiriam >= siegeHerausfordererMiriam + remisHerausfordererMiriam + 2:
        Wieder angebissen. Geduld. #sprecher:botMiriam #stimmung:lacht
    - else:
        Angebissen. #sprecher:botMiriam #stimmung:lacht
    }
- ausgangHerausfordererMiriam == "remis":
    {remisHerausfordererMiriam >= 2:Schon wieder remis. Keiner hat angebissen.|Remis. Keiner hat angebissen.} #sprecher:botMiriam #stimmung:laechelt
- else:
    Gut. Ich habe Zeit. #sprecher:botMiriam #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_miriam_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Samira

=== bot_samira ===
{
- spieltBotSamira: -> bot_samira_nachher
- not getroffenBotSamira: -> bot_samira_erst
- else: -> bot_samira_wieder
}

=== bot_samira_erst ===
~ getroffenBotSamira = true
{amplatz:Eine junge Frau mit Farbe an den Händen tritt einen Schritt zurück und betrachtet etwas, das nur sie sieht.|Eine junge Frau mit Farbe an den Händen sitzt da und betrachtet etwas, das nur sie sieht.} #sprecher:erzaehler
Samira. Ich male, und ich opfere. Beides macht Flecken. #sprecher:botSamira #stimmung:laechelt
Ein Opfer reißt die Stellung auf wie ein Pinselstrich das Weiß. Ob es stimmt, sehe ich hinterher. #sprecher:botSamira #stimmung:laechelt
Ich male diese Woche die Schleuse. Zu Hause in Silicon Bay verkauft mein Bruder David Platten. Er träumt leiser als ich. #sprecher:botSamira #stimmung:laechelt
-> bot_samira_rat ->
-> bot_samira_angebot

=== bot_samira_wieder ===
Neue Farbe, neues Opfer. Bereit? #sprecher:botSamira #stimmung:laechelt
{siegeHerausfordererSamira == 0: -> bot_samira_rat ->}
-> bot_samira_angebot

=== bot_samira_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie opfert, ehe sie rechnet. Nimm, was sie dir schenkt, und behalte die Ruhe. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Malerin wie die Bohème in Paris, ganz Farbe und kein Plan. Prüfe jedes Opfer genau, manches ist nur Farbe. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Opfer reißen auf, und du weißt noch nicht, welche halten. Halte deine Stellung geschlossen, gib ihr keine Leinwand. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_samira_angebot ===
+ [„Spielen wir.“]
    -> bot_samira_partie
+ [„Nicht jetzt.“]
    Dann male ich weiter. #sprecher:botSamira #stimmung:neutral
    -> END

=== bot_samira_partie ===
~ spieltBotSamira = true
~ ausgangHerausfordererSamira = ""
~ beginnePartie("herausforderer.samira")
-> END

=== bot_samira_nachher ===
~ spieltBotSamira = false
{
- ausgangHerausfordererSamira == "sieg":
    {
    - siegeHerausfordererSamira >= 3:
        Du malst mit wenig Farbe und gewinnst. David würde das mögen. #sprecher:botSamira #stimmung:laechelt
    - siegeHerausfordererSamira == 2:
        Schon wieder falsch geopfert. Das Bild gefällt mir trotzdem. #sprecher:botSamira #stimmung:ueberrascht
    - else:
        Da hab ich zu viel gewagt. Sah trotzdem gut aus. #sprecher:botSamira #stimmung:ueberrascht
    }
- ausgangHerausfordererSamira == "niederlage":
    {
    - partienHerausfordererSamira >= siegeHerausfordererSamira + remisHerausfordererSamira + 2:
        Schon wieder ein fertiges Bild. Ich rahme es ein. #sprecher:botSamira #stimmung:lacht
    - else:
        Siehst du? Das Bild ist fertig. #sprecher:botSamira #stimmung:lacht
    }
- ausgangHerausfordererSamira == "remis":
    {remisHerausfordererSamira >= 2:Schon wieder remis. Zwei Farben, die sich nicht mischen.|Remis. Zwei Farben, die sich nicht mischen.} #sprecher:botSamira #stimmung:laechelt
- else:
    Dann male ich weiter. #sprecher:botSamira #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_samira_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Wagner

=== bot_frau_wagner ===
{
- spieltBotFrauWagner: -> bot_frau_wagner_nachher
- not getroffenBotFrauWagner: -> bot_frau_wagner_erst
- else: -> bot_frau_wagner_wieder
}

=== bot_frau_wagner_erst ===
~ getroffenBotFrauWagner = true
{amplatz:Eine Frau mit hochgekrempelten Ärmeln zählt die Münzen aus dem Automaten der Waschhalle ab, ohne aufzusehen.|Eine Frau mit hochgekrempelten Ärmeln zählt Wechselgeld in der hohlen Hand ab, ohne aufzusehen.} #sprecher:erzaehler
Wagner. Die Tankstelle habe ich gepachtet, seit zwanzig Jahren. #sprecher:botFrauWagner #stimmung:laechelt
Am Brett tausche ich ab, was mir nicht passt, und steuere ins Endspiel. Da kenne ich mich aus wie auf der Schnellstraße. #sprecher:botFrauWagner #stimmung:laechelt
Fallen stellen? Nein. Fallen umfahre ich lieber, wie Baustellen. #sprecher:botFrauWagner #stimmung:laechelt
-> bot_frau_wagner_rat ->
-> bot_frau_wagner_angebot

=== bot_frau_wagner_wieder ===
Wieder da? Volltanken oder eine Partie? #sprecher:botFrauWagner #stimmung:laechelt
{siegeHerausfordererFrauWagner == 0: -> bot_frau_wagner_rat ->}
-> bot_frau_wagner_angebot

=== bot_frau_wagner_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie fährt geradeaus ins Endspiel wie eine Kutsche auf gerader Straße. Stell ihr Fragen im Mittelspiel, bevor sie abbiegen kann. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Wirtin mit klarem Kopf, wie die Posthalterinnen in meiner Zeit. Behalte deine Figuren, ihr Endspiel ist besser als deines. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie tauscht ab und rechnet dich im Endspiel aus. Lerne erst die einfachen Endspiele, dann reden wir wieder. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_wagner_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_wagner_partie
+ [„Nicht jetzt.“]
    Gute Fahrt. #sprecher:botFrauWagner #stimmung:neutral
    -> END

=== bot_frau_wagner_partie ===
~ spieltBotFrauWagner = true
~ ausgangHerausfordererFrauWagner = ""
~ beginnePartie("herausforderer.frauWagner")
-> END

=== bot_frau_wagner_nachher ===
~ spieltBotFrauWagner = false
{
- ausgangHerausfordererFrauWagner == "sieg":
    {
    - siegeHerausfordererFrauWagner >= 3:
        Du kennst die Strecke besser als ich. Volltanken geht aufs Haus. #sprecher:botFrauWagner #stimmung:laechelt
    - siegeHerausfordererFrauWagner == 2:
        Schon wieder falsch abgebogen. Ich brauche eine bessere Karte. #sprecher:botFrauWagner #stimmung:ueberrascht
    - else:
        Da bin ich falsch abgebogen. Kommt vor. #sprecher:botFrauWagner #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauWagner == "niederlage":
    {
    - partienHerausfordererFrauWagner >= siegeHerausfordererFrauWagner + remisHerausfordererFrauWagner + 2:
        Wieder Endstation. Die Strecke kenne ich, jeden Meter. #sprecher:botFrauWagner #stimmung:lacht
    - else:
        Endstation. Alle aussteigen. #sprecher:botFrauWagner #stimmung:lacht
    }
- ausgangHerausfordererFrauWagner == "remis":
    {remisHerausfordererFrauWagner >= 2:Schon wieder remis. Halber Tank.|Remis. Halber Tank.} #sprecher:botFrauWagner #stimmung:laechelt
- else:
    Gute Fahrt. #sprecher:botFrauWagner #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_wagner_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Günter

=== bot_guenter ===
{
- spieltBotGuenter: -> bot_guenter_nachher
- not getroffenBotGuenter: -> bot_guenter_erst
- else: -> bot_guenter_wieder
}

=== bot_guenter_erst ===
~ getroffenBotGuenter = true
Ein alter Mann in Laufschuhen trippelt auf der Stelle und will gleich wieder los. #sprecher:erzaehler
Günter! Achtzig Jahre und kein bisschen langsam! #sprecher:botGuenter #stimmung:laechelt
Ich ziehe schnell und greife an. Wer lange prüft, verpasst die Straßenbahn. #sprecher:botGuenter #stimmung:laechelt
Mein alter Freund Vogel sitzt drüben auf der Pelikaninsel und wartet auf das Endspiel. Ich warte auf nichts. #sprecher:botGuenter #stimmung:laechelt
-> bot_guenter_rat ->
-> bot_guenter_angebot

=== bot_guenter_wieder ===
{partienHerausfordererGuenter > 0:Noch eine|Jetzt eine} Runde? Ich bin warm! #sprecher:botGuenter #stimmung:laechelt
{siegeHerausfordererGuenter == 0: -> bot_guenter_rat ->}
-> bot_guenter_angebot

=== bot_guenter_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er rennt, wie er zieht, ohne nach links und rechts zu schauen. Halte stand, ein Fehler in der Eile kommt bestimmt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Postreiter, der nie das Pferd wechselt. Überstehe seinen ersten Sturm, dann stolpert er über die eigenen Füße. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Angriffe kommen wie ein Platzregen, und du hast noch keinen Schirm. Bring zuerst deinen König in Sicherheit. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_guenter_angebot ===
+ [„Spielen wir.“]
    -> bot_guenter_partie
+ [„Nicht jetzt.“]
    Dann laufe ich weiter! #sprecher:botGuenter #stimmung:neutral
    -> END

=== bot_guenter_partie ===
~ spieltBotGuenter = true
~ ausgangHerausfordererGuenter = ""
~ beginnePartie("herausforderer.guenter")
-> END

=== bot_guenter_nachher ===
~ spieltBotGuenter = false
{
- ausgangHerausfordererGuenter == "sieg":
    {
    - siegeHerausfordererGuenter >= 3:
        Vogel hat recht. Ich sollte manchmal warten. Aber nur manchmal. #sprecher:botGuenter #stimmung:laechelt
    - siegeHerausfordererGuenter == 2:
        Schon wieder zu schnell! Achtzig Jahre und nichts gelernt! #sprecher:botGuenter #stimmung:ueberrascht
    - else:
        Zu schnell! Ich war zu schnell! #sprecher:botGuenter #stimmung:ueberrascht
    }
- ausgangHerausfordererGuenter == "niederlage":
    {
    - partienHerausfordererGuenter >= siegeHerausfordererGuenter + remisHerausfordererGuenter + 2:
        Schon wieder schneller! Die Straßenbahn hab ich auch noch gekriegt! #sprecher:botGuenter #stimmung:lacht
    - else:
        Schneller als du! Ha! #sprecher:botGuenter #stimmung:lacht
    }
- ausgangHerausfordererGuenter == "remis":
    {remisHerausfordererGuenter >= 2:Schon wieder remis? Dafür bin ich doch nicht gelaufen.|Remis? Dafür bin ich doch nicht gelaufen.} #sprecher:botGuenter #stimmung:laechelt
- else:
    Dann laufe ich weiter! #sprecher:botGuenter #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_guenter_partie
+ [„Gleich.“]
    -> END
