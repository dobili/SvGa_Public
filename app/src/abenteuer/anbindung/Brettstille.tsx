/**
 * „Neben dem Brett ist es still.“ (Entscheidung des Autors, 27.12.2026; docs/spiel/
 * 29_Tischgespraech.md, Abschnitt 9): In der ersten Partie nach Ambroses Abschied steht diese Zeile
 * einmal im Fuß, neben dem leeren Platz, an dem sonst der kleine Ambrose sitzt. Danach nie wieder.
 *
 * Rolle im Gesamtbild: umschließt den Status im Fuß der Partie (anbindung/PartieHuelle.tsx). Im Kopf
 * stünde sie unter Namen und Porträt des Gegners, als sagte er sie. Liegt der Fuß unter dem Rand
 * (kleines Handy mit Karten) oder ist er zu schmal, kommt sie doch in den Kopf, dann ohne den Gegner:
 * Sie erscheint nur einmal und soll nicht ungesehen verfallen. Wann sie fällig ist, sagt
 * regeln/abwesenheit.ts; der Merker liegt bei den Dialogvariablen im Spielstand.
 * Abhängigkeiten: regeln/abwesenheit.ts, anbindung/dienste.ts, anbindung/tischkontext.ts.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Partie } from "../../spiel/partie";
import {
  ambroseVerabschiedet,
  BRETTSTILLE_GEZEIGT,
  brettstilleFaellig,
} from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import { schreibeDialogvariablen, useAbenteuerstand } from "./dienste";
import { lesedauer } from "./tischblasen";
import { useTischblasen } from "./tischkontext";
import { heldenzeile } from "./tischsprecher";
import "./coachblick.css";

/** So lange (ms) warten Karten und Uhr, bis sie stehen; erst dann ist klar, wo der Fuß liegt. */
const FUSS_STEHT_MS = 500;
/** So viel der Zeile muss im Bild sein. */
const SICHTBAR_AB = 0.95;
/** Höher als eine Zeile (Pixel): Der Fuß ist zu schmal, mit dem Status würde er doppelt so hoch. */
const HOECHSTENS_HOCH = 28;

/** Fragt den Browser einmal, ob das Element ganz im Bild ist (auch in rollenden Spalten). */
function pruefeSichtbar(element: Element, dann: (passt: boolean) => void): () => void {
  const beobachter = new IntersectionObserver(([e]) => {
    beobachter.disconnect();
    dann(
      e !== undefined &&
        e.intersectionRatio >= SICHTBAR_AB &&
        e.boundingClientRect.height <= HOECHSTENS_HOCH,
    );
  });
  beobachter.observe(element);
  return () => beobachter.disconnect();
}

/** Wo die Zeile in dieser Partie steht: noch offen, im Fuß oder im Kopf. */
type Platz = "sucht" | "fuss" | "kopf";

/**
 * Der Status (`children`), davor beim ersten Mal die Zeile. Eingaben: Partie; `verdeckt`: Das
 * Duellbild liegt noch darüber (die Lesedauer liefe sonst ungesehen ab).
 * Im Fuß steht sie mindestens ihre Lesedauer und bis zum nächsten Zug; der Platz daneben bleibt leer.
 * Sonderfälle: vor dem Abschied nur der Status; beendete Partie → keine Zeile.
 */
export function Brettstille(werte: { partie: Partie; verdeckt: boolean; children: ReactNode }) {
  const { partie, verdeckt, children } = werte;
  const stand = useAbenteuerstand();
  const blasen = useTischblasen();
  const zeile = useRef<HTMLParagraphElement>(null);
  const zuege = partie.zuege.length;
  // Zahl der Halbzüge, als die Zeile kam; null: Sie kam in dieser Partie nicht.
  const [seit, setzeSeit] = useState<number | null>(null);
  const [platz, setzePlatz] = useState<Platz>("sucht");
  const [gelesen, setzeGelesen] = useState(false);
  const variablen = stand?.dialogvariablen ?? {};
  if (seit === null && !verdeckt && !partie.ende && brettstilleFaellig(variablen)) setzeSeit(zuege);
  const text = tSpiel("huelle.brettstille");
  useEffect(() => {
    if (seit === null) return;
    let raeumeAuf = () => {};
    const wecker = window.setTimeout(() => {
      if (!zeile.current) return;
      raeumeAuf = pruefeSichtbar(zeile.current, (passt) => setzePlatz(passt ? "fuss" : "kopf"));
    }, FUSS_STEHT_MS);
    return () => {
      window.clearTimeout(wecker);
      raeumeAuf();
    };
  }, [seit]);
  useEffect(() => {
    if (platz === "sucht") return;
    void schreibeDialogvariablen({ ...variablen, [BRETTSTILLE_GEZEIGT]: true });
    if (platz === "kopf") {
      const angaben = {
        schluessel: `${partie.id}:brettstille`,
        vorrang: "geschrieben",
        testid: "abenteuer-brettstille-kopf",
      } as const;
      blasen?.zeige({ ...heldenzeile(text, angaben), name: null, ohneGegner: true, vorlesen: "" });
      return;
    }
    const wecker = window.setTimeout(() => setzeGelesen(true), lesedauer(text));
    return () => window.clearTimeout(wecker);
    // Einmal, wenn der Platz feststeht; Variablen und Blasen sind bei jedem Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platz]);
  if (!ambroseVerabschiedet(variablen)) return children;
  const imFuss = seit !== null && platz !== "kopf";
  const sichtbar = imFuss && !(gelesen && zuege > seit);
  return (
    <div className="abenteuer-fussmitte" data-leerer-platz={imFuss} data-platz={platz}>
      <p
        ref={zeile}
        className="abenteuer-brettstille"
        role="status"
        data-testid="abenteuer-brettstille"
      >
        {sichtbar ? text : ""}
      </p>
      {children}
    </div>
  );
}
