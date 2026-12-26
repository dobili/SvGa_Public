"""Angesehene Funde des Werkzeugs pipeline/abenteuer/ortstreue.py, jeder mit Grund.

Schlüssel: „Prüfung:Person:Datei.Knoten“ (Prüfungen ort, zeit, schwenk). Ein Eintrag sagt, warum die
Stelle passt, obwohl das Werkzeug sie meldet (anderer Ort gemeint, Rückblick, Questschritt hält die
Figur nach Regel 1 am Platz). Neue Funde erst beheben (Fassung mit ``amplatz``, ``ablauf``,
``tageszeit`` in Ink, ``fest_wenn`` im Ablauf), sonst hier mit Grund eintragen.
"""

_ORTSNEUTRAL = (
    "Tagesablauf mit Leben (16.12.2026): Die Zeile beschreibt nur die Person (Kleidung, Geste, ein Ding, "
    "das sie bei sich trägt) oder einen Gedanken des Helden, keinen Ort; sie stimmt an jedem Platz des "
    "Ablaufs."
)
GEPRUEFT: dict[str, str] = {
    "einstieg:botDavid:herausforderer-6.bot_david_erst": _ORTSNEUTRAL,
    "einstieg:botGuenter:herausforderer-6.bot_guenter_erst": _ORTSNEUTRAL,
    "einstieg:botHerrHartmann:herausforderer-6.bot_herr_hartmann_erst": _ORTSNEUTRAL,
    "einstieg:botIgor:herausforderer-6.bot_igor_erst": _ORTSNEUTRAL,
    "einstieg:botMiriam:herausforderer-6.bot_miriam_erst": _ORTSNEUTRAL,
    "einstieg:botWgmTanaka:herausforderer-8.bot_wgm_tanaka_erst": _ORTSNEUTRAL,
    "einstieg:botFiona:herausforderer-7.bot_fiona_erst": _ORTSNEUTRAL,
    "einstieg:botHerrKuehn:herausforderer-7.bot_herr_kuehn_erst": _ORTSNEUTRAL,
    "einstieg:botOle:herausforderer-9.bot_ole_erst": _ORTSNEUTRAL,
    "einstieg:botDefne:herausforderer-7.bot_defne_erst": _ORTSNEUTRAL,
    "einstieg:botFrauSommer:herausforderer-7.bot_frau_sommer_erst": _ORTSNEUTRAL,
    "einstieg:botJuna:herausforderer-7.bot_juna_erst": _ORTSNEUTRAL,
    "einstieg:botMelek:herausforderer-9.bot_melek_erst": _ORTSNEUTRAL,
    "einstieg:botAmaya:herausforderer-7.bot_amaya_erst": _ORTSNEUTRAL,
    "einstieg:botFrauProfReich:herausforderer-8.bot_frau_prof_reich_erst": _ORTSNEUTRAL,
    "einstieg:botHerrLorenz:herausforderer-7.bot_herr_lorenz_erst": _ORTSNEUTRAL,
    "einstieg:botGmNovak:herausforderer-8.bot_gm_novak_erst": _ORTSNEUTRAL,
    "einstieg:botGmOkoro:herausforderer-8.bot_gm_okoro_erst": _ORTSNEUTRAL,
    "einstieg:botImBecker:herausforderer-8.bot_im_becker_erst": _ORTSNEUTRAL,
    "einstieg:botImLindgren:herausforderer-8.bot_im_lindgren_erst": _ORTSNEUTRAL,
    "einstieg:botOpaWalter:herausforderer-10.bot_opa_walter_erst": _ORTSNEUTRAL,
    "einstieg:botDoktorFalk:herausforderer-8.bot_doktor_falk_erst": _ORTSNEUTRAL,
    "einstieg:botTrainerMaier:herausforderer-8.bot_trainer_maier_erst": _ORTSNEUTRAL,
    "einstieg:botBastian:herausforderer-9.bot_bastian_erst": _ORTSNEUTRAL,
    "einstieg:botBodo:herausforderer-spass.bot_bodo_erst": _ORTSNEUTRAL,
    "einstieg:botHerrYilmaz:herausforderer-9.bot_herr_yilmaz_erst": _ORTSNEUTRAL,
    "einstieg:botKiki:herausforderer-spass.bot_kiki_erst": _ORTSNEUTRAL,
    "einstieg:botOnkelOtto:herausforderer-spass.bot_onkel_otto_erst": _ORTSNEUTRAL,
    "einstieg:botTanteHilde:herausforderer-spass.bot_tante_hilde_erst": _ORTSNEUTRAL,
    "einstieg:botFmDuarte:herausforderer-10.bot_fm_duarte_erst": _ORTSNEUTRAL,
    "einstieg:botGmBerglund:herausforderer-10.bot_gm_berglund_erst": _ORTSNEUTRAL,
    "einstieg:botGmIvanova:herausforderer-10.bot_gm_ivanova_erst": _ORTSNEUTRAL,
    "einstieg:botImKraft:herausforderer-10.bot_im_kraft_erst": _ORTSNEUTRAL,
    "einstieg:botMats:herausforderer-10.bot_mats_erst": _ORTSNEUTRAL,
    "einstieg:botNora:herausforderer-9.bot_nora_erst": _ORTSNEUTRAL,
    "einstieg:botOmaIlse:herausforderer-9.bot_oma_ilse_erst": _ORTSNEUTRAL,
    "einstieg:botTarik:herausforderer-9.bot_tarik_erst": _ORTSNEUTRAL,
    "einstieg:botWimOkafor:herausforderer-10.bot_wim_okafor_erst": _ORTSNEUTRAL,
    "einstieg:brick:bullies.clique": _ORTSNEUTRAL,
    "einstieg:dante:bullies.clique": _ORTSNEUTRAL,
    "einstieg:jojo:bullies.clique": _ORTSNEUTRAL,
    "einstieg:sloane:bullies.clique": _ORTSNEUTRAL,
    "einstieg:trey:bullies.clique": _ORTSNEUTRAL,
    "einstieg:kip:bullies.kip_ansprechen": (
        "Tagesablauf mit Leben (16.12.2026): Kip, Trey und Sloane ziehen zusammen; mittags stehen "
        "alle drei am Café in der Innenstadt, abends am Brunnen vor der Arena, je auf Nachbarfeldern. "
        "Die Zeile beschreibt nur Kip und die beiden anderen, keinen Ort."
    ),
    "einstieg:rae:bullies.rae_nach_sieg_bully": _ORTSNEUTRAL,
    "schwenk:sam:maple-falls-clubraum.sam_partie_danach": (
        "Rückmeldung direkt nach der Partie gegen Sam (14.12.2026): Die Partie beginnt nur am Platz "
        "(sam_partie über den Einstieg sam, amplatz), die Rückmeldung folgt ohne Zeitsprung am selben Brett."
    ),
    "schwenk:okoro:desert-springs-antiquariat.kiste_keller": (
        "Mr. Okoro bleibt am Tresen, solange die Geschichte um Kiste sieben läuft (tagesablaeufe.json "
        "fest_wenn: epilogGesehen und nicht kisteSiebenFertig)"
    ),
    "schwenk:tomas:desert-springs-garage.mira_weil_ich_kann": (
        "Die Szene gibt es erst nach der Versöhnung; ab da hält ihn fest_wenn bis zur Nadel in der Garage."
    ),
    "schwenk:priya:ironwood-kantine.feier": (
        "Vor dem Kauf führt nur die Einladung hierher (mamaSpielt, nicht feierGesehen, nicht "
        "feierAbgelehnt); genau so lange hält fest_wenn sie in der Kantine (26.12.2026, um 18 Uhr angesehen)."
    ),
    "schwenk:hank:ironwood-kantine.hank_partie_danach": (
        "Rückmeldung direkt nach der Partie gegen Hank (14.12.2026): Die Partie beginnt nur am Platz "
        "(hank_partie über den Einstieg hank, amplatz), die Rückmeldung folgt ohne Zeitsprung "
        "am selben Tisch."
    ),
    "schwenk:turnierleiterin:capital-arena-aussen.arena_ankunft": (
        "Die Ankunft in der Halle liegt am Morgen nach der Hotelnacht (#uhr:morgen in ankunft_zu_fuss); "
        "die Turnierleiterin ist laut Tagesablauf von 6 bis 18 Uhr in der Halle (Spieltest 9.12.2026, "
        "streng-0175-akt4 Nr. 23)."
    ),
    "schwenk:kade:capital-arena-halle.vorrunde_geschafft": (
        "Die Vorrunde endet nach der Mittagspause (#uhr:mittag) und vor dem Halbfinale (#uhr:15); "
        "Kade sitzt laut Tagesablauf von 6 bis 18 Uhr an seinem Tisch in der Halle (Spieltest "
        "9.12.2026, streng-0175-akt4 Nr. 33)."
    ),
    "schwenk:kade:capital-arena-halle.halbfinale_angebot": (
        "Die Zeile kommt nur von 7 bis 18 Uhr (stunde in Ink); so lange sitzt Kade laut Tagesablauf an "
        "seinem Tisch in der Halle."
    ),
    "schwenk:juno:maple-falls-aussen.schultuer": (
        "Bis zum ersten Treffen hält fest_auf sie vor der Schule, zu jeder Stunde (D8, 22.12.2026)."
    ),
    "schwenk:juno:maple-falls-clubraum.victor_ambrose": (
        "Vom Clubbeitritt bis zum Aufbruch hält fest_auf sie im Clubraum, zu jeder Stunde (D8, 22.12.2026)."
    ),
    "schwenk:harlan:riverton-pavillon.slick_clubkampf": (
        "Der Schwenk gilt harlanPavillon, dem Zuschauer am Geländer (eigene Figur mit Bedingung, ohne "
        "Tagesablauf), nicht Harlan in der Bahnhofshalle."
    ),
    "schwenk:hector:maple-falls-diner.hector_sets_danach": (
        "Nach Hectors Tischset-Runde (Auftrag F, 5.12.2026): Der Knoten läuft direkt nach "
        "der Runde, die Hector im Diner stellt, die Uhr steht so lange, seine Pause "
        "(14 bis 16 Uhr) beginnt also nicht mitten darin."
    ),
    "schwenk:hector:maple-falls-diner.pacht_sets_danach": (
        "Nach der Runde „Die Pacht“ (5.12.2026): Der Knoten läuft direkt nach "
        "der Runde, die Hector im Diner stellt, die Uhr steht so lange, seine Pause "
        "(14 bis 16 Uhr) beginnt also nicht mitten darin."
    ),
    "schwenk:hector:maple-falls-diner.pacht_sets_geloest": (
        "Folgt auf pacht_sets_danach (Die Pacht, 5.12.2026), gleiche Lage: Hector im Diner, ohne Zeitsprung."
    ),
    # Ortstreue der Tätigkeit (13.12.2026, S1): carla_a (Fahrrad vor Junos Haus) erreicht nur die
    # Figur mapleFalls.carla (vor endeAkt1Gesehen), die am Haus neben dem Fahrrad steht. carlaSchule
    # (endeAkt1Gesehen) und carlaClub (nadelIronwood > 0) führt der Einstieg carla zu carla_c/carla_d.
    "taetigkeit:carlaSchule:maple-falls-aussen.carla_a": (
        "Unerreichbar: carlaSchule gibt es erst ab endeAkt1Gesehen, dann führt carla nach carla_c."
    ),
    "taetigkeit:carlaClub:maple-falls-aussen.carla_a": (
        "Unerreichbar: carlaClub gibt es erst ab nadelIronwood > 0, dann führt carla nach carla_d."
    ),
    "taetigkeit:skaterJo:maple-falls-park.skater_jo_unterwegs": (
        "Jo schraubt an der Achse seines eigenen Boards auf den Knien, kein Werkstattmöbel nötig; bis "
        "19.12.2026 zählte der feste Schulbus daneben als Fahrzeug (festesverkehrsmittel.py)."
    ),
}
