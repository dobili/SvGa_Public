/**
 * Laufen im Spieler-Durchlauf: Weg über die freien Kacheln suchen, das Steuerkreuz halten, bis
 * der Held am Ende eines geraden Stücks steht, sich einem Ding zuwenden (in einen Durchgang gehen:
 * durchgang.ts).
 *
 * Warum: Ob eine Figur erreichbar ist und ein Übergang reagiert, zeigt nur der Held, der wirklich
 * mit gehaltenem Steuerkreuz läuft. Gemessen wird dabei die Zeit, die der Finger auf dem Kreuz
 * liegt (Laufzeit im Spiel).
 * Abhängigkeiten: ablenkung.ts, eingabe.ts, lage.ts, wegsuche.ts, welt.ts.
 * Beispiel: geheZu(lauf, wissen, [{ x: 5, y: 9 }]) → "da", wenn der Held auf (5, 9) steht.
 */
import type { Kachelort } from "../../src/abenteuer/oberwelt/uebergangslauf";
import { abgelenkt, feinschritt } from "./ablenkung";
import { halteRichtung, lasseRichtung, type Lauf, type Richtung } from "./eingabe";
import { ausgerollt, bereiteLage, feldAus, liesLage } from "./lage";
import type { Kartenwissen } from "./welt";
import { harteKacheln, sucheWeg } from "./wegsuche";

/** Versatz je Richtung. */
export const VERSATZ: Readonly<Record<Richtung, Kachelort>> = {
  oben: { x: 0, y: -1 },
  unten: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
};
const RICHTUNGEN = Object.keys(VERSATZ) as Richtung[];

/** So lange ohne neue Kachel gilt der Held als aufgehalten (ms). */
const STEHT_MS = 1100;
/** Frist für ein gerades Stück je Kachel und als Zuschlag (ms). */
const MS_JE_KACHEL = 420;
const ZUSCHLAG_MS = 2500;
/** So viel länger als die Frist im Browser wartet der Durchlauf auf dessen Antwort (ms). */
const NOTFALL_MS = 5000;
/** So oft plant der Durchlauf auf einer Strecke um, bevor er aufgibt. */
const MAX_UMWEGE = 12;
/**
 * Beginnt ein Gang so oft auf derselben Kachel, pendelt der Held (etwa zwischen zwei Kacheln an
 * einer Kante); dann sperrt der Gang die nächste Kachel seines Wegs und plant anders.
 */
const PENDEL_AB = 3;
/** So lange drückt der Held zum Umdrehen (ms). */
const DREHEN_MS = 90;
/** So viele Plätze an einem Ding versucht der Held, so oft sieht er je Platz nach dem Aktionsknopf. */
const PLAETZE_VERSUCHEN = 3;
const AKTION_WARTEN = 6;
/**
 * Knopftexte ohne Auslöser (Bank, Bett, Tier: useVerscheuchen.ts). Sie zählen beim Herangehen nicht:
 * Neben der Bank hinter Doktor Falk (Bergstation Summit City) stand „Ausruhen“, der Held drehte
 * sich nicht zu ihm, und der Tipp öffnete „Warten …“ (Botprobe, 3.12.2026).
 */
const NEBENAKTIONEN = new Set(["Ausruhen", "Schlafen bis morgen", "Verscheuchen"]);
export const hauptaktion = (text: string | null) => text !== null && !NEBENAKTIONEN.has(text);
/** Richtung von einem Feld zum Nachbarfeld, oder null. */
export function richtungZu(von: Kachelort, nach: Kachelort): Richtung | null {
  return (
    RICHTUNGEN.find((r) => von.x + VERSATZ[r].x === nach.x && von.y + VERSATZ[r].y === nach.y) ??
    null
  );
}

/** Warum ein gehaltenes Stück endete. */
type Halt = "ziel" | "steht" | "fenster" | "abseits" | "frist";

/**
 * Wartet im Browser, bis der Held auf `ziel` steht, etwas dazwischenkommt (Fenster, Welt weg), er
 * die erlaubten Kacheln verlässt oder zu lange auf einer Kachel steht. Liest nur die Anzeige.
 */
