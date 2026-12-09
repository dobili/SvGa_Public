/**
 * Die Führung des Helden auf einem geführten Weg (`#gehe:held>…`): je Bild Geschwindigkeit und
 * Blick zum nächsten Wegpunkt (wegpunkte.ts).
 *
 * Warum (Befund des Autors, 7.12.2026, Spieltest P7, Cedar Creek „Hinter euch hupt der Bus“): Die
 * alte Führung (bis 7.12.2026 in fuehrungsschicht.ts) wählte in jedem Bild eine Hauptrichtung nach
 * dem Abstand zur Mitte des nächsten Felds, waagerecht, sobald er mehr als 1,5 Pixel betrug. Hatten
 * zwei Nachbarfelder verschiedene Standpunkte (Bahnen auf dem Steg) oder zog die Laufhilfe
 * (laufhilfe.ts) den Helden quer zur Kachelmitte, kippte die Richtung auf jedem Feld hin und her;
 * „der Held dreht sich wild nach links und rechts“. Stieß er an, wartete sie eine Sekunde und
 * setzte ihn dann aufs nächste Feld (ein Sprung). Seitdem:
 * - Der Held gleitet von Wegpunkt zu Wegpunkt auf geraden, freien Stücken, ohne Laufhilfe.
 * - Der Blick ist der des Kachelschritts (Wegpunkt.blick): Ein Versatz quer dreht ihn nicht.
 * - Ein Punkt gilt als erreicht, wenn der Held ihn bis auf NAH erreicht oder überschritten hat
 *   (bei langsamen Bildern kein Pendeln um den Punkt).
 * - Kommt er HAENGT_MS nicht voran (Statist, Begleiter, Figur im Weg), plant die Führung neu, mit
 *   den Figuren, wie sie jetzt stehen; erst wenn das nicht hilft, rückt er weiter, höchstens eine
 *   Kachel auf einmal.
 * - Geht oder steht eine andere Figur dicht vor ihm (`andere`, etwa die Begleiterin oder Mrs. Okafor,
 *   die vorausgeht), bleibt er stehen, statt in sie hineinzulaufen.
 * Rolle im Gesamtbild: szene.ts fragt in jedem Bild `schritt`; fuehrungsschicht.ts legt die Führung
 * an. Abhängigkeiten: gefuehrterweg.ts (Typen), wegpunkte.ts (Typ).
 */
import type { Blick, Feld, Wegauftrag } from "./gefuehrterweg";
import type { Wegpunkt } from "./wegpunkte";

/** So nah (Pixel) an einem Wegpunkt gilt er als erreicht. */
const NAH = 1;
/** Kommt der Held so lange nicht voran (ms), plant die Führung neu. */
const HAENGT_MS = 350;
/** So oft plant sie neu, danach rückt sie ihn weiter (wie früher). */
const NEUPLANUNGEN = 2;
/** Um so viele Pixel muss er dem Punkt näherkommen, damit es als Fortschritt zählt. */
const FORTSCHRITT_PX = 0.5;
const MS_JE_SEKUNDE = 1000;
/** So weit (Pixel) quer zur Strecke rückt die Führung den Helden genau auf sie. */
const QUER_PX = 1;
/** Weiter als so viele Pixel rückt die Führung den Helden nie auf einmal (eine Kachel). */
const RUECKEN_PX = 16;
/** So weit (Pixel) voraus schaut der Held nach anderen Figuren. */
const VORAUS_PX = 6;
/** Näher (waagerecht, senkrecht in Pixeln) überlappen zwei Fußkörper (heldkoerper.ts, 12 × 4). */
const NAEHE = { x: 12, y: 6 } as const;

/**
 * Was die Szene in einem Bild tut: Geschwindigkeit (Pixel je Sekunde), Blick und Richtung der
 * Laufbilder (beide der Blick des Kachelschritts; wie eine Steuereingabe, heldsteuerung.ts).
 */
export interface Fuehrungsschritt {
  readonly vx: number;
  readonly vy: number;
  readonly blick: Blick;
  readonly richtung: Blick;
}

/** Der Held, wie die Führung ihn sieht (Punkt in Kartenpixeln, versetzbar). */
export interface Gefuehrter {
  readonly x: number;
  readonly y: number;
  setPosition(x: number, y: number): unknown;
}

/** Ziel eines geführten Wegs: Feld und, wenn bekannt, der Blick dort. */
export type Zielfeld = Feld & { readonly blick?: Blick | null };

