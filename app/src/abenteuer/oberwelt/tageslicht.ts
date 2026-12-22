/**
 * Gleitendes Tageslicht nach der Spieluhr (Wunsch des Autors, 30.11.2026): „Richtung Abend das
 * Licht leicht abdunkeln. Manchmal sind die Leute schon im Feierabend, und es sieht noch genauso
 * hell aus wie mittags.“ Statt eines Sprungs von „Tag“ auf „Abend“ um 18 Uhr eine sanfte Kurve:
 * ab dem frühen Nachmittag leicht wärmer, ab 16 Uhr (die ersten 25 von 80 Arbeitenden gehen,
 * tagesablaeufe.json) sichtbar, ab 17 Uhr (mehr als die Hälfte ist fort) deutlich, dann Abend,
 * blaue Stunde, Nacht; morgens umgekehrt aus der Nacht über Rosa ins volle Licht.
 *
 * Wie: Das Licht ist eine Farbe, mit der das Bild malgenommen wird (Mischung „multiplizieren“):
 * Weiß lässt alles, wie es ist, Orange nimmt Blau und etwas Grün weg. So wird es dunkler und
 * wärmer, ohne dass Schwarz grau wird; Umrisse und Kontrast der Figuren bleiben (anders als ein
 * heller Schleier darüber). Nachts gilt der bekannte Nachtschleier (toenung.ts, vom Autor
 * gesehen). Die Werte stehen je volle Stunde und gleiten je Viertelstunde; jeder Schritt blendet
 * in zwei Sekunden über (toenungsschicht.ts). Leistung: eine einzige Farbfläche über dem Bild,
 * kein Shader, kein Zeichnen je Bild.
 * Innenräume: dezent (Licht durchs Fenster), höchstens etwa ein Achtel dunkler.
 * Rolle im Gesamtbild: reine Logik für uhrtoenung.ts (Vorrang der Geschichte) und useSpieluhr.ts
 * (wann neu gezeigt wird). Getestet in tageslicht.test.ts. Abhängigkeiten: regeln/spieluhr.ts,
 * toenung.ts.
 */
import { MINUTEN_JE_STUNDE, MINUTEN_JE_TAG, phase, stundeAus } from "../regeln/spieluhr";
import { SCHLEIER, type Licht, type Schleier } from "./toenung";

/** So viele Spielminuten hält ein Lichtwert; danach gleitet er zum nächsten. */
export const LICHTSCHRITT_MINUTEN = 15;
/** Volles Licht: malgenommen mit Weiß bleibt das Bild, wie es ist. */
const VOLL = 0xffffff;
const KANAL = 0xff;
const BITS_ROT = 16;
const BITS_GRUEN = 8;
/** Gewichte der Helligkeit (Rec. 709) für die Stärke im Bericht und in den Tests. */
const GEWICHT = { rot: 0.2126, gruen: 0.7152, blau: 0.0722 } as const;

/**
 * Lichtfarbe je volle Stunde außerhalb der Nacht (Stunde → Farbe zum Malnehmen). Die erste und
 * die letzte Stunde entsprechen dem Nachtschleier, damit der Wechsel in die Nacht nicht springt.
 */
const DRAUSSEN: Readonly<Record<number, number>> = {
  5: 0x7a7d8f, // wie der Nachtschleier
  6: 0xb4a4b8, // Dämmerung, kühl
  7: 0xf0d4cc, // Morgenrot
  8: 0xfff2ec,
  9: VOLL,
  13: VOLL,
  14: 0xfffaf0, // früher Nachmittag, kaum wärmer
  15: 0xfcf2e2,
  16: 0xf6e4cc, // die ersten haben Feierabend
  17: 0xe8ccb4, // die meisten gehen: deutlich dunkler, etwas wärmer
  18: 0xdcb0a0, // Abend
  19: 0xc49ca8, // Dämmerung, rötlich
  20: 0x9e8ca8, // blaue Stunde
  21: 0x7a7d8f, // wie der Nachtschleier
};

/** Innen dezent: Licht durchs Fenster, morgens gleich voll. */
const INNEN: Readonly<Record<number, number>> = {
  5: 0xd3d6d9, // wie der gedämpfte Nachtschleier innen
  6: VOLL,
  15: VOLL,
  16: 0xfff6ec,
  17: 0xfbeedf,
  18: 0xf5e2d0,
  19: 0xf2dcc8,
  20: 0xe0d0cc,
  21: 0xd3d6d9,
};

/** Minute im Tag (0 bis 1439), auf den Lichtschritt abgerundet. Beispiel: 16:40 → 16:30. */
export function schrittImTag(spielminute: number): number {
  const imTag = ((spielminute % MINUTEN_JE_TAG) + MINUTEN_JE_TAG) % MINUTEN_JE_TAG;
  return imTag - (imTag % LICHTSCHRITT_MINUTEN);
}

/** Nummer des Lichtschritts: Ändert sie sich, zeigt die Uhr das Licht neu (useSpieluhr.ts). */
export function lichtschritt(spielminute: number): number {
  return Math.floor(spielminute / LICHTSCHRITT_MINUTEN);
}

/** Zwei Farben kanalweise gemischt. Beispiel: Weiß und Schwarz zur Hälfte → 0x808080. */
export function mische(a: number, b: number, anteil: number): number {
  let ergebnis = 0;
  for (const bits of [BITS_ROT, BITS_GRUEN, 0]) {
    const ka = (a >> bits) & KANAL;
    const kb = (b >> bits) & KANAL;
    ergebnis |= Math.round(ka + (kb - ka) * anteil) << bits;
  }
  return ergebnis;
}

