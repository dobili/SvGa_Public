/**
 * Schläft gerade, wer als Nächstes gebraucht wird? Dann sagen das Tagebuch („Was jetzt?“) und die
 * Wahl bei „Warten …“, wann die Person wieder da ist (Hauptchat, 23.12.2026: Der Pfeil zeigt weiter
 * auf den Ort, dort steht nachts aber niemand).
 *
 * Beispiel: Schritt „Partie gegen Sam“, 3 Uhr → „bis zum Morgen“; Verabredung an der Stahlbrücke in
 * Ironwood, 23 Uhr → „am Abend, bis elf“ (`ruht_text` der Figur in orte.json).
 * Rolle im Gesamtbild: reine Regel für TagebuchSeiten.tsx, useWarten.tsx, useZielhinweis.ts. Abhängigkeiten:
 * regeln/nachtsheim.ts, regeln/tagesablauf.ts, regeln/spieluhr.ts, zielsuche.ts.
 */
import type { Ortdaten, Spieldaten } from "../daten/laden";
import { erfuellt } from "../regeln/bedingung";
import { variablenAusBesitz } from "../regeln/dialogvariablen";
import { geschichteRuht, hatNachtszene } from "../regeln/nachtsheim";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import { stundeJetzt } from "../regeln/spieluhr";
import { personenDerFiguren, type Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { fehlende, istDort } from "./wiederda";
import { verfolgtesZiel, zielangaben, type Zielangabe } from "./zielsuche";

/** Der Satz für alle ohne eigenen `ruht_text`. */
const BIS_MORGEN = "ruht.morgen";

/**
 * Der Satz, wann das nächste Ziel wieder da ist, oder null, wenn es gerade da ist. Schläft nur das
 * Ziel der verfolgten Quest, nennt der Satz sie beim Titel (N77, 25.12.2026: Céleste schlief, das
 * Tagebuch sprach nur von der Hauptquest). Beispiel: „Das Musikhaus“ um 22 Uhr → „„…“: Um diese Zeit
 * schläft dort alles, bis zum Morgen.“
 */
export function zielruhe(
  stand: Abenteuerstand,
  daten: Spieldaten,
  ablaeufe: Tagesablaeufe | null,
): string | null {
  const naechstes = ruheDesZiels(zielangaben(stand, daten)[0], stand, daten, ablaeufe);
  if (naechstes !== null) return naechstes;
  const wann = ruheDesZiels(verfolgtesZiel(stand, daten), stand, daten, ablaeufe);
  const quest = daten.quests.find((q) => q.kennung === verfolgteLaufendeQuest(stand));
  if (wann === null || !quest) return wann;
  return tSpiel("ruht.quest", { titel: tSpiel(quest.titel), wann });
}

/**
 * Der Satz, wann dieses eine Ziel wieder da ist, oder null, wenn es gerade da ist (oder keine Person
 * braucht, etwa das Brett im Zimmer). Ist das Ziel ein Ding, dessen Szene eine Person braucht
 * (`braucht`, Slicks Dosen), sagt er dasselbe wie das Ding selbst (wiederda.ts). Kinder gehen schon um 21 Uhr heim; das weiß erst,
 * wer die Abläufe kennt (`ablaeufe` null: noch nicht geladen, dann zählt die Ruhe der Erwachsenen).
 */
export function ruheDesZiels(
  ziel: Zielangabe | null | undefined,
  stand: Abenteuerstand,
  daten: Spieldaten,
  ablaeufe: Tagesablaeufe | null,
): string | null {
  const kennung = ziel?.ort ?? ziel?.karte?.split(".")[0];
  const ort = daten.orte.find((o) => o.kennung === kennung);
  if (!ort || !ziel?.objekt) return null;
  const ding = ort.ausloeser.find((a) => a.name === ziel.objekt && a.braucht !== undefined);
  if (ding && ablaeufe) return dingruhe(stand, daten, ablaeufe, ort, ziel.karte, ding);
  const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${ziel.objekt}`);
  if (!figur) return null;
  const person = ablaeufe && personenDerFiguren(ort.figuren, ablaeufe).get(ziel.objekt);
  const kind = person ? ablaeufe.figuren[person]?.kind === true : false;
  const stunde = stundeJetzt(stand);
  const variablen = { ...stand.dialogvariablen, stunde };
  if (hatNachtszene(figur, variablen)) return null;
  if (!geschichteRuht(ort, variablen, stunde, kind)) return null;
  return tSpiel(figur.ruht_text ?? BIS_MORGEN);
}

/** Der Satz zu einem Ding, dessen Person gerade fehlt; null, wenn sie da ist oder nicht nötig. */
function dingruhe(
  stand: Abenteuerstand,
  daten: Spieldaten,
  ablaeufe: Tagesablaeufe,
  ort: Ortdaten,
  zielkarte: string | undefined,
  ding: Ortdaten["ausloeser"][number],
): string | null {
  const karte = ding.karte ?? zielkarte;
  const variablen = { ...stand.dialogvariablen, ...variablenAusBesitz(stand) };
  if (!karte || ding.braucht === undefined) return null;
  if (ding.braucht_wenn !== undefined && !erfuellt(ding.braucht_wenn, variablen)) return null;
  const lage = { stand, daten, ablaeufe, variablen };
  const stunde = stundeJetzt(stand);
  if (istDort(lage, ort, karte, ding.braucht, stunde)) return null;
  const { name, um } = fehlende(lage, ort, karte, ding.braucht, stunde);
  if (um === null) return tSpiel(BIS_MORGEN);
  return name === null ? tSpiel("ruht.niemand", { um }) : tSpiel("ruht.person", { name, um });
}
