// Die Fassung der App: Buch-App, Spiel allein oder beides (Wunsch des Autors, 3.12.2026).
//
// Rolle im Gesamtbild: Für den Play Store gibt es zwei Android-Apps aus derselben Web-App
// (docs/ANDROID.md): „Schach von Grund auf“ ohne das Spiel und „Chessfare“, das Schach-Abenteuer
// allein. Beide sind Hüllen (Trusted Web Activity) um dieselbe Adresse; sie unterscheiden sich nur
// durch die Fassung, die diese Datei beim Start erkennt. Im Browser und in der installierten PWA
// gilt wie bisher „voll“ (Buch-App mit Reiter „Abenteuer“, soweit der Build ihn zeigt).
// Erkennung, in dieser Reihenfolge:
//   1. Parameter der Startadresse, etwa /app/?fassung=spiel (startUrl der Hülle);
//   2. die im Sitzungsspeicher des Tabs gemerkte Fassung (nach einem Neuladen, wenn ein Sprung
//      wie „#abb-6.20“ die Adresse schon gekürzt hat);
//   3. der Verweis `android-app://<Paketname>`, den Android beim Start aus einer Hülle setzt;
//   4. die Standardfassung des Baus: „voll“, auf der eigenen Spielseite Chessfare „spiel“
//      (Bau mit APP_FASSUNG=spiel, docs/spiel/CHESSFARE_WEB.md, seit 3.12.2026 abends).
// Warum sessionStorage und nicht localStorage: Beide Hüllen laufen in Chrome auf derselben
// Herkunft und teilen sich den Gerätespeicher; eine dort gemerkte Fassung liefe in die andere App
// über. Der Sitzungsspeicher gehört nur zum Tab der jeweiligen Hülle.
// Abhängigkeiten: keine (der Paketname steht hier, src/android/twabeschreibung.ts liest ihn).

/** Die drei Fassungen: beides (Standard), Buch-App ohne Spiel, Spiel allein. */
export type Fassung = "voll" | "buch" | "spiel";

/** Fassungen mit eigener Android-App. */
export type Appfassung = Exclude<Fassung, "voll">;

/** Name des Parameters in der Startadresse. */
export const FASSUNG_PARAMETER = "fassung";

/**
 * Paketnamen der beiden Android-Apps im Play Store; nach der ersten Veröffentlichung
 * unveränderlich. Der Name der Buch-App ist der bisherige (vor dem 3.12.2026 die einzige App).
 */
export const PAKETNAMEN: Readonly<Record<Appfassung, string>> = {
  buch: "com.schachvongrundauf.app",
  spiel: "com.schachvongrundauf.chessfare",
};

/** Schlüssel im Sitzungsspeicher des Tabs. */
const SITZUNGSSCHLUESSEL = "svga.fassung";

/** Vorsilbe des Verweises, den Android beim Start aus einer App setzt. */
const ANDROID_VERWEIS = "android-app://";

const FASSUNGEN: readonly Fassung[] = ["voll", "buch", "spiel"];

/**
 * Fassung ohne jede Angabe: im gewöhnlichen Bau „voll“, im Bau der Spielseite „spiel“ (Vite setzt
 * `__STANDARDFASSUNG__` aus APP_FASSUNG, vite.config.ts). Ohne Vite (skripte/android.mjs bündelt
 * diese Datei mit esbuild) fehlt die Konstante; dann „voll“.
 */
export const STANDARDFASSUNG: Fassung =
  typeof __STANDARDFASSUNG__ === "undefined" ? "voll" : __STANDARDFASSUNG__;

/** Ist der Text eine bekannte Fassung? */
function istFassung(wert: string | null): wert is Fassung {
  return wert !== null && (FASSUNGEN as readonly string[]).includes(wert);
}

/** Die Fassung zu einem Verweis `android-app://<Paket>[/…]`, sonst null. */
function fassungAusVerweis(verweis: string): Appfassung | null {
  if (!verweis.startsWith(ANDROID_VERWEIS)) return null;
  const paket = verweis.slice(ANDROID_VERWEIS.length).split("/")[0];
  const treffer = (Object.keys(PAKETNAMEN) as Appfassung[]).find((f) => PAKETNAMEN[f] === paket);
  return treffer ?? null;
}

