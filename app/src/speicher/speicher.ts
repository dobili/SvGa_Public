/**
 * Der Speicher der App: Nutzerdaten laden, ändern, sofort speichern, Fehler sichtbar machen.
 *
 * Rolle im Gesamtbild: Modul Speicher aus Konzept 6.4 (lade, speichere, bitteUmDauerhaftenSpeicher;
 * exportiere und importiere stehen in sicherung.ts). Einstellungen, Lernstand und Fortschritt
 * lesen und schreiben ausschließlich hierüber. Regeln aus Konzept 9.4: speichern nach jeder
 * Antwort, um dauerhaften Speicher bitten (seit V8, Nutzungsprüfung 25.10.2026, bei jedem Start,
 * solange der Browser ihn nicht gewährt hat), Fehler dem Leser zeigen, ältere Formate umwandeln.
 * Komponenten abonnieren den Stand mit useSpeicher. Ein Schreibvorgang, der beim Verlassen der
 * Seite noch läuft, wird als Notstand gesichert (notstand.ts) und beim nächsten Laden nachgeholt;
 * schreibt ein anderer Tab mitten im eigenen Schreiben, gelten die offenen Änderungen auf dessen
 * Stand. Abhängigkeiten: datenbank.ts, dauerhaft.ts, format.ts, notstand.ts, merker.ts, React, varianten/alle.ts.
 */
import { useSyncExternalStore } from "react";
import { entferneMerker, liesMerker } from "../app/merker";
import { hebeAuf, liesMitMarke, schreibeAbgeglichen, schreibeRoh } from "./datenbank";
import { leereDaten, wandleUm, type Nutzerdaten } from "./format";
import { merkerAlsFormat0 } from "./format0";
import { ladeSpielvarianten } from "../spiel/varianten/alle";
import { nimmNotstand, sichereNotstand, verwirfNotstand } from "./notstand";
import { mitMerkerRekorden } from "./rekordmerker";
import { alsMeldung, speicherfehlerArt } from "./speicherfehler";
import { sichereDauerhaftenSpeicher } from "./dauerhaft";

export { speicherfehlerArt } from "./speicherfehler";

/** Was beim Laden oder Speichern schiefging, für den Hinweis an den Leser. */
export interface Speicherfehler {
  /** „laden“: kein Zugriff auf den Speicher; „speichern“: der letzte Stand fehlt auf dem
   * Gerät; „voll“: ebenso, weil der Speicher des Geräts voll ist (QuotaExceededError, eigener
   * Satz mit dem, was hilft); „neuer“ und „kaputt“: gespeicherte Daten unlesbar, aufgehoben,
   * Neubeginn; „andererTab“: ein anderer Tab hat einen Stand einer neueren App gespeichert, dieser
   * Tab schreibt nicht mehr. */
  readonly art: "laden" | "speichern" | "voll" | "neuer" | "kaputt" | "andererTab";
  readonly meldung: string;
}

export interface Speicherzustand {
  readonly daten: Nutzerdaten;
  readonly geladen: boolean;
  readonly fehler: Speicherfehler | null;
  /** Ergebnis der Bitte um dauerhaften Speicher (null: nicht gefragt oder nicht möglich). */
  readonly dauerhaft: boolean | null;
}

/** Merker der Versionen 0.2.x, die beim ersten Laden in den Speicher umziehen. */
const ALTE_MERKER = ["einstellungen", "lernstand"] as const;

/** Vorläufiger Stand bis zum Laden: die alten Merker, sonst leer (kein Aufblitzen alter Farben). */
function vorlaeufig(): Nutzerdaten {
  const roh = merkerAlsFormat0(liesMerker("einstellungen"), liesMerker("lernstand"));
  const ergebnis = wandleUm(roh, new Date());
  return ergebnis.ok ? ergebnis.daten : leereDaten(new Date());
}

