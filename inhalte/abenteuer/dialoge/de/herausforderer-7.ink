VAR endeHerausfordererElias = ""
// Herausforderer, Gruppe 7: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Welle 5, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 7: Herr Kühn, Fiona, Defne, Elias, Ida, Amaya, Frau Sommer, Herr Lorenz.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Haushalte und Freundschaften (Abschnitt 2a): Herr Kühn und seine Tochter Fiona (`familieKuehn`), Defne und Frau Sommer
// treffen sich nach der Nachtschicht (`morgenrundeDesert`), Ida war Schülerin von Trainer Maier
// (`trainerUndSchuelerin`, Welle 6).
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
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotHerrKuehn = false
VAR spieltBotHerrKuehn = false
VAR ausgangHerausfordererHerrKuehn = ""
VAR siegeHerausfordererHerrKuehn = 0
VAR partienHerausfordererHerrKuehn = 0
VAR remisHerausfordererHerrKuehn = 0
VAR getroffenBotFiona = false
VAR spieltBotFiona = false
VAR ausgangHerausfordererFiona = ""
VAR siegeHerausfordererFiona = 0
VAR partienHerausfordererFiona = 0
VAR remisHerausfordererFiona = 0
VAR getroffenBotDefne = false
VAR spieltBotDefne = false
VAR ausgangHerausfordererDefne = ""
VAR siegeHerausfordererDefne = 0
VAR partienHerausfordererDefne = 0
VAR remisHerausfordererDefne = 0
VAR getroffenBotElias = false
VAR spieltBotElias = false
VAR ausgangHerausfordererElias = ""
VAR siegeHerausfordererElias = 0
VAR partienHerausfordererElias = 0
VAR remisHerausfordererElias = 0
VAR getroffenBotJuna = false
VAR spieltBotJuna = false
VAR ausgangHerausfordererJuna = ""
VAR siegeHerausfordererJuna = 0
VAR partienHerausfordererJuna = 0
VAR remisHerausfordererJuna = 0
VAR getroffenBotAmaya = false
VAR spieltBotAmaya = false
VAR ausgangHerausfordererAmaya = ""
VAR siegeHerausfordererAmaya = 0
VAR partienHerausfordererAmaya = 0
VAR remisHerausfordererAmaya = 0
VAR getroffenBotFrauSommer = false
VAR spieltBotFrauSommer = false
VAR ausgangHerausfordererFrauSommer = ""
VAR siegeHerausfordererFrauSommer = 0
VAR partienHerausfordererFrauSommer = 0
VAR remisHerausfordererFrauSommer = 0
VAR getroffenBotHerrLorenz = false
VAR spieltBotHerrLorenz = false
VAR ausgangHerausfordererHerrLorenz = ""
VAR siegeHerausfordererHerrLorenz = 0
VAR partienHerausfordererHerrLorenz = 0
VAR remisHerausfordererHerrLorenz = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Kühn

=== bot_herr_kuehn ===
{
- spieltBotHerrKuehn: -> bot_herr_kuehn_nachher
- not getroffenBotHerrKuehn: -> bot_herr_kuehn_erst
- else: -> bot_herr_kuehn_wieder
}

=== bot_herr_kuehn_erst ===
~ getroffenBotHerrKuehn = true
Ein Mann mit einem Bleistift hinter dem Ohr beugt sich über einen Bauplan. #sprecher:erzaehler
Kühn, Architekt. Ich baue Häuser, Zug um Zug. #sprecher:botHerrKuehn #stimmung:laechelt
Jede Figur bekommt ihr bestes Feld, wie jedes Zimmer sein Fenster. Ich plane gern weit voraus. #sprecher:botHerrKuehn #stimmung:laechelt
Nur wenn es kracht, schaue ich manchmal zu spät hin. Meine Tochter Fiona sagt, ich übersehe Taktik wie Risse im Putz. #sprecher:botHerrKuehn #stimmung:laechelt
-> bot_herr_kuehn_rat ->
-> bot_herr_kuehn_angebot

