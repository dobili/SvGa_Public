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
Kästchen in Rosa und Blau, eine gelbe Sonne und mittendrin ein blauer Springer. So malt ein Kind mit Straßenkreide. #sprecher:erzaehler
{
- kreidenachtErledigt:
    Du denkst an den alten U-Bahnhof. Dort hätte er bestimmt mitspielen dürfen. #sprecher:erzaehler
- gefundenKreide1:
    Kein Wort darunter, kein Pfeil. Dieser Springer gehört nicht zu der Spur, der du folgst. #sprecher:erzaehler
- else:
    Ein Springer mitten auf dem Pflaster. Ob es irgendwo noch mehr davon gibt? #sprecher:erzaehler
}
-> ambrose_dazu

=== stadtpark ===
Jemand hat ein Schachbrett auf den Weg gemalt, bunt und nur neun Felder groß. In der Mitte steht ein blauer Springer, daneben ist eine gelbe Sonne. #sprecher:erzaehler
{
- kreidenachtErledigt:
    Auch nach der Nacht im alten U-Bahnhof steht er noch in der Mitte. Auf neun Feldern kommt er nirgendwohin. #sprecher:erzaehler
- gefundenKreide1:
    Kein Wort darunter, kein Pfeil. Zu der Spur aus Kreide gehört er nicht. #sprecher:erzaehler
- else:
    Du probierst seine Züge aus. Auf neun Feldern kommt er aus der Mitte nirgendwohin. #sprecher:erzaehler
}
-> ambrose_dazu

=== ambrose_dazu ===
{ambroseDa() and not kreidebildAmbrose:
    ~ kreidebildAmbrose = true
    Ein blauer Springer. Zu meiner Zeit gab es Weiß und Schwarz, und schon darüber wurde gestritten. #sprecher:ambrose #stimmung:laechelt
}
-> END

=== clubtafel ===
{kreideTafelAngesehen:
    Der Springer in der Ecke der Tafel. Um ihn herum wischt man vorsichtig, das sieht man. #sprecher:erzaehler
- else:
    ~ kreideTafelAngesehen = true
    In der Ecke der Tafel ist ein Springer aus Kreide, klein und weiß. Ein Club ohne Haus, aber mit Wappen. #sprecher:erzaehler
}
-> END

=== bahnsteig ===
{kreidenachtErledigt:Der Springer auf dem Boden ist verwischt, so viele Schuhe sind in jener Nacht darübergelaufen.|Auf dem Boden ist ein Springer aus Kreide, so groß wie der oben am Gitter. Nur steht kein Wort mehr darunter. Wer hier unten ist, kennt es schon.} #sprecher:erzaehler
-> END
