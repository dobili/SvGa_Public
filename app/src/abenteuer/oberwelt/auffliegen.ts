/**
 * Landvögel fliegen auf (Befund des Autors 12.12.2026): Pelikane, Möwen, Reiher, Tauben, Krähen …
 * liefen bisher nur ein Stück vor dem Helden weg. Jetzt fliegen sie auf, wenn er näher als
 * AUFFLIEGEN_AB Kacheln kommt, landen FLUGWEITE Kacheln weiter weg von ihm auf einem freien Feld und
 * fliegen nach einer Weile heim, sobald er fort ist.
 *
 * Rolle im Gesamtbild: belebungsbewegung.ts (schritt) gibt jeden Schritt eines Tiers dieser Arten
 * zuerst hierher; im Flug übernimmt dieses Modul ganz (über Wände, Figuren und Wasser hinweg).
 * belebungsschicht.ts zeichnet Fliegende über allem, tierweg.ts zählt sie nicht als Hindernis.
 * Die Arten stehen in tierarten.json unter `auffliegen` (eine Liste für App und Prüfung).
 * Abhängigkeiten: tiere.ts (Art aus Name und Bild), tierarten.json.
 * Beispiel: Pelikan sitzt auf dem Kai, der Held kommt auf 2 Kacheln → er fliegt 6 Kacheln weg vom
 * Helden, setzt sich dort und kehrt 15 bis 30 Sekunden später heim, wenn der Held weit genug weg ist.
 */
import type { Belebung, Feld, Tierverhalten } from "./belebung";
import type { Bewegung, Umgebung } from "./belebungsbewegung";
import tierarten from "./tierarten.json";
import { tierartVon } from "./tiere";

/** Näher als so viele Kacheln: auffliegen. */
export const AUFFLIEGEN_AB = 3;
/** So weit vom Helden weg landet der Vogel (Kacheln). */
export const FLUGWEITE = 6;
/** Tempo im Flug (Kacheln je Sekunde). */
export const FLUGTEMPO = 5;
/** Sekunden nach der Landung, bis er heimfliegt (von, bis), und Abstand des Helden dafür. */
const HEIMKEHR_S: readonly [number, number] = [15, 30];
const HEIMKEHR_AB = 2 * AUFFLIEGEN_AB;
/** So weit sucht er um das Landeziel ein freies Feld (Kacheln). */
const LANDESUCHE = 3;
/** Unter diesem Abstand gilt ein Ziel als erreicht (wie belebungsbewegung.ts). */
const ANGEKOMMEN = 0.02;

/** Flugzustand eines Tiers (Teil von Bewegung, belebungsbewegung.ts). */
export interface Flug {
  /** Ist gerade in der Luft (aufgeflogen oder auf dem Heimflug). */
  fliegt?: boolean;
  /** Wo er vor dem ersten Auffliegen saß; null oder fehlt: daheim. */
  heim?: Feld | null;
  /** Sekunden bis zum Heimflug. */
  heimIn?: number;
}

const ARTEN: ReadonlySet<string> = new Set(tierarten.auffliegen);
/**
 * Verhalten, die schwimmen, schlafen oder folgen: dort bleibt alles wie bisher. „fliegen“ gehört
 * seit Befund B22 (18.12.2026) nicht mehr dazu: Möwen, Tauben und Krähen auf ihrer Flugroute saßen
 * an deren Enden und ließen den Helden durch sich hindurchlaufen; sie fliegen jetzt auf wie die
 * übrigen, aber nur, solange sie sitzen (auffliegen, `nurInRuhe`).
 */
const EIGENE: readonly Tierverhalten[] = ["schwimmen", "schlafen", "folgen"];

/**
 * Fliegt dieses Tier auf, statt wegzulaufen? Eingabe: Typ, Verhalten, Name und Bild (Art).
 * Beispiel: „pelikane“ (sitzen) → ja; „moewen“ (fliegen) → ja; „ente“ (schwimmen) → nein;
 * „katze“ → nein.
 */
export function fliegtAuf(v: Pick<Belebung, "typ" | "verhalten" | "name" | "bild">): boolean {
  if (v.typ !== "tier" || EIGENE.includes(v.verhalten)) return false;
  const art = tierartVon(v.name, v.bild ?? null);
  return art !== null && ARTEN.has(art);
}

function abstand(a: Feld, b: Feld): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Erstes freies Feld (frei und nicht belegt) um `mitte`, Ring für Ring; sonst null. */
function freiesFeldUm(mitte: Feld, u: Umgebung): Feld | null {
  for (let ring = 0; ring <= LANDESUCHE; ring++)
    for (let dy = -ring; dy <= ring; dy++)
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const f = { x: mitte.x + dx, y: mitte.y + dy };
        if (u.frei(f.x, f.y) && u.belegt?.(f.x, f.y) !== true) return f;
      }
  return null;
}

/**
 * Drehungen der Fluchtrichtung in Achtelkreisen: erst geradeaus weg, dann schräg, zur Seite und
 * zuletzt über den Helden hinweg.
 */
