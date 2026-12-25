/**
 * Tagesabläufe der Figuren (Wunsch des Autors, 22.11.2026): Beim Betreten einer Karte stellt die
 * Uhr die Figuren auf. Wer arbeitet, steht an seinem Platz; nach Feierabend sitzt er auf einer Bank,
 * nachts im Diner, drei Stunden schläft er (unsichtbar oder im Bett). Kinder sind von 21 bis 7 Uhr
 * zu Hause.
 *
 * Regel 1 (Hauptchat): Die Geschichte geht vor. Ist eine Figur Ziel eines laufenden Questschritts
 * (Pfeilziel, Gesprächspartner, Gegner) oder steht eine ihrer Szenenvarianten gerade mit erfüllter
 * Bedingung (`wenn` in orte.json, etwa Mama vor dem Haus in der Einleitung), bleibt sie wie in der
 * Szene: wach, an ihrem Platz. So entsteht nie eine Sackgasse, und niemand muss warten.
 *
 * Gewechselt wird nur beim Kartenaufbau (die Uhr fragt dann `stundeJetzt`), nie vor den Augen des
 * Spielers. Die Daten (inhalte/abenteuer/tagesablaeufe.json) erzeugt und prüft die Pipeline
 * (pipeline/abenteuer/tagesablauf_entwurf.py, tagesablauf.py).
 * Rolle im Gesamtbild: reine Regel wie regeln/figurbedingung.ts, für oberwelt/weltdaten.ts.
 * Abhängigkeiten: regeln/bedingung.ts.
 */
import { erfuellt } from "./bedingung";
import { amPlatz, platzeigenschaften } from "./ortstreue";
import ohnesitzbild from "./ohnesitzbild.json" with { type: "json" };

/** Ein Block des Tages: von bis bis (ausschließlich, über Mitternacht möglich), ohne Karte unsichtbar. */
export interface Ablaufblock {
  readonly art: string;
  readonly von: number;
  readonly bis: number;
  readonly karte?: string;
  readonly feld?: readonly number[];
  readonly tut?: string;
  /** Blickrichtung beim Stehen (oben, unten, links, rechts), etwa zum Nachbarn an derselben Bank. */
  readonly blick?: string;
  /**
   * Bedingung (regeln/bedingung.ts): Der Block gilt erst, wenn sie erfüllt ist; sonst der nächste
   * passende (Varianten-Gegner, 13.12.2026). Beispiel: Joss sitzt abends erst am Steintisch, wenn
   * Kira ihm Falke und Bison gezeigt hat; vorher bleibt er in der Werkstatt.
   */
  readonly wenn?: string;
  /**
   * Objektname (Figur aus orte.json mit demselben Bild) statt des Personennamens, wenn die Person an
   * diesem Platz einen eigenen Dialog hat. Beispiel: Sol nach dem Drachenfest abends am Drachentisch
   * → "solFest" (summit-city-aussen.sol_fest), tagsüber an ihrem Platz "sol".
   */
  readonly figur?: string;
}

/** Ablauf einer Person aus tagesablaeufe.json (nur, was die App braucht). */
export interface Tagesablauf {
  readonly ort?: string;
  /** Kinder sind schon ab 21 Uhr zu Hause (regeln/nachtsheim.ts). */
  readonly kind?: boolean;
  readonly bloecke?: readonly Ablaufblock[];
  readonly folgt_geschichte?: boolean;
  /**
   * Bedingung (regeln/bedingung.ts), solange die Szene die Person festhält (Erweiterung von Regel 1,
   * 28.11.2026): Ein Ankunftsdialog beschreibt sie an ihrem Platz. Beispiel: Die Zwillinge sitzen
   * bei der Ankunft in Cedar Creek auf der Bibliothekstreppe („nicht ankunftCedarCreekGesehen“).
   */
  readonly fest_wenn?: string;
  /**
   * Festhalten an einem bestimmten Ort (Hauptchat 12.12.2026, Musikhaus-Saal): Solange `wenn` gilt,
   * steht die Person nur auf `karte` an ihrem Szenenplatz und auf keiner anderen Karte. Ohne Karte
   * (fest_wenn) galt jede Szene, die sie aufstellt; dann stand Odile im Saal und in der Turnhalle.
   */
  readonly fest_auf?: readonly { readonly wenn: string; readonly karte: string }[];
}