/**
 * Das Ziel eines Wegs: letztes Feld mit dem Blick dort, null ohne Feld. Der Blick kommt aus der
 * Figur am Ziel (`blick`) oder aus dem Auftrag (Feldziel mit Blick, heldplatz.ts).
 * Beispiel: Weg [(16,7), (17,8)], Auftrag { feld: (17,8), blick: "oben" } → Blick „oben“ (zu Mama).
 */
export function zielfeldMit(
  weg: readonly Feld[],
  blick: Blick | null,
  auftrag?: Wegauftrag,
): Zielfeld | null {
  const letztes = weg.at(-1);
  const amZiel = auftrag && "feld" in auftrag.ziel ? (auftrag.ziel.blick ?? null) : null;
  return letztes ? { x: letztes.x, y: letztes.y, blick: blick ?? amZiel } : null;
}

/** Der laufende Weg des Helden; die Szene fragt ihn in jedem Bild nach dem Schritt. */
export class Heldfuehrung {
  private index = 0;
  private stillMs = 0;
  private neu = 0;
  private naechster = Number.POSITIVE_INFINITY;
  /** Wo das laufende Stück begann (für „überschritten“). */
  private von: { x: number; y: number } | null = null;

  /**
   * Eingaben: Wegpunkte, Zielfeld (für die Position beim Neuladen) mit dem Blick am Ziel (`blick`,
   * null: der letzte Schritt), Rückmeldung am Ende, optional eine Neuplanung vom jetzigen Punkt aus
   * (null: kein Weg) und die Punkte der anderen Figuren.
   */
  constructor(
    private punkte: readonly Wegpunkt[],
    private readonly zielfeld: Zielfeld | null,
    private readonly fertig: () => void,
    private readonly neuPlanen: ((held: Gefuehrter) => readonly Wegpunkt[] | null) | null = null,
    private readonly andere: (() => readonly { x: number; y: number }[]) | null = null,
  ) {}

  /** Das Zielfeld (für die gesicherte Position beim Neuladen). */
  get ziel(): Feld | null {
    return this.zielfeld && { x: this.zielfeld.x, y: this.zielfeld.y };
  }

  /**
   * Der Blick am Ziel (zur Figur, zu der der Weg führt), null ohne. Warum: Baut sich die Welt
   * mitten im Weg neu auf (Sprung „#abenteuer“ nach einer Partie), sichert die Szene das Ziel; mit
   * dem Blick des laufenden Schritts stand der Held danach mit dem Rücken zu Mama, und der
   * Aktionsknopf fehlte (Oberflächentest abenteuer-portraet, 9.12.2026).
   */
  get zielblick(): Blick | null {
    return this.zielfeld?.blick ?? null;
  }

  /**
   * Der Schritt in diesem Bild: Geschwindigkeit zum nächsten Punkt mit `tempo` (Pixel je Sekunde)
   * und Blick des Kachelschritts; am Ende null (und fertig wird gemeldet).
   */
  schritt(held: Gefuehrter, tempo: number, deltaMs: number): Fuehrungsschritt | null {
    const ziel = this.punkte[this.index];
    if (!ziel) return this.beende();
    this.von ??= { x: held.x, y: held.y };
    this.aufDerStrecke(held, ziel);
    const dx = ziel.x - held.x;
    const dy = ziel.y - held.y;
    const weite = Math.hypot(dx, dy);
    if (weite <= NAH || this.ueberschritten(ziel, held)) return this.weiter(held, ziel, tempo);
    if (this.haengt(weite, deltaMs)) return this.loese(held, ziel, tempo);
    const v = tempo / weite;
    // Nicht über den Punkt hinaus: im letzten Bild nur so schnell, wie es bis dorthin braucht.
    const bremse = Math.min(1, weite / ((tempo * Math.max(deltaMs, 1)) / MS_JE_SEKUNDE));
    const blick = ziel.blick;
    const schritt = { vx: dx * v * bremse, vy: dy * v * bremse, blick, richtung: blick };
    // Jemand steht oder geht dicht vor ihm (Begleiter, Figur): stehen bleiben, bis er vorbei ist
    // oder die Führung neu plant (null: kein Schritt in diesem Bild, der Weg läuft weiter).
    return this.versperrt(held, schritt) ? null : schritt;
  }

