/**
 * Das Feld des Zielpfeils auf der Karte, auf der der Held steht: lädt die Tiled-Karten der Orte auf
 * dem Weg (aus dem Paket, gemerkt) und fragt die Regeln in zielsuche.ts.
 *
 * Rolle im Gesamtbild: useZielhinweis.ts ruft es und gibt das Feld der Szene. Eigene Datei ohne
 * Phaser und React, damit der Test die echten Karten nehmen kann.
 * Abhängigkeiten: zielsuche.ts, zielwege.ts, zielruhe.ts, tagesaufstellung.ts, weltdaten.ts,
 * daten/laden.ts, paket/paketlader.ts.
 */
import { findeKarte, type Ortdaten } from "../daten/laden";
import { liesPaketJson } from "../paket/paketlader";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { geladeneAblaeufe } from "./tagesaufstellung";
import type { Weltdaten } from "./weltdaten";
import { ruheDesZiels } from "./zielruhe";
import { kartenbildAus, verfolgteZiele, wegweiser, zielkarte } from "./zielsuche";
import type { Feld, Kartenbild, Zielangabe } from "./zielsuche";
import { ausgangsziel, ortsstufen } from "./zielwege";

/** Geladene Tiled-Dateien (Pfad im Paket), einmal je Seite. */
const dateien = new Map<string, Promise<object>>();

function liesKarte(datei: string): Promise<object> {
  let p = dateien.get(datei);
  if (!p) {
    p = liesPaketJson<object>(datei);
    p.catch(() => dateien.delete(datei));
    dateien.set(datei, p);
  }
  return p;
}

/** Die Kartenbilder eines Ortes; die Karte der Welt kommt so, wie sie gerade geladen ist. */
async function kartenbilderDesOrtes(ort: Ortdaten, w: Weltdaten): Promise<Kartenbild[]> {
  return Promise.all(
    ort.karten.map(async (k) => {
      const pfade = [k.datei, ...Object.values(k.zustaende ?? {})];
      const fassungen =
        k.kennung === w.kennung ? [w.karte] : await Promise.all(pfade.map(liesKarte));
      return kartenbildAus(k.kennung, fassungen, (name) =>
        ausgangsziel(w.daten, ort, k.kennung, name),
      );
    }),
  );
}

/**
 * Das Feld des Hinweises auf der Karte der Welt, oder null. Geladen werden alle Orte auf dem Weg
 * vom Ort der Welt zum Ort des Ziels, ohne Ausgang dann auch ihre Nachbarorte (zielwege.ts,
 * ortsstufen; seit 20.11.2026, vorher nur die beiden Enden, sodass ein Weg dazwischen fehlte). Ziel ist der laufende Schritt der verfolgten Quest.
 * Beispiel: im Zimmer, verfolgt „Mama ist in der Küche“ → Feld des Auslösers „treppeUnten“.
 */
export async function zielfeld(w: Weltdaten, stand: Abenteuerstand): Promise<Feld | null> {
  // Erst das Schrittziel, dann der Einstieg der Quest (Erinnerungen, zielsuche.ts verfolgteZiele).
  const ziele = verfolgteZiele(stand, w.daten);
  // Schläft die Zielfigur nur, führt kein Pfeil zum Einstieg: Sonst zeigte er in der Werkstatt zur
  // Turnhalle und dort zurück zur Werkstatt (N77, 25.12.2026). Wann sie wieder da ist, sagt das Tagebuch.
  const schlaeft = ruheDesZiels(ziele[0], stand, w.daten, geladeneAblaeufe()) !== null;
  for (const angabe of schlaeft ? ziele.slice(0, 1) : ziele) {
    const feld = await feldZu(w, angabe);
    if (feld) return feld;
  }
  return null;
}

/** Das Feld des Hinweises für eine Zielangabe, oder null, wenn kein Weg dorthin führt. */
async function feldZu(w: Weltdaten, angabe: Zielangabe): Promise<Feld | null> {
  const ort =
    angabe.ort ?? (angabe.karte ? findeKarte(w.daten, angabe.karte)?.ort.kennung : undefined);
  const stufen = ort ? ortsstufen(w.daten, w.ort.kennung, ort) : [[w.ort.kennung]];
  for (const orte of stufen) {
    const listen = await Promise.all(
      w.daten.orte.filter((o) => orte.includes(o.kennung)).map((o) => kartenbilderDesOrtes(o, w)),
    );
    const bilder = listen.flat();
    if (zielkarte(angabe, bilder) === null) continue;
    const feld = wegweiser(w.kennung, angabe, bilder);
    if (feld) return feld;
  }
  return null;
}
