// Dinge zum Ansehen in den Innenräumen von Maple Falls (Akt 1): Wohnzimmer, Dachboden, Clubraum.
//
// Je Raum drei Gegenstände ohne Spielwirkung (docs/spiel/09_Weltbeschreibung.md, Abschnitt 3
// Punkt 2 und 5.1): beim ersten Ansehen ein Satz (manchmal mit einem Satz von Ambrose), danach
// ein zweiter. Keine Quests, keine Belohnungen. Einstiege wie in orte.json (Auslöser in
// camelCase, Knoten in snake_case): karton_kueche, pizzakarton, hutschachtel,
// spiegel, zeitungen1961, pokalvitrine, brett_ohne_dame, plakat_zaehlen.
// Neu nach dem Roman zu Akt 1 (docs/spiel/roman/akt1_teil1.md, akt1_teil2.md), noch ohne Auslöser
// auf den Karten (Karten macht ein eigener Auftrag): kiste_whitlock (Dachboden, neben der Treppe),
// tisch_pizzakarton (Wohnzimmer, Zustand nach dem ersten Abend), kreidebrett (Birch Lane, vor
// Lilys Haus), bildschirm_pult (Clubraum, Zustand nach Victor).
//
// Variablen: Die Hülle legt für jeden Dialog eine neue Ink-Geschichte an; Besuchszähler von Ink
// überleben das nicht. Deshalb merkt sich je Gegenstand eine Variable „angesehen…“ (Spielstand,
// dialogvariablen), ob er schon einmal angesehen wurde.
// Nichts hier verrät Akt 2 (Bibel, Abschnitt 2.3: Mamas Vergangenheit bleibt verborgen).
// Dialogprüfung 17.11.2026: Im Haus spricht Ambrose erst, wenn er erwacht ist und die erste Partie
// besprochen hat (ersteLektionBesprochen, ab da trägt {held} das Brett bei sich). Wer Hutschachtel,
// Spiegel, Zeitungen oder Pizzakarton vorher ansieht, liest nur den ersten Satz; „angesehen…“ wird
// erst mit Ambroses Satz gesetzt, damit der nicht verloren geht.

VAR angesehenKartonKueche = false
VAR angesehenPizzakarton = false
VAR angesehenHutschachtel = false
VAR angesehenSpiegel = false
VAR angesehenZeitungen1961 = false
VAR angesehenPokalvitrine = false
VAR angesehenBrettOhneDame = false
VAR angesehenPlakatZaehlen = false
VAR angesehenKisteWhitlock = false
VAR ersteLektionBesprochen = false
VAR angesehenTischPizzakarton = false
VAR angesehenKreidebrett = false
VAR lilyGeholfen = false
// Aus maple-falls-aussen.ink: Seit Lily neu gemalt hat, sind es acht Felder je Reihe, nicht neun.
VAR lilyKreideGesehen = false
VAR angesehenBildschirmPult = false
VAR nadelCedarCreek = 0
VAR endeAkt3Gesehen = false
VAR ausgangCapitalArenaFinale = ""
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Wohnzimmer

=== karton_kueche ===
{angesehenKartonKueche:
    Im Karton klappern Teller. Dazwischen liegt ein einzelner weißer Bauer aus Plastik, keiner weiß, woher. #sprecher:erzaehler
- else:
    ~ angesehenKartonKueche = true
    Ein Karton mit der Aufschrift „Küche?“. Das Fragezeichen ist dreimal unterstrichen. #sprecher:erzaehler
}
-> END

=== pizzakarton ===
{angesehenPizzakarton:
    Der Pizzakarton liegt immer noch da. Er gehört inzwischen fast zur Einrichtung. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenPizzakarton = true
    }
    {ersteLektionBesprochen:Ein leerer Pizzakarton auf dem Boden. Ein Stück fehlt, und niemand gibt es zu.|Ein Pizzakarton auf dem Boden, noch zu. Es riecht schon nach Käse.} #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        Bei uns aß man von Tellern. Und man räumte sie weg. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

