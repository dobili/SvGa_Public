/**
 * Übergabe des Tons zwischen den Ansichten des Abenteuers (Karte, Partie, Aufgabenrunde,
 * Besprechung).
 *
 * Warum (Befund des Autors, 23.12.2026: „Die Musik kommt nach einer Partie oder einem Schachrätsel
 * nicht sofort wieder“): Jede Ansicht räumte beim Abbau allen Ton weg, auch die Meldung „hier läuft
 * Musik“ ans iPhone; die nächste begann in Stille. Jetzt gibt eine Ansicht den Ton ab, und die
 * nächste übernimmt ihn, ohne dass er abreißt. Geht es in die Lern-App, blendet er wie bisher gleich
 * aus.
 * Rolle im Gesamtbild: ton/useAbenteuerton.ts meldet Aufbau, Abbau und Stummschalter.
 * Abhängigkeiten: app/sichtbareAnsicht.ts, app/ton.ts, app/tonruhe.ts, schnittstelle/modul.ts, ton/tonregie.ts,
 * ton/tonwache.ts, ton/tonprotokoll.ts.
 */
import { sichtbareZusatzansicht } from "../../app/sichtbareAnsicht";
import { entsperreTon, halteTonWach } from "../../app/ton";
import { setzeTonsitzung } from "../../app/tonruhe";
import { ANSICHT_ABENTEUER } from "../schnittstelle/modul";
import { vermerke } from "./tonprotokoll";
import { tonregie } from "./tonregie";
import { bewacheTon } from "./tonwache";

/**
 * So lange (ms) klingt der Ton weiter, wenn die nächste Ansicht des Spiels noch lädt. Großzügig für
 * langsame Handys; danach ist sie wohl gescheitert, und der Ton blendet aus.
 */
export const UEBERGABEFRIST_MS = 10_000;

/** Abmelden des wachen Tons; null, solange er nicht wach ist. */
let schlafe: (() => void) | null = null;
/** Klingt das Abenteuer (eine Ansicht hält den Ton oder hat ihn eben abgegeben)? */
let imSpiel = false;
let frist: ReturnType<typeof setTimeout> | undefined;

/**
 * Weckt den Ton beim Zurückkommen und bei jeder Berührung und meldet dem iPhone Musik (für
 * Bluetooth-Kopfhörer, app/tonruhe.ts `setzeTonsitzung`), bis das Abenteuer stumm oder verlassen ist:
 * Dann läuft die eigene Musik des Spielers ungestört. Schon wach: nichts.
 * Sonderfall: Lässt der Browser den Ton ohne Berührung nicht zu (iPhone), beginnt er mit der nächsten.
 */
export function haltTonWach(): void {
  if (schlafe) return;
  setzeTonsitzung("playback");
  const schlafeNicht = halteTonWach();
  const beiSichtwechsel = () => {
    if (document.visibilityState !== "visible") return;
    vermerke("Seite wieder sichtbar");
    entsperreTon();
    tonregie.nachgeladen();
  };
  document.addEventListener("visibilitychange", beiSichtwechsel);
  const wacheAus = bewacheTon();
  vermerke("Ton wach");
  schlafe = () => {
    wacheAus();
    schlafeNicht();
    setzeTonsitzung("auto");
    document.removeEventListener("visibilitychange", beiSichtwechsel);
    vermerke("Ton schläft (stumm oder Spiel verlassen)");
  };
}

/** Der Ton wird nicht mehr gebraucht (stumm oder verlassen). */
export function lassTonSchlafen(): void {
  schlafe?.();
  schlafe = null;
}

/** Klingt das Abenteuer schon? Für Ansichten, die den Ton nur weiterführen (Besprechung). */
export function tonLaeuft(): boolean {
  return imSpiel;
}

/** Eine Ansicht des Abenteuers ist da und führt den Ton (weiter). */
export function uebernimmTon(): void {
  vermerke("Ansicht übernimmt den Ton");
  clearTimeout(frist);
  imSpiel = true;
}

/**
 * Eine Ansicht des Abenteuers geht. Was kommt, steht erst fest, wenn React den Wechsel beendet hat;
 * deshalb entscheidet ein eigener Schritt danach: Kommt eine Ansicht des Spiels, wartet der Ton auf
 * sie (höchstens UEBERGABEFRIST_MS), sonst endet er sofort.
 */
export function gibTonAb(): void {
  tonregie.uebergib();
  clearTimeout(frist);
  frist = setTimeout(() => {
    if (sichtbareZusatzansicht()?.startsWith(ANSICHT_ABENTEUER))
      frist = setTimeout(beendeTon, UEBERGABEFRIST_MS);
    else beendeTon();
  }, 0);
}

function beendeTon(): void {
  imSpiel = false;
  lassTonSchlafen();
  tonregie.verlassen();
}
