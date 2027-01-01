/**
 * Lage der Wörter in einem Fenster des Spiels (Befunde N143 bis N145, 28.12.2026): Kein Wort bricht
 * mitten durch, keins ragt aus dem Fenster, keine zwei Texte liegen übereinander.
 * Rolle im Gesamtbild: Prüfhilfe für abenteuer-spielmenue, -tagebuchseiten und -zeitfenster.
 */
import type { Locator } from "@playwright/test";

/** Wörter, die bei 320 px und Schrift 150 % in keine Zeile passen und getrennt werden dürfen. */
const ZU_LANG = ["Landesmeisterschaft", "Kartensammlung"];

/** Befunde in Worten; leer, wenn alles passt. Beispiel: „bricht: Geräusche“. */
export function textfehler(fenster: Locator): Promise<string[]> {
  return fenster.evaluate((wurzel, zuLang) => {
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
        const darf = zuLang.some((w) => m[0].startsWith(w));
        if (!darf && teile.some((r) => Math.abs(r.top - erster.top) > SPIEL))
          funde.push(`bricht: ${m[0]}`);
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
  }, ZU_LANG);
}