// Roman, Kapitel 4: Der Tisch steht nach dem ersten Abend, ein gefalteter Pizzakarton unter einem
// Bein. Gehört zur Zustandsfassung des Wohnzimmers mit Tisch.
=== tisch_pizzakarton ===
{angesehenTischPizzakarton:
    Der Tisch wackelt nur noch, wenn man sich darauf stützt. Das ist jetzt eben so. #sprecher:erzaehler
- else:
    ~ angesehenTischPizzakarton = true
    Unter einem Tischbein steckt ein gefalteter Pizzakarton. Der Tisch wackelt nicht mehr, fast nicht. #sprecher:erzaehler
    {ambroseDa():
        Bei uns legte man eine Spielkarte unter. Herz Sieben, meistens. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

// Roman, Kapitel 6: Lilys Kreidebrett auf dem Gehweg vor dem Nachbarhaus, schief, neun Felder in
// einer Reihe. Bleibt als Spur liegen und verblasst über die Akte (Karten). Nach Lilys Lektion
// (lilyGeholfen) sind Springerzüge dazugemalt.
=== kreidebrett ===
{
- lilyGeholfen:
    Neben dem Kreidebrett ist ein L gemalt, dann noch eins und noch eins, bis zur Ecke. Weiß, schwarz, weiß, schwarz. #sprecher:erzaehler
    {not angesehenKreidebrett and ambroseDa() and not lilyKreideGesehen:
        ~ angesehenKreidebrett = true
        Neun Felder in einer Reihe. Sie wird es merken, wenn sie so weit ist. #sprecher:ambrose #stimmung:lacht
        Der Springer zuerst. #sprecher:ambrose #stimmung:lacht
    }
- angesehenKreidebrett:
    Das Plastikpferd liegt noch auf dem Kreidebrett. Es wartet. #sprecher:erzaehler
- else:
    ~ angesehenKreidebrett = true
    Ein Schachbrett aus Kreide auf dem Gehweg, schief, mit neun Feldern in einer Reihe, eins zu viel. Darauf steht ein Plastikpferd. #sprecher:erzaehler #klang:kreide
}
-> END

// ---------------------------------------------------------------- Dachboden

=== hutschachtel ===
{angesehenHutschachtel:
    Die Feder am Hut wippt, wenn du die Schachtel anstößt. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenHutschachtel = true
    }
    Eine runde Hutschachtel mit Samtband. Darin liegt ein Damenhut mit einer kleinen Feder. #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        Ein Hut für den Sonntag. Meine Schwester trug so einen zur Kirche. #sprecher:ambrose #stimmung:nachdenklich
    }
}
-> END

=== spiegel ===
{angesehenSpiegel:
    Im Spiegel nur du und die Kisten. {ambroseDa():Ambrose schweigt diesmal höflich.} #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenSpiegel = true
    }
    Ein alter Spiegel mit einem Sprung quer über das Glas. Darin siehst du dich und die Kisten, sonst niemand. #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        Ich habe nachgesehen. Geister haben kein Spiegelbild. #sprecher:ambrose #stimmung:lacht
        Schade, ich war ein ansehnlicher Mann. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== zeitungen1961 ===
{angesehenZeitungen1961:
    Unter der Meldung ein Foto: eine junge Frau mit Pokal, sehr ernst und sehr stolz. #sprecher:erzaehler
- else:
    {ersteLektionBesprochen:
        ~ angesehenZeitungen1961 = true
    }
    Ein Stapel Zeitungen von 1961, gelb und brüchig. Ganz oben: „Miss Whitlock gewinnt die Schachmeisterschaft des Kreises“. #sprecher:erzaehler
    {ersteLektionBesprochen and ambroseDa():
        Eine Whitlock, die gewinnt. Endlich. #sprecher:ambrose #stimmung:stolz
    }
}
-> END