let zustand: Speicherzustand = {
  daten: vorlaeufig(),
  geladen: false,
  fehler: null,
  dauerhaft: null,
};
const abonnenten = new Set<() => void>();
let ladevorgang: Promise<void> | null = null;
/** Schreibvorgänge nacheinander, damit ein älterer Stand nie einen neueren überholt. */
let schreibkette: Promise<void> = Promise.resolve();
/** Der Stand, der sicher in IndexedDB liegt (zuletzt gelesen oder fertig geschrieben). */
let bestaetigt: unknown = undefined;
/** Der Stand, den der laufende Schreibvorgang gerade schreibt (undefined: keiner läuft). */
let inArbeit: unknown = undefined;
/** Eine Änderung als reine Funktion des Standes (aendere). */
type Aenderung = (daten: Nutzerdaten) => Nutzerdaten;
/** Eigene Änderungen, die noch nicht sicher in IndexedDB liegen, in ihrer Reihenfolge. */
const offeneAenderungen: Aenderung[] = [];
/** Ein anderer Tab schrieb, während hier noch geschrieben wurde: danach seinen Stand lesen. */
let fremdVerpasst = false;
/** Die Schreibmarke des zuletzt gelesenen oder geschriebenen Standes (datenbank.ts). */
let bekannteMarke: unknown = undefined;
/** Nach einem Lesefehler oder neuerem fremdem Stand schreibt der Tab nicht (Prüfung 4.12.2026). */
let schreibsperre = false;

function setze(teil: Partial<Speicherzustand>): void {
  zustand = { ...zustand, ...teil };
  abonnenten.forEach((abonnent) => abonnent());
}

/**
 * Erster Start: die alten Merker übernehmen, schreiben, danach die Merker entfernen.
 * Sonderfall: Ist der Speicher schon voll, bleiben die Merker, und der Fehler gilt als Fehler
 * beim Speichern (keine Schreibsperre), damit das nächste Speichern alles nachholt.
 */
async function ersterStart(jetzt: Date): Promise<Pick<Speicherzustand, "daten" | "fehler">> {
  const roh = merkerAlsFormat0(liesMerker("einstellungen"), liesMerker("lernstand"));
  const ergebnis = wandleUm(roh, jetzt);
  const daten = ergebnis.ok ? ergebnis.daten : leereDaten(jetzt);
  const fehler = await schreibeGeladen(daten, false);
  if (!fehler) ALTE_MERKER.forEach(entferneMerker);
  return { daten, fehler };
}

/**
 * Liest den gespeicherten Stand; ein passender Notstand (notstand.ts) ersetzt ihn.
 * Ausgabe: der Stand und ob er aus dem Notstand kommt (dann muss er noch geschrieben werden).
 */
async function liesMitNotstand(): Promise<{ roh: unknown; gerettet: boolean }> {
  const { roh: gelesen, marke } = await liesMitMarke();
  bekannteMarke = marke;
  const notstand = nimmNotstand(gelesen);
  if (notstand === null) {
    bestaetigt = gelesen;
    return { roh: gelesen, gerettet: false };
  }
  return { roh: notstand, gerettet: true };
}

/**
 * Schreibt den Stand gleich nach dem Laden (erster Start, umgewandelt oder gerettet).
 * Ausgabe: null, oder der Fehler beim Schreiben; der Stand gilt trotzdem, das nächste Speichern
 * holt das Schreiben nach (vorher ging er verloren, Speicherprüfung 4.12.2026).
 */
async function schreibeGeladen(
  daten: Nutzerdaten,
  gerettet: boolean,
): Promise<Speicherfehler | null> {
  try {
    bekannteMarke = await schreibeRoh(daten);
    bestaetigt = daten;
    if (gerettet) meldeAndereTabs();
    return null;
  } catch (fehler) {
    console.error("Umgewandelter Stand nicht gespeichert:", fehler);
    return { art: speicherfehlerArt(fehler), meldung: alsMeldung(fehler) };
  }
}

