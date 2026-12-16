/**
 * Überlagerung „Held als schwarzer König“ für das Lebendschach (Wunsch von S4, 14.12.2026): ein Bogen
 * im Rahmenaufbau des Heldenbogens, in dem nur schwarze Weste und schwarze Pappkrone mit Kreuz
 * deckend sind. Die App legt ihn als zweites Bild über den Helden und setzt jedes Bild denselben
 * Rahmen; Gehen, Rennen und Sitzen gehen so ohne Ankerpunkte mit.
 *
 * Entscheidungen:
 * - Abgeleitet beim Paketbau aus dem fertigen Heldenbogen, nicht gezeichnet: Wird der Held neu
 *   gebaut, passt die Überlagerung von selbst (gleiche Spalten, Reihen, Bildfolge).
 * - Weste: die Pixel der grünen Jacke (Farbton grün, Grün deutlich über Rot und Blau) werden
 *   schwarz mit derselben Helligkeitsabstufung; alles andere bleibt durchsichtig.
 * - Krone: Über dem Kopf ist im Heldenbogen nur 1 bis 3 Zeilen Platz. Die Rahmen der Überlagerung
 *   sind deshalb KRONENRAND Zeilen höher, der Inhalt steht unten bündig: Die Füße liegen gleich weit
 *   vom unteren Rand wie beim Helden (die App setzt Figurenbilder am Fuß an, figurbogen.ts mit
 *   figuren32/rahmenhoehen.json). Die Krone sitzt 4 Zeilen tief im Haar, mittig über den deckenden
 *   Pixeln der obersten Kopfzeilen.
 * - Liegende Rahmen (breiter als hoch) bekommen keine Krone, nur die Weste.
 * Abhängigkeiten: keine (rohe RGBA-Puffer, Kanäle wie rahmenwerk.mjs).
 */

const KANAELE = 4;
const BREITE = 32;
/** Zusätzliche Zeilen über jedem Rahmen, damit die Krone über dem Kopf Platz hat. */
export const KRONENRAND = 4;
/** Zeilen, die die Krone ins Haar hineinreicht. */
const IM_HAAR = 4;
/** Grünvorsprung der Jacke vor Rot und Blau (Farbwerte 0 bis 255). */
const GRUEN_VORSPRUNG = 10;
/** Zeilen ab dem Scheitel, deren deckende Pixel die Kopfmitte bestimmen. */
const KOPFZEILEN = 6;
/** Mindestbreite einer Zeile, ab der sie als Kopf gilt (Zopf und Dutt der Heldin sind schmaler). */
const KOPFBREITE = 9;

/**
 * Krone als Raster (Zeilen von oben): „k“ Kontur, „s“ schwarzer Karton, „h“ Glanzkante, „.“ frei.
 * 13 breit, 9 hoch (der Kopf der Helden ist etwa 16 Pixel breit); das Kreuz steht mittig oben.
 */
const KRONE = [
  "......k......",
  ".....khk.....",
  "k.....k.....k",
  "kk...ksk...kk",
  "ksk.kssk.kshk",
  "ksskssssksshk",
  "ksssssssssshk",
  "khhhhhhhhhhhk",
  "kkkkkkkkkkkkk",
];

const FARBEN = {
  k: [12, 12, 16, 255],
  s: [34, 34, 40, 255],
  h: [96, 96, 108, 255],
};

/** Ist dieses Pixel Teil der grünen Jacke? Beispiel: (40, 92, 56) → ja, Haut (220, 170, 130) → nein. */
export function istJacke(r, g, b, a) {
  return a > 0 && g >= r + GRUEN_VORSPRUNG && g >= b + GRUEN_VORSPRUNG / 2;
}

/** Schwarz der Weste mit der Helligkeit des Jackenpixels. Beispiel: hell (90, 160, 100) → (64, 64, 70). */
export function westenfarbe(r, g, b) {
  const hell = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  const wert = Math.round(14 + hell * 70);
  return [wert, wert, wert + 6, 255];
}

