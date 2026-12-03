// Das Web-App-Manifest der App an einer Stelle (Konzept Abschnitt 11).
//
// Rolle im Gesamtbild: vite.config.ts übergibt es an vite-plugin-pwa, das daraus
// dist/manifest.webmanifest schreibt. Die Android-Fassung (Trusted Web Activity, docs/ANDROID.md)
// leitet Name, Farben, Symbole, Start-Adresse und Ausrichtung aus denselben Werten ab
// (src/android/twabeschreibung.ts). Seit 3.12.2026 liegt das Manifest deshalb hier und nicht mehr
// mitten in der Build-Einstellung: Ändert sich eine Farbe oder ein Symbol, folgt die
// Android-Beschreibung beim nächsten Lauf von skripte/android.mjs von selbst.

/** Dunkelblau aus dem Buch für Statusleiste und Titelzeile (Konzept Abschnitt 10.3). */
export const NAVY = "#16253D";
/** Cremeweiß aus dem Buch für den Startbildschirm (Konzept Abschnitt 10.3). */
export const CREME = "#F5F0E6";

/** Ein Symbol des Manifests, wie es das Web-App-Manifest beschreibt. */
export interface ManifestSymbol {
  src: string;
  sizes: string;
  type: string;
  purpose?: "any" | "maskable" | "monochrome";
}

/** Die Felder des Manifests, die die App setzt. */
export interface PwaManifest {
  id: string;
  name: string;
  short_name: string;
  description: string;
  lang: string;
  start_url: string;
  scope: string;
  display: "standalone";
  orientation: "any";
  theme_color: string;
  background_color: string;
  icons: ManifestSymbol[];
}

/**
 * Das Manifest der App.
 *
 * Zweck: eine Quelle für das Web-App-Manifest und die Android-Beschreibung.
 * Warum: Zwei Abschriften derselben Werte laufen auseinander; so gibt es nur diese.
 * Eingabe: `beta`, ob ein Vorschau-Build eines anderen Zweigs als main entsteht.
 * Ausgabe: das Manifest als Objekt.
 * Beispiel: `pwaManifest(false).name` ist „Schach von Grund auf“, `pwaManifest(true).short_name`
 * ist „Schach Beta“.
 * Sonderfälle: Die Kennung bleibt „/“, obwohl die App unter /app/ liegt, damit bestehende
 * Installationen dieselbe App bleiben (Entscheidung 15.10.2026).
 */
export function pwaManifest(beta: boolean): PwaManifest {
  return {
    id: "/",
    // Vorschau-Builds anderer Zweige (Cloudflare Workers Builds setzt WORKERS_CI_BRANCH) heißen
    // „Beta“, damit der Autor sie neben der richtigen App installieren und unterscheiden kann
    // (Wunsch des Autors, 07.11.2026: Entwicklerversion für das Schach-Abenteuer).
    name: beta ? "Schach von Grund auf (Beta)" : "Schach von Grund auf",
    short_name: beta ? "Schach Beta" : "Schach",
    description: "Die App zum Buch „Schach von Grund auf“",
    lang: "de",
    start_url: "/app/",
    scope: "/",
    display: "standalone",
    // DS57 (0.2.131): Die App folgt der Drehung des Geräts. „portrait“ sperrte die
    // installierte Android-App im Hochformat, obwohl es seit DS2 ein Querformat gibt.
    orientation: "any",
    theme_color: NAVY,
    background_color: CREME,
    icons: [
      { src: "/symbole/symbol-192.png", sizes: "192x192", type: "image/png" },
      { src: "/symbole/symbol-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/symbole/symbol-maskierbar-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
