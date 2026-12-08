/**
 * Szenenkarten (Auftrag Spieltest P1, 7.12.2026): macht aus dem Spielprotokoll des Spieler-
 * Durchlaufs (DURCHLAUF_PROTOKOLL, tests/durchlauf/protokoll.ts) je Szene eine Karte als Markdown
 * mit 2 bis 3 Fotos, den Zeilen, den Anwesenden und den letzten drei Szenen in einem Satz.
 *
 * Warum: Rechenzeit ist billig, Modellzeit nicht. Ein Modell (Stufe 3 des Spieltests, docs/spiel/
 * MENSCHLICHES_AUGE.md) sieht nur diese Karten an und prüft sie mit der Prüfliste dort. Eine Szene
 * ist ein Gespräch (Zeilen ohne lange Pause, auf einer Karte) oder ein Abschnitt zwischen zwei
 * Kartenwechseln; Partien trennen Szenen.
 * Aufruf (im Ordner app/):
 *   node skripte/szenenkarten.mjs PROTOKOLLORDNER ZIELORDNER [--akt N]
 * PROTOKOLLORDNER enthält ereignisse.jsonl und fotos/; im ZIELORDNER liegen index.md,
 * szene-NNN.md und die gewählten Fotos (fotos/). Fotos enthalten Paketbilder: Ziel nur lokal oder
 * im privaten Repository, nie im öffentlichen.
 * Die Fotos werden auf FOTOBREITE Bildpunkte verkleinert (Wunsch des Spiel-Chats 7.12.2026: spart
 * Bildtoken beim Modell), mit sharp aus den Abhängigkeiten der App.
 * Abhängigkeiten: Node (Dateien), sharp.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Pause zwischen zwei Zeilen, ab der ein neues Gespräch beginnt (ms). */
export const GESPRAECHSPAUSE_MS = 15_000;
/** So viele Fotos zeigt eine Karte mindestens (wenn die Szene so viele Zeilen hat). */
export const FOTOS_JE_KARTE = 3;
/** Je so viele Zeilen ein Foto mehr (lange Szenen: der Wendepunkt fehlte, Lauf Akt 3). */
const ZEILEN_JE_FOTO = 12;
/** Höchstens so viele Fotos je Karte. */
export const FOTOS_HOECHSTENS = 6;
/** Spieltexte mit den Namen der Figuren (`figur.<kennung>.name`). */
const SPIELTEXTE = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../inhalte/abenteuer/texte/de.json",
);
/** Breite der Fotos in den Karten (Bildpunkte; das Protokoll fotografiert 1024 breit). */
export const FOTOBREITE = 512;
/** So viele frühere Szenen fasst der „Davor“-Satz zusammen. */
export const DAVOR_SZENEN = 3;
/** Länge der Textauszüge im „Davor“-Satz (Zeichen; 48 schnitt mitten in der Handlung ab). */
const AUSZUG = 90;
/** Zusatz der App bei geflüsterten Zeilen (Dialog.tsx, `dialog.nurDu`), im Text an den Namen geklebt. */
const FLUESTERN = /^(.*\S)\s*(nur du hörst (?:ihn|sie|es))$/i;

/** Liest ereignisse.jsonl; kaputte und leere Zeilen werden übersprungen. */
export function liesEreignisse(text) {
  const liste = [];
  for (const zeile of text.split("\n")) {
    if (!zeile.trim()) continue;
    try {
      const e = JSON.parse(zeile);
      if (["zeile", "antwort", "partie", "karte"].includes(e.art)) liste.push(e);
    } catch {
      // Eine halb geschriebene letzte Zeile (Abbruch des Laufs) zählt nicht.
    }
  }
  return liste;
}

