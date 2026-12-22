// Das Web-App-Manifest der App an einer Stelle (Konzept Abschnitt 11).
//
// Rolle im Gesamtbild: vite.config.ts übergibt es an vite-plugin-pwa, das daraus
// dist/manifest.webmanifest schreibt. Die Android-Fassung (Trusted Web Activity, docs/ANDROID.md)
// leitet Name, Farben, Symbole, Start-Adresse und Ausrichtung aus denselben Werten ab
// (src/android/twabeschreibung.ts). Seit 3.12.2026 liegt das Manifest deshalb hier und nicht mehr
// mitten in der Build-Einstellung: Ändert sich eine Farbe oder ein Symbol, folgt die
// Android-Beschreibung beim nächsten Lauf von skripte/android.mjs von selbst.
// Seit 3.12.2026 abends gibt es zwei Manifeste: das der Buch-App und das der eigenen Spielseite
// Chessfare (Bau mit APP_FASSUNG=spiel, docs/spiel/CHESSFARE_WEB.md).

import type { Fassung } from "./fassung";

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

/** Ein Kurzweg: langer Druck auf das Symbol der installierten App (Android, Rechner). */
export interface ManifestKurzweg {
  name: string;
  url: string;
}

/** Kurzwege der Buch-App; das Ziel steht in app/spruenge.ts und tour/TourAngebot.tsx. */
const KURZWEGE: ManifestKurzweg[] = [
  { name: "Tagesaufgabe", url: "/app/#tagesaufgabe" },
  { name: "Spielen", url: "/app/#spielen" },
];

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
  categories: string[];
  shortcuts: ManifestKurzweg[];
}

/** Name des Spiels, wie er in der App steht (de.json „abenteuer.titel“). */
export const SPIELNAME = "Chessfare";

/** Symbole der Buch-App: der Springer. */
const BUCHSYMBOLE: ManifestSymbol[] = [
  { src: "/symbole/symbol-192.png", sizes: "192x192", type: "image/png" },
  { src: "/symbole/symbol-512.png", sizes: "512x512", type: "image/png" },
  {
    src: "/symbole/symbol-maskierbar-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "maskable",
  },
];

/**
 * Symbole der Spielseite: das Monogramm „C“ aus Ahorn- und Nussbaumfeldern mit goldenem Bauern
 * (Wahl des Autors 28.11.2026, Fassung „holz weich“); 192 ist aus 512 verkleinert.
 */
const SPIELSYMBOLE: ManifestSymbol[] = [
  { src: "/symbole/chessfare-192.png", sizes: "192x192", type: "image/png" },
  { src: "/symbole/chessfare-512.png", sizes: "512x512", type: "image/png" },
  {
    src: "/symbole/chessfare-maskierbar-512.png",
    sizes: "512x512",
    type: "image/png",
    purpose: "maskable",
  },
];

/** Name, Kurzname und Beschreibung je Art der Seite. */
function namen(
  beta: boolean,
  spiel: boolean,
): Pick<PwaManifest, "name" | "short_name" | "description"> {
  if (spiel) {
    return {
      name: beta ? `${SPIELNAME} (Beta)` : SPIELNAME,
      short_name: beta ? `${SPIELNAME} Beta` : SPIELNAME,
      // Neutral, ohne das Buch (Entscheidung des Autors 14.12.2026).
      description: "Chessfare, das Schach-Abenteuer",
    };
  }
  // Vorschau-Builds anderer Zweige (Cloudflare Workers Builds setzt WORKERS_CI_BRANCH) heißen
  // „Beta“, damit der Autor sie neben der richtigen App installieren und unterscheiden kann
  // (Wunsch des Autors, 07.11.2026: Entwicklerversion für das Schach-Abenteuer).
  return {
    name: beta ? "Schach von Grund auf (Beta)" : "Schach von Grund auf",
    short_name: beta ? "Schach Beta" : "Schach",
    description:
      "Schach verstehen, nicht nur spielen: Kurs, Tagesaufgabe, Training und Partien. Ohne Konto, ohne Werbung, auch offline.",
  };
}

/**
 * Das Manifest der App.
 *
 * Zweck: eine Quelle für das Web-App-Manifest und die Android-Beschreibung.
 * Warum: Zwei Abschriften derselben Werte laufen auseinander; so gibt es nur diese.
 * Eingaben: `beta`, ob ein Vorschau-Build eines anderen Zweigs als main entsteht; `fassung`, die
 * Standardfassung des Baus (APP_FASSUNG, pwa/fassung.ts), „spiel“ für die Spielseite Chessfare.
 * Ausgabe: das Manifest als Objekt.
 * Beispiel: `pwaManifest(false).name` ist „Schach von Grund auf“, `pwaManifest(true).short_name`
 * ist „Schach Beta“, `pwaManifest(true, "spiel").name` ist „Chessfare (Beta)“.
 * Sonderfälle: Die Kennung bleibt „/“, obwohl die App unter /app/ liegt, damit bestehende
 * Installationen dieselbe App bleiben (Entscheidung 15.10.2026); die Spielseite hat ihre eigene
 * Adresse und ist damit ohnehin eine eigene App. Die Fassung „buch“ hat das Manifest der App.
 */
export function pwaManifest(beta: boolean, fassung: Fassung = "voll"): PwaManifest {
  const spiel = fassung === "spiel";
  return {
    id: "/",
    ...namen(beta, spiel),
    lang: "de",
    start_url: "/app/",
    scope: "/",
    display: "standalone",
    // DS57 (0.2.131): Die App folgt der Drehung des Geräts. „portrait“ sperrte die
    // installierte Android-App im Hochformat, obwohl es seit DS2 ein Querformat gibt.
    orientation: "any",
    // Navy und Creme passen auch zum Chessfare-Symbol; die Farben gelten für beide Seiten.
    theme_color: NAVY,
    background_color: CREME,
    icons: spiel ? SPIELSYMBOLE : BUCHSYMBOLE,
    categories: spiel ? ["games"] : ["education", "games"],
    shortcuts: spiel ? [] : KURZWEGE,
  };
}
