/**
 * Lehrpartie an den echten Dialogen (Wunsch des Autors, 27.12.2026): Beim ersten Mal je Variante schont
 * die Figur den Leser. Geprüft wird jede Variantenbegegnung, deutsch und englisch: Das Angebot kommt vor
 * der ersten Partie, danach nie wieder, alte Spielstände (lehre…Offen fehlt) bekommen keines, und nach
 * der Lehrpartie hat jeder Ausgang einen Satz und den Weg zur richtigen Partie.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "./geschichte";

const INHALTE = "../../../../inhalte/abenteuer/";
const lies = (pfad: string) => readFileSync(new URL(INHALTE + pfad, import.meta.url), "utf8");
interface Begegnung {
  readonly kennung: string;
  readonly variante?: string;
  readonly danach?: string;
}
const BEGEGNUNGEN = (JSON.parse(lies("begegnungen.json")) as { begegnungen: readonly Begegnung[] })
  .begegnungen;
const VARIANTEN = BEGEGNUNGEN.filter((b) => b.variante).map((b) => b.kennung);
/** Mabels zweites und drittes Set folgen immer auf das erste: Dort gibt es kein erstes Mal mehr. */
const NIE_ZUERST = ["portDelacroix.schach960Set2", "portDelacroix.schach960Set3"];
/** Alle Begegnungen am Varianten-Tisch gehen über einen Knoten mit der Kennung als Angabe. */
const TISCH = /-> lehre_tisch\("([^"]+)", (lehre\w+Offen)\)/g;

interface Angebot {
  readonly datei: string;
  readonly knoten: string;
  readonly kennung: string;
  readonly merker: string;
}

/** Die Angebote einer Datei: Knoten `lehre_<figur>` mit Begegnung und Merker. */
function angebote(datei: string, text: string): Angebot[] {
  const einzeln = [
    ...text.matchAll(
      /=== (lehre_\w+) ===\n[^=]*?~ (lehre\w+Offen) = false\n(?: {4}~ \w+ = true\n)?\s*~ beginneLehrpartie\("([^"]+)"\)/g,
    ),
  ].map((m) => ({ datei, knoten: m[1] ?? "", merker: m[2] ?? "", kennung: m[3] ?? "" }));
  const tisch = [...text.matchAll(TISCH)].map((m) => ({
    datei,
    knoten: "",
    kennung: m[1] ?? "",
    merker: m[2] ?? "",
  }));
  return [...einzeln, ...tisch];
}

const DATEIEN = [
  "bayou",
  "cedar-creek-aussen",
  "cedar-creek-bibliothek",
  "crossroads-raststaette",
  "desert-springs-garage",
  "hochebene",
  "hochebene-steintisch",
  "ironwood-kantine",
  "maple-falls-park",
  "pinewood-camp-aussen",
  "port-delacroix-musikhaus",
  "silicon-bay-akademie",
  "summit-city-aussen",
  "summit-city-drachentisch",
  "weg-crossroads-pinewood",
  "weg-crossroads-pinewood-blindabend",
  "weg-desert-summit",
  "weg-ghost-capital",
  "weg-maple-cedar",
  "weg-pinewood-ghost",
  "weg-summit-crossroads",
];

const quellen = new Map<string, string>();
function geschichte(
  sprache: string,
  datei: string,
  variablen: Dialogvariablen,
  rufe: string[],
): Geschichte {
  const pfad = `dialoge/${sprache}/${datei}.ink`;
  let quelle = quellen.get(pfad);
  if (!quelle) {
    quelle = new Compiler(lies(pfad), new CompilerOptions(null, [], true)).Compile().ToJson() ?? "";
    quellen.set(pfad, quelle);
  }
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
    get: (_, name) => (wert: unknown) => void rufe.push(`${String(name)}:${String(wert)}`),
  });
  return new Geschichte(quelle, wirkungen, variablen, "Kim");
}

/** Spielt bis zur Wahl oder zum Ende: gesagte Zeilen und Wahlen. */
function bisWahl(g: Geschichte): { zeilen: string[]; wahlen: readonly string[] } {
  const zeilen: string[] = [];
  for (;;) {
    const s = g.weiter();
    if (s.art === "zeile") zeilen.push(s.zeile.text);
    else return { zeilen, wahlen: s.art === "wahl" ? s.wahlen : [] };
  }
}

const ALLE = DATEIEN.flatMap((d) => angebote(d, lies(`dialoge/de/${d}.ink`)));

