/**
 * Die Wegsperren S15 bis S17 des Schach-Abenteuers als Tabelle für die Oberflächentests, dazu die
 * gemeinsamen Schritte: Spielstand vor der Sperre, bis an den Übergang gehen, Fenster wegklicken.
 *
 * Warum: Alle drei Sperren laufen gleich ab (docs/spiel/32_Wegsperren.md, Abschnitt 0): Am
 * Übergang steht das Testteam, eine kurze Partie öffnet. Die Tests unterscheiden sich nur in
 * Karte, Richtung, Sätzen, Variablen und darin, ob ein Remis öffnet (S15, S16) oder als
 * Fehlversuch zählt (S17, „Endspiel gewinnen“); das steht hier an einer Stelle.
 * Abhängigkeiten: abenteuer-affe.ts (Spielstand), abenteuer-karte.ts (Felder aus den Karten).
 * Beispiel: SPERREN.s16 → Raststätte, Übergang „weiterGlasbruecke“ am Westrand, Imani spielt.
 */
import { expect, type Locator, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND } from "./abenteuer-affe";
import { feldVon, felderVon } from "./abenteuer-karte";

/** Eine Wegsperre mit allem, was die Tests von ihr wissen müssen. */
export interface Sperre {
  /** Nummer aus dem Konzept, für den Namen des Tests. */
  readonly nr: string;
  /** Karte (Dateiname ohne Endung) und Kennung des Orts. */
  readonly karte: string;
  readonly ort: string;
  readonly uebergang: string;
  /** Taste zum Übergang und Schritt je Kachel in x (+1 nach rechts, −1 nach links). */
  readonly taste: "ArrowRight" | "ArrowLeft";
  readonly schritt: 1 | -1;
  /** Figur unter dem Weg; der Held geht in der Reihe direkt über ihr. */
  readonly unten: string;
  /** So viele Kacheln vor dem Übergang beginnt der Held. */
  readonly anlauf: number;
  /** Dialogvariablen, mit denen die Truppe dasteht. */
  readonly voraussetzung: Readonly<Record<string, boolean>>;
  /** Stamm der Variablen („testteamWald“ → testteamWaldDurch, …Gesehen, …Niederlagen). */
  readonly stamm: string;
  /** Stichworte aus dem ersten Treffen, dem Angebot und der Antwort auf „Später.“. */
  readonly erste: string;
  readonly angebot: string;
  readonly spaeter: string;
  /** Meldungen nach dem ersten Gespräch, in dieser Reihenfolge. */
  readonly meldungen: readonly string[];
  /** Ortsschild hier und hinter dem Übergang. */
  readonly schild: string;
  readonly zielschild: string;
  /** Erzählt der offene Übergang etwas (S16: die Glasbrücke), dann ein Stichwort daraus. */
  readonly zielerzaehlung?: string;
  /** Die Partie: eigene Züge bis zur Wertung, Stichworte des Einstiegs und je Ausgang. */
  readonly zuege: number;
  readonly einstieg: string;
  readonly nachher: Readonly<Record<"sieg" | "remis" | "niederlage", string>>;
  /** Stichworte der Truppe danach: durchgelassen, verloren, dritter Fehlversuch. */
  readonly durch: string;
  readonly verloren: string;
  readonly genug: string;
  /**
   * Nur wo ein Remis nicht öffnet (S17): Stichwort der Truppe nach einem Remis. Fehlt es, öffnet
   * das Remis wie der Sieg (S15, S16).
   */
  readonly remisZu?: string;
  /** Zielwert des Spielers für ein Remis (Bauern, aus Sicht des Lesers). */
  readonly remiswert: number;
  /**
   * Schwellen der Wertung in Bauern (regeln/kurzform.ts): ab `sieg` gewonnen, ab `remis` Remis
   * (beim Endspiel knapp darüber), darunter verloren.
   */
  readonly schwellen: { readonly sieg: number; readonly remis: number };
}

/** Ein Ausgang der Partie aus Sicht des Lesers. */
export type Ausgang = "sieg" | "remis" | "niederlage";

/**
 * Zählt dieser Ausgang an der Sperre als Fehlversuch (Sperre bleibt zu, Zähler steigt)?
 * Beispiel: Remis an S16 → nein (öffnet); Remis an S17 → ja (dort öffnet nur der Sieg).
 */
export function istFehlversuch(sperre: Sperre, ausgang: Ausgang): boolean {
  return ausgang === "niederlage" || (ausgang === "remis" && sperre.remisZu !== undefined);
}