// Roman, Kapitel 1: Die Kiste aus dem Flur, die {held} am ersten Tag hinaufträgt. Die Schrift ist
// dieselbe wie auf allen Kisten und auf der Rückseite der Karten (Kapitel 3).
=== kiste_whitlock ===
// Das Foto von Mrs. Whitlock liegt in der Kiste, nicht mehr im Wohnzimmer: Laut Roman ist alles von
// ihr auf dem Dachboden (Entscheidung des Hauptchats 13.11.2026).
{angesehenKisteWhitlock:
    {ersteLektionBesprochen:
        Dieselbe steile Schrift wie auf der Rückseite des Fingerzeigs, Buchstabe für Buchstabe. #sprecher:erzaehler
    - else:
        Die Kiste steht bei den anderen. „Bettwäsche“, „Briefe 1970–1989“, „Weihnachten“. #sprecher:erzaehler
        Alles in derselben steilen Schrift. #sprecher:erzaehler
    }
- else:
    ~ angesehenKisteWhitlock = true
    Eine Kiste aus Holz, nicht aus Pappe. Auf dem Deckel steht in steiler, altmodischer Schrift: „Whitlock – nicht wegwerfen“. #sprecher:erzaehler
    Obenauf ein gerahmtes Foto: eine Frau mit weißem Dutt, vor ihr ein Schachbrett. Auf der Rückseite: „Margaret, Sonntag“. #sprecher:erzaehler #klang:holzklacken
    {ersteLektionBesprochen and ambroseDa():
        Sie hält den König richtig. Das sieht man sogar auf einem Bild. #sprecher:ambrose #stimmung:still
    }
}
-> END

// ---------------------------------------------------------------- Clubraum

=== pokalvitrine ===
{ausgangCapitalArenaFinale == "sieg":
    Der freie Platz in der Vitrine wartet noch. Auf dem Zettel in Coach Delgados Schrift steht jetzt: „Pokal beim Gravieren“. #sprecher:erzaehler
    -> END
}
{angesehenPokalvitrine:
    Ein Platz in der Vitrine ist leer. Daneben klebt ein Zettel in Coach Delgados Schrift: „Reserviert“. #sprecher:erzaehler
- else:
    ~ angesehenPokalvitrine = true
    In der Vitrine stehen zwei Pokale, beide von 1994, darauf „Kreismeister Schach, Schule Maple Falls“. #sprecher:erzaehler
}
-> END

=== brett_ohne_dame ===
{angesehenBrettOhneDame:
    Der Radiergummi steht immer noch auf d8. Angeblich hat er schon zwei Partien gewonnen. #sprecher:erzaehler
- else:
    ~ angesehenBrettOhneDame = true
    Auf einem Brett fehlt die schwarze Dame. An ihrer Stelle steht ein Radiergummi. #sprecher:erzaehler
    {ambroseDa():
        Wenigstens kommt diese Dame nicht zu früh heraus. #sprecher:ambrose #stimmung:lacht
    }
}
-> END

=== plakat_zaehlen ===
{angesehenPlakatZaehlen:
    Unten auf dem Plakat steht klein: Erst zählen, dann schlagen. #sprecher:erzaehler
- else:
    ~ angesehenPlakatZaehlen = true
    Ein handgemaltes Plakat in großen Buchstaben: ERST ZÄHLEN. Darunter ist mit Filzstift eine Trillerpfeife gezeichnet. #sprecher:erzaehler
    {ambroseDa():
        Gegen dieses Plakat habe ich nichts einzuwenden. Ausnahmsweise. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// Roman, Kapitel 9 (neu): Der Bildschirm von Perfect Move bleibt nach Victors Besuch im Clubraum
// stehen (Zustandsfassung des Clubraums, Karten). Der Konzern ist verlockend, nicht böse.
=== bildschirm_pult ===
{
- endeAkt3Gesehen:
    Hier stand der Bildschirm. Auf dem Boden ist noch ein helles Viereck. #sprecher:erzaehler
- nadelCedarCreek > 0:
    Jemand hat den Bildschirm wieder eingeschaltet. Die Figuren ziehen von selbst. #sprecher:erzaehler
    Niemand sieht hin. Fast niemand. #sprecher:erzaehler
- angesehenBildschirmPult:
    Der Bildschirm ist immer noch aus. Coach Delgado macht jedes Mal einen kleinen Bogen um ihn. #sprecher:erzaehler
- else:
    ~ angesehenBildschirmPult = true
    Ein Bildschirm auf einem Ständer neben dem Lehrertisch, ausgeschaltet. Auf dem Rahmen ein Aufkleber: „Perfect Move – Pilotschule“. #sprecher:erzaehler
    {ambroseDa():
        Ein Brett, das allein spielt. Gegen wen eigentlich? #sprecher:ambrose #stimmung:still
    }
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
