/**
 * Auslöser der Karte: die Objekte der Ebene „ausloeser“ als Kachelkoordinaten lesen und finden,
 * was der Held gerade trifft (die eigene Kachel vor der Kachel davor).
 *
 * Rolle im Gesamtbild: Ausgelagert aus oberwelt/szene.ts (Größengrenze), reine Logik ohne Szene
 * (getestet in ausloeserebene.test.ts). Statisten, Tiere und Möbel stehen zwar in derselben Ebene,
 * zählen hier aber nicht: Statisten meldet die Belebungsschicht, Tiere und Möbel gar nicht.
 * Abhängigkeiten: keine (die Tiled-Objekte kommen als einfache Daten).
 *
 * Kartenwechsel (Wunsch des Autors, 11.11.2026, R060): Ein Übergang löst nicht mehr beim bloßen
 * Darüberlaufen aus. Der Held muss auf dem Feld stehen UND in den Durchgang gehen: in eine
 * Richtung, in der es dort nicht ins Freie weitergeht (Hauswand hinter der Tür, Kartenrand), oder
 * in die Richtung, die die Szene nennt (Eigenschaft `durchgang` am Auslöser, etwa „oben“ für eine
 * Treppe mitten im Raum). Beispiel: Auf dem Gehweg vor dem Waschsalon wechselt erst die Taste nach
 * oben die Karte; wer am Laden vorbeigeht, bleibt draußen.
 *
 * Hineingehen ohne Kartenwechsel (Befund des Autors, 25.12.2026, Hotel in Silicon Bay): Ein Ding
 * an einem Eingang trägt an der Schwelle die Eigenschaft `hinein` („oben“). Geht der Held dort in
 * diese Richtung, meldet die Szene ebenfalls `durch`; ob dann sein Dialog beginnt, sagt die
 * Bedingung `hinein` in orte.json (useAusloeser.ts). Anders als `durchgang` bleibt es ein Ding:
 * „Ansehen“ gibt es weiter, auch aus dem Umkreis.
 */
import { liesFigurversatz, type Bildversatz } from "./figurversatz";
import { blickrichtung, sitzrichtung } from "./sitzrichtung";
import { liesMenschenzustand, liesStandbild, type Menschenzustand } from "./figurzustand";
import type { Richtung } from "./szene";

/** Ein Auslöser der Karte in Kachelkoordinaten. */
export interface Ausloeser {
  readonly name: string;
  readonly typ: "ausloeser" | "figur" | "statist";
  readonly x: number;
  readonly y: number;
  /** Richtungen, in denen man von diesem Feld in den Durchgang geht (nur Auslöser). */
  readonly durchgang?: readonly string[];
  /** Richtungen, in denen man von diesem Feld auf den Eingang eines Dings zugeht (`hinein`). */
  readonly hinein?: readonly string[];
  /** Blickrichtung einer sitzenden Figur (Eigenschaft `sitzt`, figurensitz.ts). */
  readonly sitzt?: Richtung;
  /** Blickrichtung einer stehenden Figur (Eigenschaft `blick`, R008); fehlt sie, unten. */
  readonly blick?: Richtung;
  /** Sitzt mit dem Blick ihres Sitzmöbels (Tagesablauf, Eigenschaft `sitzrichtung: moebel`). */
  readonly sitztWieMoebel?: boolean;
  /** Feiner Versatz des Bildes einer Figur in Kartenpixeln (figurversatz.ts); nur Darstellung. */
  readonly versatz?: Bildversatz;
  /** Figur liegt im Bett (Tagesablauf, regeln/tagesablauf.ts: Schlaf mit Bett). */
  readonly liegt?: boolean;
  /** Zustand an dieser Stelle aus der Szene (Karteneditor 1.9, figurzustand.ts); fehlt: Regel. */
  readonly zustand?: Menschenzustand;
  /** Weiteres Standbild aus PixelLab an dieser Stelle (Kennung, figurzustand.ts). */
  readonly standbild?: string;
}

/** Ein Objekt der Tiled-Ebene, so weit es hier gebraucht wird (Pixelkoordinaten). */
export interface Tiledobjekt {
  readonly name?: string;
  readonly type?: string;
  readonly x?: number;
  readonly y?: number;
  readonly properties?: readonly { readonly name?: string; readonly value?: unknown }[];
}

