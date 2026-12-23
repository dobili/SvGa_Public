/**
 * Kamera beim Warten auf ein Fahrzeug (Wunsch des Autors, 23.12.2026): Wartet ein Gespräch auf Bus,
 * Zug oder Auto, sah man nur den stehenden Helden und ein gesperrtes „Weiter“, das wirkte wie ein
 * Hänger. Jetzt schwenkt die Kamera weich zum Fahrzeug, begleitet es bis zum Halt, bleibt bei den
 * Aussteigenden und kehrt zum Helden zurück.
 *
 * Regeln:
 * - Sie folgt der Front, bis diese am Halt ist, und bleibt dann dort stehen, während der Rest
 *   einfährt (`kamerapunkt`): So liegt am Ende die Tür im Bild und nicht die Lok eines langen Zugs.
 * - Der Punkt bleibt auf der Karte (`aufDerKarte`): Ein Fahrzeug, das hinter dem Rand beginnt,
 *   erwartet sie an seiner Einfahrt.
 * - Sind Front und Halt schon frei zu sehen, bewegt sie sich nicht (`imFreienBild`).
 * - Ein `#schwenk` der Zeile hat Vorrang. Zielt er auf den Halt (höchstens AM_HALT_FELDER entfernt,
 *   etwa das Haltestellenschild in Maple Falls), fährt die Kamera stattdessen dem Fahrzeug entgegen
 *   und endet am Ziel des Schwenks: Dort stand sie sonst Sekunden vor der leeren Haltestelle.
 * - Bei reduzierter Bewegung springt sie einmal zum Halt, statt mitzufahren.
 * Rolle im Gesamtbild: fahrzeugregie.ts sagt, wann; gefahren wird mit kamerafuehrung.ts wie bei
 * gehenden Figuren (begleitkamera.ts). Abhängigkeiten: Phaser (Typen), kamerafuehrung.ts,
 * schwenk.ts, schwenkschicht.ts, verkehrsroute.ts, verkehr.ts (Typ).
 * Beispiel: Desert Springs, Morgenzug: Die Kamera fährt der Lok entgegen, hält am Bahnsteig, Mama
 * steigt aus, die Kamera geht mit ihr zum Helden.
 */
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { kamerafuehrungVon, type Kameraziel } from "./kamerafuehrung";
import type { Raender } from "./kamera";
import type { Versatz } from "./kameravoraus";
import { raenderMitDialog } from "./schwenk";
import { setzeFahrt } from "./schwenkfahrt";
import { figurlage, type Dialoglage } from "./schwenkschicht";
import type { Fahrzeug } from "./verkehr";
import { lageBei } from "./verkehrsroute";

/** Mitte einer Kachel. */
const MITTE = 0.5;
/** So viele Bilder wartet die Kamera, bis das Dialogfenster der Zeile steht (es verdeckt einen Rand). */
const FENSTERBILDER = 2;
/** So nah (Felder) am Halt meint ein `#schwenk` der Zeile das ankommende Fahrzeug. */
const AM_HALT_FELDER = 6;

/** Was fahrzeugregie.ts von der Kamera braucht. */
export interface Fahrzeugkamera {
  /** Zum Fahrzeug schwenken und es bis zum Halt begleiten. */
  begleite(f: Fahrzeug): void;
  /** Bei einer ausgestiegenen Figur bleiben, bis sie angekommen ist. */
  folge(wer: string): void;
  /** Zurück zum Helden, wenn diese Kamera noch führt. */
  gibFrei(): void;
  /** Endgültig: Die Zeile oder das Gespräch ist vorbei, diese Kamera bewegt nichts mehr. */
  beende(): void;
}