it("jede Variantenbegegnung hat ein Angebot, deutsch und englisch gleich", () => {
  const mit = new Set(ALLE.map((a) => a.kennung));
  expect(VARIANTEN.filter((k) => !mit.has(k) && !NIE_ZUERST.includes(k))).toEqual([]);
  const en = DATEIEN.flatMap((d) => angebote(d, lies(`dialoge/en/${d}.ink`)));
  expect(en).toEqual(ALLE);
});

const EINZELN = ALLE.filter((a) => a.knoten !== "").map((a) => [a.datei, a.knoten, a] as const);

describe.each(EINZELN)("%s.%s", (_datei, _knoten, a) => {
  it.each(["de", "en"])("Lehrpartie oder gleich richtig, danach kein Angebot mehr (%s)", (s) => {
    for (const [wahl, ruf] of [
      [0, "beginneLehrpartie"],
      [1, "beginnePartie"],
    ] as const) {
      const rufe: string[] = [];
      const g = geschichte(s, a.datei, { [a.merker]: true }, rufe);
      g.starte(a.knoten);
      const { zeilen, wahlen } = bisWahl(g);
      expect(zeilen).toHaveLength(1);
      expect(wahlen).toHaveLength(2);
      g.waehle(wahl);
      bisWahl(g);
      expect(rufe).toContain(`${ruf}:${a.kennung}`);
      expect(g.variablen()[a.merker]).toBe(false);
    }
  });
});

const NACHHER = DATEIEN.flatMap((datei) =>
  [...lies(`dialoge/de/${datei}.ink`).matchAll(/=== (lehre_\w+_danach) ===/g)].map(
    (m) => [datei, m[1] ?? ""] as const,
  ),
);

describe.each(NACHHER)("%s.%s", (datei, knoten) => {
  it.each(["de", "en"])("je Ausgang ein Satz und der Weg zur richtigen Partie (%s)", (s) => {
    const saetze = new Set<string>();
    for (const ausgang of ["sieg", "remis", "niederlage"]) {
      const rufe: string[] = [];
      const alles = { lehrpartieGespielt: true, lehrpartieAusgang: ausgang };
      const g = geschichte(s, datei, { ...alles, varianteAtomschachGelernt: true }, rufe);
      g.starte(knoten);
      const { zeilen, wahlen } = bisWahl(g);
      saetze.add(zeilen[0] ?? "");
      expect(wahlen).toHaveLength(2);
      g.waehle(0);
      const weiter = bisWahl(g);
      // Am Varianten-Tisch führt „Jetzt richtig“ zurück zur Auswahl der Varianten.
      if (knoten === "lehre_tisch_danach") expect(weiter.wahlen.length).toBeGreaterThan(1);
      else expect(rufe.some((r) => r.startsWith("beginnePartie:"))).toBe(true);
    }
    expect(saetze.size).toBe(3);
  });
});

// App-Chat, 27.12.2026: Ohne diese Abfrage sagte Earl nach einem Sieg des Lesers „Mein König war schneller“,
// weil die Lehrpartie `ausgang…` nicht setzt. Ohne `danach` öffnet die App den Dialog, der sie begann.
const OHNE_DANACH: Readonly<Record<string, string>> = {
  "wegCrossroadsPinewood.blindschach": "weg-crossroads-pinewood.greta",
};

it.each([...new Set(ALLE.map((a) => a.kennung))])(
  "%s: der Knoten nach der Partie erkennt die Lehrpartie",
  (kennung) => {
    const danach = BEGEGNUNGEN.find((b) => b.kennung === kennung)?.danach ?? OHNE_DANACH[kennung];
    const [datei = "", knoten = ""] = (danach ?? "").split(".");
    for (const sprache of ["de", "en"]) {
      const v = {
        amplatz: true,
        gretaLehre: true,
        lehrpartieGespielt: true,
        tischPartie: "drache",
      };
      const erste = (start: string) => {
        const g = geschichte(sprache, datei, { ...v, lehrpartieAusgang: "sieg" }, []);
        g.starte(start);
        return bisWahl(g).zeilen[0] ?? "";
      };
      const lehre = NACHHER.filter(([d]) => d === datei).map(([, k]) => erste(k));
      expect(lehre).toContain(erste(knoten));
    }
  },
);

