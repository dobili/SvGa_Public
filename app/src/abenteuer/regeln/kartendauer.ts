/**
 * Wirkdauer der Karten (Wünsche des Autors, 7.12.2026): Wie lange eine ausgespielte Karte aktiv
 * bleibt, wie viele Einsätze sie noch hat und ob ihre Anzeige gerade aus ist.
 *
 * Rolle im Gesamtbild: Reine Funktionen ohne React. Die Kartenleiste (anbindung/
 * KartenleisteAnzeige.tsx, anbindung/useKartendauer.ts) fragt hier, welche Karten nach dem
 * Ausspielen noch wirken; regeln/kartenzustand.ts zeigt sie im Fächer als „aktiv“ mit Restzahl
 * („2/3“), regeln/karten.ts verbucht das Ausspielen mit dem ersten Einsatz.
 * Lesart (mitgeteilt dem Autor): „Bleibt passiv aktiv und kann N mal eingesetzt werden“ heißt, die
 * Karte wird einmal ausgespielt und liegt bis zum Ende der Partie aktiv; der Spieler löst ihre
 * Wirkung bis zu N-mal in dieser Partie aus (Tipp auf die Karte), das Ausspielen ist der erste
 * Einsatz. „Eigene Züge“ sind Züge des Spielers.
 * Abhängigkeiten: schnittstelle/karten.ts, schnittstelle/spielstand.ts.
 */
import type { Karteneinsatz, Kartensorte, Kartenspiel } from "../schnittstelle/karten";
import type { Abenteuerstand, Partiekarten } from "../schnittstelle/spielstand";

/** Was die Restzahl auf der Karte zeigt: verbleibende Einsätze oder eigene Züge. */
export interface Kartenrest {
  readonly art: "einsaetze" | "zuege" | "partie";
  readonly rest: number;
  readonly gesamt: number;
}

/** Die Lage, die die Dauer braucht: eigene Züge der Partie, Halbzug, beendet. */
export interface Dauerlage {
  readonly eigeneZuege: number;
  readonly halbzug: number;
  readonly beendet: boolean;
}

/** Das zuletzt ausgespielte Kartenspiel dieser Sorte in der Partie, oder null. */
export function letztesSpiel(karten: Partiekarten, kennung: string): Kartenspiel | null {
  return karten.gespielt.filter((k) => k.kennung === kennung).at(-1) ?? null;
}

/** Die Werkzeuge, zwischen denen der Spieler wählt; leer ohne Auswahl. */
export function auswahlDer(sorte: Kartensorte): readonly string[] {
  return sorte.wirkung.art === "werkzeug" ? (sorte.wirkung.auswahl ?? []) : [];
}

/**
 * Die Einsätze eines Kartenspiels. Fehlen sie (Stand von vor dem 7.12.2026), zählt das Ausspielen
 * als einziger Einsatz, mit dem ersten Werkzeug der Auswahl.
 */
function einsaetzeVon(sorte: Kartensorte, spiel: Kartenspiel): readonly Karteneinsatz[] {
  if (spiel.einsaetze) return spiel.einsaetze;
  const werkzeug = auswahlDer(sorte)[0];
  return [{ halbzug: spiel.halbzug, ...(werkzeug ? { werkzeug } : {}) }];
}

/**
 * Wie viele Einsätze bleiben (für ein Werkzeug der Auswahl, wenn die Einsätze je Werkzeug gelten).
 * Beispiel: Waage (3 Einsätze), einmal ausgespielt → 2; Endspielfibel, Opposition zweimal → 1
 * für Opposition, 3 für Turmregel. Ohne Einsätze-Dauer: 0.
 */
export function restEinsaetze(sorte: Kartensorte, spiel: Kartenspiel, werkzeug?: string): number {
  const dauer = sorte.dauer;
  if (dauer?.art !== "einsaetze") return 0;
  const alle = einsaetzeVon(sorte, spiel);
  if (dauer.jeWerkzeug !== true) return Math.max(0, dauer.einsaetze - alle.length);
  const werkzeuge = werkzeug ? [werkzeug] : auswahlDer(sorte);
  return werkzeuge.reduce(
    (summe, w) =>
      summe + Math.max(0, dauer.einsaetze - alle.filter((e) => e.werkzeug === w).length),
    0,
  );
}

/** Alle Einsätze der Karte zusammen (bei `jeWerkzeug` je Werkzeug mal Zahl der Auswahl). */
export function gesamtEinsaetze(sorte: Kartensorte, werkzeug?: string): number {
  const dauer = sorte.dauer;
  if (dauer?.art !== "einsaetze") return 0;
  if (dauer.jeWerkzeug !== true || werkzeug) return dauer.einsaetze;
  return dauer.einsaetze * Math.max(1, auswahlDer(sorte).length);
}

