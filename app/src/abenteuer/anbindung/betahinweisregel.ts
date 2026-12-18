/**
 * Wann erscheint der Beta-Hinweis des Schach-Abenteuers (Betahinweis.tsx, B26, 18.12.2026)?
 * Einmal je App-Version und Gerät; automatische Tests (navigator.webdriver) nur mit Testschalter.
 * Abhängigkeiten: app/merker.ts, app/version.ts.
 */
import { liesMerker } from "../../app/merker";
import { APP_VERSION } from "../../app/version";

/** Name des Merkers mit der zuletzt bestätigten Version. */
export const MERKER_BETAHINWEIS = "betahinweis";
/** Testschalter: zeigt den Hinweis auch im automatischen Test (tests/e2e/abenteuer-beta.spec.ts). */
export const TESTSCHALTER_BETAHINWEIS = "__abenteuerBetahinweis";

/** Soll der Hinweis für diese Version erscheinen? Beispiel: zuletzt 0.3.224, jetzt 0.3.225 → ja. */
export function betahinweisFaellig(
  version = APP_VERSION,
  gesehen = liesMerker(MERKER_BETAHINWEIS),
): boolean {
  if (gesehen === version) return false;
  const automatisch = typeof navigator !== "undefined" && navigator.webdriver === true;
  const imTest = typeof window !== "undefined" && Reflect.get(window, TESTSCHALTER_BETAHINWEIS);
  return !automatisch || imTest === true;
}
