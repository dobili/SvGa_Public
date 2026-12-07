/**
 * Protokollant des Spieler-Durchlaufs (Auftrag Spieltest P1, 7.12.2026): schreibt mit
 * DURCHLAUF_PROTOKOLL=ORDNER je Dialogzeile ein Foto (hoch, 390 × 844) und einen Eintrag in
 * `ordner/ereignisse.jsonl`, dazu Antworten, Partien und Kartenwechsel mit Dauer.
 *
 * Warum: Ein Modell soll später Szenenkarten ansehen (szenenkarten.ts), nicht das ganze Spiel.
 * Dafür braucht jede Zeile Foto, Sprecher, Karte, Figuren im Bild, Uhr, Licht und Questschritt
 * (MENSCHLICHES_AUGE B11, B12, G1, G6). Der Protokollant liest nur (Anzeige, Speicher, Hakenattribut
 * der Leinwand) und ändert nichts am Spiel.
 * Fotos und Protokoll enthalten Paketbilder: Ordner nur lokal oder im privaten Repository.
 * Abhängigkeiten: lage.ts, protokolltypen.ts, regeln/spieluhr.ts.
 * Beispiel: protokoll.zeile(seite, lage) nach dem Lesen einer Zeile → fotos/00012.jpg + Eintrag.
 */
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { phase, stundeJetzt } from "../../src/abenteuer/regeln/spieluhr";
import type { Partiemessung } from "./messung";
import { liesSpeicher, type Lage, type Partielage } from "./lage";
import type { Ereignis, Protokollfigur, Weltzustand } from "./protokolltypen";

/** Foto je Zeile: hoch wie ein Handy (Auftrag P1). */
export const PROTOKOLL_FENSTER = { width: 390, height: 844 } as const;
/** Das Bild braucht so lange, bis ein Dialogtext ganz steht (ms, wie gespraechsprobe.spec.ts). */
const EINBLENDEN_MS = 450;
/** Qualität der Fotos (JPEG spart gegenüber PNG etwa zwei Drittel). */
const FOTO_QUALITAET = 80;
/** Stellen der laufenden Nummer im Dateinamen. */
const NUMMERNSTELLEN = 5;

/** Liest die Figuren aus dem Hakenattribut der Leinwand; ohne Haken oder bei Unsinn leer. */
export function leseFiguren(roh: string | null): Protokollfigur[] {
  if (!roh) return [];
  try {
    const wert: unknown = JSON.parse(roh);
    return Array.isArray(wert) ? (wert as Protokollfigur[]) : [];
  } catch {
    return [];
  }
}

/** Schreibt Ereignisse und Fotos in den Protokollordner. */
export class Protokollant {
  private nr = 0;
  private letzteZeile = 0;
  private letztesBild = Date.now();
  private letzteKarte = "";
  private partien = 0;
  private wechsel = 0;

  constructor(readonly ordner: string) {
    mkdirSync(join(ordner, "fotos"), { recursive: true });
  }

  private schreibe(ereignis: Ereignis): void {
    appendFileSync(join(this.ordner, "ereignisse.jsonl"), `${JSON.stringify(ereignis)}\n`);
  }

  /** Welt zum Zeitpunkt: Stand aus dem Speicher, Figuren und Fassung von der Seite. */
  private async zustand(seite: Page, lage: Lage): Promise<Weltzustand | null> {
    const stand = (await liesSpeicher(seite)).stand;
    if (!stand) return null;
    const stunde = stundeJetzt(stand);
    const roh = await seite
      .locator(".abenteuer-welt canvas")
      .first()
      .getAttribute("data-protokoll-figuren")
      .catch(() => null);
    return {
      akt: stand.handlung.akt,
      karte: stand.position.karte,
      fassung: lage.fassung ?? "grund",
      stunde,
      licht: phase(stunde),
      quests: stand.quests.filter((q) => !q.erledigt).map((q) => `${q.kennung}:${q.schritt}`),
      figuren: leseFiguren(roh),
    };
  }

  /** Eine neue Dialogzeile: Foto und Eintrag. Ausgabe: Nummer der Zeile (0 ohne Spielstand). */
  async zeile(seite: Page, lage: Lage): Promise<number> {
    const d = lage.dialog;
    if (!d) return 0;
    await seite.waitForTimeout(EINBLENDEN_MS);
    const zustand = await this.zustand(seite, lage);
    if (!zustand) return 0;
    this.nr += 1;
    const foto = `${String(this.nr).padStart(NUMMERNSTELLEN, "0")}.jpg`;
    await seite
      .screenshot({ path: join(this.ordner, "fotos", foto), type: "jpeg", quality: FOTO_QUALITAET })
      .catch(() => undefined);
    this.letzteZeile = this.nr;
    this.schreibe({
      art: "zeile",
      nr: this.nr,
      sprecher: d.sprecher,
      text: d.text,
      wahlen: d.wahlen,
      zeit: Date.now(),
      foto,
      held: lage.kachel,
      ...zustand,
    });
    return this.nr;
  }

  /** Die gewählte Antwort auf die zuletzt gelesene Zeile. */
  antwort(text: string): void {
    this.schreibe({ art: "antwort", zeile: this.letzteZeile, antwort: text });
  }

  /** Eine beendete Partie mit Anfangsstellung, Zügen und Ergebnis. */
  partie(m: Partiemessung | null, p: Partielage | null, akt: number): void {
    if (!m) return;
    this.partien += 1;
    this.schreibe({
      art: "partie",
      nr: this.partien,
      kennung: m.kennung,
      karte: m.karte,
      akt,
      startFen: p?.startFen ?? "",
      zuege: p?.zuege ?? [],
      eigeneFarbe: p?.eigeneFarbe ?? "",
      ausgang: m.ausgang,
      ende: m.ende,
      halbzuege: m.halbzuege,
      ms: m.ms,
    });
  }

  /**
   * Der Durchlauf sah die Welt auf `karte`. Wechselt sie, zählt die Zeit seit dem letzten Bild der
   * alten Karte als Dauer des Wechsels (Laden, Ausblenden, erster Aufbau).
   */
  sahKarte(karte: string, akt: number): void {
    const jetzt = Date.now();
    if (karte !== this.letzteKarte) {
      if (this.letzteKarte) {
        this.wechsel += 1;
        this.schreibe({
          art: "karte",
          nr: this.wechsel,
          von: this.letzteKarte,
          nach: karte,
          akt,
          dauerMs: jetzt - this.letztesBild,
        });
      }
      this.letzteKarte = karte;
    }
    this.letztesBild = jetzt;
  }
}
