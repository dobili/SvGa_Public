// Erinnerung: London, 1851 (Akt 2, Szene 35 der Story-Bibel; Flashback F1 bis F3).
// Ort erinnerungLondon (art erinnerung): Sepia, der Held ist Ambrose mit zwanzig Jahren, kein
// Tagebuch, keine Münzen. Karten: erinnerungLondon.strand (Straße am Strand) und
// erinnerungLondon.kaffeehaus. Hinein führt die große Uhr in der Bahnhofshalle von Riverton
// (riverton-bahnhofshalle.uhr mit reise), hinaus die Uhr im Kaffeehaus (rueckkehr).
//
// Einstiege wie in orte.json: zeitungsjunge, kellner, zeitungsleser (Figuren), droschke,
// schachtisch (Gegenstände), rueckkehr (Dialog-Auslöser), kaffeehaus_betreten (Übergang zur Tür).
// Am schachtisch beginnt das Zugerraten der Unsterblichen Partie (Runde riverton.flashbackLondon,
// klassik-unsterbliche, mit Weiß ab Zug 19, vor 19. e5 wie im Roman); die Quest riverton.flashbackLondon startet weiter an
// der großen Uhr in Riverton.
// Sprecher: Ambrose als junger Mann (#sprecher:ambrose #stimmung:jung); {held} erscheint nur als
// Stimme aus der Gegenwart, als Erzählzeile mit dem Namen. Tabakrauch nur als Wort.
// Runde 11 (13.11.2026): an den Roman angeglichen (akt2_teil2.md, Kapitel 21): Anderssen als
// Mathematiklehrer aus Breslau, Kieseritzky gibt Unterricht; keine Turnierpartie; nach dem Matt
// läuft Kieseritzky zum Telegrafenamt. Das Nachgespräch in der Bahnhofshalle steht in
// riverton-bahnhofshalle.london_nachgespraech. Musik ambrose.london, Geräusch kaffeehaus.
//
// Gutachten Teil K (13.11.2026): Halt vor 19. e5 mit dem Satz von den zwei Türmen (K2.1), die
// Ankunft in fremden Händen an der Kaffeehaustür (K2.6, Pflichtweg zum Tisch), das Schlussbild der
// Partie vor Kieseritzkys Lauf (K2.7), der alte Ambrose erzählt vom Telegrafenamt (K2.20).
//
// Variablen: flashbackLondonBestanden setzt die Hülle (R42).

EXTERNAL beginneAufgaben(runde)
EXTERNAL reise(karte, ausloeser)

VAR londonTelegrafGesehen = false
VAR londonHaltGesehen = false
VAR held = "Du"
VAR flashbackLondonBestanden = false
VAR londonKaffeehausGesehen = false
VAR londonInnenGesehen = false
VAR zeitungsjungeGesehen = false
VAR londonSchlussGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen: Wer die Erinnerung
// erst danach besucht, geht ohne seine Stimme durch London.
VAR abschiedGesehen = false

// ---------------------------------------------------------------- Strand

=== zeitungsjunge ===
{zeitungsjungeGesehen:
    {~Extra, die Weltausstellung im Glaspalast! Ein Penny, Sir!|Schachturnier in London, die besten Spieler der Welt! Lesen Sie alles darüber!} #sprecher:zeitungsjunge #stimmung:laechelt
    -> END
}
~ zeitungsjungeGesehen = true
Ein Junge mit Schirmmütze schwenkt eine Zeitung über dem Kopf. Der Wind trägt den Geruch der Themse heran. #sprecher:erzaehler
Extra! Extra! #sprecher:zeitungsjunge #stimmung:laechelt
Die ganze Welt kommt nach London, zur großen Ausstellung! Und zum Schachturnier! #sprecher:zeitungsjunge #stimmung:laechelt
{not abschiedGesehen:
    Ein Turnier. Die besten Spieler der Welt, in einer Stadt. #sprecher:ambrose #stimmung:jung
    Und ich bin hier, um Klavierholz zu kaufen. #sprecher:ambrose #stimmung:jung
    London, 1851. Bleib bei mir, {held}. Ich zeige dir, was ich sah. #sprecher:ambrose #stimmung:jung
}
-> END

