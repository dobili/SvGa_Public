/**
 * Links mit einer Stellung (Auftrag 25.12.2026): „#stellung-<FEN>“ bauen und lesen.
 *
 * Warum: Ein Leser schickt einem Freund eine Stellung („Schaffst du das gegen den Bot?“). Die ganze
 * Stellung steht im Link, deshalb braucht es weder Server noch Konto.
 * Rolle im Gesamtbild: Den Link teilt Stellungsknopf.tsx; der Sprung (stellungssprung.ts) öffnet
 * ihn im Bildschirm Stellungsherausforderung.tsx. Hier nur die Rechnung mit der Adresse, damit sie
 * ohne Oberfläche prüfbar ist.
 * Abhängigkeiten: teilbild.ts (Adresse der App), spiel/partie.ts (spielbar).
 */
import { spielbar } from "../../../spiel/partie";
import { APP_ADRESSE } from "./teilbild";

/** Vorsilbe aller Links mit Stellung. */
export const STELLUNG_VORSILBE = "#stellung-";
/** Länger ist keine FEN aus sechs Feldern; schützt vor unsinnig langen Adressen. */
const LAENGSTE_FEN = 100;
/** Zahl der Felder einer FEN; Halbzugzähler und Zugnummer dürfen im Link fehlen. */
const FEN_FELDER = 6;
const FELDER_MINDESTENS = 4;
/** Ersatz für fehlende Zähler: keine Halbzüge ohne Bauernzug oder Schlag, erster Zug. */
const ZAEHLER = ["0", "1"] as const;
/** Wo ein Anhängsel beginnt, das Messenger anfügen („?fbclid=…“, „&…“, ein zweites „#“). */
const ANHAENGSEL = /[?&#\s]/;

/**
 * Der Link zu einer Stellung; Leerzeichen der FEN werden zu „_“.
 * Beispiel: „4k3/8/8/8/8/8/4P3/4K3 w - - 0 1“ →
 * „https://schach-von-grund-auf.com/app/#stellung-4k3/8/8/8/8/8/4P3/4K3_w_-_-_0_1“.
 */
export function stellungslink(fen: string): string {
  return `${APP_ADRESSE}${STELLUNG_VORSILBE}${fen.trim().split(/\s+/).join("_")}`;
}

/** Löst Prozentzeichen auf, die manche Messenger einsetzen („%2F“); null, wenn das misslingt. */
function entschluesselt(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null; // abgeschnittenes „%2“ am Ende: kein lesbarer Link
  }
}

/**
 * Liest die Stellung aus der Adresse; null, wenn sie fehlt, kaputt ist oder sich keine Partie
 * daraus spielen lässt (spiel/partie.ts, spielbar).
 * Beispiel: „#stellung-4k3/8/8/8/8/8/4P3/4K3_w_-_-_0_1?fbclid=x“ → „4k3/8/8/8/8/8/4P3/4K3 w - - 0 1“.
 * Sonderfall: Fehlen die beiden Zähler am Ende, gelten 0 und 1.
 */
export function leseStellung(hash: string): string | null {
  if (!hash.startsWith(STELLUNG_VORSILBE)) return null;
  const roh = entschluesselt(hash.slice(STELLUNG_VORSILBE.length));
  const felder = (roh?.split(ANHAENGSEL)[0] ?? "").split("_").filter((f) => f !== "");
  if (felder.length < FELDER_MINDESTENS || felder.length > FEN_FELDER) return null;
  const fen = [...felder, ...ZAEHLER.slice(felder.length - FELDER_MINDESTENS)].join(" ");
  return fen.length <= LAENGSTE_FEN && spielbar(fen) ? fen : null;
}