/** Die Datei tagesablaeufe.json. */
export interface Tagesablaeufe {
  readonly figuren: Readonly<Record<string, Tagesablauf>>;
}

/** Eine Figur aus orte.json, soweit diese Regel sie liest. */
export interface Ortsfigur {
  readonly kennung: string;
  readonly sprite: string;
  readonly wenn?: string;
  /** `wenn` blendet nur aus und hält nicht fest; die Uhr stellt die Person (Sol, 13.12.2026). */
  readonly uhr?: boolean;
  /** Von 21 bis 7 Uhr nicht am Szenenplatz, immer oder nach Bedingung (regeln/nachtsheim.ts). */
  readonly nachts_heim?: boolean | string;
  /** Solange das gilt, bleibt die Figur auch nachts für ihre Szene da (regeln/nachtsheim.ts). */
  readonly nachtszene?: boolean | string;
  /** Auftritt (regeln/auftritt.ts); hier zählt nur, ob die Figur noch unsichtbar wartet. */
  readonly auftritt?: { readonly wartet?: string };
}

const STUNDEN_JE_TAG = 24;
const KACHEL = 16;

/** Liegt `stunde` im Block? Beispiel: 23 bis 2 enthält 0; 0 bis 0 ist der ganze Tag. */
export function imBlock(block: Pick<Ablaufblock, "von" | "bis">, stunde: number): boolean {
  const laenge = (block.bis - block.von + STUNDEN_JE_TAG) % STUNDEN_JE_TAG || STUNDEN_JE_TAG;
  return (stunde - block.von + STUNDEN_JE_TAG) % STUNDEN_JE_TAG < laenge;
}

/**
 * Der Block einer Person zur Stunde, oder null (ohne Ablauf). Ein Block mit `wenn` zählt nur, wenn
 * die Bedingung mit den Dialogvariablen gilt (ohne Variablen nie).
 */
export function blockZur(
  ablauf: Tagesablauf | undefined,
  stunde: number,
  variablen: Readonly<Record<string, unknown>> = {},
): Ablaufblock | null {
  const gilt = (b: Ablaufblock): boolean => b.wenn === undefined || erfuellt(b.wenn, variablen);
  return ablauf?.bloecke?.find((b) => imBlock(b, stunde) && gilt(b)) ?? null;
}

/** Name der Person zu einer Figur: Bild ohne Ordner und Endung, wie die Pipeline zählt. */
function bildname(sprite: string): string {
  return sprite.slice(sprite.lastIndexOf("/") + 1).replace(/\.png$/, "");
}

/**
 * Objektname der Figur (ohne Ort) → Person mit Ablauf. Die Daten nennen Personen mit dem Namen aus
 * Dokument 25 („skaterJo“), die Bilder heißen anders („skater-jo.png“); deshalb zählt jede
 * Kennung, deren Name oder Bild zu einer Person passt. Beispiel: carlaClub → carla.
 */
export function personenDerFiguren(
  figuren: readonly Ortsfigur[],
  ablaeufe: Tagesablaeufe,
): Map<string, string> {
  const nachBild = new Map<string, string>();
  for (const f of figuren) {
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    if (ablaeufe.figuren[name]) nachBild.set(bildname(f.sprite), name);
  }
  const zuordnung = new Map<string, string>();
  for (const f of figuren) {
    const person = nachBild.get(bildname(f.sprite));
    if (person) zuordnung.set(f.kennung.slice(f.kennung.indexOf(".") + 1), person);
  }
  return zuordnung;
}

/**
 * Personen, die die Geschichte gerade festhält (Regel 1): Ziel eines laufenden Questschritts, eine
 * Variante mit `wenn`, deren Bedingung gilt, oder ein Ablauf mit erfülltem `fest_wenn` (ein
 * Ankunftsdialog beschreibt die Person an ihrem Platz). Eingaben: Figuren des Orts, Zuordnung,
 * Objektnamen der Ziele (zielsuche.ts), Dialogvariablen und die Abläufe (für `fest_wenn`).
 */
