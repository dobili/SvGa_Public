/**
 * Laufhilfe quer zur Laufrichtung: wohin der Held seitlich rückt, während er geht.
 *
 * Warum: Bisher rückte der Held beim Gehen immer sanft zur Mitte seiner Kachel, damit er an Ecken
 * von Möbeln und Wänden nicht hängen bleibt (auf dem Handy trifft man selten genau). Mit feinen
 * Sperren (Karteneditor 1.6, feinsperren.ts) kann eine Lücke aber 12 Pixel breit sein und neben der
 * Kachelmitte liegen: Der Held (12 Pixel) passt hindurch, die Mitte zöge ihn aber an die Kante. Die
 * Pipeline (pipeline/abenteuer/engstelle.py) nennt solche Lücken begehbar; damit das Spiel
 * übereinstimmt, gleitet der Held bis zu 4 Pixel neben die Mitte, wenn dort vor ihm frei ist.
 * Rolle: reine Logik für oberwelt/szene.ts (rueckeZurMitte); die Zellkarte baut sperrkarte.ts.
 * Seit dem 30.11.2026 ist der Körper ein Fußstreifen von 12 × 4 Pixeln (heldkoerper.ts): Quer und
 * längs gelten deshalb verschiedene halbe Maße, und die Ruhelage seiner Mitte liegt in y nicht auf
 * der Kachelmitte, sondern im untersten Zellstreifen der Kachel.
 * Seit dem 3.12.2026 ist die Ruhelage der Standpunkt der Kachel (standlage.ts), wenn die Szene ihn
 * mitgibt: Auf der unteren Bahn der Eisenbrücke (wegRivertonIronwood.bruecke) steht der Held 8 Pixel
 * über der Kachelmitte; die Laufhilfe zog ihn beim Gehen zur Kachelmitte zurück, mit dem Fuß ins
 * vordere Geländer, und man sah nur noch seinen Kopf (Befund 3.12.2026).
 * Abhängigkeiten: heldkoerper.ts, standlage.ts (kachelpunkt).
 * Beispiel: Kachel 6 (96..112) mit gesperrtem rechten Viertel (108..112) vor dem Helden, Mitte 104 →
 * Ziel 102 (Körper 96..108).
 */
import { KOERPER_HALB, KOERPER_HOEHE, KOERPER_MITTE, KOERPER_OBEN } from "./heldkoerper";
import { kachelpunkt, type Punktabfrage } from "./standlage";

/** Halbe Höhe des Fußstreifens in Pixeln. */
const HALBE_HOEHE = KOERPER_HOEHE / 2;
/** Kantenlänge einer Zelle in Pixeln (vier Zellen je Kachel, feinsperren.ts). */
const ZELLE = 4;
/** Höchstens so weit gleitet der Held neben die Kachelmitte. */
const SPIEL = 4;

type Richtung = "oben" | "unten" | "links" | "rechts";

/**
 * Die Querlage, zu der der Held rücken soll (x beim Gehen nach oben oder unten, sonst y).
 * Eingaben: Mitte des Körpers in Pixeln, Laufrichtung, Kachelgröße, Abfrage „ist diese Zelle frei?“
 * (Zellen von 4 Pixeln), optional die Abfrage des Standpunkts (standlage.ts, Standlagen.punkt).
 * Ausgabe: die Ruhelage (der Standpunkt der Kachel, ohne Abfrage x: Kachelmitte, y: Mitte des
 * Fußstreifens, wenn der Punkt der Figur auf der Kachelmitte steht), wenn der Körper dort vor sich
 * frei hat, sonst die nächste Lage höchstens 4 Pixel daneben, die frei ist; ohne solche wieder die
 * Ruhelage.
 * Sonderfall: Ohne Sperren vor dem Helden ändert sich nichts gegenüber der alten Laufhilfe; auf ganz
 * freien Kacheln ist der Standpunkt die Kachelmitte.
 * Beispiel (Steg): untere Bahn, Standpunkt 8 Pixel über der Kachelmitte → Ziel dort, nicht die Mitte.
 */
export function querziel(
  mitte: { readonly x: number; readonly y: number },
  richtung: Richtung,
  kachel: number,
  frei: (zx: number, zy: number) => boolean,
  punkt?: Punktabfrage,
): number {
  const senkrecht = richtung === "oben" || richtung === "unten";
  const passt = (q: number): boolean => passtVor(mitte, richtung, q, frei);
  const ruhe = ruhelage(mitte, senkrecht, kachel, punkt);
  if (passt(ruhe)) return ruhe;
  for (let d = 1; d <= SPIEL; d++) {
    for (const q of [ruhe - d, ruhe + d]) if (passt(q)) return q;
  }
  return ruhe;
}

