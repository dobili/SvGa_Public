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
import {
  liesEreignis,
  type Ereignis,
  type Protokollfigur,
  type Weltzustand,
} from "./protokolltypen";

/** Foto je Zeile: hoch wie ein Handy (Auftrag P1). */
export const PROTOKOLL_FENSTER = { width: 390, height: 844 } as const;
/** Das Bild braucht so lange, bis ein Dialogtext ganz steht (ms, wie gespraechsprobe.spec.ts). */
const EINBLENDEN_MS = 450;
/**
 * So lange wartet das Foto höchstens, bis der Text sichtbar ist (ms). Während eines Kameraschwenks
 * blendet die App den Text aus (`data-schwenk`, abenteuer.css); ohne Warten zeigte das Foto ein
 * leeres Fenster mit „Weiter“ (Spieltest P6, Akt 1, Fotos 00132 und 00435).
 */
const TEXT_FRIST_MS = 6000;
/** Kennung der Welt: Tipps dort sind Hinweise der App, kein Fenster mit eigenem Text. */
const WELT = "abenteuer-welt";
/** Länge des Fenstertexts in Handlungsereignissen (Zeichen). */
const FENSTERTEXT_MAX = 200;
/** Qualität der Fotos (JPEG spart gegenüber PNG etwa zwei Drittel). */
const FOTO_QUALITAET = 80;
/** Stellen der laufenden Nummer im Dateinamen. */
const NUMMERNSTELLEN = 5;

/**
 * Wartet, bis der Dialogtext sichtbar ist (kein Kameraschwenk, Text nicht leer).
 * Ausgabe: false, wenn die Frist ablief; das Foto entsteht trotzdem und das Ereignis trägt
 * `textVerdeckt`, damit die Karte es nicht als Spielfehler zeigt.
 */
async function warteAufText(seite: Page): Promise<boolean> {
  return seite
    .waitForFunction(
      () => {
        const texte = document.querySelectorAll(".abenteuer-dialog-text");
        const text = texte[texte.length - 1];
        return !!text && !text.hasAttribute("data-schwenk") && !!text.textContent?.trim();
      },
      undefined,
      { timeout: TEXT_FRIST_MS },
    )
    .then(() => true)
    .catch(() => false);
}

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
  /** Wie oft jedes Ding („karte.ding“) schon angesprochen wurde. */
  private readonly angesprochen = new Map<string, number>();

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
      // liesEreignis überspringt die halb geschriebene letzte Zeile eines abgebrochenen Laufs.
      const e = liesEreignis(zeile);
      if (!e) continue;
      if (e.art === "ansprechen") this.zaehleAnsprechen(e);
      else if (e.art === "zeile") this.nr = Math.max(this.nr, e.nr);
      else if (e.art === "partie") this.partien = Math.max(this.partien, e.nr);
      else if (e.art === "karte") this.wechsel = Math.max(this.wechsel, e.nr);
    }
    this.letzteZeile = this.nr;
  }

  /** Zählt ein Ansprechen; Ausgabe: das wievielte Mal dieses Ding (ab 1). */
  private zaehleAnsprechen(e: { karte?: string; ding?: string }): number {
    const schluessel = `${e.karte ?? ""}.${e.ding ?? ""}`;
    const mal = (this.angesprochen.get(schluessel) ?? 0) + 1;
    this.angesprochen.set(schluessel, mal);
    return mal;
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
    const textDa = await warteAufText(seite);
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
      ...(textDa ? {} : { textVerdeckt: true }),
      ...zustand,
    });
    return this.nr;
  }

  /** Der Spieler drückt den Aktionsknopf an `ding` (weltschritt.ts, fasseAn). */
  ansprechen(karte: string, ding: string, grund: string): void {
    const mal = this.zaehleAnsprechen({ karte, ding });
    this.schreibe({ art: "ansprechen", karte, ding, grund, mal, zeit: Date.now() });
  }

  /** Ein Tipp in einem Fenster außerhalb des Dialogs (Warten, Laden, Kaufen, Meldung). */
  async handlung(seite: Page, fenster: string, text: string, knopf: string): Promise<void> {
    const stand = (await liesSpeicher(seite)).stand;
    this.schreibe({
      art: "handlung",
      fenster,
      // Die Welt selbst hat keinen Fenstertext, nur Anzeigen am Rand (Feld, Ort, Münzen).
      text: fenster === WELT ? "" : text.replace(/\s+/g, " ").trim().slice(0, FENSTERTEXT_MAX),
      knopf,
      karte: stand?.position.karte ?? "",
      stunde: stand ? stundeJetzt(stand) : -1,
      muenzen: stand?.muenzen ?? -1,
      zeit: Date.now(),
    });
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
