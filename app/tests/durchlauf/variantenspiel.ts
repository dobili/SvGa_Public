/**
 * Spielschleife der Variantenprobe (variantenprobe.spec.ts): spielt eine Partie der Variante nur
 * mit Tipps auf das Brett der Spielhülle, wählt gezielt Züge mit Extraregel (variantenplan.ts) und
 * fotografiert vor und nach jedem solchen Zug und am Ende.
 *
 * Warum: Befund des Autors 13.12.2026 (Drachenfest): Die Wahl „Drache“ beim Zug von der Grundreihe
 * bewirkte nichts. Die Regelschicht rechnete richtig, also muss der Weg im Browser geprüft werden,
 * mit den Bildern, die der Leser sieht. Fairy-Stockfish (ffish, variantenzug.ts) rechnet die Züge
 * und den erwarteten Zug; nach jedem Extrazug vergleicht die Probe, was die App gespeichert hat.
 * Abhängigkeiten: variantenzug.ts (ffish), eingabe.ts, lage.ts, variantenplan.ts, varianteneigen.ts.
 */
import { join } from "node:path";
import { tippe, type Lauf } from "./eingabe";
import { liesLage, liesSpeicher, type Partielage } from "./lage";
import { gibAuf, spieleEigenenZug } from "./varianteneigen";
import type { Extraregel, Variantenplan } from "./variantenplan";
import {
  mitBrett,
  ohneZeichen,
  variantenstellung,
  waehleVariantenzug,
  waehleZusatz,
  type Brett,
} from "./variantenzug";

/** Ergebnis je Variante für den Bericht. */
export interface Variantenbefund {
  readonly kennung: string;
  extrazuege: number;
  readonly funde: string[];
  readonly fotos: string[];
  ende?: string;
  endtext?: string;
}

const TAKT_MS = 150;
/** So lange wartet die Probe, bis der getippte Zug im Speicher steht (ms). */
const ZUG_FRIST_MS = 8000;
/** Zeit für Zeichnung und Figurenbewegung vor dem Foto danach (ms). */
const ZEICHNEN_MS = 700;
/** Nach so vielen Halbzügen ohne Ende gibt die Probe auf. */
const HOECHSTENS_HALBZUEGE = 120;
const MITTE = ["d4", "e4", "d5", "e5"];
/** So oft zählt die Probe die gezeichneten Figuren nach einem Extrazug höchstens. */
const ZAEHLVERSUCHE = 3;

/** Figur (FEN-Buchstabe) auf einem Feld der FEN, sonst "". */
function figurAuf(fen: string, feld: string): string {
  const reihen = (fen.split(" ")[0] ?? "").split("/").map((r) => r.replace(/\[.*\]/, ""));
  const reihe = reihen[8 - Number(feld[1])] ?? "";
  let spalte = 0;
  for (const z of reihe) {
    if (/\d/.test(z)) spalte += Number(z);
    else if (spalte++ === feld.charCodeAt(0) - 97) return z;
  }
  return "";
}

/** Abstand des Königsziels nach dem Zug: Mitte (Hügel) oder achte Reihe (Rennen). */
function zielabstand(uci: string, kennung: string): number {
  const nach = uci.slice(2, 4);
  if (kennung === "koenigsrennen") return 8 - Number(nach[1]);
  const dx = (m: string) => Math.abs(m.charCodeAt(0) - nach.charCodeAt(0));
  return Math.min(...MITTE.map((m) => Math.max(dx(m), Math.abs(Number(m[1]) - Number(nach[1])))));
}

/** Löst der Zug die Extraregel aus? */
function greift(brett: Brett, fen: string, uci: string, regel: Extraregel): boolean {
  if (regel === "einsetzen") return /[hed]$/.test(uci);
  if (regel === "schlagen") return brett.isCapture(uci);
  if (regel === "rochade") return brett.sanMove(uci).startsWith("O-O");
  if (regel === "koenig") return figurAuf(fen, uci.slice(0, 2)).toLowerCase() === "k";
  // Ohne Sonderzug (Blind, Funk): Jeder eigene Zug zeigt, ob Brett und Ansage stimmen.
  if (regel === "keine") return true;
  brett.push(uci);
  const schach = brett.isCheck();
  brett.pop();
  return schach;
}

