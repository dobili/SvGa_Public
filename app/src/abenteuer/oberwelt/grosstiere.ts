/**
 * Große Tiere (Kuh, Pferd, Bison, Hirsch, Pelikan): Wer in einer Herde sperrt, und wie sie Abstand
 * voneinander halten.
 *
 * Warum (Wunsch des Autors über den Hauptchat, 22.12.2026): Von einer Herde sperrte nur das erste
 * Tier, der Held lief durch die übrigen Kühe hindurch. Jetzt sperrt jedes große Tier seinen
 * Fußstreifen wie eine Figur. Und wich ein Pferd dem Helden aus, lief es in das nächste hinein (drei
 * Pferde in der engen Weide an der Landstraße, Pelikane in Port Delacroix): Ein großes Tier ist
 * breiter als seine Kachel. Es meidet jetzt auch die Nachbarfelder anderer großer Tiere und die
 * ihrer Ziele. Findet es kein Feld, bleibt es stehen und lässt den Helden nach einer Sekunde Drängen
 * durch (tierweg.ts, scheuche), er wird also nie eingesperrt.
 * Kleine Tiere, Schwimmer und Flieger verhalten sich wie bisher.
 * Rolle im Gesamtbild: reine Logik für belebungsschicht.ts und tierweg.ts.
 * Abhängigkeiten: tiere.ts (Art), belebung.ts und belebungsbewegung.ts (Typen).
 */
import type { Belebung, Feld } from "./belebung";
import type { Bewegung, Umgebung } from "./belebungsbewegung";
import type { Richtung } from "./szene";
import { tierartVon } from "./tiere";

/** Arten, von denen jedes Tier der Herde sperrt. */
const SPERRT = new Set(["kuh", "pferd", "pony", "esel", "schimmel", "bison", "hirsch"]);
/** Dazu Arten, die breiter als ihre Kachel sind und Abstand brauchen. */
const BRAUCHT_ABSTAND = new Set([...SPERRT, "pelikan"]);
/** So weit (Kacheln, auch schräg) liegt das Nachbarfeld eines großen Tiers. */
const NACHBAR = 1;
/** Reichweite nach vorn und zur Seite, in der ein großes Tier den Körper des Helden aufhält. */
const VORN = 1.3;
const SEITLICH = 0.8;

type Tier = Pick<Belebung, "typ" | "name" | "bild" | "verhalten">;

/** Am Boden, also nicht im Wasser und nicht in der Luft? */
const amBoden = (v: Tier): boolean =>
  v.typ === "tier" && v.verhalten !== "schwimmen" && v.verhalten !== "fliegen";

/** Art je Tier, einmal bestimmt: Gefragt wird in jedem Bild, die Namenssuche ist dafür zu langsam. */
const arten = new WeakMap<Tier, string>();

function artIn(v: Tier, gesucht: ReadonlySet<string>): boolean {
  if (!amBoden(v)) return false;
  const art = arten.get(v) ?? tierartVon(v.name, v.bild) ?? "";
  arten.set(v, art);
  return gesucht.has(art);
}

/**
 * Sperrt das i-te Tier dieser Schar den Helden? Das erste wie bisher, bei großen Arten jedes.
 * Rennende Herden nur mit dem ersten: Eine Sperre mit Tempo schöbe den Helden vor sich her.
 * Beispiel: vierte Kuh von „kuehe“ → ja; zweite Taube → nein; drittes rennendes Wildpferd → nein.
 */
export function sperrtInSchar(v: Tier, i: number): boolean {
  return i === 0 || (v.verhalten !== "rennen" && artIn(v, SPERRT));
}

/** Braucht dieses Tier Abstand zu anderen großen Tieren? Beispiel: Pferd → ja, Ente → nein. */
export function brauchtAbstand(v: Tier): boolean {
  return artIn(v, BRAUCHT_ABSTAND);
}

const kachel = (p: Feld): Feld => ({ x: Math.round(p.x), y: Math.round(p.y) });
const ring = (a: Feld, b: Feld): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const weit = (a: Feld, b: Feld): number => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Die Umgebung eines großen Tiers: Die Nachbarfelder anderer großer Tiere und ihrer Ziele sind für
 * es belegt. Stehen zwei schon zu nah, darf es sich entfernen, sonst käme es nie auseinander.
 * Eingaben: Umgebung für alle, Bewegung dieses Tiers, die der anderen großen.
 * Beispiel: Pferd auf (24, 23), ein zweites auf (27, 23) → (25, 23) frei, (26, 23) belegt.
 */
export function mitAbstand(
  u: Umgebung,
  selbst: Pick<Bewegung, "x" | "y">,
  andere: readonly Pick<Bewegung, "x" | "y" | "ziel">[],
): Umgebung {
  const orte = andere.flatMap((a) => [kachel(a), ...(a.ziel ? [a.ziel] : [])]);
  if (orte.length === 0) return u;
  const hier = kachel(selbst);
  const zuNah = (x: number, y: number) =>
    orte.some((o) => {
      const dort = { x, y };
      if (ring(dort, o) > NACHBAR) return false;
      return ring(hier, o) > NACHBAR || weit(dort, o) <= weit(hier, o);
    });
  return {
    ...u,
    frei: (x, y) => u.frei(x, y) && !zuNah(x, y),
    belegt: (x, y) => u.belegt?.(x, y) === true || zuNah(x, y),
  };
}

/**
 * Das große Tier, das den Helden gerade aufhält, auch wenn er zwischen zwei Kacheln geht: Neben- oder
 * hintereinander stehende Kühe lassen ihn sonst an einer Kante hängen, ohne dass eine ausweicht.
 * Beispiel: Held auf (9,5, 6) geht nach oben, Kuh auf (10, 5) → die Kuh.
 */
export function grossesTierVor<T extends { readonly v: Belebung; readonly b: Bewegung }>(
  held: Feld,
  blick: Richtung,
  tiere: readonly T[],
): T | null {
  const treffer = tiere.flatMap((t) => {
    if (!artIn(t.v, SPERRT) || (t.b.durchlass ?? 0) > 0) return []; // lässt ihn schon durch
    const [dx, dy] = [t.b.x - held.x, t.b.y - held.y];
    const vorn = { oben: -dy, unten: dy, links: -dx, rechts: dx }[blick];
    const seitlich = Math.abs(blick === "oben" || blick === "unten" ? dx : dy);
    return vorn > 0 && vorn <= VORN && seitlich < SEITLICH ? [{ t, seitlich }] : [];
  });
  return treffer.sort((a, b) => a.seitlich - b.seitlich)[0]?.t ?? null;
}