=== droschke ===
Eine Droschke wartet am Straßenrand, das Pferd schnaubt in der kalten Luft. Der Kutscher tritt von einem Fuß auf den anderen. #sprecher:erzaehler
{not abschiedGesehen:
    Mein Vater nahm immer die Droschke. Ich ging lieber zu Fuß, da sieht man mehr. #sprecher:ambrose #stimmung:jung
}
-> END

=== kaffeehaus_betreten ===
{londonKaffeehausGesehen:
    Die Tür des Kaffeehauses, das Glöckchen bimmelt. #sprecher:erzaehler
    -> END
}
~ londonKaffeehausGesehen = true
Du stehst in einer Straße. Alles ist braun und golden, wie eine alte Fotografie, in die jemand hineingegangen ist. #sprecher:erzaehler
Du siehst auf Hände hinunter, die nicht deine sind. Schmal, mit Tintenflecken, die Stiefel drücken. #sprecher:erzaehler #pause
{not abschiedGesehen:
    Der Strand. So heißt die Straße. #sprecher:ambrose #stimmung:jung
    Dort, das Haus mit der Tasse auf dem Schild. Geh hinein. #sprecher:ambrose #stimmung:jung
    Die Stimme kommt aus dir. #sprecher:erzaehler
}
* [Hineingehen]
- -> END

// Eingang der Karte (orte.json; Prüfrunde 25.12.2026, N40): Vorher liefen diese Zeilen noch auf der Straße.
=== kaffeehaus_innen ===
~ londonInnenGesehen = true
Die Tür ist schwer. Dahinter ist es warm und voll, viele Stimmen, die alle halblaut sprechen. #sprecher:erzaehler #musik:ambrose.london #geraeusch:kaffeehaus
Zeitungen an Holzstangen. Kaffee in dicken Tassen. #sprecher:erzaehler
Männer mit Backenbärten über Brettern, und um den Tisch in der Mitte stehen Zuschauer. #sprecher:erzaehler
{not abschiedGesehen:
    Ich bin damals hineingegangen, weil mir kalt war. Mein Vater sagte, ich solle nicht lange bleiben. #sprecher:ambrose #stimmung:jung
    Ich bin lange geblieben. #sprecher:ambrose #stimmung:jung
}
-> END

// ---------------------------------------------------------------- Kaffeehaus

=== kellner ===
{londonSchlussGesehen:
    Der kleine Herr ist ohne Hut hinaus. Den Kaffee hat er nicht bezahlt. #sprecher:kellnerLondon #stimmung:laechelt
    -> END
}
Ein Kellner mit weißer Schürze balanciert ein Tablett mit Tassen zwischen den Tischen. #sprecher:erzaehler
{~Kaffee, junger Herr? Oder wollen Sie nur zusehen wie alle anderen?|Leise bitte, die Herren am Tisch in der Mitte spielen.|Der große Herr in der Mitte ist Lehrer, sagt man. Er spielt, als hätte er vor nichts Angst.} #sprecher:kellnerLondon #stimmung:laechelt
-> END

=== zeitungsleser ===
{londonSchlussGesehen:
    Der Herr senkt die Zeitung zum ersten Mal. #sprecher:erzaehler
    Verloren hat der andere, und der lacht. #sprecher:zeitungsleser #stimmung:bitter
    -> END
}
Ein älterer Herr hält eine Zeitung so groß wie ein Tischtuch und sieht nicht auf. #sprecher:erzaehler
{~Das Turnier ist dummes Zeug. Ich lese den Börsenbericht.|Der Deutsche am Tisch in der Mitte verliert gleich alles. Sehen Sie nur, er gibt seine Figuren weg.|Junger Mann, Sie stehen in meinem Licht.} #sprecher:zeitungsleser #stimmung:bitter
-> END

