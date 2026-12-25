// Was vor dem ersten Spielen lädt und was danach im Hintergrund (Feld `spaeter` in paket.json;
// skripte/baue-abenteuerpaket.mjs ruft `mitStaffel`).
//
// Warum (Messung „Einstieg“, 25.12.2026): Vor der ersten Szene luden 35 MB, mit langsamem Netz drei
// Minuten. Akt 1 spielt in Maple Falls und Cedar Creek; die Karten, Möbel und Dialoge der anderen
// Orte und die Porträts, die in Akt 1 niemand zeigt, können danach kommen. Wer schneller dort ist,
// bekommt die Datei einzeln aus dem Netz (paket/paketlader.ts, liesPaketdatei).
// Unbekannte Namen bleiben vorn: Eine neue Datei fehlt so nie, sie macht den ersten Teil nur größer.
// Abhängigkeiten: keine.

/** Orte, an denen Akt 1 spielt, mit den Wegen dorthin (Kennungen aus orte.json). */
export const ERSTE_ORTE = ["mapleFalls", "wegMapleCedar", "kuerbishof", "cedarCreek"];

/** Ordner, deren Dateien mit der Kennung ihres Orts beginnen. */
const ORTSORDNER = /^(karten|grafik\/karten|moebelboegen|dialoge\/[a-z]+)\//;
const BLATTORDNER = "portraets/blatt/";

/** Klein und ohne Trennstriche: „maple-falls-park.json“ und „mapleFalls.park.webp“ beginnen gleich. */
function schlicht(name) {
  return name.toLowerCase().replaceAll("-", "");
}

/** Der Ort, zu dem eine Datei gehört (längste passende Kennung), sonst null. */
export function ortDerDatei(pfad, orte) {
  if (!ORTSORDNER.test(pfad)) return null;
  const name = schlicht(pfad.split("/").pop());
  return (
    orte
      .filter((ort) => name.startsWith(schlicht(ort)))
      .sort((a, b) => b.length - a.length)
      .at(0) ?? null
  );
}

/** Die Sprechenden aus den Dialogen der ersten Orte. Beispiel: „#sprecher:coachDelgado“ → „coachDelgado“. */
export function ersteSprecher(dialogtexte) {
  return new Set(
    dialogtexte.flatMap((text) => [...text.matchAll(/sprecher:(\w+)/g)].map((t) => schlicht(t[1]))),
  );
}

/**
 * Die Knoten der Herausforderer, die an den ersten Orten stehen, als Text (N60). Ihre Dialoge liegen
 * nicht beim Ort, sondern in herausforderer-N.ink; ohne sie fehlten Tom oder Oma Erna das Porträt.
 * Eingaben: Orte aus orte.json, Ink-Quelltext je Dateiname ohne Endung.
 * Beispiel: „herausforderer-1.bot_tom“ an einem ersten Ort → alles unter „=== bot_tom“ und „=== bot_tom_…“.
 */
export function herausfordererDialoge(orte, inktexte) {
  const erste = JSON.stringify(orte.filter((o) => ERSTE_ORTE.includes(o.kennung)));
  const verweise = new Set([...erste.matchAll(/"(herausforderer-\w+\.\w+)"/g)].map((t) => t[1]));
  return [...verweise].flatMap((verweis) => {
    const [datei, knoten] = verweis.split(".");
    return (inktexte.get(datei) ?? "")
      .split(/^={2,}\s*/m)
      .filter((teil) => teil.startsWith(knoten));
  });
}

/** Lädt die Datei erst nach dem Start? Beispiel: „karten/riverton-aussen.json“ → true. */
export function laedtSpaeter(pfad, orte, sprecher) {
  const ort = ortDerDatei(pfad, orte);
  if (ort) return !ERSTE_ORTE.includes(ort);
  if (!pfad.startsWith(BLATTORDNER)) return false;
  const figur = schlicht(pfad.slice(BLATTORDNER.length)).replace(/(jung)?\.\w+$/, "");
  return !sprecher.has(figur);
}

/**
 * Setzt `spaeter` an die Dateien des Grundpakets, die nach dem Start laden.
 * Eingaben: Dateien des Verzeichnisses, Kennungen aller Orte, Dialogtexte der ersten Orte.
 */
export function mitStaffel(dateien, orte, dialogtexte) {
  const sprecher = ersteSprecher(dialogtexte);
  return dateien.map((d) =>
    d.akt === undefined && !d.hintergrund && laedtSpaeter(d.pfad, orte, sprecher)
      ? { ...d, spaeter: true }
      : d,
  );
}
