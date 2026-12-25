// Herausforderer, Gruppe 8: Bots der Schach-App als Figuren der Welt
// (docs/spiel/33_Botbegegnungen.md; Wunsch des Autors, 1.12.2026; Bot-Welle 6, 2.12.2026).
//
// Zweck: Jeder Bot der App wohnt irgendwo im Abenteuer und spielt so stark wie in der App, fest,
// ohne sich dem Helden anzupassen (regeln/herausforderer.ts). Hier stehen die Bots der Gruppe
// 8: Novak, Trainer Maier, Okoro, Lindgren, Becker, Frau Prof. Reich, Doktor Falk,
// Tanaka (Schachtitel erst ab 2400, Entscheidung des Autors 8.12.2026).
// Wo: Summit City (Stadel, Holzfällerhütte, zwei Ferienhütten, Bergstation), Hochebene (Turnhalle der Schule,
// Felstürme), Sternwarte (Kuppel).
// Aufbau je Bot (Knoten = Figurname in orte.json, etwa `botGmNovak`): beim ersten Treffen Erzählzeile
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
// beim Namen (Story-Bibel 5.2).
// Querbezüge (nur im eigenen Dialog, Abschnitt 2a): Novak und GM Berglund (Bayou, Welle 8) sind Jugendrivalen (Novak gewann damals fast immer und führt im direkten Vergleich, Berglund zog später davon); Trainer Maier und Ida
// (Desert Springs, Welle 5) waren Trainer und Schülerin; Okoro ist der Neffe von Mr. Okoro
// (Antiquariat Desert Springs, N2876); Lindgren und Becker sind Nachbarn in den Ferienhütten.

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
VAR getroffenBotGmNovak = false
VAR spieltBotGmNovak = false
VAR ausgangHerausfordererGmNovak = ""
VAR siegeHerausfordererGmNovak = 0
VAR partienHerausfordererGmNovak = 0
VAR remisHerausfordererGmNovak = 0
VAR getroffenBotTrainerMaier = false
VAR spieltBotTrainerMaier = false
VAR ausgangHerausfordererTrainerMaier = ""
VAR siegeHerausfordererTrainerMaier = 0
VAR partienHerausfordererTrainerMaier = 0
VAR remisHerausfordererTrainerMaier = 0
VAR getroffenBotGmOkoro = false
VAR spieltBotGmOkoro = false
VAR ausgangHerausfordererGmOkoro = ""
VAR siegeHerausfordererGmOkoro = 0
VAR partienHerausfordererGmOkoro = 0
VAR remisHerausfordererGmOkoro = 0
VAR getroffenBotImLindgren = false
VAR spieltBotImLindgren = false
VAR ausgangHerausfordererImLindgren = ""
VAR siegeHerausfordererImLindgren = 0
VAR partienHerausfordererImLindgren = 0
VAR remisHerausfordererImLindgren = 0
VAR getroffenBotImBecker = false
VAR spieltBotImBecker = false
VAR ausgangHerausfordererImBecker = ""
VAR siegeHerausfordererImBecker = 0
VAR partienHerausfordererImBecker = 0
VAR remisHerausfordererImBecker = 0
VAR getroffenBotFrauProfReich = false
VAR spieltBotFrauProfReich = false
VAR ausgangHerausfordererFrauProfReich = ""
VAR siegeHerausfordererFrauProfReich = 0
VAR partienHerausfordererFrauProfReich = 0
VAR remisHerausfordererFrauProfReich = 0
VAR getroffenBotDoktorFalk = false
VAR spieltBotDoktorFalk = false
VAR ausgangHerausfordererDoktorFalk = ""
VAR siegeHerausfordererDoktorFalk = 0
VAR partienHerausfordererDoktorFalk = 0
VAR remisHerausfordererDoktorFalk = 0
VAR getroffenBotWgmTanaka = false
VAR spieltBotWgmTanaka = false
VAR ausgangHerausfordererWgmTanaka = ""
VAR siegeHerausfordererWgmTanaka = 0
VAR partienHerausfordererWgmTanaka = 0
VAR remisHerausfordererWgmTanaka = 0

// ---------------------------------------------------------------- gemeinsam

=== function ambroseFehlt() ===
~ return not ersteLektionBesprochen or abschiedGesehen or (tiefpunktGesehen and not versoehnungGesehen)


// ---------------------------------------------------------------- Novak

=== bot_gm_novak ===
{
- spieltBotGmNovak: -> bot_gm_novak_nachher
- not getroffenBotGmNovak: -> bot_gm_novak_erst
- else: -> bot_gm_novak_wieder
}

