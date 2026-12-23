"""Angesehene Funde der Prüfung aussehen.py: GEPRUEFT passt so (mit Grund), OFFEN ist gemeldet.

Schlüssel „Person:Merkmal:Datei.Knoten“. In OFFEN widerspricht der Text dem Bild; der Text folgt dem Bild
(Hauptchat, 23.12.2026), der Eintrag wird mit der Änderung gelöscht. OFFEN darf nur kürzer werden.

Abhängigkeiten: keine.
"""

GEPRUEFT: dict[str, str] = {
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
    "wanderer:stiefel:weg-crossroads-pinewood.greta_erstes_treffen": (
        "Andere Wanderer an der Hütte, nicht der Mann mit den Blättern"
    ),
}

_NOVA = "Der Pullover steht gegen die weiße Konzernjacke; das zweite Bild ist zugesagt und in Arbeit"

OFFEN: dict[str, str] = {
    "nova:pullover:crossroads-raststaette.nova_bitte": _NOVA,
    "nova:pullover:silicon-bay-serverraum.schummelgeraete": _NOVA,
    "benji:weste:weg-ironwood-silicon.testteam_bruecke_offen": (
        "Er trägt eine Jacke; kleine Abweichung, mit der nächsten Änderung des Satzes"
    ),
}
