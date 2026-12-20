/**
 * Bilder der Kartenfotos (kartenfoto.spec.ts): ein Teilbild der Karte vom Bildschirm nehmen und
 * dabei prüfen, Teile zum Gesamtbild zusammensetzen, Ausschnitte im Hochformat schneiden.
 *
 * Warum eigene Datei: Seit langen Karten in Teilen entstehen (kartenfototeile.ts, 30.11.2026),
 * ist das Bildwerk zu groß für die Probe selbst.
 * Ein Teil prüft beim Fotografieren, was sich nur dort prüfen lässt (Befund der Sichtprüfer):
 * Zeichenfläche der Leinwand in voller Größe, dieselbe Szene vor und nach dem Foto, der Held auf
 * der gewünschten Karte (cedarCreek.archiv zeigte die Bibliothek) und ein Streifen einheitlichen
 * Grunds jenseits des Kartenrands (kartenfotopruefung.ts, pruefeRand).
 * Abhängigkeiten: kartenfotoseite.ts, kartenfotopruefung.ts, kartenfototeile.ts, kartenfotoplan.ts,
 * sharp.
 */
import { join } from "node:path";
import type { Page } from "@playwright/test";
import sharp, { type OverlayOptions } from "sharp";
import { rahmen, type Kartenauftrag } from "./kartenfotoplan";
import { pruefeRand, type Rechteck, type Rohbild } from "./kartenfotopruefung";
import {
  kameralage,
  karteImSpeicher,
  NUR_LEINWAND,
  pruefeLeinwand,
  szenennummer,
} from "./kartenfotoseite";
import {
  Abdeckung,
  bildlage,
  naechsteHeldenlage,
  type Abschnitt,
  type Ansichtsplan,
} from "./kartenfototeile";

/** Kachel in Bildschirmpixeln: 16 Kartenpixel bei Zoom 3 (weltmassstab.ts). */
const KACHEL_PX = 48;
/** Streifen jenseits des Kartenrands für die Randprüfung. */
const RANDSTREIFEN_PX = KACHEL_PX;
/** Dunkler Grund der Szene jenseits des Kartenrands (oberweltspiel.ts, backgroundColor). */
const GRUND = "#1a1612";
/** Hochformat des Spielers (Ausschnitte). */
const HOCH = { breite: 390, hoehe: 844 } as const;
/** Überlappung der Ausschnitte und der Teilbilder: zwei Kacheln. */
const UEBERLAPPUNG_PX = 2 * KACHEL_PX;
/** Um den Helden eines weiteren Teils bleibt so viel frei (Held und Begleiter daneben). */
const HELD_FENSTER_PX = 4 * KACHEL_PX;
/** Höchstens so viele Teile je Karte (240 Kacheln brauchen 3). */
const TEILE_HOECHSTENS = 8;

/** Ein Teilbild: der sichtbare Teil der Karte, seine Lage und der Held, in Bildpunkten der Karte. */
export interface Teil {
  /** PNG des sichtbaren Kartenteils. */
  readonly bild: Buffer;
  readonly lage: Rechteck;
  readonly held: { readonly x: number; readonly y: number };
  /** Befunde der Randprüfung. */
  readonly befunde: string[];
}

/** Rohpixel (RGB) eines Bildes. */
export async function leseRoh(quelle: string | Buffer): Promise<Rohbild> {
  const { data, info } = await sharp(quelle, { limitInputPixels: false })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { daten: data, breite: info.width, hoehe: info.height, kanaele: info.channels };
}

/**
 * Nimmt den sichtbaren Teil der Karte vom Bildschirm, mit einem Streifen Rand für die Prüfung.
 * Wirft, wenn die Leinwand gestaucht ist, die Szene oder die Karte wechselt oder nichts von der
 * Karte zu sehen ist.
 */