  /** Käme der Held im nächsten Stück einer anderen Figur näher als ihr Fußkörper? */
  private versperrt(held: Gefuehrter, s: { vx: number; vy: number }): boolean {
    const weite = Math.hypot(s.vx, s.vy) || 1;
    const vorne = {
      x: held.x + (s.vx / weite) * VORAUS_PX,
      y: held.y + (s.vy / weite) * VORAUS_PX,
    };
    return (this.andere?.() ?? []).some(
      (o) =>
        Math.abs(o.x - vorne.x) < NAEHE.x &&
        Math.abs(o.y - vorne.y) < NAEHE.y &&
        Math.hypot(o.x - vorne.x, o.y - vorne.y) < Math.hypot(o.x - held.x, o.y - held.y),
    );
  }

  /**
   * Hält den Helden quer zur Laufrichtung genau auf einem geraden Stück. Warum (Gehwegprobe
   * 7.12.2026, Laterne in Cedar Creek): Wegpunkte führen den Fußkörper oft genau an einer Sperrkante
   * entlang; wich er durch Rundung 0,02 Pixel ab, hielt ihn die Physik eine Sekunde fest.
   */
  private aufDerStrecke(held: Gefuehrter, ziel: Wegpunkt): void {
    const von = this.von;
    if (!von) return;
    const nah = (a: number, b: number) => Math.abs(a - b) < QUER_PX;
    if (von.x === ziel.x && held.x !== ziel.x && nah(held.x, ziel.x))
      held.setPosition(ziel.x, held.y);
    if (von.y === ziel.y && held.y !== ziel.y && nah(held.y, ziel.y))
      held.setPosition(held.x, ziel.y);
  }

  /** Hat der Held den Punkt auf seinem Stück überschritten (Abstand vom Anfang größer als das Stück)? */
  private ueberschritten(ziel: Wegpunkt, held: Gefuehrter): boolean {
    const von = this.von;
    if (!von) return false;
    const sx = ziel.x - von.x;
    const sy = ziel.y - von.y;
    return (held.x - ziel.x) * sx + (held.y - ziel.y) * sy > 0;
  }

  /** Punkt erreicht: genau darauf setzen und das nächste Stück beginnen. */
  private weiter(held: Gefuehrter, ziel: Wegpunkt, tempo: number): Fuehrungsschritt | null {
    held.setPosition(ziel.x, ziel.y);
    this.index += 1;
    this.von = { x: ziel.x, y: ziel.y };
    this.stillMs = 0;
    this.naechster = Number.POSITIVE_INFINITY;
    const folgend = this.punkte[this.index];
    if (!folgend) return this.beende();
    return this.schritt(held, tempo, 0);
  }

  /** Kein Fortschritt seit HAENGT_MS? (Zittern am Hindernis zählt als Stillstand.) */
  private haengt(weite: number, deltaMs: number): boolean {
    if (weite < this.naechster - FORTSCHRITT_PX) {
      this.naechster = weite;
      this.stillMs = 0;
      return false;
    }
    this.stillMs += deltaMs;
    return this.stillMs > HAENGT_MS;
  }

  /** Steckt fest: neu planen (Figuren, wie sie jetzt stehen), sonst wie früher weiterrücken. */
  private loese(held: Gefuehrter, ziel: Wegpunkt, tempo: number): Fuehrungsschritt | null {
    this.stillMs = 0;
    this.naechster = Number.POSITIVE_INFINITY;
    if (this.neuPlanen && this.neu < NEUPLANUNGEN) {
      this.neu += 1;
      const neu = this.neuPlanen(held);
      if (neu && neu.length > 0) {
        this.punkte = neu;
        this.index = 0;
        this.von = { x: held.x, y: held.y };
        return this.schritt(held, tempo, 0);
      }
    }
    // Wie früher weiterrücken, aber höchstens eine Kachel: Wegpunkte liegen oft weit auseinander,
    // und ein Sprung über den ganzen Steg sah aus wie Teleportieren (Gehwegprobe 7.12.2026).
    const dx = ziel.x - held.x;
    const dy = ziel.y - held.y;
    const weite = Math.hypot(dx, dy);
    if (weite <= RUECKEN_PX) return this.weiter(held, ziel, tempo);
    held.setPosition(held.x + (dx / weite) * RUECKEN_PX, held.y + (dy / weite) * RUECKEN_PX);
    return null;
  }

  private beende(): null {
    this.fertig();
    return null;
  }
}
