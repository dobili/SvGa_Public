"""Fundstellen ohne Brettbeispiel, je Datei und Knoten mit Grund (zu ``brettbeispiel.py``).

Warum eigene Datei: Die Liste ist Inhalt, keine Logik, und wächst mit dem Spiel. Gründe:
- „Partie läuft“: Das echte Brett der Partie steht da; ein zweites Brett verdeckte es.
- „Rätsel folgt“: Ein Brett verriete die Lösung der Runde, die gleich beginnt.
- „Vergleich“: Der Begriff ist ein Bild im Alltag (Gabel beim Fischen, Turm hinter der Lore).
- „Zufallszeile“: Eine Zeile mit Wechseltexten ({~a|b}); die Marke gälte für alle Fassungen.
  Das Beispiel steht dort, wo die Figur das Konzept zum ersten Mal erklärt.
- „kein Erklären“: Der Begriff fällt nebenbei (Name, Ratschlag, Erzählung).
Stand 22.11.2026 (Bestandsaufnahme mittel-3).
"""

PARTIE = "Partie läuft: Das echte Brett steht da"
RAETSEL = "Rätsel folgt: Ein Brett verriete die Lösung"
VERGLEICH = "Vergleich im Alltag, keine Erklärung am Brett"
ZUFALL = "Zufallszeile; das Beispiel steht bei der ersten Erklärung"
NEBENBEI = "kein Erklären: Der Begriff fällt nebenbei"
VARIANTE = "Spielvariante mit eigenen Figuren, die der Figurensatz nicht hat"
# Herausforderer (Bots der Schach-App, docs/spiel/33_Botbegegnungen.md, 1.12.2026).
BOT_RAT = NEBENBEI + " (Ambroses Rat vor der Herausforderung, die Partie folgt)"
BOT_ERST = NEBENBEI + " (der Bot erzählt beim ersten Treffen von seinem Schach)"
BOT_NACHHER = NEBENBEI + " (Rückblick nach der Partie)"

