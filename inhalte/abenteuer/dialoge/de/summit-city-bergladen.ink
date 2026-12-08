// Ort: Bergladen in Summit City (Akt 4): Seile, Wanderkarten, Seilbahnkarten. Der Laden gehört
// Haraldsen (Story-Bibel Abschnitt 31, Weltbeschreibung 5.10); er sitzt meist in Wards Hütte,
// deshalb bedient man sich selbst. Einstieg wie in orte.json: theke.
// Laden summitCity.bergladen (laeden.json): Zweite Chance, Flüstern, Endspielkompass, Seilbahnkarte.

EXTERNAL oeffneLaden(kennung)

VAR bergladenGesehen = false
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false

=== theke ===
{not bergladenGesehen:
    ~ bergladenGesehen = true
    Im Bergladen riecht es nach Hanf und Wachs. Seile hängen von der Decke, an der Wand Karten von jedem Gipfel. #sprecher:erzaehler
    // Spieltest Akt 4 (Bündel B, 8.12.2026): Hinter der Theke steht die Aushilfe (Statist ladenhilfe);
    // das Schild sagte „Bedient euch“, als wäre niemand da.
    Auf der Theke steht ein Schild: „Bin in Wards Hütte. Die Aushilfe kassiert. Ehrlich bleiben.“ #sprecher:erzaehler
    {not abschiedGesehen:
        Der Besitzer spielt lieber Schach, als zu verkaufen. Ein Mann nach meinem Herzen. #sprecher:ambrose #stimmung:lacht
    }
- else:
    Die Aushilfe hinter der Theke nickt dir zu. Auf dem Schild: „Ehrlich bleiben.“ #sprecher:erzaehler
}
~ oeffneLaden("summitCity.bergladen")
-> END