=== bot_gm_novak_erst ===
~ getroffenBotGmNovak = true
Ein alter Herr im dunklen Sakko hält die Hände auf dem Rücken und denkt in ganzen Feldzügen. #sprecher:erzaehler
Novak. Turnierspieler, vor langer Zeit. Jetzt Turnierspieler im Ruhestand, was immer das heißt. #sprecher:botGmNovak #stimmung:laechelt
Ich spiele keine Züge, ich spiele Pläne. Jede Figur bekommt ihr bestes Feld, eine nach der anderen. Wer mich schlagen will, muss den Plan früh stören. #sprecher:botGmNovak #stimmung:laechelt
Gelernt habe ich das gegen Berglund. Als Jungen haben wir jede Woche gespielt, und meistens habe ich gewonnen. #sprecher:botGmNovak #stimmung:laechelt
Dann ist er mir davongezogen, bis zum Großmeister. #sprecher:botGmNovak #stimmung:laechelt
Jetzt wohnt er irgendwo im Sumpf und schreibt mir keine Karten. #sprecher:botGmNovak #stimmung:laechelt
-> bot_gm_novak_rat ->
-> bot_gm_novak_angebot

=== bot_gm_novak_wieder ===
Der Plan steht noch. Willst du ihn stören? #sprecher:botGmNovak #stimmung:laechelt
{siegeHerausfordererGmNovak == 0: -> bot_gm_novak_rat ->}
-> bot_gm_novak_angebot

=== bot_gm_novak_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er baut wie ein Brückenbauer, Pfeiler um Pfeiler, aber langsam. Greif an, bevor die Brücke steht. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Mann mit Plan, wie die alten Ingenieure. Stör ihn früh, sonst baut er dir die Brücke über den Kopf. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er plant, wie wir Brücken planten: auf Jahre. Gegen solche Pläne sind deine Züge noch Bretter über einem Bach. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_novak_angebot ===
+ [„Spielen wir.“]
    -> bot_gm_novak_partie
+ [„Nicht jetzt.“]
    Gut. Der Plan wartet. #sprecher:botGmNovak #stimmung:neutral
    -> END

=== bot_gm_novak_partie ===
~ spieltBotGmNovak = true
~ ausgangHerausfordererGmNovak = ""
~ beginnePartie("herausforderer.gmNovak")
-> END

