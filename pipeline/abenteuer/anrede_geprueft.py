"""Geprüfte Ausnahmen der Prüfung G12 (anrede.py): Stelle → Grund. Regel: MENSCHLICHES_AUGE G12."""

# Schlüssel: „Sprecher→Angesprochener“ (Anrede) oder „Datei figur“ (Name) wie im Bericht.
GEPRUEFT: dict[str, str] = {
    "lin→held": (
        "Gewollter Wechsel: Dr. Lin siezt den Helden einmal, als sie ihm die Nadel gibt "
        "(silicon-bay-akademie:175, „Ich habe Sie nichts gelehrt. Sie mich.“); die folgende "
        "Erzählzeile deutet es selbst („Sie sagt ‚Sie‘. Zu dir.“)."
    ),
}
