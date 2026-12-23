/**
 * „Was ist neu“: welcher kurze Text nach einem Update erscheint und wann.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (23.12.2026): Kommt ein neuer Stand auf main, sagt die App
 * in höchstens acht Sätzen, woran gearbeitet wurde. Die Texte stehen in src/neuigkeiten.json,
 * getrennt für App und Spiel; jede Fassung zeigt nur ihren Teil. Beta-Stände haben keinen Eintrag,
 * dort erscheint also nichts von selbst; ihr Entwurf ist unter „Über die App“ lesbar.
 * Gemerkt wird die zuletzt gesehene Version im Gerätespeicher (Merker), nicht im Lernstand.
 * Veröffentlichen: „entwurf“ mit Version und Datum an den Anfang von „versionen“ schieben und
 * „entwurf“ auf null setzen; skripte/pruefe-neuigkeiten.mjs hält sonst den Bau von main an.
 * Automatische Tests (navigator.webdriver) sehen das Fenster nur mit dem Testschalter.
 * Abhängigkeiten: neuigkeiten.json, app/merker.ts, app/version.ts, pwa/fassung.ts, i18n, speicher.
 */
import type { Neuigkeiten, Neuigkeiteninhalt } from "../daten/generiert/neuigkeiten";
import texte from "../neuigkeiten.json";
import { fassung, mitSpiel, nurSpiel, type Fassung } from "../pwa/fassung";
import type { Nutzerdaten } from "../speicher/format";
import { liesMerker, schreibeMerker } from "./merker";
import { APP_VERSION } from "./version";

/** Alle Texte, wie sie in der Datei stehen. */
export const NEUIGKEITEN: Neuigkeiten = texte;
/** Eine veröffentlichte Version mit ihrem Text. */
export type Neuigkeitenversion = Neuigkeiten["versionen"][number];
/** Merker mit der zuletzt gesehenen Version, etwa „0.4.21“. */
export const MERKER_NEUIGKEITEN = "neuigkeiten.gesehen";
/** Testschalter am Fenster: zeigt den Entwurf wie eine Veröffentlichung dieser Version. */
export const TESTSCHALTER_NEUIGKEITEN = "__neuigkeiten";

/** Die Sätze eines Eintrags, die eine Fassung zeigt. */
export interface Fassungssaetze {
  readonly app: readonly string[];
  readonly spiel: readonly string[];
}

/**
 * Die Sätze für Fassung und Sprache.
 * Beispiel: „buch“ → nur App; „spiel“ (Chessfare) → nur Spiel; „voll“ → beide.
 */
export function saetzeFuer(
  inhalt: Neuigkeiteninhalt,
  sprache: string,
  f: Fassung = fassung(),
): Fassungssaetze {
  const s = sprache === "en" ? "en" : "de";
  return {
    app: nurSpiel(f) ? [] : inhalt.app[s],
    spiel: mitSpiel(f) ? inhalt.spiel[s] : [],
  };
}

/** Hat der Eintrag für diese Fassung etwas zu sagen? (Deutsch und Englisch sind gleich gefüllt.) */
export function hatInhalt(inhalt: Neuigkeiteninhalt, f: Fassung = fassung()): boolean {
  const { app, spiel } = saetzeFuer(inhalt, "de", f);
  return app.length + spiel.length > 0;
}

/** Vergleicht Versionen Zahl für Zahl. Beispiel: („0.4.10“, „0.4.9“) → größer 0. */
export function vergleicheVersionen(a: string, b: string): number {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < Math.max(x?.length ?? 0, y?.length ?? 0); i++) {
    const unterschied = (x?.[i] ?? 0) - (y?.[i] ?? 0);
    if (unterschied !== 0) return unterschied;
  }
  return 0;
}

/** Läuft ein automatischer Test, und will er das Fenster sehen? */
function testlage(): "keiner" | "still" | "zeigen" {
  if (typeof navigator === "undefined" || !navigator.webdriver) return "keiner";
  return Reflect.get(window, TESTSCHALTER_NEUIGKEITEN) === true ? "zeigen" : "still";
}

/** Die veröffentlichten Versionen; im Test mit Schalter der Entwurf als Version dieses Baus. */
function versionen(): readonly Neuigkeitenversion[] {
  const { entwurf, versionen: alle } = NEUIGKEITEN;
  if (testlage() !== "zeigen" || entwurf === null) return alle;
  return [{ version: APP_VERSION, datum: "2026-12-23", ...entwurf }, ...alle];
}

/**
 * Der Text, der jetzt einmal erscheinen soll, oder null. Wer Versionen übersprungen hat, bekommt
 * nur den neuesten.
 * Beispiel: gesehen „0.4.8“, Eintrag 0.4.21, App 0.4.21 → dieser Eintrag; danach null.
 * Sonderfall: ohne Merker (vor dieser Funktion benutzt) gilt es als Update; ein neues Gerät
 * bekommt den Merker schon beim ersten Start (merkeNeuesGeraet).
 */
export function faelligeNeuigkeit(
  gesehen: string | null = liesMerker(MERKER_NEUIGKEITEN),
  liste: readonly Neuigkeitenversion[] = versionen(),
  version: string = APP_VERSION,
  f: Fassung = fassung(),
): Neuigkeitenversion | null {
  if (testlage() === "still") return null;
  const neueste = liste.find(
    (e) => vergleicheVersionen(e.version, version) <= 0 && hatInhalt(e, f),
  );
  if (!neueste) return null;
  return gesehen === null || vergleicheVersionen(neueste.version, gesehen) > 0 ? neueste : null;
}

/** Hält fest, dass der Text dieser Version gesehen wurde. */
export function merkeGesehen(version: string): void {
  schreibeMerker(MERKER_NEUIGKEITEN, version);
}

/**
 * Wurde die App auf diesem Gerät schon benutzt?
 * Eingaben: gespeicherte Daten, ob die Startwahl schon vor diesem Start gestellt wurde, Zeitpunkt
 * des Starts (Millisekunden). Daten von früher tragen ein älteres Anlegedatum als dieser Start.
 */
export function schonBenutzt(
  daten: Pick<Nutzerdaten, "angelegt">,
  startwahlGestellt: boolean,
  start: number = performance.timeOrigin,
): boolean {
  return startwahlGestellt || Date.parse(daten.angelegt) < start;
}

/** Neu installiert: Der jetzige Stand gilt als gesehen, es erscheint nichts. */
export function merkeNeuesGeraet(benutzt: boolean): void {
  if (!benutzt && liesMerker(MERKER_NEUIGKEITEN) === null) merkeGesehen(APP_VERSION);
}
