/**
 * Oberflächentest des Reiters „Karten“ im Dashboard und des Karteneditors unter /admin/karten/
 * (Wunsch des Autors, 20.12.2026). Wie admin.spec.ts ohne Worker und Access: Playwright beantwortet
 * /api/admin/* selbst. Der Editor selbst ist nur in Bauten mit privatem Repository da
 * (skripte/baue-editor.mjs); sonst steht dort die Ersatzseite, und der zweite Test prüft nur sie.
 * Die Seite bekommt die Inhaltsregeln des Dashboards (worker/index.ts, ADMIN_CSP), damit der Editor
 * nachweislich mit ihnen läuft.
 */
import { expect, test } from "@playwright/test";
import { ADMIN_CSP } from "../../worker/index";

const EINSENDUNG = {
  id: 4,
  zeit: "2026-12-20T09:00:00Z",
  wer: "autor@example.org",
  notiz: "Tische im Diner enger",
  karten: "maple-falls-diner",
  stand: "eingearbeitet",
  bericht: "## Diner\n\n2 Tische verschoben.",
  aktualisiert: "2026-12-20T09:30:00Z",
  bilder: ["diner.png"],
  pins: [
    {
      id: "p1",
      datei: "maple-falls-diner.json",
      text: "Zaun fehlt",
      stand: "erledigt",
      antwort: "Zaun ergänzt",
    },
  ],
};
/** Ein Pixel als PNG (Vorschaubild). */
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test("Dashboard: Reiter Karten mit Einsendungen, Stand und Bericht", async ({ page }) => {
  await page.route("**/api/admin/uebersicht", (route) =>
    route.fulfill({
      json: {
        wer: "autor@example.org",
        neuesterBericht: null,
        laeufe: [],
        zahlen: [],
        eingerichtet: { mail: true, turnstile: true, bericht: true },
      },
    }),
  );
  await page.route("**/api/admin/meldungen**", (route) =>
    route.fulfill({ json: { meldungen: [] } }),
  );
  await page.route("**/api/admin/editor", (route) =>
    route.fulfill({ json: { einsendungen: [EINSENDUNG] } }),
  );
  let bildGeholt = false;
  await page.route("**/api/admin/editor/4/bild/diner.png", (route) => {
    bildGeholt = true;
    return route.fulfill({ body: PIXEL, contentType: "image/png" });
  });
  await page.goto("/admin/");
  await page.getByRole("button", { name: "Karten" }).click();
  await expect(page.getByRole("link", { name: "Editor öffnen" })).toHaveAttribute(
    "href",
    "/admin/karten/",
  );
  await expect(page.getByText("maple-falls-diner")).toBeVisible();
  await page.getByRole("button", { name: /Nr\. 4 vom/ }).click();
  await expect(page.getByText("2 Tische verschoben.")).toBeVisible();
  await expect(page.getByRole("img", { name: "diner.png" })).toBeVisible();
  await expect(page.getByText("Zaun fehlt")).toBeVisible();
  await expect(page.getByText("Zaun ergänzt")).toBeVisible();
  expect(bildGeholt).toBe(true);
});

