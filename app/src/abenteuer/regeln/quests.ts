/**
 * Quest-Auswertung: Ereignisse der Welt gegen die Questdaten halten und den Spielstand
 * fortschreiben (Schritt 8c; Daten nach schemas/abenteuer-quests.schema.json).
 *
 * Rolle im Gesamtbild: Die Oberwelt meldet, was passiert (ein Dialogknoten wurde erreicht, eine
 * Begegnung endete, eine Aufgabenrunde wurde bestanden, eine Karte oder ein Auslöser wurde
 * betreten). Diese reine Funktion entscheidet, welche Quests dadurch beginnen oder einen Schritt
 * weiterkommen, und sammelt die Wirkungen (Karte, Steckbrief, Zustand, Szene, Fragment), die
 * die Oberwelt dann anwendet. Keine Oberfläche, keine Abhängigkeit vom Speicher.
 * Abhängigkeiten: daten/laden.ts (Typen der Questdaten), schnittstelle/spielstand.ts.
 * Beispiel: Ereignis „dialog maple-falls-dachboden.ambrose_erwacht“ → Quest „mapleFalls.dasBrett“
 * geht von Schritt 1 auf 2, Wirkungen: Szene „akt1.ambroseErwacht“, Karte „fingerzeig“.
 */
import type { Questdaten } from "../daten/laden";
import { erfuellt } from "./bedingung";
import type { Abenteuerstand, Figurenstand, Queststand } from "../schnittstelle/spielstand";

type Schritt = Questdaten["schritte"][number];
export type Questereignis = Questdaten["start"];
export type Questwirkung = NonNullable<Schritt["wirkungen"]>[number];

/** Ergebnis der Auswertung: neuer Stand, gesammelte Wirkungen, was sich änderte (für Meldungen). */
export interface Questergebnis {
  readonly stand: Abenteuerstand;
  readonly wirkungen: readonly Questwirkung[];
  readonly begonnen: readonly string[];
  readonly erledigt: readonly string[];
  readonly fortgeschritten: readonly string[];
}

/** Passt ein Ereignis der Welt zu dem Ereignis, auf das ein Schritt oder Start wartet? */
export function passtEreignis(erwartet: Questereignis, ereignis: Questereignis): boolean {
  if (erwartet.art !== ereignis.art) return false;
  switch (erwartet.art) {
    case "dialog":
      return ereignis.art === "dialog" && erwartet.knoten === ereignis.knoten;
    case "aufgaben":
      return ereignis.art === "aufgaben" && erwartet.runde === ereignis.runde;
    case "partie":
      return (
        ereignis.art === "partie" &&
        erwartet.begegnung === ereignis.begegnung &&
        ereignis.ausgang.some((a) => erwartet.ausgang.includes(a))
      );
    case "ort":
      return (
        ereignis.art === "ort" &&
        erwartet.karte === ereignis.karte &&
        (erwartet.ausloeser === undefined || erwartet.ausloeser === ereignis.ausloeser)
      );
  }
}

/**
 * Ist das Ereignis eines Schritts schon früher eingetreten? Für Runden und Partien, deren Ergebnis
 * der Spielstand festhält (stand.runden, Dialogvariable `ausgang<Begegnung>`), und für Dialogschritte
 * mit `variable`, sobald diese Dialogvariable wahr ist.
 * Warum (Auftrag „Quests verfehlen“, 20.11.2026): Quests laufen streng der Reihe nach. Wer in
 * Riverton zuerst Tamsins Aufgabenreihe löst und dann erst Slick anspricht (Schritt 3 von
 * „riverton.parkclub“), hätte Schritt 4 (die Reihe) für immer verpasst: Tamsin bietet sie danach
 * nicht mehr an. Jetzt zählt der Schritt, sobald die Quest bei ihm ankommt.
 * Beispiel: Runde riverton.reiheTamsin bestanden → Schritt „aufgaben riverton.reiheTamsin“ ist erfüllt.
 */
export function schonEingetreten(erwartet: Questereignis, stand: Abenteuerstand): boolean {
  // Dialogschritt mit Variable (Nachspiel S5, 8.12.2026): Der Epilog lief über Lily, ohne den
  // Knoten `epilog` zu betreten; `epilogGesehen` erfüllt den Schritt trotzdem.
  if (erwartet.art === "dialog") {
    return erwartet.variable !== undefined && stand.dialogvariablen[erwartet.variable] === true;
  }
  if (erwartet.art === "aufgaben") {
    return stand.runden.some((r) => r.kennung === erwartet.runde && r.bestanden);
  }
  if (erwartet.art === "partie") {
    const name = erwartet.begegnung
      .split(".")
      .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
      .join("");
    const ausgang = stand.dialogvariablen[`ausgang${name}`];
    return typeof ausgang === "string" && erwartet.ausgang.some((a) => a === ausgang);
  }
  return false;
}