export function festgehaltene(
  figuren: readonly Ortsfigur[],
  zuordnung: ReadonlyMap<string, string>,
  ziele: ReadonlySet<string>,
  variablen: Readonly<Record<string, unknown>>,
  ablaeufe?: Tagesablaeufe,
): Set<string> {
  const fest = new Set<string>();
  for (const person of new Set(zuordnung.values())) {
    const bedingung = ablaeufe?.figuren[person]?.fest_wenn;
    if (bedingung !== undefined && erfuellt(bedingung, variablen)) fest.add(person);
  }
  for (const f of figuren) {
    const name = f.kennung.slice(f.kennung.indexOf(".") + 1);
    const person = zuordnung.get(name);
    if (!person) continue;
    const haelt = f.wenn !== undefined && f.uhr !== true && erfuellt(f.wenn, variablen);
    if (ziele.has(name) || haelt) fest.add(person);
  }
  return fest;
}

/**
 * Ortsgebundenes Festhalten (`fest_auf`): wer auf dieser Karte festgehalten wird und wer, weil er
 * gerade anderswo festgehalten wird, hier fehlt. Das erste Glied mit erfülltem `wenn` gilt.
 * Beispiel: Odile mit { wenn: "saalFertig", karte: "portDelacroix.musikhaus" }, saalFertig → auf
 * der Karte musikhaus in `hier`, auf portDelacroix.turnhalle in `anderswo`.
 */
export function festAuf(
  ablaeufe: Tagesablaeufe,
  karte: string,
  variablen: Readonly<Record<string, unknown>>,
): { readonly hier: Set<string>; readonly anderswo: Set<string> } {
  const hier = new Set<string>();
  const anderswo = new Set<string>();
  for (const [person, ablauf] of Object.entries(ablaeufe.figuren)) {
    const glied = ablauf.fest_auf?.find((g) => erfuellt(g.wenn, variablen));
    if (glied) (glied.karte === karte ? hier : anderswo).add(person);
  }
  return { hier, anderswo };
}

/**
 * Personen, die die Geschichte aus diesem Ort fortgeschickt hat: Alle ihre Figuren hier tragen ein
 * `wenn`, und keines gilt. Die Uhr stellt sie dann nicht hin.
 * Warum: Big Joe verlässt Ironwood nach Akt 3 (Figur `ironwood.bigJoe` mit „nicht endeAkt3Gesehen
 * oder …“) und steht an der Crossroads; die Uhr stellte ihn nachts trotzdem in die Kantine
 * (Stehplatzfotos, 24.11.2026). Ebenso stand Graham Hale vor der Nadel schon nach der Uhr da.
 * Sonderfall: Eine Person ohne Figur in diesem Ort gilt nicht als fortgeschickt.
 * Beispiel: Endstand, Ironwood → {"bigJoe"}.
 */
export function fortgeschickte(
  figuren: readonly Ortsfigur[],
  zuordnung: ReadonlyMap<string, string>,
  variablen: Readonly<Record<string, unknown>>,
): Set<string> {
  const sichtbar = new Map<string, boolean>();
  for (const f of figuren) {
    const person = zuordnung.get(f.kennung.slice(f.kennung.indexOf(".") + 1));
    if (!person) continue;
    const da = f.wenn === undefined || erfuellt(f.wenn, variablen);
    sichtbar.set(person, (sichtbar.get(person) ?? false) || da);
  }
  return new Set([...sichtbar].filter(([, da]) => !da).map(([person]) => person));
}

/** Objekt einer Tiled-Objektebene, soweit diese Regel es liest und schreibt. */
interface Kartenobjekt {
  readonly name?: unknown;
  readonly type?: unknown;
  readonly x?: number;
  readonly y?: number;
  readonly properties?: readonly { readonly name?: unknown; readonly value?: unknown }[];
}

/** Personen ohne Stuhlbild: „karte@x,y“ → freies Nachbarfeld (figurenzustaende_ablauf.py). */
const OHNE_SITZBILD: Readonly<Record<string, Readonly<Record<string, readonly number[]>>>> =
  ohnesitzbild.personen;

