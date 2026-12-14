/**
 * Kein waagerechter Überlauf in den Fenstern des Abenteuers (Befund des Autors, 10.12.2026: Im
 * Dialog mit Ambrose stand „Im Buch nachlesen“ zu weit rechts, das Fenster rollte seitlich, Text
 * und „Weiter“ waren links angeschnitten). Gemessen wird je Fenster und Breite (320 bis 390 px):
 * Das Fenster rollt nicht seitlich (scrollWidth), und kein Knopf, keine Knopfzeile, kein Kopf
 * ragt über seinen Rand. Die Fenster werden mit dem Aufbau ihrer Komponenten (dialog/Dialog.tsx,
 * dialog/ImBuchKnopf.tsx, oberwelt/Vorfuehrung.tsx, oberwelt/Deckwahl.tsx) und langem Inhalt in die
 * echte Welt gelegt; Stil und Lage kommen aus den echten Stildateien.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Breiten der Handys im Hochformat (iPhone SE 1. Generation bis iPhone 15). */
const BREITEN = [320, 360, 375, 390] as const;
const HOEHE = 740;
/** Größtes Porträt im Dialogkopf (Porträtblatt, Portraet.tsx, abenteuer-portraet-gross). */
const BUCH = `<button type="button" class="knopf-zweit abenteuer-dialog-buch"><svg width="18" height="18"></svg>Im Buch nachlesen</button>`;
const LANG = "Erste Frage: Wie viele Angreifer am König, wie viele Verteidiger? Du brauchst mehr. ";

const FENSTER: Readonly<Record<string, string>> = {
  // Ambrose mit großem Porträt, Name, geflüstert und Buchknopf (Befund 10.12.2026).
  dialog_buchknopf: `<section class="abenteuer-dialog" role="dialog"><div class="abenteuer-dialog-kopf" data-erscheinung="geist"><span class="abenteuer-dialog-portraet abenteuer-portraet-gross abenteuer-portraet-blatt"></span><p class="abenteuer-dialog-sprecher">Ambrose<span class="abenteuer-dialog-fluestern">nur du hörst ihn</span></p>${BUCH}</div><p class="abenteuer-dialog-text">${LANG}</p><button type="button" class="abenteuer-dialog-weiter">Weiter</button></section>`,
  // Antworten mit langen Wörtern und vielen Zeichen.
  dialog_wahlen: `<section class="abenteuer-dialog" role="dialog"><div class="abenteuer-dialog-kopf"><span class="abenteuer-dialog-portraet abenteuer-portraet-gross"></span><p class="abenteuer-dialog-sprecher">Mrs. Albescu-Montgomery</p>${BUCH}</div><p class="abenteuer-dialog-text">${LANG}</p><div class="abenteuer-dialog-wahlen"><button type="button">„Schachweltmeisterschaftsvorbereitungsturnier!“</button><button type="button">${LANG}</button></div></section>`,
  // Vorführung: Text, darunter ◀ ▶, darunter „Weiter“ (Vorfuehrung.tsx, vorfuehrung.css).
  vorfuehrung: `<section class="abenteuer-ergebnis abenteuer-vorfuehrung abenteuer-vorfuehrung-folge" role="dialog"><p class="abenteuer-vorfuehrung-titel"><strong>Die Goldmünzen-Partie, Breslau 1912</strong></p><div class="abenteuer-vorfuehrung-seite"><p class="abenteuer-vorfuehrung-satz">${LANG}</p><div class="abenteuer-vorfuehrung-steuer"><button type="button" class="chip">◀</button><button type="button" class="chip">▶</button></div><div class="abenteuer-vorfuehrung-fuss"><button type="button" class="knopf-zweit">Weiter</button></div></div></section>`,
  // Partievorbereitung mit Bedenkzeit und Karten (Deckwahl.tsx).
  deckwahl: `<section class="abenteuer-menue" role="dialog"><div class="abenteuer-menue-inhalt"><h2>Clara</h2><div class="abenteuer-deck">${'<button type="button" class="abenteuer-karte">Schnellschach 10 + 5</button>'.repeat(3)}</div><div class="abenteuer-deck">${'<button type="button" class="abenteuer-karte">Röntgenblick</button>'.repeat(6)}</div></div><div class="abenteuer-menue-fuss"><button type="button" class="knopf-haupt">Mit Karten spielen</button><button type="button" class="knopf-zweit">Ohne Karten spielen</button></div></section>`,
};

/** Legt das Fenster in die Welt; Ausgabe: alle Überläufe als Text (leer: keiner). */
async function ueberlaeufe(seite: Page, html: string): Promise<string[]> {
  return seite.evaluate((inhalt) => {
    document.getElementById("ueberlauf-probe")?.remove();
    const huelle = document.createElement("div");
    huelle.id = "ueberlauf-probe";
    huelle.style.display = "contents";
    huelle.innerHTML = inhalt;
    document.querySelector(".abenteuer-welt")?.append(huelle);
    const fenster = huelle.firstElementChild as HTMLElement | null;
    if (!fenster) return ["kein Fenster"];
    const funde: string[] = [];
    if (fenster.scrollWidth > fenster.clientWidth + 1) {
      funde.push(`rollt seitlich: ${fenster.scrollWidth} > ${fenster.clientWidth}`);
    }
    const rand = fenster.getBoundingClientRect();
    const teile = fenster.querySelectorAll<HTMLElement>(
      "button, .knopfreihe, .knopfzeile, .abenteuer-dialog-kopf, .abenteuer-dialog-wahlen, .abenteuer-menue-fuss",
    );
    for (const e of teile) {
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.left < rand.left - 0.5 || r.right > rand.right + 0.5 || r.right > innerWidth + 0.5) {
        funde.push(
          `${e.className || e.tagName} „${(e.textContent ?? "").slice(0, 24)}“ ragt hinaus`,
        );
      }
    }
    return funde;
  }, html);
}

test("kein waagerechter Überlauf in Dialog- und Fensterknopfzeilen (320 bis 390 px)", async ({
  page,
}) => {
  test.slow();
  await page.setViewportSize({ width: BREITEN[BREITEN.length - 1] ?? 390, height: HOEHE });
  await starteMitStand(page, { ...GRUNDSTAND, dialogvariablen: EINLEITUNG_GESEHEN });
  await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 30000 });
  const befunde: string[] = [];
  for (const breite of BREITEN) {
    await page.setViewportSize({ width: breite, height: HOEHE });
    for (const [name, html] of Object.entries(FENSTER)) {
      for (const f of await ueberlaeufe(page, html)) befunde.push(`${breite} px, ${name}: ${f}`);
    }
  }
  expect(befunde).toEqual([]);
});
