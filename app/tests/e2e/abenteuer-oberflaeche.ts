/**
 * Oberflächenprüfung des Schach-Abenteuers je Fenster (Spieltest P4, 7.12.2026): misst in jedem
 * Fenster Überlappungen und Überlauf, die Größe der Tippflächen, sichtbare Platzhalter und liest
 * die Befunde von axe (Kontrast, Namen) dazu.
 *
 * Warum: Der Autor testet die App auf dem Handy; ein Mensch sieht abgeschnittene Texte, Knöpfe
 * unter anderen Knöpfen und zu kleine Tippflächen sofort, ein Lauf sah sie bisher nur an wenigen
 * Fenstern (Regel: MENSCHLICHES_AUGE B15, B16, P8, P9). Gemessen wird nur die Anzeige; nichts
 * wird verändert.
 * Abhängigkeiten: abenteuer-affe.ts (Stand), @axe-core/playwright.
 * Beispiel: messeFenster(seite, "menue") → Befunde, etwa { art: "klein", text: "Zurück", ... }.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** Tippfläche, unter der ein Knopf ein Fund ist (Google: 28 pt Minimum, hier in CSS-Pixeln). */
export const MINDEST_TIPPFLAECHE = 28;
/** Tippfläche, die häufig benutzte Knöpfe haben sollen (Apple: 44 pt); darunter nur ein Hinweis. */
export const WUNSCH_TIPPFLAECHE = 44;

/** Art eines Befunds. */
export type Befundart =
  | "ausserhalb"
  | "textabschnitt"
  | "ueberlappung"
  | "verdeckt"
  | "klein"
  | "hinweisKlein"
  | "platzhalter"
  | "axe";

/** Ein Befund an einer Stelle der Oberfläche. */
export interface Befund {
  readonly art: Befundart;
  readonly fenster: string;
  readonly stelle: string;
  readonly text: string;
}

/** Was die Messung im Browser liefert (ohne Fenstername). */
interface RohBefund {
  readonly art: Befundart;
  readonly stelle: string;
  readonly text: string;
}

/**
 * Misst die sichtbare Oberfläche; läuft im Browser (keine Verweise nach außen).
 * Eingaben: Mindestmaß und Wunschmaß der Tippflächen. Ausgabe: Rohbefunde.
 */
