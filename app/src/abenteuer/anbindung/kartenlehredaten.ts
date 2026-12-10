/**
 * Die Kartenlehre aus dem Paket (Wunsch des Autors, 6.12.2026): je Kartensorte Ambroses Seiten mit
 * Text und Beispielbrett, aufbereitet für die Anzeige (anbindung/Kartenlehre.tsx).
 *
 * Rolle im Gesamtbild: Liest daten/kartenlehre.json einmal (Inhalt: inhalte/abenteuer/kartenlehre.json,
 * geprüft von pipeline/abenteuer/kartenlehre.py) und holt die Bretter aus den Brettbeispielen
 * (dialog/brettbeispieldaten.ts). Werkzeugkarten zeigen die Stellung der Werkzeugseite der App
 * (Nachschlagen, ui/komponenten/nachschlagen/werkzeugbeispiele.ts) mit den Markierungen, die das
 * Werkzeug selbst dort setzt (analyse/register.ts, `wende`), und dessen Legende aus den Texten der
 * App; so stehen dieselben Bilder und Worte in Spiel und Buch-App.
 * Abhängigkeiten: paket/paketlader.ts, dialog/brettbeispieldaten.ts, dialog/brettmarke.ts,
 * analyse/register.ts, analyse/texte.ts, schach/stellung.ts, i18n, texte/texte.ts.
 */
import { useEffect, useState } from "react";
import { legendeVon, wende } from "../../analyse/register";
import { farbname } from "../../analyse/texte";
import type { Markierung } from "../../analyse/werkzeug";
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import type {
  KartenlehreDesSchachAbenteuers,
  Lehre,
} from "../../daten/generiert/abenteuer-kartenlehre";
import { t, type Textschluessel } from "../../i18n/sprache";
import { gegner, stellungAusFen } from "../../schach/stellung";
import { ladeBrettbeispiele } from "../dialog/brettbeispieldaten";
import { brettbild, type Brettbild, type Brettmarke } from "../dialog/brettmarke";
import { liesPaketJson } from "../paket/paketlader";
import { tSpiel } from "../texte/texte";
import {
  KEINE_ERKLAERUNG,
  zeichenerklaerung,
  type Zeichenerklaerung,
  type Zeichenquelle,
} from "./zeichenerklaerung";

const DATEI = "daten/kartenlehre.json";
let geladen: Promise<KartenlehreDesSchachAbenteuers | null> | null = null;

/** Eine Seite der Lehre, fertig zum Zeigen. */
export interface Lehrseite {
  /** Ambroses Satz (oder die Legende des Werkzeugs). */
  readonly text: string;
  /** Überschrift vor dem Text (etwa „So liest du das Brett:“), sonst null. */
  readonly vorsatz: string | null;
  /** Befund des Werkzeugs in dieser Stellung („Hier sagt die Karte: …“), sonst null. */
  readonly befund: string | null;
  /** Das Brett der Seite; null ohne Brett. */
  readonly brett: Brettbild | null;
  /** Marke des Brettbeispiels (für „Im Buch nachlesen“); null ohne Brett. */
  readonly marke: Brettmarke | null;
  /** Erklärung jedes Zeichens und jeder Kennung am Brett (Befund des Autors, 10.12.2026). */
  readonly zeichen: Zeichenerklaerung;
  /** Woher die Stichwörter kommen (Werkzeug oder Lehre); null ohne Brett. Für den Dauertest. */
  readonly zeichenquelle: Zeichenquelle | null;
}

/** Die Lehren aus dem Paket, einmal geladen; null, wenn sie fehlen (Warnung in der Konsole). */
export function ladeKartenlehre(): Promise<KartenlehreDesSchachAbenteuers | null> {
  geladen ??= liesPaketJson<KartenlehreDesSchachAbenteuers>(DATEI).catch((fehler: unknown) => {
    console.warn("Kartenlehre nicht geladen:", fehler);
    return null;
  });
  return geladen;
}

/** Die Farbe am Zug aus einer FEN („w“ oder „b“). */
function amZug(fen: string): "white" | "black" {
  return fen.split(" ")[1] === "b" ? "black" : "white";
}

/**
 * Das Werkzeug der Lehre auf die Stellung, aus Sicht der Seite am Zug (wie die Werkzeugseite der
 * App, Standard der Sicht). Ausgabe: Markierungen, Fazit und Legende; null ohne Ergebnis.
 * Beispiel: Abzählen auf Abb. 1.26, Feld d4 → drei rote und drei goldene Pfeile.
 */
export function werkzeugAufBrett(
  lehre: Pick<Lehre, "werkzeug" | "feld">,
  fen: string,
): {
  markierungen: readonly Markierung[];
  fazit: string;
  legende: string | null;
  farben: { eigen: string; gegner: string };
} | null {
  const gelesen = stellungAusFen(fen);
  if (!lehre.werkzeug || !gelesen.ok) return null;
  const seite = amZug(fen);
  const ergebnis = wende(lehre.werkzeug, {
    stellung: gelesen.wert,
    perspektive: seite,
    ...(lehre.feld ? { feld: lehre.feld } : {}),
  });
  if (!ergebnis) return null;
  const schluessel = legendeVon(lehre.werkzeug);
  const farben = { eigen: farbname(seite), gegner: farbname(gegner(seite)) };
  return {
    markierungen: ergebnis.markierungen,
    fazit: ergebnis.fazit,
    legende: schluessel ? t(schluessel, farben) : null,
    farben,
  };
}

