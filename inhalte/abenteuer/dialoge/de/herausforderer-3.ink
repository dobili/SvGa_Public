// Herausforderer, Gruppe 3: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 3: Herr Krause, Lina, Pia, Yusuf, Svenja, Philipp, Frau Albrecht, Ella.
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botTom`): beim ersten Treffen Erzählzeile
// und Vorstellung (wie der Bot spielt, seine Schachgeschichte), dann Ambroses Einschätzung, dann
// das Angebot. Nach der Partie öffnet die App denselben Knoten wieder; `spieltBot…` sagt, dass das
// Ergebnis noch nicht besprochen ist, die Hülle setzt `ausgangHerausforderer…` und
// `siegeHerausforderer…` (regeln/dialogvariablen.ts). `getroffenBot…` füllt die Liste
// „Herausforderungen“ im Tagebuch.
// Ambroses Einschätzung (Story-Bibel 5.3, keine Zahlen): Die App setzt beim Ansprechen
// `einschaetzung` (leicht, machbar, ebenbuertig, schwer, sehrSchwer, aussichtslos) aus der
// Abenteuerwertung des Lesers gegen die Zahl des Bots und `einschaetzungGrob` (leichter, gleich,
// staerker). Die Zeile je Bot greift auf, was der Bot von sich erzählt hat; an den Rändern sagt
// Ambrose noch einen Satz dazu. Ambrose spricht nur, wenn er da ist
// (`ambroseFehlt`, wie ambrose-blick.ink und regeln/abwesenheit.ts). Er nennt {held} hier nicht
// beim Namen (Akt 1, Story-Bibel 5.2).

EXTERNAL beginnePartie(begegnung)

VAR held = "Du"
// Aus maple-falls-dachboden.ink, port-delacroix-turnhalle.ink, weg-delacroix-desert.ink und
// capital-arena-aussen.ink: Wann Ambrose da ist. Hier nur gelesen.
VAR ersteLektionBesprochen = false
VAR tiefpunktGesehen = false
VAR versoehnungGesehen = false
VAR abschiedGesehen = false
VAR rivertonMontagGesehen = false
VAR ausgangCapitalArenaFinale = ""
// Die App setzt beim Ansprechen eines Bots (regeln/herausforderer.ts, herausfordererVariablen).
VAR einschaetzung = "ebenbuertig"
VAR einschaetzungGrob = "gleich"
// Ambroses Gespür (Wunsch des Autors, 3.12.2026): Beim ersten Bot, bei dem Ambrose da ist, sagt er
// einmal, woher seine Einschätzung kommt (Ende jedes *_rat). Gilt für alle herausforderer-*.ink.
VAR ambroseGespuerErklaert = false
// Je Bot: getroffen, spielt (Ergebnis offen), Ausgang und Siege (von der Hülle).
VAR getroffenBotHerrKrause = false
VAR spieltBotHerrKrause = false
VAR ausgangHerausfordererHerrKrause = ""
VAR siegeHerausfordererHerrKrause = 0
VAR partienHerausfordererHerrKrause = 0
VAR remisHerausfordererHerrKrause = 0
VAR getroffenBotLina = false
VAR spieltBotLina = false
VAR ausgangHerausfordererLina = ""
VAR siegeHerausfordererLina = 0
VAR partienHerausfordererLina = 0
VAR remisHerausfordererLina = 0
VAR getroffenBotPia = false
VAR spieltBotPia = false
VAR ausgangHerausfordererPia = ""
VAR siegeHerausfordererPia = 0
VAR partienHerausfordererPia = 0
VAR remisHerausfordererPia = 0
VAR getroffenBotYusuf = false
VAR spieltBotYusuf = false
VAR ausgangHerausfordererYusuf = ""
VAR siegeHerausfordererYusuf = 0
VAR partienHerausfordererYusuf = 0
VAR remisHerausfordererYusuf = 0
VAR getroffenBotSvenja = false
VAR spieltBotSvenja = false
VAR ausgangHerausfordererSvenja = ""
VAR siegeHerausfordererSvenja = 0
VAR partienHerausfordererSvenja = 0
VAR remisHerausfordererSvenja = 0
VAR getroffenBotPhilipp = false
VAR spieltBotPhilipp = false
VAR ausgangHerausfordererPhilipp = ""
VAR siegeHerausfordererPhilipp = 0
VAR partienHerausfordererPhilipp = 0
VAR remisHerausfordererPhilipp = 0
VAR getroffenBotFrauAlbrecht = false
VAR spieltBotFrauAlbrecht = false
VAR ausgangHerausfordererFrauAlbrecht = ""
VAR siegeHerausfordererFrauAlbrecht = 0
VAR partienHerausfordererFrauAlbrecht = 0
VAR remisHerausfordererFrauAlbrecht = 0
VAR getroffenBotElla = false
VAR spieltBotElla = false
VAR ausgangHerausfordererElla = ""
VAR siegeHerausfordererElla = 0
VAR partienHerausfordererElla = 0
VAR remisHerausfordererElla = 0

// Ortstreue (Tagesabläufe, Auftrag des Autors 16.12.2026): Die App setzt beim Ansprechen, ob der
// Bot an seinem Szenenplatz steht (amplatz); abseits beschreibt die erste Zeile nicht den Platz.
VAR amplatz = true
// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Herr Krause

=== bot_herr_krause ===
{
- spieltBotHerrKrause: -> bot_herr_krause_nachher
- not getroffenBotHerrKrause: -> bot_herr_krause_erst
- else: -> bot_herr_krause_wieder
}

=== bot_herr_krause_erst ===
~ getroffenBotHerrKrause = true
{amplatz:Ein Mann mit einem Hammer am Gürtel mustert die Zäune des Hofs.|Ein Mann mit einem Hammer am Gürtel sieht sich auf dem Hof um.} #sprecher:erzaehler
Krause. Ich baue Zäune, hier auf dem Hof und auf dem Brett, nicht wie Bernd nebenan. #sprecher:botHerrKrause #stimmung:laechelt
Früh rochieren, Bauern davor, Zaun zu. Dann warten. #sprecher:botHerrKrause #stimmung:laechelt
Angreifen mag ich nicht. Beim Warten übersehe ich allerdings manchmal, was über den Zaun kommt. #sprecher:botHerrKrause #stimmung:laechelt
-> bot_herr_krause_rat ->
-> bot_herr_krause_angebot

=== bot_herr_krause_wieder ===
Neuer Zaun, höher als vorher. Willst du drüber? #sprecher:botHerrKrause #stimmung:laechelt
{siegeHerausfordererHerrKrause == 0: -> bot_herr_krause_rat ->}
-> bot_herr_krause_angebot

=== bot_herr_krause_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er baut Zäune und döst dahinter. Droh ihm etwas über den Zaun, er merkt es spät. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Hinter seinem Zaun ist er sicher, davor schläft er. Stelle ihm kleine Drohungen, eine nach der anderen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sein Zaun hält, und deine Angriffe sind noch ungestüm. Bau erst deinen eigenen Zaun. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_herr_krause_angebot ===
+ [„Spielen wir.“]
    -> bot_herr_krause_partie
+ [„Nicht jetzt.“]
    Gut. Ich hab zu tun. #sprecher:botHerrKrause #stimmung:neutral
    -> END

=== bot_herr_krause_partie ===
~ spieltBotHerrKrause = true
~ ausgangHerausfordererHerrKrause = ""
~ beginnePartie("herausforderer.herrKrause")
-> END

=== bot_herr_krause_nachher ===
~ spieltBotHerrKrause = false
{
- ausgangHerausfordererHerrKrause == "sieg":
    {
    - siegeHerausfordererHerrKrause >= 3:
        Bernd lacht schon über meine Zäune. Dir gönne ich es. #sprecher:botHerrKrause #stimmung:laechelt
    - siegeHerausfordererHerrKrause == 2:
        Schon wieder über den Zaun. Ich brauch Stacheldraht. #sprecher:botHerrKrause #stimmung:ueberrascht
    - else:
        Da ist doch was über den Zaun gekommen. Muss ich höher bauen. #sprecher:botHerrKrause #stimmung:ueberrascht
    }
- ausgangHerausfordererHerrKrause == "niederlage":
    {
    - partienHerausfordererHerrKrause >= siegeHerausfordererHerrKrause + remisHerausfordererHerrKrause + 2:
        Zaun hat wieder gehalten. Bernd soll sich das ansehen. #sprecher:botHerrKrause #stimmung:lacht
    - else:
        Zaun gehalten. Und am Ende doch gewonnen. #sprecher:botHerrKrause #stimmung:lacht
    }
- ausgangHerausfordererHerrKrause == "remis":
    {remisHerausfordererHerrKrause >= 2:Schon wieder remis. Zaun gegen Zaun.|Remis. Zaun gegen Zaun.} #sprecher:botHerrKrause #stimmung:laechelt
- else:
    Gut. Ich hab zu tun. #sprecher:botHerrKrause #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_herr_krause_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Lina

=== bot_lina ===
{
- spieltBotLina: -> bot_lina_nachher
- not getroffenBotLina: -> bot_lina_erst
- else: -> bot_lina_wieder
}

=== bot_lina_erst ===
~ getroffenBotLina = true
{amplatz:Ein Mädchen steht stramm wie ein Soldat und grüßt dich mit der Hand an der Stirn.|Ein Mädchen nimmt Haltung an wie ein Soldat und grüßt dich mit der Hand an der Stirn.} #sprecher:erzaehler
Lina, zu Diensten! Meine Bauern marschieren nach vorn. Immer. #sprecher:botLina #stimmung:laechelt
Rochade? Ach was. Mein König bleibt in der Mitte und schaut zu. #sprecher:botLina #stimmung:laechelt
Er wundert sich manchmal. Mein Vater Rolf hinten im Wald auch. #sprecher:botLina #stimmung:laechelt
-> bot_lina_rat ->
-> bot_lina_angebot

=== bot_lina_wieder ===
Die Bauern stehen wieder bereit. Antreten? #sprecher:botLina #stimmung:laechelt
{siegeHerausfordererLina == 0: -> bot_lina_rat ->}
-> bot_lina_angebot

=== bot_lina_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihr König steht in der Mitte wie ein Wegweiser im Sturm. Öffne die Linien, und er fällt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ihre Bauern marschieren, ihr König wartet ungeschützt. Rochiere selbst und öffne dann die Mitte. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihr Marsch ist wild, und wildes Spiel bringt dich noch durcheinander. Bring erst deinen König in Sicherheit. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_lina_angebot ===
+ [„Spielen wir.“]
    -> bot_lina_partie
+ [„Nicht jetzt.“]
    Dann marschiere ich allein weiter. #sprecher:botLina #stimmung:neutral
    -> END

=== bot_lina_partie ===
~ spieltBotLina = true
~ ausgangHerausfordererLina = ""
~ beginnePartie("herausforderer.lina")
-> END

=== bot_lina_nachher ===
~ spieltBotLina = false
{
- ausgangHerausfordererLina == "sieg":
    {
    - siegeHerausfordererLina >= 3:
        Vielleicht rochiere ich doch mal. Aber nur einmal. #sprecher:botLina #stimmung:laechelt
    - siegeHerausfordererLina == 2:
        Wieder gewundert, mein König. Und wieder zu Recht. #sprecher:botLina #stimmung:ueberrascht
    - else:
        Mein König hat sich gewundert. Diesmal zu Recht. #sprecher:botLina #stimmung:ueberrascht
    }
- ausgangHerausfordererLina == "niederlage":
    {
    - partienHerausfordererLina >= siegeHerausfordererLina + remisHerausfordererLina + 2:
        Noch ein Durchmarsch! Die Bauern kennen jetzt den Weg. #sprecher:botLina #stimmung:lacht
    - else:
        Durchmarsch! Die Bauern sind angekommen! #sprecher:botLina #stimmung:lacht
    }
- ausgangHerausfordererLina == "remis":
    {remisHerausfordererLina >= 2:Schon wieder remis. Die Bauern machen Rast.|Remis. Die Bauern machen Rast.} #sprecher:botLina #stimmung:laechelt
- else:
    Dann marschiere ich allein weiter. #sprecher:botLina #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_lina_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Pia

=== bot_pia ===
{
- spieltBotPia: -> bot_pia_nachher
- not getroffenBotPia: -> bot_pia_erst
- else: -> bot_pia_wieder
}

=== bot_pia_erst ===
~ getroffenBotPia = true
{amplatz:Eine junge Frau dreht eine Schachdame zwischen den Fingern wie einen Glücksbringer.|Eine junge Frau sitzt da und dreht eine Schachdame zwischen den Fingern wie einen Glücksbringer.} #sprecher:erzaehler
Ich bin Pia. Das ist meine Dame. Sie ist die Beste auf dem Brett, und sie weiß es. #sprecher:botPia #stimmung:laechelt
Wenn der Weg frei ist, greift sie an. Bumm. Gegen starke Leute ist er selten frei. #sprecher:botPia #stimmung:laechelt
Jakob will sie immer abtauschen. Manchmal tausch ich sie aus Versehen selbst. Und wenn jemand sie wegjagt, weiß ich nicht mehr, was ich wollte. #sprecher:botPia #stimmung:laechelt
-> bot_pia_rat ->
-> bot_pia_angebot

=== bot_pia_wieder ===
{partienHerausfordererPia > 0:Meine Dame hat sich erholt. Noch eine?|Meine Dame ist bereit. Eine Partie?} #sprecher:botPia #stimmung:laechelt
{siegeHerausfordererPia == 0: -> bot_pia_rat ->}
-> bot_pia_angebot

=== bot_pia_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ihre Dame ist ihr einziger Plan. Jage sie mit Tempo, dann gehört die Partie dir. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie hat eine Dame als Leibwache. Vertreibe sie mit Zügen, die etwas bringen, dann steht Pia ohne Plan da. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Dame ist schnell und stark. Lass nichts offen, was sie in einem Zug erreichen kann. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_pia_angebot ===
+ [„Spielen wir.“]
    -> bot_pia_partie
+ [„Nicht jetzt.“]
    Okay. Meine Dame wartet. #sprecher:botPia #stimmung:neutral
    -> END

=== bot_pia_partie ===
~ spieltBotPia = true
~ ausgangHerausfordererPia = ""
~ beginnePartie("herausforderer.pia")
-> END

=== bot_pia_nachher ===
~ spieltBotPia = false
{
- ausgangHerausfordererPia == "sieg":
    {
    - siegeHerausfordererPia >= 3:
        Vielleicht ist sie doch nicht die Beste. Sag ihr das bitte nicht. #sprecher:botPia #stimmung:laechelt
    - siegeHerausfordererPia == 2:
        Schon wieder! Meine Dame ist beleidigt. #sprecher:botPia #stimmung:ueberrascht
    - else:
        Meine Dame hatte heute keinen guten Tag. Und ich hab sie auch noch falsch losgeschickt. #sprecher:botPia #stimmung:ueberrascht
    }
- ausgangHerausfordererPia == "niederlage":
    {
    - partienHerausfordererPia >= siegeHerausfordererPia + remisHerausfordererPia + 2:
        Noch mal Bumm! Sie hat sich richtig warm gespielt. #sprecher:botPia #stimmung:lacht
    - else:
        Bumm! Ich hab doch gesagt, sie ist die Beste. #sprecher:botPia #stimmung:lacht
    }
- ausgangHerausfordererPia == "remis":
    {remisHerausfordererPia >= 2:Schon wieder remis. Meine Dame braucht eine Pause.|Remis. Meine Dame braucht eine Pause.} #sprecher:botPia #stimmung:laechelt
- else:
    Okay. Meine Dame wartet. #sprecher:botPia #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_pia_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Yusuf

=== bot_yusuf ===
{
- spieltBotYusuf: -> bot_yusuf_nachher
- not getroffenBotYusuf: -> bot_yusuf_erst
- else: -> bot_yusuf_wieder
}

=== bot_yusuf_erst ===
~ getroffenBotYusuf = true
{amplatz:Ein junger Mann sieht zum Kanal hinüber, als zählte er schon die Ringe, die seine Kiesel gleich machen.|Ein junger Mann dreht einen flachen Kiesel zwischen den Fingern, als zählte er schon die Ringe auf dem Wasser.} #sprecher:erzaehler
Hey. Yusuf. Ich rechne gern kurz und schnell. Zwei Züge, drei Züge, zack. #sprecher:botYusuf #stimmung:laechelt
Wenn ich eine Kombination sehe, spiele ich sie sofort, genau wie meine Cousine Derya. Ich seh nur nicht so viele, wie ich gern würde. #sprecher:botYusuf #stimmung:laechelt
Bauernstruktur? Endspiel? Langweilig. Ich will, dass es knallt. #sprecher:botYusuf #stimmung:laechelt
-> bot_yusuf_rat ->
-> bot_yusuf_angebot

=== bot_yusuf_wieder ===
{partienHerausfordererYusuf > 0:Noch eine|Eine Partie}? Ich hab Lust auf Knall. #sprecher:botYusuf #stimmung:laechelt
{siegeHerausfordererYusuf == 0: -> bot_yusuf_rat ->}
-> bot_yusuf_angebot

=== bot_yusuf_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er rechnet kurz, nicht weit. Halte die Stellung ruhig, dann findet er nichts, was knallt. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Flink im Kopf und ungeduldig. Tausche ab und führe ihn ins Endspiel, dort langweilt er sich. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er sieht kurze Kombinationen schneller als du. Frag vor jedem Zug, was hängt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_yusuf_angebot ===
+ [„Spielen wir.“]
    -> bot_yusuf_partie
+ [„Nicht jetzt.“]
    {amplatz:Dann werf ich weiter Kiesel.|Dann werf ich nachher wieder Kiesel.} #sprecher:botYusuf #stimmung:neutral
    -> END

=== bot_yusuf_partie ===
~ spieltBotYusuf = true
~ ausgangHerausfordererYusuf = ""
~ beginnePartie("herausforderer.yusuf")
-> END

=== bot_yusuf_nachher ===
~ spieltBotYusuf = false
{
- ausgangHerausfordererYusuf == "sieg":
    {
    - siegeHerausfordererYusuf >= 3:
        Okay, ich gebe zu: Kombinationen brauchen auch eine gute Stellung. Sag's nicht Derya. #sprecher:botYusuf #stimmung:laechelt
    - siegeHerausfordererYusuf == 2:
        Wieder kein Knall. Du spielst zu ordentlich für mich. #sprecher:botYusuf #stimmung:ueberrascht
    - else:
        Ich hab eine Kombination gesucht und dabei meine eigenen Figuren vergessen. #sprecher:botYusuf #stimmung:ueberrascht
    }
- ausgangHerausfordererYusuf == "niederlage":
    {
    - partienHerausfordererYusuf >= siegeHerausfordererYusuf + remisHerausfordererYusuf + 2:
        Noch mal zack! Diesmal hab ich wirklich gerechnet. #sprecher:botYusuf #stimmung:lacht
    - else:
        Zack! Siehst du, manchmal knallt es doch. #sprecher:botYusuf #stimmung:lacht
    }
- ausgangHerausfordererYusuf == "remis":
    {remisHerausfordererYusuf >= 2:Noch mal unentschieden! Wieder ohne Knall? Schade.|Remis? Ohne Knall? Schade.} #sprecher:botYusuf #stimmung:laechelt
- else:
    {amplatz:Dann werf ich weiter Kiesel.|Dann werf ich nachher wieder Kiesel.} #sprecher:botYusuf #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_yusuf_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Svenja

=== bot_svenja ===
{
- spieltBotSvenja: -> bot_svenja_nachher
- not getroffenBotSvenja: -> bot_svenja_erst
- else: -> bot_svenja_wieder
}

=== bot_svenja_erst ===
~ getroffenBotSvenja = true
{amplatz:Eine junge Frau schaut auf den Kahn im Kanal und lächelt, als hätte sie eine Idee.|Eine junge Frau sitzt da und lächelt, als hätte sie eine Idee.} #sprecher:erzaehler
Hi. Svenja. Ich träume gerade vom großen Opfer. #sprecher:botSvenja #stimmung:laechelt
Turm weg, Dame weg, und am Ende Matt mit dem Springer. Das ist mein Traum. #sprecher:botSvenja #stimmung:laechelt
Mein Bruder Philipp zählt Münzen, ich zähle Träume. Meistens fehlt mir am Ende ein Zug. #sprecher:botSvenja #stimmung:laechelt
-> bot_svenja_rat ->
-> bot_svenja_angebot

=== bot_svenja_wieder ===
Ich hab ein neues Opfer geträumt. Spielst du mit? #sprecher:botSvenja #stimmung:laechelt
{siegeHerausfordererSvenja == 0: -> bot_svenja_rat ->}
-> bot_svenja_angebot

=== bot_svenja_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein Opfer ohne Rechnung ist ein Brief ohne Anschrift. Nimm, was sie dir schenkt, und zähle nach. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie opfert mit Herz. Nimm das Opfer an, aber zähle, ob ihr am Ende ein Zug fehlt. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Opfer sind kühn, und manche sitzen. Nimm nichts, bevor du nachgezählt hast. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_svenja_angebot ===
+ [„Spielen wir.“]
    -> bot_svenja_partie
+ [„Nicht jetzt.“]
    Dann träume ich weiter. #sprecher:botSvenja #stimmung:neutral
    -> END

=== bot_svenja_partie ===
~ spieltBotSvenja = true
~ ausgangHerausfordererSvenja = ""
~ beginnePartie("herausforderer.svenja")
-> END

=== bot_svenja_nachher ===
~ spieltBotSvenja = false
{
- ausgangHerausfordererSvenja == "sieg":
    {
    - siegeHerausfordererSvenja >= 3:
        Philipp sagt, ich soll erst zählen und dann träumen. Langweilig, aber vielleicht hat er recht. #sprecher:botSvenja #stimmung:laechelt
    - siegeHerausfordererSvenja == 2:
        Schon wieder einen Zug zu wenig. Ich glaube, mir fehlen immer die gleichen. #sprecher:botSvenja #stimmung:ueberrascht
    - else:
        Wieder ein Zug zu wenig. Aber das Opfer war schön, oder? #sprecher:botSvenja #stimmung:ueberrascht
    }
- ausgangHerausfordererSvenja == "niederlage":
    {
    - partienHerausfordererSvenja >= siegeHerausfordererSvenja + remisHerausfordererSvenja + 2:
        Schon wieder geklappt! Noch ein Traum, der wahr geworden ist! #sprecher:botSvenja #stimmung:lacht
    - else:
        Gewonnen! Fast wie in meinem Traum. Ich glaub's nicht. #sprecher:botSvenja #stimmung:lacht
    }
- ausgangHerausfordererSvenja == "remis":
    {remisHerausfordererSvenja >= 2:Schon wieder remis. Ein halber Traum.|Remis. Ein halber Traum.} #sprecher:botSvenja #stimmung:laechelt
- else:
    Dann träume ich weiter. #sprecher:botSvenja #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_svenja_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Philipp

=== bot_philipp ===
{
- spieltBotPhilipp: -> bot_philipp_nachher
- not getroffenBotPhilipp: -> bot_philipp_erst
- else: -> bot_philipp_wieder
}

=== bot_philipp_erst ===
~ getroffenBotPhilipp = true
{amplatz:Ein junger Mann im grünen Hemd zählt Münzen von einer Hand in die andere.|Ein junger Mann im grünen Hemd sitzt da und zählt Münzen von einer Hand in die andere.} #sprecher:erzaehler
Philipp, angenehm. Ich verwalte das Schleusengeld. Jede Münze zählt. #sprecher:botPhilipp #stimmung:laechelt
Beim Schach ist es genauso. Ein Bauer ist eine Münze. Wer mehr hat, ist reicher. #sprecher:botPhilipp #stimmung:laechelt
Meine Schwester Svenja verschenkt Figuren, ich nie. Einen geschenkten Bauern lehne ich nie ab. #sprecher:botPhilipp #stimmung:laechelt
-> bot_philipp_rat ->
-> bot_philipp_angebot

=== bot_philipp_wieder ===
Neue Partie, neue Rechnung? #sprecher:botPhilipp #stimmung:laechelt
{siegeHerausfordererPhilipp == 0: -> bot_philipp_rat ->}
-> bot_philipp_angebot

=== bot_philipp_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er zählt Bauern wie ein Krämer. Schenk ihm einen, der vergiftet ist, und er beißt hinein. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Er nimmt jeden geschenkten Bauern. Biete ihm nur Geschenke an, die dir Zeit oder Angriff bringen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet Material genauer als du. Verliere keinen Bauern ohne Grund, er gibt ihn nie zurück. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_philipp_angebot ===
+ [„Spielen wir.“]
    -> bot_philipp_partie
+ [„Nicht jetzt.“]
    Gut. Ich zähle weiter. #sprecher:botPhilipp #stimmung:neutral
    -> END

=== bot_philipp_partie ===
~ spieltBotPhilipp = true
~ ausgangHerausfordererPhilipp = ""
~ beginnePartie("herausforderer.philipp")
-> END

=== bot_philipp_nachher ===
~ spieltBotPhilipp = false
{
- ausgangHerausfordererPhilipp == "sieg":
    {
    - siegeHerausfordererPhilipp >= 3:
        Ich glaube, ein König zählt mehr als alle Münzen. Das muss ich neu buchen. #sprecher:botPhilipp #stimmung:laechelt
    - siegeHerausfordererPhilipp == 2:
        Schon wieder genau gezählt und trotzdem verloren. Die Rechnung stimmt nicht. #sprecher:botPhilipp #stimmung:ueberrascht
    - else:
        Jeden Bauern gezählt. Und trotzdem verloren. Das passt in keine Kasse. #sprecher:botPhilipp #stimmung:ueberrascht
    }
- ausgangHerausfordererPhilipp == "niederlage":
    {
    - partienHerausfordererPhilipp >= siegeHerausfordererPhilipp + remisHerausfordererPhilipp + 2:
        Wieder im Plus. Ich führe Buch über dich. #sprecher:botPhilipp #stimmung:lacht
    - else:
        Bilanz: eine Partie gewonnen, nichts verschenkt. Ordentlich. #sprecher:botPhilipp #stimmung:lacht
    }
- ausgangHerausfordererPhilipp == "remis":
    {remisHerausfordererPhilipp >= 2:Schon wieder remis. Ausgeglichene Bilanz.|Remis. Ausgeglichene Bilanz.} #sprecher:botPhilipp #stimmung:laechelt
- else:
    Gut. Ich zähle weiter. #sprecher:botPhilipp #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_philipp_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Albrecht

=== bot_frau_albrecht ===
{
- spieltBotFrauAlbrecht: -> bot_frau_albrecht_nachher
- not getroffenBotFrauAlbrecht: -> bot_frau_albrecht_erst
- else: -> bot_frau_albrecht_wieder
}

=== bot_frau_albrecht_erst ===
~ getroffenBotFrauAlbrecht = true
{amplatz:Eine Dame mit offenem weißem Haar in dunkelroter Bluse dreht sich vom Pavillon zu dir um, als hätte sie eben ein Gemälde betrachtet.|Eine Dame mit offenem weißem Haar in dunkelroter Bluse sitzt da und sieht zu dir auf, als hätte sie eben ein Gemälde betrachtet.} #sprecher:erzaehler
// Spieltest P6 Akt 2 (8.12.2026): Nach dem Montag stehen Bildschirmtische im Pavillon; sie schwärmt
// dann von dem, was war.
~ temp nachFinale = not (ausgangCapitalArenaFinale == "")
{nachFinale:Albrecht, angenehm. Ist er nicht hübsch, der Pavillon? Fast wieder wie früher.|{rivertonMontagGesehen:Albrecht, angenehm. Er war so hübsch, der Pavillon. Jetzt leuchtet er nur noch.|Albrecht, angenehm. Ist er nicht hübsch, der Pavillon?}} #sprecher:botFrauAlbrecht #stimmung:laechelt
Beim Schach suche ich auch das Hübsche. Den Zug, der nach etwas aussieht. #sprecher:botFrauAlbrecht #stimmung:laechelt
Der einfache Zug wäre oft besser gewesen, sagt meine Schülerin Ella. Aber er ist so einfach. #sprecher:botFrauAlbrecht #stimmung:laechelt
-> bot_frau_albrecht_rat ->
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_wieder ===
Eine Partie, wenn du magst? Ich verspreche hübsche Züge. #sprecher:botFrauAlbrecht #stimmung:laechelt
{siegeHerausfordererFrauAlbrecht == 0: -> bot_frau_albrecht_rat ->}
-> bot_frau_albrecht_angebot

=== bot_frau_albrecht_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Endlich jemand mit Geschmack. Leider wählt sie das Schöne, wo das Schlichte siegt. Spiel du schlicht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie spielt elegant wie auf einem Ball. Bleib bei den einfachen Zügen, die Eleganz kostet sie Zeit. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre eleganten Züge sind gefährlicher als deine schlichten, fürchte ich. Prüfe sie trotzdem, manche sind nur Schmuck. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_albrecht_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_albrecht_partie
+ [„Nicht jetzt.“]
    {amplatz:Dann betrachte ich weiter den Pavillon.|Dann gehe ich nachher wieder zum Pavillon.} #sprecher:botFrauAlbrecht #stimmung:neutral
    -> END

=== bot_frau_albrecht_partie ===
~ spieltBotFrauAlbrecht = true
~ ausgangHerausfordererFrauAlbrecht = ""
~ beginnePartie("herausforderer.frauAlbrecht")
-> END

=== bot_frau_albrecht_nachher ===
~ spieltBotFrauAlbrecht = false
{
- ausgangHerausfordererFrauAlbrecht == "sieg":
    {
    - siegeHerausfordererFrauAlbrecht >= 3:
        Ich glaube, schlicht ist auch eine Art von schön. Das muss ich mir noch überlegen. #sprecher:botFrauAlbrecht #stimmung:laechelt
    - siegeHerausfordererFrauAlbrecht == 2:
        Schon wieder schlicht und gut. Ella wird sich freuen, das zu hören. #sprecher:botFrauAlbrecht #stimmung:ueberrascht
    - else:
        Gut gemacht. Schlicht, aber gut. Ich bewundere das. #sprecher:botFrauAlbrecht #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauAlbrecht == "niederlage":
    {
    - partienHerausfordererFrauAlbrecht >= siegeHerausfordererFrauAlbrecht + remisHerausfordererFrauAlbrecht + 2:
        Schon wieder ein hübscher Zug, der gewonnen hat. Was für ein Tag. #sprecher:botFrauAlbrecht #stimmung:lacht
    - else:
        Hast du meinen hübschesten Zug gesehen? Herrlich, nicht? #sprecher:botFrauAlbrecht #stimmung:lacht
    }
- ausgangHerausfordererFrauAlbrecht == "remis":
    {remisHerausfordererFrauAlbrecht >= 2:Schon wieder remis. Ein hübsches Gleichgewicht.|Remis. Ein hübsches Gleichgewicht.} #sprecher:botFrauAlbrecht #stimmung:laechelt
- else:
    {amplatz:Dann betrachte ich weiter den Pavillon.|Dann gehe ich nachher wieder zum Pavillon.} #sprecher:botFrauAlbrecht #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_albrecht_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Ella

=== bot_ella ===
{
- spieltBotElla: -> bot_ella_nachher
- not getroffenBotElla: -> bot_ella_erst
- else: -> bot_ella_wieder
}

=== bot_ella_erst ===
~ getroffenBotElla = true
{amplatz:Eine junge Frau mit kurzem rotem Bob holt ein Heft hervor und schreibt Züge hinein, sauber untereinander.|Eine junge Frau mit kurzem rotem Bob sitzt da, holt ein Heft hervor und schreibt Züge hinein, sauber untereinander.} #sprecher:erzaehler
Ich bin Ella. Ich spiele ganz normal, ohne Tricks. Mit allen Fehlern, die man am Anfang so macht. #sprecher:botElla #stimmung:laechelt
Meine Trainerin Frau Albrecht sagt, ich bin ein guter Maßstab. Wer mich schlägt, ist besser geworden. #sprecher:botElla #stimmung:laechelt
Ich schreibe jede Partie auf, auch die von Jakob und Pia. Dann sieht man, wer besser wird. #sprecher:botElla #stimmung:laechelt
-> bot_ella_rat ->
-> bot_ella_angebot

=== bot_ella_wieder ===
Neue Seite im Heft. {partienHerausfordererElla > 0:Noch eine|Eine} Partie? #sprecher:botElla #stimmung:laechelt
{siegeHerausfordererElla == 0: -> bot_ella_rat ->}
-> bot_ella_angebot

=== bot_ella_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Ein ehrliches Maß, wie die Elle beim Schneider. Ich glaube, du bist schon darüber hinausgewachsen. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein ehrliches Maß, wie die Elle beim Schneider. Heute erfährst du, wie groß du bist. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ein ehrliches Maß, wie die Elle beim Schneider. Noch reichst du nicht ganz heran. Miss dich trotzdem. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_ella_angebot ===
+ [„Spielen wir.“]
    -> bot_ella_partie
+ [„Nicht jetzt.“]
    Dann schreibe ich nichts auf. #sprecher:botElla #stimmung:neutral
    -> END

=== bot_ella_partie ===
~ spieltBotElla = true
~ ausgangHerausfordererElla = ""
~ beginnePartie("herausforderer.ella")
-> END

=== bot_ella_nachher ===
~ spieltBotElla = false
{
- ausgangHerausfordererElla == "sieg":
    {
    - siegeHerausfordererElla >= 3:
        Ich habe eine ganze Seite nur mit deinen Siegen. Frau Albrecht soll sie sehen. #sprecher:botElla #stimmung:laechelt
    - siegeHerausfordererElla == 2:
        Aufgeschrieben: wieder gewonnen. Das ist kein Zufall mehr. #sprecher:botElla #stimmung:ueberrascht
    - else:
        Aufgeschrieben: gewonnen. Du bist besser geworden. #sprecher:botElla #stimmung:ueberrascht
    }
- ausgangHerausfordererElla == "niederlage":
    {
    - partienHerausfordererElla >= siegeHerausfordererElla + remisHerausfordererElla + 2:
        Aufgeschrieben: wieder verloren. Aber du kommst wieder, das schreibe ich auch auf. #sprecher:botElla #stimmung:lacht
    - else:
        Aufgeschrieben: verloren. Nächstes Mal vielleicht. #sprecher:botElla #stimmung:lacht
    }
- ausgangHerausfordererElla == "remis":
    {remisHerausfordererElla >= 2:Aufgeschrieben: noch mal remis. Genau gleich gut.|Aufgeschrieben: remis. Genau gleich gut.} #sprecher:botElla #stimmung:laechelt
- else:
    Dann schreibe ich nichts auf. #sprecher:botElla #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_ella_partie
+ [„Gleich.“]
    -> END