test("Karteneditor unter /admin/karten/: läuft mit den Regeln des Dashboards und schickt an den Chat", async ({
  page,
}) => {
  test.slow();
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") fehler.push(m.text());
  });
  await page.route("**/admin/karten/", async (route) => {
    const antwort = await route.fetch();
    await route.fulfill({
      response: antwort,
      headers: { ...antwort.headers(), "content-security-policy": ADMIN_CSP },
    });
  });
  await page.goto("/admin/karten/");
  const mitDaten = await page.locator("#anchat").count();
  if (!mitDaten) {
    await expect(
      page.getByRole("heading", { name: "Editordaten fehlen in diesem Bau" }),
    ).toBeVisible();
    return;
  }
  await expect(page.locator("#kartenliste")).toContainText("Diner", { timeout: 60000 });
  await expect(page.locator("#anchat")).toBeVisible();
  let gesendet: { notiz: string; aenderungen: { format: string } } | null = null;
  await page.route("**/api/admin/editor", async (route) => {
    gesendet = route.request().postDataJSON() as typeof gesendet;
    await route.fulfill({ json: { ok: true, id: 7 } });
  });
  // Ohne Änderung schickt der Knopf nichts.
  await page.locator("#anchat").click();
  await expect(page.locator("#status")).toContainText("Noch keine Änderungen");
  expect(gesendet).toBeNull();
  // Ein Objekt der Karte eine Kachel nach rechts, dann schicken (Notiz über die Rückfrage).
  await page.evaluate(() => {
    type Editor = {
      zustand: { auswahl: Set<string> };
      szene: () => { objekte: { _uid: string }[] };
      verschiebe: (dx: number, dy: number) => void;
    };
    const ke = (window as unknown as { KE: Editor }).KE;
    const erstes = ke.szene().objekte[0];
    if (erstes) ke.zustand.auswahl = new Set([erstes._uid]);
    ke.verschiebe(16, 0);
  });
  page.once("dialog", (d) => void d.accept("Probe aus dem Test"));
  await page.locator("#anchat").click();
  await expect(page.locator("#status")).toContainText("Einsendung 7");
  expect(gesendet).toMatchObject({
    notiz: "Probe aus dem Test",
    aenderungen: { format: "karteneditor-aenderungen" },
  });
  expect(fehler.filter((f) => /Content Security Policy|Refused/.test(f))).toEqual([]);
});

test("Karteneditor Stufe 2: Prüfampel, Zeit und Stand, Probelauf", async ({ page }) => {
  test.slow();
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  await page.goto("/admin/karten/");
  test.skip(
    !(await page.locator("#anchat").count()),
    "Bau ohne Editordaten (kein privates Repository)",
  );
  await page.waitForFunction(() =>
    Boolean((window as unknown as { KE?: { zustand?: { daten?: unknown } } }).KE?.zustand?.daten),
  );
  type Editor = {
    oeffne: (d: string) => void;
    szene: () => {
      karte: string;
      ausloeser: { name: string }[];
      figuren: { name: string }[];
      raster: string[];
    };
    pruefe: (s: unknown) => { stufe: string; art: string }[];
    regel: (k: string, n: string) => { art?: string } | null;
    ankunftsort: (s: unknown, n: string) => { x: number; y: number };
    fuegeEin: (k: string, x: number, y: number) => void;
    rueckgaengig: () => void;
    markierungen: (s: unknown) => { liste: string; name: string }[];
    probe: () => { x: number; y: number } | null;
    probelauf: () => void;
    imProbelauf: () => boolean;
    zustand: {
      daten: {
        moebel: Record<
          string,
          { kollision?: boolean; breite: number; hoehe: number; umgebung?: boolean }
        >;
      };
      zeitstand?: unknown;
      heldprobe: unknown;
    };
  };
  const ergebnis = await page.evaluate(() => {
    const ke = (window as unknown as { KE: Editor }).KE;
    ke.oeffne("maple-falls-diner.json");
    const sauber = ke.pruefe(ke.szene()).filter((b) => b.stufe === "rot").length;
    const szene = ke.szene();
    const name =
      szene.ausloeser.find((a) => ke.regel(szene.karte, a.name)?.art === "uebergang")?.name ?? "";
    const an = ke.ankunftsort(szene, name);
    // Alle Kacheln um die Ankunft werden Wand (Raster „#“): dann ist kein Feld frei, auch keine
    // Standlage zwischen feinen Sperren (freiMitMitte), und drinnen ist nichts erreichbar.
    const raster = ke.szene().raster;
    const vorher = [...raster];
    for (let y = an.y - 1; y <= an.y + 1; y++) {
      const zeile = [...(raster[y] ?? "")];
      for (let x = an.x - 1; x <= an.x + 1; x++) if (zeile[x] !== undefined) zeile[x] = "#";
      raster[y] = zeile.join("");
    }
    const zugestellt = ke.pruefe(ke.szene()).map((b) => b.art);
    vorher.forEach((z, i) => (raster[i] = z));
    ke.zustand.zeitstand = { an: true, stunde: 13, variablen: {} };
    const mitStand = ke.markierungen(ke.szene()).filter((m) => m.liste === "figuren").length;
    ke.zustand.zeitstand = { an: false, stunde: 13, variablen: {} };
    const ohneStand = ke.markierungen(ke.szene()).filter((m) => m.liste === "figuren").length;
    ke.zustand.heldprobe = null;
    ke.probelauf();
    return { sauber, zugestellt, mitStand, ohneStand, start: { ...ke.probe() } };
  });
  expect(ergebnis.sauber).toBe(0);
  expect(ergebnis.zugestellt).toContain("Ankunft");
  expect(ergebnis.zugestellt).toContain("Erreichbar");
  // Mama steht im Diner nur unter ihrer Bedingung (orte.json `wenn`), ohne Stand immer.
  expect(ergebnis.mitStand).toBeLessThan(ergebnis.ohneStand);
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(1000);
  await page.keyboard.up("ArrowUp");
  const nachher = await page.evaluate(() => (window as unknown as { KE: Editor }).KE.probe());
  // Tempo der App: 56 Pixel je Sekunde (szene.ts), mit Spielraum für den Takt des Browsers.
  expect((ergebnis.start.y ?? 0) - (nachher?.y ?? 0)).toBeGreaterThan(40);
  expect((ergebnis.start.y ?? 0) - (nachher?.y ?? 0)).toBeLessThan(70);
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => (window as unknown as { KE: Editor }).KE.imProbelauf())).toBe(
    false,
  );
  expect(fehler).toEqual([]);
});