/**
 * Wie viele eigene Züge die Anzeige noch gilt. Regel: Wirkt eine Karte N eigene Züge, gilt sie in
 * der Stellung des Ausspielens und vor den nächsten N − 1 eigenen Zügen.
 * Beispiel: Fingerzeig (3) bei 10 eigenen Zügen gespielt, jetzt 11 → 2. Ohne Zug-Dauer: 0.
 * Sonderfälle: Nimmt die Zweite Chance einen Zug zurück, zählt er nicht mehr (höchstens N); ein
 * Kartenspiel ohne `eigeneZuege` (Stand von vor dem 7.12.2026) wirkt nicht mehr.
 */
export function restZuege(sorte: Kartensorte, spiel: Kartenspiel, eigeneZuege: number): number {
  const dauer = sorte.dauer;
  if (dauer?.art !== "zuege" || spiel.eigeneZuege === undefined) return 0;
  const seit = Math.max(0, eigeneZuege - spiel.eigeneZuege);
  return Math.max(0, dauer.zuege - seit);
}

/**
 * Wie viele eigene Züge der Schutzengel noch wacht (Kartenprobe 25.12.2026: Er zeigte als einzige
 * Karte mit Dauer keinen Rest). Er merkt sich nur den Halbzug des Ausspielens; von dort zieht der
 * Spieler in jedem ersten, dritten, fünften … Halbzug. Gleiche Zählung wie schutzengelWacht.
 * Beispiel: bei Halbzug 10 gespielt, jetzt 12 → 4 von 5; einen Zug aufgehalten → 0.
 */
function restWache(sorte: Kartensorte, spiel: Kartenspiel, halbzug: number): number {
  if (sorte.wirkung.art !== "schutzengel" || spiel.ausgeloest === true) return 0;
  const seit = Math.max(0, Math.ceil((halbzug - spiel.halbzug) / 2));
  return Math.max(0, sorte.wirkung.zuege - seit);
}

/**
 * Wirkt die zuletzt gespielte Karte dieser Sorte noch (aktiv im Fächer, Anzeige am Brett)?
 * Beispiel: Gefahrenradar vor 2 eigenen Zügen gespielt → ja; Abzählen → bis zum Ende ja; Waage
 * nach dem dritten Einsatz → nein. Nach dem Ende der Partie wirkt nichts mehr.
 */
export function wirktNoch(sorte: Kartensorte, spiel: Kartenspiel | null, lage: Dauerlage): boolean {
  if (!spiel || lage.beendet) return false;
  if (sorte.wirkung.art === "schutzengel") return restWache(sorte, spiel, lage.halbzug) > 0;
  if (!sorte.dauer) return false;
  switch (sorte.dauer.art) {
    case "zuege":
      return restZuege(sorte, spiel, lage.eigeneZuege) > 0;
    case "partie":
      return true;
    case "einsaetze":
      return restEinsaetze(sorte, spiel) > 0;
  }
}

/** Die Restzahl für die Karte im Fächer, oder null, wenn die Karte nicht (mehr) wirkt. */
export function kartenrest(
  sorte: Kartensorte,
  spiel: Kartenspiel | null,
  lage: Dauerlage,
): Kartenrest | null {
  if (!spiel || !wirktNoch(sorte, spiel, lage)) return null;
  if (sorte.wirkung.art === "schutzengel")
    return {
      art: "zuege",
      rest: restWache(sorte, spiel, lage.halbzug),
      gesamt: sorte.wirkung.zuege,
    };
  if (!sorte.dauer) return null;
  switch (sorte.dauer.art) {
    case "zuege":
      return {
        art: "zuege",
        rest: restZuege(sorte, spiel, lage.eigeneZuege),
        gesamt: sorte.dauer.zuege,
      };
    case "partie":
      return { art: "partie", rest: 1, gesamt: 1 };
    case "einsaetze":
      return {
        art: "einsaetze",
        rest: restEinsaetze(sorte, spiel),
        gesamt: gesamtEinsaetze(sorte),
      };
  }
}

/**
 * Darf der Spieler die aktive Karte jetzt (noch einmal) einsetzen? Nur Karten mit Einsätzen, mit
 * Rest für das Werkzeug, Spieler am Zug, die Engine denkt nicht, und nicht zweimal dasselbe
 * Werkzeug in derselben Stellung (es zeigte dasselbe noch einmal).
 * Beispiel: Waage im Halbzug 12 eingesetzt, wieder Halbzug 12 → nein; nach dem nächsten Zug → ja.
 */
export function einsatzMoeglich(
  sorte: Kartensorte,
  spiel: Kartenspiel | null,
  lage: Dauerlage & { readonly leserAmZug: boolean; readonly engineDenkt: boolean },
  werkzeug?: string,
): boolean {
  if (!spiel || sorte.dauer?.art !== "einsaetze" || lage.beendet) return false;
  if (!lage.leserAmZug || lage.engineDenkt) return false;
  if (restEinsaetze(sorte, spiel, werkzeug) === 0) return false;
  return !einsaetzeVon(sorte, spiel).some(
    (e) => e.halbzug === lage.halbzug && (werkzeug === undefined || e.werkzeug === werkzeug),
  );
}