/**
 * Rückt einen Queststand über alle Schritte vor, deren Ereignis schon eingetreten ist (außer dem
 * gerade gemeldeten: Eine Quest, die dasselbe Ereignis zweimal will, braucht es zweimal).
 * Ausgabe: neuer Stand der Quest und die Wirkungen der übersprungenen Schritte.
 */
function holeEingetreteneNach(
  quest: Questdaten,
  qs: Queststand,
  stand: Abenteuerstand,
  ereignis: Questereignis,
  iso: string,
): { readonly qs: Queststand; readonly wirkungen: readonly Questwirkung[] } {
  let jetzt = qs;
  const wirkungen: Questwirkung[] = [];
  for (let schritt = quest.schritte[jetzt.schritt]; schritt && !jetzt.erledigt;) {
    if (passtEreignis(schritt.ereignis, ereignis) || !schonEingetreten(schritt.ereignis, stand))
      break;
    wirkungen.push(...(schritt.wirkungen ?? []));
    const fertig = jetzt.schritt + 1 >= quest.schritte.length;
    jetzt = {
      ...jetzt,
      schritt: fertig ? jetzt.schritt : jetzt.schritt + 1,
      erledigt: fertig,
      erledigtAm: fertig ? iso : null,
    };
    schritt = fertig ? undefined : quest.schritte[jetzt.schritt];
  }
  return { qs: jetzt, wirkungen };
}

/** Sind alle Voraussetzungen einer Quest erledigt? */
function voraussetzungenErfuellt(quest: Questdaten, staende: readonly Queststand[]): boolean {
  return (quest.voraussetzung ?? []).every((v) =>
    staende.some((s) => s.kennung === v && s.erledigt),
  );
}

/**
 * Wertet ein Ereignis aus: Zuerst kommen laufende Quests einen Schritt weiter, dann beginnen
 * neue Quests, deren Start passt. Eine Quest, die mit demselben Ereignis beginnt und schon
 * ihren ersten Schritt erfüllt, braucht das Ereignis zweimal (so bleiben Schritte lesbar).
 * Sonderfall: Beim Betreten einer Karte rückt auch ein Dialogschritt vor, dessen `variable` schon wahr
 * ist. Warum: Wer Mr. Pruitt besuchte, bevor er die Post las, bekam die Quest „Ein Brief aus Ghost
 * Town“ mit einem Schritt, der nie mehr kam; solche Spielstände lösen sich so von selbst.
 */
export function werteEreignisAus(
  stand: Abenteuerstand,
  quests: readonly Questdaten[],
  ereignis: Questereignis,
  jetzt: Date,
): Questergebnis {
  const iso = jetzt.toISOString();
  const wirkungen: Questwirkung[] = [];
  const begonnen: string[] = [];
  const erledigt: string[] = [];
  const fortgeschritten: string[] = [];
  const staende = stand.quests.map((qs) => {
    const quest = quests.find((q) => q.kennung === qs.kennung);
    if (!quest || qs.erledigt) return qs;
    const schritt = quest.schritte[qs.schritt];
    if (!schritt) return qs;
    if (!passtEreignis(schritt.ereignis, ereignis)) {
      // Hängende Dialogschritte in alten Ständen lösen (Post nach dem Epilog, 22.12.2026).
      if (ereignis.art !== "ort" || schritt.ereignis.art !== "dialog") return qs;
      const geloest = holeEingetreteneNach(quest, qs, stand, ereignis, iso);
      if (geloest.qs === qs) return qs;
      wirkungen.push(...geloest.wirkungen);
      (geloest.qs.erledigt ? erledigt : fortgeschritten).push(qs.kennung);
      return geloest.qs;
    }
    wirkungen.push(...(schritt.wirkungen ?? []));
    const fertig = qs.schritt + 1 >= quest.schritte.length;
    const weiter = {
      ...qs,
      schritt: fertig ? qs.schritt : qs.schritt + 1,
      erledigt: fertig,
      erledigtAm: fertig ? iso : null,
    };
    const nach = holeEingetreteneNach(quest, weiter, stand, ereignis, iso);
    wirkungen.push(...nach.wirkungen);
    (nach.qs.erledigt ? erledigt : fortgeschritten).push(qs.kennung);
    return nach.qs;
  });
  for (const quest of quests) {
    const bekannt = staende.some((s) => s.kennung === quest.kennung);
    if (bekannt || !passtEreignis(quest.start, ereignis)) continue;
    if (!voraussetzungenErfuellt(quest, staende)) continue;
    const neu = {
      kennung: quest.kennung,
      schritt: 0,
      erledigt: false,
      angenommen: iso,
      erledigtAm: null,
    };
    const nach = holeEingetreteneNach(quest, neu, stand, ereignis, iso);
    wirkungen.push(...nach.wirkungen);
    staende.push(nach.qs);
    begonnen.push(quest.kennung);
    if (nach.qs.erledigt) erledigt.push(quest.kennung);
  }
  return { stand: { ...stand, quests: staende }, wirkungen, begonnen, erledigt, fortgeschritten };
}

