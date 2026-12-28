/**
 * Ablauf einer Lebendschach-Aufführung auf der Karte (Befund 14 des Autors, 14.12.2026): Ansage
 * jedes Zugs, fremde Figuren ziehen von selbst, beim Zug der Heldenfigur wartet der Ablauf, bis der
 * Held das Zielfeld betritt. Bleibt er auf einem falschen Feld stehen, korrigiert ihn sein
 * Feldherr freundlich, er steht wieder auf seinem Feld, und das Zielfeld ist markiert. Nach dem
 * letzten Zug räumt der Ablauf ab und öffnet den Schlussdialog.
 * Seit dem 28.12.2026 (Wunsch des Autors) warten Juno und Mama neben dem Brett
 * (lebendschachbegleiter.ts), und der Held geht dort langsamer (lebendschachgang.ts). Sucht er lange,
 * wird das Zielfeld auch ohne Fehler markiert. Stand er schon bei der Ansage neben seinem Feld,
 * zählt das nicht als falsches Feld.
 *
 * Rolle im Gesamtbild: Zustandsmaschine ohne React; useLebendschach.tsx ruft `takt` in einem
 * ruhigen Takt, solange die Welt frei ist (kein Dialog). Der Stand (Halbzug) liegt im Spielstand
 * (Dialogvariablen, schreibeHalbzug), deshalb geht es nach dem Neuladen am selben Zug weiter.
 * Abhängigkeiten: regeln/lebendschach.ts, lebendschachschicht.ts, stellschicht.ts,
 * fuehrungsschicht.ts, schach/sprechansage.ts.
 * Beispiel: Platzhalter der Lichtung, Halbzug 0 „Ng5“ → Ansage „Springer g5“, der Held geht von
 * f3 nach g5, danach zieht Schwarz „d5“ von selbst.
 */
import {
  ablaufVon,
  aufstellungNach,
  feldAufKarte,
  quadratAuf,
  type Ablauf,
  type Auffuehrung,
  type Halbzug,
} from "../regeln/lebendschach";
import { sprechansage } from "../../schach/sprechansage";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import type { Lebendbilder } from "./lebendschachbilder";
import { Lebendschachschicht, type Kinderbilder } from "./lebendschachschicht";
import { holeZurueck, loese, schickeAnDenRand } from "./lebendschachbegleiter";
import { Brettgang, type Bremse } from "./lebendschachgang";
import { stelle } from "./stellschicht";

/** So lange steht eine Ansage, bevor ein Kind losgeht (ms). */
const ANSAGE_MS = 1_200;
/**
 * So lange muss der Held auf einem falschen Feld wirklich stehen, bis die Korrektur kommt (ms). Bis
 * zum 28.12.2026 zählte schon das Durchgehen (700 ms); auf dem Weg um die Ecke (g8, h8, h7) reicht
 * das mit dem langsameren Tempo nicht.
 */
const STILL_MS = 1_000;
/** Sucht der Held so lange (ms), wird sein Zielfeld markiert. */
const SUCHE_MS = 5_000;
/** So weit neben dem Brett geht ein geschlagener Held (Felder). */
const HELD_RAND = 2;

/** Was die Anzeige zeigt (useLebendschach.tsx). */
export interface Lebendansage {
  readonly farbe: "w" | "b";
  readonly zug: string;
  readonly held: boolean;
  /** Nach einem falschen Feld: wo er stand und wohin er soll. */
  readonly falsch: { readonly ist: string; readonly ziel: string } | null;
}

/** Was der Ablauf von außen braucht. */
export interface Laufumgebung {
  readonly a: Auffuehrung;
  readonly zugang: Fuehrungszugang;
  readonly bilder: Kinderbilder;
  /** Gangart der Szene: auf dem Brett langsamer (lebendschachgang.ts). */
  readonly gangart: Bremse;
  /** Eigene Bögen je Figur und die Überlagerung des Helden (lebendschachbilder.ts). */
  readonly eigene?: Lebendbilder;
  readonly schreibeHalbzug: (halbzug: number) => void;
  /** Ende: Stand zurücksetzen (keine Aufführung mehr), Kinder wecken. */
  readonly beende: () => void;
  readonly zeige: (ansage: Lebendansage | null) => void;
  readonly oeffneDialog: (verweis: string) => void;
}

/** Ein laufender Ablauf auf der Karte. */
export class Lebendschachlauf {
  private readonly ablauf: Ablauf;
  private readonly schicht: Lebendschachschicht;
  private angesagt = 0;
  private beschaeftigt = false;
  private still: { ort: string; seit: number } | null = null;
  private vorbei = false;
  private readonly gang: Brettgang;
  /** Feld des Helden bei der Ansage: Dort steht er nicht „falsch“. */
  private beginn: string | null = null;
  private hilfe = false;

  constructor(
    private readonly u: Laufumgebung,
    private halbzug: number,
  ) {
    this.ablauf = ablaufVon(u.a);
    const figuren = aufstellungNach(this.ablauf, halbzug);
    const { szene, kachel, held: heldsprite } = u.zugang;
    const eigene = u.eigene?.bogen;
    this.schicht = new Lebendschachschicht(szene, u.a, figuren, u.bilder, kachel, eigene);
    const ueber = u.eigene?.ueberlagerung;
    if (ueber && figuren.some((f) => f.held)) this.schicht.ueberlagere(heldsprite, ueber);
    const held = figuren.find((f) => f.held);
    if (held)
      stelle(u.zugang, { wer: "held", feld: feldAufKarte(u.a, held.quadrat), liegt: false });
    this.gang = new Brettgang(u.zugang, u.a, u.gangart, this.schicht.zeigeStandfeld);
    schickeAnDenRand(u.zugang, u.a, this.ablauf);
    // Prüfhaken (tests/e2e/abenteuer-lebendschach.spec.ts): Halbzug und Feld des Helden.
    (globalThis as { __lebendschach?: () => object }).__lebendschach = () => ({
      halbzug: this.halbzug,
      held: this.heldfeld(),
      px: { x: u.zugang.held.x, y: u.zugang.held.y },
    });
  }