/** Wirkungen, die einmalig etwas am Brett oder als Satz zeigen (anbindung/kartenwirken.ts). */
const EINMALIG_ZEIGEND: ReadonlySet<string> = new Set([
  "fluestern",
  "werkzeug",
  "drohung",
  "waage",
]);

/**
 * Die Karte, deren einmalige Anzeige zur jetzigen Stellung gehört: in diesem Halbzug gespielt oder
 * eingesetzt. Warum: Nach dem Neuladen war die Anzeige weg, der Einsatz aber verbraucht
 * (Kartenprobe 25.12.2026); die Leiste rechnet sie damit neu. Karten mit Dauer in Zügen oder für
 * die ganze Partie rechnet useKartendauer.ts ohnehin.
 * Beispiel: Opposition im Halbzug 40 eingesetzt, neu geladen in Halbzug 40 → Endspielfibel mit
 * „k8-opposition“; in Halbzug 42 → null.
 */
export function offeneAnzeige(
  karten: Partiekarten,
  sorten: readonly Kartensorte[],
  halbzug: number,
): { readonly sorte: Kartensorte; readonly werkzeug?: string } | null {
  for (const spiel of [...karten.gespielt].reverse()) {
    const sorte = sorten.find((s) => s.kennung === spiel.kennung);
    if (!sorte || !EINMALIG_ZEIGEND.has(sorte.wirkung.art)) continue;
    if (sorte.dauer && sorte.dauer.art !== "einsaetze") continue;
    const letzter = einsaetzeVon(sorte, spiel).at(-1);
    if (letzter?.halbzug !== halbzug) continue;
    return { sorte, ...(letzter.werkzeug ? { werkzeug: letzter.werkzeug } : {}) };
  }
  return null;
}

/** Ändert das zuletzt gespielte Kartenspiel einer Sorte im Spielstand. */
function mitLetztemSpiel(
  stand: Abenteuerstand,
  kennung: string,
  aendern: (spiel: Kartenspiel) => Kartenspiel,
): Abenteuerstand {
  const karten = stand.partiekarten;
  if (!karten) return stand;
  const index = karten.gespielt.map((k) => k.kennung).lastIndexOf(kennung);
  if (index < 0) return stand;
  const gespielt = karten.gespielt.map((k, i) => (i === index ? aendern(k) : k));
  return { ...stand, partiekarten: { ...karten, gespielt } };
}

/**
 * Verbucht einen weiteren Einsatz der aktiven Karte (nicht das Ausspielen: das verbucht
 * mitGespielterKarte in regeln/karten.ts samt erstem Einsatz). Kostet keine Karte aus dem Besitz.
 * Beispiel: Endspielfibel, Opposition im Halbzug 40 → einsaetze + { halbzug: 40, werkzeug }.
 */
export function mitEinsatz(
  stand: Abenteuerstand,
  kennung: string,
  halbzug: number,
  werkzeug?: string,
): Abenteuerstand {
  return mitLetztemSpiel(stand, kennung, (spiel) => ({
    ...spiel,
    einsaetze: [
      ...(spiel.einsaetze ?? [{ halbzug: spiel.halbzug }]),
      { halbzug, ...(werkzeug ? { werkzeug } : {}) },
    ],
  }));
}

/** Schaltet die Anzeige einer Karte mit Schalter aus oder wieder ein (Röntgenblick, Warnsignale,
 * Fingerzeig, Gefahrenradar, Abzählen). */
export function mitUmgeschalteterAnzeige(stand: Abenteuerstand, kennung: string): Abenteuerstand {
  return mitLetztemSpiel(stand, kennung, (spiel) => {
    if (spiel.aus === true) {
      const an: Kartenspiel = { ...spiel };
      delete (an as { aus?: boolean }).aus;
      return an;
    }
    return { ...spiel, aus: true };
  });
}

/**
 * Was beim Ausspielen einer Karte mit Dauer ins Kartenspiel kommt: eigene Züge (Dauer in Zügen)
 * oder der erste Einsatz (mit gewähltem Werkzeug). Leer für Karten ohne Dauer.
 */
export function beimAusspielen(
  sorte: Kartensorte,
  lage: { readonly eigeneZuege: number; readonly halbzug: number },
  werkzeug?: string,
): Pick<Kartenspiel, "eigeneZuege" | "einsaetze"> {
  switch (sorte.dauer?.art) {
    case "zuege":
      return { eigeneZuege: lage.eigeneZuege };
    case "einsaetze":
      return { einsaetze: [{ halbzug: lage.halbzug, ...(werkzeug ? { werkzeug } : {}) }] };
    default:
      return {};
  }
}
