// Herausforderer, Gruppe 4: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 2, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 4: Dennis, Mara, Erika, Opa Heinz, Leyla, Simon, Luca, Holger.
// Lockport (Bauernhaus, Hütte am Südkai), Riverton (Pegelhaus, Spielwarenladen, Pavillon, Bahnhofshalle), Weg Riverton–Ironwood (Brücke, Scheune am Kanalweg).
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
VAR getroffenBotDennis = false
VAR spieltBotDennis = false
VAR ausgangHerausfordererDennis = ""
VAR siegeHerausfordererDennis = 0
VAR partienHerausfordererDennis = 0
VAR remisHerausfordererDennis = 0
VAR getroffenBotMara = false
VAR spieltBotMara = false
VAR ausgangHerausfordererMara = ""
VAR siegeHerausfordererMara = 0
VAR partienHerausfordererMara = 0
VAR remisHerausfordererMara = 0
VAR getroffenBotErik = false
VAR spieltBotErik = false
VAR ausgangHerausfordererErik = ""
VAR siegeHerausfordererErik = 0
VAR partienHerausfordererErik = 0
VAR remisHerausfordererErik = 0
VAR getroffenBotOpaHeinz = false
VAR spieltBotOpaHeinz = false
VAR ausgangHerausfordererOpaHeinz = ""
VAR siegeHerausfordererOpaHeinz = 0
VAR partienHerausfordererOpaHeinz = 0
VAR remisHerausfordererOpaHeinz = 0
// Nach dem Abspann, Abenteuer 4 „Die übrigen Säcke“: saeckeBriefe setzt ironwood-museum.ink,
// briefHeinzZugestellt diese Datei (bot_opa_heinz_brief).
VAR saeckeBriefe = false
VAR briefHeinzZugestellt = false
VAR getroffenBotLeyla = false
VAR spieltBotLeyla = false
VAR ausgangHerausfordererLeyla = ""
VAR siegeHerausfordererLeyla = 0
VAR partienHerausfordererLeyla = 0
VAR remisHerausfordererLeyla = 0
VAR getroffenBotSimon = false
VAR spieltBotSimon = false
VAR ausgangHerausfordererSimon = ""
VAR siegeHerausfordererSimon = 0
VAR partienHerausfordererSimon = 0
VAR remisHerausfordererSimon = 0
VAR getroffenBotLuca = false
VAR spieltBotLuca = false
VAR ausgangHerausfordererLuca = ""
VAR zuegeHerausfordererLuca = 0
VAR siegeHerausfordererLuca = 0
VAR partienHerausfordererLuca = 0
VAR remisHerausfordererLuca = 0
VAR getroffenBotHolger = false
VAR spieltBotHolger = false
VAR ausgangHerausfordererHolger = ""
VAR siegeHerausfordererHolger = 0
VAR partienHerausfordererHolger = 0
VAR remisHerausfordererHolger = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Dennis

=== bot_dennis ===
{
- spieltBotDennis: -> bot_dennis_nachher
- not getroffenBotDennis: -> bot_dennis_erst
- else: -> bot_dennis_wieder
}

=== bot_dennis_erst ===
~ getroffenBotDennis = true
{amplatz:Ein Mann in der Wohnküche schaut nachdenklich zu dem kleinen Brett hinüber, auf dem eine Stellung aufgebaut ist.|Ein Mann schaut nachdenklich auf ein kleines Taschenbrett, auf dem eine Stellung aufgebaut ist.} #sprecher:erzaehler
Dennis. Ich mache Pläne, am Brett und im Haus. Sonst wird hier nichts fertig. #sprecher:botDennis #stimmung:laechelt
Meine Kinder stehen draußen am Kai. Philipp zählt Bauern, Svenja träumt Opfer, und ich halte beide zusammen. #sprecher:botDennis #stimmung:laechelt
Ich stelle meine Figuren gut und meide das Durcheinander. Nur die kleinen Tricks sehe ich manchmal zu spät. #sprecher:botDennis #stimmung:nachdenklich
-> bot_dennis_rat ->
-> bot_dennis_angebot

=== bot_dennis_wieder ===
Ich habe einen neuen Plan. Willst du sehen, ob er hält? #sprecher:botDennis #stimmung:laechelt
{siegeHerausfordererDennis == 0: -> bot_dennis_rat ->}
-> bot_dennis_angebot