/** Ein Rechteck in Kartenpixeln. */
interface Ausschnitt {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Der Punkt des Fahrzeugs, dem die Kamera folgt (Kartenpixel): die Front, höchstens bis zum Halt.
 * Beispiel: Zug, 26 Felder lang, Mitte bei Strecke 9, Halt 36 → Front bei 22; Mitte bei 30 → 36.
 */
export function kamerapunkt(f: Fahrzeug, kachel: number): Versatz {
  const front = f.strecke + f.laenge / 2;
  const l = lageBei(f.route, f.haltBei === null ? front : Math.min(front, f.haltBei));
  return { x: (l.x + MITTE) * kachel, y: (l.y + MITTE) * kachel };
}

/** Der nächste Punkt auf der Karte. Beispiel: (−40, 300) auf 960 × 640 → (0, 300). */
export function aufDerKarte(p: Versatz, karte: Ausschnitt): Versatz {
  const zwischen = (wert: number, von: number, weite: number) =>
    Math.min(Math.max(wert, von), von + weite);
  return { x: zwischen(p.x, karte.x, karte.width), y: zwischen(p.y, karte.y, karte.height) };
}

/** Ist der Punkt zu sehen und weder von der Bedienung noch vom Dialogfenster verdeckt? */
export function imFreienBild(p: Versatz, sicht: Ausschnitt, verdeckt: Raender): boolean {
  return (
    p.x >= sicht.x + verdeckt.links &&
    p.x <= sicht.x + sicht.width - verdeckt.rechts &&
    p.y >= sicht.y + verdeckt.oben &&
    p.y <= sicht.y + sicht.height - verdeckt.unten
  );
}

/** Ruft `tu` nach einigen Bildern, wenn das Dialogfenster der neuen Zeile steht. */
function nachDemFenster(tu: () => void, bilder = FENSTERBILDER): void {
  requestAnimationFrame(() => (bilder > 1 ? nachDemFenster(tu, bilder - 1) : tu()));
}

/**
 * Die Kamera für eine Fahrt. Eingaben: Zugang der Szene, Lage des Dialogfensters (jetzt gefragt),
 * ob Bewegung reduziert ist, dazu `hoeflich` (lässt einem laufenden Schwenk den Vortritt: Ankunft
 * auf einer neuen Karte, deren Gespräch selbst schwenken kann) und `schwenk` (Ziel des `#schwenk`
 * derselben Zeile; dort bleibt die Kamera am Ende stehen).
 */
export function fahrzeugkamera(
  z: Fuehrungszugang,
  dialog: () => Dialoglage,
  sofort: boolean,
  { hoeflich = false, schwenk = null }: { hoeflich?: boolean; schwenk?: Versatz | null } = {},
): Fahrzeugkamera {
  let aktiv = true;
  let auftrag = 0;
  let meins: Kameraziel = null;
  const fuehrung = () => kamerafuehrungVon(z.szene);
  const raender = (): Raender | null => {
    const verdeckt = fuehrung()?.verdeckt;
    const kamera = z.szene.cameras.main;
    if (!verdeckt) return null;
    const bild = { breite: kamera.width, hoehe: kamera.height };
    return raenderMitDialog(verdeckt, dialog(), bild, kamera.zoomX || 1);
  };
  const fremd = () => fuehrung()?.schwenkt === true && fuehrung()?.ziel !== meins;
  const fahre = (ziel: Exclude<Kameraziel, null>, r: Raender) => {
    if (fuehrung()?.schwenke(ziel, r, sofort)) meins = ziel;
  };
  return {
    begleite(f) {
      const nr = ++auftrag;
      nachDemFenster(() => {
        const r = raender();
        if (!aktiv || nr !== auftrag || !r || (hoeflich && fremd())) return;
        const karte = z.szene.cameras.main.getBounds();
        const punkt = () => aufDerKarte(kamerapunkt(f, z.kachel), karte);
        const halt = aufDerKarte(
          kamerapunkt({ ...f, strecke: f.haltBei ?? f.strecke }, z.kachel),
          karte,
        );
        const sicht = z.szene.cameras.main.worldView;
        if (schwenk) {
          const weit = Math.hypot(schwenk.x - halt.x, schwenk.y - halt.y);
          if (sofort || weit > AM_HALT_FELDER * z.kachel) return;
          fahre(punkt, r);
          setzeFahrt(false); // die Zeile steht gleich da, nicht erst am Ziel des Schwenks
          return;
        }
        if (!fremd() && [punkt(), halt].every((p) => imFreienBild(p, sicht, r))) return;
        fahre(sofort ? halt : punkt, r);
      });
    },
    folge(wer) {
      auftrag++;
      const r = raender();
      const lage = figurlage(z, wer);
      if (!aktiv || schwenk || !r || !lage || (hoeflich && fremd())) return;
      if (meins === null && imFreienBild(lage, z.szene.cameras.main.worldView, r)) return;
      fahre(() => figurlage(z, wer), r);
    },
    gibFrei() {
      auftrag++;
      const r = schwenk ? raender() : fuehrung()?.verdeckt;
      if (aktiv && meins !== null && !fremd() && r) fuehrung()?.schwenke(schwenk, r, sofort);
      meins = null;
    },
    beende() {
      aktiv = false;
    },
  };
}
