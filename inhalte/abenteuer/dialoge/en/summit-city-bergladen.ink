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
    The mountain shop smells of hemp and wax. Ropes hang from the ceiling, and on the wall are maps of every peak. #sprecher:erzaehler
    On the counter stand a tin can and a sign: “At Ward's cabin. Help yourselves. Stay honest.” #sprecher:erzaehler
    {not abschiedGesehen:
        A shop that trusts people. In my day it wouldn't have lasted a week. #sprecher:ambrose #stimmung:lacht
    }
- else:
    The tin can on the counter jingles. “Stay honest.” #sprecher:erzaehler
}
~ oeffneLaden("summitCity.bergladen")
-> END
