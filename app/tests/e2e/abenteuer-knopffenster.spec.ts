/**
 * Fenster mit Pflichtknopf zeigen ihren Knopf immer (Wunsch des Autors, 25.11.2026): Beim Fund
 * eines weißen Bauern war das Fenster ein Drittel hoch, das Bild unten abgeschnitten, „Weiter“
 * nur nach Rollen zu sehen, und unten standen Steuerkreuz und „Ansehen“. Gemessen wird je Fenster:
 * Der Knopf liegt ohne Rollen ganz im Bild und ist oben auf (nichts deckt ihn), Bilder sind ganz
 * zu sehen, Steuerkreuz und Aktionsknopf ruhen. Fenster: Fundbild, Großbild im Dialog,
 * Gedächtnisstellung, Vorführung (mit ◀ ▶), Belohnung und Ergebnis (Ergebniskarte), Tagebuchseite,
 * Partievorbereitung (Deckwahl), Laden.
 * Die Fenster werden mit dem Aufbau ihrer Komponenten (oberwelt/*.tsx) über die echte Welt
 * gelegt, damit jede Lage in einem Lauf und mit langem Inhalt geprüft wird; Stil und Lage kommen
 * aus den echten Stildateien. 390 × 844 hoch, dasselbe mit den sicheren Rändern eines iPhone,
 * 375 × 667 hoch, iPhone 15 und Pixel 7 quer.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { foto, geraet } from "./abenteuer-quer";

/** Ein hohes und ein breites Bild (Pixelbild eines Bauern, als SVG). */
const HOCH =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="720"><rect width="240" height="720" fill="#eadcb8"/><circle cx="120" cy="200" r="70" fill="#fff" stroke="#000"/><rect x="50" y="600" width="140" height="100" fill="#fff" stroke="#000"/></svg>',
  );
const BREIT =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300"><rect width="900" height="300" fill="#5b86c4"/></svg>',
  );
/** Ein langer Text, wie ihn eine Belohnung mit Nadel und Kipppunkt zeigt. */
const LANG = "Du hast gewonnen. ".repeat(40);

interface Fenster {
  readonly name: string;
  /** HTML des Fensters; es wird in die Welt gelegt (oder, mit `ueberBody`, an body). */
  readonly html: string;
  readonly knopf: string;
  /** Weitere Knöpfe, die ebenso ganz im Bild und oben auf liegen müssen (CSS-Auswahl). */
  readonly auch?: string;
  readonly bild?: string;
  /** Im Dialog stellt die Oberwelt das Steuerkreuz gar nicht erst auf (Oberwelt.tsx). */
  readonly mitKreuz?: boolean;
}