/**
 * Ruhelage der Körpermitte quer zur Laufrichtung: der Standpunkt der Kachel, ohne Abfrage in x die
 * Kachelmitte, in y die Mitte des Fußstreifens über der Kachelmitte. In y kommen zwei Kacheln in
 * Frage, die des Punkts (Körpermitte minus Versatz des Fußstreifens) und die des Fußstreifens
 * (heldkoerper.ts, fusskachel); es gilt die nähere Ruhelage, bei Gleichstand die der Fußkachel.
 * Warum: Nach dem Punkt allein zöge die Hilfe den Helden schon 2 Pixel über seinem Standpunkt
 * oben auf einer Kachel (untere Stegbahn) auf die Bahn darüber; nach dem Fuß allein schon 4 Pixel
 * unter der Kachelmitte eine Kachel tiefer.
 * Beispiel: Körpermitte (24, 62), Kachel 16, ohne Abfrage, waagerecht → 62.
 */
function ruhelage(
  mitte: { readonly x: number; readonly y: number },
  senkrecht: boolean,
  kachel: number,
  punkt: Punktabfrage | undefined,
): number {
  const x = Math.floor(mitte.x / kachel);
  const oben = mitte.y - KOERPER_MITTE;
  const reihen = [Math.floor((oben + KOERPER_OBEN) / kachel), Math.floor(oben / kachel)];
  const lagen = reihen.map((y) => kachelpunkt(punkt, { x, y }, kachel));
  if (senkrecht) return lagen[0]?.x ?? mitte.x;
  const quer = lagen.map((p) => p.y + KOERPER_MITTE);
  return quer.reduce((beste, q) => (Math.abs(q - mitte.y) < Math.abs(beste - mitte.y) ? q : beste));
}

/**
 * Hat der Körper in Querlage `q` die nächsten 4 Pixel vor sich frei (Zellen von 4 Pixeln)?
 * Eingaben wie querziel; `q` ist x beim Gehen nach oben oder unten, sonst y.
 * Auch für das Rutschen an Wänden beim Schräglaufen (schraeglauf.ts).
 * Beispiel: Körper bei (102, 100), Lücke 96..108 über ihm → nach oben bei q = 102 frei.
 */
export function passtVor(
  mitte: { readonly x: number; readonly y: number },
  richtung: Richtung,
  q: number,
  frei: (zx: number, zy: number) => boolean,
): boolean {
  const senkrecht = richtung === "oben" || richtung === "unten";
  const laengs = senkrecht ? mitte.y : mitte.x;
  // Halbe Maße des Fußstreifens längs und quer zur Laufrichtung (12 breit, 4 hoch).
  const halbLaengs = senkrecht ? HALBE_HOEHE : KOERPER_HALB;
  const halbQuer = senkrecht ? KOERPER_HALB : HALBE_HOEHE;
  // Die Zellreihen der nächsten 4 Pixel vor dem Körper (vorn: oben oder links ist kleiner).
  const vorn = richtung === "oben" || richtung === "links" ? -1 : 1;
  const kante = vorn < 0 ? laengs - halbLaengs - 1 : laengs + halbLaengs;
  const reihen = [Math.floor(kante / ZELLE), Math.floor((kante + vorn * (ZELLE - 1)) / ZELLE)];
  for (let z = Math.floor((q - halbQuer) / ZELLE); z * ZELLE < q + halbQuer; z++) {
    for (const r of reihen) if (!(senkrecht ? frei(z, r) : frei(r, z))) return false;
  }
  return true;
}

/**
 * Steht der Fußstreifen (12 × 4 Pixel) mit der Mitte `mitte` ganz auf freien Zellen?
 * Warum (Befund des Autors, 4.12.2026, durch den Zaun gelaufen): Laufhilfe und Einrasten setzen
 * die Lage des Helden direkt, an der Physik vorbei. Rückte er so in eine Sperre, trennte die Physik
 * ihn nicht mehr heraus (sie trennt nur, was die Bewegung des Bildes überlappt), und er lief durch.
 * Deshalb rückt er nur dorthin, wo dieser Test gilt.
 * Beispiel: Zaun in Zellreihe 25 (y 100..104), Mitte (40, 106) → Streifen 104..108 frei → true;
 * Mitte (40, 105) → Streifen 103..107 berührt Reihe 25 → false.
 */
export function koerperFrei(
  mitte: { readonly x: number; readonly y: number },
  frei: (zx: number, zy: number) => boolean,
): boolean {
  for (
    let zy = Math.floor((mitte.y - HALBE_HOEHE) / ZELLE);
    zy * ZELLE < mitte.y + HALBE_HOEHE;
    zy++
  ) {
    for (
      let zx = Math.floor((mitte.x - KOERPER_HALB) / ZELLE);
      zx * ZELLE < mitte.x + KOERPER_HALB;
      zx++
    ) {
      if (!frei(zx, zy)) return false;
    }
  }
  return true;
}
