/**
 * Kleiner Markdown-Leser für das Wiki des Dashboards: Blöcke und Hervorhebungen als Daten, die
 * Markdown.tsx als React-Elemente zeigt (nie als HTML-Text, also ohne Einschleusen von Code).
 *
 * Rolle im Gesamtbild: Paket D (Wiki). Die Seiten sind die Markdown-Dateien aus docs/ und
 * CLAUDE.md; gebraucht werden nur Überschriften, Absätze, Listen (auch Aufgabenpunkte),
 * Codeblöcke, Tabellen, Fett, Code im Text und Links. Eine Bibliothek wäre mehr, als nötig ist.
 * Seit 20.12.2026 (Wunsch des Autors: das Wiki allein verstehen) dazu interne Links „wiki:PFAD“
 * (pipeline/wiki_aufbereiten.py schreibt relative Links so um), Sprungmarken an Überschriften,
 * ein Inhaltsverzeichnis und die Sprache eines Codeblocks (für Diagramme aus „```mermaid“).
 * Abhängigkeiten: keine.
 */

export type Inline =
  | { readonly art: "text"; readonly text: string }
  | { readonly art: "fett"; readonly text: string }
  | { readonly art: "code"; readonly text: string }
  | { readonly art: "link"; readonly text: string; readonly ziel: string }
  | { readonly art: "wiki"; readonly text: string; readonly pfad: string; readonly marke: string };

export type Block =
  | {
      readonly art: "ueberschrift";
      readonly ebene: number;
      readonly text: string;
      readonly marke: string;
    }
  | { readonly art: "absatz"; readonly text: string }
  | { readonly art: "liste"; readonly geordnet: boolean; readonly punkte: readonly string[] }
  | { readonly art: "code"; readonly text: string; readonly sprache: string }
  | {
      readonly art: "tabelle";
      readonly zeilen: readonly (readonly string[])[];
      /** Erste Zeile ist die Kopfzeile (es gab eine Trennzeile „|---|“). */
      readonly kopf: boolean;
    }
  | { readonly art: "zitat"; readonly text: string };