/** Scheitel (erste Zeile mit Kopfbreite), Kopfmitte und Breite des Inhalts eines Rahmens; null bei leerem Rahmen. */
function inhalt(pixel, bogenbreite, x0, y0, hoehe) {
  let oben = -1;
  let links = BREITE;
  let rechts = -1;
  let unten = -1;
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < BREITE; x++) {
      if (pixel[((y0 + y) * bogenbreite + x0 + x) * KANAELE + 3] === 0) continue;
      if (oben < 0) oben = y;
      unten = y;
      links = Math.min(links, x);
      rechts = Math.max(rechts, x);
    }
  }
  if (oben < 0) return null;
  const breiteVon = (y) => {
    let n = 0;
    for (let x = 0; x < BREITE; x++)
      if (pixel[((y0 + y) * bogenbreite + x0 + x) * KANAELE + 3] > 0) n++;
    return n;
  };
  let scheitel = oben;
  while (scheitel < unten && breiteVon(scheitel) < KOPFBREITE) scheitel++;
  let summe = 0;
  let anzahl = 0;
  for (let y = scheitel; y < Math.min(scheitel + KOPFZEILEN, hoehe); y++) {
    for (let x = 0; x < BREITE; x++) {
      if (pixel[((y0 + y) * bogenbreite + x0 + x) * KANAELE + 3] === 0) continue;
      summe += x;
      anzahl++;
    }
  }
  const liegt = rechts - links > unten - oben;
  return { oben: scheitel, mitte: Math.round(summe / anzahl), liegt };
}

/** Setzt ein Pixel im Ausgabepuffer (Grenzen werden geprüft). */
function setze(aus, breite, hoehe, x, y, farbe) {
  if (x < 0 || y < 0 || x >= breite || y >= hoehe) return;
  aus.set(farbe, (y * breite + x) * KANAELE);
}

/** Zeichnet die Krone mit der Unterkante IM_HAAR Zeilen unter dem Scheitel. */
function legeKrone(aus, breite, gesamthoehe, x0, scheitel, mitte) {
  const links = x0 + mitte - Math.floor(KRONE[0].length / 2);
  const obenKrone = scheitel + IM_HAAR - KRONE.length;
  KRONE.forEach((zeile, dy) =>
    [...zeile].forEach((zeichen, dx) => {
      if (zeichen !== ".")
        setze(aus, breite, gesamthoehe, links + dx, obenKrone + dy, FARBEN[zeichen]);
    }),
  );
}

/**
 * Überlagerung zu einem Heldenbogen. Eingabe: rohe RGBA-Pixel des Bogens, Breite, Höhe und
 * Rahmenhöhe (figuren32/rahmenhoehen.json, sonst 32). Ausgabe: { pixel, breite, hoehe, rahmenhoehe }
 * mit Rahmen 32 × (rahmenhoehe + KRONENRAND), gleiche Spalten und Reihen.
 * Beispiel: held-0 768 × 306, Rahmen 34 → 768 × 342, Rahmen 38.
 */
export function haubenbogen(pixel, breite, hoehe, rahmenhoehe) {
  const reihen = Math.round(hoehe / rahmenhoehe);
  const neu = rahmenhoehe + KRONENRAND;
  const aus = Buffer.alloc(breite * reihen * neu * KANAELE);
  const gesamthoehe = reihen * neu;
  for (let reihe = 0; reihe < reihen; reihe++) {
    for (let x0 = 0; x0 < breite; x0 += BREITE) {
      const y0 = reihe * rahmenhoehe;
      const lage = inhalt(pixel, breite, x0, y0, rahmenhoehe);
      if (!lage) continue;
      const ziel0 = reihe * neu + KRONENRAND;
      for (let y = 0; y < rahmenhoehe; y++) {
        for (let x = 0; x < BREITE; x++) {
          const p = ((y0 + y) * breite + x0 + x) * KANAELE;
          const [r, g, b, a] = pixel.subarray(p, p + KANAELE);
          if (istJacke(r, g, b, a))
            setze(aus, breite, gesamthoehe, x0 + x, ziel0 + y, westenfarbe(r, g, b));
        }
      }
      if (!lage.liegt) legeKrone(aus, breite, gesamthoehe, x0, ziel0 + lage.oben, lage.mitte);
    }
  }
  return { pixel: aus, breite, hoehe: gesamthoehe, rahmenhoehe: neu };
}

/** Helden, zu denen das Paket eine Überlagerung baut: Name des Heldenbogens → Name der Überlagerung. */
export const HAUBEN = {
  "held-0": "lebendschach-held-schwarz",
  "heldin-0": "lebendschach-heldin-schwarz",
};

/**
 * Überlagerung als PNG aus dem PNG eines Heldenbogens: { bild, rahmenhoehe }.
 * Beispiel: Bogen held-0 (Rahmen 34) → PNG 768 × 342, rahmenhoehe 38.
 */
export async function haubenbogenPng(png, rahmenhoehe) {
  const { default: sharp } = await import("sharp");
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const aus = haubenbogen(data, info.width, info.height, rahmenhoehe);
  const bild = await sharp(aus.pixel, {
    raw: { width: aus.breite, height: aus.hoehe, channels: KANAELE },
  })
    .png()
    .toBuffer();
  return { bild, rahmenhoehe: aus.rahmenhoehe };
}
