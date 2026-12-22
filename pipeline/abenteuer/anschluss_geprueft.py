"""Geprüfte Ausnahmen zu anschluss.py: (Bild, Nachbar, Art des Befunds) → Grund."""

PRELLBOCK = "der Pufferbalken steht oben und unten über die Schwellen hinaus, die Schienen treffen ihn"
GEPRUEFT: dict[tuple[str, str, str], str] = {
    ("cc8PrellbockQuer", "cc4Gleis", "versatz"): PRELLBOCK,
    ("cc4GleisRand", "cc8PrellbockQuerRechts", "versatz"): PRELLBOCK,
}
