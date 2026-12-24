"""Ansagen, die ohne Messung passen (pipeline/abenteuer/ansage.py), je mit Grund.

Schlüssel: (Datei, Anfang des Textes), Wert: warum die Zeile zum Spiel passt, ohne dass der
Messlauf (app/src/abenteuer/ansagen.messung.ts) sie prüfen muss. Typische Gründe: Die Zeile ist
ein Wunsch oder Traum, sie nennt die eigene Schwäche gleich mit, sie handelt von jemand anderem,
oder eine Nachbarzeile derselben Figur ist in inhalte/abenteuer/ansagen.json gemessen.
"""

WUNSCH = "Wunsch oder Traum, keine Zusage über das Spiel"
NACHBAR = "dieselbe Ansage, gemessen über eine Nachbarzeile in ansagen.json"
BEGRUESSUNG = "„Schach“ nur als Name des Spiels"
BUCH = "Theoretiker: spielt das Praxisbuch bis 20 Halbzüge (engine/praxisbuch.ts BUCHTIEFE)"
SCHWAECHE = "nennt die Schwäche gleich mit; Bot der Stufe 1 bis 2"

GEPRUEFT: dict[tuple[str, str], str] = {
    ("herausforderer-1.ink", "Ich bin Tom. Mein Opa Wolff hat mir Schach gezeigt"): BEGRUESSUNG,
    ("herausforderer-1.ink", "Mein Plan ist ganz einfach: alle Figuren auf deinen König"): (
        "Plan eines Anfängers (Stufe 1), kein Versprechen; Charakter „angreifer“"
    ),
    ("herausforderer-1.ink", "Ich hab jetzt einen neuen Angriff"): "Spaß vor der Revanche; " + WUNSCH,
    ("herausforderer-1.ink", "Ich bin Marie. Mein Opa Heinz sagt"): "Spruch des Großvaters, keine Ansage",
    ("herausforderer-1.ink", "Hallo! Ich bin Clara. Ich wandere, und meine Dame"): NACHBAR,
    ("herausforderer-1.ink", "Ich hab eine neue Route für die Dame"): (
        "vor der Revanche; feste Linien mit früher Dame (gegner.json, Wahl je Partie)"
    ),
    ("herausforderer-1.ink", "Marie räumt die Figuren auf, ich räume sie ab"): "Erinnerung, keine Ansage",
    ("herausforderer-2.ink", "Ich bin Henry. Mein Bruder Luis denkt ewig"): WUNSCH + " („Ich will“)",
    ("herausforderer-2.ink", "Schach, Schach, Schach, und dann Matt. So stell ich"): (
        WUNSCH + "; die nächste Zeile sagt, dass er selten bis zum ersten Schach kommt (gemessen)"
    ),
    ("herausforderer-2.ink", "{partienHerausfordererHenry >= siegeHerausfordererHenry + 1"): (
        "vor der Revanche; " + WUNSCH
    ),
    ("herausforderer-2.ink", "Hey. Derya. Mein Zug kommt erst"): BEGRUESSUNG,
    ("herausforderer-2.ink", "Meine Tochter Lina marschiert vorneweg, ich träume"): WUNSCH,
    ("herausforderer-2.ink", "Oh, hallo. Felix. Ich lerne gerade Eröffnungen"): BUCH,
    ("herausforderer-2.ink", "Ich hab eine neue Eröffnung gelernt. Willst du"): BUCH,
    ("herausforderer-3.ink", "Ich bin Pia. Das ist meine Dame"): (
        "Liebe zur Dame, kein Spielversprechen; die Folgezeilen sind gemessen (Schachs, Damentausch)"
    ),
    (
        "herausforderer-3.ink",
        "{partienHerausfordererPia > 0:Meine Dame hat sich erholt",
    ): "Spaß vor der Revanche",
    ("herausforderer-3.ink", "Turm weg, Dame weg, und am Ende Matt"): WUNSCH + " („Das ist mein Traum“)",
    ("herausforderer-3.ink", "Beim Schach ist es genauso. Ein Bauer ist eine Münze"): (
        "Grundsatz über Material, keine Zusage über das eigene Spiel"
    ),
    ("herausforderer-4.ink", "Am Brett genauso: ziehen, angreifen"): SCHWAECHE,
    ("herausforderer-4.ink", "{amplatz:Willkommen im „Bim Bum“"): BEGRUESSUNG,
    ("herausforderer-4.ink", "Ich suche die schöne Kombination"): (
        "nennt die Schwäche gleich mit („spiele ich sie trotzdem“); Charakter „traeumer“"
    ),
    ("herausforderer-4.ink", "Meine Frau Leyla führt den Spielwarenladen"): (
        "über Leyla (gemessen: Gabel) und sein Träumen, kein Versprechen"
    ),
    ("herausforderer-4.ink", "Heute liegt eine schöne Kombination in der Luft"): "Spaß vor der Revanche",
    ("herausforderer-4.ink", "Ich habe viele Eröffnungen studiert"): BUCH,
    ("herausforderer-4.ink", "Ich habe eine neue Eröffnung gelernt. Darf ich"): BUCH,
    ("herausforderer-5.ink", "Meine Schwester Johanna skatet gerade drüben"): (
        "über Johanna (gemessen: Rochade) und das eigene Träumen"
    ),
    ("herausforderer-5.ink", "Am Brett genauso: Die Eröffnung spiele ich nach der Theorie"): BUCH,
    ("herausforderer-5.ink", "Die Dame ist geölt"): "Spaß vor der Revanche; " + NACHBAR,
    ("herausforderer-7.ink", "Defne. Ich rechne gern"): "Vorliebe, kein Versprechen",
    ("herausforderer-7.ink", "Hält die Stellung, läuft meine Dame ins Leere"): (
        "nennt die Schwäche gleich mit; " + NACHBAR
    ),
    ("herausforderer-9.ink", "Sobald eine Linie offen ist, bin ich durch"): (
        "Stufe 9, Charakter „angreifer“; die Folgezeile räumt ein, dass ruhige Verteidigung hält"
    ),
    ("herausforderer-9.ink", "Bastian, Eisenwaren. Jede Schraube hat ihr Fach"): BUCH,
    ("herausforderer-spass.ink", "Beim Schach ziehe ich einfach irgendwas"): (
        "Spaßbot mit Zufallszügen (spassbot, engine/gegnerliste)"
    ),
    ("herausforderer-spass.ink", "Beim Schach heißt es: Vollgas auf den König"): (
        "Spaßbot mit Zufallszügen; nennt das „irgendein Zug“ gleich mit"
    ),
    ("weg-ironwood-silicon.ink", "Die ersten vier Züge kennst du"): (
        "Startstellung Russisch nach vier Zügen (begegnungen.json wegIronwoodSilicon.testteam), danach "
        "spielt Imani frei; vorher hieß es „eine Eröffnung, die du nicht kennst“"
    ),
    ("weg-riverton-ironwood.ink", "Zehn Cent die Partie, drei Minuten"): (
        "Uhr 180 s + 2 s und Startstellung mit Alternativen in begegnungen.json"
    ),
    ("weg-riverton-ironwood.ink", "Ich bin Dime, wie die Münze, und ich verliere nie"): (
        "die nächste Zeile nimmt es zurück („Fast nie. Na gut, manchmal. Ich übertreibe gern.“)"
    ),
    ("herausforderer-1.ink", "Schach hab ich auf dem Schiff gelernt"): "Erinnerung, keine Ansage",
    ("herausforderer-1.ink", "Beim Schach bin ich auch schnell"): SCHWAECHE + "; Charakter „hektiker“",
    ("herausforderer-10.ink", "Duarte. Bei Alarm sitze ich"): (
        "Stufe 9, Charakter „angreifer“ (engine/gegnerliste); Vergleich, keine zählbare Zusage"
    ),
    ("herausforderer-10.ink", "{amplatz:Hoffmann, mir gehört der Laden"): BEGRUESSUNG,
    ("herausforderer-10.ink", "Ich spiele alles: Angriff, Verteidigung, Endspiel"): (
        "Stufe 9, Charakter „solide“, Stil universell: keine Vorliebe, die man zählen könnte"
    ),
    ("herausforderer-10.ink", "Da hab ich verteidigen gelernt"): (
        "Stufe 9, Charakter „vorsichtig“, Stil Verteidiger (engine/gegnerliste)"
    ),
    ("herausforderer-3.ink", "Beim Schach suche ich auch das Hübsche"): "Vorliebe; Charakter „traeumer“",
    ("herausforderer-4.ink", "Schach hab ich an der Schleuse gelernt"): "Erinnerung; Charakter „endspieler“",
    ("herausforderer-4.ink", "Meine Tochter wohnt in Cedar Creek"): (
        "nennt die Schwäche in der Eröffnung selbst; Charakter „endspieler“"
    ),
    ("herausforderer-5.ink", "Am Brett schlage ich zu, wenn Material zu holen ist"): (
        "Charakter „materialist“ (engine/gegnerbau.ts), Stil Taktiker"
    ),
    ("herausforderer-6.ink", "Hartmann. Ich unterrichte Eröffnungen"): (
        "seit 8.12.2026 bedingt („solange du sie mitspielst“): Theoretiker mit Praxisbuch bis 20 "
        "Halbzüge, nach einer Abweichung des Helden ohne Buch (Spieltest Akt 3)"
    ),
    (
        "herausforderer-6.ink",
        "Ich habe eine neue Variante gelernt, siebenundzwanzig",
    ): "Spaß vor der Revanche",
    ("herausforderer-6.ink", "In der Eröffnung bin ich zu schlagen"): "nennt die Schwäche selbst; " + NACHBAR,
    ("herausforderer-8.ink", "Als Junge habe ich in seinem Laden jedes Schachbuch"): BUCH,
    ("herausforderer-8.ink", "Ich habe eine neue Variante gelesen"): "Spaß vor der Revanche",
    ("herausforderer-8.ink", "Wer mich schlagen will, muss den Abtausch verhindern"): NACHBAR,
    ("herausforderer-8.ink", "Ich greife an, bevor mein König in Sicherheit ist"): (
        "Charakter des Bots (engine/gegnerliste); Vergleich, keine zählbare Zusage"
    ),
    ("herausforderer-spass.ink", "Beim Schach nehme ich, was ich kriegen kann"): (
        "Spaßbot „materialist“ mit Zufallszügen; nennt „irgendwas“ gleich mit"
    ),
    ("herausforderer-spass.ink", "Beim Schach bin ich vorsichtig"): (
        "Spaßbot mit Zufallszügen; nennt das „Verrückte“ gleich mit"
    ),
}