/** Diese Typen der Objektebene sind keine Auslöser (Belebung, Möbel, Verkehrsrouten). */
const KEINE_AUSLOESER: readonly string[] = ["statist", "tier", "moebel", "verkehr"];

/**
 * Die Auslöser aus den Objekten der Ebene „ausloeser“. Beispiel: { name: "brett", x: 48, y: 32 }
 * bei Kachel 16 → { name: "brett", typ: "ausloeser", x: 3, y: 2 }; Typ „figur“ bleibt Figur.
 */
export function liesAusloeser(objekte: readonly Tiledobjekt[], kachel: number): Ausloeser[] {
  return objekte
    .filter((o) => typeof o.name === "string" && o.name.length > 0)
    .filter((o) => !KEINE_AUSLOESER.includes(o.type ?? ""))
    .map((o) => {
      const angabe = o.properties?.find((e) => e.name === "durchgang")?.value;
      const hinein = o.properties?.find((e) => e.name === "hinein")?.value;
      const wert = (name: string): unknown => o.properties?.find((e) => e.name === name)?.value;
      const sitzt = o.type === "figur" ? sitzrichtung(wert("sitzt")) : null;
      const blick = o.type === "figur" && !sitzt ? blickrichtung(wert("blick")) : null;
      const versatz = o.type === "figur" ? liesFigurversatz(wert("versatz")) : null;
      const liegt = o.type === "figur" && wert("liegt") === true;
      const wieMoebel = sitzt !== null && wert("sitzrichtung") === "moebel";
      const zustand = o.type === "figur" ? liesMenschenzustand(wert("zustand")) : null;
      const standbild = o.type === "figur" ? liesStandbild(wert("standbild")) : null;
      return {
        name: o.name ?? "",
        typ: o.type === "figur" ? ("figur" as const) : ("ausloeser" as const),
        x: Math.round((o.x ?? 0) / kachel),
        y: Math.round((o.y ?? 0) / kachel),
        // „oben“ oder „oben,links“: die Szene nennt den Durchgang selbst (Treppe mitten im Raum).
        ...(typeof angabe === "string" && angabe ? { durchgang: angabe.split(",") } : {}),
        ...(typeof hinein === "string" && hinein ? { hinein: hinein.split(",") } : {}),
        ...(sitzt ? { sitzt } : {}),
        ...(blick ? { blick } : {}),
        ...(versatz ? { versatz } : {}),
        ...(liegt ? { liegt } : {}),
        ...(wieMoebel ? { sitztWieMoebel: true } : {}),
        ...(zustand ? { zustand } : {}),
        ...(standbild ? { standbild } : {}),
      };
    });
}

/** So viele Felder weit spricht der Held jemanden über eine Theke an. */
const THEKENWEITE = 2;
/** So viele Felder weit Sitzende: Bank, Tisch (zwei Felder), Platz dahinter. */
const TISCHWEITE = 4;

/** Versatz der Kachel vor dem Helden je Blickrichtung. */
const KACHEL_VOR: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};

/**
 * Ergänzt an jedem Übergang (Namen in `uebergaenge`) ohne eigene Angabe die Richtungen des Durchgangs: alle Richtungen, in
 * denen das Nachbarfeld fest gesperrt ist (Wand, Gebäude, Kartenrand; `frei` kennt keine Figuren
 * und Statisten, die weggehen können).
 * Sonderfall: Liegt der Auslöser frei im Raum, zählen die Richtungen zu den Nachbarfeldern
 * desselben Auslösers (man geht tiefer hinein); hat er auch die nicht, zählt jede Richtung, und
 * der Lauftest meldet ihn, damit die Szene `durchgang` nennt.
 * `durchlass` (optional, standlage.ts): Eine Kachel mit feinen Sperren, durch die der Held in
 * dieser Richtung weitergeht (Deck eines Stegs zwischen Geländern), ist keine Wand; ohne die Angabe
 * zählte das Steggeländer neben dem Auslöser am Stegende als Wand, und der Schritt zurück auf den
 * Steg löste den Übergang aus (Auftrag 2.12.2026). Eine Nische in der Hauswand über einer Tür
 * bleibt Wand: Durch sie geht es nicht weiter.
 * Beispiel: Türfeld (5, 9) mit Hauswand auf (5, 8) → durchgang [„oben“].
 */