const FENSTER: readonly Fenster[] = [
  {
    name: "fundbild",
    html: `<section class="abenteuer-ergebnis abenteuer-meldung" role="status"><img class="abenteuer-fundbild" src="${HOCH}" alt=""><p>Ein weißer Bauer aus Holz, abgegriffen. Du steckst ihn ein.</p><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
    bild: ".abenteuer-fundbild",
  },
  {
    name: "fundbild-breit",
    html: `<section class="abenteuer-ergebnis abenteuer-meldung" role="status"><img class="abenteuer-fundbild" src="${BREIT}" alt=""><p>Eine alte Fahrkarte.</p><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
    bild: ".abenteuer-fundbild",
  },
  {
    name: "ergebnis",
    html: `<section class="abenteuer-ergebnis" role="status"><p><strong>${LANG}</strong></p><p>${LANG}</p><button type="button" class="knopf-haupt" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
  },
  {
    // Offene Partie (Ergebniskarten.tsx, Fortsetzungskarte): Quer deckte das Band von „Aufgeben“
    // den Knopf „Weiterspielen“ zu (Fund der Prüfrunde, 24.12.2026).
    name: "fortsetzung",
    html: `<section class="abenteuer-ergebnis" role="status"><p>Deine Partie läuft noch.</p><div class="knopfreihe"><button type="button" class="knopf-haupt" id="erster">Weiterspielen</button><button type="button" class="knopf-zweit" id="pflicht">Aufgeben</button></div></section>`,
    knopf: "#pflicht",
    auch: "#erster",
  },
  {
    // Zwei Knöpfe unter langem Text: Beide bleiben ohne Rollen im Bild, keiner deckt den anderen.
    name: "ergebnis-zwei-knoepfe",
    html: `<section class="abenteuer-ergebnis" role="status"><p><strong>${LANG}</strong></p><p>${LANG}</p><div class="knopfreihe"><button type="button" class="knopf-haupt" id="erster">Noch einmal ab Zug 23</button><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></div></section>`,
    knopf: "#pflicht",
    auch: "#erster",
  },
  {
    name: "tagebuchseite",
    html: `<section class="abenteuer-ergebnis abenteuer-tagebuchseite"><p class="abenteuer-handschrift">${LANG}</p><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
  },
  {
    // Aufbau wie Vorfuehrung.tsx (Befund des Autors 13.12.2026): Text, darunter ◀ ▶, darunter
    // „Weiter“; das Brett so groß, dass alles ohne Rollen Platz hat (vorfuehrung.css).
    name: "vorfuehrung",
    html: `<section class="abenteuer-ergebnis abenteuer-vorfuehrung abenteuer-vorfuehrung-folge" role="dialog"><p class="abenteuer-vorfuehrung-titel"><strong>${LANG.slice(0, 40)}</strong></p><div class="abenteuer-vorfuehrung-brett"><div style="aspect-ratio:1;background:#b89a5e"></div></div><div class="abenteuer-vorfuehrung-seite"><p class="abenteuer-vorfuehrung-satz">${LANG.slice(0, 120)}</p><div class="abenteuer-vorfuehrung-steuer"><button type="button" class="chip" id="zurueck">◀</button><button type="button" class="chip" id="vor">▶</button></div><div class="abenteuer-vorfuehrung-fuss"><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></div></div></section>`,
    knopf: "#pflicht",
    auch: "#zurueck, #vor",
  },
  {
    name: "gedaechtnis",
    html: `<section class="abenteuer-ergebnis abenteuer-vorfuehrung" role="dialog"><p>Stell die Stellung wieder auf.</p><div style="width:min(100%,90vh);aspect-ratio:1;background:#b89a5e"></div><p>Du hast 14 von 16 Figuren richtig.</p><button type="button" class="knopf-zweit" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
  },
  {
    name: "grossbild",
    html: `<section class="abenteuer-dialog" role="dialog"><figure class="abenteuer-grossansicht"><img src="${HOCH}" alt=""></figure><p class="abenteuer-dialog-text">„Erster Amerikanischer Schachkongress. New York, 1857.“ Ein Programmheft mit einem Adler auf dem Umschlag.</p><button type="button" class="abenteuer-dialog-weiter" id="pflicht">Weiter</button></section>`,
    knopf: "#pflicht",
    bild: ".abenteuer-grossansicht img",
    mitKreuz: true,
  },
  {
    // Partievorbereitung (Deckwahl.tsx) mit Steckbrief, Bedenkzeit und vielen Karten: Der letzte
    // Knopf „Ohne Karten spielen“ lag auf dem iPhone unter dem Bildrand (Befund des Autors,
    // 10.12.2026); das Fenster rechnete mit 100dvh statt mit der Höhe der Welt.
    name: "deckwahl",
    html: `<section class="abenteuer-menue" role="dialog"><div class="abenteuer-menue-inhalt abenteuer-deckwahl-inhalt"><h2>Clara</h2><div class="abenteuer-steckbrief"><ul><li>Lieblingseröffnung: Italienische Partie</li><li>Schwäche: den König passiv gelassen</li></ul></div><h3>Bedenkzeit</h3><div class="abenteuer-deck">${'<button type="button" class="abenteuer-karte">Schnellschach 10 + 5</button>'.repeat(3)}</div><p>${LANG.slice(0, 160)}</p><div class="abenteuer-deck">${'<button type="button" class="abenteuer-karte">Röntgenblick</button>'.repeat(8)}</div><p class="abenteuer-karte-erklaerung">Tippe eine Karte an, dann steht hier, was sie kann.</p></div><div class="abenteuer-menue-fuss"><button type="button" class="knopf-haupt" id="los">Mit Karten spielen</button><button type="button" class="knopf-zweit" id="pflicht">Ohne Karten spielen</button></div></section>`,
    knopf: "#pflicht",
    auch: "#los",
  },
  {
    name: "laden",
    html: `<section class="abenteuer-menue" role="dialog"><div class="abenteuer-menue-inhalt"><h2>Kiosk</h2><div class="abenteuer-deck">${'<button type="button" class="abenteuer-karte">Zitronenlimo · 5 Münzen</button>'.repeat(14)}</div></div><div class="abenteuer-menue-fuss"><button type="button" class="knopf-haupt" id="pflicht">Fertig</button></div></section>`,
    knopf: "#pflicht",
  },
];

/** Legt ein Fenster in die Welt und misst Knopf, Bild und Steuerkreuz. */
interface Messung {
  readonly knopfImBild: boolean;
  readonly knopfOben: boolean;
  readonly bildGanz: boolean;
  readonly kreuzSichtbar: boolean;
  readonly seiteRollt: boolean;
  /** Liegen Tagebuch- oder Menüknopf auf dem Fenster? */
  readonly knopfleisteDrauf: boolean;
  /** Rollt das Fenster seitlich (Inhalt breiter als das Fenster, Befund des Autors 10.12.2026)? */
  readonly rolltSeitlich: boolean;
}

async function miss(s: Page, f: Fenster, unten: number): Promise<Messung> {
  return s.evaluate(
    ({ html, knopf, auch, bild, unten }) => {
      document.getElementById("knopffenster-probe")?.remove();
      const huelle = document.createElement("div");
      huelle.id = "knopffenster-probe";
      huelle.style.display = "contents";
      huelle.innerHTML = html;
      document.querySelector(".abenteuer-welt")?.append(huelle);
      return new Promise<{
        knopfImBild: boolean;
        knopfOben: boolean;
        bildGanz: boolean;
        kreuzSichtbar: boolean;
        seiteRollt: boolean;
        knopfleisteDrauf: boolean;
        rolltSeitlich: boolean;
      }>((fertig) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const imBild = (r: DOMRect) =>
              r.top >= -0.5 &&
              r.left >= -0.5 &&
              r.bottom <= innerHeight - unten + 0.5 &&
              r.right <= innerWidth + 0.5 &&
              r.height > 0;
            /** Liegt der Knopf ganz im Bild, und trifft ein Tipp auf seine Mitte ihn selbst? */
            const frei = (k: Element | null) => {
              const r = k?.getBoundingClientRect();
              const oben = r
                ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
                : null;
              return { imBild: !!r && imBild(r), oben: !!oben && !!k && k.contains(oben) };
            };
            const alle = [knopf, ...(auch ? [auch] : [])].flatMap((a) => [
              ...document.querySelectorAll(a),
            ]);
            const knoepfe = alle.map(frei);
            const b = bild ? document.querySelector(bild)?.getBoundingClientRect() : null;
            const kreuz = document.querySelector(".abenteuer-steuerkreuz");
            const kreuzSichtbar = kreuz ? getComputedStyle(kreuz).visibility !== "hidden" : false;
            const probe = huelle.firstElementChild;
            const fenster = probe?.getBoundingClientRect();
            const drauf = [
              ...document.querySelectorAll(".abenteuer-menueknopf, .abenteuer-tagebuchknopf"),
            ].some((e) => {
              const q = e.getBoundingClientRect();
              if (!fenster || getComputedStyle(e).visibility === "hidden" || q.width === 0)
                return false;
              return (
                q.left < fenster.right - 1 &&
                q.right > fenster.left + 1 &&
                q.top < fenster.bottom - 1 &&
                q.bottom > fenster.top + 1
              );
            });
            fertig({
              knopfImBild: knoepfe.length > 0 && knoepfe.every((k) => k.imBild),
              knopfOben: knoepfe.length > 0 && knoepfe.every((k) => k.oben),
              bildGanz: b === undefined || b === null ? true : imBild(b) && b.height > 60,
              kreuzSichtbar,
              seiteRollt: document.scrollingElement
                ? document.scrollingElement.scrollHeight > innerHeight + 1
                : false,
              knopfleisteDrauf: drauf,
              rolltSeitlich: probe ? probe.scrollWidth > probe.clientWidth + 1 : false,
            });
          }),
        ),
      );
    },
    { html: f.html, knopf: f.knopf, auch: f.auch ?? null, bild: f.bild ?? null, unten },
  );
}

/** Sichere Ränder eines iPhone im Hochformat (Notch 47 px mal 1,4, Home-Leiste 34 px). */
const IPHONE_RAND = { oben: 66, unten: 34 } as const;

/**
 * Prüft alle Fenster. `rand` stellt die sicheren Ränder eines Geräts nach (basis.css,
 * --sicher-oben und --sicher-unten; env() lässt sich im Testbrowser nicht setzen).
 */
async function pruefeAlle(s: Page, rand = { oben: 0, unten: 0 }): Promise<void> {
  test.slow();
  await starteMitStand(s, { ...GRUNDSTAND, dialogvariablen: EINLEITUNG_GESEHEN });
  if (rand.oben > 0 || rand.unten > 0) {
    await s.addStyleTag({
      content: `:root { --sicher-oben: ${rand.oben}px !important; --sicher-unten: ${rand.unten}px !important; }`,
    });
  }
  await expect(s.getByTestId("abenteuer-steuerkreuz").or(s.locator(".abenteuer-steuerkreuz")))
    .toBeVisible({ timeout: 20000 })
    .catch(() => undefined);
  const befunde: string[] = [];
  for (const f of FENSTER) {
    const m = await miss(s, f, rand.unten);
    // Mit QUER_FOTOS=ORDNER ein Foto je Fenster (abenteuer-quer.ts).
    await foto(s, `knopffenster-${f.name}`, `${s.viewportSize()?.width ?? 0}`);
    const erwartet = {
      knopfImBild: true,
      knopfOben: true,
      bildGanz: true,
      kreuzSichtbar: f.mitKreuz === true ? m.kreuzSichtbar : false,
      seiteRollt: false,
      // Laden, Deckwahl und das Großbild im Dialog decken den Bildschirm; die Leiste liegt dort
      // darüber oder fehlt (quer beginnt das Menüfenster oben, abenteuer.css; eigene Regeln).
      knopfleisteDrauf:
        ["laden", "deckwahl"].includes(f.name) || f.mitKreuz === true ? m.knopfleisteDrauf : false,
      rolltSeitlich: false,
    };
    if (JSON.stringify(m) !== JSON.stringify(erwartet)) {
      befunde.push(`${f.name}: ${JSON.stringify(m)}`);
    }
  }
  expect(befunde).toEqual([]);
}

test("hoch 390 × 844: Pflichtknöpfe ohne Rollen sichtbar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pruefeAlle(page);
});

// Befund des Autors (10.12.2026): Auf dem iPhone lag „Ohne Karten spielen“ unter dem Bildrand.
test("hoch 390 × 844 mit iPhone-Rändern: Pflichtknöpfe ohne Rollen sichtbar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pruefeAlle(page, IPHONE_RAND);
});

test("klein 375 × 667: Pflichtknöpfe ohne Rollen sichtbar", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await pruefeAlle(page);
});

for (const [name, g] of [
  ["iPhone 15 quer", geraet("iPhone 15 landscape")],
  ["Pixel 7 quer", geraet("Pixel 7 landscape")],
] as const) {
  test.describe(name, () => {
    test.use(g);
    test("quer: Pflichtknöpfe ohne Rollen sichtbar", async ({ page }) => {
      await pruefeAlle(page);
    });
  });
}
