/**
 * Figuren mit Bedingung (Wunsch des Haupt-Chats, 13.11.2026): Eine Figur in orte.json kann `wenn`
 * tragen und steht dann nur auf der Karte, wenn die Bedingung beim Betreten gilt. So gehen die
 * Stufen A bis D der kleinen Geschichten auf allen Karten (Tessa erst später am Flussweg), ohne
 * eigene Kartenzustände je Figur.
 *
 * Dasselbe gilt für Möbel (Wunsch des Haupt-Chats, 13.11.2026): Ein Szenenobjekt mit `wenn` trägt
 * die Bedingung als Eigenschaft `wenn` in der Tiled-Karte (pipeline/abenteuer/kartenbau.py) und
 * steht nur, wenn sie gilt; so braucht ein Zustand wie Calloways Tisch mit Brett keine Kartenkopie.
 *
 * Rolle im Gesamtbild: reine Regel für oberwelt/weltdaten.ts, wie regeln/abwesenheit.ts (Ambrose
 * im Tiefpunkt). Die Karte im Paket bleibt gleich; nur die geladene Fassung verliert das Objekt,
 * damit verschwinden Bild, Hindernis und Ansprechen zugleich.
 * Abhängigkeiten: regeln/bedingung.ts (Sprache der Bedingungen).
 */
import { erfuellt } from "./bedingung";

/** Objekt einer Tiled-Objektebene, soweit diese Regel es liest. */
interface Kartenobjekt {
  readonly name?: unknown;
  readonly type?: unknown;
  readonly properties?: readonly { readonly name?: unknown; readonly value?: unknown }[];
}

/** Die Bedingung eines Objekts: Figuren aus orte.json, Möbel aus ihrer Eigenschaft `wenn`. */
function bedingungVon(
  objekt: Kartenobjekt,
  bedingungZu: (name: string) => string | undefined,
): string | undefined {
  // Verkehrsrouten (oberwelt/verkehrsroute.ts) tragen `wenn` wie Möbel: Umzugs-LKW, Story-Strecken.
  if (objekt.type === "moebel" || objekt.type === "verkehr") {
    const wert = objekt.properties?.find((e) => e.name === "wenn")?.value;
    return typeof wert === "string" ? wert : undefined;
  }
  if (objekt.type === "figur" && typeof objekt.name === "string") return bedingungZu(objekt.name);
  return undefined;
}

/**
 * Steht das Objekt (Figur oder Möbel) auf der Karte? Ohne Bedingung immer.
 * `bedingungZu` liefert das `wenn` der Figur (oder undefined, auch für unbekannte Namen).
 * Wirft bei einer fehlerhaften Bedingung (Fehler in den Spieldaten, wie kartenfassung.ts).
 */
function steht(
  objekt: Kartenobjekt,
  bedingungZu: (name: string) => string | undefined,
  variablen: Readonly<Record<string, unknown>>,
): boolean {
  const wenn = bedingungVon(objekt, bedingungZu);
  return wenn === undefined || erfuellt(wenn, variablen);
}

/** Wert der Eigenschaft `steht` nach der Bedingung: „true“ oder leer. */
function stehtWert(wert: unknown, variablen: Readonly<Record<string, unknown>>): string {
  return typeof wert === "string" && wert !== "" && erfuellt(wert, variablen) ? "true" : "";
}

/**
 * Story-Fahrzeuge, die beim Betreten am Halt stehen (Routeneigenschaft `steht`, Wunsch S2
 * 19.12.2026): Die Bedingung wird hier ausgewertet und als „true“ oder leer an die Route gegeben
 * (oberwelt/verkehrsroute.ts liest nur „true“). Beispiel: steht = "teamAngekommen und nicht
 * endeAkt1Gesehen", beides passend → „true“: Der Schulbus wartet in der Busbucht.
 */