export async function nimmTeil(seite: Page, a: Kartenauftrag): Promise<Teil> {
  await pruefeLeinwand(seite);
  const szene = await szenennummer(seite);
  const stil = await seite.addStyleTag({ content: NUR_LEINWAND });
  const { ecke, held } = await kameralage(seite);
  const ansicht = seite.viewportSize();
  if (!ansicht) throw new Error("Ansicht unbekannt");
  const karte = { x: ecke.x, y: ecke.y, breite: a.breite * KACHEL_PX, hoehe: a.hoehe * KACHEL_PX };
  const g = bildlage(karte, { breite: ansicht.width, hoehe: ansicht.height }, RANDSTREIFEN_PX);
  if (!g) throw new Error("Karte nicht im Bild");
  const r = g.aufnahme;
  const roh = await seite.screenshot({
    clip: { x: r.x, y: r.y, width: r.breite, height: r.hoehe },
  });
  await stil.evaluate((el) => (el as HTMLElement).remove());
  if ((await szenennummer(seite)) !== szene) throw new Error("Szene wechselte während des Fotos");
  const jetzt = await karteImSpeicher(seite);
  if (jetzt !== a.karte) throw new Error(`Held auf ${jetzt} statt ${a.karte}`);
  const befunde = pruefeRand(await leseRoh(roh), g.innen, g.seiten);
  const { innen } = g;
  const bild = await sharp(roh)
    .extract({ left: innen.x, top: innen.y, width: innen.breite, height: innen.hoehe })
    .png()
    .toBuffer();
  const lage = g.lage;
  return { bild, lage, held: { x: held.x - karte.x, y: held.y - karte.y }, befunde };
}

/**
 * Abstand des Helden vom Anfang der Ansicht, gemessen an einem Teil, den kein Kartenrand begrenzt;
 * sonst null. Warum: Die Kamera hält den Helden nicht genau in der Mitte (Kanalweg: 3910 statt
 * 4000 px); mit der Annahme „Mitte“ lag der nächste Teil 90 px zu spät und deckte nichts Neues.
 */
function gemesseneHeldenlage(ab: Abschnitt, held: number, laenge: number): number | null {
  return ab.von > 0 && ab.bis < laenge ? held - ab.von : null;
}

/** Abschnitt eines Teils entlang der Achse. */
function abschnitt(t: Teil, achse: "x" | "y"): Abschnitt {
  return achse === "x"
    ? { von: t.lage.x, bis: t.lage.x + t.lage.breite }
    : { von: t.lage.y, bis: t.lage.y + t.lage.hoehe };
}

/**
 * Setzt das Gesamtbild einer langen Karte aus Teilen zusammen und schreibt es nach `datei`. Der
 * erste Teil (Held an seinem Platz) zählt ganz; für jeden weiteren setzt `laden` den Held auf ein
 * freies Feld nahe der Kachel `kachel` entlang der Achse (kartenfotoplan.ts, teilfeld) und nimmt
 * dort einen Teil, bis die Karte gedeckt ist (kartenfototeile.ts). Wirft, wenn ein Teil nichts Neues
 * bringt, die Karte quer nicht ganz zeigt oder nach TEILE_HOECHSTENS noch Lücken bleiben.
 */
export async function setzeZusammen(
  a: Kartenauftrag,
  plan: Ansichtsplan,
  erster: Teil,
  laden: (kachel: number) => Promise<Teil>,
  datei: string,
): Promise<void> {
  const achse = plan.achse ?? "x";
  const flaeche = { breite: a.breite * KACHEL_PX, hoehe: a.hoehe * KACHEL_PX };
  const laenge = achse === "x" ? flaeche.breite : flaeche.hoehe;
  const quer = (t: Teil) => (achse === "x" ? t.lage.hoehe : t.lage.breite);
  const abdeckung = new Abdeckung(laenge);
  const stuecke: { teil: Teil; neu: Abschnitt[] }[] = [];
  stuecke.push({ teil: erster, neu: abdeckung.decke(abschnitt(erster, achse)) });
  // Abstand des Helden vom Anfang der Ansicht; am Kartenrand hält die Kamera an, dann die Mitte.
  const sichtLaenge = achse === "x" ? plan.width : plan.height;
  const erstAb = abschnitt(erster, achse);
  const heldErster = achse === "x" ? erster.held.x : erster.held.y;
  const amRand = erstAb.von === 0 || erstAb.bis === laenge;
  let heldImBild = amRand ? sichtLaenge / 2 : heldErster - erstAb.von;
  for (let i = 1; i < TEILE_HOECHSTENS; i++) {
    const luecke = abdeckung.ersteLuecke();
    if (luecke === null) break;
    const ziel = naechsteHeldenlage(luecke, heldImBild, UEBERLAPPUNG_PX, laenge, HELD_FENSTER_PX);
    const kachel = Math.floor(ziel / KACHEL_PX);
    const t = await laden(kachel);
    if (quer(t) !== (achse === "x" ? flaeche.hoehe : flaeche.breite)) {
      throw new Error(`Teil ${i + 1} zeigt die Karte quer nicht ganz`);
    }
    const h = achse === "x" ? t.held.x : t.held.y;
    const ausser = { von: h - HELD_FENSTER_PX, bis: h + HELD_FENSTER_PX };
    const neu = abdeckung.decke(abschnitt(t, achse), ausser);
    if (!neu.length)
      throw new Error(`Teil ${i + 1} (Held bei Kachel ${kachel}) deckt nichts Neues`);
    stuecke.push({ teil: t, neu });
    heldImBild = gemesseneHeldenlage(abschnitt(t, achse), h, laenge) ?? heldImBild;
  }
  const luecke = abdeckung.ersteLuecke();
  if (luecke !== null) throw new Error(`Lücke im Gesamtbild bei ${luecke} px`);
  await schreibeZusammen(stuecke, achse, flaeche, datei);
}