/** Was die Erkennung beim Start liest (alles als Text, damit sie ohne Browser prüfbar ist). */
export interface Fassungsquellen {
  /** `location.search`, etwa „?fassung=spiel“. */
  readonly suche: string;
  /** Im Sitzungsspeicher gemerkte Fassung oder null. */
  readonly gemerkt: string | null;
  /** `document.referrer`, in einer Hülle etwa „android-app://com.schachvongrundauf.chessfare/“. */
  readonly verweis: string;
}

/**
 * Erkennt die Fassung aus Adresse, Sitzungsspeicher und Verweis.
 *
 * Zweck: eine Web-App, die als Buch-App, als Spiel allein oder als beides läuft.
 * Warum diese Reihenfolge: Die Startadresse der Hülle ist die sichere Quelle; der gemerkte Wert
 * trägt sie über ein Neuladen; der Verweis von Android hilft, wenn eine Hülle ohne Parameter
 * startet (etwa ein Link der Website, den Android in der App öffnet).
 * Eingaben: die drei Quellen als Text. Ausgabe: die Fassung.
 * Beispiel: `{ suche: "?fassung=spiel", gemerkt: null, verweis: "" }` → „spiel“;
 * `{ suche: "", gemerkt: null, verweis: "android-app://com.schachvongrundauf.app/" }` → „buch“.
 * Sonderfälle: Ein unbekannter Wert („?fassung=zauber“) zählt nicht, die nächste Quelle gilt;
 * ohne jede Angabe die Standardfassung (`standard`, sonst „voll“ wie bisher; auf der Spielseite
 * Chessfare „spiel“, damit /app/ dort ohne Parameter gleich ins Abenteuer führt).
 */
export function fassungAus(quellen: Fassungsquellen, standard: Fassung = "voll"): Fassung {
  const ausAdresse = new URLSearchParams(quellen.suche).get(FASSUNG_PARAMETER);
  if (istFassung(ausAdresse)) return ausAdresse;
  if (istFassung(quellen.gemerkt)) return quellen.gemerkt;
  return fassungAusVerweis(quellen.verweis) ?? standard;
}

/** Liest den Sitzungsspeicher; gesperrt (privates Fenster, Test) → null. */
function liesGemerkt(): string | null {
  try {
    return window.sessionStorage.getItem(SITZUNGSSCHLUESSEL);
  } catch (fehler) {
    console.warn("Fassung: Sitzungsspeicher nicht lesbar, es gilt die Adresse", fehler);
    return null;
  }
}

/** Merkt die Fassung im Sitzungsspeicher; schlägt das fehl, gilt weiter die Adresse. */
function merke(fassung: Fassung): void {
  try {
    window.sessionStorage.setItem(SITZUNGSSCHLUESSEL, fassung);
  } catch (fehler) {
    console.warn("Fassung: Sitzungsspeicher nicht beschreibbar", fehler);
  }
}

/** Die einmal erkannte Fassung dieser Seite (sie wechselt nicht, solange die Seite offen ist). */
let erkannt: Fassung | null = null;

/**
 * Die Fassung dieser Seite, beim ersten Aufruf erkannt und gemerkt.
 * Beispiel: in der Hülle „Chessfare“ (Start /app/?fassung=spiel) → „spiel“; auf der Spielseite
 * Chessfare unter /app/ ohne Parameter ebenfalls „spiel“.
 * Sonderfall: ohne Browser (Node-Tests ohne window) die Standardfassung des Baus. Gemerkt wird
 * nur eine Fassung, die von ihr abweicht (sonst trüge sie nichts bei).
 */