async function ladeJetzt(jetzt: Date): Promise<void> {
  try {
    const [{ roh, gerettet }] = await Promise.all([liesMitNotstand(), ladeSpielvarianten()]);
    if (roh === undefined) {
      setze({ ...(await ersterStart(jetzt)), geladen: true });
      tabkanal();
      return;
    }
    const ergebnis = wandleUm(roh, jetzt);
    if (ergebnis.ok) {
      // Bestwerte aus Merkern in die Rekorde (Format 7), damit sie in die Sicherung kommen.
      const daten = mitMerkerRekorden(
        ergebnis.daten,
        liesMerker("taktikzeitBeste"),
        liesMerker("tagesserie"),
        jetzt,
      );
      // Ein älteres Format, ein neuer Rekord aus den Merkern oder ein Notstand wird sofort
      // gespeichert.
      const fehler =
        gerettet || ergebnis.vonVersion !== daten.schemaVersion || daten !== ergebnis.daten
          ? await schreibeGeladen(daten, gerettet)
          : null;
      setze({ daten, geladen: true, fehler });
      tabkanal();
      return;
    }
    await hebeAuf(roh, jetzt);
    const meldung = ergebnis.grund === "neuer" ? `Format ${ergebnis.version ?? "?"}` : "";
    setze({ daten: leereDaten(jetzt), geladen: true, fehler: { art: ergebnis.grund, meldung } });
  } catch (fehler) {
    console.error("Speicher nicht lesbar:", fehler);
    schreibsperre = true;
    setze({ geladen: true, fehler: { art: "laden", meldung: alsMeldung(fehler) } });
  }
}

/**
 * Lädt die Nutzerdaten (einmal je Sitzung, weitere Aufrufe warten auf denselben Vorgang).
 *
 * Warum: Beim Start muss der Stand des Lesers da sein, bevor er etwas ändert. Danach bittet sie
 * nebenher um dauerhaften Speicher (sichereDauerhaftenSpeicher, V8).
 * Ausgabe: erfüllt, sobald geladen; Fehler stehen im Zustand, nie als Ausnahme.
 * Beispiel: Erster Start nach Version 0.2.20 mit Holzbrett → aktuelles Format mit Holzbrett,
 * Merker weg.
 * Sonderfälle: Kein IndexedDB (sehr alte Browser, gesperrte Website-Daten) → Fehler „laden“,
 * die App läuft mit dem vorläufigen Stand weiter.
 */
export function lade(jetzt: Date = new Date()): Promise<void> {
  if (!ladevorgang) {
    ladevorgang = ladeJetzt(jetzt);
    beobachteVerlassen();
    // Nebenher und ohne zu warten: Firefox fragt den Leser, das darf das Laden nicht aufhalten.
    void ladevorgang.then(() => sichereDauerhaftenSpeicher((dauerhaft) => setze({ dauerhaft })));
  }
  return ladevorgang;
}

/** Name des Kanals, über den sich Tabs und installierte App gegenseitig Schreibvorgänge melden. */
const TABKANAL = "schach-von-grund-auf/speicher";
let kanal: BroadcastChannel | null = null;
/** Eigene Schreibvorgänge, die noch ausstehen; solange übernimmt der Tab keinen fremden Stand. */
let ausstehend = 0;

/**
 * Liest den Stand neu, nachdem ein anderer Tab geschrieben hat.
 *
 * Warum: Jeder Tab hält den ganzen Stand im Speicher und schreibt ihn vollständig. Ohne diesen
 * Abgleich überschrieb ein zweiter, älterer Tab beim nächsten Speichern alles, was der erste
 * inzwischen gespeichert hatte (Fehlertest 1.11.2026: Name im ersten Tab weg, nachdem im zweiten
 * eine Partie eingelesen wurde). Sonderfall: Unlesbare oder neuere Daten lässt der Tab liegen;
 * steht ein eigener Schreibvorgang aus, gilt dessen Stand (sonst ginge die eigene Änderung verloren).
 */
async function uebernimmAusAnderemTab(): Promise<void> {
  if (ausstehend > 0) {
    fremdVerpasst = true;
    return;
  }
  try {
    const { roh, marke } = await liesMitMarke();
    const ergebnis = wandleUm(roh, new Date());
    if (ergebnis.ok && ausstehend === 0) {
      bestaetigt = roh;
      bekannteMarke = marke;
      setze({ daten: ergebnis.daten });
    }
  } catch (fehler) {
    console.warn("Stand eines anderen Tabs nicht lesbar:", fehler);
  }
}