/** Text einer Seite: Spieltext oder Text der App (Legende eines Werkzeugs). */
function seitentext(seite: Lehre["seiten"][number], werkzeugLegende: string | null): string {
  if (seite.text) return tSpiel(seite.text);
  if (!seite.apptext) return "";
  return werkzeugLegende ?? t(seite.apptext as Textschluessel);
}

/**
 * Die Seiten einer Lehre zum Zeigen. Eingaben: die Lehre, die Brettbeispiele. Ein fehlendes Brett
 * lässt nur das Bild weg; der Text bleibt (die Pipeline prüft, dass es keins gibt).
 * Beispiel: Fingerzeig → zwei Seiten, erst das goldene Feld d3, dann die Pfeile der Abb. 1.34.
 */
export function lehrseiten(lehre: Lehre, beispiele: readonly Beispiel[]): Lehrseite[] {
  return lehre.seiten.map((seite) => {
    const beispiel = beispiele.find((b) => b.kennung === seite.brett) ?? null;
    const bildnummer = seite.bild ?? 0;
    const bild = beispiel ? brettbild(beispiel, bildnummer) : null;
    // Ein Werkzeugname an der Seite (Endspielfibel, Bauernkompass) zeigt dieses Werkzeug.
    const seitenwerkzeug =
      typeof seite.werkzeug === "string" ? { ...lehre, werkzeug: seite.werkzeug } : lehre;
    const werkzeug = bild && seite.werkzeug ? werkzeugAufBrett(seitenwerkzeug, bild.fen) : null;
    // Eine Werkzeugseite zeigt nur, was das Werkzeug setzt, auch wenn das nichts ist: Die
    // Markierungen des Brettbeispiels passten nicht zur Legende des Werkzeugs (Endspielkompass,
    // goldenes Feld unter „Goldene Pfeile: der Weg des Königs“, Befund 10.12.2026).
    const brett = bild && werkzeug ? { ...bild, markierungen: werkzeug.markierungen } : bild;
    const zeichenquelle = quelleDerSeite(bild !== null, seitenwerkzeug, werkzeug?.farben, lehre);
    return {
      text: seitentext(seite, seite.apptext ? (werkzeug?.legende ?? null) : null),
      vorsatz: seite.apptext ? tSpiel("kartenlehre.legende") : null,
      befund: seite.fazit && werkzeug?.fazit ? werkzeug.fazit : null,
      brett,
      marke: beispiel ? { kennung: beispiel.kennung, bild: bildnummer } : null,
      zeichen:
        brett && zeichenquelle
          ? zeichenerklaerung(brett.markierungen, zeichenquelle)
          : KEINE_ERKLAERUNG,
      zeichenquelle,
    };
  });
}

/**
 * Woher die Stichwörter einer Seite kommen: vom Werkzeug, wenn es gewirkt hat, sonst aus der
 * Lehre (Brettbeispiel); null ohne Brett.
 */
function quelleDerSeite(
  mitBrett: boolean,
  seitenwerkzeug: Pick<Lehre, "werkzeug">,
  farben: { eigen: string; gegner: string } | undefined,
  lehre: Lehre,
): Zeichenquelle | null {
  if (!mitBrett) return null;
  if (farben && seitenwerkzeug.werkzeug) return { werkzeug: seitenwerkzeug.werkzeug, farben };
  return { zeichen: lehre.zeichen };
}

/** Geladene Lehre und Beispiele. */
interface Lehrdaten {
  readonly lehre: KartenlehreDesSchachAbenteuers;
  readonly beispiele: readonly Beispiel[];
}

/** Lehre und Beispiele, sobald geladen; null bis dahin, „fehlt“ ohne Lehre im Paket. */
function useDaten(): Lehrdaten | "fehlt" | null {
  const [daten, setzeDaten] = useState<Lehrdaten | "fehlt" | null>(null);
  useEffect(() => {
    let aktiv = true;
    void Promise.all([ladeKartenlehre(), ladeBrettbeispiele()]).then(([lehre, beispiele]) => {
      // Ohne Brettbeispiele bleibt die Lehre ohne Bretter; ohne Lehre gibt es keine (Rückfall).
      if (aktiv) setzeDaten(lehre ? { lehre, beispiele: beispiele?.beispiele ?? [] } : "fehlt");
    });
    return () => {
      aktiv = false;
    };
  }, []);
  return daten;
}

/**
 * Die Seiten der Lehre zu einer Karte; null, solange sie laden, [] wenn es keine gibt.
 * Beispiel: useLehrseiten("waage") → zwei Seiten mit Abb. 3.30.
 */
export function useLehrseiten(kennung: string): readonly Lehrseite[] | null {
  const daten = useDaten();
  if (daten === null) return null;
  const lehre = daten === "fehlt" ? undefined : daten.lehre.lehren.find((l) => l.karte === kennung);
  return lehre && daten !== "fehlt" ? lehrseiten(lehre, daten.beispiele) : [];
}