  /** Halbzug, an dem der Ablauf steht (Prüfungen). */
  get stand(): number {
    return this.halbzug;
  }

  /** Feld des Helden jetzt (Fußkachel). */
  private heldfeld() {
    const { held, kachel } = this.u.zugang;
    return { x: Math.floor(held.x / kachel), y: Math.floor(held.y / kachel) };
  }

  /** Führt eine Bewegung aus; solange nimmt `takt` nichts Neues an. */
  private fuehreAus(arbeit: () => Promise<void>): void {
    this.beschaeftigt = true;
    void arbeit()
      .catch((fehler: unknown) => console.warn("Lebendschach:", fehler))
      .finally(() => {
        this.beschaeftigt = false;
      });
  }

  /** Ein Takt, nur bei freier Welt. Eingabe: Zeit jetzt (ms). */
  takt(jetzt: number): void {
    if (this.beschaeftigt || this.vorbei) return;
    const z = this.ablauf.zuege[this.halbzug];
    if (!z) return this.schluss();
    if (!this.angesagt) {
      this.angesagt = jetzt;
      this.beginn = quadratAuf(this.u.a, this.heldfeld());
      this.hilfe = false;
      this.u.zeige({ farbe: z.farbe, zug: sprechansage(z.san), held: z.heldZieht, falsch: null });
      return;
    }
    if (!z.heldZieht) {
      if (jetzt - this.angesagt >= ANSAGE_MS) this.fuehreAus(() => this.fremderZug(z));
      return;
    }
    this.pruefeHeld(z, jetzt);
  }

  private async fremderZug(z: Halbzug): Promise<void> {
    const held = this.ablauf.aufstellung.find((f) => f.held);
    if (held && z.geschlagen === held.id) await this.heldVomBrett();
    await this.schicht.ziehe(z);
    this.weiter();
  }

  /** Der Held wurde geschlagen: Er geht neben das Brett (rechts). */
  private heldVomBrett(): Promise<void> {
    const rand = Math.max(this.u.a.a1.x, this.u.a.h8.x) + HELD_RAND;
    const feld = { x: rand, y: this.heldfeld().y };
    return fuehre(this.u.zugang, { wer: "held", ziel: { feld } });
  }

  /** Zug der Heldenfigur: Ziel betreten → weiter; auf falschem Feld stehen geblieben → Korrektur. */
  private pruefeHeld(z: Halbzug, jetzt: number): void {
    const quadrat = quadratAuf(this.u.a, this.heldfeld());
    if (quadrat === z.nach) return this.fuehreAus(() => this.heldZog(z));
    if (!this.hilfe && jetzt - this.angesagt >= SUCHE_MS) this.zeigeZiel(z);
    if (quadrat === null || quadrat === z.von || quadrat === this.beginn)
      return void (this.still = null);
    const { x, y } = this.u.zugang.held;
    const ort = `${x},${y}`; // auf den Punkt genau: Wer noch geht, steht nicht
    if (this.still?.ort !== ort) return void (this.still = { ort, seit: jetzt });
    if (jetzt - this.still.seit < STILL_MS) return;
    this.still = null;
    stelle(this.u.zugang, { wer: "held", feld: feldAufKarte(this.u.a, z.von), liegt: false });
    this.beginn = z.von;
    this.zeigeZiel(z);
    this.u.zeige({
      ...{ farbe: z.farbe, zug: sprechansage(z.san), held: true },
      falsch: { ist: quadrat, ziel: z.nach },
    });
    if (this.u.a.falsch) this.u.oeffneDialog(this.u.a.falsch);
  }

  /** Markiert das Zielfeld, bis der Held dort ist. */
  private zeigeZiel(z: Halbzug): void {
    this.hilfe = true;
    this.schicht.markiere(z.nach);
  }

  private async heldZog(z: Halbzug): Promise<void> {
    this.gang.halte(feldAufKarte(this.u.a, z.nach), feldAufKarte(this.u.a, z.von));
    this.schicht.markiere(null);
    await this.schicht.ziehe(z);
    this.weiter();
  }

  /** Nächster Halbzug: Stand sichern, dann ein Dialog nach diesem Halbzug, falls es einen gibt. */
  private weiter(): void {
    this.halbzug += 1;
    this.angesagt = 0;
    this.u.schreibeHalbzug(this.halbzug);
    const dialog = this.u.a.zwischen[this.halbzug];
    if (dialog) this.u.oeffneDialog(dialog);
  }

  /** Letzter Zug gespielt: abräumen, Stand zurücksetzen, Schlussdialog. */
  private schluss(): void {
    holeZurueck(this.u.zugang);
    this.raeumeAb();
    this.u.beende();
    this.u.oeffneDialog(this.u.a.ende);
  }

  /** Figuren und Anzeige weg (Ende, Kartenwechsel, neue Szene). */
  raeumeAb(): void {
    this.vorbei = true;
    delete (globalThis as { __lebendschach?: unknown }).__lebendschach;
    loese(this.u.zugang);
    this.gang.entferne();
    this.schicht.entferne();
    this.u.zeige(null);
  }
}