=== schachtisch ===
// Lektorat Akt 2 (17.11.2026): Aufgebaut wird erst, wenn das Schlussbild an der Uhr erzählt ist;
// sonst stünden die Figuren schon wieder, bevor das Matt fällt.
{flashbackLondonBestanden and londonSchlussGesehen:
    Am Tisch in der Mitte stellt der große Mann die Figuren wieder auf. Niemand redet. #sprecher:erzaehler
    Alle wissen, was sie gesehen haben. #sprecher:erzaehler
    -> END
}
{flashbackLondonBestanden:
    Am Tisch in der Mitte rührt sich niemand. Nur die große Uhr an der Wand tickt. #sprecher:erzaehler
    -> END
}
// Lektorat 20.11.2026: Nach „Noch einen Moment warten“ zieht Anderssen den Läufer nicht noch einmal.
{londonHaltGesehen:
    Am Tisch in der Mitte hängt der zweite weiße Turm noch immer. Alle warten auf den großen Mann. #sprecher:erzaehler
    -> schachtisch_wahl
}
In der Mitte ein Tisch, um den es still ist. Zwei Männer. #sprecher:erzaehler
Der eine groß, mit hoher Stirn, sehr gerade. Der andere kleiner, nervös. #sprecher:erzaehler
{not abschiedGesehen:
    Anderssen. Aus Breslau. #sprecher:ambrose #stimmung:jung
    Ein Mathematiklehrer. Man sagt, er sei der Beste in Europa. #sprecher:ambrose #stimmung:jung
    Der andere heißt Kieseritzky. In Paris gibt er Unterricht, fünf Franc die Stunde. #sprecher:ambrose #stimmung:jung
    Es ist keine Turnierpartie. Sie spielen nur so. #sprecher:ambrose #stimmung:jung
}
Es sieht aus wie ein Unfall. Weiß hat schon einen Läufer hergegeben, die schwarze Dame steht tief in der weißen Stellung und frisst. #sprecher:erzaehler
* [Hinsehen]
- Der große Mann zieht einen Läufer. Mitten hinein, tief ins schwarze Lager. #sprecher:erzaehler
Ein Raunen. #sprecher:erzaehler
Schwarz schlägt einen Turm. Einfach so, einen ganzen Turm. #sprecher:erzaehler #pause:2
{abschiedGesehen:
    Weiß hat einen Turm weniger, und der zweite Turm hängt auch. #sprecher:erzaehler
- else:
    Jetzt. Halt – schau hin. #sprecher:ambrose #stimmung:jung
    Er hat einen Turm weniger, und sein zweiter Turm hängt auch. Was hättest du getan? #sprecher:ambrose #stimmung:jung
}
-> schachtisch_wahl

=== schachtisch_wahl ===
* [Zusehen und mitraten]
    ~ beginneAufgaben("riverton.flashbackLondon")
    -> END
* [Noch einen Moment warten]
    ~ londonHaltGesehen = true
    Die Uhr an der Wand tickt. Die Partie wartet nicht ewig, aber eine Weile. #sprecher:erzaehler
    -> END

// Befund des Autors 13.12.2026 (Erinnerung London): Nach dem Mitraten geschah nichts; das Schlussbild
// und der Rückweg hingen an der Wanduhr, zu der nichts im Text führte. Jetzt ist dieser Knoten das
// `danach` der Runde (runden.json): Ergebnis, Matt am Tisch, Kieseritzky läuft sichtbar zur Südtür
// hinaus (#gehe in den Übergang, orte.json wenn „nicht londonTelegrafGesehen“), Ambrose zeigt zur Uhr.
=== schlussbild ===
{not flashbackLondonBestanden:
    {not abschiedGesehen:
        Fast. Sieh noch einmal hin, bevor er zieht. #sprecher:ambrose #stimmung:jung
    - else:
        Am Tisch in der Mitte warten alle auf den nächsten Zug. #sprecher:erzaehler
    }
    -> schachtisch_wahl
}
{londonTelegrafGesehen: -> uhr_zeigen}
{not abschiedGesehen:
    Genau so. Du hast es gesehen, bevor er gezogen hat. #sprecher:ambrose #stimmung:jung
}
~ londonSchlussGesehen = true
Der große Mann zieht seinen König ein Feld nach vorn, als träte er einem Besucher entgegen. #sprecher:erzaehler
Ein Springerschach, dann gibt er die Dame. Zuletzt gleitet ein Läufer ein einziges Feld, und es ist vorbei. #sprecher:erzaehler #musik:aus
Matt. Mit drei kleinen Figuren, gegen eine ganze Armee, die nie aufgewacht ist. #sprecher:erzaehler #pause:2
Niemand sagt etwas. #sprecher:erzaehler
* [Warten]
- -> rueckkehr_telegraf