function messeImBrowser(grenzen: { mindest: number; wunsch: number }): RohBefund[] {
  const funde: RohBefund[] = [];
  const kurz = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 60);
  const name = (e: Element) => {
    const id = e.getAttribute("data-testid");
    const kl = (e.getAttribute("class") ?? "").split(" ")[0] ?? "";
    return `${e.tagName.toLowerCase()}${id ? `[${id}]` : kl ? `.${kl}` : ""}`;
  };
  const sichtbar = (e: Element) => {
    const r = e.getBoundingClientRect();
    const st = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && st.visibility !== "hidden" && st.display !== "none";
  };
  const rollt = (e: Element): boolean => {
    for (let a = e.parentElement; a; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (/(auto|scroll)/.test(o.overflowX + o.overflowY) && a.scrollHeight > a.clientHeight)
        return true;
    }
    return false;
  };
  // Ein offenes Fenster deckt die Welt; gemessen wird nur, was der Finger im Fenster erreicht.
  const fenster = [
    ...document.querySelectorAll<HTMLElement>(
      ".abenteuer-menue, [data-testid='abenteuer-tagebuch'], [data-testid='abenteuer-dialog'], .abenteuer-ergebnis, [role=dialog]",
    ),
  ].filter(sichtbar);
  const wurzel: ParentNode =
    fenster.length > 0 ? (fenster[fenster.length - 1] as HTMLElement) : document;
  // Tippflächen und Überlappungen der bedienbaren Elemente.
  const knoepfe = [
    ...wurzel.querySelectorAll<HTMLElement>("button, [role=button], a[href], input, select"),
  ].filter((e) => !(e as HTMLButtonElement).disabled && sichtbar(e) && !e.closest("canvas"));
  for (const k of knoepfe) {
    // Ein Kästchen oder Regler im Beschriftungsfeld wird über das ganze Feld getippt.
    const flaeche = k.closest("label") ?? k;
    const r = flaeche.getBoundingClientRect();
    const text = kurz(k.getAttribute("aria-label") ?? flaeche.textContent ?? "");
    if (Math.min(r.width, r.height) < grenzen.mindest)
      funde.push({
        art: "klein",
        stelle: name(k),
        text: `${text} ${Math.round(r.width)}×${Math.round(r.height)}`,
      });
    else if (Math.min(r.width, r.height) < grenzen.wunsch)
      funde.push({
        art: "hinweisKlein",
        stelle: name(k),
        text: `${text} ${Math.round(r.width)}×${Math.round(r.height)}`,
      });
    // Nur Knöpfe, deren Mitte im Bild liegt; was weggerollt ist, erreicht der Finger durch Wischen.
    const mx = r.left + r.width / 2;
    const my = r.top + r.height / 2;
    if (mx >= 0 && my >= 0 && mx < innerWidth && my < innerHeight) {
      const x = mx;
      const y = my;
      const oben = document.elementFromPoint(x, y);
      if (oben && oben !== k && !k.contains(oben) && !oben.contains(k))
        funde.push({ art: "verdeckt", stelle: name(k), text: `${text} unter ${name(oben)}` });
    }
  }
  for (let i = 0; i < knoepfe.length; i++) {
    for (let j = i + 1; j < knoepfe.length; j++) {
      const a = knoepfe[i] as HTMLElement;
      const b = knoepfe[j] as HTMLElement;
      if (a.contains(b) || b.contains(a)) continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 4 && h > 4)
        funde.push({
          art: "ueberlappung",
          stelle: `${name(a)} / ${name(b)}`,
          text: `${kurz(a.textContent ?? "")} | ${kurz(b.textContent ?? "")}`,
        });
    }
  }
  // Text außerhalb des Bildes oder im Kasten abgeschnitten.
  for (const e of (wurzel === document
    ? document.body
    : (wurzel as HTMLElement)
  ).querySelectorAll<HTMLElement>("*")) {
    if (e.closest("canvas, svg, script, style") || !sichtbar(e)) continue;
    const eigen = [...e.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
    if (!eigen) continue;
    const r = e.getBoundingClientRect();
    if ((r.right > innerWidth + 1 || r.left < -1) && !rollt(e))
      funde.push({ art: "ausserhalb", stelle: name(e), text: kurz(e.textContent ?? "") });
    const st = getComputedStyle(e);
    const abgeschnitten =
      e.scrollWidth > e.clientWidth + 2 &&
      st.overflowX !== "visible" &&
      st.textOverflow !== "ellipsis" &&
      !/(auto|scroll)/.test(st.overflowX);
    if (abgeschnitten && e.clientWidth > 0)
      funde.push({ art: "textabschnitt", stelle: name(e), text: kurz(e.textContent ?? "") });
  }
  // Platzhalter wie {held} im sichtbaren Text.
  const sicht = document.body.innerText;
  for (const m of sicht.matchAll(/\{[A-Za-z_][\w.]*\}|\bundefined\b|\[object Object\]|\bNaN\b/g))
    funde.push({ art: "platzhalter", stelle: "text", text: m[0] });
  return funde;
}

/** Spult Einblendungen ans Ende, damit axe den fertigen Zustand misst. */
async function beruhige(seite: Page): Promise<void> {
  await seite.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
  });
}

/** Misst das gerade offene Fenster: Anzeige und axe (ernst und kritisch). */
export async function messeFenster(seite: Page, fenster: string): Promise<Befund[]> {
  await beruhige(seite);
  const roh = await seite.evaluate(messeImBrowser, {
    mindest: MINDEST_TIPPFLAECHE,
    wunsch: WUNSCH_TIPPFLAECHE,
  });
  const axe = await new AxeBuilder({ page: seite }).exclude("canvas").analyze();
  const ernst = axe.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map<RohBefund>((v) => ({
      art: "axe",
      stelle: v.id,
      text: v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 3)
        .join(" ; "),
    }));
  return [...roh, ...ernst].map((b) => ({ ...b, fenster }));
}

/** Schreibt Befunde als Bericht nach buch/arbeit/spieltest/p4/ (lokal, nie ins Repository). */
export function schreibeBefunde(name: string, befunde: readonly Befund[]): void {
  const ordner = join(process.cwd(), "..", "buch", "arbeit", "spieltest", "p4");
  mkdirSync(ordner, { recursive: true });
  writeFileSync(join(ordner, `${name}.json`), JSON.stringify(befunde, null, 1));
}
