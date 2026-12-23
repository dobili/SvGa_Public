/**
 * Anbindung des Kameraschwenks an die Szene (Wunsch des Autors, 26.11.2026, schwenk.ts): löst
 * `#schwenk:ZIEL` gegen die Karte auf (Figuren, Auslöser, Möbel und Gebäude) und lässt die
 * Kameraführung der Szene dorthin fahren, mit dem Dialogfenster als verdecktem Rand.
 *
 * Rolle im Gesamtbild: gerufen von oberwelt/useBuehne.ts mit dem Zugang der Szene
 * (fuehrungsschicht.ts, wie für `#gehe`). Die Szene selbst bleibt unverändert.
 * Ablauf (Wunsch des Autors, 26.11.2026): hinschwenken; erst am Ziel erscheint die Zeile; die
 * Kamera verweilt, bis weitergetippt wird. Ob gerade eine Fahrt läuft, hält schwenkfahrt.ts.
 * Begleiten (Vorschlag des Autors, 3.12.2026, begleitkamera.ts): Wartet eine Zeile auf eine gehende
 * Figur, fährt die Kamera weich zu ihr und bleibt bei ihr, bis der Weg endet; dann zurück zum Helden.
 * Abhängigkeiten: Phaser, fuehrungsschicht.ts (Typ), kamerafuehrung.ts, schwenk.ts,
 * schwenkfahrt.ts.
 */
import Phaser from "phaser";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { kamerafuehrungVon } from "./kamerafuehrung";
import { HELD, raenderMitDialog, schwenkziel, type Schwenkkarte } from "./schwenk";
import { setzeFahrt } from "./schwenkfahrt";

/** Ergebnis eines Versuchs: Fahrt läuft, Ziel unbekannt, oder die Szene ist noch nicht so weit. */
export type Schwenkversuch = "faehrt" | "unbekannt" | "wartet";

/** Linke obere Ecke des Dialogfensters in Bildschirmpixeln, oder null ohne Fenster. */
export type Dialoglage = { readonly links: number; readonly oben: number } | null;

/** Die Karte, wie der Schwenk sie braucht, aus dem Zugang der Szene. */
function karteVon(z: Fuehrungszugang): Schwenkkarte {
  return {
    kachel: z.kachel,
    ausloeser: z.ausloeser.filter((a) => a.typ === "ausloeser"),
    figur: (name) => {
      // Auch eine Begleiterin („gefolge:juno“): Juno an der Holzbrücke (Fund des Autors 8.12.2026).
      const figur =
        z.szene.children.getByName(name) ?? z.szene.children.getByName(`gefolge:${name}`);
      return figur instanceof Phaser.GameObjects.Sprite && figur.visible
        ? { x: figur.x, y: figur.y }
        : null;
    },
    objekte: z.moebel.map((m) => ({
      name: m.name,
      x: m.x,
      y: m.y,
      breite: m.angabe.breite,
      hoehe: m.angabe.hoehe,
    })),
  };
}

/**
 * Fährt die Kamera zu `angabe` (oder zum Helden). Eingaben: Zugang der Szene, Angabe aus dem Tag,
 * Lage des Dialogfensters, sofort (reduzierte Bewegung). Bis zur Ankunft meldet der Speicher
 * „Fahrt läuft“. Ausgabe: „unbekannt“, wenn das Ziel auf dieser Karte fehlt (die Kamera bleibt;
 * das Werkzeug schwenkstellen meldet es), „wartet“, solange die Kamera nicht eingerichtet ist.
 * Beispiel: Ankunft in Cedar Creek, `#schwenk:mf2Bibliothek` → die Bibliothek steht in der Mitte
 * der freien Fläche über dem Dialog.
 */
