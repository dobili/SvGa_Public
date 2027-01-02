/**
 * Lage der Wörter in einem Fenster des Spiels (Befunde N143 bis N145, 28.12.2026): Kein Wort bricht
 * mitten durch, keins ragt aus dem Fenster, keine zwei Texte liegen übereinander.
 * Rolle im Gesamtbild: Prüfhilfe für abenteuer-spielmenue, -tagebuchseiten und -zeitfenster.
 */
import type { Locator } from "@playwright/test";

/**
 * Wörter, die mitten durch brechen („bricht: Geräusche“). Ein Bruch am weichen Trennzeichen
 * (texte/wortfugen.ts) ist gewollt: Geprüft werden die Teile dazwischen.
 */
export function wortbrueche(fenster: Locator): Promise<string[]> {
  return fenster.evaluate((wurzel) => {
    const SPIEL = 2; // Pixel, um die sich Zeilenkästen unterscheiden dürfen
    const STRICH = 0.6; // so breit ist ein Trennstrich höchstens, in Schriftgrößen
    const funde = new Set<string>();
    const lauf = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    for (let k = lauf.nextNode(); k; k = lauf.nextNode()) {
      const eltern = k.parentElement;
      if (!eltern?.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }))
        continue;
      if (eltern.getBoundingClientRect().height <= 1) continue; // nur für Vorleser
      const text = k.textContent ?? "";
      const strich = STRICH * parseFloat(getComputedStyle(eltern).fontSize);
      for (const m of text.matchAll(/[^\s\-–/\u00ad]+/g)) {
        const bereich = document.createRange();
        bereich.setStart(k, m.index);
        bereich.setEnd(k, m.index + m[0].length);
        const teile = [...bereich.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
        // Der Trennstrich davor gehört im Kasten schon zum nächsten Teil.
        if (text[m.index - 1] === "\u00ad" && teile.length > 1 && (teile[0]?.width ?? 0) < strich)
          teile.shift();
        const oben = teile[0]?.top ?? 0;
        if (teile.some((r) => Math.abs(r.top - oben) > SPIEL)) funde.add(`bricht: ${m[0]}`);
      }
    }
    return [...funde];
  });
}

/** Befunde in Worten; leer, wenn alles passt. Beispiel: „bricht: Geräusche“. */
export async function textfehler(fenster: Locator): Promise<string[]> {
  return [...(await wortbrueche(fenster)), ...(await lagefehler(fenster))];
}

/** Wörter, die aus dem Fenster ragen oder übereinanderliegen. */
function lagefehler(fenster: Locator): Promise<string[]> {
  return fenster.evaluate((wurzel) => {
    const SPIEL = 2; // Pixel, um die sich Zeilenkästen berühren dürfen
    const funde: string[] = [];
    const rand = wurzel.getBoundingClientRect();
    const kaesten: { text: string; knoten: Node; r: DOMRect }[] = [];
    const lauf = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
    for (let k = lauf.nextNode(); k; k = lauf.nextNode()) {
      const eltern = k.parentElement;
      // Zugeklapptes zählt nicht; „Doch nicht“ klebt unten über dem gerollten Inhalt (sticky).
      if (!eltern?.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }))
        continue;
      if (eltern.getBoundingClientRect().height <= 1) continue; // nur für Vorleser
      let klebt = false;
      for (let e: Element | null = eltern; e && e !== wurzel; e = e.parentElement)
        klebt ||= getComputedStyle(e).position === "sticky";
      if (klebt) continue;
      const text = k.textContent ?? "";
      for (const m of text.matchAll(/[^\s\-–/]+/g)) {
        const bereich = document.createRange();
        bereich.setStart(k, m.index);
        bereich.setEnd(k, m.index + m[0].length);
        const teile = [...bereich.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
        const [erster] = teile;
        if (!erster) continue;
        if (erster.right > rand.right || erster.left < rand.left) funde.push(`ragt: ${m[0]}`);
        kaesten.push({ text: m[0], knoten: k, r: erster });
      }
    }
    for (const [i, a] of kaesten.entries())
      for (const b of kaesten.slice(i + 1)) {
        if (a.knoten === b.knoten) continue;
        const breit = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const mitte = Math.abs((a.r.top + a.r.bottom) / 2 - (b.r.top + b.r.bottom) / 2);
        if (breit > SPIEL && mitte < Math.min(a.r.height, b.r.height) / 2)
          funde.push(`übereinander: ${a.text} / ${b.text}`);
      }
    return [...new Set(funde)];
  });
}