function mitStehendenFahrzeugen<T extends object>(
  karte: T,
  variablen: Readonly<Record<string, unknown>>,
): T {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Kartenobjekt[] }[] }).layers;
  const hatSteht = (o: Kartenobjekt) =>
    o.type === "verkehr" && (o.properties ?? []).some((e) => e.name === "steht");
  if (!ebenen?.some((e) => e.objects?.some(hatSteht))) return karte;
  const umgesetzt = ebenen.map((e) => {
    if (!e.objects) return e;
    const objects = e.objects.map((o) => {
      if (!hatSteht(o)) return o;
      const properties = (o.properties ?? []).map((p) =>
        p.name === "steht" ? { ...p, value: stehtWert(p.value, variablen) } : p,
      );
      return { ...o, properties };
    });
    return { ...e, objects };
  });
  return { ...karte, layers: umgesetzt };
}

/**
 * Die Tiled-Karte ohne die Figuren und Möbel, deren Bedingung nicht gilt; sonst unverändert.
 * Beispiel: Tessa mit `wenn: "tessaStufe >= 2"` und tessaStufe = 1 → Objekt „tessa“ fehlt;
 * Möbel mit Eigenschaft wenn = "lilyGeholfen" fehlt, solange lilyGeholfen nicht gesetzt ist.
 */
export function ohneFigurenNachBedingung<T extends object>(
  roh: T,
  bedingungZu: (name: string) => string | undefined,
  variablen: Readonly<Record<string, unknown>>,
): T {
  const karte = mitStehendenFahrzeugen(roh, variablen);
  const ebenen = (karte as { layers?: readonly { objects?: readonly Kartenobjekt[] }[] }).layers;
  if (!ebenen) return karte;
  const fehlt = ebenen.some((e) => e.objects?.some((o) => !steht(o, bedingungZu, variablen)));
  if (!fehlt) return karte;
  const gefiltert = ebenen.map((e) =>
    e.objects ? { ...e, objects: e.objects.filter((o) => steht(o, bedingungZu, variablen)) } : e,
  );
  return { ...karte, layers: gefiltert };
}

/**
 * Schlägt die Bedingung einer Figur zwischen zwei Ständen um (Befund des Autors, 26.11.2026)?
 * Warum: Die Karte filterte Figuren nur beim Betreten. Hale und {rivale} gingen nach der Partie
 * im Clubraum zur Tür (`#gehe`), blieben dort stehen und versperrten den Ausgang, obwohl ihre
 * Bedingung „nicht kenntHale“ nach dem Gespräch nicht mehr galt. Schlägt eine um, stellt die
 * Oberwelt die Karte neu auf (oberwelt/useDialogende.ts).
 * Beispiel: wenn "nadelMapleFalls > 0 und nicht kenntHale", kenntHale false → true: ja.
 */
export function bedingteFigurUmgeschlagen(
  bedingungen: readonly (string | undefined)[],
  vorher: Readonly<Record<string, unknown>>,
  nachher: Readonly<Record<string, unknown>>,
): boolean {
  return bedingungen.some(
    (wenn) => wenn !== undefined && erfuellt(wenn, vorher) !== erfuellt(wenn, nachher),
  );
}

/**
 * Die Bedingungen der Möbel einer geladenen Karte (Eigenschaft `wenn`), für den Umschlag nach einem
 * Gespräch. Warum: Spieltest Akt 4 (8.12.2026, Bündel E): Das Abzeichen im Saloon („nicht
 * abzeichenGefunden“) lag nach dem Aufheben noch da, weil nur Figuren den Neuaufbau auslösten.
 * Beispiel: Saloon mit gt10Abzeichen → ["nicht abzeichenGefunden"].
 * Sonderfall: Möbel, die beim Laden schon fehlten, stehen nicht in der Karte; ihr Erscheinen folgt
 * erst beim nächsten Betreten.
 */
export function moebelbedingungen(karte: object): string[] {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Kartenobjekt[] }[] }).layers;
  return (ebenen ?? []).flatMap((e) =>
    (e.objects ?? []).flatMap((o) => {
      const wenn = o.type === "moebel" ? bedingungVon(o, () => undefined) : undefined;
      return wenn === undefined ? [] : [wenn];
    }),
  );
}