function warteAufKachelImBrowser(a: {
  ziel: string;
  erlaubt: string[];
  stehtMs: number;
  fristMs: number;
}): Promise<{ grund: string; kachel: string }> {
  return new Promise((fertig) => {
    const anzeige = () =>
      document.querySelector("[data-testid='abenteuer-kachel']")?.textContent ?? "";
    const beginn = performance.now();
    let letzte = anzeige();
    let seit = beginn;
    const takt = () => {
      const jetzt = performance.now();
      const kachel = anzeige();
      const fenster =
        document.querySelector("[data-testid='abenteuer-dialog']") !== null ||
        document.querySelector(".abenteuer-steuerkreuz") === null;
      if (kachel !== letzte) {
        letzte = kachel;
        seit = jetzt;
      }
      let grund: string | null = null;
      if (fenster) grund = "fenster";
      else if (kachel === a.ziel) grund = "ziel";
      else if (!a.erlaubt.includes(kachel)) grund = "abseits";
      else if (jetzt - seit > a.stehtMs) grund = "steht";
      else if (jetzt - beginn > a.fristMs) grund = "frist";
      if (!grund) return;
      clearInterval(uhr);
      fertig({ grund, kachel });
    };
    // Mit einer Uhr statt Bild für Bild: Zeichnet der Browser gerade keine Bilder (Last, Seite
    // im Hintergrund), käme sonst nie eine Antwort, und der Durchlauf hinge (18.11.2026).
    const uhr = setInterval(takt, 16);
    takt();
  });
}

/** Hält eine Richtung, bis der Held auf `ziel` steht oder etwas dazwischenkommt; misst die Zeit. */
async function halteBis(
  lauf: Lauf,
  richtung: Richtung,
  ziel: Kachelort,
  erlaubt: readonly Kachelort[],
): Promise<Halt> {
  const beginn = Date.now();
  if (!(await halteRichtung(lauf, richtung))) return "fenster";
  const fristMs = erlaubt.length * MS_JE_KACHEL + ZUSCHLAG_MS;
  const warten = lauf.seite
    .evaluate(warteAufKachelImBrowser, {
      ziel: `${ziel.x},${ziel.y}`,
      erlaubt: erlaubt.map((k) => `${k.x},${k.y}`),
      stehtMs: STEHT_MS,
      fristMs,
    })
    .catch(() => ({ grund: "fenster", kachel: "" }));
  // Antwortet die Seite gar nicht (eingefroren), endet das Stück trotzdem nach der Frist.
  const notfall = new Promise<{ grund: string; kachel: string }>((fertig) => {
    setTimeout(() => fertig({ grund: "frist", kachel: "" }), fristMs + NOTFALL_MS);
  });
  const ergebnis = await Promise.race([warten, notfall]);
  await lasseRichtung(lauf);
  // Die Wartezeit vor einem Hindernis ist keine Laufzeit.
  const gewartet = ergebnis.grund === "steht" ? STEHT_MS : 0;
  lauf.messung.jetzt.laufMs += Math.max(0, Date.now() - beginn - gewartet);
  if (ergebnis.grund === "ziel") lauf.messung.jetzt.schritte += erlaubt.length - 1;
  return ergebnis.grund as Halt;
}

/** Das erste gerade Stück eines Wegs: Richtung und die Kacheln bis zur ersten Ecke. */
function geradesStueck(weg: readonly Kachelort[]): { richtung: Richtung; kacheln: Kachelort[] } {
  const richtung = richtungZu(weg[0] as Kachelort, weg[1] as Kachelort) ?? "oben";
  const kacheln = [weg[0] as Kachelort];
  for (let i = 1; i < weg.length; i++) {
    if (richtungZu(weg[i - 1] as Kachelort, weg[i] as Kachelort) !== richtung) break;
    kacheln.push(weg[i] as Kachelort);
  }
  return { richtung, kacheln };
}

/** Die beiden Richtungen quer zu einer Laufrichtung. */
const QUER: Readonly<Record<Richtung, readonly Richtung[]>> = {
  oben: ["links", "rechts"],
  unten: ["links", "rechts"],
  links: ["unten", "oben"],
  rechts: ["unten", "oben"],
};
/** So lange drückt der Held beim Rütteln quer (ms). */
const RUETTELN_MS = 130;

/**
 * Rütteln an einer Engstelle: ein kurzes Stück quer, dann wieder in die Laufrichtung. Manche
 * Durchlässe sind nur wenige Pixel breit (Geländer, Bänke); ein Mensch kommt dort durch, wenn er
 * etwas versetzt anläuft. Ausgabe: ob der Held danach auf der nächsten Kachel steht.
 */