const UEBERSCHRIFT = /^(#{1,6})\s+(.*)$/;
const LISTENPUNKT = /^\s*(?:[-*]|\d+\.)\s+(.*)$/;
/** Ein nummerierter Punkt („1. …“): Die Liste wird geordnet gezeigt (Selbstprüfung N1040). */
const NUMMERNPUNKT = /^\s*\d+\.\s/;
const TABELLENTRENNER = /^\s*\|?\s*:?-{3,}/;

/** Zeilen einer Tabelle in Zellen; die Trennzeile („|---|---|“) fällt weg. */
function tabellenzeilen(zeilen: readonly string[]): string[][] {
  return zeilen
    .filter((z) => !TABELLENTRENNER.test(z))
    .map((z) =>
      z
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((zelle) => zelle.trim()),
    );
}

/** Sammelt Zeilen ab `i`, solange `passt` gilt; liefert sie und die nächste Stelle. */
function sammle(zeilen: readonly string[], i: number, passt: (z: string) => boolean) {
  const gesammelt: string[] = [];
  let j = i;
  while (j < zeilen.length && passt(zeilen[j] ?? "")) gesammelt.push(zeilen[j++] ?? "");
  return { gesammelt, weiter: j };
}

/**
 * Markdown in Blöcke. Eingerückte Folgezeilen gehören zum Listenpunkt davor (wie in
 * AUFGABEN_AUTOR.md). Beispiel: "# Titel\n\nText\n- a\n- b" → Überschrift, Absatz, Liste [a, b].
 */
export function bloecke(markdown: string): Block[] {
  const zeilen = markdown.replace(/\r/g, "").split("\n");
  const aus: Block[] = [];
  let i = 0;
  while (i < zeilen.length) {
    const zeile = zeilen[i] ?? "";
    const kopf = UEBERSCHRIFT.exec(zeile);
    if (zeile.trim() === "") {
      i++;
    } else if (zeile.startsWith("```")) {
      const { gesammelt, weiter } = sammle(zeilen, i + 1, (z) => !z.startsWith("```"));
      aus.push({ art: "code", text: gesammelt.join("\n"), sprache: zeile.slice(3).trim() });
      i = weiter + 1;
    } else if (kopf) {
      const text = kopf[2] ?? "";
      aus.push({ art: "ueberschrift", ebene: kopf[1]?.length ?? 1, text, marke: marke(text) });
      i++;
    } else if (zeile.trimStart().startsWith("|")) {
      const { gesammelt, weiter } = sammle(zeilen, i, (z) => z.trimStart().startsWith("|"));
      aus.push({
        art: "tabelle",
        zeilen: tabellenzeilen(gesammelt),
        kopf: gesammelt.some((z) => TABELLENTRENNER.test(z)),
      });
      i = weiter;
    } else if (zeile.startsWith(">")) {
      const { gesammelt, weiter } = sammle(zeilen, i, (z) => z.startsWith(">"));
      aus.push({ art: "zitat", text: gesammelt.map((z) => z.replace(/^>\s?/, "")).join(" ") });
      i = weiter;
    } else if (LISTENPUNKT.test(zeile)) {
      i = liste(zeilen, i, aus);
    } else {
      const { gesammelt, weiter } = sammle(
        zeilen,
        i,
        (z) =>
          z.trim() !== "" && !UEBERSCHRIFT.test(z) && !LISTENPUNKT.test(z) && !z.startsWith("```"),
      );
      aus.push({ art: "absatz", text: gesammelt.map((z) => z.trim()).join(" ") });
      i = weiter;
    }
  }
  return aus;
}

/** Liest eine Liste ab Zeile `i` in `aus`; liefert die nächste Zeile danach. */
function liste(zeilen: readonly string[], i: number, aus: Block[]): number {
  const punkte: string[] = [];
  let j = i;
  while (j < zeilen.length) {
    const zeile = zeilen[j] ?? "";
    const punkt = LISTENPUNKT.exec(zeile);
    if (punkt && !/^\s{4,}/.test(zeile)) {
      punkte.push(punkt[1] ?? "");
    } else if (zeile.trim() !== "" && /^\s+/.test(zeile) && punkte.length > 0) {
      punkte[punkte.length - 1] = `${punkte[punkte.length - 1]} ${zeile.trim()}`;
    } else {
      break;
    }
    j++;
  }
  aus.push({ art: "liste", geordnet: NUMMERNPUNKT.test(zeilen[i] ?? ""), punkte });
  return j;
}

/** Ein Link: extern (http, https), intern („wiki:PFAD#marke“) oder sonst nur Text. */
function linkteil(text: string, ziel: string): Inline {
  if (/^https?:\/\//.test(ziel)) return { art: "link", text, ziel };
  if (ziel.startsWith("wiki:")) {
    const [pfad = "", marke = ""] = ziel.slice("wiki:".length).split("#");
    return { art: "wiki", text, pfad, marke };
  }
  return { art: "text", text };
}

const UMLAUTE: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss" };
/** Längste Sprungmarke (wie kennung in pipeline/wiki.py). */
const LAENGSTE_MARKE = 80;

/**
 * Sprungmarke einer Überschrift, gleich gebildet wie `kennung` in pipeline/wiki.py (die Pipeline
 * setzt sie in umgeschriebene Links). Beispiel: „Größe ändern (`x`)“ → „groesse-aendern-x“.
 */
export function marke(text: string): string {
  return text
    .toLowerCase()
    .replace(/[äöüß]/g, (z) => UMLAUTE[z] ?? z)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LAENGSTE_MARKE);
}

/** Ab so vielen Überschriften bekommt eine Seite ein Inhaltsverzeichnis. */
export const MINDESTENS_FUER_VERZEICHNIS = 3;

/**
 * Inhaltsverzeichnis einer Seite: Überschriften der Ebenen 2 und 3, nur ab drei Stück.
 * Beispiel: drei „##“-Überschriften → drei Einträge mit Text und Sprungmarke.
 */
export function inhaltsverzeichnis(
  alle: readonly Block[],
): { ebene: number; text: string; marke: string }[] {
  const eintraege = alle.flatMap((b) =>
    b.art === "ueberschrift" && b.ebene >= 2 && b.ebene <= 3
      ? [{ ebene: b.ebene, text: b.text, marke: b.marke }]
      : [],
  );
  return eintraege.length >= MINDESTENS_FUER_VERZEICHNIS ? eintraege : [];
}

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/**
 * Hervorhebungen in einer Zeile. Beispiel: "Siehe **Regel 1** in `CLAUDE.md`" → Text, Fett,
 * Text, Code. Links werden nur mit http(s) oder als Pfad übernommen, sonst bleibt der Text.
 */
export function inline(text: string): Inline[] {
  const aus: Inline[] = [];
  let rest = 0;
  for (const treffer of text.matchAll(INLINE)) {
    const stelle = treffer.index ?? 0;
    if (stelle > rest) aus.push({ art: "text", text: text.slice(rest, stelle) });
    const teil = treffer[0];
    if (teil.startsWith("`")) aus.push({ art: "code", text: teil.slice(1, -1) });
    else if (teil.startsWith("**")) aus.push({ art: "fett", text: teil.slice(2, -2) });
    else {
      const [, beschriftung = "", ziel = ""] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(teil) ?? [];
      aus.push(linkteil(beschriftung, ziel));
    }
    rest = stelle + teil.length;
  }
  if (rest < text.length) aus.push({ art: "text", text: text.slice(rest) });
  return aus;
}

/**
 * Ein Seitentitel ohne Markdown-Zeichen: Code im Titel steht ohne Backticks (Selbstprüfung N1040:
 * „Die Ordner der App (`app/src/`)“ zeigte die Backticks roh).
 * Beispiel: "Die Ordner der App (`app/src/`)" → "Die Ordner der App (app/src/)".
 */
export function seitentitel(titel: string): string {
  return titel.replaceAll("`", "").trim();
}

/**
 * Die Blöcke einer Seite ohne die erste Überschrift, wenn sie den Seitentitel wiederholt (die Seite
 * zeigt ihn schon als h2). Beispiel: Titel „Zahlen“, Text "# Zahlen\n\nText" → nur der Absatz.
 */
export function seitenbloecke(markdown: string, titel: string | null): Block[] {
  const alle = bloecke(markdown);
  const erste = alle[0];
  const doppelt =
    titel !== null &&
    erste?.art === "ueberschrift" &&
    seitentitel(erste.text) === seitentitel(titel);
  return doppelt ? alle.slice(1) : alle;
}