export function mitDurchgang(
  alle: readonly Ausloeser[],
  frei: (x: number, y: number) => boolean,
  uebergaenge: readonly string[],
  durchlass: (von: Ausloeser, d: { readonly x: number; readonly y: number }) => boolean = () =>
    false,
): Ausloeser[] {
  return alle.map((a) => {
    if (a.typ !== "ausloeser" || a.durchgang || !uebergaenge.includes(a.name)) return a;
    const richtungen = Object.entries(KACHEL_VOR);
    const zu = (v: { readonly x: number; readonly y: number }) =>
      !frei(a.x + v.x, a.y + v.y) && !durchlass(a, v);
    const wand = richtungen.filter(([, v]) => zu(v)).map(([r]) => r);
    if (wand.length > 0) return { ...a, durchgang: wand };
    const gleich = (v: { readonly x: number; readonly y: number }) =>
      alle.some((b) => b.name === a.name && b.x === a.x + v.x && b.y === a.y + v.y);
    const hinein = richtungen.filter(([, v]) => gleich(v)).map(([r]) => r);
    return { ...a, durchgang: hinein.length > 0 ? hinein : richtungen.map(([r]) => r) };
  });
}

/**
 * Was der Held trifft: der Auslöser auf seiner Kachel, sonst der vor ihm (Gegenstände wie das
 * Brett sind Kollision, man steht davor und schaut sie an). `darauf` ist der auf seiner Kachel.
 * Figuren gehen vor (mitVorrang): auf derselben Kachel vor Dingen, und eine Figur vor dem Helden
 * vor einem Ding ohne Durchgang unter seinen Füßen.
 * Beispiel: Held auf (3, 3) mit Blick nach oben, Brett auf (3, 2) → Treffer Brett, darauf null.
 * Über die Theke (Spieltest 8.12.2026: Hector, Okoro, Darlene, Ticketschalter): Ist vor dem Helden
 * nichts und das Feld davor gesperrt (`frei` sagt nein: Theke, Tresen, Schalter), trifft er eine
 * Figur oder einen Statisten zwei Felder weit. Vorher kam man nur von der Seite an Hector
 * heran und lief dafür hinter die Theke. Beispiel: Held (6, 5) nach oben, Theke (6, 4), Hector
 * (6, 3) → Treffer Hector.
 * Sitzende auch über den Tisch: ueberDenTisch.
 */
export function triffAusloeser(
  alle: readonly Ausloeser[],
  held: { readonly x: number; readonly y: number; readonly richtung: string },
  frei?: (x: number, y: number) => boolean,
): { readonly treffer: Ausloeser | null; readonly darauf: Ausloeser | null } {
  const vorne = KACHEL_VOR[held.richtung] ?? { x: 0, y: 0 };
  const darauf = mitVorrang(alle.filter((a) => a.x === held.x && a.y === held.y));
  const davor =
    mitVorrang(alle.filter((a) => a.x === held.x + vorne.x && a.y === held.y + vorne.y)) ??
    ueberTheke(alle, held, vorne, frei) ??
    (darauf ? null : (dingInDerNaehe(alle, held, vorne) ?? ueberDenTisch(alle, held, vorne, frei)));
  // Ein Ding unter den Füßen (kein Durchgang) tritt hinter die Figur zurück, die man ansieht.
  const figurVorne = davor?.typ === "figur" && darauf?.typ === "ausloeser" && !darauf.durchgang;
  return { treffer: figurVorne ? davor : (darauf ?? davor), darauf };
}

/**
 * Die Felder, von denen aus der Held ein Ziel anspricht oder ansieht: die vier Nachbarn (bei einem
 * Ding alle acht, seit dem Umkreis vom 10.12.2026), bei einer
 * Figur oder einem Statisten dazu die Felder zwei weiter, wenn dazwischen gesperrt ist (über die
 * Theke, wie triffAusloeser). Warum: Prüfungen der Erreichbarkeit (uebergangslauf.test.ts) sollen
 * dieselbe Regel nutzen wie das Spiel. Beispiel: Okoro (16, 6), Theke (16, 7) → auch (16, 8).
 * Sitzende erreicht er bis TISCHWEITE Felder über gesperrte Felder (ueberDenTisch).
 */