/**
 * Wo eine Person ohne Stuhlbild statt auf dem Stuhl steht (Wunsch des Autors, 23.11.2026: Wer auf
 * einem Stuhl gezeichnet wird, braucht ein Sitzbild). Bis ihr PixelLab-Zustand da ist, steht sie auf
 * einem freien Feld neben dem Stuhl; die Pipeline rechnet das Feld aus. Sonst null.
 * Beispiel: Bea vor der Arena (capitalArena.aussen@23,45) → steht auf (23, 46).
 */
export function standStattSitz(person: string, block: Ablaufblock): readonly number[] | null {
  if (block.tut !== "sitzt" || !block.karte || !block.feld) return null;
  const [x, y] = block.feld;
  return OHNE_SITZBILD[person]?.[`${block.karte}@${x},${y}`] ?? null;
}

/** Ein neues Figurenobjekt für die Karte (Pixelkoordinaten wie im Kartenbau). */
function figurobjekt(person: string, block: Ablaufblock): Kartenobjekt {
  const name = block.figur ?? person;
  const stand = standStattSitz(person, block);
  if (stand) {
    const [sx = 0, sy = 0] = stand;
    return { name, type: "figur", x: sx * KACHEL, y: sy * KACHEL, properties: [] };
  }
  const [x = 0, y = 0] = block.feld ?? [];
  // Blick wie das Sitzmöbel (Katalog `blick`), sonst unten (oberwelt/figurenaufstellung.ts).
  const eigenschaften = block.tut?.startsWith("sitzt")
    ? [
        { name: "sitzt", value: "unten" },
        { name: "sitzrichtung", value: "moebel" },
      ]
    : block.tut === "liegt"
      ? [{ name: "liegt", value: true }]
      : block.blick
        ? [{ name: "blick", value: block.blick }]
        : [];
  return { name, type: "figur", x: x * KACHEL, y: y * KACHEL, properties: eigenschaften };
}

/** Trägt das Objekt einen Zustand oder ein Standbild aus dem Editor (oberwelt/figurzustand.ts)? */
function hatEditorzustand(o: Kartenobjekt): boolean {
  return (o.properties ?? []).some((p) => p.name === "zustand" || p.name === "standbild");
}

/** Bildname eines Statisten als Personenname. Beispiel: „skater-jo“ → „skaterJo“; ohne Bild null. */
function statistenperson(o: Kartenobjekt): string | null {
  if (o.type !== "statist") return null;
  const bild = o.properties?.find((p) => p.name === "bild")?.value;
  if (typeof bild !== "string") return null;
  return bild.replace(/-([a-z])/g, (_, buchstabe: string) => buchstabe.toUpperCase());
}

/** Was die Aufstellung braucht: Karte, Stunde, Zuordnung, Festgehaltene und Abläufe. */
export interface Aufstellung {
  readonly karte: string;
  readonly stunde: number;
  readonly zuordnung: ReadonlyMap<string, string>;
  readonly fest: ReadonlySet<string>;
  /** Von der Geschichte fortgeschickt (fortgeschickte): Die Uhr stellt sie nicht hin. */
  readonly fort?: ReadonlySet<string>;
  /** Anderswo festgehalten (festAuf): weder Szene noch Uhr stellt sie hier hin. */
  readonly anderswo?: ReadonlySet<string>;
  /** Objektnamen, die nachts zu Hause sind und hier fehlen (regeln/nachtsheim.ts). */
  readonly fehlt?: ReadonlySet<string>;
  readonly ablaeufe: Tagesablaeufe;
  /** Innenraum? Dann gilt der ganze Raum als Platz des Dialogs (regeln/ortstreue.ts, amPlatz). */
  readonly innen?: boolean;
  /** Dialogvariablen für Blöcke mit `wenn` (blockZur). */
  readonly variablen?: Readonly<Record<string, unknown>>;
}