=== bot_gm_novak_nachher ===
~ spieltBotGmNovak = false
{
- ausgangHerausfordererGmNovak == "sieg":
    {
    - siegeHerausfordererGmNovak >= 3:
        Ich schreibe Berglund eine Karte. Über dich. #sprecher:botGmNovak #stimmung:laechelt
    - siegeHerausfordererGmNovak == 2:
        Ein zweites Mal gestört. Berglund würde sich freuen. #sprecher:botGmNovak #stimmung:ueberrascht
    - else:
        Gestört. Gründlich. Das hat Berglund zuletzt geschafft. #sprecher:botGmNovak #stimmung:ueberrascht
    }
- ausgangHerausfordererGmNovak == "niederlage":
    {
    - partienHerausfordererGmNovak >= siegeHerausfordererGmNovak + remisHerausfordererGmNovak + 2:
        Wieder jede Figur auf ihrem Feld. Stör den Plan früher. #sprecher:botGmNovak #stimmung:lacht
    - else:
        Jede Figur auf ihrem Feld. So geht das. #sprecher:botGmNovak #stimmung:lacht
    }
- ausgangHerausfordererGmNovak == "remis":
    {remisHerausfordererGmNovak >= 2:Schon wieder remis. Zwei Pläne, die sich in der Mitte treffen.|Remis. Zwei Pläne, die sich in der Mitte treffen.} #sprecher:botGmNovak #stimmung:laechelt
- else:
    Gut. Der Plan wartet. #sprecher:botGmNovak #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_gm_novak_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Trainer Maier

=== bot_trainer_maier ===
{
- spieltBotTrainerMaier: -> bot_trainer_maier_nachher
- not getroffenBotTrainerMaier: -> bot_trainer_maier_erst
- else: -> bot_trainer_maier_wieder
}

=== bot_trainer_maier_erst ===
~ getroffenBotTrainerMaier = true
Ein Mann mit Trillerpfeife um den Hals wippt ungeduldig auf den Fußspitzen. #sprecher:erzaehler
Maier, Trainer. Schachtraining für jeden, der will. Ich rechne schnell, und hinterher sage ich dir, was du hättest tun sollen. #sprecher:botTrainerMaier #stimmung:laechelt
Taktik, Taktik, Taktik. Sobald ich eine Kombination sehe, schlage ich zu. Manchmal zu schnell, gebe ich zu. #sprecher:botTrainerMaier #stimmung:laechelt
Meine beste Schülerin war Ida. Die liest jetzt in Desert Springs alte Bücher und schreibt mir, ich soll langsamer ziehen. #sprecher:botTrainerMaier #stimmung:laechelt
-> bot_trainer_maier_rat ->
-> bot_trainer_maier_angebot

=== bot_trainer_maier_wieder ===
Na? Wieder da zum Training? Aufstellen! #sprecher:botTrainerMaier #stimmung:laechelt
{siegeHerausfordererTrainerMaier == 0: -> bot_trainer_maier_rat ->}
-> bot_trainer_maier_angebot

=== bot_trainer_maier_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er zieht wie ein Postkutscher, der zu spät dran ist. Lass ihn hetzen und such den Stein, über den er stolpert. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Schnell wie ein Telegrafist, und genauso stolz darauf. Halte deine Figuren gedeckt, dann rechnet er ins Leere. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er rechnet schneller, als ich schreiben konnte. Jede lose Figur wird er dir zeigen, mit Erklärung. Lerne daraus. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_trainer_maier_angebot ===
+ [„Spielen wir.“]
    -> bot_trainer_maier_partie
+ [„Nicht jetzt.“]
    Dann eben später. Training ist jeden Tag. #sprecher:botTrainerMaier #stimmung:neutral
    -> END

=== bot_trainer_maier_partie ===
~ spieltBotTrainerMaier = true
~ ausgangHerausfordererTrainerMaier = ""
~ beginnePartie("herausforderer.trainerMaier")
-> END

=== bot_trainer_maier_nachher ===
~ spieltBotTrainerMaier = false
{
- ausgangHerausfordererTrainerMaier == "sieg":
    {
    - siegeHerausfordererTrainerMaier >= 3:
        Du solltest mich trainieren. Sag's nicht Ida. #sprecher:botTrainerMaier #stimmung:laechelt
    - siegeHerausfordererTrainerMaier == 2:
        Schon wieder zu schnell gezogen. Genau das erkläre ich immer, und dann mache ich es selbst. #sprecher:botTrainerMaier #stimmung:ueberrascht
    - else:
        Da habe ich zu schnell gezogen. Siehst du? Genau das erkläre ich immer. #sprecher:botTrainerMaier #stimmung:ueberrascht
    }
- ausgangHerausfordererTrainerMaier == "niederlage":
    {
    - partienHerausfordererTrainerMaier >= siegeHerausfordererTrainerMaier + remisHerausfordererTrainerMaier + 2:
        Wieder Kombination! Merk dir, wo du hättest decken müssen. #sprecher:botTrainerMaier #stimmung:lacht
    - else:
        Kombination! Hast du gesehen? Ich zeig dir, wo du hättest decken müssen. #sprecher:botTrainerMaier #stimmung:lacht
    }
- ausgangHerausfordererTrainerMaier == "remis":
    {remisHerausfordererTrainerMaier >= 2:Schon wieder remis. Gutes Training für beide.|Remis. Gutes Training für beide.} #sprecher:botTrainerMaier #stimmung:laechelt
- else:
    Dann eben später. Training ist jeden Tag. #sprecher:botTrainerMaier #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_trainer_maier_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Okoro

=== bot_gm_okoro ===
{
- spieltBotGmOkoro: -> bot_gm_okoro_nachher
- not getroffenBotGmOkoro: -> bot_gm_okoro_erst
- else: -> bot_gm_okoro_wieder
}

=== bot_gm_okoro_erst ===
~ getroffenBotGmOkoro = true
Ein Mann mit Lesebrille murmelt Zugfolgen vor sich hin, Nummer um Nummer. #sprecher:erzaehler
Okoro. Den Namen kennst du vielleicht vom Antiquar in Desert Springs. Samuel ist mein Onkel. #sprecher:botGmOkoro #stimmung:laechelt
Als Junge habe ich in seinem Laden jedes Schachbuch gelesen, das er hatte. Manche zweimal. Daher kenne ich die Theorie bis zur zwanzigsten Variante. #sprecher:botGmOkoro #stimmung:laechelt
Wer mich schlagen will, muss mich von den bekannten Wegen locken. Das versuchen viele. Die meisten landen nur auf der nächsten Seite. #sprecher:botGmOkoro #stimmung:laechelt
-> bot_gm_okoro_rat ->
-> bot_gm_okoro_angebot

=== bot_gm_okoro_wieder ===
Ich habe eine neue Variante gelesen. Noch eine Partie? #sprecher:botGmOkoro #stimmung:laechelt
{siegeHerausfordererGmOkoro == 0: -> bot_gm_okoro_rat ->}
-> bot_gm_okoro_angebot

=== bot_gm_okoro_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er kennt die Bücher auswendig, aber nicht deine Züge. Spiel etwas Ungewöhnliches, dann blättert er vergeblich. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein Mann aus der Bibliothek, wie die stillen Herren im Kaffeehaus in London. Verlass früh die bekannten Wege. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er hat mehr Seiten im Kopf als eine Postkutsche voller Briefe. Heute führt jeder Weg durch seine Seiten. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_gm_okoro_angebot ===
+ [„Spielen wir.“]
    -> bot_gm_okoro_partie
+ [„Nicht jetzt.“]
    Gut. Ich lese weiter. #sprecher:botGmOkoro #stimmung:neutral
    -> END

=== bot_gm_okoro_partie ===
~ spieltBotGmOkoro = true
~ ausgangHerausfordererGmOkoro = ""
~ beginnePartie("herausforderer.gmOkoro")
-> END

=== bot_gm_okoro_nachher ===
~ spieltBotGmOkoro = false
{
- ausgangHerausfordererGmOkoro == "sieg":
    {
    - siegeHerausfordererGmOkoro >= 3:
        Du spielst Züge, die noch niemand aufgeschrieben hat. Ich sehe gern zu. #sprecher:botGmOkoro #stimmung:laechelt
    - siegeHerausfordererGmOkoro == 2:
        Schon wieder ein Weg, der in keinem Buch steht. Samuel bekommt einen langen Brief. #sprecher:botGmOkoro #stimmung:ueberrascht
    - else:
        Das stand in keinem Buch. Ich muss es Samuel schreiben. #sprecher:botGmOkoro #stimmung:ueberrascht
    }
- ausgangHerausfordererGmOkoro == "niederlage":
    {
    - partienHerausfordererGmOkoro >= siegeHerausfordererGmOkoro + remisHerausfordererGmOkoro + 2:
        Wieder Variante siebzehn. Die Bücher irren selten. #sprecher:botGmOkoro #stimmung:lacht
    - else:
        Variante siebzehn, Unterpunkt drei. Wie vorhergesagt. #sprecher:botGmOkoro #stimmung:lacht
    }
- ausgangHerausfordererGmOkoro == "remis":
    {remisHerausfordererGmOkoro >= 2:Schon wieder remis. Ein Ende, das in jeder Sammlung steht.|Remis. Ein Ende, das in jeder Sammlung steht.} #sprecher:botGmOkoro #stimmung:laechelt
- else:
    Gut. Ich lese weiter. #sprecher:botGmOkoro #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_gm_okoro_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Lindgren

=== bot_im_lindgren ===
{
- spieltBotImLindgren: -> bot_im_lindgren_nachher
- not getroffenBotImLindgren: -> bot_im_lindgren_erst
- else: -> bot_im_lindgren_wieder
}

=== bot_im_lindgren_erst ===
~ getroffenBotImLindgren = true
Eine Frau in Wanderschuhen faltet eine Karte sorgfältig an ihren alten Kniffen zusammen. #sprecher:erzaehler
Lindgren. Ich mache Urlaub, aber ein Brett habe ich immer dabei. #sprecher:botImLindgren #stimmung:laechelt
Ich spiele solide. Ich suche die sicheren Felder und warte, bis die Stellung reif ist. Beim Wandern ist es dasselbe: nie auf losen Steinen stehen bleiben. #sprecher:botImLindgren #stimmung:laechelt
Nebenan wohnt Becker, ein Arzt. Wir kennen uns von Turnieren. Er wartet noch geduldiger als ich. #sprecher:botImLindgren #stimmung:laechelt
-> bot_im_lindgren_rat ->
-> bot_im_lindgren_angebot

=== bot_im_lindgren_wieder ===
Die Karte ist gefaltet. Eine Partie? #sprecher:botImLindgren #stimmung:laechelt
{siegeHerausfordererImLindgren == 0: -> bot_im_lindgren_rat ->}
-> bot_im_lindgren_angebot

=== bot_im_lindgren_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie geht nur auf festen Steinen. Zwing sie auf eine Brücke, die schwankt, dann zögert sie. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie setzt keinen Fuß auf lose Steine. Gib ihr keine Gelegenheit und such selbst die festen Felder. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Sie wartet wie ein Fährmann auf die Flut. Bis du einen Fehler machst, hat sie Zeit. Spiel ruhig und sicher. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_lindgren_angebot ===
+ [„Spielen wir.“]
    -> bot_im_lindgren_partie
+ [„Nicht jetzt.“]
    Dann wandere ich noch ein Stück. #sprecher:botImLindgren #stimmung:neutral
    -> END

=== bot_im_lindgren_partie ===
~ spieltBotImLindgren = true
~ ausgangHerausfordererImLindgren = ""
~ beginnePartie("herausforderer.imLindgren")
-> END

=== bot_im_lindgren_nachher ===
~ spieltBotImLindgren = false
{
- ausgangHerausfordererImLindgren == "sieg":
    {
    - siegeHerausfordererImLindgren >= 3:
        Becker wird sagen, ich warte nicht genug. Er hat recht. #sprecher:botImLindgren #stimmung:laechelt
    - siegeHerausfordererImLindgren == 2:
        Schon wieder ein loser Stein. Ich wandere vorsichtiger. #sprecher:botImLindgren #stimmung:ueberrascht
    - else:
        Ich habe auf einem losen Stein gestanden. Gut gesehen. #sprecher:botImLindgren #stimmung:ueberrascht
    }
- ausgangHerausfordererImLindgren == "niederlage":
    {
    - partienHerausfordererImLindgren >= siegeHerausfordererImLindgren + remisHerausfordererImLindgren + 2:
        Wieder reif. Ich musste nur warten. #sprecher:botImLindgren #stimmung:lacht
    - else:
        Die Stellung war reif. Ich musste nur warten. #sprecher:botImLindgren #stimmung:lacht
    }
- ausgangHerausfordererImLindgren == "remis":
    {remisHerausfordererImLindgren >= 2:Schon wieder remis. Sicher angekommen, beide.|Remis. Sicher angekommen, beide.} #sprecher:botImLindgren #stimmung:laechelt
- else:
    Dann wandere ich noch ein Stück. #sprecher:botImLindgren #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_im_lindgren_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Becker

=== bot_im_becker ===
{
- spieltBotImBecker: -> bot_im_becker_nachher
- not getroffenBotImBecker: -> bot_im_becker_erst
- else: -> bot_im_becker_wieder
}

=== bot_im_becker_erst ===
~ getroffenBotImBecker = true
Ein Mann mit ruhigen Händen schält einen Apfel in einer einzigen langen Spirale. #sprecher:erzaehler
Becker. Sonst Chirurg, jetzt im Urlaub. Ich nenne es Erholung mit Brett. #sprecher:botImBecker #stimmung:laechelt
Ich verteidige ohne Vorlieben. Ruhig, genau, ohne zu zittern. Ich warte auf den einen Fehler, und ich warte gern. #sprecher:botImBecker #stimmung:laechelt
Frau Lindgren von nebenan sagt, ich sei langweilig. Gewinnen tut sie trotzdem selten. #sprecher:botImBecker #stimmung:laechelt
-> bot_im_becker_rat ->
-> bot_im_becker_angebot

=== bot_im_becker_wieder ===
Puls ruhig, Hände ruhig. Noch eine? #sprecher:botImBecker #stimmung:laechelt
{siegeHerausfordererImBecker == 0: -> bot_im_becker_rat ->}
-> bot_im_becker_angebot

=== bot_im_becker_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er wartet auf deinen Fehler wie ein Arzt auf den Patienten. Mach keinen, dann wird ihm die Zeit lang. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Ein ruhiger Mann mit ruhigen Händen. Rechne jede Drohung zweimal nach, dann findet er nichts zum Schneiden. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er wartet geduldiger als ein Uhrmacher. Jeden kleinen Fehler schneidet er heraus. Spiel nur, was du sicher weißt. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_im_becker_angebot ===
+ [„Spielen wir.“]
    -> bot_im_becker_partie
+ [„Nicht jetzt.“]
    Gut. Ich habe Zeit. #sprecher:botImBecker #stimmung:neutral
    -> END

=== bot_im_becker_partie ===
~ spieltBotImBecker = true
~ ausgangHerausfordererImBecker = ""
~ beginnePartie("herausforderer.imBecker")
-> END

=== bot_im_becker_nachher ===
~ spieltBotImBecker = false
{
- ausgangHerausfordererImBecker == "sieg":
    {
    - siegeHerausfordererImBecker >= 3:
        Frau Lindgren wird sich freuen. Bei dir verliere ich ständig. #sprecher:botImBecker #stimmung:laechelt
    - siegeHerausfordererImBecker == 2:
        Schon wieder präzise. Du solltest operieren. #sprecher:botImBecker #stimmung:ueberrascht
    - else:
        Präzise. Ich hätte nicht besser schneiden können. #sprecher:botImBecker #stimmung:ueberrascht
    }
- ausgangHerausfordererImBecker == "niederlage":
    {
    - partienHerausfordererImBecker >= siegeHerausfordererImBecker + remisHerausfordererImBecker + 2:
        Wieder der eine Fehler. Ich warte gern. #sprecher:botImBecker #stimmung:lacht
    - else:
        Da war der eine Fehler. Ich habe nur gewartet. #sprecher:botImBecker #stimmung:lacht
    }
- ausgangHerausfordererImBecker == "remis":
    {remisHerausfordererImBecker >= 2:Schon wieder remis. Eine saubere Naht.|Remis. Eine saubere Naht.} #sprecher:botImBecker #stimmung:laechelt
- else:
    Gut. Ich habe Zeit. #sprecher:botImBecker #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_im_becker_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Frau Prof. Reich

=== bot_frau_prof_reich ===
{
- spieltBotFrauProfReich: -> bot_frau_prof_reich_nachher
- not getroffenBotFrauProfReich: -> bot_frau_prof_reich_erst
- else: -> bot_frau_prof_reich_wieder
}

=== bot_frau_prof_reich_erst ===
~ getroffenBotFrauProfReich = true
Eine Frau mit grauem Dutt notiert etwas in ein Heft, ohne aufzusehen. #sprecher:erzaehler
Reich. Professorin für Astronomie. Ich bin wegen des dunklen Himmels hier oben. #sprecher:botFrauProfReich #stimmung:laechelt
Am Brett tausche ich ab, bis nur noch wenige Figuren übrig sind. Im Endspiel ist alles berechenbar wie eine Umlaufbahn. #sprecher:botFrauProfReich #stimmung:laechelt
Wer mich schlagen will, muss den Abtausch verhindern. Ein volles Brett ist mir zu laut. #sprecher:botFrauProfReich #stimmung:laechelt
-> bot_frau_prof_reich_rat ->
-> bot_frau_prof_reich_angebot

=== bot_frau_prof_reich_wieder ===
Der Himmel läuft nicht weg, das Brett auch nicht. Eine Partie? #sprecher:botFrauProfReich #stimmung:laechelt
{siegeHerausfordererFrauProfReich == 0: -> bot_frau_prof_reich_rat ->}
-> bot_frau_prof_reich_angebot

=== bot_frau_prof_reich_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie tauscht ab, bis der Himmel leer ist. Lass ihr Figuren stehen, dann wird sie unruhig. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Eine Sternguckerin mit Geduld. Behalte deine Figuren, sonst rechnet sie dich im Endspiel aus wie einen Kometen. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Im Endspiel rechnet sie genauer als die Astronomen meiner Zeit. Tauschen wäre heute dein Untergang. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_frau_prof_reich_angebot ===
+ [„Spielen wir.“]
    -> bot_frau_prof_reich_partie
+ [„Nicht jetzt.“]
    Gut. Ich messe weiter. #sprecher:botFrauProfReich #stimmung:neutral
    -> END

=== bot_frau_prof_reich_partie ===
~ spieltBotFrauProfReich = true
~ ausgangHerausfordererFrauProfReich = ""
~ beginnePartie("herausforderer.frauProfReich")
-> END

=== bot_frau_prof_reich_nachher ===
~ spieltBotFrauProfReich = false
{
- ausgangHerausfordererFrauProfReich == "sieg":
    {
    - siegeHerausfordererFrauProfReich >= 3:
        Ich muss mein Modell ändern. Deinetwegen. #sprecher:botFrauProfReich #stimmung:laechelt
    - siegeHerausfordererFrauProfReich == 2:
        Schon wieder eine Abweichung. Das ist kein Messfehler mehr. #sprecher:botFrauProfReich #stimmung:ueberrascht
    - else:
        Interessant. Eine Abweichung von der Berechnung. Ich notiere sie. #sprecher:botFrauProfReich #stimmung:ueberrascht
    }
- ausgangHerausfordererFrauProfReich == "niederlage":
    {
    - partienHerausfordererFrauProfReich >= siegeHerausfordererFrauProfReich + remisHerausfordererFrauProfReich + 2:
        Wieder berechenbar. Ich lag richtig. #sprecher:botFrauProfReich #stimmung:lacht
    - else:
        Wie eine Umlaufbahn. Berechenbar. #sprecher:botFrauProfReich #stimmung:lacht
    }
- ausgangHerausfordererFrauProfReich == "remis":
    {remisHerausfordererFrauProfReich >= 2:Schon wieder remis. Ein stabiles Gleichgewicht.|Remis. Ein stabiles Gleichgewicht.} #sprecher:botFrauProfReich #stimmung:laechelt
- else:
    Gut. Ich messe weiter. #sprecher:botFrauProfReich #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_frau_prof_reich_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Doktor Falk

=== bot_doktor_falk ===
{
- spieltBotDoktorFalk: -> bot_doktor_falk_nachher
- not getroffenBotDoktorFalk: -> bot_doktor_falk_erst
- else: -> bot_doktor_falk_wieder
}

=== bot_doktor_falk_erst ===
~ getroffenBotDoktorFalk = true
Ein alter Mann mit weißem Haar und Bart in grauer Jacke holt immer wieder sein Funkgerät hervor und schaut darauf. #sprecher:erzaehler
Falk. Arzt und Bergretter. Wenn das Funkgerät piept, bin ich weg. #sprecher:botDoktorFalk #stimmung:laechelt
Ich greife an, bevor mein König in Sicherheit ist. In den Bergen wartet man auch nicht, bis das Wetter schön ist. #sprecher:botDoktorFalk #stimmung:laechelt
Meistens habe ich es durchgerechnet. Nur alle paar Partien stimmt die Rechnung nicht. #sprecher:botDoktorFalk #stimmung:laechelt
-> bot_doktor_falk_rat ->
-> bot_doktor_falk_angebot

=== bot_doktor_falk_wieder ===
Noch kein Einsatz. Zeit für eine Partie. #sprecher:botDoktorFalk #stimmung:laechelt
{siegeHerausfordererDoktorFalk == 0: -> bot_doktor_falk_rat ->}
-> bot_doktor_falk_angebot

=== bot_doktor_falk_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Er läuft los wie ein Bergführer ohne Seil. Halte stand, dann steht sein König bald im Wind. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sein König bleibt in der Mitte, während er stürmt. Pariere den ersten Angriff und such dann seinen König. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Er stürmt wie eine Lawine und rechnet dabei richtig. Heute rollt sie über dich, aber schau dir an, wie. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_doktor_falk_angebot ===
+ [„Spielen wir.“]
    -> bot_doktor_falk_partie
+ [„Nicht jetzt.“]
    Gut. Ich halte Funkbereitschaft. #sprecher:botDoktorFalk #stimmung:neutral
    -> END

=== bot_doktor_falk_partie ===
~ spieltBotDoktorFalk = true
~ ausgangHerausfordererDoktorFalk = ""
~ beginnePartie("herausforderer.doktorFalk")
-> END

=== bot_doktor_falk_nachher ===
~ spieltBotDoktorFalk = false
{
- ausgangHerausfordererDoktorFalk == "sieg":
    {
    - siegeHerausfordererDoktorFalk >= 3:
        Du bist ein guter Bergführer. Ich gehe dir hinterher. #sprecher:botDoktorFalk #stimmung:laechelt
    - siegeHerausfordererDoktorFalk == 2:
        Schon wieder abgestiegen. Ich sollte auf das Wetter warten. #sprecher:botDoktorFalk #stimmung:ueberrascht
    - else:
        Diesmal ist die Rechnung nicht aufgegangen. Abstieg. #sprecher:botDoktorFalk #stimmung:ueberrascht
    }
- ausgangHerausfordererDoktorFalk == "niederlage":
    {
    - partienHerausfordererDoktorFalk >= siegeHerausfordererDoktorFalk + remisHerausfordererDoktorFalk + 2:
        Wieder oben. Und mein König hat es wieder nicht gemerkt. #sprecher:botDoktorFalk #stimmung:lacht
    - else:
        Gipfel erreicht. Mein König hat es gar nicht gemerkt. #sprecher:botDoktorFalk #stimmung:lacht
    }
- ausgangHerausfordererDoktorFalk == "remis":
    {remisHerausfordererDoktorFalk >= 2:Schon wieder remis. Biwak auf halber Höhe.|Remis. Biwak auf halber Höhe.} #sprecher:botDoktorFalk #stimmung:laechelt
- else:
    Gut. Ich halte Funkbereitschaft. #sprecher:botDoktorFalk #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_doktor_falk_partie
+ [„Gleich.“]
    -> END

// ---------------------------------------------------------------- Tanaka

=== bot_wgm_tanaka ===
{
- spieltBotWgmTanaka: -> bot_wgm_tanaka_nachher
- not getroffenBotWgmTanaka: -> bot_wgm_tanaka_erst
- else: -> bot_wgm_tanaka_wieder
}

=== bot_wgm_tanaka_erst ===
~ getroffenBotWgmTanaka = true
Eine Frau mit Kreide an den Händen schaut nach oben, als suchte sie eine Linie zum Klettern. #sprecher:erzaehler
Tanaka. Ich klettere, und ich opfere. Beides fühlt sich gleich an: ein Griff ins Leere, und dann hält es doch. #sprecher:botWgmTanaka #stimmung:laechelt
Ich bin zum Klettern an der Küste. Heute ist Ruhetag, da schaue ich mir die Stadt an. #sprecher:botWgmTanaka #stimmung:laechelt
Am Brett gebe ich Figuren her, damit die Stellung aufreißt. Meistens ist es korrekt. #sprecher:botWgmTanaka #stimmung:laechelt
Und wenn nicht, habe ich es schon berechnet, bevor du es ausnutzen kannst. #sprecher:botWgmTanaka #stimmung:laechelt
-> bot_wgm_tanaka_rat ->
-> bot_wgm_tanaka_angebot

=== bot_wgm_tanaka_wieder ===
Ich habe eine neue Linie gefunden. Probieren wir sie? #sprecher:botWgmTanaka #stimmung:laechelt
{siegeHerausfordererWgmTanaka == 0: -> bot_wgm_tanaka_rat ->}
-> bot_wgm_tanaka_angebot

=== bot_wgm_tanaka_rat ===
{ambroseFehlt(): ->->}
{
- einschaetzungGrob == "leichter":
    Sie wirft Figuren weg wie eine Kletterin ihr Seil. Nimm, was sie gibt, und halte deinen König fest. #sprecher:ambrose #stimmung:nachdenklich
- einschaetzungGrob == "gleich":
    Sie opfert, und meistens zu Recht. Nimm nicht gierig, prüf erst, wohin sie klettern will. #sprecher:ambrose #stimmung:nachdenklich
- else:
    Ihre Opfer sind berechnet wie die Bögen einer guten Brücke. Heute bricht dir die Mitte weg. #sprecher:ambrose #stimmung:nachdenklich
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

=== bot_wgm_tanaka_angebot ===
+ [„Spielen wir.“]
    -> bot_wgm_tanaka_partie
+ [„Nicht jetzt.“]
    Dann schlendere ich allein weiter. #sprecher:botWgmTanaka #stimmung:neutral
    -> END

=== bot_wgm_tanaka_partie ===
~ spieltBotWgmTanaka = true
~ ausgangHerausfordererWgmTanaka = ""
~ beginnePartie("herausforderer.wgmTanaka")
-> END

=== bot_wgm_tanaka_nachher ===
~ spieltBotWgmTanaka = false
{
- ausgangHerausfordererWgmTanaka == "sieg":
    {
    - siegeHerausfordererWgmTanaka >= 3:
        Du kletterst ruhiger als ich. Das bewundere ich. #sprecher:botWgmTanaka #stimmung:laechelt
    - siegeHerausfordererWgmTanaka == 2:
        Schon wieder ins Leere gegriffen. Du hältst gut. #sprecher:botWgmTanaka #stimmung:ueberrascht
    - else:
        Ins Leere gegriffen. Das passiert. Gut gehalten. #sprecher:botWgmTanaka #stimmung:ueberrascht
    }
- ausgangHerausfordererWgmTanaka == "niederlage":
    {
    - partienHerausfordererWgmTanaka >= siegeHerausfordererWgmTanaka + remisHerausfordererWgmTanaka + 2:
        Wieder gehalten. Griff und Opfer. #sprecher:botWgmTanaka #stimmung:lacht
    - else:
        Hat gehalten! Das Opfer und der Griff. #sprecher:botWgmTanaka #stimmung:lacht
    }
- ausgangHerausfordererWgmTanaka == "remis":
    {remisHerausfordererWgmTanaka >= 2:Schon wieder remis. Hängen geblieben, beide.|Remis. Hängen geblieben, beide.} #sprecher:botWgmTanaka #stimmung:laechelt
- else:
    Dann schlendere ich allein weiter. #sprecher:botWgmTanaka #stimmung:neutral
    -> END
}
+ [„Noch eine.“]
    -> bot_wgm_tanaka_partie
+ [„Gleich.“]
    -> END
