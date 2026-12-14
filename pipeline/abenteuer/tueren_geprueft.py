"""Geprüfte Ausnahmen der Prüfung B5 (tueren.py): Stelle → Grund. Regel: MENSCHLICHES_AUGE B5."""

# Schlüssel: „Karte Möbel x,y“ wie im Bericht. Der Grund sagt, warum die Tür ohne Auslöser genügt.
GEPRUEFT: dict[str, str] = {
    "mapleFalls.diner mf12InnentuerHolz 1,0": (
        "Küchentür hinter der Theke: Der Bereich dahinter ist für den Spieler nicht erreichbar "
        "(uebergangslauf-Test), tippen kann man sie nicht sinnvoll. Kulisse."
    ),
    "wegMapleCedar.landstrasse wg13HolztorOffenLinks 50,11": (
        "Offener Torflügel am Feldweg: Der Weg steht offen, es gibt nichts zu verschließen. Kulisse."
    ),
    "wegMapleCedar.landstrasse wg13HolztorOffenRechts 53,10": (
        "Offener Torflügel am Feldweg (Gegenstück zu OffenLinks): Kulisse, kein Hinweis nötig."
    ),
    "wegSummitCrossroads.geysirbecken sx7RangerTor 13,10": (
        "Torbogen mit Schild am Parkeingang (proportionen.py: kein Weidetor), Weg führt hindurch. Kulisse."
    ),
    "lockport.aussen ld8Stemmtor 28,12": (
        "Stemmtor der Schleuse, keine Tür: Seit Befund 41 (10.12.2026) ist der Steg darüber ein Weg "
        "ohne Auslöser; zu sehen gibt es die Tafel an der Schleuse. Kulisse."
    ),
    "cedarCreek.bibliothek mf12InnentuerHolzDurchgang 19,8": (
        "Schwingtür innerhalb der Bibliothek (S3, 13.12.2026): Sie geht beim Durchgehen auf und führt "
        "vom unteren Gang in den Raum mit der Kellertreppe; Tippen ist Hindurchgehen. Bisher zählte der "
        "Globus daneben, der steht seit dem Hinweis von S4 (Weg zur Tür frei) rechts der Treppe."
    ),
}
