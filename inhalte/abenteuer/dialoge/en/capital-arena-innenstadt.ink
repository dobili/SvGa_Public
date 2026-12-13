// Capital, Viertel Innenstadt (Runde 7 gebaut, Runde 6 spielbar): der Kreidespringer neben dem
// Rollgitter des stillgelegten U-Bahnhofs, Treffpunkt K5 der Kreidespringer (Dokument 15, 1.4 und
// 2.14).
//
// Einstiege wie in orte.json: kreide5 (Fund und Losungsrätsel), ubahn (Übergang hinunter; der
// Übergang prüft dieselbe Bedingung wie ubahnOffen, seit 12.12.2026 direkt in orte.json). Das Losungswort ist ein Zug: die Lösung des Rätsels neben der
// Kreidezeichnung (Runde capitalArena.kreideraetsel). kreideraetselBestanden setzt die Hülle (R42),
// die übrigen Variablen setzt diese Datei.

EXTERNAL beginneAufgaben(runde)
EXTERNAL gibFund(kennung)

VAR kreide5Gefunden = false
VAR kreideraetselBestanden = false
VAR ubahnOffen = false
VAR kreideTreffpunkte = 0
// Aus capital-arena-aussen.ink: Nach dem Abschied (Szene 109) spricht Ambrose nicht mehr
// (Story-Bibel Abschnitt 33, Frage 5; Entscheidung Q21-5). Hier nur gelesen.
VAR abschiedGesehen = false
// Kreidenacht erst nach dem Finale (Lektorat Akt 4, Frage 5); setzt die Hülle.
VAR ausgangCapitalArenaFinale = ""

=== kreide5 ===
{
- kreideraetselBestanden:
    The chalk knight points at the grate. You know the password now. #sprecher:erzaehler
    -> END
- kreide5Gefunden:
    -> kreide_raetsel
}
Next to the roll-down grate, someone has drawn a knight on the pavement in chalk, still fresh. Below it, a small position. #sprecher:erzaehler
~ kreide5Gefunden = true
~ kreideTreffpunkte = kreideTreffpunkte + 1
~ gibFund("kreide5")
{not abschiedGesehen:
    The knight jumps over the wall, not through the door. The Chalk Knights live down here. #sprecher:ambrose #stimmung:laechelt
}
-> kreide_raetsel

=== kreide_raetsel ===
Beneath the position it says: “Two birds, one stone. The move is the word.” #sprecher:erzaehler
A chalk arrow points at the grate in front of the stairs to the old subway station. #sprecher:erzaehler #schwenk:ubahn
+ [Solve the position]
    ~ beginneAufgaben("capitalArena.kreideraetsel")
    -> END
+ [Walk on]
    -> END

=== ubahn ===
~ ubahnOffen = kreideraetselBestanden and ausgangCapitalArenaFinale != "" and ausgangCapitalArenaFinale != "abgebrochen"
{kreideraetselBestanden and not ubahnOffen:
    You say the move through the grate. Someone laughs down below: “Correct.” #sprecher:erzaehler
    “But Chalk Night is after the championship. You'll be in then.” #sprecher:erzaehler
    -> END
}
{ubahnOffen:
    You say the move through the grate. A hand pulls the chain off, and the grate rolls up. #sprecher:erzaehler
    “Welcome to the Chalk Knights.” #sprecher:erzaehler
- else:
    The roll-down grate is shut, with chain and lock. From below you can hear clocks clicking. #sprecher:erzaehler
    Without the password you won't get in. #sprecher:erzaehler
}
-> END
