// Bausteine nur für das Dashboard: nicht in den Offline-Speicher der Leser (20.12.2026).
//
// Rolle im Gesamtbild: Das Wiki im Dashboard (src/admin/Diagramm.tsx) zeichnet Mermaid-Diagramme
// und lädt mermaid dafür erst bei Bedarf nach. Rollup legt diese Bausteine wie alle anderen unter
// assets/ ab, und der Service Worker würde sie sonst mit der App installieren (mehrere MB, die
// kein Leser braucht). Dieses Vite-Plugin bestimmt nach dem Bündeln alle JavaScript-Bausteine, die
// von keinem Einstieg außer dem Dashboard erreichbar sind (statische und dynamische Importe), und
// legt ihre Namen in eine Menge, die vite.config.ts in `manifestTransforms` herausfiltert. Dazu
// schreibt es die Liste nach admin/bausteine.json, damit skripte/pruefe-groesse.mjs sie wie den
// Ordner admin/ als „nicht in der Liste“ zählt.
// Warum über die Erreichbarkeit statt über Namen: mermaid zieht viele Bausteine (d3, dagre,
// Diagrammarten) nach, deren Namen Rollup vergibt. Was ein Leser-Einstieg erreichen kann, bleibt
// im Offline-Speicher, auch wenn das Dashboard es ebenfalls nutzt.
// Abhängigkeiten: Vite (Plugin-Schnittstelle).
import type { Plugin } from "vite";

/** Name des Einstiegs, dessen Bausteine nicht zur Installation gehören (vite.config.ts, SEITEN). */
export const ADMIN_EINSTIEG = "admin";
/** Liste der ausgenommenen Bausteine im Bau, gelesen von skripte/pruefe-groesse.mjs. */
export const ADMIN_LISTE = "admin/bausteine.json";

/** Ein Baustein, wie die Rechnung ihn braucht. */
export interface Bausteinknoten {
  readonly datei: string;
  /** Name des Einstiegs (Schlüssel in rollupOptions.input), sonst null. */
  readonly einstieg: string | null;
  /** Statisch und dynamisch importierte Bausteine (Dateinamen). */
  readonly importe: readonly string[];
}

/**
 * Bausteine, die nur vom Dashboard aus erreichbar sind.
 * Beispiel: Einstiege „index“ → a.js und „admin“ → b.js → mermaid.js; Ergebnis {b.js, mermaid.js}.
 * Sonderfall: Ein Baustein, den beide erreichen, gehört den Lesern und fehlt im Ergebnis.
 */
export function nurVomDashboard(bausteine: readonly Bausteinknoten[]): Set<string> {
  const je = new Map(bausteine.map((b) => [b.datei, b]));
  const erreicht = new Set<string>();
  const offen = bausteine
    .filter((b) => b.einstieg !== null && b.einstieg !== ADMIN_EINSTIEG)
    .map((b) => b.datei);
  while (offen.length > 0) {
    const datei = offen.pop() as string;
    if (erreicht.has(datei)) continue;
    erreicht.add(datei);
    offen.push(...(je.get(datei)?.importe ?? []));
  }
  return new Set(bausteine.map((b) => b.datei).filter((d) => !erreicht.has(d)));
}

/**
 * Vite-Plugin: füllt `ausgenommen` nach dem Bündeln und schreibt admin/bausteine.json.
 * Die Menge gehört vite.config.ts, das sie danach an den Service Worker weitergibt.
 */
export function adminbausteine(ausgenommen: Set<string>): Plugin {
  return {
    name: "adminbausteine",
    apply: "build",
    generateBundle(_optionen, buendel) {
      const knoten: Bausteinknoten[] = [];
      for (const teil of Object.values(buendel)) {
        if (teil.type !== "chunk") continue;
        knoten.push({
          datei: teil.fileName,
          einstieg: teil.isEntry ? teil.name : null,
          importe: [...teil.imports, ...teil.dynamicImports],
        });
      }
      ausgenommen.clear();
      for (const datei of nurVomDashboard(knoten)) ausgenommen.add(datei);
      this.emitFile({
        type: "asset",
        fileName: ADMIN_LISTE,
        source: JSON.stringify([...ausgenommen].sort(), null, 1),
      });
    },
  };
}