/**
 * Teilt die Ereignisse in Szenen.
 * Eine neue Szene beginnt bei einem Kartenwechsel, nach einer Partie und nach einer Pause von
 * GESPRAECHSPAUSE_MS zwischen zwei Zeilen. Antworten gehören zur Szene ihrer Zeile.
 * Beispiel: Zeilen 1–5 auf dem Diner, Kartenwechsel, Zeilen 6–9 am Steg → zwei Szenen.
 * Ausgabe: Szenen mit `zeilen`, `antworten` (nach Zeilennummer), `partien`, `anreise` (letzter
 * Kartenwechsel davor) und `nr` ab 1. Szenen ohne Zeile und Partie entfallen.
 */
export function baueSzenen(ereignisse) {
  const szenen = [];
  let offen = null;
  let anreise = null;
  const neu = () => {
    offen = { nr: 0, zeilen: [], antworten: new Map(), partien: [], anreise };
    anreise = null;
    szenen.push(offen);
    return offen;
  };
  for (const e of ereignisse) {
    if (e.art === "karte") {
      offen = null;
      anreise = e;
    } else if (e.art === "zeile") {
      const letzte = offen?.zeilen[offen.zeilen.length - 1];
      const bruch = letzte && e.zeit - letzte.zeit > GESPRAECHSPAUSE_MS;
      if (!offen || bruch || (letzte && letzte.karte !== e.karte)) neu();
      offen.zeilen.push(e);
    } else if (e.art === "antwort") {
      offen?.antworten.set(e.zeile, e.antwort);
    } else if (e.art === "partie") {
      (offen ?? neu()).partien.push(e);
      offen = null;
    }
  }
  const gueltig = szenen.filter((s) => s.zeilen.length > 0 || s.partien.length > 0);
  gueltig.forEach((s, i) => {
    s.nr = i + 1;
  });
  return gueltig;
}

/**
 * Zeilen, die die Szene zeigen: gleichmäßig verteilt von der ersten bis zur letzten, 3 Fotos und je
 * ZEILEN_JE_FOTO Zeilen über 36 eines mehr, höchstens FOTOS_HOECHSTENS.
 * Beispiel: 5 Zeilen → erste, dritte, fünfte; 50 Zeilen → 4 Fotos.
 */
export function waehleFotos(zeilen) {
  const zahl = Math.min(
    zeilen.length,
    FOTOS_HOECHSTENS,
    Math.max(FOTOS_JE_KARTE, Math.floor(zeilen.length / ZEILEN_JE_FOTO)),
  );
  if (zahl <= 1) return zeilen.slice(0, zahl);
  const stellen = Array.from({ length: zahl }, (_, i) =>
    Math.round((i * (zeilen.length - 1)) / (zahl - 1)),
  );
  return [...new Set(stellen)].map((i) => zeilen[i]);
}

let namen = null;
/** Name des Rivalen im Lauf („Victor“ oder „Victoria“), aus den Sprechernamen; ersetzt „{rivale}“. */
let rivale = "";
/**
 * Kennungen der Szenen, deren Grundname anders heißt als die Kennung der Spieltexte
 * (Szene „haleClub“ ist Graham Hale, Spieltext `figur.grahamHale.name`).
 */
const KENNUNG_ALIAS = { hale: "grahamHale" };

/**
 * Merkt sich die Fassung des Rivalen aus den Sprechern des Protokolls („Victoria Hale“).
 * Warum: `figur.victor.name` ist „{rivale} Hale“; ohne Ersetzung stand der Platzhalter in den Karten.
 */
export function merkeRivale(ereignisse) {
  const treffer = ereignisse.find((e) => /^Victor(ia)? Hale/.test(e.sprecher ?? ""));
  rivale = treffer ? treffer.sprecher.split(" ")[0] : "";
}
/** Präfixe der Szene für Begleiter (gefolge:, begleiter:), im Bericht als „(Begleitung)“. */
const BEGLEITPRAEFIX = /^(?:gefolge|begleiter):/;