/** Der Stand einer Figur; fehlt er, ein leerer (normal, nicht analysiert, ohne Steckbrief). */
function figurstand(stand: Abenteuerstand, kennung: string): Figurenstand {
  return (
    stand.figuren.find((f) => f.kennung === kennung) ?? {
      kennung,
      abgelenkt: null,
      analysiert: false,
      dialogvariablen: {},
    }
  );
}

/** Der Spielstand mit dieser Figur statt der alten (gleiche Kennung). */
function mitFigur(stand: Abenteuerstand, figur: Figurenstand): Abenteuerstand {
  return {
    ...stand,
    figuren: [...stand.figuren.filter((f) => f.kennung !== figur.kennung), figur],
  };
}

/** Wendet eine Wirkung auf den Spielstand an (reine Funktion; Texte löst die Oberfläche auf). */
export function wendeWirkungAn(
  stand: Abenteuerstand,
  wirkung: Questwirkung,
  jetzt: Date,
): Abenteuerstand {
  switch (wirkung.art) {
    case "karte": {
      const anzahl = wirkung.anzahl ?? 1;
      const vorhanden = stand.karten.find((k) => k.kennung === wirkung.karte);
      const karten = vorhanden
        ? stand.karten.map((k) =>
            k.kennung === wirkung.karte ? { ...k, anzahl: k.anzahl + anzahl } : k,
          )
        : [...stand.karten, { kennung: wirkung.karte, anzahl, erhalten: jetzt.toISOString() }];
      return { ...stand, karten };
    }
    case "steckbrief": {
      // Je Gegner (N2621): die Figur bekommt die Zeile, ein neuer Eintrag entsteht leer.
      const alt = figurstand(stand, wirkung.gegner);
      const zeilen = alt.steckbrief ?? [];
      if (zeilen.includes(wirkung.zeile)) return stand;
      return mitFigur(stand, { ...alt, steckbrief: [...zeilen, wirkung.zeile] });
    }
    case "zustand": {
      const alt = figurstand(stand, wirkung.gegner);
      return mitFigur(stand, {
        ...alt,
        abgelenkt:
          wirkung.faktor !== undefined
            ? { faktor: wirkung.faktor, grund: wirkung.grund ?? "" }
            : alt.abgelenkt,
        analysiert: wirkung.analysiert ?? alt.analysiert,
      });
    }
    case "muenzen":
      return { ...stand, muenzen: stand.muenzen + wirkung.anzahl };
    case "gegenstand":
      return stand.gegenstaende.includes(wirkung.gegenstand)
        ? stand
        : { ...stand, gegenstaende: [...stand.gegenstaende, wirkung.gegenstand] };
    case "gegenstandWeg":
      return { ...stand, gegenstaende: stand.gegenstaende.filter((g) => g !== wirkung.gegenstand) };
    case "szene":
      return { ...stand, handlung: { ...stand.handlung, akt: wirkung.akt, szene: wirkung.szene } };
    case "fragment": {
      const gefunden = stand.fragmente.gefunden.includes(wirkung.halbzug)
        ? stand.fragmente.gefunden
        : [...stand.fragmente.gefunden, wirkung.halbzug].sort((a, b) => a - b);
      return { ...stand, fragmente: { gefunden } };
    }
  }
}

/** Alle Wirkungen nacheinander anwenden. */
export function wendeWirkungenAn(
  stand: Abenteuerstand,
  wirkungen: readonly Questwirkung[],
  jetzt: Date,
): Abenteuerstand {
  return wirkungen.reduce((s, w) => wendeWirkungAn(s, w, jetzt), stand);
}

/**
 * Der nächste Schritt einer laufenden Quest für das Tagebuch (Textschlüssel) oder null. Gilt ein
 * Umweg mit eigenem `text`, steht dieser da, passend zum Pfeil (zielsuche.ts). Beispiel: Vor Maes
 * Einladung in Cedar Creek steht dort Mae, nicht der Clubkampf (24.12.2026).
 */
export function naechsterSchritt(
  quest: Questdaten,
  qs: Queststand,
  variablen: Readonly<Record<string, unknown>> = {},
): string | null {
  if (qs.erledigt) return null;
  const schritt = quest.schritte[qs.schritt];
  const umweg = schritt?.umwege?.find((u) => erfuellt(u.wenn, variablen));
  return umweg?.text ?? schritt?.text ?? null;
}
