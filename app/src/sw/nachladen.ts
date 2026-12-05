/**
 * Nachladen der Zusatzpakete beim Update: Frist für das install-Ereignis und die Frage, ob ein
 * Service Worker gerade abgelöst wird.
 *
 * Rolle im Gesamtbild: sw/sprachpakete.ts und sw/variantenengine.ts holen im install-Ereignis die
 * geänderten Dateien von Paketen nach, die schon auf dem Gerät lagen (Prüfbericht PWA,
 * 4.12.2026). Das install-Ereignis darf daran nicht ewig hängen: Bei schwachem Netz ist die neue
 * Fassung nach der Frist trotzdem installiert; was fehlt, sieht das activate-Ereignis und lässt
 * dann die alte Fassung des Pakets stehen. Solange die neue Fassung wartet, darf die alte beim
 * Aufräumen die schon nachgeladenen neuen Dateien nicht löschen (wirdAbgeloest).
 * Abhängigkeiten: keine.
 */

/** So lange wartet das install-Ereignis höchstens auf das Nachladen der Pakete. */
export const NACHLADEN_FRIST_MS = 60_000;

/**
 * Wartet auf die Arbeit, höchstens bis zur Frist.
 *
 * Eingaben: die Arbeit, die Frist in Millisekunden. Ausgabe: true, wenn die Arbeit rechtzeitig
 * fertig war; false nach Ablauf der Frist (die Arbeit läuft weiter, wird aber nicht abgewartet).
 * Ein Fehler der Arbeit kommt beim Aufrufer an.
 * Beispiel: Nachladen des englischen Pakets, 6 MB bei 1 MBit/s → false nach 60 Sekunden.
 */
export async function mitFrist(arbeit: Promise<unknown>, fristMs: number): Promise<boolean> {
  let zeitgeber: ReturnType<typeof setTimeout> | undefined;
  const ablauf = new Promise<false>((erfuellen) => {
    zeitgeber = setTimeout(() => erfuellen(false), fristMs);
  });
  try {
    return await Promise.race([arbeit.then(() => true as const), ablauf]);
  } finally {
    clearTimeout(zeitgeber);
  }
}

/** Der Teil der Registrierung, den wirdAbgeloest braucht (in Tests nachbildbar). */
export interface Fassungsstand {
  readonly installing: unknown;
  readonly waiting: unknown;
}

/**
 * Wird dieser Service Worker gerade von einer neueren Fassung abgelöst (sie installiert oder
 * wartet)?
 *
 * Warum: Die neue Fassung legt ihre Paketdateien schon beim Installieren in dieselben Speicher.
 * Räumte die alte jetzt nach ihrer eigenen Liste auf, löschte sie genau diese Dateien wieder.
 * Eingabe: die Registrierung (im Service Worker self.registration). Ausgabe: true, wenn eine
 * neuere Fassung installiert wird oder wartet.
 * Beispiel: Update geladen, Leser hat noch nicht getippt → true; nach dem Aktivieren → false.
 */
export function wirdAbgeloest(registrierung: Fassungsstand): boolean {
  return Boolean(registrierung.installing ?? registrierung.waiting);
}
