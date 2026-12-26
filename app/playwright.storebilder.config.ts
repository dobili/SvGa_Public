/**
 * Einstellungen für die Bilder des Store-Auftritts und den Messlauf „Start auf günstigen Handys“
 * (tests/store): eigene Läufe außerhalb der Oberflächentests und außerhalb von CI.
 *
 * Warum: Beide liefern Dateien und Zahlen, keine Prüfung (private Store-Unterlagen, Wunsch des
 * Autors, 22.12.2026). Aufruf (vorher `npm run build`):
 *   STOREBILDER=ORDNER npx playwright test --config playwright.storebilder.config.ts storebilder
 *   npx playwright test --config playwright.storebilder.config.ts startmessung --workers 1
 */
import { defineConfig } from "@playwright/test";

const PORT = process.env.PLAYWRIGHT_PORT ?? "4184";
const ADRESSE = `http://localhost:${PORT}`;
const HOECHSTDAUER_MS = 120_000;
const pfad = process.env.CHROMIUM_PFAD;

export default defineConfig({
  testDir: "tests/store",
  timeout: HOECHSTDAUER_MS,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: ADRESSE,
    ...(pfad ? { launchOptions: { executablePath: pfad } } : {}),
  },
  webServer: {
    command: `npm run vorschau -- --port ${PORT} --strictPort`,
    url: ADRESSE,
    reuseExistingServer: true,
  },
});