OHNE: dict[tuple[str, str], str] = {
    ("capital-arena-halle.ink", "halbfinale_turm"): PARTIE,
    ("capital-arena-halle.ink", "finale_lauf"): NEBENBEI + " (Mama nach dem Finale)",
    ("capital-arena-halle.ink", "marcus"): NEBENBEI + " (Marcus stellt sich vor)",
    ("capital-arena-halle.ink", "pause_nach_runde2"): NEBENBEI + " (Rückblick auf Partien)",
    ("capital-arena-halle.ink", "vor_dem_finale_mama"): NEBENBEI + " (Ratschlag vor dem Finale)",
    ("capital-arena-halle.ink", "vorrunde_naechste"): NEBENBEI + " (Erzähler stellt Gegner vor)",
    ("cedar-creek-bibliothek.ink", "clubkampf_bauer"): PARTIE,
    ("cedar-creek-bibliothek.ink", "mae_alltag"): ZUFALL,
    ("cedar-creek-bibliothek.ink", "sam_clubkampf"): NEBENBEI + " (Sam über den Roboter)",
    ("cedar-creek-waschsalon.ink", "boateng_alltag"): ZUFALL,
    ("crossroads-aussen.ink", "rosie"): VERGLEICH + " (scharf wie ein Doppelangriff)",
    ("crossroads-raststaette.ink", "tisch_nach_partie"): NEBENBEI + " (Rat nach der Partie)",
    ("crossroads-raststaette.ink", "varianten_tisch"): NEBENBEI + " (Erzähler am Variantentisch)",
    ("desert-springs-antiquariat.ink", "okoro_kiste"): RAETSEL + " (Siegelstellung)",
    # Selbsteinschätzung (8.12.2026): Ambrose bespricht die Aufgabe, die eben auf dem Brett der
    # Probe stand; nach einem Fehlversuch zeigte die Runde die Lösung schon mit Pfeilen.
    ("maple-falls-dachboden.ink", "probe_matt_danach"): "Rückblick auf die Aufgabe der Probe am Brett",
    ("maple-falls-dachboden.ink", "probe_grundreihe_danach"): "Rückblick auf die Aufgabe der Probe am Brett",
    ("maple-falls-dachboden.ink", "probe_schwer_danach"): "Rückblick auf die Aufgabe der Probe am Brett",
    ("desert-springs-garage.ink", "clubkampf_sturm"): PARTIE,
    ("desert-springs-garage.ink", "mira_erinnerung"): "Erinnerung mit eigenem Bild (#bild:stellung18)",
    ("desert-springs-garage.ink", "mira_nach_erinnerung"): PARTIE,
    ("ghost-town-saloon.ink", "victor_aufstellen"): "Die Fernpartie wird gleich am echten Brett nachgespielt",
    ("goldmine.ink", "lore"): VERGLEICH + " (Turm hinter der Lore)",
    ("herausforderer-1.ink", "bot_tom_rat"): BOT_RAT,
    ("herausforderer-1.ink", "bot_oma_erna_erst"): BOT_ERST,
    ("herausforderer-1.ink", "bot_oma_erna_rat"): BOT_RAT,
    ("herausforderer-1.ink", "bot_oma_erna_nachher"): BOT_NACHHER,
    # Nachsätze und Ansagen der Herausforderer (Spieltest 8.12.2026): Rückblick, keine Erklärung.
    ("herausforderer-1.ink", "bot_onkel_bernd_erst"): BOT_ERST,
    ("herausforderer-3.ink", "bot_lina_nachher"): BOT_NACHHER,
    ("herausforderer-5.ink", "bot_johanna_nachher"): BOT_NACHHER,
    ("herausforderer-6.ink", "bot_igor_nachher"): BOT_NACHHER,
    ("herausforderer-6.ink", "bot_miriam_nachher"): BOT_NACHHER,
    ("herausforderer-7.ink", "bot_frau_sommer_nachher"): BOT_NACHHER,
    ("herausforderer-1.ink", "bot_luis_rat"): BOT_RAT,
    ("herausforderer-1.ink", "bot_frau_schulz_rat"): BOT_RAT,
    ("herausforderer-1.ink", "bot_lotte_rat"): BOT_RAT,
    ("herausforderer-2.ink", "bot_henry_rat"): BOT_RAT,
    ("herausforderer-2.ink", "bot_derya_erst"): BOT_ERST,
    ("herausforderer-2.ink", "bot_derya_rat"): BOT_RAT,
    ("herausforderer-2.ink", "bot_derya_nachher"): BOT_NACHHER,
    ("herausforderer-2.ink", "bot_felix_erst"): BOT_ERST,
    ("herausforderer-2.ink", "bot_ronja_rat"): BOT_RAT,
    ("herausforderer-3.ink", "bot_herr_krause_erst"): BOT_ERST,
    ("herausforderer-3.ink", "bot_lina_erst"): BOT_ERST,
    ("herausforderer-3.ink", "bot_lina_rat"): BOT_RAT,
    ("herausforderer-3.ink", "bot_pia_erst"): BOT_ERST,
    ("herausforderer-3.ink", "bot_yusuf_erst"): BOT_ERST,
    ("herausforderer-6.ink", "bot_herr_vogel_rat"): BOT_RAT,
    ("herausforderer-6.ink", "bot_miriam_erst"): BOT_ERST,
    ("herausforderer-6.ink", "bot_miriam_wieder"): VERGLEICH + " (Köder beim Angeln, Einladung zur Partie)",
    ("herausforderer-7.ink", "bot_elias_nachher"): BOT_NACHHER,
    ("herausforderer-7.ink", "bot_frau_sommer_erst"): BOT_ERST,
    ("herausforderer-7.ink", "bot_frau_sommer_rat"): BOT_RAT,
    # Bot-Welle 8 (Gruppe 10, 2.12.2026)
    ("herausforderer-10.ink", "bot_gm_ivanova_rat"): BOT_RAT,
    ("herausforderer-10.ink", "bot_wim_okafor_rat"): BOT_RAT,
    # Bot-Wellen 6 und 7 (Gruppen 8 und 9, 2.12.2026).
    ("herausforderer-8.ink", "bot_trainer_maier_rat"): BOT_RAT,
    ("herausforderer-8.ink", "bot_frau_prof_reich_erst"): BOT_ERST,
    ("herausforderer-9.ink", "bot_tarik_rat"): BOT_RAT,
    ("herausforderer-9.ink", "bot_ole_rat"): VERGLEICH + " (Ruderer im Wettrennen)",
    # Bot-Wellen 2 und 3 (Gruppen 4 und 5, 2.12.2026)
    ("herausforderer-4.ink", "bot_leyla_erst"): BOT_ERST,
    ("herausforderer-4.ink", "bot_leyla_rat"): BOT_RAT,
    ("herausforderer-4.ink", "bot_leyla_nachher"): BOT_NACHHER,
    ("herausforderer-5.ink", "bot_johanna_rat"): BOT_RAT,
    ("hochebene.ink", "kira_alltag"): ZUFALL,
    ("hochebene.ink", "kira_regel"): VARIANTE + " (Falke und Bison)",
    ("summit-city-aussen.ink", "drachenfest_angebot"): VARIANTE + " (Drache; die Partie folgt gleich)",
    ("ironwood-kantine.ink", "big_joe_alltag"): ZUFALL,
    ("ironwood-kantine.ink", "big_joe_clubkampf"): NEBENBEI + " (Zuruf im Clubkampf)",
    ("ironwood-kantine.ink", "big_joe_nach_sieg"): NEBENBEI + " (Rückblick)",
    ("ironwood-kantine.ink", "big_joe_reihe_offen"): NEBENBEI + " (stellt Hank und Priya vor)",
    ("ironwood-kantine.ink", "clubkampf_stimmt_es"): PARTIE,
    ("ironwood-kantine.ink", "hank_reihe"): RAETSEL + " (Fesselungen)",
    ("ironwood-kantine.ink", "hank_reihe_danach"): NEBENBEI + " (nach der Runde)",
    ("ironwood-kantine.ink", "mama_alltag"): ZUFALL,
    ("ironwood-kantine.ink", "priya"): ZUFALL + " (Spieß bei Big Joe gezeigt)",
    ("ironwood-kantine.ink", "priya_reihe"): RAETSEL + " (Spieße)",
    ("ironwood-kantine.ink", "priya_reihe_danach"): NEBENBEI + " (nach der Runde)",
    ("ironwood-museum.ink", "postsack"): RAETSEL + " (Siegelstellung als #bild)",
    ("ironwood-museum.ink", "saecke_beginn"): RAETSEL
    + " (Die übrigen Säcke: Fesselung nur als Rückblick, der Spieß steht eine Zeile davor am Brett)",
    ("kuerbishof.ink", "kuerbiswaage"): VERGLEICH + " (Bauer kurz vor der Umwandlung)",
    ("lockport-aussen.ink", "kai_auswahl"): VERGLEICH + " (beim Angeln)",
    ("maple-falls-aussen.ink", "lily_alltag"): ZUFALL,
    # Selbsteinschätzung (7.12.2026): Ambrose fragt nur, ob {held} die Regel kennt.
    ("maple-falls-dachboden.ink", "ambrose_fragt"): NEBENBEI + " (Frage nach den Regeln, keine Erklärung)",
    ("maple-falls-dachboden.ink", "fragen_kenner"): NEBENBEI
    + " (Prüffrage nach dem Bauern; bei falscher Antwort folgt die Erklärung am Brett)",
    ("maple-falls-dachboden.ink", "frage_rochade"): NEBENBEI
    + " (Frage; bei falscher Antwort folgt die Erklärung am Brett)",
    ("maple-falls-dachboden.ink", "frage_en_passant"): NEBENBEI
    + " (Frage; bei falscher Antwort folgt die Erklärung am Brett)",
    ("maple-falls-park.ink", "bibliothekar_brief"): NEBENBEI + " (Ambrose liest einen Brief)",
    ("maple-falls-wohnzimmer.ink", "mutter_alltag"): ZUFALL,
    ("port-delacroix-musikhaus.ink", "blaeser_alltag"): ZUFALL,
    (
        "port-delacroix-musikhaus.ink",
        "blaeser_regel",
    ): "Rochade in Schach960: Grundreihe ist gezeigt, die Rochade folgt im Spiel",
    ("port-delacroix-musikhaus.ink", "blaeser_set1"): RAETSEL + " (Set folgt mit eigener Grundreihe)",
    ("port-delacroix-musikhaus.ink", "set1_danach"): NEBENBEI,
    ("port-delacroix-musikhaus.ink", "set2_danach"): NEBENBEI,
    ("port-delacroix-musikhaus.ink", "set3_danach"): NEBENBEI,
    ("port-delacroix-turnhalle.ink", "odile_nach_partie"): NEBENBEI + " (Rückblick)",
    ("riverton-pavillon.ink", "ray_mulde"): VERGLEICH + " (zwei Briefe; Gabel im Pavillon gezeigt)",
    ("summit-city-aussen.ink", "drachenfest_regel"): VARIANTE + " (Drache)",
    ("summit-city-bergstation.ink", "victor_gabel"): PARTIE,
    (
        "summit-city-huette.ink",
        "haraldsen_karte",
    ): "Partiekarte; Turm hinter dem Freibauern zeigt Haraldsen in seiner Reihe",
    (
        "summit-city-huette.ink",
        "kit_karte",
    ): "Partiekarte mit Aufzählung; Quadrat und Opposition sind gezeigt",
    ("summit-city-huette.ink", "kit_reihe"): "Aufzählung nach dem Quadrat; Opposition zeigt Ward",
    ("summit-city-huette.ink", "victor_krise"): PARTIE,
    ("weg-cedar-riverton.ink", "tafel"): RAETSEL + " (Tafel mit drei Diagrammen)",
    ("weg-delacroix-desert.ink", "holloway"): VERGLEICH + " (Wanderin am Wasserrohr, kein Brett)",
    ("weg-ghost-capital.ink", "odette_danach"): ZUFALL,
    ("weg-ghost-capital.ink", "odette_erstes"): NEBENBEI + " (Gambit heißt ihr Wohnmobil)",
    ("weg-ghost-capital.ink", "weltschachtag_danach"): ZUFALL,
    ("weg-maple-cedar.ink", "ereignis_flohmarkt"): NEBENBEI + " (Wohnmobil Gambit)",
    ("weg-maple-cedar.ink", "flohmarkt_angebot"): RAETSEL + " (Matt in einem Zug)",
    ("weg-maple-cedar.ink", "flohmarkt_rueckmeldung"): NEBENBEI + " (nach dem Rätsel)",
    ("weg-riverton-ironwood.ink", "kreidespringer_geloest"): "Das Rätsel ist eben gelöst, sein Brett war da",
    ("bayou.ink", "theron_regel"): (
        "Spielvariante Nebelschach: Die Partie mit Nebel folgt gleich; "
        "ein Brett ohne Nebel zeigte die Regel nicht"
    ),
    ("bullies.ink", "rae_ansprechen"): NEBENBEI + " (Rae spottet über die Rochade, keine Erklärung)",
    ("bullies.ink", "brick_wieder"): ZUFALL + " (Brick spottet über die Rochade)",
    ("weg-crossroads-pinewood.ink", "lebendschach_matt"): NEBENBEI
    + " (Szenenbilder zeigen die Mattstellung auf der Lichtung, 14.12.2026)",
    ("pinewood-camp-aussen.ink", "tandem_danach"): NEBENBEI + " (Patt auf einem der Tandembretter)",
    ("weg-summit-crossroads.ink", "bell_regel_erstmals"): VARIANTE
    + " (Atomschach; Zählen zeigt Ambrose in der Wüste)",
    # Pflichtpartien der Rätselsteller (14.12.2026): Vorgespräch und Rückblick auf die eigene Partie.
    ("clubpartien.ink", "haraldsen_partie_danach"): BOT_NACHHER,
    ("desert-springs-garage.ink", "dot_partie"): NEBENBEI + " (Dot kündigt ihren Lieblingstrick an)",
    ("summit-city-huette.ink", "kit_partie"): NEBENBEI + " (Kit kündigt ihr Endspiel an)",
    # Trost nach verlorenem Clubkampf (24.12.2026): eine Merkfrage für die nächste Partie, keine Erklärung.
    ("silicon-bay-akademie.ink", "lin_nach_niederlage"): NEBENBEI + " (Merkfrage vor der nächsten Partie)",
    ("summit-city-huette.ink", "ward_nach_niederlage"): NEBENBEI + " (Merkfrage vor der nächsten Partie)",
}