async function ruettle(lauf: Lauf, hier: Kachelort, richtung: Richtung): Promise<boolean> {
  const vor = { x: hier.x + VERSATZ[richtung].x, y: hier.y + VERSATZ[richtung].y };
  for (const quer of QUER[richtung]) {
    if (!(await halteRichtung(lauf, quer))) return false;
    await lauf.seite.waitForTimeout(RUETTELN_MS);
    await lasseRichtung(lauf);
    const stand = feldAus((await liesLage(lauf.seite)).kachel);
    if (!stand || stand.x !== hier.x || stand.y !== hier.y) return false;
    if ((await halteBis(lauf, richtung, vor, [hier, vor])) === "ziel") {
      lauf.messung.log(`Engstelle vor ${vor.x},${vor.y}: mit Rütteln (${quer}) durchgekommen`);
      return true;
    }
  }
  return false;
}

/** Wie ein Gang endete. */
export type Gang = "da" | "keinWeg" | "fenster" | "aufgehalten";

/**
 * Geht zu einem der Zielfelder. Wird der Held aufgehalten (Statist, Tier, Figur, die im
 * Kartenwissen fehlt, feine Kollision), gilt die Kachel vor ihm für diesen Gang als gesperrt, und
 * er plant um.
 * Ausgabe: "da" (steht auf einem Ziel), "keinWeg", "fenster" (ein Fenster ging auf oder die Karte
 * wechselte), "aufgehalten" (nach MAX_UMWEGE Umwegen).
 */
export async function geheZu(
  lauf: Lauf,
  wissen: Kartenwissen,
  ziele: readonly Kachelort[],
): Promise<Gang> {
  const gesperrt = new Set<string>();
  const starts = new Map<string, number>();
  let szene: string | undefined;
  for (let umweg = 0; umweg <= MAX_UMWEGE; umweg++) {
    const lage = await bereiteLage(lauf.seite);
    const hier = feldAus(lage.kachel);
    if (!hier || !lage.kreuz || lage.dialog) return "fenster";
    // Neue Szene (Tür im Vorbeigehen ausgelöst): Die Kachel gehört schon zur neuen Karte, das
    // Kartenwissen nicht mehr (Diner-Tür Maple Falls: Held auf 5,11 im Diner, 27.11.2026).
    szene ??= lage.szene;
    if (lage.szene !== szene) return "fenster";
    const auf = (f: Kachelort) => ziele.some((z) => z.x === f.x && z.y === f.y);
    if (auf(hier)) {
      // Erst ausrollen lassen; über das Ziel hinausgerollt: von dort neu planen.
      const steht = await ausgerollt(lauf.seite, szene);
      if (steht === null) return "fenster";
      const feld = feldAus(steht);
      if (feld && auf(feld)) return "da";
      continue;
    }
    const weg = sucheWeg(wissen, hier, ziele, gesperrt);
    if (!weg) return gesperrt.size > 0 ? "aufgehalten" : "keinWeg";
    const { richtung, kacheln } = geradesStueck(weg);
    const ende = kacheln[kacheln.length - 1] as Kachelort;
    const start = (starts.get(lage.kachel) ?? 0) + 1;
    starts.set(lage.kachel, start);
    const naechste = kacheln[1];
    if (start > PENDEL_AB && naechste) {
      gesperrt.add(`${naechste.x},${naechste.y}`);
      // Der neue Weg bekommt einen Versuch: Sonst sperrte er gleich auch die freien Nachbarn, und
      // der Held stand 20 s in der Türnische der Kantine (Ironwood 65,16, Durchlauf 22.12.2026).
      starts.set(lage.kachel, PENDEL_AB - 1);
      lauf.messung.log(`pendelt auf ${lage.kachel}, sperre ${naechste.x},${naechste.y}, plane um`);
      continue;
    }
    // Ein einzelner Schritt mit gehaltenem Kreuz rollt über das Ziel hinaus (Pixellauf): tippen.
    const halt =
      kacheln.length === 2
        ? await feinschritt(lauf, richtung, ende)
        : await halteBis(lauf, richtung, ende, kacheln);
    if (process.env.DURCHLAUF_SPUR) {
      const nach = (await liesLage(lauf.seite)).kachel;
      lauf.messung.log(
        `    Stück ${hier.x},${hier.y} ${richtung} bis ${ende.x},${ende.y}: ${halt}, steht auf ${nach}`,
      );
    }
    if (halt === "fenster") return "fenster";
    // Weg verlassen: Kartenwechsel (neu planen lassen) oder Ablenkung (ablenkung.ts).
    const gang = { szene, weg: [hier, ...kacheln], richtung, ziele };
    if (halt === "abseits" && (await abgelenkt(lauf, gang, gesperrt)) === "karte") return "fenster";
    if (halt === "abseits") continue;
    if (halt === "ziel") {
      umweg--;
      continue;
    }
    // Aufgehalten: erst rütteln wie ein Mensch (ein Stück quer, dann wieder vor), dann die Kachel
    // vor dem Helden sperren und neu planen.
    const jetzt = feldAus((await liesLage(lauf.seite)).kachel);
    if (jetzt && halt === "steht" && (await ruettle(lauf, jetzt, richtung))) {
      umweg--;
      continue;
    }
    if (jetzt) {
      const vor = `${jetzt.x + VERSATZ[richtung].x},${jetzt.y + VERSATZ[richtung].y}`;
      gesperrt.add(vor);
      if (!wissen.belebt.has(vor)) {
        harteKacheln.set(wissen.datei, (harteKacheln.get(wissen.datei) ?? new Set()).add(vor));
      }
      lauf.messung.log(`aufgehalten vor ${vor} (${halt}), plane um`);
      await fotografiereHalt(lauf, vor, wissen.belebt.has(vor));
    }
  }
  return "aufgehalten";
}