/** Der Satz der Truppe nach einem Fehlversuch mit diesem Ausgang (Remis an S17: eigener Satz). */
export function fehlversuchssatz(sperre: Sperre, ausgang: Ausgang): string {
  return ausgang === "remis" && sperre.remisZu ? sperre.remisZu : sperre.verloren;
}

/** Die drei Sperren und die Neon-Fassung des Diners (dieselbe Sperre auf der zweiten Karte). */
const S17: Sperre = {
  nr: "S17 am Diner",
  karte: "weg-desert-summit-diner",
  ort: "wegDesertSummit.diner",
  uebergang: "weiterBergstrasse",
  taste: "ArrowLeft",
  schritt: -1,
  unten: "testteamImani",
  anlauf: 6,
  voraussetzung: { endeAkt3Gesehen: true },
  stamm: "testteamGitter",
  // Satzteil, der bei Änderungen am Bild der Sperre gleich bleibt (zuletzt 24.12.2026).
  erste: "hinauf zur Meisterschaft",
  // Seit dem Teilen der Zeilen (zwei Sätze je Zeile, 20.11.2026) steht die letzte Zeile bei der Wahl.
  angebot: "Zeig, dass er reicht",
  spaeter: "Wir stehen morgen auch noch hier.",
  meldungen: ["Neu im Tagebuch: Die Wahrheit des Endspiels"],
  schild: "Diner an der Wüstenstraße",
  zielschild: "Bergstraße",
  zuege: 15,
  einstieg: "Zoe will die Damen behalten",
  nachher: {
    sieg: "Dein Mehrbauer hat gereicht",
    remis: "Der Bauer ist noch da",
    niederlage: "Der Mehrbauer ist weg",
  },
  durch: "Ehrlich gespielt",
  verloren: "Das zähle ich nicht mehr",
  genug: "Dreimal ehrlich versucht",
  remisZu: "Gehalten ist nicht gewonnen",
  remiswert: 0,
  schwellen: { sieg: 3, remis: -1.5 },
};

export const SPERREN = {
  s15: {
    nr: "S15 im Zedernwald",
    karte: "weg-cedar-riverton-zedernwald",
    ort: "wegCedarRiverton.zedernwald",
    uebergang: "weiterBahndamm",
    taste: "ArrowRight",
    schritt: 1,
    unten: "testteamBenji",
    anlauf: 4,
    voraussetzung: { endeAkt1Gesehen: true },
    stamm: "testteamWald",
    erste: "Klapptisch",
    angebot: "Zehn Züge gegen Benji",
    spaeter: "Der Wald läuft nicht weg.",
    meldungen: ["Neu im Tagebuch: Der letzte Tisch", "Neu im Tagebuch: Das Testteam"],
    schild: "Zedernwald",
    zielschild: "Am Bahndamm",
    zuege: 10,
    einstieg: "Eine Gabel",
    nachher: {
      sieg: "Die Gabel war gut",
      remis: "Unentschieden ist auch ein Datenpunkt",
      niederlage: "Er beißt in seinen Apfel",
    },
    durch: "Das war ich. Nicht das Tablet.",
    verloren: "Noch ein Datenpunkt",
    genug: "Drei Datenpunkte von derselben Person",
    remiswert: 0.1,
    schwellen: { sieg: 1, remis: 0 },
  },
  s16: {
    nr: "S16 an der Raststätte",
    karte: "weg-ironwood-silicon-raststaette",
    ort: "wegIronwoodSilicon.raststaette",
    uebergang: "weiterGlasbruecke",
    taste: "ArrowLeft",
    schritt: -1,
    unten: "testteamImani",
    anlauf: 5,
    // Mamas Weihnachtsanruf schon gehört: Er klingelt sonst nach einer Minute freiem Spiel.
    voraussetzung: { einladungGesehen: true, weihnachtenGesehen: true },
    stamm: "testteamBruecke",
    erste: "Am Weg steht ein Klapptisch",
    angebot: "Zwölf Züge gegen Imani",
    spaeter: "Sie hält auch noch morgen.",
    meldungen: ["Neu im Tagebuch: Die Stadt aus Glas"],
    schild: "Raststätte an der Schnellstraße",
    zielschild: "Glasbrücke",
    zielerzaehlung: "Der Boden, das Geländer, alles.",
    zuege: 12,
    einstieg: "Imani antwortet auf deinen Springer",
    nachher: {
      sieg: "Du hast einfach deine Figuren herausgebracht",
      remis: "Du bist nicht hereingefallen",
      niederlage: "Imanis Figuren stehen besser",
    },
    durch: "Das war meine Variante",
    verloren: "Datenpunkt 19870",
    genug: "Drei Datenpunkte von derselben Person",
    remiswert: 0.1,
    schwellen: { sieg: 1, remis: 0 },
  },
  s17: S17,
  s17neon: {
    ...S17,
    nr: "S17 am Diner mit Neonschild",
    karte: "weg-desert-summit-diner-neon",
    voraussetzung: { ...S17.voraussetzung, neonRepariert: true },
  },
} as const satisfies Record<string, Sperre>;

