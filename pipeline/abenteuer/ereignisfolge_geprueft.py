"""Geprüfte Funde der Prüfung ereignisfolge.py: passt so, mit Grund.

Schlüssel „Prüfung:Variable:Datei.Knoten@Karte“. Einträge je Akt in eigenen Abschnitten (S1 Akt 1–2,
S2 Akt 3–4), damit die Zweige leicht zusammengehen.

Abhängigkeiten: keine.
"""

# Akt 3–4 (S2): Nur eine Figur schaltet, die App führt sie sichtbar herein oder hinaus.
_AUFTRITT = (
    "Nur eine Figur schaltet; die App lässt sie sichtbar durch den nächsten Übergang kommen oder gehen"
    " (regeln/auftritt.ts)."
)

GEPRUEFT: dict[str, str] = {
    # ---- Akt 3–4 (S2, 8.12.2026)
    "unter_den_fuessen_figur:arenaGesehen:capital-arena-aussen.arena_ankunft@capitalArena.halle": (_AUFTRITT),
    "vor_dem_sprung_figur:abschiedGesehen:capital-arena-aussen.abschied_ende@capitalArena.aussen": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:finaleBesprochen:capital-arena-halle.nach_dem_finale@capitalArena.halle": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:slickCrossroadsGetroffen:crossroads-aussen.slick@crossroads.aussen": (_AUFTRITT),
    "unter_den_fuessen:briefGelesen:desert-springs-antiquariat.okoro_brief@desertSprings.antiquariat": (
        "Die Leihgabe-Fassung braucht zusätzlich abschiedGesehen (Ende Akt 4); der Brief gehört zur "
        "Siegel-Quest in Akt 3, hier schaltet nichts."
    ),
    "unter_den_fuessen_figur:kisteSiebenFertig:desert-springs-antiquariat.kiste_ende@desertSprings.antiquariat": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:abendMotelGesehen:desert-springs-aussen.abend_motel@desertSprings.aussen": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:endeAkt3Gesehen:desert-springs-aussen.bahnhof_ende@desertSprings.aussen": (
        "Mama wechselt die Rolle: aus der Figur am Bahnsteig wird die Begleiterin neben dem Helden, zu "
        "dem sie schon gegangen ist (#gehe:mamaZug>held)."
    ),
    "unter_den_fuessen:highwayAufbruchGesehen:desert-springs-aussen.highway@desertSprings.aussen": (
        "Gesetzt unter dem Szenenbild der Fahrt; der Dialog ist ein Übergang zum Diner, die Karte "
        "wechselt gleich danach."
    ),
    "unter_den_fuessen_figur:kerzeGesehen:erinnerung-siedlung.letzter_brief@erinnerungSiedlung.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:grabGesehen:ghost-town-aussen.grab_erstes@ghostTown.aussen": (_AUFTRITT),
    "unter_den_fuessen_figur:steinSchildGesehen:ghost-town-aussen.stein_schild@ghostTown.aussen": (_AUFTRITT),
    "unter_den_fuessen:goldmineOffen:goldmine.eingang_offen@ghostTown.aussen": (
        "Der Held schiebt die Bretter in dieser Zeile selbst zur Seite; danach zeigt die Fassung den "
        "offenen Stollen."
    ),
    "unter_den_fuessen_figur:diplomFertig:hochebene.diplom_ende@hochebene.schule": (_AUFTRITT),
    "unter_den_fuessen_figur:diplomtagAufgebaut:hochebene.diplomtag_aufgebaut@hochebene.schule": (_AUFTRITT),
    "vor_dem_sprung_figur:abschiedPortDelacroixGesehen:port-delacroix-aussen.abschied_mama@portDelacroix.aussen": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:vorwurfStufenGesehen:port-delacroix-turnhalle.vorwurf_stufen@portDelacroix.aussen": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:notizbuchseiteFotografiert:silicon-bay-lobby.vitrine_foto@siliconBay.lobby": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:solKarteGegeben:summit-city-aussen.sol_nach_sieg@summitCity.aussen": (_AUFTRITT),
    "unter_den_fuessen_figur:victorKriseGesehen:summit-city-huette.victor_krise@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lernkarteEndspielkompass:summit-city-huette.kit_karte@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lernkarteTurmregel:summit-city-huette.haraldsen_karte@summitCity.huette": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:lebendschachBelohnt:weg-crossroads-pinewood.lebendschach_ende@wegCrossroadsPinewood.riesenbaeume": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:miraSteinGesehen:weg-delacroix-desert.mira_stein@wegDelacroixDesert.canyonpfad": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
    "unter_den_fuessen:neonRepariert:weg-desert-summit.earl_k@wegDesertSummit.diner": (
        "Earl repariert das Schild vor den Augen des Helden („Ein Klicken, ein Summen“); danach leuchtet "
        "es auch auf der Karte."
    ),
    "unter_den_fuessen_figur:linseGefunden:weg-ghost-capital.fund_linse@wegGhostCapital.waerterhaus": (
        _AUFTRITT
    ),
    "unter_den_fuessen_figur:weltschachtagErledigt:weg-ghost-capital.weltschachtag_abschluss@wegGhostCapital.seeufer": (  # noqa: E501 (Schlüssel)
        _AUFTRITT
    ),
}
