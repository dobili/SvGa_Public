// Türen ohne Weg dahinter (Spieltest, Prüfung B5, docs/spiel/MENSCHLICHES_AUGE.md): Wer eine Tür
// antippt, die nirgends hinführt, bekommt beim ersten Mal eine kurze Beschreibung, danach
// „bleibt zu“ und einen Sinneseindruck. Keine Quests, keine Belohnungen. Muster wie
// ansehen-cedar-creek.ink; Variablen „angesehen…“, weil Ink-Besuchszähler einen neuen Dialog
// nicht überleben.

// Winter im Süden (S3, 25.12.2026): vom Kauf des Werks bis zur Nadel in Desert Springs, hier nur gelesen.
VAR kaufGesehen = false
VAR nadelDesertSprings = 0
VAR angesehenMotelTuer = false
VAR angesehenRaststaetteKuechentuer = false
VAR angesehenAntiquariatLuke = false
VAR angesehenTankstelleLagertuer = false
VAR angesehenWohnungBlauTuer = false
VAR angesehenWohnungGrauTuer = false
VAR angesehenBauernhausKammertuer = false
VAR angesehenGasthausHintertuer = false
VAR angesehenSchleuseStemmtor = false
VAR angesehenWohnzimmerFlurtuer = false
VAR angesehenBergstationPlattformtuer = false
VAR angesehenBibliothekSeiteneingang = false
VAR angesehenLandstrasseHolztor = false

=== motel_tuer ===
{angesehenMotelTuer:
    Die Tür bleibt zu. Dahinter summt ein Kühlschrank. #sprecher:erzaehler
- else:
    ~ angesehenMotelTuer = true
    Eine schlichte Holztür mit Messingschild: „Nur für Personal“. #sprecher:erzaehler
}
-> END

=== raststaette_kuechentuer ===
{angesehenRaststaetteKuechentuer:
    Die Tür bleibt zu. Drinnen scheppert eine Pfanne. #sprecher:erzaehler
- else:
    ~ angesehenRaststaetteKuechentuer = true
    Die Tür zur Küche. Durch den Spalt riecht es nach Bratfett und Kaffee. #sprecher:erzaehler
}
-> END

=== antiquariat_luke ===
{angesehenAntiquariatLuke:
    Die Luke bleibt zu. Darunter riecht es nach altem Papier. #sprecher:erzaehler
- else:
    ~ angesehenAntiquariatLuke = true
    Eine Bodenluke mit Eisenring. Jemand hat einen Teppich halb darübergeschoben. #sprecher:erzaehler
}
-> END

=== tankstelle_lagertuer ===
{angesehenTankstelleLagertuer:
    Die Tür bleibt zu. Dahinter riecht es nach Gummi und Öl. #sprecher:erzaehler
- else:
    ~ angesehenTankstelleLagertuer = true
    Eine Tür mit einem Ölfleck am Griff. Auf dem Schild steht: „Lager“. #sprecher:erzaehler
}
-> END

=== wohnung_blau_tuer ===
{angesehenWohnungBlauTuer:
    Die Tür bleibt zu. Unter ihr schimmert ein Streifen Licht. #sprecher:erzaehler
- else:
    ~ angesehenWohnungBlauTuer = true
    Die Tür zum Schlafzimmer ist zu. Was dahinter liegt, geht dich nichts an. #sprecher:erzaehler
}
-> END

=== wohnung_grau_tuer ===
{angesehenWohnungGrauTuer:
    Die Tür bleibt zu. Dahinter tickt leise ein Wecker. #sprecher:erzaehler
- else:
    ~ angesehenWohnungGrauTuer = true
    Die Tür zum Schlafzimmer ist zu. Du klopfst lieber nicht. #sprecher:erzaehler
}
-> END

=== bauernhaus_kammertuer ===
{angesehenBauernhausKammertuer:
    Die Tür bleibt zu. Dahinter raschelt es, vielleicht eine Maus. #sprecher:erzaehler
- else:
    ~ angesehenBauernhausKammertuer = true
    Eine niedrige Tür zur Vorratskammer. Es riecht nach Äpfeln und Mehl. #sprecher:erzaehler
}
-> END

=== gasthaus_hintertuer ===
{angesehenGasthausHintertuer:
    Die Tür bleibt zu. Drinnen klappert Besteck. #sprecher:erzaehler
- else:
    ~ angesehenGasthausHintertuer = true
    Eine Tür hinter dem Tresen. Von dort drüben duftet es nach Eintopf. #sprecher:erzaehler
}
-> END

=== schleuse_stemmtor ===
{angesehenSchleuseStemmtor:
    Das Tor bleibt zu. Aus den Fugen tropft es. #sprecher:erzaehler
- else:
    ~ angesehenSchleuseStemmtor = true
    Ein mächtiges Stemmtor der Schleuse. Das Wasser dahinter steht höher als hier. #sprecher:erzaehler
}
-> END

=== wohnzimmer_flurtuer ===
{angesehenWohnzimmerFlurtuer:
    Die Tür bleibt zu. Dahinter stehen noch mehr Kartons. #sprecher:erzaehler
- else:
    ~ angesehenWohnzimmerFlurtuer = true
    Die Tür zum Flur. Von dahinter duftet es nach Kaffee. #sprecher:erzaehler
}
-> END

=== bergstation_plattformtuer ===
{angesehenBergstationPlattformtuer:
    Die Glastür klappert im Wind. Draußen auf der Plattform ist es kalt. #sprecher:erzaehler
- else:
    ~ angesehenBergstationPlattformtuer = true
    Eine Glastür zur Plattform. Draußen pfeift der Wind. #sprecher:erzaehler
}
-> END

=== bibliothek_seiteneingang ===
{angesehenBibliothekSeiteneingang:
    Die Tür bleibt zu. Drinnen raschelt Papier. #sprecher:erzaehler
- else:
    ~ angesehenBibliothekSeiteneingang = true
    Der Seiteneingang der Bibliothek. Ein Schild: „Nur für Lieferungen“. #sprecher:erzaehler
}
-> END

=== landstrasse_holztor ===
{angesehenLandstrasseHolztor:
    Das Tor bleibt zu. {kaufGesehen and nadelDesertSprings < 1:Der Wind geht über die Stoppeln.|Der Mais raschelt im Wind.} #sprecher:erzaehler
- else:
    ~ angesehenLandstrasseHolztor = true
    Ein Holztor, mit Draht zugebunden. {kaufGesehen and nadelDesertSprings < 1:Dahinter liegt ein Stoppelfeld.|Dahinter steht der Mais.} #sprecher:erzaehler
}
-> END