/** Zugriff auf den Editor im Browser (nur, was die Tests der Stufe 3 brauchen). */
type Editor3 = {
  oeffne: (d: string) => void;
  szene: () => {
    belebung: { name: string; _uid: string; eigenschaften?: Record<string, string> }[];
    objekte: { _uid: string }[];
  };
  zustand: { auswahl: Set<string>; ansicht: { zoom: number } };
  pruefe: (s: unknown) => { art: string; stufe: string }[];
  setzeLaufpunkt: (e: unknown, p: string, f: number[]) => void;
  spieleLaufweg: (e: unknown) => void;
  bearbeiteLaufpunkt: (e: unknown, aktion: string, i: number, f?: number[]) => void;
  aendereLaufweg: (
    e: unknown,
    name: string,
    tu: (w: { art: string; halte: Record<string, number> }) => void,
  ) => void;
  laufLage: (w: unknown, t: number) => number[] | null;
  laufpunkte: (e: unknown) => unknown;
  setzePin: (x: number, y: number, text: string) => string;
  ladePins: () => Promise<void>;
  ladeVerlauf: (d?: string) => Promise<{ staende: unknown[] }>;
  unterschiede: (
    a: unknown,
    b: unknown,
  ) => { neu: unknown[]; weg: unknown[]; verschoben: unknown[] };
  meldeAenderung: (t?: string) => void;
};

