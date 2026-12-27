/**
 * Der kleine Ambrose im Fuß der Partie („Blick zum Coach“, Idee des Autors, 27.12.2026;
 * docs/spiel/29_Tischgespraech.md, Abschnitt 10): Ein Tipp heißt, zu ihm hinüberzusehen. Dann zeigt
 * der Kopf der Partie etwa zwei Sekunden sein Gesicht, danach wieder den Gegner.
 *
 * Rolle im Gesamtbild: Teil des Fußes in PartieHuelle.tsx. Er selbst ist immer ruhig: Ein ständig
 * sichtbares Gesicht würde zur Bewertungsanzeige. Welches Gesicht, sagt anbindung/coachgesicht.ts. Kein Klang, keine
 * Bewegung, kein Hinweis auf einen Wechsel. Nur wenn er im Kopf etwas sagt, schwebt er kurz auf und ab.
 * Sonderfälle: Spricht gerade jemand, tut der Tipp nichts. Wo Ambrose nicht daneben sitzt und in
 * Varianten fehlt der Knopf ganz; die Einstellung „still“ lässt ihn stehen, er schweigt nur.
 * Abhängigkeiten: anbindung/coachgesicht.ts, anbindung/useAmbroselage.ts, anbindung/tischsprecher.ts.
 */
import { varianteDer, type Partie } from "../../spiel/partie";
import { Portraet } from "../dialog/Portraet";
import { AMBROSE } from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import "./coachblick.css";
import { gesichtZur } from "./coachgesicht";
import { useAbenteuerstand } from "./dienste";
import { geistSpricht } from "./sprechkopfanzeige";
import { ersteZeile } from "./tischblasen";
import { useTischblasen } from "./tischkontext";
import { ambrosezeile } from "./tischsprecher";
import { useAmbroseDaneben } from "./useAmbroselage";

/** So lange zeigt der Kopf sein Gesicht. */
const BLICK_MS = 2000;

/** Eigene Porträts nur für diesen Blick; fehlt eines im Paket, gilt das Feld vom Blatt. */
const STIMMUNG = { laechelt: "blickLaechelt", besorgt: "blickBesorgt" } as const;

/** Der Knopf im Fuß; nichts, wo Ambrose nicht daneben sitzt. */
export function Coachblick({ partie }: { readonly partie: Partie }) {
  const blasen = useTischblasen();
  const karten = useAbenteuerstand()?.partiekarten ?? null;
  const daneben = useAmbroseDaneben(partie);
  if (!blasen || !daneben || partie.ende || varianteDer(partie) !== undefined) return null;
  const siehHin = () => {
    if (blasen.stand.reihe.length > 0) return;
    const gesicht = gesichtZur(partie, karten);
    const text = { text: "", stimmung: gesicht && STIMMUNG[gesicht] };
    blasen.zeige({
      ...ambrosezeile(text, {
        schluessel: `${partie.id}:blick:${partie.zuege.length}`,
        vorrang: "tisch",
        testid: "abenteuer-coachgesicht",
      }),
      dauerMs: BLICK_MS,
      vorlesen: tSpiel(`huelle.coachblick.${gesicht ?? "ruhig"}`),
    });
  };
  return (
    <button
      type="button"
      className="abenteuer-coachblick"
      data-testid="abenteuer-coachblick"
      data-spricht={geistSpricht(ersteZeile(blasen.stand)) || undefined}
      aria-label={tSpiel("huelle.coachblick")}
      onClick={siehHin}
    >
      <Portraet sprecher={AMBROSE} stimmung={null} />
    </button>
  );
}