export function ansprechfelder(
  ziel: Pick<Ausloeser, "x" | "y" | "typ" | "sitzt">,
  frei: (x: number, y: number) => boolean,
): { readonly x: number; readonly y: number }[] {
  const richtungen = Object.values(KACHEL_VOR);
  const nah = richtungen.map((r) => ({ x: ziel.x + r.x, y: ziel.y + r.y }));
  // Dinge auch schräg (Umkreis, dingInDerNaehe): von allen acht Nachbarfeldern.
  const schraeg = [-1, 1].flatMap((dx) =>
    [-1, 1].map((dy) => ({ x: ziel.x + dx, y: ziel.y + dy })),
  );
  if (ziel.typ === "ausloeser") return [...nah, ...schraeg];
  const weit = ziel.sitzt ? TISCHWEITE : THEKENWEITE;
  const fern = richtungen.flatMap((r) =>
    (ziel.sitzt ? [0, -1, 1] : [0]).flatMap((seite) => {
      const felder: { x: number; y: number }[] = [];
      const feld = (n: number) => ({
        x: ziel.x + n * r.x + seite * r.y,
        y: ziel.y + n * r.y + seite * r.x,
      });
      for (let n = 1; n < weit; n++) {
        const { x, y } = feld(n);
        const koerper = ziel.sitzt !== undefined && x === ziel.x && y === ziel.y - 1;
        if (frei(x, y) && !koerper) break;
        felder.push(feld(n + 1));
      }
      return felder;
    }),
  );
  return [...nah, ...fern];
}

/**
 * Ein Ding im Umkreis (Befund 37 des Autors, 10.12.2026: „Ansehen“ am Kai war zu genau, man musste
 * ein bestimmtes Feld treffen). Trifft der Held direkt nichts, zählt ein Ding (kein Übergang, keine
 * Figur) schräg vor ihm, dann neben ihm, in dieser Reihenfolge. Direkte Treffer gehen immer vor;
 * so stören sich benachbarte Auslöser nicht. Nicht dazu: Dinge hinter dem Helden (er sieht sie
 * nicht an) und Dinge zwei Felder weit (über eine Theke greift er nur Menschen). Übergänge bleiben
 * genau (sonst wechselte die Karte im Vorbeigehen), Figuren spricht man weiter von vorn an.
 * Beispiel: Held (5, 5) nach oben, Schiff auf (6, 4) schräg rechts vorn → Treffer Schiff.
 */
function dingInDerNaehe(
  alle: readonly Ausloeser[],
  held: { readonly x: number; readonly y: number },
  vorne: { readonly x: number; readonly y: number },
): Ausloeser | null {
  if (vorne.x === 0 && vorne.y === 0) return null;
  const links = { x: vorne.y, y: -vorne.x };
  const rechts = { x: -vorne.y, y: vorne.x };
  const reihe = [
    { x: vorne.x + links.x, y: vorne.y + links.y },
    { x: vorne.x + rechts.x, y: vorne.y + rechts.y },
    links,
    rechts,
  ];
  for (const v of reihe) {
    const ding = alle.find(
      (a) => a.typ === "ausloeser" && !a.durchgang && a.x === held.x + v.x && a.y === held.y + v.y,
    );
    if (ding) return ding;
  }
  return null;
}

/**
 * Eine sitzende Person bis TISCHWEITE Felder vor dem Helden, wenn alles dazwischen gesperrt ist
 * (Bank und Tisch einer Sitznische): erst geradeaus, sonst ein Feld daneben, weil man in einer
 * Nische an der Tischecke zum Stehen kommt. Das Feld über einer Sitzenden zählt als gesperrt, weil
 * ihr Körper es sperrt (mittenkacheln.ts, figurenzellen). Gilt zuletzt: Alles Nähere geht vor.
 * Warum (Befund des Autors, 1.1.2027, Diner): Die alte Dame hinter Bank und Tisch war nicht mehr
 * anzusprechen. Beispiel: Held (10, 7) oder (11, 8) nach rechts, Dame (14, 7).
 */