/** Legt die neu gedeckten Abschnitte aller Teile auf ein Bild in Kartengröße. */
async function schreibeZusammen(
  stuecke: readonly { teil: Teil; neu: Abschnitt[] }[],
  achse: "x" | "y",
  flaeche: { readonly breite: number; readonly hoehe: number },
  datei: string,
): Promise<void> {
  const ebenen: OverlayOptions[] = [];
  for (const { teil, neu } of stuecke) {
    const ab = abschnitt(teil, achse);
    for (const s of neu) {
      const versatz = s.von - ab.von;
      const laenge = s.bis - s.von;
      const zuschnitt =
        achse === "x"
          ? { left: versatz, top: 0, width: laenge, height: teil.lage.hoehe }
          : { left: 0, top: versatz, width: teil.lage.breite, height: laenge };
      const input = await sharp(teil.bild).extract(zuschnitt).png().toBuffer();
      ebenen.push(achse === "x" ? { input, left: s.von, top: 0 } : { input, left: 0, top: s.von });
    }
  }
  await sharp({
    create: { width: flaeche.breite, height: flaeche.hoehe, channels: 3, background: GRUND },
    limitInputPixels: false,
  })
    .composite(ebenen)
    .png()
    .toFile(datei);
}

/** Lage eines Ausschnitts in Kacheln. */
export interface Ausschnittlage {
  datei: string;
  x: number;
  y: number;
  breite: number;
  hoehe: number;
}

/**
 * Schneidet die Ausschnitte (390 × 844, Überlappung zwei Kacheln) aus dem Gesamtbild. Warum aus
 * dem Bild und nicht je Ausschnitt ein Bildschirmfoto: Auf einer Seite von 11520 Pixeln Breite
 * (Zedernpfad) dauerte jedes Foto sechs Sekunden; das Bild ist dasselbe. Ist die Karte kleiner
 * als ein Ausschnitt, ergänzt der dunkle Grund der Szene den Rand wie im Spiel.
 */
export async function schneideAus(gesamt: string, ziel: string): Promise<Ausschnittlage[]> {
  const groesse = await sharp(gesamt, { limitInputPixels: false }).metadata();
  const flaeche = { breite: groesse.width ?? 0, hoehe: groesse.height ?? 0 };
  const rand = {
    links: Math.max(0, Math.ceil((HOCH.breite - flaeche.breite) / 2)),
    oben: Math.max(0, Math.ceil((HOCH.hoehe - flaeche.hoehe) / 2)),
  };
  const bild = await sharp(gesamt, { limitInputPixels: false })
    .extend({
      left: rand.links,
      right: rand.links,
      top: rand.oben,
      bottom: rand.oben,
      background: GRUND,
    })
    .png()
    .toBuffer();
  const liste = rahmen(flaeche, HOCH, UEBERLAPPUNG_PX);
  const inKacheln = (wert: number) => Math.round((wert / KACHEL_PX) * 10) / 10;
  const lagen: Ausschnittlage[] = [];
  for (const [i, r] of liste.entries()) {
    const datei = `a${String(i + 1).padStart(2, "0")}.png`;
    await sharp(bild, { limitInputPixels: false })
      .extract({
        left: r.x + rand.links,
        top: r.y + rand.oben,
        width: HOCH.breite,
        height: HOCH.hoehe,
      })
      .toFile(join(ziel, datei));
    lagen.push({
      datei,
      x: inKacheln(r.x),
      y: inKacheln(r.y),
      breite: inKacheln(HOCH.breite),
      hoehe: inKacheln(HOCH.hoehe),
    });
  }
  return lagen;
}