/** Höchstens so viele Fotos von Halten je Lauf (Platte schonen). */
const HALTFOTOS_HOECHSTENS = 60;
/** Schon fotografierte Halte („karte@x,y“). */
const haltfotos = new Set<string>();

/**
 * Hält fest, wo der Held vor einer Kachel stehen blieb, die laut Karte frei ist (Spieler-Durchlauf
 * nach dem Kartenumbau, 2.12.2026): Felsen, Geländer, Bäume oder Figuren? Das Foto zeigt es; der
 * Dateiname sagt, ob auf der Kachel wandernde Statisten oder Tiere vorbeikommen („belebt“).
 * Je Kachel einmal, höchstens HALTFOTOS_HOECHSTENS je Lauf.
 */
async function fotografiereHalt(lauf: Lauf, vor: string, belebt: boolean): Promise<void> {
  // Ohne Ordner (stiller Platzhalter der Ausdauertests) kein Foto, sonst legte playwright einen
  // Ordner „() => undefined“ im Arbeitsbaum an (Hinweis des Schach-App-Chats, 4.12.2026).
  if (typeof lauf.messung.ordner !== "string") return;
  const name = `${lauf.messung.karte}@${vor}`;
  if (haltfotos.has(name) || haltfotos.size >= HALTFOTOS_HOECHSTENS) return;
  haltfotos.add(name);
  const datei = `halt-${name.replace("@", "-").replace(",", "_")}${belebt ? "-belebt" : ""}.png`;
  await lauf.seite
    .screenshot({ path: `${lauf.messung.ordner}/bilder/${datei}` })
    .catch(() => undefined);
}

/** Dreht den Helden in eine Richtung (kurzer Druck). */
export async function dreheZu(lauf: Lauf, richtung: Richtung): Promise<void> {
  if (!(await halteRichtung(lauf, richtung))) return;
  await lauf.seite.waitForTimeout(DREHEN_MS);
  await lasseRichtung(lauf);
  await lauf.seite.waitForTimeout(150);
}

/**
 * Meint der Aktionsknopf das gesuchte Ding? Eingaben: Lage (Text und `data-ziel` des Knopfs) und
 * der Name des Dings (ohne Namen zählt jede Hauptaktion).
 * Warum: In der Capital Arena (Akt 4, Durchlauf P1) stand der Held nach der Aussage neben der
 * Turnierleiterin und Nova und sah Nova an. Der Knopf „Sprechen“ war schon da, der Durchlauf drehte
 * sich deshalb nicht zur Turnierleiterin und hörte fünfmal Novas Satz; das Halbfinale begann nicht.
 * Beispiel: Knopf „Sprechen“ mit Ziel „nova“, gesucht „turnierleiterin“ → false.
 * Sonderfall: Ohne `data-ziel` (ältere Fassung der App) zählt der Knopf wie bisher.
 */
export function aktionFuerZiel(
  lage: { readonly aktion: string | null; readonly aktionZiel: string | null },
  name?: string,
): boolean {
  if (!hauptaktion(lage.aktion)) return false;
  return name === undefined || lage.aktionZiel === null || lage.aktionZiel === name;
}