test("Karteneditor Stufe 3: Pins, Laufweg, Verlauf, Was ist das?", async ({ page }) => {
  test.slow();
  const fehler: string[] = [];
  page.on("pageerror", (e) => fehler.push(e.message));
  const post: { daten: { aenderungen: { pins?: { text: string }[] } } | null } = { daten: null };
  await page.route("**/api/admin/editor", async (route) => {
    post.daten = route.request().postDataJSON() as typeof post.daten;
    await route.fulfill({ json: { ok: true, id: 9 } });
  });
  await page.route("**/api/admin/editor/pins", (route) =>
    route.fulfill({
      json: {
        pins: [
          {
            id: "p9",
            datei: "maple-falls-diner.json",
            x: 80,
            y: 120,
            text: "Zaun?",
            foto: false,
            stand: "beantwortet",
            antwort: "Zaun ergänzt",
          },
        ],
      },
    }),
  );
  await page.goto("/admin/karten/");
  test.skip(
    !(await page.locator("#anchat").count()),
    "Bau ohne Editordaten (kein privates Repository)",
  );
  await page.waitForFunction(() =>
    Boolean((window as unknown as { KE?: { zustand?: { daten?: unknown } } }).KE?.zustand?.daten),
  );
  // Pin: setzen, mit der Einsendung schicken, Antwort des Chats am Pin.
  await page.evaluate(() => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    ke().oeffne("maple-falls-diner.json");
    ke().setzePin(40, 60, "Tisch zu hoch?");
  });
  page.once("dialog", (d) => void d.accept(""));
  await page.locator("#anchat").click();
  await expect(page.locator("#status")).toContainText("Einsendung 9");
  expect(post.daten?.aenderungen.pins?.[0]?.text).toBe("Tisch zu hoch?");
  await page.evaluate(() => (window as unknown as { KE: Editor3 }).KE.ladePins());
  const leinwand = page.locator("#leinwand");
  const punkt = await page.evaluate(() => {
    const r = (document.getElementById("leinwand") as HTMLCanvasElement).getBoundingClientRect();
    const a = (
      window as unknown as { KE: { zustand: { ansicht: { x: number; y: number; zoom: number } } } }
    ).KE.zustand.ansicht;
    return { x: r.left + (80 - a.x) * a.zoom, y: r.top + (120 - 8 - a.y) * a.zoom };
  });
  await page.mouse.click(punkt.x, punkt.y);
  await expect(page.locator(".pinfeld")).toContainText("Antwort: Zaun ergänzt");
  // Laufweg: Bis in die Wand → Ampel rot; Abspielen geht ohne Fehler.
  const laufweg = await page.evaluate(() => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    ke().oeffne("maple-falls-diner-tischset.json");
    const statist = ke()
      .szene()
      .belebung.find((b) => b.name === "kellnerin");
    const sauber = ke()
      .pruefe(ke().szene())
      .filter((b) => b.art === "Laufweg").length;
    if (!statist) return null;
    ke().setzeLaufpunkt(statist, "bis", [9, 0]);
    const danach = ke()
      .pruefe(ke().szene())
      .filter((b) => b.art === "Laufweg")
      .map((b) => b.stufe);
    ke().zustand.auswahl = new Set([statist._uid]);
    ke().spieleLaufweg(statist);
    return { sauber, danach, bis: statist.eigenschaften?.bis };
  });
  expect(laufweg).toMatchObject({ sauber: 0, bis: "9,0" });
  expect(laufweg?.danach).toContain("rot");
  await expect(page.locator(".laufwegfeld")).toContainText("Abspielen aus");
  // Mehrpunktweg (Freigabe 20.12.2026): Punkt anhängen und einfügen, Wegart, Halt; von und bis
  // bleiben erster und letzter Punkt; zurück auf zwei Punkte ohne Halt wird wieder von/bis.
  const mehrpunkt = await page.evaluate(() => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    const statist = ke()
      .szene()
      .belebung.find((b) => b.name === "kellnerin");
    if (!statist) return null;
    ke().setzeLaufpunkt(statist, "bis", [10, 4]);
    ke().bearbeiteLaufpunkt(statist, "anhaengen", 0, [10, 6]);
    ke().bearbeiteLaufpunkt(statist, "einfuegen", 0, [6, 4]);
    ke().aendereLaufweg(statist, "Wegart", (w) => {
      w.art = "runde";
      w.halte["6,4"] = 5;
    });
    const voll = { ...statist.eigenschaften };
    const lage = ke().laufLage(ke().laufpunkte(statist), 0.5);
    ke().aendereLaufweg(statist, "Wegart", (w) => {
      w.art = "hin_zurueck";
      w.halte = {};
    });
    ke().bearbeiteLaufpunkt(statist, "loeschen", 1);
    ke().bearbeiteLaufpunkt(statist, "loeschen", 2);
    ke().meldeAenderung();
    return { voll, lage, danach: { ...statist.eigenschaften } };
  });
  expect(mehrpunkt?.voll).toMatchObject({
    weg: "1,4 6,4 10,4 10,6",
    wegart: "runde",
    halt: "6,4:5",
    von: "1,4",
    bis: "10,6",
  });
  expect(mehrpunkt?.lage).toHaveLength(2);
  expect(mehrpunkt?.danach).toMatchObject({ von: "1,4", bis: "10,4" });
  expect(mehrpunkt?.danach).not.toHaveProperty("weg");
  await expect(page.locator(".laufwegfeld")).toContainText("2 Punkte, hin und zurück");
  // Verlauf: frühere Stände der Diner-Karte aus dem Bau, Unterschiede zum Stand im Editor.
  const verlauf = await page.evaluate(async () => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    ke().oeffne("maple-falls-diner.json");
    const v = await ke().ladeVerlauf();
    return { zahl: v.staende.length };
  });
  expect(verlauf.zahl).toBeGreaterThan(0);
  await page.evaluate(() =>
    (window as unknown as { KE: { zeichnePanel: () => void } }).KE.zeichnePanel(),
  );
  await page.locator(".verlauf summary").click();
  await page.locator(".verlauf select").selectOption(String(verlauf.zahl - 1));
  await expect(page.locator(".verlauf")).toContainText("verschoben (gelb)");
  await page.locator(".verlauf button", { hasText: "Schieber" }).click();
  // Was ist das?: Katalogeintrag und Wiki-Link zum gewählten Objekt.
  await page.evaluate(() => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    const erstes = ke().szene().objekte[0];
    if (!erstes) return;
    ke().zustand.auswahl = new Set([erstes._uid]);
    ke().meldeAenderung();
  });
  await expect(page.locator(".wasistdas summary")).toHaveText("Was ist das?");
  const link = await page.locator(".wikilinks a").first().getAttribute("href");
  expect(link).toContain("/admin/?wiki=spiel&seite=");
  await expect(leinwand).toBeVisible();
  expect(fehler).toEqual([]);
});

