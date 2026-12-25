/**
 * Gibt das Bild an das Teilen-Menü des Geräts oder bietet es, wo es kein Menü für Dateien gibt,
 * zum Herunterladen an.
 *
 * Rolle im Gesamtbild: letzter Schritt hinter teilbild.ts. Nur was der Spieler selbst antippt,
 * verlässt das Gerät, und zwar über die App seiner Wahl; das Spiel selbst schickt nichts ins Netz.
 * Das Gerät lässt sich für Tests ersetzen.
 * Abhängigkeiten: ui/komponenten/bausteine/dateiAnbieten.ts (Herunterladen).
 */
import { bieteDateiAn } from "../../ui/komponenten/bausteine/dateiAnbieten";

const PNG = "image/png";

/** Was mit dem Bild geteilt wird: Dateiname, Titel und Text für das Teilen-Menü. */
export interface Teilangaben {
  readonly dateiname: string;
  readonly titel: string;
  readonly text: string;
}

/** Wie das Teilen ausging: geteilt, heruntergeladen oder vom Spieler abgebrochen. */
export type Teilergebnis = "geteilt" | "gespeichert" | "abgebrochen";

/** Was das Teilen vom Gerät braucht; in Tests eine Attrappe. */
export interface Teilgeraet {
  /** Kann das Gerät diese Daten über sein Menü teilen? */
  readonly kannTeilen: (daten: ShareData) => boolean;
  readonly teile: (daten: ShareData) => Promise<void>;
  readonly ladeHerunter: (png: Blob, dateiname: string) => void;
}

/** Das Gerät des Spielers: navigator.share mit Dateien, sonst Herunterladen. */
const BROWSER: Teilgeraet = {
  kannTeilen: (daten) =>
    typeof navigator.share === "function" && navigator.canShare?.(daten) === true,
  teile: (daten) => navigator.share(daten),
  ladeHerunter: (png, dateiname) => bieteDateiAn(png, dateiname, PNG),
};

/** Hat der Spieler das Menü geschlossen, ohne zu teilen? */
function istAbbruch(fehler: unknown): boolean {
  return fehler instanceof Error && fehler.name === "AbortError";
}

/**
 * Teilt das PNG.
 *
 * Eingaben: Bild, Angaben, Gerät (Vorgabe: der Browser). Ausgabe: „geteilt“ nach dem Menü,
 * „gespeichert“ nach dem Herunterladen (Rechner, Browser ohne Teilen von Dateien),
 * „abgebrochen“, wenn der Spieler das Menü schließt (AbortError; das ist kein Fehler).
 * Beispiel: iPhone → Menü mit Nachrichten, Mail, Fotos; Firefox am Rechner → Datei
 * „chessfare-maple-falls.png“ im Download-Ordner.
 * Sonderfall: Jeder andere Fehler des Menüs geht an den Aufrufer weiter, der ihn in der Konsole
 * nennt (Siegteilen.tsx).
 */
export async function teilePng(
  png: Blob,
  angaben: Teilangaben,
  geraet: Teilgeraet = BROWSER,
): Promise<Teilergebnis> {
  const datei = new File([png], angaben.dateiname, { type: PNG });
  const daten: ShareData = { files: [datei], title: angaben.titel, text: angaben.text };
  if (!geraet.kannTeilen(daten)) {
    geraet.ladeHerunter(png, angaben.dateiname);
    return "gespeichert";
  }
  try {
    await geraet.teile(daten);
    return "geteilt";
  } catch (fehler: unknown) {
    if (istAbbruch(fehler)) return "abgebrochen";
    throw fehler;
  }
}