=== bot_herr_kuehn_wieder ===
Ich habe umgeplant. Neuer Entwurf. Willst du ihn prüfen? #sprecher:botHerrKuehn #stimmung:laechelt
{siegeHerausfordererHerrKuehn == 0: -> bot_herr_kuehn_rat ->}
-> bot_herr_kuehn_angebot

=== bot_herr_kuehn_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er baut schöne Häuser und vergisst die Blitzableiter. Ein schneller Schlag bringt sein Gebäude ins Wanken. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Baumeister wie die vom Kristallpalast, geduldig und genau. Lass ihn nicht in Ruhe bauen, stör ihn mit Drohungen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Figuren stehen wie Säulen, und deine wackeln noch. Bau zuerst dein eigenes Fundament. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_kuehn_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_kuehn_partie
+ [„Nicht jetzt.“]
    Dann zeichne ich weiter. #sprecher:botHerrKuehn #stimmung:neutral
    -> END

=== bot_herr_kuehn_partie ===
~ spieltBotHerrKuehn = true
~ ausgangHerausfordererHerrKuehn = ""
~ beginnePartie("herausforderer.herrKuehn")
-> END

=== bot_herr_kuehn_nachher ===
~ spieltBotHerrKuehn = false
{
- ausgangHerausfordererHerrKuehn == "sieg":
    {
    - siegeHerausfordererHerrKuehn >= 3:
        Fiona sagt, ich übersehe Risse. Bei dir sehe ich sie erst, wenn es zu spät ist. #sprecher:botHerrKuehn #stimmung:laechelt
    - siegeHerausfordererHerrKuehn == 2:
        Schon wieder gekracht. Ich lasse die Statik prüfen. #sprecher:botHerrKuehn #stimmung:ueberrascht
    - else:
        Da hat es gekracht, und ich habe es zu spät gehört. #sprecher:botHerrKuehn #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrKuehn == "niederlage":
    {
    - partienHerausfordererHerrKuehn >= siegeHerausfordererHerrKuehn + remisHerausfordererHerrKuehn + 2:
        Wieder aufgegangen. Der Plan trägt. #sprecher:botHerrKuehn #stimmung:lacht
    - else:
        Plan aufgegangen. Wie gezeichnet. #sprecher:botHerrKuehn #stimmung:lacht
    }
- ausgangHerausfordererHerrKuehn == "remis":
    {remisHerausfordererHerrKuehn >= 2:Schon wieder remis. Die Statik hält.|Remis. Die Statik hält.} #sprecher:botHerrKuehn #stimmung:laechelt
- else:
    Dann zeichne ich weiter. #sprecher:botHerrKuehn #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_kuehn_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Fiona

=== bot_fiona ===
{
- spieltBotFiona: -> bot_fiona_nachher
- not getroffenBotFiona: -> bot_fiona_erst
- else: -> bot_fiona_wieder
}

=== bot_fiona_erst ===
~ getroffenBotFiona = true
Ein Mädchen mit roten Zöpfen und grünem Karohemd zieht einen selbst genähten Hut aus der Tasche und lächelt verschmitzt. #sprecher:erzaehler
Fiona! Kaffee oder Hut? Die Hüte nähe ich selbst. #sprecher:botFiona #stimmung:laechelt
Am Brett suche ich den eleganten Zug. Ein Zug kann aussehen wie ein Hut mit Feder. #sprecher:botFiona #stimmung:laechelt
Mein Vater plant zwanzig Züge, ich nur einen, aber der muss schön sein. Wenn ein einfacher reicht, übersehe ich ihn manchmal. #sprecher:botFiona #stimmung:laechelt
-> bot_fiona_rat ->
-> bot_fiona_angebot

=== bot_fiona_wieder ===
Neuer Hut, neue Idee. Spielst du? #sprecher:botFiona #stimmung:laechelt
{siegeHerausfordererFiona == 0: -> bot_fiona_rat ->}
-> bot_fiona_angebot

=== bot_fiona_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sucht die Feder und vergisst den Hut. Spiel einfach und sicher, dann verpufft ihre Schönheit. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie hat Sinn für das Schöne, wie die Damen in den Salons. Wo sie den eleganten Zug sucht, genügt dir oft der schlichte. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre eleganten Züge treffen öfter, als du denkst. Spiel solide und warte, bis sie einmal zu schön sein will. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_fiona_angebot ===
+ [„Spielen wir.“]
    -> bot_fiona_partie
+ [„Nicht jetzt.“]
    Dann nähe ich weiter. #sprecher:botFiona #stimmung:neutral
    -> END

=== bot_fiona_partie ===
~ spieltBotFiona = true
~ ausgangHerausfordererFiona = ""
~ beginnePartie("herausforderer.fiona")
-> END

=== bot_fiona_nachher ===
~ spieltBotFiona = false
{
- ausgangHerausfordererFiona == "sieg":
    {
    - siegeHerausfordererFiona >= 3:
        Ich nähe dir einen Hut. Einen ganz schlichten. Du magst das ja. #sprecher:botFiona #stimmung:laechelt
    - siegeHerausfordererFiona == 2:
        Schon wieder wollte ich zu schön gewinnen. Und du spielst einfach sicher. #sprecher:botFiona #stimmung:ueberrascht
    - else:
        Du hast einfach gut gespielt, und ich wollte zu schön gewinnen. Merke ich mir. #sprecher:botFiona #stimmung:ueberrascht
    }
- ausgangHerausfordererFiona == "niederlage":
    {
    - partienHerausfordererFiona >= siegeHerausfordererFiona + remisHerausfordererFiona + 2:
        Schon wieder elegant genug. Danke, ich verbeuge mich. #sprecher:botFiona #stimmung:lacht
    - else:
        Na? Elegant genug? #sprecher:botFiona #stimmung:lacht
    }
- ausgangHerausfordererFiona == "remis":
    {remisHerausfordererFiona >= 2:Schon wieder remis. Steht mir auch.|Remis. Steht mir auch.} #sprecher:botFiona #stimmung:laechelt
- else:
    Dann nähe ich weiter. #sprecher:botFiona #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_fiona_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Defne

=== bot_defne ===
{
- spieltBotDefne: -> bot_defne_nachher
- not getroffenBotDefne: -> bot_defne_erst
- else: -> bot_defne_wieder
}

=== bot_defne_erst ===
~ getroffenBotDefne = true
Eine junge Frau rechnet mit dem Bleistift auf einem Zettel, schnell und ohne Pause. #sprecher:erzaehler
Defne. Ich rechne gern. Wechselgeld, Kombinationen, egal was. #sprecher:botDefne #stimmung:laechelt
Taktik sehe ich, bevor sie da ist. Drei Züge, vier Züge, das ist mein Spielplatz. #sprecher:botDefne #stimmung:laechelt
Ruhige Endspiele? Langweilig. Frau Sommer läuft vorbei, wenn meine Schicht endet, und ich rechne ihr die Zeiten nach. #sprecher:botDefne #stimmung:laechelt
-> bot_defne_rat ->
-> bot_defne_angebot

=== bot_defne_wieder ===
Neue Rechnung? Ich bin wach. #sprecher:botDefne #stimmung:laechelt
{siegeHerausfordererDefne == 0: -> bot_defne_rat ->}
-> bot_defne_angebot

=== bot_defne_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie sucht Kombinationen wie ein Goldgräber Nuggets. Tausche ab und führe sie ins ruhige Endspiel, das mag sie nicht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie rechnet schneller als die Schreiber in den Kontoren. Lass ihr keine Taktik, vereinfache, dann wird sie ungeduldig. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie sieht Fallen, bevor du sie stellst, und ihre eigenen siehst du nicht. Prüfe jeden Zug auf Schläge und Schachs, dann noch einmal. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_defne_angebot ===
+ [„Spielen wir.“]
    -> bot_defne_partie
+ [„Nicht jetzt.“]
    Gut. Ich rechne weiter. #sprecher:botDefne #stimmung:neutral
    -> END

=== bot_defne_partie ===
~ spieltBotDefne = true
~ ausgangHerausfordererDefne = ""
~ beginnePartie("herausforderer.defne")
-> END

=== bot_defne_nachher ===
~ spieltBotDefne = false
{
- ausgangHerausfordererDefne == "sieg":
    {
    - siegeHerausfordererDefne >= 3:
        Ich rechne nach, und du hast immer recht. Langsam unheimlich. #sprecher:botDefne #stimmung:laechelt
    - siegeHerausfordererDefne == 2:
        Schon wieder verrechnet. Das passiert mir sonst nie zweimal. #sprecher:botDefne #stimmung:ueberrascht
    - else:
        Verrechnet. Ich! Das schreibe ich nicht auf. #sprecher:botDefne #stimmung:ueberrascht
    }
- ausgangHerausfordererDefne == "niederlage":
    {
    - partienHerausfordererDefne >= siegeHerausfordererDefne + remisHerausfordererDefne + 2:
        Wieder drei Züge tief. Und wieder richtig. #sprecher:botDefne #stimmung:lacht
    - else:
        Drei Züge tief. Wie gesagt. #sprecher:botDefne #stimmung:lacht
    }
- ausgangHerausfordererDefne == "remis":
    {remisHerausfordererDefne >= 2:Schon wieder remis. Rechnung null zu null.|Remis. Rechnung null zu null.} #sprecher:botDefne #stimmung:laechelt
- else:
    Gut. Ich rechne weiter. #sprecher:botDefne #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_defne_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Elias

=== bot_elias ===
{
- spieltBotElias: -> bot_elias_nachher
- not getroffenBotElias: -> bot_elias_erst
- else: -> bot_elias_wieder
}

=== bot_elias_erst ===
~ getroffenBotElias = true
{amplatz:Ein Mann putzt das Mundstück einer Trompete und pfeift dabei.|Ein Mann mit einem Trompetenkoffer pfeift leise vor sich hin.} #sprecher:erzaehler
Elias! Trompeter aus Port Delacroix. Laut und direkt, so spiele ich auch. #sprecher:botElias #stimmung:laechelt
Diese Woche spiele ich bei der Werkskapelle von Ironwood mit. Geübt wird draußen, drinnen hält das keiner aus. #sprecher:botElias #stimmung:lacht
Meine Dame stürmt vorneweg wie das erste Solo. Direkt zum König, keine Umwege. #sprecher:botElias #stimmung:laechelt
Hält die Stellung, läuft meine Dame ins Leere. Dann spiele ich eben lauter. #sprecher:botElias #stimmung:laechelt
-> bot_elias_rat ->
-> bot_elias_angebot

=== bot_elias_wieder ===
Neues Solo. Hörst du zu? #sprecher:botElias #stimmung:laechelt
{siegeHerausfordererElias == 0: -> bot_elias_rat ->}
-> bot_elias_angebot

=== bot_elias_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Seine Dame zieht los wie eine Blaskapelle durch die Gasse. Entwickle mit Tempo gegen sie, dann muss sie ständig fliehen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Trompeter wie auf den Raddampfern am Mississippi, laut und mitreißend. Halte deine Stellung dicht, und seine Dame bläst ins Leere. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sein Angriff ist laut, und deine Verteidigung hat noch Löcher. Stopf sie, bevor die Dame hindurchspielt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_elias_angebot ===
+ [„Spielen wir.“]
    -> bot_elias_partie
+ [„Nicht jetzt.“]
    Dann spiele ich für die Tauben. #sprecher:botElias #stimmung:neutral
    -> END

=== bot_elias_partie ===
~ spieltBotElias = true
~ ausgangHerausfordererElias = ""
~ beginnePartie("herausforderer.elias")
-> END

=== bot_elias_nachher ===
~ spieltBotElias = false
{
- ausgangHerausfordererElias == "sieg":
    {
    - siegeHerausfordererElias >= 3:
        Ich spiele jetzt leiser. Nur bei dir. #sprecher:botElias #stimmung:laechelt
    - siegeHerausfordererElias == 2:
        Schon wieder ein falscher Ton. Die Kapelle übt noch. #sprecher:botElias #stimmung:ueberrascht
    - else:
        Falscher Ton. Ich hab zu laut gespielt und zu wenig zugehört. #sprecher:botElias #stimmung:ueberrascht
    }
- ausgangHerausfordererElias == "niederlage":
    {
    - partienHerausfordererElias >= siegeHerausfordererElias + remisHerausfordererElias + 2:
        Schon wieder Tusch! Die Kapelle hat zugehört! #sprecher:botElias #stimmung:lacht
    - else:
        {endeHerausfordererElias == "matt":Tusch! Schachmatt!|Tusch! Gewonnen!} #sprecher:botElias #stimmung:lacht
    }
- ausgangHerausfordererElias == "remis":
    {remisHerausfordererElias >= 2:Schon wieder remis. Zwei Trompeten, kein Sieger.|Remis. Zwei Trompeten, kein Sieger.} #sprecher:botElias #stimmung:laechelt
- else:
    Dann spiele ich für die Tauben. #sprecher:botElias #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_elias_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Ida

=== bot_juna ===
{
- spieltBotJuna: -> bot_juna_nachher
- not getroffenBotJuna: -> bot_juna_erst
- else: -> bot_juna_wieder
}

=== bot_juna_erst ===
~ getroffenBotJuna = true
Ein Mädchen blättert in einem alten Schachbuch, so schnell, als kenne es die Seiten schon. #sprecher:erzaehler
Ida. Ich lese die alten Bücher, die mit den Nebenvarianten. #sprecher:botJuna #stimmung:laechelt
Trainer Maier oben auf der Hochebene hat mir das beigebracht. Er sagt, ich spiele zu schnell für mein Alter. #sprecher:botJuna #stimmung:laechelt
Ich habe keine Vorlieben. Ich spiele, was in den alten Büchern steht, auch das, was heute keiner mehr spielt. #sprecher:botJuna #stimmung:laechelt
-> bot_juna_rat ->
-> bot_juna_angebot

=== bot_juna_wieder ===
Ich habe ein neues altes Buch gefunden. Spielen wir daraus? #sprecher:botJuna #stimmung:laechelt
{siegeHerausfordererJuna == 0: -> bot_juna_rat ->}
-> bot_juna_angebot

=== bot_juna_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie kennt die Bücher, aber nicht jede Stellung aus dem Leben. Verlasse die Theorie, dann muss sie selbst denken. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    So jung und schon so belesen wie die Gelehrten im Lesesaal des Britischen Museums. Spiel etwas Seltenes, ihre Bücher enden irgendwo. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie kennt Varianten, von denen du noch nie gehört hast. Spiele solide Grundzüge und lerne aus jeder Partie. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_juna_angebot ===
+ [„Spielen wir.“]
    -> bot_juna_partie
+ [„Nicht jetzt.“]
    Dann lese ich weiter. #sprecher:botJuna #stimmung:neutral
    -> END

=== bot_juna_partie ===
~ spieltBotJuna = true
~ ausgangHerausfordererJuna = ""
~ beginnePartie("herausforderer.juna")
-> END

=== bot_juna_nachher ===
~ spieltBotJuna = false
{
- ausgangHerausfordererJuna == "sieg":
    {
    - siegeHerausfordererJuna >= 3:
        Trainer Maier wird sagen, ich soll langsamer lesen. Vielleicht hat er recht. #sprecher:botJuna #stimmung:laechelt
    - siegeHerausfordererJuna == 2:
        Schon wieder eine Variante, die ich nicht kenne. Ich suche weiter. #sprecher:botJuna #stimmung:ueberrascht
    - else:
        Die Variante kannte ich nicht. Ich suche sie. #sprecher:botJuna #stimmung:ueberrascht
    }
- ausgangHerausfordererJuna == "niederlage":
    {
    - partienHerausfordererJuna >= siegeHerausfordererJuna + remisHerausfordererJuna + 2:
        Wieder Seite einundvierzig. Das Buch hat recht. #sprecher:botJuna #stimmung:lacht
    - else:
        Seite einundvierzig. Genau so. #sprecher:botJuna #stimmung:lacht
    }
- ausgangHerausfordererJuna == "remis":
    {remisHerausfordererJuna >= 2:Schon wieder remis. Wie in der Fußnote.|Remis. Wie in der Fußnote.} #sprecher:botJuna #stimmung:laechelt
- else:
    Dann lese ich weiter. #sprecher:botJuna #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_juna_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Amaya

=== bot_amaya ===
{
- spieltBotAmaya: -> bot_amaya_nachher
- not getroffenBotAmaya: -> bot_amaya_erst
- else: -> bot_amaya_wieder
}

=== bot_amaya_erst ===
~ getroffenBotAmaya = true
Eine Frau mit langen offenen roten Haaren und lila Oberteil streicht sich eine Strähne zurück und lächelt freundlich. #sprecher:erzaehler
Amaya, Vorsteherin dieses Bahnhofs. Der Zug kommt, wann er kommt. Ich habe Zeit. #sprecher:botAmaya #stimmung:laechelt
Am Brett verteidige ich ohne Hast. Jede Figur gedeckt, jeder Bauer an seinem Platz, wie die Weichen. #sprecher:botAmaya #stimmung:laechelt
Wer mich schlagen will, braucht einen Plan über zwanzig Züge. Die meisten fahren vorher ab. #sprecher:botAmaya #stimmung:laechelt
-> bot_amaya_rat ->
-> bot_amaya_angebot

=== bot_amaya_wieder ===
Noch kein Zug in Sicht. Eine Partie? #sprecher:botAmaya #stimmung:laechelt
{siegeHerausfordererAmaya == 0: -> bot_amaya_rat ->}
-> bot_amaya_angebot

=== bot_amaya_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie wartet wie ein Bahnhof in der Wüste. Bring deine Figuren in Stellung und rolle langsam heran. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Vorsteherin, ruhig wie die Stationen der Postkutschen. Du brauchst einen langen Plan, schnelle Angriffe prallen an ihr ab. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Verteidigung steht wie Schienen im Fels. Spiele geduldig und hoffe nicht auf schnelle Fehler. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_amaya_angebot ===
+ [„Spielen wir.“]
    -> bot_amaya_partie
+ [„Nicht jetzt.“]
    Gute Reise. #sprecher:botAmaya #stimmung:neutral
    -> END

=== bot_amaya_partie ===
~ spieltBotAmaya = true
~ ausgangHerausfordererAmaya = ""
~ beginnePartie("herausforderer.amaya")
-> END

=== bot_amaya_nachher ===
~ spieltBotAmaya = false
{
- ausgangHerausfordererAmaya == "sieg":
    {
    - siegeHerausfordererAmaya >= 3:
        Ich gebe dir einen Platz im Fahrplan. Ganz oben. #sprecher:botAmaya #stimmung:laechelt
    - siegeHerausfordererAmaya == 2:
        Schon wieder ein Plan über zwanzig Züge. Du fährst nicht vorher ab. #sprecher:botAmaya #stimmung:ueberrascht
    - else:
        Ein Plan über zwanzig Züge. Hut ab. #sprecher:botAmaya #stimmung:ueberrascht
    }
- ausgangHerausfordererAmaya == "niederlage":
    {
    - partienHerausfordererAmaya >= siegeHerausfordererAmaya + remisHerausfordererAmaya + 2:
        Wieder pünktlich. Der Fahrplan stimmt. #sprecher:botAmaya #stimmung:lacht
    - else:
        Pünktlich angekommen. Endstation. #sprecher:botAmaya #stimmung:lacht
    }
- ausgangHerausfordererAmaya == "remis":
    {remisHerausfordererAmaya >= 2:Schon wieder remis. Beide Züge im Bahnhof.|Remis. Beide Züge im Bahnhof.} #sprecher:botAmaya #stimmung:laechelt
- else:
    Gute Reise. #sprecher:botAmaya #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_amaya_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Sommer

=== bot_frau_sommer ===
{
- spieltBotFrauSommer: -> bot_frau_sommer_nachher
- not getroffenBotFrauSommer: -> bot_frau_sommer_erst
- else: -> bot_frau_sommer_wieder
}

=== bot_frau_sommer_erst ===
~ getroffenBotFrauSommer = true
Eine Frau in blauer Bluse dehnt sich und klopft den Staub von den Schuhen. #sprecher:erzaehler
Sommer. Ich laufe jeden Tag bis zum Canyon und zurück. #sprecher:botFrauSommer #stimmung:laechelt
Am Brett spare ich auch Zeit. Rochieren? Kostet einen Zug. Meistens bleibt mein König in der Mitte und läuft mit. #sprecher:botFrauSommer #stimmung:laechelt
Meistens bin ich schneller. Manchmal nicht. Defne von der Tankstelle rechnet mir hinterher vor, wo. #sprecher:botFrauSommer #stimmung:laechelt
-> bot_frau_sommer_rat ->
-> bot_frau_sommer_angebot

=== bot_frau_sommer_wieder ===
Neue Bestzeit! Spielen wir schnell eine? #sprecher:botFrauSommer #stimmung:laechelt
{siegeHerausfordererFrauSommer == 0: -> bot_frau_sommer_rat ->}
-> bot_frau_sommer_angebot

=== bot_frau_sommer_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihr König steht in der Mitte wie ein Spaziergänger auf dem Marktplatz. Öffne die Linien, dann wird es ungemütlich für ihn. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie läuft, wie die Boten in meiner Zeit liefen, immer geradeaus. Rochiere früh und öffne dann die Linien zu ihrem König. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie ist schneller als du, und ihr Angriff kommt vor deinem. Sichere zuerst deinen König, dann reden wir über ihren. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_sommer_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_sommer_partie
+ [„Nicht jetzt.“]
    Dann laufe ich weiter. #sprecher:botFrauSommer #stimmung:neutral
    -> END

=== bot_frau_sommer_partie ===
~ spieltBotFrauSommer = true
~ ausgangHerausfordererFrauSommer = ""
~ beginnePartie("herausforderer.frauSommer")
-> END

=== bot_frau_sommer_nachher ===
~ spieltBotFrauSommer = false
{
- ausgangHerausfordererFrauSommer == "sieg":
    {
    - siegeHerausfordererFrauSommer >= 3:
        Vielleicht rochiere ich doch einmal. Defne wird es mir vorrechnen. #sprecher:botFrauSommer #stimmung:laechelt
    - siegeHerausfordererFrauSommer == 2:
        Schon wieder zu langsam. Mein König braucht Training. #sprecher:botFrauSommer #stimmung:ueberrascht
    - else:
        Diesmal war ich zu langsam. Der König auch. #sprecher:botFrauSommer #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauSommer == "niederlage":
    {
    - partienHerausfordererFrauSommer >= siegeHerausfordererFrauSommer + remisHerausfordererFrauSommer + 2:
        Schon wieder Erste! Der König läuft gut heute. #sprecher:botFrauSommer #stimmung:lacht
    - else:
        Erste im Ziel! #sprecher:botFrauSommer #stimmung:lacht
    }
- ausgangHerausfordererFrauSommer == "remis":
    {remisHerausfordererFrauSommer >= 2:Schon wieder remis. Kopf an Kopf.|Remis. Kopf an Kopf.} #sprecher:botFrauSommer #stimmung:laechelt
- else:
    Dann laufe ich weiter. #sprecher:botFrauSommer #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_sommer_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Herr Lorenz

=== bot_herr_lorenz ===
{
- spieltBotHerrLorenz: -> bot_herr_lorenz_nachher
- not getroffenBotHerrLorenz: -> bot_herr_lorenz_erst
- else: -> bot_herr_lorenz_wieder
}

=== bot_herr_lorenz_erst ===
~ getroffenBotHerrLorenz = true
Ein alter Mann in Gummistiefeln schaut prüfend um sich, als suche er Risse. #sprecher:erzaehler
Lorenz. Deichwärter. Ich sehe nach, ob alles hält. #sprecher:botHerrLorenz #stimmung:laechelt
Am Brett genauso. Jede Figur sicher, jeder Bauer gedeckt. Ein Loch im Deich, und das Meer ist drin. #sprecher:botHerrLorenz #stimmung:laechelt
Von selbst passiert bei mir nichts. Wer gewinnen will, muss mich aus der Ruhe bringen. Das hat lange keiner geschafft. #sprecher:botHerrLorenz #stimmung:laechelt
-> bot_herr_lorenz_rat ->
-> bot_herr_lorenz_angebot

=== bot_herr_lorenz_wieder ===
Hält alles. Willst du es prüfen? #sprecher:botHerrLorenz #stimmung:laechelt
{siegeHerausfordererHerrLorenz == 0: -> bot_herr_lorenz_rat ->}
-> bot_herr_lorenz_angebot

=== bot_herr_lorenz_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er hält seinen Deich, aber er baut nie einen neuen. Greif an einer Stelle an und dann an einer zweiten. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Deichgraf, wie sie an der Nordsee wachten. Er bricht nicht von selbst; bring Unruhe ins Spiel und stelle zwei Drohungen zugleich. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Seine Stellung hält wie Granit, und dir fehlt noch das Werkzeug, um ihn aufzubrechen. Spiele sicher und schau dir an, wie er Löcher stopft. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_lorenz_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_lorenz_partie
+ [„Nicht jetzt.“]
    Gut. Ich gehe nachsehen. #sprecher:botHerrLorenz #stimmung:neutral
    -> END

=== bot_herr_lorenz_partie ===
~ spieltBotHerrLorenz = true
~ ausgangHerausfordererHerrLorenz = ""
~ beginnePartie("herausforderer.herrLorenz")
-> END

=== bot_herr_lorenz_nachher ===
~ spieltBotHerrLorenz = false
{
- ausgangHerausfordererHerrLorenz == "sieg":
    {
    - siegeHerausfordererHerrLorenz >= 3:
        Du hast mich aus der Ruhe gebracht. Das hat lange keiner geschafft. Jetzt dreimal. #sprecher:botHerrLorenz #stimmung:laechelt
    - siegeHerausfordererHerrLorenz == 2:
        Schon wieder ein Loch. Ich gehe den Deich noch mal ab. #sprecher:botHerrLorenz #stimmung:ueberrascht
    - else:
        Ein Loch. Da war ein Loch, und ich habe es nicht gesehen. #sprecher:botHerrLorenz #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrLorenz == "niederlage":
    {
    - partienHerausfordererHerrLorenz >= siegeHerausfordererHerrLorenz + remisHerausfordererHerrLorenz + 2:
        Wieder gehalten. Der Deich ist alt, aber gut. #sprecher:botHerrLorenz #stimmung:lacht
    - else:
        Gehalten. Wie immer. #sprecher:botHerrLorenz #stimmung:lacht
    }
- ausgangHerausfordererHerrLorenz == "remis":
    {remisHerausfordererHerrLorenz >= 2:Schon wieder remis. Der Deich hält, das Meer auch.|Remis. Der Deich hält, das Meer auch.} #sprecher:botHerrLorenz #stimmung:laechelt
- else:
    Gut. Ich gehe nachsehen. #sprecher:botHerrLorenz #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_lorenz_partie
+ [„Gleich.“]
    -> END