/**
 * Farbe zur Minute im Tag aus Stützpunkten je volle Stunde (gleitend dazwischen), oder null
 * außerhalb der Stützpunkte (beim Licht: die Nacht, dort gilt der Nachtschleier). Auch für den
 * Himmel der Sonnenstandsanzeige (sonnenstand.ts).
 * Beispiel: {16: Weiß, 17: Schwarz} um 16:30 → 0x808080.
 */
export function stuetzfarbe(
  tabelle: Readonly<Record<number, number>>,
  minute: number,
): number | null {
  const stunden = Object.keys(tabelle).map(Number);
  const stunde = minute / MINUTEN_JE_STUNDE;
  const vorher = Math.max(...stunden.filter((s) => s <= stunde));
  const nachher = Math.min(...stunden.filter((s) => s > stunde));
  const a = tabelle[vorher];
  const b = tabelle[nachher];
  if (a === undefined || b === undefined) return null;
  return mische(a, b, (stunde - vorher) / (nachher - vorher));
}

/** Im Winter dunkelt es so viele Minuten früher (19 Uhr sieht aus wie sonst 21 Uhr). */
export const WINTER_ABEND_VORLAUF = 120;
/** Im Winter wird es so viele Minuten später hell (7 Uhr sieht aus wie sonst 6 Uhr). */
export const WINTER_MORGEN_NACHLAUF = 60;
const MITTAG_MINUTE = 12 * MINUTEN_JE_STUNDE;

/**
 * Die Minute im Tag, nach der sich das Licht richtet: im Sommer die Uhr, im Winter nachmittags
 * später und vormittags früher gerechnet (kürzere Tage). Warum (Spieltest Akt 3 und 4, 8.12.2026):
 * „19 Uhr im Dezember, Bild taghell, keine Laterne an“; die Kurve galt das ganze Jahr.
 * Beispiel: 19:00 im Winter → 21:00 (Nacht); 7:00 → 6:00 (Dämmerung); 12:00 bleibt.
 */
export function lichtminute(minute: number, winter: boolean): number {
  if (!winter) return minute;
  return minute >= MITTAG_MINUTE ? minute + WINTER_ABEND_VORLAUF : minute - WINTER_MORGEN_NACHLAUF;
}

/**
 * Das Licht der Uhr zur Spielminute, draußen oder innen.
 * Eingaben: Spielminute (auch über mehrere Tage), ob die Karte innen liegt, ob Winter ist
 * (kurze Tage, lichtminute).
 * Ausgabe: Name (für die Hülle, `data-toenung`) und Schleier; mittags draußen ohne beides.
 * Beispiel: 12 Uhr draußen → keine Tönung; 17 Uhr draußen → „nachmittag“ mit 0xe8ccb4 zum
 * Malnehmen; 23 Uhr innen → „innennacht“; 19 Uhr im Winter draußen → „nacht“.
 * Sonderfälle: Die Nacht (21 bis 5 Uhr) nimmt die festen Schleier „nacht“ und „innennacht“.
 */
export function tageslicht(spielminute: number, innen: boolean, winter = false): Licht {
  const minute = lichtminute(schrittImTag(spielminute), winter);
  const nachtname = innen ? "innennacht" : "nacht";
  const farbe = stuetzfarbe(innen ? INNEN : DRAUSSEN, minute);
  if (farbe === null) return { toenung: nachtname, schleier: SCHLEIER[nachtname] ?? null };
  if (farbe === VOLL) return { toenung: null, schleier: null };
  const schleier: Schleier = { farbe, deckkraft: 1, mischung: "multiplizieren" };
  const p = phase(stundeAus(minute));
  if (innen) return { toenung: p === "nacht" ? "innennacht" : "innenabend", schleier };
  const name = p === "tag" ? "nachmittag" : p;
  return { toenung: name, schleier };
}

/** So viel heller als unter freiem Himmel ist es in einer offenen Halle (Anteil zum vollen Licht). */
export const OFFEN_HELLER = 0.25;

/**
 * Das Licht in einer offenen Halle (orte.json `offen`, Pavillon von Riverton): wie draußen, unter
 * dem Dach mit seinen Lampen etwas heller. Eingaben: Spielminute, ob Winter ist (tageslicht).
 * Beispiel: 23 Uhr → „nacht“ mit Deckkraft 0,41 statt 0,55; 12 Uhr → kein Schleier wie draußen.
 */
export function offenesLicht(spielminute: number, winter = false): Licht {
  const { toenung, schleier } = tageslicht(spielminute, false, winter);
  if (!schleier) return { toenung, schleier };
  if (schleier.mischung === "multiplizieren") {
    return {
      toenung,
      schleier: { ...schleier, farbe: mische(schleier.farbe, VOLL, OFFEN_HELLER) },
    };
  }
  return {
    toenung,
    schleier: { ...schleier, deckkraft: schleier.deckkraft * (1 - OFFEN_HELLER) },
  };
}

/**
 * Wie stark das Licht das Bild dunkelt (0: gar nicht, 1: schwarz), als Helligkeit der Lichtfarbe;
 * ein gewöhnlicher Schleier zählt mit seiner Deckkraft auf Weiß.
 * Beispiel: kein Schleier → 0; 17 Uhr draußen → etwa 0,19; Nachtschleier → etwa 0,52.
 */
export function lichtstaerke(schleier: Schleier | null): number {
  if (!schleier) return 0;
  const kanal = (bits: number) => ((schleier.farbe >> bits) & KANAL) / KANAL;
  const hell =
    GEWICHT.rot * kanal(BITS_ROT) + GEWICHT.gruen * kanal(BITS_GRUEN) + GEWICHT.blau * kanal(0);
  if (schleier.mischung === "multiplizieren") return 1 - hell;
  return schleier.deckkraft * (1 - hell);
}