/**
 * Geht an ein Ding heran (auf sein Feld, wenn es frei ist, sonst daneben mit Blick darauf, eine
 * Figur auch über die Theke) und wartet, bis der Aktionsknopf erscheint, der dieses Ding meint
 * (`name`, aktionFuerZiel).
 * Ausgabe: "aktion" (Knopf da), "fenster", "keinWeg", "aufgehalten" oder "ohneAktion" (steht
 * davor, aber kein Knopf für dieses Ding).
 */
export async function geheAn(
  lauf: Lauf,
  wissen: Kartenwissen,
  felder: readonly Kachelort[],
  name?: string,
): Promise<Gang | "aktion" | "ohneAktion"> {
  const plaetze = new Map<string, { platz: Kachelort; blick: Richtung | null }>();
  const merke = (platz: Kachelort, blick: Richtung | null) => {
    const schluessel = `${platz.x},${platz.y}`;
    if (wissen.frei(platz.x, platz.y) && !plaetze.has(schluessel))
      plaetze.set(schluessel, { platz, blick });
  };
  // Figuren spricht man auch über die Theke an, zwei Felder weit (ausloeserebene.ts, ueberTheke):
  // Okoro hinter seiner Theke war sonst nur durch eine Lücke erreichbar, die der Held nicht
  // nimmt (Akt-2-Lauf 11.12.2026, je eine Minute „aufgehalten“).
  const figur = wissen.dinge.some((d) => d.name === name && d.typ === "figur");
  for (const f of felder) {
    if (wissen.frei(f.x, f.y)) merke(f, null);
    for (const r of RICHTUNGEN) {
      const n = { x: f.x - VERSATZ[r].x, y: f.y - VERSATZ[r].y };
      merke(n, r);
      if (figur && !wissen.frei(n.x, n.y))
        merke({ x: n.x - VERSATZ[r].x, y: n.y - VERSATZ[r].y }, r);
    }
  }
  // Plätze direkt an einem Übergang zuletzt: Der Held rollt beim Anhalten ein Stück weiter und
  // stand im Pavillon von Riverton statt vor dem Limonadenglas im Ausgang (Ansprechprobe S1,
  // 11.12.2026). Sie bleiben als letzter Versuch, manchmal sieht man ein Ding nur von dort.
  const amUebergang = ({ platz }: { platz: Kachelort }) =>
    RICHTUNGEN.some((r) =>
      wissen.uebergangsfelder.has(`${platz.x + VERSATZ[r].x},${platz.y + VERSATZ[r].y}`),
    );
  const sicher = new Map([...plaetze].filter(([, p]) => !amUebergang(p)));
  const zuletzt = new Map([...plaetze].filter(([k]) => !sicher.has(k)));
  const erst = await versuchePlaetze(lauf, wissen, sicher.size > 0 ? sicher : zuletzt, name);
  if (erst !== "ohneAktion" || sicher.size === 0 || zuletzt.size === 0) return erst;
  return versuchePlaetze(lauf, wissen, zuletzt, name);
}

/**
 * Geht nacheinander zu bis zu PLAETZE_VERSUCHEN Plätzen (von manchen Seiten trifft der Blick das
 * Ding nicht, hohe Möbel) und wartet dort auf den Aktionsknopf für `name`.
 */
async function versuchePlaetze(
  lauf: Lauf,
  wissen: Kartenwissen,
  plaetze: ReadonlyMap<string, { platz: Kachelort; blick: Richtung | null }>,
  name?: string,
): Promise<Gang | "aktion" | "ohneAktion"> {
  const offen = new Map(plaetze);
  for (let versuch = 0; versuch < PLAETZE_VERSUCHEN && offen.size > 0; versuch++) {
    const gang = await geheZu(
      lauf,
      wissen,
      [...offen.values()].map((p) => p.platz),
    );
    if (gang !== "da") return versuch === 0 ? gang : "ohneAktion";
    const lage = await liesLage(lauf.seite);
    const blick = offen.get(lage.kachel)?.blick ?? null;
    offen.delete(lage.kachel);
    if (blick && !aktionFuerZiel(lage, name)) await dreheZu(lauf, blick);
    for (let i = 0; i < AKTION_WARTEN; i++) {
      const jetzt = await liesLage(lauf.seite);
      if (jetzt.dialog || !jetzt.kreuz) return "fenster";
      if (aktionFuerZiel(jetzt, name)) return "aktion";
      if (i === AKTION_WARTEN - 1 && hauptaktion(jetzt.aktion))
        lauf.messung.log(`    Knopf meint ${jetzt.aktionZiel ?? "?"} statt ${name ?? "?"}`);
      await lauf.seite.waitForTimeout(100);
    }
  }
  return "ohneAktion";
}