/** Höchstens so viele Schritte bis zum Rand, so viele Fenster hintereinander. */
const MAX_SCHRITTE = 12;
/** So lange versucht ein Schritt höchstens, an einem Fahrzeug vorbeizukommen. */
const FAHRZEUG_WARTET_MS = 30000;
/** Nach so vielen Runden ohne Fortschritt zur Randkachel verlässt der Held die Spur. */
const STILLSTAND_RUNDEN = 6;
/** So viele Felder tritt er dann zurück und geht ebenso viele Reihen von der Spur. */
const RUECKZUG = 2;
/** So lange wartet er dort, bis das Auto vorbei ist. */
const VORBEI_MS = 4000;
/** So lange wartet der Held, wenn kein Schritt geht, und nach dem letzten Schritt. */
const WARTEN_MS = 300;
/** So lange wartet ein Tipp auf die neue Kachel. */
const SCHRITT_MS = 2000;
const MAX_FENSTER = 30;
/** So lange muss die Welt frei sein, bis kein Fenster mehr nachkommt. */
const RUHE_MS = 700;
/** So lange wartet ein Griff nach einem Fenster, das gerade verschwindet. */
const KLICK_MS = 1500;

/**
 * Reihe des Wegs über der Figur, die unter dem Weg steht: direkt über ihr, höchstens aber die unterste
 * Reihe des Übergangs. Warum: Im Zedernwald liegt der Übergang seit dem durchgezogenen Gleis
 * (Dezember 2026) auf den Reihen 13 und 14, Benji steht weiter auf 16; die Reihe 15 endet an der
 * Wand, der Held kam nie auf den Übergang (Oberflächentests seit 0.3.198 rot).
 */
export function wegreihe(sperre: Sperre): number {
  const ueber = feldVon(sperre.karte, sperre.unten).y - 1;
  const unterste = Math.max(...felderVon(sperre.karte, sperre.uebergang).map((f) => f.y));
  return Math.min(ueber, unterste);
}

/** Kachel des Übergangs in der Wegreihe („x,y“) und die letzte Kachel davor. */
export function uebergangskachel(sperre: Sperre): string {
  return `${feldVon(sperre.karte, sperre.uebergang).x},${wegreihe(sperre)}`;
}
export function randkachel(sperre: Sperre): string {
  const x = feldVon(sperre.karte, sperre.uebergang).x - sperre.schritt;
  return `${x},${wegreihe(sperre)}`;
}
export function startkachel(sperre: Sperre): { x: number; y: number } {
  const x = feldVon(sperre.karte, sperre.uebergang).x - sperre.schritt * sperre.anlauf;
  return { x, y: wegreihe(sperre) };
}

/**
 * Spielstand vor der Sperre: Die Truppe steht da, der Held ein paar Kacheln vor dem Übergang.
 * Beispiel: standVor(SPERREN.s15, { testteamWaldDurch: true }) → offene Sperre im Zedernwald.
 */
export function standVor(sperre: Sperre, variablen: Record<string, boolean | number> = {}): object {
  return {
    ...GRUNDSTAND,
    position: {
      karte: sperre.ort,
      ...startkachel(sperre),
      richtung: sperre.schritt === 1 ? "rechts" : "links",
    },
    dialogvariablen: { ...EINLEITUNG_GESEHEN, ...sperre.voraussetzung, ...variablen },
  };
}

/**
 * Bildschirmfoto für die Durchsicht, nur wenn die Umgebungsvariable FOTO_ORDNER gesetzt ist
 * (sonst geschieht nichts). Beispiel: FOTO_ORDNER=/tmp/fotos → /tmp/fotos/s16_gespraech.png.
 * Die Tests, die Fotos machen, stellen dafür mit FOTO_MASSSTAB das Pixelverhältnis 2 ein.
 */