/** Name zur Grundkennung; Kartenfassungen wie „junoClub“ fallen auf die längste bekannte Grundkennung „juno“ zurück. */
function grundname(roh) {
  if (roh === "held") return "Held";
  if (namen[`figur.${roh}.name`]) return namen[`figur.${roh}.name`];
  for (let ende = roh.length - 1; ende >= 3; ende--) {
    const kurz = roh.slice(0, ende);
    const name = namen[`figur.${KENNUNG_ALIAS[kurz] ?? kurz}.name`];
    if (name && /[A-Z0-9]/.test(roh[ende] ?? "")) return name;
  }
  return roh;
}

/**
 * Lesbarer Name einer Figurenkennung aus den Spieltexten, ohne Präfix „gefolge:“ oder „begleiter:“.
 * Beispiel: „gefolge:juno“ → „Juno (Begleitung)“, „junoClub“ → „Juno“, „botIgor“ → figur.botIgor.name.
 * Sonderfall: unbekannte Kennung bleibt stehen.
 */
export function figurName(kennung) {
  if (namen === null) {
    namen = existsSync(SPIELTEXTE) ? JSON.parse(readFileSync(SPIELTEXTE, "utf8")) : {};
  }
  const begleitung = BEGLEITPRAEFIX.test(kennung);
  const roh = grundname(kennung.replace(BEGLEITPRAEFIX, ""));
  const name = rivale ? roh.replace("{rivale}", rivale) : roh;
  return begleitung ? `${name} (Begleitung)` : name;
}

/** Uhrzeit der Spielstunde als „07 Uhr“. */
function uhr(stunde) {
  return `${String(Math.floor(stunde)).padStart(2, "0")} Uhr`;
}

/** Kurzer Auszug eines Textes mit Auslassungspunkten. */
export function auszug(text, laenge = AUSZUG) {
  const glatt = text.replace(/\s+/g, " ").trim();
  return glatt.length > laenge ? `${glatt.slice(0, laenge - 1)}…` : glatt;
}

/** Die Szene in einem Satz: Ort, Uhr, wer sprach, womit sie begann. */
export function szeneKurz(s) {
  const z = s.zeilen[0];
  if (!z) {
    const p = s.partien[0];
    return `Partie ${p.kennung} auf ${p.karte}: ${p.ausgang}`;
  }
  const sprecher = [
    ...new Set(s.zeilen.map((x) => sprecherName(x.sprecher)).filter(Boolean)),
  ].slice(0, 3);
  return `${z.karte}, ${uhr(z.stunde)}: ${sprecher.join(" und ")} (${auszug(z.text)})`;
}

/**
 * Der „Davor“-Satz: die letzten DAVOR_SZENEN Szenen, älteste zuerst. Gleiche Sätze hintereinander
 * (ein Gespräch, das eine Pause teilte) stehen nur einmal da.
 */
export function davorSatz(szenen, index) {
  const davor = szenen.slice(Math.max(0, index - DAVOR_SZENEN), index).map(szeneKurz);
  const einmal = davor.filter((satz, i) => satz !== davor[i - 1]);
  return einmal.length === 0
    ? "Davor: Das ist der Anfang des Protokolls."
    : `Davor: ${einmal.join("; dann ")}.`;
}

/**
 * Sprechername ohne angeklebten Flüsterzusatz.
 * Beispiel: „Ambrosenur du hörst ihn“ → „Ambrose (geflüstert, nur du hörst ihn)“.
 */
export function sprecherName(roh) {
  const glatt = (roh ?? "").trim();
  const m = FLUESTERN.exec(glatt);
  return m ? `${m[1]} (geflüstert, ${m[2]})` : glatt;
}

/**
 * Steht der Sprecher einer Zeile im Kameraausschnitt? „ja“, „nein“ oder „Erzähler“.
 * Vergleich ohne Groß- und Kleinschreibung über den ersten Namensteil (Figurennamen der Karte sind
 * Kennungen wie „mae“ oder „gefolge:juno“). Grenze: Der Ausschnitt ist der ganze Kamerablick, auch
 * der Teil unter dem Dialogfenster.
 */
