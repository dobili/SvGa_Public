"""Geprüfte Funde der Auftrittsprüfung (pipeline/abenteuer/auftritt.py).

Schlüssel: „Prüfung:Figur:Datei.Knoten@Karte“ (bei wartet_ohne_gehe: Kennung der Figur statt Stelle).
GEPRUEFT: Die Stelle passt, mit Grund. Bericht: docs/spiel/auftraege/auftritt_26-11.md.
"""

GEPRUEFT: dict[str, str] = {
    "beamt:pruitt:ghost-town-saloon.fund_abzeichen@ghostTown.saloon": (
        "Unter dem Szenenbild (Abend an der Mine) setzt die Zeile die Schlafenden an ihre Plätze für die "
        "Nacht im Saloon; die Karte ist verdeckt (25.12.2026)"
    ),
    "beamt:juno:maple-falls-aussen.angeln_einladung@mapleFalls.aussen": (
        "unter dem Szenenbild brueckeClubraumTafel (Donnerstag), die Karte ist verdeckt; am Samstag steht "
        "Juno neben ihrem Rad (25.12.2026, im Spiel gesehen)"
    ),
    "beamt:mamaBus:ironwood-aussen.weihnachten_folge@ironwood.aussen": (
        "Unter dem Szenenbild (Silvester am Werk) stellt die Zeile Mama zurück neben den Halt; die Karte "
        "ist verdeckt, und seit ihrem Weg zum Helden sind Wochen vergangen (23.12.2026)"
    ),
    "abgang:greta:weg-crossroads-pinewood.greta_warten@wegCrossroadsPinewood.huetten": (
        "Zeitsprung bis zum Spieleabend (#uhr:19, +1, +2; Wunsch des Autors 14.12.2026): Greta "
        "wechselt nach ihrem Tagesablauf vom Hüttentresen an die Bank am Feuer derselben Karte; ein "
        "Schnitt über Stunden, kein Weggehen vor den Augen des Spielers"
    ),
    "beamt:victor:silicon-bay-aussen.ankunft_zu_fuss@siliconBay.aussen": (
        "{rivale} spricht von hinten („Die stören die Sensoren.“), erst danach dreht sich der Held um "
        "(„Dich umdrehen“); {rivale} stand außer Bild hinter ihnen an der Glasbrücke (Spieltest Akt 3, 082)"
    ),
    "beamt:victor:ironwood-aussen.kauf@ironwood.aussen": (
        "Zeitsprung: „Es dauert neun Tage.“ Die Zeile davor stellt auch den Helden um (#stelle:held), "
        "die Szene beginnt neu vor der Kantine; ein Schnitt, kein Wegspringen vor den Augen des Spielers"
    ),
    "beamt:grahamHale:ironwood-aussen.kauf@ironwood.aussen": (
        "Zeitsprung: „Es dauert neun Tage.“ Die Zeile davor stellt auch den Helden um (#stelle:held), "
        "die Szene beginnt neu vor der Kantine; ein Schnitt, kein Wegspringen vor den Augen des Spielers"
    ),
    "spricht_vor_auftritt:junoClub:maple-falls-aussen.juno_trifft@mapleFalls.clubraum": (
        "Kein Gespräch im Clubraum: Der Dialog der Schultür (maple-falls-aussen.schultuer) gilt für "
        "den Übergang „schule“ auf der Außenkarte; die Einstiege aus anwesenheit.py zählen ihn auch "
        "für den gleichnamigen Übergang im Clubraum"
    ),
    "wartet_ohne_gehe:gideon:erinnerungSiedlung.gideon@erinnerungSiedlung.huette": (
        "Wird geholt: erinnerung-siedlung.kerze, Zeile „In der Tür steht ein großer Mann …“ mit "
        "#gehe:gideon>6,8 (Durchsicht 6.12.2026: Gideon in der Tür). Die Einstiege aus anwesenheit.py "
        "kennen Orte der Art „erinnerung“ nicht, deshalb sieht die Prüfung das #gehe nicht"
    ),
    "kommt_wieder:celeste:port-delacroix-werkstatt.celeste_nach_partie@portDelacroix.werkstatt": (
        "Der Tagesablauf schlägt um: fest_wenn „nicht celesteNachPartieGesehen“ (tagesablaeufe.json) "
        "hält Céleste bis zur Partie in der Werkstatt, danach steht sie in keinem Block mehr dort "
        "(tagsüber und abends auf der Bank an den Gleisen). Die Prüfung liest nur `wenn` aus orte.json "
        "(Befund 16 des Autors, 10.12.2026)"
    ),
    "ohne_neuaufbau:notzeltjunge:port-delacroix-turnhalle.simultan_runde@portDelacroix.turnhalle": (
        "Gewollt: Der Junge bleibt nach dem Simultan stehen, während Miss Odile dankt und jedes Kind "
        "seinen Dollar in die Dose legt; beim nächsten Betreten ist er fort (Befund 15, 10.12.2026)"
    ),
    "vor_der_tuer:mama:ironwood-kantine.mama_ankunft@ironwood.kantine": (
        "Gewollt (Probelauf Akt 2, 23.12.2026): Mama kommt herein und bleibt auf der Fußmatte in der "
        "Tür stehen, bis alle sie gesehen haben; erst zwei Zeilen später geht sie durch den Raum"
    ),
    "erzaehlt:bigJoe:ironwood-kantine.mama_ankunft@ironwood.kantine": (
        "Kein Auftritt: Big Joe steht schon am Clubtisch und geht Mama drei Schritte entgegen "
        "(#gehe:bigJoe>31,8)"
    ),
    "spricht_vor_auftritt:wanderer:weg-ghost-capital.wanderer_seiten@wegGhostCapital.seeufer": (
        "Er sitzt schon da; mit dem dreizehnten Blatt verabschiedet er sich und geht danach hinaus "
        "(orte.json: ab da steht er vor der Arena)"
    ),
    "spricht_vor_auftritt:odette:weg-ghost-capital.odette_erstes@wegGhostCapital.leuchtturm": (
        "Odette steht schon da: Ihr wenn gilt vor und nach odetteGetroffen (orte.json, "
        "app/src/abenteuer/regeln/odette.test.ts)"
    ),
    "spricht_vor_auftritt:odette:weg-maple-cedar.ereignis_flohmarkt@wegMapleCedar.landstrasse": (
        "Odette steht schon da: Ihr wenn gilt vor und nach odetteGetroffen (orte.json, "
        "app/src/abenteuer/regeln/odette.test.ts)"
    ),
}