const DREHUNGEN: readonly number[] = [0, 1, -1, 2, -2, 3, -3, 4];

/**
 * Landeziel FLUGWEITE Kacheln vom Helden weg, in Richtung vom Helden zum Vogel (etwas gestreut),
 * auf einem freien Feld. Ist dort nichts frei, sucht er schräg, zur Seite und zuletzt hinter dem
 * Helden: Am Kai liegt geradeaus weg oft nur Wasser, dort blieb der Pelikan bis zum 25.12.2026
 * sitzen oder lief ein Stück. Sonderfall: Steht der Held genau auf ihm, fliegt er nach oben weg.
 */
export function landeziel(b: Pick<Bewegung, "x" | "y">, u: Umgebung): Feld | null {
  const dx = b.x - u.held.x;
  const dy = b.y - u.held.y;
  const laenge = Math.hypot(dx, dy) || 1;
  const streu = (u.zufall() - 1 / 2) * 2;
  const [rx, ry] = dx === 0 && dy === 0 ? [0, -1] : [dx / laenge, dy / laenge];
  for (const achtel of DREHUNGEN) {
    const [cos, sin] = [Math.cos((achtel * Math.PI) / 4), Math.sin((achtel * Math.PI) / 4)];
    const [x, y] = [rx * cos - ry * sin, rx * sin + ry * cos];
    const ziel = {
      x: Math.round(u.held.x + (x - (y * streu) / 2) * FLUGWEITE),
      y: Math.round(u.held.y + (y + (x * streu) / 2) * FLUGWEITE),
    };
    const frei = freiesFeldUm(ziel, u);
    if (frei) return frei;
  }
  return null;
}

/** Fliegt geradewegs auf das Ziel zu; true, wenn er angekommen ist. */
function fliegeZu(b: Bewegung, ziel: Feld, weite: number): boolean {
  const dx = ziel.x - b.x;
  const dy = ziel.y - b.y;
  const rest = Math.hypot(dx, dy);
  const anteil = rest <= weite ? 1 : weite / rest;
  b.x += dx * anteil;
  b.y += dy * anteil;
  if (Math.abs(dx) > Math.abs(dy)) b.richtung = dx > 0 ? "rechts" : "links";
  else if (dy !== 0) b.richtung = dy > 0 ? "unten" : "oben";
  return abstand(b, ziel) <= ANGEKOMMEN;
}

/**
 * Startet einen Flug zu `ziel`. Wer eben noch am Boden vor einem besetzten Feld wartete, wartet
 * nicht mehr: Sonst galt er den ganzen Flug lang als stehend, und sein Standbild glitt über die
 * Karte (Befund des Autors 25.12.2026, Pelikane am Kai).
 */
function starte(b: Bewegung, ziel: Feld): void {
  b.fliegt = true;
  b.flieht = true;
  b.verscheucht = false;
  b.wartet = 0;
  b.ziel = ziel;
  b.pause = 0;
}

/** Gelandet: sitzt wieder; war er nicht daheim, zählt die Uhr bis zum Heimflug. */
function lande(b: Bewegung, u: Umgebung): void {
  b.fliegt = false;
  b.flieht = false;
  b.ziel = null;
  const daheim = !b.heim || abstand(b, b.heim) <= ANGEKOMMEN;
  if (daheim) b.heim = null;
  b.heimIn = daheim ? 0 : HEIMKEHR_S[0] + u.zufall() * (HEIMKEHR_S[1] - HEIMKEHR_S[0]);
}

/**
 * Ein Schritt eines Vogels, der auffliegen kann. Ausgabe: true, wenn dieses Modul den Schritt
 * übernommen hat (im Flug, beim Auffliegen, beim Start des Heimflugs); false: das übliche Verhalten
 * (sitzen, picken, ausweichen, die eigene Flugroute) gilt. Ändert `b`.
 * `nurInRuhe` (Vögel mit Flugroute, Verhalten „fliegen“): Unterwegs auf der Route fliegen sie
 * weiter; aufgescheucht werden sie nur, wo sie sitzen.
 */
export function auffliegen(b: Bewegung, dt: number, u: Umgebung, nurInRuhe = false): boolean {
  if (b.fliegt && b.ziel) {
    if (fliegeZu(b, b.ziel, FLUGTEMPO * dt)) lande(b, u);
    return true;
  }
  if (abstand(b, u.held) < AUFFLIEGEN_AB && !(nurInRuhe && b.ziel)) {
    const ziel = landeziel(b, u);
    if (!ziel) return false;
    b.heim ??= { x: Math.round(b.x), y: Math.round(b.y) };
    starte(b, ziel);
    return true;
  }
  if (!b.heim) return false;
  b.heimIn = Math.max(0, (b.heimIn ?? 0) - dt);
  if (b.heimIn > 0 || abstand(b.heim, u.held) < HEIMKEHR_AB) return false;
  starte(b, b.heim);
  return true;
}