/**
 * Schach960 ohne legale Rochade: Züge, die eine Leichtfigur oder Dame von der Grundreihe holen,
 * damit der Weg für die Rochade frei wird (zählen nicht als Extrazug).
 */
function raeumtGrundreihe(fen: string, uci: string): boolean {
  const figur = figurAuf(fen, uci.slice(0, 2));
  const grundreihe = figur === figur.toUpperCase() ? "1" : "8";
  return uci[1] === grundreihe && /[nbq]/i.test(figur);
}

/** Züge mit Extraregel; beim König nur die, die dem Ziel am nächsten kommen. */
async function extrazuege(plan: Variantenplan, fen: string): Promise<string[]> {
  const uci = plan.uci ?? "chess";
  return mitBrett(
    uci,
    fen,
    (brett) => {
      const alle = brett.legalMoves().split(" ").filter(Boolean);
      const treffer = alle.filter((z) => greift(brett, fen, z, plan.regel));
      if (plan.regel !== "koenig" || treffer.length === 0) return treffer;
      const best = Math.min(...treffer.map((z) => zielabstand(z, plan.kennung)));
      return treffer.filter((z) => zielabstand(z, plan.kennung) === best);
    },
    plan.chess960,
  );
}

/** Erwartete Kurznotation des Zugs in der Stellung (wie Fairy-Stockfish sie schreibt). */
async function erwartet(plan: Variantenplan, fen: string, uci: string): Promise<string> {
  return mitBrett(plan.uci ?? "chess", fen, (b) => b.sanMove(uci), plan.chess960);
}

/** Tippt einen Zug (UCI) auf das Brett der Hülle; Märchenfiguren über die Zusatzwahl. */
async function tippeZug(lauf: Lauf, uci: string, plan: Variantenplan): Promise<boolean> {
  const brett = lauf.seite.locator(".abenteuer-partie-brett");
  const feld = (name: string) => brett.getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
  if (!(await tippe(lauf, feld(uci.slice(0, 2)), `Feld ${uci.slice(0, 2)}`))) return false;
  await lauf.seite.waitForTimeout(80);
  if (!(await tippe(lauf, feld(uci.slice(2, 4)), `Feld ${uci.slice(2, 4)}`))) return false;
  if (plan.regel === "einsetzen") return waehleZusatz(lauf, uci.slice(4));
  if (uci.length > 4) {
    const dame = lauf.seite.getByRole("dialog").getByRole("button", { name: /Dame/ });
    await dame.waitFor({ state: "visible", timeout: 3000 }).catch(() => undefined);
    await tippe(lauf, dame, "Umwandlung in die Dame");
  }
  return true;
}

