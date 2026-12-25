// Kreidebilder zum Ansehen (Befund des Autors, 25.12.2026, Altstadt von Silicon Bay): Ein Springer aus
// Kreide heißt im Spiel „gehört zur Spur“ (Quest capitalArena.kreidespringer, kreide1 bis kreide5).
// Straßenbilder von Kindern sind deshalb bunt (sbKreidezeichnung) und haben hier ihren Satz: vor der
// Spur neugierig, während der Spur „nicht dabei“, danach ein kleiner Rückblick. Dazu die zwei weißen
// Springer, die zu den Treffpunkten gehören, aber keine Spur sind (Hinterzimmer am Diner, U-Bahnhof).
// Einstiege wie in orte.json: altstadt, stadtpark, clubtafel, bahnsteig.
// Prüfung: pipeline/abenteuer/anfassbares.py und dingstelle.py (Art „kreidebild“).

// Gesetzt von der Hülle und den Fundstellen, hier nur gelesen.
VAR gefundenKreide1 = false
VAR kreidenachtErledigt = false
VAR kreideTafelAngesehen = false
// Ambrose sagt zu den Straßenbildern nur einmal etwas.
VAR kreidebildAmbrose = false
// Nach dem Abschied und nach dem Tiefpunkt spricht Ambrose nicht (Story-Bibel, Abschnitt 33, Frage 5).
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

=== function ambroseDa() ===
~ return not abschiedGesehen and not (tiefpunktGesehen and not ambroseSprichtWieder and not versoehnungGesehen)

=== altstadt ===
Squares in pink and blue, a yellow sun, and right in the middle a blue knight. That's how a kid draws with sidewalk chalk. #sprecher:erzaehler
{
- kreidenachtErledigt:
    You think of the old subway station. They would have let him play there for sure. #sprecher:erzaehler
- gefundenKreide1:
    No word under it, no arrow. This knight isn't part of the trail you're following. #sprecher:erzaehler
- else:
    A knight in the middle of the pavement. Are there more of them somewhere? #sprecher:erzaehler
}
-> ambrose_dazu

=== stadtpark ===
Someone has drawn a chessboard on the path, brightly colored and only nine squares big. A blue knight stands in the middle, and the sun is shining next to it. #sprecher:erzaehler
{
- kreidenachtErledigt:
    Even after the night in the old subway station, it's still standing in the middle. On nine squares, it can't go anywhere. #sprecher:erzaehler
- gefundenKreide1:
    No word under it, no arrow. It isn't part of the chalk trail. #sprecher:erzaehler
- else:
    You try out its moves. On nine squares, it can't go anywhere from the middle. #sprecher:erzaehler
}
-> ambrose_dazu

=== ambrose_dazu ===
{ambroseDa() and not kreidebildAmbrose:
    ~ kreidebildAmbrose = true
    A blue knight. In my day there was White and Black, and people argued over that much already. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== clubtafel ===
{kreideTafelAngesehen:
    The knight in the corner of the blackboard. People wipe around it carefully, you can tell. #sprecher:erzaehler
- else:
    ~ kreideTafelAngesehen = true
    There's a chalk knight in the corner of the blackboard, small and white. A club without a home, but with a crest. #sprecher:erzaehler
}
-> END

=== bahnsteig ===
{kreidenachtErledigt:The knight on the floor is smudged. That's how many shoes walked over it that night.|There's a chalk knight on the floor, as big as the one up by the gate. But there's no word under it anymore. Anyone who's down here already knows it.} #sprecher:erzaehler
-> END
