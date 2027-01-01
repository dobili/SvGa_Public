/**
 * Der Held tritt zu Beginn eines Gesprächs aus der Figur zurück, in der er steht (Regel und Warum in
 * gespraechsabstand.ts, Befund des Autors 1.1.2027).
 * Rolle im Gesamtbild: gerufen beim Öffnen eines Dialogs (kern.ts, dialogOffen) und aus
 * fuehrungsschicht.ts, wenn der Held schon am Ziel steht oder eine Figur zu ihm gekommen ist.
 * Abhängigkeiten: heldfuehrung.ts, heldweg.ts, standlage.ts, wegregister.ts (Punkte der Figuren).
 */
import type { Fuehrungszugang } from "./fuehrungsschicht";
import { blickZu, type Feld } from "./gefuehrterweg";
import { ruecktritt } from "./gespraechsabstand";
import { Heldfuehrung } from "./heldfuehrung";
import { fusskachel } from "./heldkoerper";
import { beginneHeldweg, laufenderHeldweg } from "./heldweg";
import { punktAuf } from "./standlage";
import { heldRuht } from "./stellschicht";
import { figurenpunkte } from "./wegregister";

/**
 * Lässt den Helden zurücktreten, wenn er in einer Figur steht. Ausgabe: erfüllt, wenn er steht; null,
 * wenn nichts zu tun ist (auch solange ein geführter Weg läuft oder er sitzt oder liegt).
 */
export function halteAbstand(z: Fuehrungszugang): Promise<void> | null {
  if (laufenderHeldweg(z.szene) || heldRuht(z.held)) return null;
  const feld: Feld = fusskachel(z.held, z.kachel);
  const schritt = ruecktritt(
    z.held,
    figurenpunkte(z.szene, z.held),
    punktAuf(z.weg ?? z.frei, feld, z.kachel),
  );
  if (!schritt) return null;
  const blick = blickZu(feld, fusskachel(schritt.vor, z.kachel)) ?? "oben";
  const heldweg = beginneHeldweg(z.szene);
  const ende = () => {
    if (!heldweg.gilt()) return;
    z.setzeFuehrung(null);
    z.blicke(blick);
    heldweg.fertig();
  };
  z.setzeFuehrung(new Heldfuehrung([{ ...schritt.nach, blick }], { ...feld, blick }, ende));
  return heldweg.ende;
}