// ---------------------------------------------------------------- Rückkehr

=== rueckkehr ===
Eine große Uhr an der Wand des Kaffeehauses. Ihr Ticken klingt genau wie das der Bahnhofsuhr in Riverton. #sprecher:erzaehler
{not flashbackLondonBestanden:
    {not abschiedGesehen:
        Noch nicht, {held}. Erst sollst du sehen, was am Tisch in der Mitte geschieht. #sprecher:ambrose #stimmung:jung
    }
    -> rueckkehr_wahl
}
// Lektorat 20.11.2026: Kieseritzky läuft nur einmal hinaus (nach „Noch bleiben“ zurück zur Uhr).
{londonTelegrafGesehen:
    Die Tür des Kaffeehauses schwingt noch nach. Kieseritzky ist längst um die Ecke. #sprecher:erzaehler
    -> rueckkehr_wahl
}
{londonSchlussGesehen: -> rueckkehr_telegraf}
~ londonSchlussGesehen = true
Der große Mann zieht seinen König ein Feld nach vorn, als träte er einem Besucher entgegen. #sprecher:erzaehler
Ein Springerschach, dann gibt er die Dame. Zuletzt gleitet ein Läufer ein einziges Feld, und es ist vorbei. #sprecher:erzaehler #musik:aus
Matt. Mit drei kleinen Figuren, gegen eine ganze Armee, die nie aufgewacht ist. #sprecher:erzaehler #pause:2
Niemand sagt etwas. #sprecher:erzaehler
* [Warten]
- -> rueckkehr_telegraf

=== rueckkehr_telegraf ===
Der Verlierer steht auf, der nervöse kleine Mann, und er strahlt über das ganze Gesicht. #sprecher:erzaehler #klang:lachen_kieseritzky
Er schüttelt dem anderen die Hand mit beiden Händen, ruft etwas auf Französisch und läuft zur Tür, ohne Hut. #sprecher:erzaehler #musik:london.lauf #gehe:kieseritzky>tuer
{abschiedGesehen:
    Er läuft zum Telegrafenamt, um seine eigene Niederlage nach Paris zu melden. Weil sie so schön war. #sprecher:erzaehler #pause:2
- else:
    Ambroses Stimme ist wieder die alte. Sie zittert. #sprecher:erzaehler #pause
    Er ist zum Telegrafenamt gelaufen. Um seine eigene Niederlage nach Paris zu melden. #sprecher:ambrose #stimmung:laechelt
    Weil sie so schön war. #sprecher:ambrose #stimmung:laechelt
    Ich stand dort, wo du jetzt stehst. Ich war zwanzig. #sprecher:ambrose #stimmung:nachdenklich
    Und ich dachte: Das. Das will ich. #sprecher:ambrose #stimmung:nachdenklich
    Eine Partie, für die der Verlierer zum Telegrafenamt läuft. #sprecher:ambrose #stimmung:laechelt #pause:2
}
~ londonTelegrafGesehen = true
-> uhr_zeigen

=== uhr_zeigen ===
{not abschiedGesehen:
    Die Uhr dort an der Wand. Sie tickt wie die in Riverton. Komm, sie bringt uns zurück. #sprecher:ambrose #stimmung:laechelt #schwenk:rueckkehr
- else:
    An der Wand tickt eine große Uhr, genau wie die Bahnhofsuhr in Riverton. #sprecher:erzaehler #schwenk:rueckkehr
}
-> rueckkehr_wahl

=== rueckkehr_wahl ===
* [Zurück in die Gegenwart]
    Das Braun wird blasser. Die Stimmen werden zu Hall. #sprecher:erzaehler #musik:aus #geraeusch:aus
    -> rueckkehr_zurueck
* [Noch bleiben]
    -> END

// Questschritt 2 von flashbackLondon (13.12.2026): Zurück in die Gegenwart.
=== rueckkehr_zurueck ===
~ reise("riverton.bahnhofshalle", "grosseUhr")
-> END

=== kieseritzky ===
Der kleinere der beiden Männer sieht nicht auf. Er hat nur Augen für das Brett. #sprecher:erzaehler
-> END
