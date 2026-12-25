/**
 * Versionsnummern der App vergleichen („0.4.10“ ist neuer als „0.4.9“).
 *
 * Eigene Datei (24.12.2026): „Was ist neu“ (neuigkeiten.ts) und der Paketlader des Abenteuers
 * (abenteuer/paket/paketserver.ts) brauchen dasselbe, und dieser soll die Neuigkeiten nicht mitladen.
 * Abhängigkeiten: keine.
 */

/** Vergleicht Versionen Zahl für Zahl. Beispiel: („0.4.10“, „0.4.9“) → größer 0. */
export function vergleicheVersionen(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x?.length ?? 0, y?.length ?? 0); i++) {
    const unterschied = (x?.[i] ?? 0) - (y?.[i] ?? 0);
    if (unterschied !== 0) return unterschied;
  }
  return 0;
}
