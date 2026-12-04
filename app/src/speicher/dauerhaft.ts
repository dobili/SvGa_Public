/**
 * Die Bitte an den Browser um dauerhaften Speicher (Konzept 9.4, V8).
 *
 * Rolle im Gesamtbild: Teil des Speichers (speicher.ts), ausgelagert am 4.12.2026, damit
 * speicher.ts unter 400 Zeilen bleibt. Das Ergebnis meldet `melde` an den Speicherzustand.
 * Abhängigkeiten: keine.
 */

/**
 * Bittet den Browser, die Daten nicht bei Speichermangel zu löschen.
 *
 * Warum: Ohne diese Bitte darf vor allem Safari die Daten einer Web-App nach Wochen ohne Nutzung
 * entfernen (Konzept 9.4). Ausgabe: true (gewährt), false (abgelehnt), null (nicht möglich).
 * Sonderfall: Chrome entscheidet ohne Rückfrage nach Nutzung und Installation.
 */
export async function bitteUmDauerhaftenSpeicher(
  melde: (dauerhaft: boolean) => void,
): Promise<boolean | null> {
  if (typeof navigator === "undefined" || typeof navigator.storage?.persist !== "function") {
    return null;
  }
  try {
    const gewaehrt = await navigator.storage.persist();
    melde(gewaehrt);
    return gewaehrt;
  } catch (fehler) {
    console.warn("Bitte um dauerhaften Speicher fehlgeschlagen:", fehler);
    return null;
  }
}

/**
 * Bittet bei jedem Start um dauerhaften Speicher, solange der Browser ihn nicht gewährt hat.
 *
 * Warum (V8): Bis 0.2.129 fragte die App nur beim allerersten Start. Lehnte der Browser damals
 * ab (etwa weil die App noch nicht installiert war), blieb es dabei. Chrome und Safari entscheiden
 * nach Nutzung und Installation; eine spätere Bitte hat also oft Erfolg.
 * Ausgabe: true (dauerhaft), false (abgelehnt), null (nicht möglich). Steht auch im Zustand
 * („dauerhaft“), damit die Anzeige in den Einstellungen sich erneuert.
 * Beispiel: App inzwischen auf dem Home-Bildschirm → persisted() false, persist() true.
 * Sonderfall: Ist der Speicher schon dauerhaft, fragt die App nicht noch einmal.
 */
export async function sichereDauerhaftenSpeicher(
  melde: (dauerhaft: boolean) => void,
): Promise<boolean | null> {
  if (typeof navigator === "undefined" || typeof navigator.storage?.persisted !== "function") {
    return bitteUmDauerhaftenSpeicher(melde);
  }
  try {
    if (await navigator.storage.persisted()) {
      melde(true);
      return true;
    }
  } catch (fehler) {
    console.warn("Dauerhafter Speicher nicht abfragbar:", fehler);
  }
  return bitteUmDauerhaftenSpeicher(melde);
}