=== bot_dennis_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Mann mit Plan und ohne Augen für Kleinigkeiten. Stelle ihm kleine Fallen, er tritt hinein. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sein Plan ist gut, wie ein Fahrplan der Eisenbahn. Bring ihn mit einer kleinen Drohung aus dem Takt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Figuren stehen, wo sie hingehören, und deine suchen noch ihren Platz. Lerne von seinem Plan. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_dennis_angebot ===
+ [„Spielen wir.“]
    -> bot_dennis_partie
+ [„Nicht jetzt.“]
    Gut. Dann plane ich weiter. #sprecher:botDennis #stimmung:neutral
    -> END

=== bot_dennis_partie ===
~ spieltBotDennis = true
~ ausgangHerausfordererDennis = ""
~ beginnePartie("herausforderer.dennis")
-> END

=== bot_dennis_nachher ===
~ spieltBotDennis = false
{
- ausgangHerausfordererDennis == "sieg":
    {
    - siegeHerausfordererDennis >= 3:
        Philipp und Svenja wollen wissen, wer mich dauernd schlägt. Ich sage es ihnen nicht. #sprecher:botDennis #stimmung:laechelt
    - siegeHerausfordererDennis == 2:
        Schon wieder ein Trick. Ich brauche ein größeres Heft. #sprecher:botDennis #stimmung:ueberrascht
    - else:
        Ein kleiner Trick, und mein Plan war Makulatur. Den schreibe ich mir auf. #sprecher:botDennis #stimmung:ueberrascht
    }
- ausgangHerausfordererDennis == "niederlage":
    {
    - partienHerausfordererDennis >= siegeHerausfordererDennis + remisHerausfordererDennis + 2:
        Wieder nach Plan. Ich glaube, du lernst meinen Plan langsam kennen. #sprecher:botDennis #stimmung:lacht
    - else:
        Plan gehalten. Das sage ich gleich Philipp und Svenja. #sprecher:botDennis #stimmung:lacht
    }
- ausgangHerausfordererDennis == "remis":
    {remisHerausfordererDennis >= 2:Schon wieder remis. Zwei Pläne, die sich die Hand geben.|Remis. Zwei Pläne, die sich die Hand geben.} #sprecher:botDennis #stimmung:laechelt
- else:
    Gut. Dann plane ich weiter. #sprecher:botDennis #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_dennis_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Mara

=== bot_mara ===
{
- spieltBotMara: -> bot_mara_nachher
- not getroffenBotMara: -> bot_mara_erst
- else: -> bot_mara_wieder
}

=== bot_mara_erst ===
~ getroffenBotMara = true
{amplatz:Im Pegelhaus trägt eine Frau Zahlen in ein dickes Heft ein, ohne aufzusehen.|Eine Frau trägt Zahlen in ein dickes Heft ein, ohne aufzusehen.} #sprecher:erzaehler
Mara. Ich messe hier den Fluss. Jeden Tag, Strich für Strich. #sprecher:botMara #stimmung:nachdenklich
Am Brett sichere ich erst alles ab. Danach überlege ich, was ich eigentlich will. #sprecher:botMara #stimmung:laechelt
Meine kleine Schwester Erika rennt gerade den Fluss hinauf bis nach Cedar Creek, als gäbe es keine Bremsen. Eine von uns muss ja vorsichtig sein. #sprecher:botMara #stimmung:laechelt
-> bot_mara_rat ->
-> bot_mara_angebot

=== bot_mara_wieder ===
Der Fluss steht ruhig. Ich auch. Eine Partie? #sprecher:botMara #stimmung:laechelt
{siegeHerausfordererMara == 0: -> bot_mara_rat ->}
-> bot_mara_angebot

=== bot_mara_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie baut Dämme, bevor es regnet. Sei geduldig und greife an, wo ihr Damm noch Lücken hat. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Gegen sie gewinnt man langsam, wie Wasser, das Stein wäscht. Hab Geduld und mach keinen Fehler. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Deiche halten, und du rennst noch zu schnell dagegen an. Lerne erst, selbst sicher zu stehen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_mara_angebot ===
+ [„Spielen wir.“]
    -> bot_mara_partie
+ [„Nicht jetzt.“]
    Gut. Ich messe weiter. #sprecher:botMara #stimmung:neutral
    -> END

=== bot_mara_partie ===
~ spieltBotMara = true
~ ausgangHerausfordererMara = ""
~ beginnePartie("herausforderer.mara")
-> END

=== bot_mara_nachher ===
~ spieltBotMara = false
{
- ausgangHerausfordererMara == "sieg":
    {
    - siegeHerausfordererMara >= 3:
        Erika würde lachen. Ich sage ihr nichts. #sprecher:botMara #stimmung:laechelt
    - siegeHerausfordererMara == 2:
        Schon wieder eine Lücke. Der Damm braucht Arbeit. #sprecher:botMara #stimmung:ueberrascht
    - else:
        Durchgesickert. Irgendwo war eine Lücke im Damm. #sprecher:botMara #stimmung:ueberrascht
    }
- ausgangHerausfordererMara == "niederlage":
    {
    - partienHerausfordererMara >= siegeHerausfordererMara + remisHerausfordererMara + 2:
        Wieder abgesichert. Der Pegel bleibt, wo er ist. #sprecher:botMara #stimmung:laechelt
    - else:
        Abgesichert und gewonnen. So mag ich das. #sprecher:botMara #stimmung:laechelt
    }
- ausgangHerausfordererMara == "remis":
    {remisHerausfordererMara >= 2:Schon wieder remis. Pegel unverändert.|Remis. Pegel unverändert.} #sprecher:botMara #stimmung:laechelt
- else:
    Gut. Ich messe weiter. #sprecher:botMara #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_mara_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Erika (Kennung erik)

=== bot_erik ===
{
- spieltBotErik: -> bot_erik_nachher
- not getroffenBotErik: -> bot_erik_erst
- else: -> bot_erik_wieder
}

=== bot_erik_erst ===
~ getroffenBotErik = true
{amplatz:Eine junge Frau mit orangem Dutt, Brille und grünem T-Shirt tritt ungeduldig von einem Fuß auf den anderen.|Eine junge Frau mit orangem Dutt, Brille und grünem T-Shirt sitzt da und wippt ungeduldig mit dem Fuß.} #sprecher:erzaehler
Erika! Schnell, schnell. Ich wandere den Fluss hinauf und mache hier nur kurz Rast. #sprecher:botErik #stimmung:lacht
Am Brett genauso: ziehen, angreifen, auf deinen König zu. Deine Drohungen sehe ich dabei oft nicht. #sprecher:botErik #stimmung:laechelt
Meine große Schwester Mara misst im Pegelhaus von Riverton den Fluss. Sie sagt, ich soll bremsen. Ich bremse nie. #sprecher:botErik #stimmung:lacht
-> bot_erik_rat ->
-> bot_erik_angebot

=== bot_erik_wieder ===
Na? {partienHerausfordererErik > 0:Noch eine|Eine} schnelle Runde? #sprecher:botErik #stimmung:laechelt
{siegeHerausfordererErik == 0: -> bot_erik_rat ->}
-> bot_erik_angebot

=== bot_erik_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie rast wie eine Postkutsche ohne Bremse. Stelle dich ihr mit einer Drohung in den Weg. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie sieht deinen König und nicht ihren eigenen. Wehre den ersten Ansturm ab, dann ist sie offen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie ist schnell, und du bist es noch nicht. Halte deinen König in Sicherheit, dann sehen wir weiter. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_erik_angebot ===
+ [„Spielen wir.“]
    -> bot_erik_partie
+ [„Nicht jetzt.“]
    Schade. Ich drehe noch eine Runde. #sprecher:botErik #stimmung:neutral
    -> END

=== bot_erik_partie ===
~ spieltBotErik = true
~ ausgangHerausfordererErik = ""
~ beginnePartie("herausforderer.erik")
-> END

=== bot_erik_nachher ===
~ spieltBotErik = false
{
- ausgangHerausfordererErik == "sieg":
    {
    - siegeHerausfordererErik >= 3:
        Mara sagt, du bist mein Bremsklotz. Ich glaube, sie meint das nett. #sprecher:botErik #stimmung:laechelt
    - siegeHerausfordererErik == 2:
        Schon wieder nicht kommen sehen! Ich sollte vielleicht doch bremsen. #sprecher:botErik #stimmung:ueberrascht
    - else:
        Huch. Das hab ich nicht kommen sehen. Wie immer. #sprecher:botErik #stimmung:ueberrascht
    }
- ausgangHerausfordererErik == "niederlage":
    {
    - partienHerausfordererErik >= siegeHerausfordererErik + remisHerausfordererErik + 2:
        Schon wieder schneller! Ha! #sprecher:botErik #stimmung:lacht
    - else:
        Schneller gewesen! Ha! #sprecher:botErik #stimmung:lacht
    }
- ausgangHerausfordererErik == "remis":
    {remisHerausfordererErik >= 2:Schon wieder remis? Das ist mir zu langsam.|Remis? Das ist mir zu langsam.} #sprecher:botErik #stimmung:laechelt
- else:
    Schade. Ich drehe noch eine Runde. #sprecher:botErik #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_erik_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Opa Heinz

=== bot_opa_heinz ===
{
- spieltBotOpaHeinz: -> bot_opa_heinz_nachher
- saeckeBriefe and not briefHeinzZugestellt: -> bot_opa_heinz_brief
- not getroffenBotOpaHeinz: -> bot_opa_heinz_erst
- else: -> bot_opa_heinz_wieder
}

// Abenteuer 4 (docs/spiel/34_Nach_dem_Abspann.md): Schifferpost aus Mr. Teagues Postsack an den
// Kahn „Margarethe“, eine Fracht Schachfiguren aus Holz. Auch ohne erstes Treffen: Der Brief kommt
// vor der Vorstellung; die läuft beim nächsten Ansprechen.
=== bot_opa_heinz_brief ===
~ briefHeinzZugestellt = true
{amplatz:Ein alter Mann mit weißem Bart nimmt den Brief und hält ihn weit von sich, damit er die Schrift lesen kann.|Ein alter Mann mit weißem Bart nimmt den Brief, setzt die Brille auf und hält ihn trotzdem weit von sich.} #sprecher:erzaehler
„An den Schiffer der Margarethe, Lockport.“ Die Margarethe? Das war der Kahn von meinem Urgroßvater! #sprecher:botOpaHeinz #stimmung:ueberrascht
Er fährt beim Lesen mit dem Finger unter den Zeilen entlang. #sprecher:erzaehler
„Vierzig Kisten Schachfiguren aus Ahorn, für die Händler in New Orleans. Trocken lagern. Bei der Ankunft fehlte eine Kiste.“ #sprecher:botOpaHeinz #stimmung:nachdenklich
Eine Kiste fehlt. #sprecher:botOpaHeinz #stimmung:lacht
Darum hatten wir an Bord immer ein Brett! Und keiner wusste, woher die Figuren kamen. #sprecher:botOpaHeinz #stimmung:lacht
Sag dem Mann im Museum, die Kiste ist nicht verloren. Die wird seit hundertsechzig Jahren gespielt. #sprecher:botOpaHeinz #stimmung:laechelt
-> END

=== bot_opa_heinz_erst ===
~ getroffenBotOpaHeinz = true
Ein alter Mann mit weißem Bart murmelt die Züge eines Endspiels vor sich hin, nur Könige und ein paar Bauern. #sprecher:erzaehler
Heinz. Vierzig Jahre auf dem Lastkahn, Lockport rauf und runter. #sprecher:botOpaHeinz #stimmung:laechelt
Schach hab ich an der Schleuse gelernt, in den langen Nächten, wenn man auf das Wasser wartet. Da bleibt am Ende immer wenig übrig, auch auf dem Brett. #sprecher:botOpaHeinz #stimmung:nachdenklich
Meine Tochter wohnt in Cedar Creek, mit meinen Enkelinnen Marie und Lotte. Die Eröffnung kann ich nicht. Aber das Ende kenn ich. #sprecher:botOpaHeinz #stimmung:laechelt
-> bot_opa_heinz_rat ->
-> bot_opa_heinz_angebot

=== bot_opa_heinz_wieder ===
Na, Landratte? {partienHerausfordererOpaHeinz > 0:Wieder ein|Lust auf ein} Endspiel? #sprecher:botOpaHeinz #stimmung:laechelt
{siegeHerausfordererOpaHeinz == 0: -> bot_opa_heinz_rat ->}
-> bot_opa_heinz_angebot

=== bot_opa_heinz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er stolpert durch die Eröffnung wie ein Matrose an Land. Greif früh an, bevor es ruhig wird. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein alter Schiffer, wie die Kapitäne auf den Dampfern. Tausche nicht zu früh, im Endspiel ist er zu Hause. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel kennt er jeden Kniff, und du kennst noch nicht alle. Behalte Figuren auf dem Brett. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_opa_heinz_angebot ===
+ [„Spielen wir.“]
    -> bot_opa_heinz_partie
+ [„Nicht jetzt.“]
    Dann eben später. Das Wasser wartet auch. #sprecher:botOpaHeinz #stimmung:neutral
    -> END

=== bot_opa_heinz_partie ===
~ spieltBotOpaHeinz = true
~ ausgangHerausfordererOpaHeinz = ""
~ beginnePartie("herausforderer.opaHeinz")
-> END

=== bot_opa_heinz_nachher ===
~ spieltBotOpaHeinz = false
{
- ausgangHerausfordererOpaHeinz == "sieg":
    {
    - siegeHerausfordererOpaHeinz >= 3:
        Du spielst wie die alten Schleusenwärter. Die haben mich auch immer geschlagen. #sprecher:botOpaHeinz #stimmung:laechelt
    - siegeHerausfordererOpaHeinz == 2:
        Schon wieder du. Du hast mich durchschaut. #sprecher:botOpaHeinz #stimmung:ueberrascht
    - else:
        Ah, gut gemacht. Dabei hebe ich mir das Beste immer fürs Endspiel auf. #sprecher:botOpaHeinz #stimmung:ueberrascht
    }
- ausgangHerausfordererOpaHeinz == "niederlage":
    {
    - partienHerausfordererOpaHeinz >= siegeHerausfordererOpaHeinz + remisHerausfordererOpaHeinz + 2:
        Wieder bleibt wenig übrig. Und das wenige gehört wieder mir. #sprecher:botOpaHeinz #stimmung:lacht
    - else:
        Am Ende bleibt immer wenig übrig. Und das wenige gehört mir. #sprecher:botOpaHeinz #stimmung:lacht
    }
- ausgangHerausfordererOpaHeinz == "remis":
    {remisHerausfordererOpaHeinz >= 2:Schon wieder remis. Kein Wasser mehr unterm Kiel, für uns beide nicht.|Remis. Kein Wasser mehr unterm Kiel, für uns beide nicht.} #sprecher:botOpaHeinz #stimmung:laechelt
- else:
    Dann eben später. Das Wasser wartet auch. #sprecher:botOpaHeinz #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_opa_heinz_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Leyla

=== bot_leyla ===
{
- spieltBotLeyla: -> bot_leyla_nachher
- not getroffenBotLeyla: -> bot_leyla_erst
- else: -> bot_leyla_wieder
}

=== bot_leyla_erst ===
~ getroffenBotLeyla = true
{amplatz:Hinter dem Spieltisch des Ladens stellt eine Frau Figuren auf, als würde sie einem Kind eine Gabel zeigen.|Eine Frau stellt auf einem Taschenbrett Figuren auf, als würde sie einem Kind eine Gabel zeigen.} #sprecher:erzaehler
{amplatz:Willkommen im „Bim Bum“. Ich bin Leyla.|Ich bin Leyla, vom Spielwarenladen „Bim Bum“.} Kostüme, Spiele und Schach, alles, was Spaß macht. #sprecher:botLeyla #stimmung:lacht
Taktik sehe ich schnell, so wie andere Farben sehen. Gabel, Spieß, Fesselung, zack, wenn eine da ist. #sprecher:botLeyla #stimmung:laechelt
Nur wenn es ruhig wird, verliere ich den Faden. Mein Mann Simon spielt nachmittags im Pavillon, der sucht die schönen Züge. Ich finde die schnellen. #sprecher:botLeyla #stimmung:laechelt
-> bot_leyla_rat ->
-> bot_leyla_angebot

=== bot_leyla_wieder ===
Ich habe neue Fallen ausgepackt. Willst du sie testen? #sprecher:botLeyla #stimmung:laechelt
{siegeHerausfordererLeyla == 0: -> bot_leyla_rat ->}
-> bot_leyla_angebot

=== bot_leyla_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sieht jede Gabel, aber keine Ruhe. Tausche Figuren und mach die Stellung ruhig. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ihre Augen sind schnell wie ein Telegraf. Schütze deine Figuren gegenseitig und spiel ruhig. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie findet Fallen, die du noch nicht siehst. Lass keine Figur ungedeckt stehen. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_leyla_angebot ===
+ [„Spielen wir.“]
    -> bot_leyla_partie
+ [„Nicht jetzt.“]
    Schade. Ich räume dann weiter ein. #sprecher:botLeyla #stimmung:neutral
    -> END

=== bot_leyla_partie ===
~ spieltBotLeyla = true
~ ausgangHerausfordererLeyla = ""
~ beginnePartie("herausforderer.leyla")
-> END

=== bot_leyla_nachher ===
~ spieltBotLeyla = false
{
- ausgangHerausfordererLeyla == "sieg":
    {
    - siegeHerausfordererLeyla >= 3:
        Simon sagt, ich soll von dir lernen. Ich sage, er soll es zuerst tun. #sprecher:botLeyla #stimmung:laechelt
    - siegeHerausfordererLeyla == 2:
        Schon wieder ruhig und gewonnen. Du weißt genau, wo ich schwach bin. #sprecher:botLeyla #stimmung:ueberrascht
    - else:
        Ruhig gespielt und gewonnen. Gemein! Aber gut. #sprecher:botLeyla #stimmung:ueberrascht
    }
- ausgangHerausfordererLeyla == "niederlage":
    {
    - partienHerausfordererLeyla >= siegeHerausfordererLeyla + remisHerausfordererLeyla + 2:
        Noch mal zack! Du lernst gerade die Gabel kennen, oder? #sprecher:botLeyla #stimmung:lacht
    - else:
        Zack! Gewonnen. Und beim nächsten Mal zeig ich dir eine Gabel. #sprecher:botLeyla #stimmung:lacht
    }
- ausgangHerausfordererLeyla == "remis":
    {remisHerausfordererLeyla >= 2:Schon wieder remis. Keiner ist in die Falle getappt.|Remis. Keiner ist in die Falle getappt.} #sprecher:botLeyla #stimmung:laechelt
- else:
    Schade. Ich räume dann weiter ein. #sprecher:botLeyla #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_leyla_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Simon

=== bot_simon ===
{
- spieltBotSimon: -> bot_simon_nachher
- not getroffenBotSimon: -> bot_simon_erst
- else: -> bot_simon_wieder
}

=== bot_simon_erst ===
~ getroffenBotSimon = true
{amplatz:Ein Mann im Pavillon schaut aufs Wasser und bewegt die Lippen, als sagte er ein Gedicht auf.|Ein Mann sitzt da und bewegt die Lippen, als sagte er ein Gedicht auf.} #sprecher:erzaehler
Simon. {amplatz:Ich spiele hier|Am liebsten spiele ich im Pavillon}, weil die Züge schöner klingen unter einem Dach mit Blick aufs Wasser. #sprecher:botSimon #stimmung:laechelt
Ich suche die schöne Kombination. Wenn sie nicht da ist, spiele ich sie trotzdem. #sprecher:botSimon #stimmung:lacht
Meine Frau Leyla führt den Spielwarenladen an der Hauptstraße. Sie sieht, welche Kombinationen gehen. Ich sehe, welche schön wären. #sprecher:botSimon #stimmung:nachdenklich
-> bot_simon_rat ->
-> bot_simon_angebot

=== bot_simon_wieder ===
Heute liegt eine schöne Kombination in der Luft. Spielst du mit? #sprecher:botSimon #stimmung:laechelt
{siegeHerausfordererSimon == 0: -> bot_simon_rat ->}
-> bot_simon_angebot

=== bot_simon_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er opfert für die Schönheit und vergisst die Rechnung. Nimm an und zähle nach. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Dichter am Brett. Manche Verse reimen sich, manche nicht. Prüfe jedes Opfer, bevor du es nimmst. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Kombinationen sind kühn, und manche gehen auf. Bleib wach und decke deine Figuren. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_simon_angebot ===
+ [„Spielen wir.“]
    -> bot_simon_partie
+ [„Nicht jetzt.“]
    Dann denke ich mir eine aus und warte. #sprecher:botSimon #stimmung:neutral
    -> END

=== bot_simon_partie ===
~ spieltBotSimon = true
~ ausgangHerausfordererSimon = ""
~ beginnePartie("herausforderer.simon")
-> END

=== bot_simon_nachher ===
~ spieltBotSimon = false
{
- ausgangHerausfordererSimon == "sieg":
    {
    - siegeHerausfordererSimon >= 3:
        Leyla sagt, du spielst wie sie. Das klingt bei ihr wie ein Kompliment. #sprecher:botSimon #stimmung:laechelt
    - siegeHerausfordererSimon == 2:
        Schon wieder schön und falsch. Ich bleibe dabei. #sprecher:botSimon #stimmung:ueberrascht
    - else:
        Die Kombination war schön. Nur nicht richtig. #sprecher:botSimon #stimmung:ueberrascht
    }
- ausgangHerausfordererSimon == "niederlage":
    {
    - partienHerausfordererSimon >= siegeHerausfordererSimon + remisHerausfordererSimon + 2:
        Schon wieder schön und richtig! Das muss ich Leyla erzählen. #sprecher:botSimon #stimmung:lacht
    - else:
        Siehst du? Manchmal ist schön auch richtig. #sprecher:botSimon #stimmung:lacht
    }
- ausgangHerausfordererSimon == "remis":
    {remisHerausfordererSimon >= 2:Schon wieder remis. Ein Gedicht ohne letzte Zeile.|Remis. Ein Gedicht ohne letzte Zeile.} #sprecher:botSimon #stimmung:laechelt
- else:
    Dann denke ich mir eine aus und warte. #sprecher:botSimon #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_simon_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Luca

=== bot_luca ===
{
- spieltBotLuca: -> bot_luca_nachher
- not getroffenBotLuca: -> bot_luca_erst
- else: -> bot_luca_wieder
}

=== bot_luca_erst ===
~ getroffenBotLuca = true
{amplatz:Ein junger Mann murmelt Züge vor sich hin und zählt sie an den Fingern ab.|Ein junger Mann blättert in einem Heft voller Eröffnungen und murmelt Züge vor sich hin.} #sprecher:erzaehler
Luca. Ich studiere in der Stadt und verbringe die Ferien bei meiner Tante. Hier draußen ist es still genug zum Lernen. #sprecher:botLuca #stimmung:laechelt
Ich habe viele Eröffnungen studiert und weiß früh, was ich will. #sprecher:botLuca #stimmung:laechelt
Nur je länger die Partie dauert, desto weniger davon steht in meinen Heften. Dann verliere ich manchmal den Faden. #sprecher:botLuca #stimmung:nachdenklich
-> bot_luca_rat ->
-> bot_luca_angebot

=== bot_luca_wieder ===
Ich habe eine neue Eröffnung gelernt. Darf ich sie zeigen? #sprecher:botLuca #stimmung:laechelt
{siegeHerausfordererLuca == 0: -> bot_luca_rat ->}
-> bot_luca_angebot

=== bot_luca_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er kennt den Fahrplan der Eröffnung auswendig, aber nicht die Strecke danach. Spiel lang und ruhig. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Am Anfang ist er wie ein Schnellzug. Halte ihn auf, und wenn die Theorie endet, wird er langsamer. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Eröffnungen sitzen, und danach spielt er noch gut genug für dich. Lerne seine Anfänge. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_luca_angebot ===
+ [„Spielen wir.“]
    -> bot_luca_partie
+ [„Nicht jetzt.“]
    Gut. Dann lese ich weiter. #sprecher:botLuca #stimmung:neutral
    -> END

=== bot_luca_partie ===
~ spieltBotLuca = true
~ ausgangHerausfordererLuca = ""
~ beginnePartie("herausforderer.luca")
-> END

=== bot_luca_nachher ===
~ spieltBotLuca = false
{
- ausgangHerausfordererLuca == "sieg":
    {
    - siegeHerausfordererLuca >= 3:
        Ich glaube, ich sollte weniger lesen und mehr spielen. Mit dir. #sprecher:botLuca #stimmung:laechelt
    - siegeHerausfordererLuca == 2:
        Schon wieder nach der Theorie verloren. Ich lerne zu weit vorne. #sprecher:botLuca #stimmung:ueberrascht
    - else:
        {zuegeHerausfordererLuca > 0 and zuegeHerausfordererLuca < 16:Meine Theorie ging bis Zug fünfzehn. So weit sind wir gar nicht gekommen.|Nach Zug fünfzehn war meine Theorie zu Ende. Und dann mein Plan.} #sprecher:botLuca #stimmung:ueberrascht
    }
- ausgangHerausfordererLuca == "niederlage":
    {
    - partienHerausfordererLuca >= siegeHerausfordererLuca + remisHerausfordererLuca + 2:
        Wieder gewonnen. Diesmal hat die Theorie lange genug gehalten. #sprecher:botLuca #stimmung:laechelt
    - else:
        Das hatte ich alles gelernt. Wirklich. #sprecher:botLuca #stimmung:laechelt
    }
- ausgangHerausfordererLuca == "remis":
    {remisHerausfordererLuca >= 2:Schon wieder remis. Das hatte ich nicht vorbereitet, aber gut.|Remis. Das hatte ich nicht vorbereitet, aber gut.} #sprecher:botLuca #stimmung:laechelt
- else:
    Gut. Dann lese ich weiter. #sprecher:botLuca #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_luca_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Holger

=== bot_holger ===
{
- spieltBotHolger: -> bot_holger_nachher
- not getroffenBotHolger: -> bot_holger_erst
- else: -> bot_holger_wieder
}

=== bot_holger_erst ===
~ getroffenBotHolger = true
{amplatz:Ein kräftiger Mann wischt sich in der Scheune die Hände an der Hose ab und nickt dir zu.|Ein kräftiger Mann wischt sich die Hände an der Hose ab und nickt dir zu.} #sprecher:erzaehler
Holger. Bauer hier am Kanal, seit ich denken kann. #sprecher:botHolger #stimmung:laechelt
Ich spiele ohne Vorlieben, so wie man es im Dorf lernt. Ich mache die üblichen Fehler, mal kleine, mal größere. #sprecher:botHolger #stimmung:laechelt
Mein Zwillingsbruder Lars ist Vorarbeiter im Steinbruch hinter Ironwood. Wir spielen gleich stark. Er ist nur eine Minute älter und erzählt das jedem. #sprecher:botHolger #stimmung:lacht
-> bot_holger_rat ->
-> bot_holger_angebot

=== bot_holger_wieder ===
Die Arbeit in der Scheune ist gemacht. Zeit für eine Partie? #sprecher:botHolger #stimmung:laechelt
{siegeHerausfordererHolger == 0: -> bot_holger_rat ->}
-> bot_holger_angebot

=== bot_holger_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein ehrlicher Spieler, wie ein Ackergaul. Spiele sauber, seine Fehler kommen von selbst. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er spielt ohne Kunststücke. Wer weniger Fehler macht als er, gewinnt. So einfach ist das. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er macht nicht viele Fehler, und du noch einige mehr. Spiele sicher und lerne dabei. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_holger_angebot ===
+ [„Spielen wir.“]
    -> bot_holger_partie
+ [„Nicht jetzt.“]
    Auch gut. Arbeit gibt es genug. #sprecher:botHolger #stimmung:neutral
    -> END

=== bot_holger_partie ===
~ spieltBotHolger = true
~ ausgangHerausfordererHolger = ""
~ beginnePartie("herausforderer.holger")
-> END

=== bot_holger_nachher ===
~ spieltBotHolger = false
{
- ausgangHerausfordererHolger == "sieg":
    {
    - siegeHerausfordererHolger >= 3:
        Du bist besser als ich, ganz ehrlich. Das sage ich jetzt auch Lars. #sprecher:botHolger #stimmung:laechelt
    - siegeHerausfordererHolger == 2:
        Schon wieder du. Lars wird mir das nicht glauben. #sprecher:botHolger #stimmung:ueberrascht
    - else:
        Du hast gewonnen, ehrlich und sauber. Das muss ich Lars erzählen. #sprecher:botHolger #stimmung:ueberrascht
    }
- ausgangHerausfordererHolger == "niederlage":
    {
    - partienHerausfordererHolger >= siegeHerausfordererHolger + remisHerausfordererHolger + 2:
        Wieder ich. Fleiß zahlt sich eben öfter aus. #sprecher:botHolger #stimmung:laechelt
    - else:
        So ist das mit dem Fleiß. Der zahlt sich aus. #sprecher:botHolger #stimmung:laechelt
    }
- ausgangHerausfordererHolger == "remis":
    {remisHerausfordererHolger >= 2:Schon wieder remis. Lars und ich spielen auch immer remis.|Remis. Lars und ich spielen auch immer remis.} #sprecher:botHolger #stimmung:laechelt
- else:
    Auch gut. Arbeit gibt es genug. #sprecher:botHolger #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_holger_partie
+ [„Gleich.“]
    -> END