function ueberDenTisch(
  alle: readonly Ausloeser[],
  held: { readonly x: number; readonly y: number },
  vorne: { readonly x: number; readonly y: number },
  frei?: (x: number, y: number) => boolean,
): Ausloeser | null {
  if (!frei || (vorne.x === 0 && vorne.y === 0)) return null;
  const sitzende = alle.filter((a) => a.sitzt && a.typ !== "ausloeser");
  for (const seite of [0, -1, 1]) {
    for (let n = seite === 0 ? 1 : THEKENWEITE; n <= TISCHWEITE; n++) {
      const davor = { x: held.x + (n - 1) * vorne.x, y: held.y + (n - 1) * vorne.y };
      const koerper = sitzende.some((a) => a.x === davor.x && a.y - 1 === davor.y);
      if (n > 1 && frei(davor.x, davor.y) && !koerper) break;
      const x = davor.x + vorne.x + seite * vorne.y;
      const y = davor.y + vorne.y + seite * vorne.x;
      const dort = mitVorrang(sitzende.filter((a) => a.x === x && a.y === y));
      if (dort) return dort;
    }
  }
  return null;
}

/** Figur oder Statist zwei Felder vor dem Helden, wenn das Feld dazwischen gesperrt ist. */
function ueberTheke(
  alle: readonly Ausloeser[],
  held: { readonly x: number; readonly y: number },
  vorne: { readonly x: number; readonly y: number },
  frei?: (x: number, y: number) => boolean,
): Ausloeser | null {
  if (!frei || (vorne.x === 0 && vorne.y === 0)) return null;
  if (frei(held.x + vorne.x, held.y + vorne.y)) return null;
  const x = held.x + THEKENWEITE * vorne.x;
  const y = held.y + THEKENWEITE * vorne.y;
  const dort = alle.filter((a) => a.x === x && a.y === y && a.typ !== "ausloeser");
  return mitVorrang(dort);
}

/**
 * Teilen sich mehrere Auslöser eine Kachel, gilt zuerst die Figur, dann ein Statist, dann ein Ding.
 * Warum (Spieltest Akt 1, 8.12.2026 abends, Bündel K): Vor Coach Delgado in Cedar Creek griff der
 * Aktionsknopf das Plakat auf demselben Feld statt den Coach, obwohl der Questpfeil auf sie
 * zeigte; dasselbe Muster hing in Akt 4. Wer vor einer Figur steht, will mit ihr reden.
 * Beispiel: [plakat (ausloeser), coachCedar (figur)] → coachCedar. Sonderfall: leer → null.
 */
function mitVorrang(liste: readonly Ausloeser[]): Ausloeser | null {
  return (
    liste.find((a) => a.typ === "figur") ??
    liste.find((a) => a.typ === "statist") ??
    liste[0] ??
    null
  );
}

/** Was die Szene sich zwischen zwei Bildern über den letzten Treffer merkt. */
export interface Meldezustand {
  /** Zuletzt gemeldeter Treffer als „name|darauf“ oder „name|davor“, null ohne Treffer. */
  readonly letzter: string | null;
  /** Der Held steht noch auf dem Auslöser, über den er kam (zählt erst nach dem Verlassen). */
  readonly startOffen: boolean;
  /** Name des Auslösers, auf dem der Held ankam; solange er darauf steht, meldet die Szene nichts. */
  readonly sperre?: string;
  /** So viele Bilder stand der Held schon still auf dem Auslöser der Ankunft (bis RUHEBILDER). */
  readonly ruhe?: number;
  /** Eingang (`hinein`), der schon ausgelöst hat; zählt erst wieder, wenn der Held ihn verließ. */
  readonly betreten?: string;
}

/**
 * Nach so vielen Bildern Stillstand auf dem Auslöser der Ankunft zählt ein Schritt in den
 * Durchgang wieder (etwa eine Drittelsekunde). Eine gehaltene Taste meldet sich nach einem
 * Kartenwechsel viel früher zurück; sie schickt den Helden deshalb weiter nicht zurück.
 */
export const RUHEBILDER = 20;

/** Zustand direkt nach dem Betreten einer Karte oder dem Versetzen auf derselben Karte. */
export const MELDE_START: Meldezustand = { letzter: null, startOffen: true };