/** Wartet, bis die Partie einen Halbzug mehr hat oder endet. */
async function warteAufZug(lauf: Lauf, id: string, halbzuege: number): Promise<Partielage | null> {
  const ende = Date.now() + ZUG_FRIST_MS;
  while (Date.now() < ende) {
    const p = (await liesSpeicher(lauf.seite)).partie;
    if (p && p.id === id && (p.ende || p.zuege.length > halbzuege)) return p;
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  return null;
}

/** Foto der ganzen Seite; Name im Befund. */
async function foto(lauf: Lauf, b: Variantenbefund, ordner: string, name: string): Promise<void> {
  const datei = `${b.kennung}_${name}.png`;
  await lauf.seite.screenshot({ path: join(ordner, datei) });
  b.fotos.push(datei);
}

/** Zahl der Figuren auf dem Brett einer FEN (Tasche und Umwandlungszeichen zählen nicht). */
function figurenIn(fen: string): number {
  const brett = (fen.split(" ")[0] ?? "").replace(/\[.*\]/, "");
  return [...brett].filter((z) => /[a-z]/i.test(z)).length;
}

/**
 * Stehen so viele Figuren auf dem Brett, wie die Stellung hat? Fängt unsichtbare Figuren (der
 * Drache vor b9efaa95b) ohne Blick aufs Foto. Der Gegner kann dazwischen ziehen; deshalb wird
 * gezählt, bis Speicher und Brett zweimal zusammenpassen, sonst zählt der letzte Versuch.
 * Sonderfall: Blindschach zeigt absichtlich keine Figuren.
 */
async function pruefeZeichnung(lauf: Lauf, plan: Variantenplan, b: Variantenbefund, nr: string) {
  if (plan.kennung === "blind") return;
  let meldung = "";
  for (let versuch = 0; versuch < ZAEHLVERSUCHE; versuch++) {
    const p = (await liesSpeicher(lauf.seite)).partie;
    const fen =
      p && (await variantenstellung(plan.uci ?? "chess", p.startFen, p.zuege, plan.chess960));
    const ist = await lauf.seite.locator(".abenteuer-partie-brett .brett-figur").count();
    const nachher = (await liesSpeicher(lauf.seite)).partie;
    if (!fen || nachher?.zuege.length !== p?.zuege.length) continue;
    if (ist === figurenIn(fen)) return;
    meldung = `Extrazug ${nr}: ${ist} Figuren gezeichnet, ${figurenIn(fen)} in der Stellung`;
    await lauf.seite.waitForTimeout(ZEICHNEN_MS);
  }
  if (meldung) b.funde.push(meldung);
}

/** Tippt Erzählung, Gespräch in der Partie oder Nachfrage weg; true, wenn etwas zu tun war. */
async function raeumeAuf(lauf: Lauf): Promise<boolean> {
  const seite = lauf.seite;
  const erzaehlung = seite.getByTestId("abenteuer-erzaehlung-weiter");
  if (await erzaehlung.isVisible().catch(() => false)) {
    await tippe(lauf, erzaehlung, "Erzählung „Weiter“");
    return true;
  }
  // Blindschach fragt vor der Partie „Ganz blind“ oder „Mit Damesteinen“ (blinddarstellung.tsx).
  const blindwahl = seite.getByTestId("abenteuer-blindwahl-blind");
  if (await blindwahl.isVisible().catch(() => false)) {
    await tippe(lauf, blindwahl, "Blindwahl „Ganz blind“");
    return true;
  }
  const lage = await liesLage(seite);
  if (!lage.dialog) return false;
  await seite
    .getByTestId("abenteuer-dialog")
    .getByRole("button")
    .last()
    .click()
    .catch(() => undefined);
  await seite.waitForTimeout(TAKT_MS);
  return true;
}

/** Ein eigener Zug mit ffish; Extrazüge mit Fotos und Vergleich. */
async function ffishZug(
  lauf: Lauf,
  plan: Variantenplan,
  p: Partielage,
  b: Variantenbefund,
  ordner: string,
): Promise<void> {
  const uciName = plan.uci ?? "chess";
  const fen = await variantenstellung(uciName, p.startFen, p.zuege, plan.chess960);
  if (fen === null) {
    // Einmal melden und aufgeben: Sonst stünde derselbe Fund bis zur Frist hundertfach im Bericht.
    b.funde.push(`Stellung nach ${p.zuege.join(" ")} nicht lesbar`);
    await gibAuf(lauf);
    return;
  }
  const amZug = fen.split(" ")[1] === "b" ? "black" : "white";
  if (amZug !== p.eigeneFarbe) return;
  const extra = b.extrazuege < plan.extrazuege ? await extrazuege(plan, fen) : [];
  const alle = await mitBrett(
    uciName,
    fen,
    (x) => x.legalMoves().split(" ").filter(Boolean),
    plan.chess960,
  );
  const vorbereitend =
    extra.length === 0 && plan.regel === "rochade" && b.extrazuege < plan.extrazuege
      ? alle.filter((z) => raeumtGrundreihe(fen, z))
      : [];
  const bevorzugt = extra.length > 0 ? extra : vorbereitend;
  const ohne = new Set(bevorzugt.length > 0 ? alle.filter((z) => !bevorzugt.includes(z)) : []);
  const uci = await waehleVariantenzug(uciName, fen, ohne, Math.random, plan.chess960);
  if (!uci) return;
  const istExtra = extra.includes(uci);
  const nummer = String(b.extrazuege + 1).padStart(2, "0");
  if (istExtra) await foto(lauf, b, ordner, `${nummer}_vorher`);
  const soll = await erwartet(plan, fen, uci);
  if (!(await tippeZug(lauf, uci, plan))) b.funde.push(`Zug ${uci} (${soll}) nicht tippbar`);
  const nach = await warteAufZug(lauf, p.id, p.zuege.length);
  if (!istExtra) return;
  b.extrazuege++;
  await lauf.seite.waitForTimeout(ZEICHNEN_MS);
  await foto(lauf, b, ordner, `${nummer}_nachher`);
  await pruefeZeichnung(lauf, plan, b, nummer);
  const gespielt = nach?.zuege[p.zuege.length] ?? "(kein Zug)";
  if (ohneZeichen(gespielt) !== ohneZeichen(soll))
    b.funde.push(`Extrazug ${uci}: erwartet ${soll}, gespeichert ${gespielt}`);
}

/**
 * Spielt die offene Partie der Variante. Ausgabe: Befund mit Zahl der Extrazüge, Funden und Fotos.
 * Sonderfälle: Eigene Brettkomponenten (Nebel, Ente, Tandem) spielt varianteneigen.ts.
 */
export async function spieleVariante(
  lauf: Lauf,
  plan: Variantenplan,
  ordner: string,
): Promise<Variantenbefund> {
  const b: Variantenbefund = { kennung: plan.kennung, extrazuege: 0, funde: [], fotos: [] };
  await lauf.seite.waitForTimeout(ZEICHNEN_MS);
  await foto(lauf, b, ordner, "00_start");
  while (Date.now() < lauf.frist) {
    if ((await liesLage(lauf.seite)).bild !== "partie") break;
    if (await raeumeAuf(lauf)) continue;
    const p = (await liesSpeicher(lauf.seite)).partie;
    if (p?.ende) {
      await beendet(lauf, b, ordner, p);
      return b;
    }
    if (!p?.laeuft) {
      await lauf.seite.waitForTimeout(TAKT_MS);
      continue;
    }
    if (p.zuege.length >= HOECHSTENS_HALBZUEGE) break;
    if (plan.uci === null) await spieleEigenenZug(lauf, plan, b, ordner);
    else await ffishZug(lauf, plan, p, b, ordner);
    await lauf.seite.waitForTimeout(TAKT_MS);
  }
  await foto(lauf, b, ordner, "99_abbruch");
  if (b.extrazuege < 1) b.funde.push("kein Extrazug gespielt");
  return b;
}

/** Ende der Partie: Foto, Meldung im Status, Art des Endes. */
async function beendet(lauf: Lauf, b: Variantenbefund, ordner: string, p: Partielage) {
  await lauf.seite.waitForTimeout(ZEICHNEN_MS);
  await foto(lauf, b, ordner, "98_ende");
  b.ende = `${p.ende ?? "?"}${p.sieger ? ` (${p.sieger})` : ""}`;
  const blende = lauf.seite.getByTestId("ergebnisblende");
  b.endtext = (await blende.innerText({ timeout: 3000 }).catch(() => "")).replace(/\s+/g, " ");
  if (b.extrazuege < 1) b.funde.push("kein Extrazug gespielt");
}
