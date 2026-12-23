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

_TEXT = "Text folgt dem Bild, gemeldet an S2 am 23.12.2026"
_NOVA = "Der Pullover steht gegen die weiße Konzernjacke; Text oder zweite Figur entscheidet der Hauptchat"

OFFEN: dict[str, str] = {
    "theron:sonnenbrille:bayou.theron": _TEXT,
    "theron:sonnenbrille:bayou.theron_unterwegs": _TEXT,
    "kettering:muetze:cedar-creek-aussen.kettering_unterwegs": _TEXT,
    "kettering:muetze:cedar-creek-aussen.kettering_brief": _TEXT,
    "kettering:muetze:cedar-creek-aussen.kettering_a": _TEXT,
    "nova:pullover:crossroads-raststaette.nova_bitte": _NOVA,
    "pruitt:strohhut:ghost-town-aussen.pruitt": _TEXT,
    "pruitt:schuerze:ghost-town-aussen.pruitt_unterwegs": _TEXT,
    "bot-clara:rucksack:herausforderer-1.bot_clara_erst": _TEXT,
    "bot-opa-walter:muetze:herausforderer-10.bot_opa_walter_erst": _TEXT,
    "bot-fm-duarte:hosentraeger:herausforderer-10.bot_fm_duarte_erst": _TEXT,
    "bot-gm-ivanova:dutt:herausforderer-10.bot_gm_ivanova_erst": _TEXT,
    "bot-frau-hoffmann:locken:herausforderer-10.bot_frau_hoffmann_erst": _TEXT,
    "bot-frau-hoffmann:schuerze:herausforderer-10.bot_frau_hoffmann_erst": _TEXT,
    "bot-wim-okafor:uniform:herausforderer-10.bot_wim_okafor_erst": _TEXT,
    "bot-herr-wolff:strohhut:herausforderer-2.bot_herr_wolff_erst": _TEXT,
    "bot-philipp:weste:herausforderer-3.bot_philipp_erst": _TEXT,
    "bot-opa-heinz:muetze:herausforderer-4.bot_opa_heinz_brief": _TEXT,
    "bot-opa-heinz:muetze:herausforderer-4.bot_opa_heinz_erst": _TEXT,
    "bot-nele:uniform:herausforderer-5.bot_nele_erst": _TEXT,
    "bot-katrin:latzhose:herausforderer-5.bot_katrin_erst": _TEXT,
    "bot-frau-romero:schuerze:herausforderer-5.bot_frau_romero_erst": _TEXT,
    "bot-frau-sommer:laufkleidung:herausforderer-7.bot_frau_sommer_erst": _TEXT,
    "bot-gm-novak:strickjacke:herausforderer-8.bot_gm_novak_erst": _TEXT,
    "bot-herr-yilmaz:krawatte:herausforderer-9.bot_herr_yilmaz_erst": _TEXT,
    "bot-melek:jacke:herausforderer-9.bot_melek_erst": _TEXT,
    "bot-tante-hilde:kopftuch:herausforderer-spass.bot_tante_hilde_erst": _TEXT,
    "bot-tante-hilde:schuerze:herausforderer-spass.bot_tante_hilde_erst": _TEXT,
    "bot-bodo:weste:herausforderer-spass.bot_bodo_erst": _TEXT,
    "kira:rucksack:hochebene.kira_regel": _TEXT,
    "kira:rucksack:hochebene.kira_unterwegs": _TEXT,
    "dolores:mantel:jahrmarkt.dolores_erstes_treffen": _TEXT,
    "dolores:mantel:jahrmarkt.dolores_unterwegs": _TEXT,
    "walt:strohhut:kuerbishof.walt": _TEXT,
    "walt:latzhose:kuerbishof.walt": _TEXT,
    "statist-18:oelzeug:lockport-aussen.tafel_schleuse": _TEXT,
    "juno:zoepfe:maple-falls-aussen.juno_trifft": _TEXT,
    "hollis:fernglas:pinewood-camp-aussen.hollis_erstes_treffen": _TEXT,
    "hollis:fernglas:pinewood-camp-aussen.hollis_unterwegs": _TEXT,
    "albescu:schuerze:riverton-aussen.albescu_schluessel": _TEXT,
    "nova:pullover:silicon-bay-serverraum.schummelgeraete": _NOVA,
    "mira:zoepfe:weg-delacroix-desert.mira_stein": _TEXT,
    "benji:weste:weg-ironwood-silicon.testteam_bruecke_offen": _TEXT,
}