/** Eine Meldung an die Oberwelt: der Treffer, oder null, wenn der Held nichts mehr trifft. */
export type Meldung = {
  readonly name: string;
  readonly typ: Ausloeser["typ"];
  readonly darauf: boolean;
  /** Der Held steht darauf und geht in den Durchgang (nur dann wechselt ein Übergang die Karte). */
  readonly durch: boolean;
} | null;

/**
 * Ein Bild der Szene: Was meldet sie, wenn der Held jetzt so steht? Gemeldet wird nur bei
 * Änderung; „davor“, „darauf“ und „durch“ sind drei Zustände. „durch“ heißt: Der Held steht auf
 * dem Auslöser, eine Richtung ist gedrückt (`geht`), und sie führt in den Durchgang (siehe
 * Dateikopf). Der Auslöser, auf dem der Held ankommt, zählt erst nach dem Verlassen, oder wenn
 * der Held dort RUHEBILDER lang stillstand und dann in den Durchgang geht. Warum die Ausnahme:
 * Nach einer Partie am gesperrten Übergang (Wegsperren S15 bis S17) steht der Held wieder auf dem
 * Übergangsfeld; ohne sie reagierte der Übergang nicht, bis man einen Schritt zurück und wieder
 * vor ging (Befund im Browser, 18.11.2026).
 * Ausgabe: der neue Zustand und `meldung` (fehlt, wenn nichts zu melden ist).
 * Beispiel: Held tritt von unten auf das Türfeld und drückt weiter nach oben → Meldung mit
 * darauf: true und durch: true; läuft er seitlich darüber, bleibt durch false.
 */
export function meldeschritt(
  zustand: Meldezustand,
  alle: readonly Ausloeser[],
  held: {
    readonly x: number;
    readonly y: number;
    readonly richtung: string;
    readonly geht?: boolean;
  },
  frei?: (x: number, y: number) => boolean,
): { readonly zustand: Meldezustand; readonly meldung?: Meldung } {
  const { treffer, darauf } = triffAusloeser(alle, held, frei);
  // Ankunft auf einem Übergang (enger Steg): Er schweigt, bis der Held ihn verlassen hat. Nur
  // Übergänge (mit Durchgang) lösen beim Betreten etwas aus; andere Auslöser bieten den
  // Aktionsknopf an und melden sich gleich (Odettes Flohmarkt nach einer abgebrochenen Runde:
  // ohne Knopf, bis man einen Schritt weg und zurück ging; schwacher Durchlauf, 24.11.2026).
  const ankunft = darauf?.durchgang ? darauf.name : undefined;
  const sperre = zustand.startOffen ? ankunft : zustand.sperre;
  // Wer nach dem Gespräch noch auf der Schwelle steht und weiter drückt, geht nicht gleich wieder
  // hinein (Hinweis S4, 25.12.2026; Wärterhaus nach „Weitergehen“), auch nicht nach dem Neuaufbau.
  const schonDrin = darauf?.hinein && (zustand.startOffen || zustand.betreten === darauf.name);
  const hindurch = darauf?.durchgang ?? (schonDrin ? undefined : darauf?.hinein) ?? [];
  const durch = darauf !== null && held.geht === true && hindurch.includes(held.richtung);
  const merke = darauf?.hinein && (schonDrin || durch) ? { betreten: darauf.name } : {};
  if (sperre !== undefined && darauf?.name === sperre) {
    const bisher = zustand.ruhe ?? 0;
    const ruhe = held.geht === true ? bisher : Math.min(bisher + 1, RUHEBILDER);
    if (!(durch && bisher >= RUHEBILDER)) {
      return { zustand: { letzter: `${sperre}|darauf`, startOffen: false, sperre, ruhe } };
    }
  }
  const lage = treffer === darauf ? (durch ? "durch" : "darauf") : "davor";
  const name = treffer ? `${treffer.name}|${lage}` : null;
  const neu = { letzter: name, startOffen: false, ...merke };
  if (name === zustand.letzter) return { zustand: neu };
  return {
    zustand: neu,
    meldung: treffer
      ? { name: treffer.name, typ: treffer.typ, darauf: treffer === darauf, durch }
      : null,
  };
}
