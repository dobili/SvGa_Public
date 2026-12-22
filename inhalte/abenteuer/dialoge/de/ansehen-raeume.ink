// Dinge zum Ansehen in den neuen Innenräumen (Spieltest, Prüfung B6 „Anfassbares ohne Wirkung“,
// docs/spiel/MENSCHLICHES_AUGE.md): Nach der Raumdurchsicht vom 7.12.2026 stehen dort Kasse,
// Globus, Laptop, Briefkasten und Truhe, die ein Mensch antippt. Beim ersten Ansehen ein Satz
// (manchmal mit Ambrose, geflüstert), danach ein zweiter. Keine Quests, keine Belohnungen. Muster
// wie ansehen-cedar-creek.ink; Variablen „angesehen…“, weil Ink-Besuchszähler einen neuen Dialog
// nicht überleben. Einstiege wie in orte.json: cafe_kasse, hochhaus_globus, polizei_laptop_empfang,
// polizei_laptop_schreibtisch, post_briefkasten, turnhalle_truhe, villa_globus, waerterhaus_truhe.

VAR angesehenCafeKasse = false
VAR angesehenHochhausGlobus = false
VAR angesehenPolizeiLaptopEmpfang = false
VAR angesehenPolizeiLaptopSchreibtisch = false
VAR angesehenPostBriefkasten = false
VAR angesehenTurnhalleTruhe = false
VAR angesehenVillaGlobus = false
VAR angesehenWaerterhausTruhe = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
VAR tiefpunktGesehen = false
VAR ambroseSprichtWieder = false
VAR versoehnungGesehen = false

// ---------------------------------------------------------------- Capital Arena

=== cafe_kasse ===
{angesehenCafeKasse:
    Neben der Kasse steht ein Glas mit Trinkgeld. Jemand hat einen Bauern aus Holz hineingeworfen. #sprecher:erzaehler
- else:
    ~ angesehenCafeKasse = true
    Eine alte Registrierkasse mit Kurbel. Auf einem Zettel daneben steht: „Schachspieler zahlen nach der Partie.“ #sprecher:erzaehler
}
-> END

=== hochhaus_globus ===
{angesehenHochhausGlobus:
    Ein Fähnchen steckt mitten im Atlantik. Vielleicht ein Turnier auf einem Schiff. #sprecher:erzaehler
- else:
    ~ angesehenHochhausGlobus = true
    Auf dem Globus stecken winzige Fähnchen, eines neben dem anderen. Lauter Städte, in denen Turniere stattfanden. #sprecher:erzaehler
    {ambroseDa():
        So viele Reisen. Und alle für vierundsechzig Felder. #sprecher:ambrose #stimmung:froh
    }
}
-> END

=== polizei_laptop_empfang ===
{angesehenPolizeiLaptopEmpfang:
    Der Bildschirmschoner läuft weiter. Niemand traut sich, ihn auszuschalten. #sprecher:erzaehler
- else:
    ~ angesehenPolizeiLaptopEmpfang = true
    Auf dem Laptop am Empfang läuft ein Bildschirmschoner. Ein Pferdchen aus Holz hüpft über ein Brett. #sprecher:erzaehler
}
-> END

=== polizei_laptop_schreibtisch ===
{angesehenPolizeiLaptopSchreibtisch:
    Unter dem Laptop klemmt eine Liste mit Ergebnissen. Fast alle Partien gingen unentschieden aus. #sprecher:erzaehler
- else:
    ~ angesehenPolizeiLaptopSchreibtisch = true
    Ein zugeklappter Laptop mit einem Aufkleber. Darauf steht: „Schachclub der Polizei, seit 1962“. #sprecher:erzaehler
}
-> END

=== post_briefkasten ===
{angesehenPostBriefkasten:
    Aus dem Schlitz ragt halb eine Postkarte. Auf ihr steht nur ein einziger Zug. #sprecher:erzaehler
- else:
    ~ angesehenPostBriefkasten = true
    Ein Briefkasten mit schmalem Schlitz. Darüber klebt ein Zettel: „Fernschach bitte hier einwerfen.“ #sprecher:erzaehler
    {ambroseDa():
        Fernschach. Ein Zug pro Woche. #sprecher:ambrose #stimmung:laechelt
        Ich hätte Zeit dafür. #sprecher:ambrose #stimmung:laechelt
    }
}
-> END

// ---------------------------------------------------------------- Hochebene

=== turnhalle_truhe ===
{angesehenTurnhalleTruhe:
    Ganz unten in der Truhe liegt eine Schachfigur aus Holz. Dem König fehlt das Kreuz auf der Krone. #sprecher:erzaehler
- else:
    ~ angesehenTurnhalleTruhe = true
    Eine alte Holztruhe voller Springseile und Hütchen. Obenauf liegt ein einzelner Turnschuh. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Port Delacroix

=== villa_globus ===
{angesehenVillaGlobus:
    Der Mississippi ist besonders dick nachgezogen. Bis hinunter zum Golf. #sprecher:erzaehler
- else:
    ~ angesehenVillaGlobus = true
    Ein kleiner Globus auf einem Messingfuß. Jemand hat die Flüsse mit Tinte nachgezogen. #sprecher:erzaehler
}
-> END

// ---------------------------------------------------------------- Weg Ghost Town – Capital Arena

=== waerterhaus_truhe ===
{angesehenWaerterhausTruhe:
    Die Truhe ist verschlossen. Durch das Schlüsselloch riecht es nach Teer und Salz. #sprecher:erzaehler
- else:
    ~ angesehenWaerterhausTruhe = true
    Eine Seemannstruhe mit Messingecken. Auf dem Deckel ist ein Leuchtturm eingeschnitzt. #sprecher:erzaehler
}
-> END

// Ist Ambrose da und spricht? Nicht nach dem Abschied und nicht zwischen dem Vorwurf in Port Delacroix
// und seinem ersten Satz danach (regeln/abwesenheit.ts, ambroseSprichtJetzt; Prüfung ambrose-stille.cjs).
=== function ambroseDa() ===
~ return not abschiedGesehen and (not tiefpunktGesehen or ambroseSprichtWieder or versoehnungGesehen)
