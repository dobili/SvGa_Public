/**
 * Einstellungen für den Spieler-Durchlauf des Schach-Abenteuers (tests/durchlauf): ein eigener
 * Lauf außerhalb der gewöhnlichen Oberflächentests und außerhalb von CI.
 *
 * Warum: Der Durchlauf spielt das ganze Spiel mit den Eingaben eines Spielers und dauert Stunden;
 * er misst die Spielzeit je Akt (Wunsch des Autors, 18.11.2026). Er läuft in Etappen: Der
 * Browser behält sein Profil (DURCHLAUF_ORDNER/profil-<format>), der nächste Lauf spielt dort
 * weiter, wo der letzte aufgehört hat.
 * Aufruf (vorher `npm run build`):
 *   DURCHLAUF_ORDNER=/tmp/durchlauf DURCHLAUF_MINUTEN=60 CHROMIUM_PFAD=… \
 *     npx playwright test --config playwright.durchlauf.config.ts
 * Weitere Angaben: DURCHLAUF_FORMAT=hoch|quer (Vorgabe hoch), DURCHLAUF_EINGABE=kreuz|tasten
 * (Vorgabe kreuz), DURCHLAUF_BIS_AKT=N (hört auf, sobald Akt N beginnt),
 * DURCHLAUF_NUR_HAUPTQUEST=1 (folgt stur der Hauptquest: nach dem Zielhinweis gleich zum Beginn
 * der nächsten Hauptquest, vor Umsehen und Nebenquests; planer.ts).
 * DURCHLAUF_PROTOKOLL=ORDNER schreibt das Spielprotokoll (protokoll.ts, Spieltest P1): je Dialogzeile
 * Foto (hoch 390 × 844) und Eintrag, je Partie Stellung und Züge, je Kartenwechsel die Dauer.
 * Daraus macht `node skripte/szenenkarten.mjs ORDNER/hoch ZIEL` die Szenenkarten (nur lokal oder
 * im privaten Repository, die Fotos zeigen Paketbilder).
 */
import { defineConfig } from "@playwright/test";

/** Eigener Port, damit der Lauf nicht den Vorschau-Server der Oberflächentests benutzt. */
const ERSTER_PORT = 4183;
/**
 * Läufe in Teilen (GESPRAECH_TEIL=2/3 und so weiter) bekommen je Teil einen eigenen Port: Beim
 * gleichzeitigen Start fand sonst jeder den Port frei, und alle bis auf einen brachen ab
 * (Vollprüfung, 1.1.2027). Die Adresse lesen die Proben aus PLAYWRIGHT_PORT, deshalb setzt ihn diese
 * Datei; jeder Testprozess lädt sie zuerst.
 */
const TEIL = Number(
  (process.env.GESPRAECH_TEIL ?? process.env.PARTIEN_TEIL ?? process.env.BLICK_TEIL ?? "1/1").split(
    "/",
  )[0],
);
const PORT = process.env.PLAYWRIGHT_PORT ?? String(ERSTER_PORT + TEIL - 1);
process.env.PLAYWRIGHT_PORT = PORT;
const ADRESSE = `http://localhost:${PORT}`;
/** Zuschlag auf die Spielzeit für Start und Abschluss (Minuten). */
const ZUSCHLAG_MINUTEN = 10;
const MS_JE_MINUTE = 60_000;
const minuten = Number(process.env.DURCHLAUF_MINUTEN ?? "30");

export default defineConfig({
  testDir: "tests/durchlauf",
  testMatch: [
    "durchlauf.spec.ts",
    "tagebuchfoto.spec.ts",
    "ansprechprobe.spec.ts",
    "neuladeprobe.spec.ts",
    "umstiegsprobe.spec.ts",
    "tierfoto.spec.ts",
    "verkehrszeuge.spec.ts",
    "gucklochprobe.spec.ts",
    "fahrzeugprobe.spec.ts",
    "figurenwahlprobe.spec.ts",
    "verdeckungsfoto.spec.ts",
    "flohmarktprobe.spec.ts",
    "blickprobe.spec.ts",
    "gespraechslauf.spec.ts",
    "partienlauf.spec.ts",
    "gespraechsprobe.spec.ts",
    "busprobe.spec.ts",
    "pflichtpartieprobe.spec.ts",
    "auftrittsprobe.spec.ts",
    "lichtfoto.spec.ts",
    "herdenprobe.spec.ts",
    "kartenfoto.spec.ts",
    "oberflaechenprobe.spec.ts",
    "gehwegprobe.spec.ts",
    "rennprobe.spec.ts",
    "radprobe.spec.ts",
    "radmessung.spec.ts",
    "ortsereignisprobe.spec.ts",
    "randprobe.spec.ts",
    "hardware.spec.ts",
    "verkehrsfoto.spec.ts",
    "variantenprobe.spec.ts",
    "grabprobe.spec.ts",
    "busprobe.spec.ts",
    "pflichtpartieprobe.spec.ts",
    "abfahrtprobe.spec.ts",
    "ankunftsprobe.spec.ts",
    "weiterprobe.spec.ts",
    "fahrzeugkameraprobe.spec.ts",
    "glasprobe.spec.ts",
    "querprobe.spec.ts",
  ],
  timeout: (minuten + ZUSCHLAG_MINUTEN) * MS_JE_MINUTE,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: { baseURL: ADRESSE },
  webServer: {
    command: `npm run vorschau -- --port ${PORT} --strictPort`,
    url: ADRESSE,
    reuseExistingServer: true,
  },
});