/**
 * Die Tiled-Karte nach der Uhr: Figuren mit Ablauf (nicht festgehalten) verlassen ihren Szenenplatz
 * und stehen dort, wo ihr Block zur Stunde sie hinstellt (auf dieser Karte oder gar nicht).
 * Beispiel: 13 Uhr, Boateng arbeitet im Waschsalon; 19 Uhr sitzt er draußen auf einer Bank; 1 Uhr
 * schläft er (unsichtbar). Festgehaltene und Figuren ohne Ablauf bleiben, wie die Szene sie stellt.
 * Jedes gestellte Objekt trägt `ablauf` und `amplatz` (regeln/ortstreue.ts) für den Dialog.
 */
export function nachTagesablauf<T extends object>(karte: T, a: Aufstellung): T {
  const ebenen = (
    karte as { layers?: readonly { name?: string; objects?: readonly Kartenobjekt[] }[] }
  ).layers;
  if (!ebenen) return karte;
  const ort = a.karte.slice(0, a.karte.indexOf("."));
  // Nur im Heimatort zählt die Uhr; anderswo stellt die Geschichte die Person hin (Mama in Ironwood).
  const hier = (person: string): boolean => a.ablaeufe.figuren[person]?.ort === ort;
  const beweglich = (o: Kartenobjekt): boolean => {
    if (o.type !== "figur" || typeof o.name !== "string") return false;
    const person = a.zuordnung.get(o.name);
    return (
      person !== undefined &&
      hier(person) &&
      !a.fest.has(person) &&
      !!a.ablaeufe.figuren[person]?.bloecke
    );
  };
  // Anderswo festgehalten (festAuf) oder nachts zu Hause: Ihr Objekt verschwindet hier, auch
  // außerhalb des Heimatorts.
  const anderswo = (o: Kartenobjekt): boolean =>
    o.type === "figur" &&
    (a.anderswo?.has(a.zuordnung.get(String(o.name)) ?? "") === true ||
      a.fehlt?.has(String(o.name)) === true);
  // Steht der Block auf dem Feld der Szene, gilt dort das Objekt der Szene mit Zustand,
  // Standbild und Versatz aus dem Editor (Karteneditor 1.9); sonst stellt der Ablauf die Figur hin.
  const szenenobjekte = ebenen.flatMap((e) => e.objects ?? []).filter(beweglich);
  const neu: Kartenobjekt[] = [];
  for (const [person, ablauf] of Object.entries(a.ablaeufe.figuren)) {
    if (a.fest.has(person) || a.fort?.has(person) || a.anderswo?.has(person)) continue;
    const block = blockZur(ablauf, a.stunde, a.variablen);
    if (block?.karte !== a.karte || !block.feld) continue;
    const ersatz = figurobjekt(person, block);
    const eigene = szenenobjekte.filter((o) => a.zuordnung.get(String(o.name)) === person);
    const eigenes = eigene.find((o) => o.x === ersatz.x && o.y === ersatz.y && hatEditorzustand(o));
    // Ortstreue (regeln/ortstreue.ts): Steht der Block auf dem Szenenplatz, passt der Dialog.
    const szenenfelder = eigene.map((o) => [(o.x ?? 0) / KACHEL, (o.y ?? 0) / KACHEL]);
    const platz = platzeigenschaften(
      block.art,
      amPlatz(block.feld, szenenfelder, a.innen === true),
    );
    const objekt = eigenes ? { ...eigenes, name: ersatz.name } : ersatz;
    neu.push({ ...objekt, properties: [...(objekt.properties ?? []), ...platz] });
  }
  // Zeigt die Kartenfassung die Person schon als Statisten, gilt die Figur der Uhr (man kann sie
  // ansprechen). Beispiel: Slick saß abends zweimal auf der Bank im Bahnhof (Befund 25.12.2026).
  const gestellt = new Set(neu.map((o) => a.zuordnung.get(String(o.name)) ?? String(o.name)));
  const doppelt = (o: Kartenobjekt): boolean => gestellt.has(statistenperson(o) ?? "");
  let eingefuegt = false;
  const gefiltert = ebenen.map((e) => {
    if (!e.objects) return e;
    const objekte = e.objects.filter((o) => !beweglich(o) && !anderswo(o) && !doppelt(o));
    if (e.name !== "ausloeser" || eingefuegt) return { ...e, objects: objekte };
    eingefuegt = true;
    return { ...e, objects: [...objekte, ...neu] };
  });
  return { ...karte, layers: gefiltert };
}