/**
 * Sichert beim Verlassen der Seite den Stand als Notstand, wenn noch geschrieben wird.
 *
 * Warum: Lädt der Leser direkt nach einem Zug neu (oder schließt die App), verwirft der Browser
 * den unfertigen Schreibvorgang in IndexedDB; ohne Notstand fehlte der Zug danach (Fehlertest
 * „zwei Tabs“ in varianten.spec.ts, 17.11.2026). Maßgeblich sind die offenen Änderungen, nicht
 * der Zähler: Chromium bricht den Vorgang schon beim Beginn des Neuladens ab, und bis pagehide
 * stand der Zähler wieder auf null (18.11.2026). Ohne offene Änderung geschieht nichts.
 */
function sichereBeimVerlassen(): void {
  if (offeneAenderungen.length > 0) sichereNotstand(zustand.daten, [bestaetigt, inArbeit]);
}

/** Meldet sichereBeimVerlassen einmal je Sitzung an (pagehide; fehlt in Node-Tests). */
function beobachteVerlassen(): void {
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
  window.addEventListener("pagehide", sichereBeimVerlassen);
}

/** Der Kanal zu den anderen Tabs, beim ersten Gebrauch geöffnet; null ohne BroadcastChannel. */
function tabkanal(): BroadcastChannel | null {
  if (kanal || typeof BroadcastChannel === "undefined") return kanal;
  kanal = new BroadcastChannel(TABKANAL);
  kanal.onmessage = () => {
    if (!zustand.geladen) return;
    schreibkette = schreibkette.then(uebernimmAusAnderemTab);
  };
  // Node (Tests): Der offene Kanal soll den Prozess nicht am Beenden hindern.
  (kanal as BroadcastChannel & { unref?: () => void }).unref?.();
  return kanal;
}

/** Meldet den anderen Tabs, dass ein neuer Stand gespeichert ist. */
function meldeAndereTabs(): void {
  try {
    tabkanal()?.postMessage("geschrieben");
  } catch (fehler) {
    console.warn("Andere Tabs nicht erreichbar:", fehler);
  }
}

/**
 * Der Stand, der statt des eigenen geschrieben wird, wenn ein anderer Tab seit dem letzten Lesen
 * geschrieben hat: dessen Stand mit den eigenen offenen Änderungen darauf (Fehlertest „zwei
 * Tabs“, 18.11.2026). Synchron, weil er im Schreibvorgang der Datenbank läuft.
 * Sonderfälle: Unlesbare fremde Daten → der eigene Stand bleibt. Daten einer neueren App →
 * NeuererStand, nichts wird geschrieben (sonst gingen sie ohne Sicherung verloren).
 */
function aufFremdemStand(fremd: unknown, eigen: Nutzerdaten, enthalten: number): unknown {
  const ergebnis = wandleUm(fremd, new Date());
  if (!ergebnis.ok && ergebnis.grund === "neuer") throw new NeuererStand();
  if (!ergebnis.ok) return eigen;
  return offeneAenderungen.slice(0, enthalten).reduce((d, f) => f(d), ergebnis.daten);
}

/** Ein anderer Tab hat einen Stand einer neueren App gespeichert; dieser Tab schreibt nicht. */
class NeuererStand extends Error {
  override name = "NeuererStand";
}

/** Der Fehler eines Schreibvorgangs für den Hinweis; ein neuerer fremder Stand sperrt das Schreiben. */
function schreibfehler(fehler: unknown): Speicherfehler {
  if (!(fehler instanceof NeuererStand)) {
    return { art: speicherfehlerArt(fehler), meldung: alsMeldung(fehler) };
  }
  schreibsperre = true;
  return { art: "andererTab", meldung: "" };
}