export function fassung(): Fassung {
  if (erkannt) return erkannt;
  if (typeof window === "undefined") return STANDARDFASSUNG;
  erkannt = fassungAus(
    {
      suche: window.location.search,
      gemerkt: liesGemerkt(),
      verweis: typeof document === "undefined" ? "" : document.referrer,
    },
    STANDARDFASSUNG,
  );
  if (erkannt !== STANDARDFASSUNG) merke(erkannt);
  return erkannt;
}

/** Die Seite einer App im Play Store. */
export function storeseite(f: Appfassung): string {
  return `https://play.google.com/store/apps/details?id=${PAKETNAMEN[f]}`;
}

/** Schlüssel im Sitzungsspeicher: Dieser Tab läuft in einer App aus dem Store. */
const STORESCHLUESSEL = "svga.storeapp";
let ausStore: boolean | null = null;

/**
 * Läuft die Seite in einer App aus dem Play Store?
 *
 * Warum: In den Apps aus dem Store steht nirgends, dass es App oder Spiel auf der Webseite
 * kostenlos gibt (Vorgabe des Autors, 22.12.2026); sie geben deshalb ihre Store-Seite weiter. Die
 * Fassung allein genügt nicht: „spiel“ gilt auch für die Webseite chessfare.com.
 * Erkennung: Fassung „buch“ (gibt es nur im Store) oder der Verweis, den Android beim Start setzt;
 * er wird für den Tab gemerkt, weil ein Neuladen ihn verliert.
 */
export function istStoreApp(): boolean {
  if (ausStore !== null) return ausStore;
  if (typeof document === "undefined") return false;
  const verweis = fassungAusVerweis(document.referrer) !== null;
  try {
    if (verweis) window.sessionStorage.setItem(STORESCHLUESSEL, "ja");
    ausStore = verweis || window.sessionStorage.getItem(STORESCHLUESSEL) === "ja";
  } catch (fehler) {
    console.warn("Store-App: Sitzungsspeicher nicht nutzbar", fehler);
    ausStore = verweis;
  }
  ausStore ||= fassung() === "buch";
  return ausStore;
}

/** Nur für Tests: vergisst die erkannte Fassung. */
export function vergissFassung(): void {
  erkannt = null;
  ausStore = null;
}

/** Zeigt diese Fassung das Schach-Abenteuer? Nein nur in der Buch-App. */
export function mitSpiel(f: Fassung = fassung()): boolean {
  return f !== "buch";
}

/** Läuft das Spiel allein (ohne Leiste und Bildschirme der Buch-App)? */
export function nurSpiel(f: Fassung = fassung()): boolean {
  return f === "spiel";
}

/** Name des Merkmals am Wurzelelement, das die Fassung trägt (für die Stildateien). */
export const FASSUNGSMERKMAL = "data-app-fassung";

/**
 * Schreibt die Fassung als Merkmal an das Wurzelelement (<html data-app-fassung="spiel">).
 *
 * Zweck: Im Spiel allein sehen alle Menüs aus wie das Spiel (Wunsch des Autors, 6.12.2026: „Die
 * Lizenzseite öffnet im Appstil“). Die Stildateien (abenteuer/spielwerte.css,
 * abenteuer/spielstil-app.css) fragen dieses Merkmal ab und zeigen die Bildschirme der Buch-App,
 * die man dort erreicht (Deine Daten, Über die App, Lizenzen, Hinweise, Absturzseite), im Stil des
 * Spiels; die Buch-App bleibt unverändert.
 * Warum am Wurzelelement: Es gilt vor dem ersten Zeichnen, auch für die Absturzseite außerhalb
 * des Rahmens und für Fenster in der obersten Ebene (Dialoge).
 * Eingabe: das Wurzelelement (Standard: document.documentElement), die Fassung.
 * Beispiel: in der Hülle „Chessfare“ → data-app-fassung="spiel".
 * Sonderfall: ohne Dokument (Node) geschieht nichts.
 */
export function markiereFassung(
  wurzel: HTMLElement | null = typeof document === "undefined" ? null : document.documentElement,
  f: Fassung = fassung(),
): void {
  wurzel?.setAttribute(FASSUNGSMERKMAL, f);
}