export async function foto(seite: Page, name: string): Promise<void> {
  const ordner = process.env.FOTO_ORDNER;
  if (ordner) await seite.screenshot({ path: `${ordner}/${name}.png` });
}

/** Pixelverhältnis der Fotos; ohne FOTO_ORDNER gilt das des Geräts aus der Playwright-Einstellung. */
export const FOTO_MASSSTAB = process.env.FOTO_ORDNER ? { deviceScaleFactor: 2 } : {};

/** Kurzname einer Sperre für Dateinamen: „S17 am Diner mit Neonschild“ → „s17_am_diner_mit_neonschild“. */
export function dateiname(sperre: Sperre): string {
  return sperre.nr.toLowerCase().replaceAll(" ", "_").replaceAll("ä", "ae");
}

/** Die Kachel des Helden („x,y“) aus dem versteckten Feld der Oberwelt. */
export async function kachel(seite: Page): Promise<string> {
  return (await seite.getByTestId("abenteuer-kachel").textContent()) ?? "";
}

/** Feld „x,y“ als Zahlenpaar. */
function feldAus(text: string): { x: number; y: number } {
  const [x, y] = text.split(",").map(Number);
  return { x: x ?? 0, y: y ?? 0 };
}

/**
 * Ein Tipp auf das Steuerkreuz; true, wenn der Held danach auf einer anderen Kachel steht.
 * Tippt nicht mehr, sobald ein Gespräch offen ist (dann liegt das Steuerkreuz darunter).
 */
async function tippe(seite: Page, richtung: string): Promise<boolean> {
  if (await gespraechOffen(seite)) return false;
  const vorher = await kachel(seite);
  await seite
    .getByRole("button", { name: richtung })
    .click({ timeout: KLICK_MS })
    .catch(() => {});
  return expect
    .poll(() => kachel(seite), { timeout: SCHRITT_MS })
    .not.toBe(vorher)
    .then(() => true)
    .catch(() => false);
}

/** Ist das Gespräch (etwa der Truppe am Übergang) offen? */
function gespraechOffen(seite: Page): Promise<boolean> {
  return seite
    .getByTestId("abenteuer-dialog")
    .isVisible()
    .catch(() => false);
}

/** Knopf des Steuerkreuzes weg vom Übergang. */
const ZURUECK: Readonly<Record<Sperre["taste"], string>> = {
  ArrowLeft: "Nach rechts",
  ArrowRight: "Nach links",
};

/** Knopf des Steuerkreuzes zur Taste der Sperre. */
const KREUZKNOPF: Readonly<Record<Sperre["taste"], string>> = {
  ArrowLeft: "Nach links",
  ArrowRight: "Nach rechts",
};

/**
 * Geht Kachel für Kachel bis zur letzten Kachel vor dem Übergang: je Schritt ein Tipp auf das
 * Steuerkreuz, der den Helden genau eine Kachel weit trägt (szene.ts, Tippschritt).
 * Warum Tipps statt gehaltener Taste: Unter Last (vier Worker) kam die Abfrage der Kachel zu spät,
 * der Held lief mit der gehaltenen Taste über die Randkachel auf den Übergang, das Gespräch der
 * Truppe öffnete sich zu früh, und der nächste Schritt wartete vergeblich (4 von 8 Läufen,
 * 19.11.2026). Fahrzeuge sperren seit 21.12.2026 immer (fahrzeugkoerper.ts), und ein Auto, das vor
 * dem Helden hält, bleibt stehen, bis der Weg frei ist: Auf der Autobahn am Diner geht er wie ein
 * Spieler außen herum.
 */