// Verifizierer und App-Chat, 27.12.2026 (N119, N120): Aufgeben und Abbrechen.
describe.each(NACHHER)("%s.%s nach Aufgabe und Abbruch", (datei, knoten) => {
  it.each(["de", "en"])(
    "eigener Satz nach der Aufgabe, nach dem Abbruch kommt das Angebot wieder (%s)",
    (s) => {
      const satz = (ende: string) => {
        const v = {
          lehrpartieGespielt: true,
          lehrpartieAusgang: "niederlage",
          lehrpartieEnde: ende,
        };
        const g = geschichte(s, datei, v, []);
        g.starte(knoten);
        return bisWahl(g).zeilen[0] ?? "";
      };
      expect(satz("aufgabe")).not.toBe(satz("matt"));
      const ab = {
        lehrpartieGespielt: true,
        lehrpartieAusgang: "abgebrochen",
        tischPartie: "drache",
      };
      const g = geschichte(s, datei, ab, []);
      g.starte(knoten);
      expect(bisWahl(g).wahlen).toEqual([]);
      const offen = Object.entries(g.variablen()).filter(
        ([k, w]) => /^lehre\w+Offen$/.test(k) && w,
      );
      expect(offen).toHaveLength(1);
    },
  );
});

it("Varianten-Tisch: Wer eine Partie verlässt und aufgibt, beginnt von vorn", () => {
  for (const tischPartie of ["atomschach", "blindschach"]) {
    const v = { varianteAtomschachGelernt: true, tischPartie };
    const g = geschichte("de", "crossroads-raststaette", v, []);
    g.starte("varianten_tisch");
    expect(bisWahl(g).zeilen.join(" ")).toMatch(/Was du schon kennst/);
    expect(g.variablen()["tischPartie"]).toBe("");
  }
});

it("Varianten-Tisch: Nach der blinden Lehrpartie öffnet sich der Tisch und erkennt sie", () => {
  const v = { lehrpartieGespielt: true, lehrpartieAusgang: "sieg", tischPartie: "blindschach" };
  const g = geschichte("de", "crossroads-raststaette", v, []);
  g.starte("varianten_tisch");
  expect(bisWahl(g).zeilen[0]).toMatch(/neue Regeln beißen nicht/);
});

// N122 (27.12.2026): Ein Abbruch schreibt keinen Ausgang; der Tisch sprach dann über die Partie davor.
it("Varianten-Tisch: blind gespielt, noch einmal begonnen und verlassen: Er beginnt von vorn", () => {
  const davor: Dialogvariablen[] = [
    { ausgangWegCrossroadsPinewoodBlindschach: "sieg" },
    { lehrpartieGespielt: true, lehrpartieAusgang: "niederlage", lehrpartieEnde: "aufgabe" },
  ];
  for (const sprache of ["de", "en"] as const)
    for (const alt of davor) {
      const v = {
        varianteBlindschachGelernt: true,
        partienWegCrossroadsPinewoodBlindschach: 1,
        ...alt,
      };
      const start = geschichte(sprache, "crossroads-raststaette", v, []);
      start.starte("tisch_wahl");
      start.waehle(bisWahl(start).wahlen.findIndex((w) => /Blindschach|Blindfold/.test(w)));
      bisWahl(start);
      const danach = (mehr: Dialogvariablen) => {
        const g = geschichte(
          sprache,
          "crossroads-raststaette",
          { ...start.variablen(), ...mehr },
          [],
        );
        g.starte("varianten_tisch");
        return bisWahl(g).zeilen.join(" ");
      };
      const vonVorn = /Was du schon kennst|you already know/;
      expect(danach({})).toMatch(vonVorn);
      const gespielt = {
        partienWegCrossroadsPinewoodBlindschach: 2,
        ausgangWegCrossroadsPinewoodBlindschach: "sieg",
      };
      expect(danach(gespielt)).not.toMatch(vonVorn);
    }
});

it("Varianten-Tisch: beim ersten Mal das Angebot, mit altem Spielstand gleich die Partie", () => {
  const partie = (offen: Dialogvariablen) => {
    const rufe: string[] = [];
    const g = geschichte(
      "de",
      "crossroads-raststaette",
      { varianteAtomschachGelernt: true, ...offen },
      rufe,
    );
    g.starte("tisch_wahl");
    g.waehle(bisWahl(g).wahlen.findIndex((w) => w.includes("Atomschach")));
    const { wahlen } = bisWahl(g);
    if (wahlen.length > 0) g.waehle(0);
    bisWahl(g);
    return { rufe, offen: g.variablen()["lehreAtomschachOffen"] };
  };
  const neu = partie({ lehreAtomschachOffen: true });
  expect(neu.rufe).toEqual(["beginneLehrpartie:crossroads.atomschach"]);
  expect(neu.offen).toBe(false);
  expect(partie({}).rufe).toEqual(["beginnePartie:crossroads.atomschach"]);
});

it("noch einmal erklären lassen öffnet das Angebot nicht wieder", () => {
  const g = geschichte("de", "silicon-bay-akademie", { varianteAtomschachGelernt: true }, []);
  g.starte("theo_atomschach");
  bisWahl(g);
  expect(g.variablen()["lehreAtomschachOffen"]).not.toBe(true);
});
