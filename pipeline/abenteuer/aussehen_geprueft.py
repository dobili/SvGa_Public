"""Angesehene Funde der Prüfung aussehen.py: GEPRUEFT passt so (mit Grund), OFFEN ist gemeldet.

Schlüssel „Person:Merkmal:Datei.Knoten“. In OFFEN widerspricht der Text dem Bild; der Text folgt dem Bild
(Hauptchat, 23.12.2026), der Eintrag wird mit der Änderung gelöscht. OFFEN darf nur kürzer werden.

Abhängigkeiten: keine.
"""

_NOVA = (
    "Ab dem Serverraum trägt sie den Pullover auch im Bild (nova-pullover, portraetsaetze.json); "
    "das Werkzeug kennt je Person nur ein Bild"
)

GEPRUEFT: dict[str, str] = {
    "nova:pullover:crossroads-raststaette.nova_bitte": _NOVA,
    "nova:pullover:silicon-bay-serverraum.schummelgeraete": _NOVA,
    "okafor:hut:capital-arena-aussen.ankunft_zu_fuss": (
        "Der Hut gehört Mr. Boateng, er steht im selben Satz"
    ),
    "slick:lockenwickler:capital-arena-aussen.ankunft_zu_fuss": (
        "Die Lockenwickler gehören Dot, sie steht im selben Satz"
    ),
    "juno:fernrohr:cedar-creek-aussen.sterne_angebot": (
        "Maes Fernrohr am Steg, Juno zieht den Helden dorthin"
    ),
    "mae:muetze:cedar-creek-aussen.sterne_ende": "Die Kappe gehört auf das Fernrohr",
    "big-joe:rucksack:crossroads-aussen.big_joe": "Der Held geht „einfach so, mit dem Rucksack“",
    "big-joe:rucksack:crossroads-aussen.big_joe_danach": "Der Rucksack ist der des Helden",
    "bot-fiona:hut:herausforderer-7.bot_fiona_erst": (
        "Sie zieht den genähten Hut aus der Tasche und trägt ihn nicht"
    ),
    "dolores:hut:jahrmarkt.dolores_erstes_treffen": "Der Zylinder gehört der Puppe im Holzkasten",
    "dolores:mantel:jahrmarkt.dolores_erstes_treffen": "Der rote Mantel gehört der Puppe im Holzkasten",
    "calloway:helm:maple-falls-aussen.calloway_c": (
        "Der Fahrradhelm gehört Owen, der auf dem zweiten Stuhl sitzt"
    ),
    "lily:muetze:maple-falls-aussen.lily_samstag": "Caleb steht daneben, sein Porträt zeigt die Kappe",
    "odile:rucksack:port-delacroix-turnhalle.odile_clubkampf": "Der Rucksack gehört dem Helden",
    "henri:rock:port-delacroix-werkstatt.henri_foto": (
        "Das alte Foto an der Wand zeigt Ambrose, nicht Henri"
    ),
    # Englische Dialoge und Spieltexte (24.12.2026).
    "ambrose:mantel:maple-falls-dachboden.ambrose_erwacht": (
        "Englisch „long coat“ ist sein langer Rock; das Bild zeigt ihn"
    ),
    "henri:mantel:port-delacroix-werkstatt.henri_foto": (
        "Das alte Foto zeigt Ambrose im Rock (englisch „coat“)"
    ),
    "big-joe:helm:texte.tisch.figur.bigJoe.gibtSchach.1": "Redensart am Brett („Helm auf, Kumpel!“)",
    "juniper:helm:weg-pinewood-ghost.juniper": "Ihr Bild trägt den orangen Kletterhelm (25.12.2026)",
    "ambrose:stiefel:texte.besprechung.ambrose.anekdote.endspiel.1": (
        "Bild für den König im Endspiel, der hinausgeht; Ambrose selbst ist nicht gemeint"
    ),
    # Ambrose am Brett (27.12.2026): Redensarten und Vergleiche, er trägt weder Hut noch Bart.
    "ambrose:hut:texte.tisch.ambrose.siegInSicht.akt2.6": "Redensart („Halt den Hut fest“)",
    "ambrose:hut:texte.tisch.ambrose.umwandlung.akt2.3": (
        "Vergleich für den umgewandelten Bauern: einer, der mit neuem Hut vom Dampfer steigt"
    ),
    "ambrose:hut:texte.tisch.ambrose.eroeffnung.akt2.6": "Vergleich für einen schönen Namen",
    "ambrose:bart:texte.tisch.ambrose.langePartie.akt3.1": (
        "Redensart für langes Warten: Der Bart wächst erst noch"
    ),
}

OFFEN: dict[str, str] = {}  # gemeldete Abweichungen mit Grund; seit 23.12.2026 alle behoben
