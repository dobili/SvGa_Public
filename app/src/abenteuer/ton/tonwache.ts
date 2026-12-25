/**
 * Führt den Wächter der Musik (ton/tonwaechter.ts) aus: Jede Sekunde vergleicht er, was klingen soll,
 * mit dem, was am Ausgang ankommt, und greift ein, wenn Musik ausbleibt. Eingriffe am Tonerzeuger
 * wartet er bis zur nächsten Berührung ab, weil das iPhone Ton nur dann freigibt.
 *
 * Rolle im Gesamtbild: ton/tonuebergabe.ts schaltet ihn mit dem wachen Ton des Abenteuers ein und aus.
 * Sparsam: ein Blick je Sekunde, im Hintergrund keiner.
 * Abhängigkeiten: app/ton.ts, ton/spielwerk.ts, ton/tonregie.ts, ton/tonprotokoll.ts.
 */
import { erneuereTonerzeuger, vorhandenerTonErzeuger, weckeTonNeu } from "../../app/ton";
import { vorhandenesSpielwerk } from "./spielwerk";
import { setzeTonstand, vermerke } from "./tonprotokoll";
import { tonregie } from "./tonregie";
import { Tonwaechter, type Eingriff } from "./tonwaechter";

/** Abstand der Blicke (ms). */
const BLICK_MS = 1000;
/** Berührungen, in denen das iPhone Ton freigibt (Ende der Berührung, app/ton.ts). */
const BERUEHRUNGEN = ["pointerup", "touchend", "click", "keydown"] as const;

const TEXT: Readonly<Record<Eingriff, string>> = {
  neustart: "Wächter: Musik bleibt aus, Stück neu gestartet",
  wecken: "Wächter: Tonerzeuger angehalten und neu geweckt",
  erneuern: "Wächter: neuer Tonerzeuger",
};

setzeTonstand(() => {
  const ctx = vorhandenerTonErzeuger();
  if (!ctx) return null;
  const soll = tonregie.soll.musik;
  const spielt = vorhandenesSpielwerk()?.musikzustand?.(soll).spielt ?? null;
  return { zustand: ctx.state, uhr: ctx.currentTime, soll, spielt };
});

function greifeEin(art: Eingriff, anlass: string): void {
  vermerke(`${TEXT[art]} (${anlass})`);
  if (art === "wecken") return weckeTonNeu();
  if (art === "erneuern") erneuereTonerzeuger();
  tonregie.starteMusikNeu();
}

/** Schaltet den Wächter ein. Ausgabe: ausschalten. */
export function bewacheTon(): () => void {
  const waechter = new Tonwaechter();
  const blicke = () => {
    const ctx = vorhandenerTonErzeuger();
    if (!ctx || document.visibilityState === "hidden") return;
    const soll = tonregie.hoerbaresSoll;
    const eingriff = waechter.pruefe({
      jetzt: performance.now(),
      soll,
      musik: vorhandenesSpielwerk()?.musikzustand?.(soll) ?? null,
      zustand: ctx.state,
      uhr: ctx.currentTime,
    });
    if (eingriff) greifeEin(eingriff, waechter.anlass);
  };
  const beruehrt = () => {
    const ctx = vorhandenerTonErzeuger();
    const eingriff = ctx && waechter.beruehrung(performance.now(), ctx.state);
    if (eingriff) greifeEin(eingriff, waechter.anlass);
  };
  const beiSichtwechsel = () => waechter.ruhe();
  document.addEventListener("visibilitychange", beiSichtwechsel);
  const uhr = setInterval(blicke, BLICK_MS);
  const optionen = { capture: true, passive: true } as const;
  for (const art of BERUEHRUNGEN) document.addEventListener(art, beruehrt, optionen);
  return () => {
    clearInterval(uhr);
    document.removeEventListener("visibilitychange", beiSichtwechsel);
    for (const art of BERUEHRUNGEN) document.removeEventListener(art, beruehrt, optionen);
  };
}
