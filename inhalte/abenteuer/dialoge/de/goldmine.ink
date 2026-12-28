// Nebenort N7 Goldmine bei Ghost Town (Akt 4, Sperre S11): Stollen mit Kammer der Bergleute, Lore und Goldader.
// Nebenquests goldmine.letzteSchicht (Logbuch von 1866) und goldmine.lorenendspiel (Turmendspiele),
// beide klein. Lichtkreis der Laterne und Tönung kommen von mittel-2.

// >>> Runde 6 (mittel-4)
EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)
VAR held = "Du"
VAR hatLaterne = false
VAR grabGesehen = false
VAR goldmineOffen = false
VAR logbuchGefunden = false
VAR lorenBestanden = false
VAR goldaderGefunden = false
VAR ambroseSprichtWieder = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Setzt die Hülle nach jeder gespielten Runde, auch ohne Bestehen (regeln/dialogvariablen.ts).
VAR lorenVersucht = false

// Sperre S11: Laterne und Pruitts Geschichte (nach dem Grab). Der Dialog setzt goldmineOffen, die Hülle
// prüft danach `wenn` am Übergang goldmine in Ghost Town.
=== eingang ===
{
- hatLaterne and grabGesehen: -> eingang_offen
- not grabGesehen:
    Der Stolleneingang ist vernagelt. Auf einem Brett steht: „Betreten verboten. Pruitt.“ #sprecher:erzaehler
- else:
    Hinter den Brettern ist es dunkel, nur weit hinten glimmt etwas. Ohne eigenes Licht geht hier niemand hinein. #sprecher:erzaehler
}
-> END

// Auftragslogik (1.12.2026): Die Quest goldmine.letzteSchicht beginnt hier, nicht in „eingang“ (das
// läuft auch vor dem vernagelten Stollen). Vorher verlangte sie ein Logbuch, von dem niemand sprach.
=== eingang_offen ===
~ goldmineOffen = true
Die Bretter vor dem Stolleneingang sind nur noch angelehnt. Du schiebst sie zur Seite. Die Laterne wirft einen Kreis auf den Fels. Weiter hinten brennen ein paar Grubenlampen. #sprecher:erzaehler
// Plausibilität (11.12.2026): Pruitt hat die Bretter für euch gelockert, weil ihr am Grab nach dem Fremden gefragt habt;
// der Zettel sagt, warum im Grubenlogbuch etwas über ihn steht.
{not logbuchGefunden: Am ersten Balken steckt ein Zettel in Pruitts Schrift: „Für die mit der Laterne. Gideon steht im Logbuch der Mine, und euer Fremder auch. Es liegt hinten in der Kammer. Nur bis zur Kammer! Die alte Grubenlampe dürft ihr behalten. Pruitt.“ #sprecher:erzaehler}
-> END

=== logbuch ===
{logbuchGefunden:
    Das Fach unter der Tischplatte steht noch offen. Es ist leer. #sprecher:erzaehler
    -> END
}
-> logbuch_gefunden

=== logbuch_gefunden ===
~ logbuchGefunden = true
Unter der Tischplatte klemmt ein Fach, dann gibt es nach. Darin liegt ein Logbuch, die Seiten gewellt vom Wasser. Die letzte Eintragung ist von 1866. #sprecher:erzaehler
„Februar 1866. Gideon, der Schmied, holt zwei Kerzen für den kranken Fremden über dem Laden. Der schreibt noch einen Brief, sagt er.“ #sprecher:erzaehler
~ gibFund("logbuch1866")
Darunter liegt eine alte Grubenlampe. #sprecher:erzaehler
~ gibFund("grubenlampe1866")
{ambroseSprichtWieder:
    {not abschiedGesehen:
        Bei Kerzenlicht. Ich erinnere mich an den Geruch von Wachs. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

=== lore ===
{lorenBestanden:
    Die Lore steht still auf ihrem Gleis. Unter den Kreidestrichen steht in Pruitts Schrift: Turm hinter den Freibauern. #sprecher:erzaehler
    -> END
}
{lorenVersucht:
    Die Lore steht auf ihrem Gleis. Ein paar Kreidestriche hast du verwischt, gelöst sind die Endspiele nicht. #sprecher:erzaehler
- else:
    // Plausibilität Nebenquests (11.12.2026): Die Kreidestriche stammen aus Pruitts Jahren als Goldsucher; den Satz liest man darunter.
    Eine Lore auf dem Gleis. Auf den Schwellen Kreidestriche aus Mr. Pruitts Jahren als Goldsucher: lauter kleine Endspiele. #sprecher:erzaehler
}
+ [Die Endspiele lösen.]
    ~ beginneAufgaben("goldmine.loren")
    -> END
+ [Weitergehen.]
    -> END

=== goldader ===
{goldaderGefunden:
    Die Goldader glänzt im Laternenlicht. Mehr gibt sie nicht her. #sprecher:erzaehler
    -> END
}
~ goldaderGefunden = true
// Plausibilität Nebenquests (11.12.2026): Pruitt hat dreißig Jahre gesucht; das Korn hat er selbst für die Laternenträger hingelegt.
In der Felswand glänzt eine Goldader. Darunter liegt ein Goldkorn auf einem Zettel: „Mein erstes und einziges, nach dreißig Jahren. Für euch. P.“ #sprecher:erzaehler
~ gibFund("goldkorn")
-> END
// <<< Runde 6 (mittel-4)