test("Karteneditor auf dem Handy: untereinander, zwei Finger zoomen", async ({ browser }) => {
  test.slow();
  const kontext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const seite = await kontext.newPage();
  await seite.goto("/admin/karten/");
  test.skip(
    !(await seite.locator("#anchat").count()),
    "Bau ohne Editordaten (kein privates Repository)",
  );
  await seite.waitForFunction(() =>
    Boolean((window as unknown as { KE?: { zustand?: { daten?: unknown } } }).KE?.zustand?.daten),
  );
  await seite.evaluate(() =>
    (window as unknown as { KE: Editor3 }).KE.oeffne("maple-falls-diner.json"),
  );
  await expect(seite.locator("#bibliothek")).toBeHidden();
  await expect(seite.locator("#pinknopf")).toBeVisible();
  const breite = await seite.evaluate(() => document.documentElement.scrollWidth);
  expect(breite).toBeLessThanOrEqual(390);
  // Zwei Finger auseinander: Zoom wächst.
  const zoom = await seite.evaluate(() => {
    const ke = () => (window as unknown as { KE: Editor3 }).KE;
    const l = document.getElementById("leinwand") as HTMLCanvasElement;
    const r = l.getBoundingClientRect();
    const vorher = ke().zustand.ansicht.zoom;
    const finger = (id: number, x: number) =>
      new Touch({ identifier: id, target: l, clientX: r.left + x, clientY: r.top + 100 });
    const sende = (art: string, a: number, b: number) =>
      l.dispatchEvent(
        new TouchEvent(art, {
          touches: [finger(1, a), finger(2, b)],
          changedTouches: [finger(1, a), finger(2, b)],
          cancelable: true,
          bubbles: true,
        }),
      );
    sende("touchstart", 150, 200);
    sende("touchmove", 120, 230);
    sende("touchmove", 90, 260);
    sende("touchend", 90, 260);
    return { vorher, nachher: ke().zustand.ansicht.zoom };
  });
  expect(zoom.nachher).toBeGreaterThan(zoom.vorher);
  await kontext.close();
});
