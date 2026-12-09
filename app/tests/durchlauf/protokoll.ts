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
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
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
/** So oft wird die Kamera abgefragt (ms); etwas mehr als ein Takt des Hakens (200 ms). */
const KAMERA_TAKT_MS = 250;
/** So lange wartet das Foto höchstens auf das Ende eines Schwenks (ms). */
const KAMERA_HOECHSTENS_MS = 4000;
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
    this.setzeFort();
  }

  /**
   * Warum: Ein Neustart des Laufs (er setzt fort) begann sonst wieder bei Zeile 1 und überschrieb die
   * Fotos 00001.jpg … des ersten Laufs; das Protokoll hatte doppelte Nummern (Spieltest P1, Akt 4).
   * Liest die Zähler aus der vorhandenen ereignisse.jsonl und zählt dort weiter.
   */
  private setzeFort(): void {
    const datei = join(this.ordner, "ereignisse.jsonl");
    if (!existsSync(datei)) return;
    for (const zeile of readFileSync(datei, "utf8").split("\n")) {
      if (!zeile.trim()) continue;
      const e = JSON.parse(zeile) as { art?: string; nr?: number };
      if (typeof e.nr !== "number") continue;
      if (e.art === "zeile") this.nr = Math.max(this.nr, e.nr);
      else if (e.art === "partie") this.partien = Math.max(this.partien, e.nr);
      else if (e.art === "karte") this.wechsel = Math.max(this.wechsel, e.nr);
    }
    this.letzteZeile = this.nr;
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

  /**
   * Wartet, bis die Kamera stillsteht (Schwenk zu einer Figur, Begleitkamera), höchstens
   * KAMERA_HOECHSTENS_MS. Warum: Ein Schwenk dauert mindestens 800 ms (schwenk.ts); ein Foto nach
   * 450 ms zeigte noch die Figuren der vorigen Zeile (Befund strenge Prüfung Akt 4, 9.12.2026).
   * Sonderfall: ohne Haken (Attribut fehlt) wird nicht gewartet.
   */
  private async warteAufRuhigeKamera(seite: Page): Promise<void> {
    const leinwand = seite.locator(".abenteuer-welt canvas").first();
    const lies = (): Promise<string | null> =>
      leinwand.getAttribute("data-protokoll-kamera").catch(() => null);
    let vorher = await lies();
    for (let gewartet = 0; vorher !== null && gewartet < KAMERA_HOECHSTENS_MS;) {
      await seite.waitForTimeout(KAMERA_TAKT_MS);
      gewartet += KAMERA_TAKT_MS;
      const jetzt = await lies();
      if (jetzt === vorher) return;
      vorher = jetzt;
    }
  }

  /** Eine neue Dialogzeile: Foto und Eintrag. Ausgabe: Nummer der Zeile (0 ohne Spielstand). */
  async zeile(seite: Page, lage: Lage): Promise<number> {
    const d = lage.dialog;
    if (!d) return 0;
    await seite.waitForTimeout(EINBLENDEN_MS);
    await this.warteAufRuhigeKamera(seite);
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