export function schwenkeKamera(
  z: Fuehrungszugang,
  angabe: string,
  dialog: Dialoglage,
  sofort: boolean,
): Schwenkversuch {
  const fuehrung = kamerafuehrungVon(z.szene);
  const verdeckt = fuehrung?.verdeckt;
  if (!fuehrung || !verdeckt) return "wartet";
  const ziel = schwenkziel(angabe, karteVon(z));
  if (ziel === null) return "unbekannt";
  const kamera = z.szene.cameras.main;
  const bild = { breite: kamera.width, hoehe: kamera.height };
  const raender = raenderMitDialog(verdeckt, dialog, bild, kamera.zoomX || 1);
  setzeFahrt(true, () => fuehrung.ueberspringe());
  const ziehe = ziel === HELD ? null : ziel;
  if (!fuehrung.schwenke(ziehe, raender, sofort, () => setzeFahrt(false))) setzeFahrt(false);
  return "faehrt";
}

/**
 * Fährt die Kamera zu einem Punkt der Karte (Kartenpixel). Anders als schwenkeKamera meldet sie
 * keine Fahrt: Die Zeile steht schon da und wartet ohnehin auf das Einsteigen; sonst verschwände der
 * Text, und „Weiter“ wäre zum Überspringen kurz aktiv (Flackern, teil22). Für `>abfahrt` ohne `#schwenk`, wenn das
 * Fahrzeug außerhalb des Ausschnitts steht (Vorgabe S2, 22.12.2026). Ohne Kameraführung nichts.
 */
export function schwenkeZuPunkt(
  z: Fuehrungszugang,
  punkt: { readonly x: number; readonly y: number },
  dialog: Dialoglage,
  sofort: boolean,
): void {
  const fuehrung = kamerafuehrungVon(z.szene);
  const verdeckt = fuehrung?.verdeckt;
  if (!fuehrung || !verdeckt) return;
  const kamera = z.szene.cameras.main;
  const bild = { breite: kamera.width, hoehe: kamera.height };
  const raender = raenderMitDialog(verdeckt, dialog, bild, kamera.zoomX || 1);
  fuehrung.schwenke(punkt, raender, sofort);
}

/** Wohin `#schwenk:ZIEL` auf dieser Karte zeigt (Kartenpixel); null: zum Helden oder unbekannt. */
export function schwenkpunkt(z: Fuehrungszugang, angabe: string): { x: number; y: number } | null {
  const ziel = schwenkziel(angabe, karteVon(z));
  return ziel === HELD ? null : ziel;
}

/** Lage einer sichtbaren Figur der Szene in Kartenpixeln, oder null. */
export function figurlage(z: Fuehrungszugang, name: string): { x: number; y: number } | null {
  return karteVon(z).figur(name);
}

/**
 * Die Kamera begleitet die Figur `name`, solange ihr Weg läuft (Vorschlag des Autors, 3.12.2026):
 * weiche Fahrt zu ihr, danach in jedem Bild bei ihr. Die Zeile wartet nicht auf die Fahrt (sie
 * wartet ohnehin auf den Weg). Zurück holt sie schwenkeZurueck, wenn der Weg endet.
 * Beispiel: Silicon Bay, {rivale} kommt über den Platz zum Helden.
 */
export function begleiteFigur(
  z: Fuehrungszugang,
  name: string,
  dialog: Dialoglage,
  sofort: boolean,
): void {
  const fuehrung = kamerafuehrungVon(z.szene);
  const verdeckt = fuehrung?.verdeckt;
  if (!fuehrung || !verdeckt) return;
  const kamera = z.szene.cameras.main;
  const bild = { breite: kamera.width, hoehe: kamera.height };
  const raender = raenderMitDialog(verdeckt, dialog, bild, kamera.zoomX || 1);
  fuehrung.schwenke(() => figurlage(z, name), raender, sofort);
}

/** Zurück zum Helden (Dialogende, Zeile mit `#gehe`, Ende einer Begleitung). */
export function schwenkeZurueck(z: Fuehrungszugang, sofort: boolean): void {
  const fuehrung = kamerafuehrungVon(z.szene);
  const verdeckt = fuehrung?.verdeckt;
  if (fuehrung?.schwenkt && verdeckt) fuehrung.schwenke(null, verdeckt, sofort);
}

/** Ein laufender Schwenk springt ans Ziel (Weitertippen zur nächsten Zeile). */
export function schwenkAmZiel(z: Fuehrungszugang): void {
  kamerafuehrungVon(z.szene)?.ueberspringe();
}