export async function geheZumRand(seite: Page, sperre: Sperre): Promise<void> {
  const rand = feldAus(randkachel(sperre));
  const seitwaerts = KREUZKNOPF[sperre.taste];
  const bis = Date.now() + FAHRZEUG_WARTET_MS + MAX_SCHRITTE * SCHRITT_MS;
  let stillstand = 0;
  let bester = Number.POSITIVE_INFINITY;
  const verlauf: string[] = [];
  while (Date.now() < bis && !(await gespraechOffen(seite))) {
    const hier = feldAus(await kachel(seite));
    verlauf.push(`${hier.x},${hier.y}${stillstand > 0 ? `(${stillstand})` : ""}`);
    if (hier.x === rand.x && hier.y === rand.y) break;
    // Fortschritt zählt nur zur Randspalte hin: Am wartenden Auto rutscht ein Tipp zur Seite auf
    // die Reihe darunter, der nächste zurück, und der Held pendelte, ohne je still zu stehen.
    const abstand = Math.abs(hier.x - rand.x) + Math.abs(hier.y - rand.y);
    if (abstand < bester) [bester, stillstand] = [abstand, 0];
    else stillstand++;
    // Geht lange nichts voran, steht ein Auto auf der Randkachel und wartet auf Held und Begleiterin
    // vor ihm auf seiner Spur (die Route fährt dem Helden auf Reihe 17 entgegen): wie ein Spieler
    // zwei Felder zurück (direkt vor dem Wagen schöbe ihn der Ausweg auf die Reihe darunter), zwei
    // Reihen hoch und warten, bis die Begleiterin folgt und das Auto vorbeigefahren ist.
    if (stillstand >= STILLSTAND_RUNDEN) {
      for (let i = 0; i < RUECKZUG; i++) await tippe(seite, ZURUECK[sperre.taste]);
      for (let i = 0; i < RUECKZUG; i++) await tippe(seite, "Nach oben");
      await seite.waitForTimeout(VORBEI_MS);
      [stillstand, bester] = [0, Number.POSITIVE_INFINITY];
      continue;
    }
    const zurReihe = hier.y > rand.y ? "Nach oben" : "Nach unten";
    // Unter der Fahrbahn zuerst zurück auf die Reihe; sonst erst bis zur Spalte der Randkachel, nie
    // darüber hinaus auf den Übergang (oben am Auto vorbei geht es an der Randkachel zurück).
    if (hier.y > rand.y && (await tippe(seite, zurReihe))) continue;
    if (hier.x !== rand.x && (await tippe(seite, seitwaerts))) continue;
    if (hier.y !== rand.y && (await tippe(seite, zurReihe))) continue;
    // Ein Fahrzeug steht im Weg und wartet, bis der Weg frei ist: eine Reihe höher daran vorbei.
    if (hier.x !== rand.x && hier.y === rand.y && (await tippe(seite, "Nach oben"))) continue;
    await seite.waitForTimeout(WARTEN_MS);
  }
  // Der Tippschritt endet in der Mitte der Kachel; erst danach zählt sie.
  await seite.waitForTimeout(WARTEN_MS);
  if (await gespraechOffen(seite)) return;
  await expect
    .poll(() => kachel(seite), { timeout: 2000, message: `Verlauf ${verlauf.join(" ")}` })
    .toBe(randkachel(sperre));
}

/**
 * Klickt Dialog, Ergebniskarte und Meldungen weg, bis die Welt frei ist, und gibt alle gelesenen
 * Texte zurück. Bei einer Auswahl nimmt sie die Antwort `wahl`, sonst die letzte („Später.“).
 * Mit `bis` hört sie auf, sobald dieses Element zu sehen ist (etwa die Deckwahl vor der Partie:
 * unter ihr liegt eine Meldung, die sich nicht anklicken lässt).
 * Beispiel: klickeDurch(seite, "„Nicht jetzt.“") nach einer Niederlage → Texte der Truppe.
 */
export async function klickeDurch(seite: Page, wahl?: string, bis?: Locator): Promise<string> {
  const fenster = seite.locator(
    "[data-testid='abenteuer-dialog'], [data-testid='abenteuer-ergebnis'], [data-testid='abenteuer-meldung']",
  );
  const texte: string[] = [];
  let freiSeit = Date.now();
  let geklickt = 0;
  while (geklickt < MAX_FENSTER && Date.now() - freiSeit < RUHE_MS) {
    if (bis && (await bis.isVisible().catch(() => false))) break;
    const oben = fenster.last();
    if (!(await oben.isVisible().catch(() => false))) {
      await seite.waitForTimeout(100);
      continue;
    }
    geklickt++;
    texte.push((await oben.innerText({ timeout: KLICK_MS }).catch(() => "")).replace(/\s+/g, " "));
    const gewollt = wahl ? oben.getByRole("button", { name: wahl }) : null;
    const knopf =
      gewollt && (await gewollt.isVisible().catch(() => false))
        ? gewollt
        : oben.getByRole("button").last();
    // Das Fenster kann zwischen Lesen und Klicken wechseln; dann zählt der nächste Durchgang.
    await knopf.click({ timeout: KLICK_MS }).catch(() => undefined);
    await seite.waitForTimeout(150);
    freiSeit = Date.now();
  }
  return texte.join(" | ");
}
