/**
 * Das Porträt der sprechenden Figur im Dialog (Q17-2, Pixel-Porträts aus
 * app/skripte/erzeuge-figurenbilder.mjs, DiceBear Pixel Art, CC0).
 *
 * Rolle im Gesamtbild: Teil des Dialogfensters (dialog/Dialog.tsx) und des Kopfs der Spielhülle.
 * Der Sprecher kommt aus dem Ink-Tag `#sprecher:okafor` (camelCase wird kebab-case:
 * `coachDelgado` → `coach-delgado`), die Stimmung aus `#stimmung`. Gesucht wird in dieser
 * Reihenfolge, das erste vorhandene Bild gilt:
 * 1. ein großes Einzelbild genau dieser Fassung (`portraets/gross/<name>[-fassung].webp|png`, T4);
 * 2. das Porträtblatt der Figur (`portraets/blatt/<name>.png`, sechs Fassungen à 64 × 64), das
 *    Feld wählt portraetblatt.json über die Stimmung (dialog/portraetblatt.ts);
 * 3. das Ersatzporträt aus der eigenen Figur (`portraets/ersatz/<name>.png`, Kopf und Schultern
 *    aus dem Standbild, skripte/ersatzportraets.mjs; Wunsch des Autors, 25.11.2026);
 * 4. der Sprechbogen aus Modern UI (`portraets/<name>.png`, animiert);
 * 5. das Ersatzbild (`portraets/<name>.svg`), erst der Fassung, dann der Grundfassung.
 * Fehlt alles, bleibt nur der Name stehen.
 * Hat die Person gerade einen eigenen Satz (regeln/portraetsatz.ts, Nova im Pullover), gelten 1 und
 * 2 zuerst für ihn; fehlen seine Bilder, bleibt es beim Satz der Person.
 * Die Merklisten gelten bis zur nächsten Änderung am Paket (paket/paketmerker.ts): Danach sind die
 * alten Bildadressen freigegeben, und ein offenes Porträt sucht neu (Befund 25.11.2026).
 * Abhängigkeiten: dialog/portraetsuche.ts, dialog/portraetblatt.ts, regeln/portraetsatz.ts.
 */
import { useEffect, useState } from "react";
import { usePaketstand } from "../paket/paketmerker";
import { blattfeld } from "./portraetblatt";
import { suchePortraet, type Bild } from "./portraetsuche";
import { portraetsatzJetzt } from "../regeln/portraetsatz";
import { rivalinJetzt, rivalinsprecher } from "../regeln/rivalform";

/** Anzeigegröße in CSS-Pixeln: große Bilder und Blätter, Ersatzbilder. */
const GROSS_PX = 96;
const KLEIN_PX = 48;

/** Das Feld eines Blatts als Hintergrund, auf 96 Pixel vergrößert. */
function Blattbild({
  bild,
  stimmung,
  sprecher,
}: {
  bild: Extract<Bild, { art: "blatt" }>;
  stimmung: string | null;
  sprecher: string;
}) {
  const feld = blattfeld(bild.aufbau, stimmung, sprecher);
  return (
    <span
      className="abenteuer-dialog-portraet abenteuer-portraet-gross abenteuer-portraet-blatt"
      style={{
        backgroundImage: `url("${bild.adresse}")`,
        backgroundSize: `${bild.aufbau.spalten * GROSS_PX}px ${bild.aufbau.zeilen * GROSS_PX}px`,
        backgroundPosition: `-${feld.spalte * GROSS_PX}px -${feld.zeile * GROSS_PX}px`,
      }}
      aria-hidden="true"
    />
  );
}

/** Porträt der sprechenden Figur in ihrer Stimmung; das erste vorhandene Bild der Suchreihe im Dateikopf gilt. */
export function Portraet({
  sprecher,
  stimmung,
  zeile,
  variablen,
}: {
  sprecher: string;
  stimmung: string | null;
  /** Text der Zeile: Bei jeder neuen Zeile bewegt das Porträt die Lippen (Bogen aus Modern UI). */
  zeile?: string;
  /** Variablen des offenen Gesprächs (regeln/portraetsatz.ts); fehlt sonst. */
  variablen?: Readonly<Record<string, unknown>>;
}) {
  // Rivalin Victoria: nur ihr eigenes Porträt; fehlt es, bleibt nur ihr Name stehen
  // (regeln/rivalform.ts). Victors Gesicht neben „Victoria“ wäre falsch.
  const gesucht = rivalinsprecher(sprecher, rivalinJetzt()) ?? sprecher;
  const paketstand = usePaketstand();
  const satz = portraetsatzJetzt(gesucht, variablen);
  const person = `${gesucht}/${satz ?? ""}:`;
  const schluessel = `${person}${stimmung ?? ""}:${paketstand}`;
  const [bild, setzeBild] = useState<{ schluessel: string; bild: Bild | null } | null>(null);
  useEffect(() => {
    let aktiv = true;
    void suchePortraet(gesucht, stimmung, satz).then((gefunden) => {
      if (aktiv) setzeBild({ schluessel, bild: gefunden });
    });
    return () => {
      aktiv = false;
    };
  }, [gesucht, stimmung, satz, schluessel]);
  // Solange die neue Stimmung derselben Figur lädt, bleibt ihr bisheriges Bild stehen (sonst
  // blinkte der Kopf bei jedem Stimmungswechsel kurz leer).
  const passt =
    bild?.schluessel === schluessel ||
    (bild?.schluessel.startsWith(person) && bild.schluessel.endsWith(`:${paketstand}`));
  if (!bild || !passt || !bild.bild) return null;
  const b = bild.bild;
  if (b.art === "blatt") return <Blattbild bild={b} stimmung={stimmung} sprecher={gesucht} />;
  if (b.art === "bogen") {
    return (
      <span
        // Neuer Schlüssel je Zeile: Die Sprechanimation startet bei jeder Zeile neu.
        key={zeile ?? ""}
        className="abenteuer-dialog-portraet abenteuer-portraet-bogen"
        style={{ backgroundImage: `url("${b.adresse}")` }}
        aria-hidden="true"
      />
    );
  }
  const gross = b.art === "gross";
  const groesse = gross ? GROSS_PX : KLEIN_PX;
  return (
    <img
      className={
        gross ? "abenteuer-dialog-portraet abenteuer-portraet-gross" : "abenteuer-dialog-portraet"
      }
      src={b.adresse}
      alt=""
      width={groesse}
      height={groesse}
    />
  );
}