/** Ein Schreibvorgang der Kette: der neueste Stand, abgeglichen mit dem eines anderen Tabs. */
async function schreibeStand(): Promise<boolean> {
  try {
    if (schreibsperre) return false;
    const enthalten = offeneAenderungen.length;
    const eigen = zustand.daten;
    inArbeit = eigen;
    const { geschrieben, marke } = await schreibeAbgeglichen(bekannteMarke, eigen, (fremd) =>
      aufFremdemStand(fremd, eigen, enthalten),
    );
    bekannteMarke = marke;
    bestaetigt = geschrieben;
    offeneAenderungen.splice(0, enthalten);
    if (geschrieben !== eigen) {
      const neu = geschrieben as Nutzerdaten;
      setze({ daten: offeneAenderungen.reduce((d, f) => f(d), neu) });
    }
    // Liegt der neueste Stand sicher in IndexedDB, ist ein Notstand überholt.
    if (ausstehend === 1) verwirfNotstand();
    meldeAndereTabs();
    if (zustand.fehler?.art === "speichern" || zustand.fehler?.art === "voll")
      setze({ fehler: null });
    return true;
  } catch (fehler) {
    console.error("Speichern fehlgeschlagen:", fehler);
    setze({ fehler: schreibfehler(fehler) });
    return false;
  } finally {
    inArbeit = undefined;
    ausstehend -= 1;
    if (ausstehend === 0 && fremdVerpasst) {
      fremdVerpasst = false;
      schreibkette = schreibkette.then(uebernimmAusAnderemTab);
    }
  }
}

/** Übernimmt eine Änderung in den Stand und hängt ihr Schreiben an die Kette. */
function speichereAenderung(aenderung: Aenderung): Promise<boolean> {
  offeneAenderungen.push(aenderung);
  setze({ daten: aenderung(zustand.daten) });
  ausstehend += 1;
  const vorgang = schreibkette.then(schreibeStand);
  schreibkette = vorgang.then(() => undefined);
  return vorgang;
}

/**
 * Setzt einen neuen Stand und schreibt ihn sofort.
 *
 * Warum: „Nach jeder Antwort wird gespeichert“ (Konzept 9.4). Ausgabe: true, wenn geschrieben.
 * Sonderfall: Ein Fehler erscheint als Hinweis „speichern“; der Stand bleibt in der Sitzung,
 * der nächste erfolgreiche Schreibvorgang nimmt den Hinweis zurück.
 */
export function speichere(daten: Nutzerdaten): Promise<boolean> {
  return speichereAenderung(() => daten);
}

/**
 * Ändert die Nutzerdaten mit einer reinen Funktion und speichert sofort.
 *
 * Sonderfälle: Vor dem Laden wartet die Änderung auf den geladenen Stand, damit das Laden sie
 * nicht überschreibt. Gibt die Funktion dieselben Daten zurück (etwa eine schon gesehene
 * Abbildung), wird nichts geschrieben.
 */
export function aendere(aenderung: Aenderung): Promise<boolean> {
  const anwenden = () =>
    aenderung(zustand.daten) === zustand.daten
      ? Promise.resolve(true)
      : speichereAenderung(aenderung);
  return zustand.geladen ? anwenden() : lade().then(anwenden);
}

/**
 * Vergisst den Stand der Sitzung nach „Alle Daten löschen“, ohne etwas zu schreiben.
 *
 * Sonderfall: Ändert der Leser danach noch etwas, legt das Speichern die Datenbank neu an.
 */
export function vergiss(jetzt: Date = new Date()): void {
  offeneAenderungen.length = 0;
  schreibsperre = false;
  setze({ daten: leereDaten(jetzt), fehler: null });
}

/** Der aktuelle Zustand außerhalb von React (Export, Tests). */
export function speicherzustand(): Speicherzustand {
  return zustand;
}

function abonniere(abonnent: () => void): () => void {
  abonnenten.add(abonnent);
  return () => abonnenten.delete(abonnent);
}

/**
 * Abonniert einen Teil des Speichers in einer Komponente.
 *
 * Eingabe: Auswahl, die einen unveränderten Teil unverändert zurückgibt (etwa
 * `(z) => z.daten.einstellungen`). Beispiel: useSpeicher((z) => z.daten.fortschritt).
 * Derselbe Stand gilt beim Server-Renderer der Komponententests (dritter Wert, 6.12.2026).
 */
export function useSpeicher<T>(auswahl: (zustand: Speicherzustand) => T): T {
  const lies = () => auswahl(zustand);
  return useSyncExternalStore(abonniere, lies, lies);
}