export function sprecherImBild(zeile) {
  const name = sprecherName(zeile.sprecher).split(/[\s(]/)[0].toLowerCase();
  if (!name) return "Erzähler";
  const da = (zeile.figuren ?? []).some(
    (f) => f.name.toLowerCase().includes(name) || figurName(f.name).toLowerCase().startsWith(name),
  );
  return da ? "ja" : "nein";
}

/** Namen, Felder und Blick der Figuren einer Zeile als Text. */
function figurenText(figuren) {
  if (!figuren || figuren.length === 0) return "keine Angabe (Haken lieferte nichts)";
  return figuren
    .map((f) => `${figurName(f.name)} (${f.x},${f.y}${f.blick ? `, blickt ${f.blick}` : ""})`)
    .join(", ");
}

/** Namen aller Figuren, die in irgendeiner Zeile der Szene im Ausschnitt standen. */
export function anwesende(zeilen) {
  return [...new Set(zeilen.flatMap((z) => (z.figuren ?? []).map((f) => figurName(f.name))))];
}

/**
 * Vermerk in der Zeilenliste, wenn die Uhr mitten in der Szene springt (Spieltest 8.12.2026 abends:
 * Der Kopf nennt nur die Stunde der ersten Zeile; ein `#uhr` in der Szene sah wie ein Uhrfehler aus).
 * Beispiel: „- *(Uhr ab dieser Zeile: 19 Uhr, abend)*“.
 */
export function uhrwechsel(zeile) {
  return `- *(Uhr ab dieser Zeile: ${uhr(zeile.stunde)}, ${zeile.licht})*`;
}

/**
 * Baut die Karte einer Szene als Markdown. `fotoPfad(zeile)` liefert den Pfad, mit dem das Foto in
 * der Karte steht. Die Karte nennt Ort, Fassung, Uhr, Licht, Questschritt, Anwesende, Zeilen mit
 * gewählter Antwort, Partien und die Prüffragen des Spieltests als Erinnerung.
 */
export function schreibeKarte(szene, davor, fotoPfad) {
  const z = szene.zeilen[0];
  const kopf = z
    ? `${z.karte} (Fassung ${z.fassung}), Akt ${z.akt}, ${uhr(z.stunde)} (${z.licht})`
    : `${szene.partien[0].karte}, Akt ${szene.partien[0].akt}`;
  const t = [`# Szene ${String(szene.nr).padStart(3, "0")}: ${kopf}`, "", davor, ""];
  if (szene.anreise) {
    const a = szene.anreise;
    t.push(
      `Anreise: von ${a.von} nach ${a.nach}, Kartenwechsel in ${(a.dauerMs / 1000).toFixed(1)} s.`,
      "",
    );
  }
  if (z) {
    t.push(`Questschritt: ${z.quests.join(", ") || "keine offene Quest"}`);
    t.push(
      `Figuren im Kameraausschnitt (irgendwann in der Szene, auch unter dem Dialogfenster): ${anwesende(szene.zeilen).join(", ") || "keine Angabe"}`,
      "",
    );
    for (const f of waehleFotos(szene.zeilen)) {
      t.push(`![Zeile ${f.nr}: ${auszug(f.text, 40)}](${fotoPfad(f)})`);
      t.push(
        `*Zeile ${f.nr}, Held ${f.held}; Sprecher im Ausschnitt: ${sprecherImBild(f)}; Figuren in diesem Foto: ${figurenText(f.figuren)}*`,
        "",
      );
    }
    t.push("## Zeilen", "");
    let stunde = z.stunde;
    for (const x of szene.zeilen) {
      if (x.stunde !== stunde) t.push(uhrwechsel(x));
      stunde = x.stunde;
      t.push(`- **${sprecherName(x.sprecher) || "(Erzähler)"}:** ${x.text.trim()}`);
      const a = szene.antworten.get(x.nr);
      if (a) t.push(`  - Antwort des Spielers: „${a}“ (Angebot: ${x.wahlen.join(" | ")})`);
    }
    t.push("");
  }
  for (const p of szene.partien) {
    t.push(
      `## Partie ${p.kennung}`,
      "",
      `Anfangsstellung: \`${p.startFen}\``,
      "",
      `Spielerfarbe ${p.eigeneFarbe}, ${p.halbzuege} Halbzüge, Ergebnis: **${p.ausgang}** (${p.ende ?? "offen"}), Dauer ${(p.ms / 1000).toFixed(0)} s.`,
      "",
      `Züge: ${p.zuege.join(" ") || "(nicht aufgezeichnet)"}`,
      "",
    );
  }
  t.push(
    "## Prüfliste (docs/spiel/MENSCHLICHES_AUGE.md)",
    "",
    "Passt das Bild zum Text? Sind alle Sprecher im Bild und sehen sie sich an (B11, B12, G1)? Stimmen Uhr und Licht (B9, G6)? Weiß der Held, was gesagt wird (G3, G4)? Folgt auf die Wahl, was zu ihr passt (G9)?",
    "",
  );
  return t.join("\n");
}

/**
 * Schreibt alle Karten und den Index in `ziel`, kopiert die gewählten Fotos.
 * Ausgabe: Zahl der Karten. Fehlt ein Foto im Protokoll, steht die Karte ohne Bild da (Zeile bleibt).
 */
export function schreibeAlle(protokoll, ziel, akt = 0) {
  const datei = join(protokoll, "ereignisse.jsonl");
  const alle = liesEreignisse(readFileSync(datei, "utf8"));
  merkeRivale(alle);
  const szenen = baueSzenen(alle).filter(
    (s) => !akt || (s.zeilen[0]?.akt ?? s.partien[0]?.akt) === akt,
  );
  mkdirSync(join(ziel, "fotos"), { recursive: true });
  const index = ["# Szenenkarten", "", `Szenen: ${szenen.length}`, ""];
  szenen.forEach((s, i) => {
    const gewaehlt = new Set(waehleFotos(s.zeilen).map((f) => f.foto));
    for (const name of gewaehlt) {
      const quelle = join(protokoll, "fotos", name);
      if (existsSync(quelle)) copyFileSync(quelle, join(ziel, "fotos", name));
    }
    const name = `szene-${String(s.nr).padStart(3, "0")}.md`;
    const davor = davorSatz(szenen, i);
    writeFileSync(
      join(ziel, name),
      schreibeKarte(s, davor, (f) => `fotos/${f.foto}`),
    );
    index.push(`- [${name}](${name}): ${szeneKurz(s)}`);
  });
  writeFileSync(join(ziel, "index.md"), `${index.join("\n")}\n`);
  return szenen.length;
}

/**
 * Verkleinert alle Fotos in `ordner` auf FOTOBREITE (Seitenverhältnis bleibt; schmalere bleiben).
 * Ausgabe: Zahl der verkleinerten Fotos. Fehlt sharp, bricht der Aufruf mit Fehler ab, statt
 * stillschweigend große Fotos zu liefern.
 */
export async function verkleinereFotos(ordner) {
  const { default: sharp } = await import("sharp");
  let zahl = 0;
  for (const name of readdirSync(ordner)) {
    const pfad = join(ordner, name);
    const bild = sharp(pfad);
    const { width } = await bild.metadata();
    if (!width || width <= FOTOBREITE) continue;
    await bild.resize({ width: FOTOBREITE }).toFile(`${pfad}.klein`);
    renameSync(`${pfad}.klein`, pfad);
    zahl += 1;
  }
  return zahl;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [protokoll, ziel, ...rest] = process.argv.slice(2);
  if (!protokoll || !ziel) {
    console.error("Aufruf: node skripte/szenenkarten.mjs PROTOKOLLORDNER ZIELORDNER [--akt N]");
    process.exit(2);
  }
  const i = rest.indexOf("--akt");
  const zahl = schreibeAlle(protokoll, ziel, i >= 0 ? Number(rest[i + 1]) : 0);
  const klein = await verkleinereFotos(join(ziel, "fotos"));
  console.log(`${zahl} Szenenkarten nach ${ziel}, ${klein} Fotos auf ${FOTOBREITE} px Breite`);
}
