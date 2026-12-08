/**
 * Zeile „Hier verlässt du das Buch“ in der Auswertung einer Partie (Funktion B, 5.12.2026).
 *
 * Rolle im Gesamtbild: Zeigt die erste eigene Abweichung des Lesers von der Eröffnung des Buches
 * (spiel/eroeffnungsabweichung.ts): „Hier verlässt du das Buch: 6. Lc4 statt 6. Le2“, darunter
 * Eröffnung und Fundstelle („Spanische Partie, Kapitel 2, Abb. 2.31“). „Zur Stellung“ zeigt die
 * Stelle auf dem Brett (gold der Buchzug, rot der gespielte), „Nicht üben“ nimmt die Stelle aus
 * der Wiederholung (training/eigeneabweichungen.ts, mitVerworfen), „Doch üben“ nimmt sie wieder
 * auf. Die Karte selbst legt useAbweichungsNachtrag.ts an.
 * Abhängigkeiten: abweichungsquellen.ts, fundstelle.ts, speicher, training/eigeneabweichungen.ts, i18n.
 */
import { CornerDownRight } from "lucide-react";
import { useMemo } from "react";
import type { Markierung } from "../../../analyse/werkzeug";
import { sprache, t } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";
import { zugFelder } from "../../../schach/weiterspielen";
import {
  findeEigeneAbweichung,
  zugMitNummer,
  type Eroeffnungsabweichung,
} from "../../../spiel/eroeffnungsabweichung";
import type { Partieeintrag } from "../../../speicher/partien";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { eintragAus, mitVerworfen } from "../../../training/eigeneabweichungen";
import { useAbweichungsquellen } from "./abweichungsquellen";
import { fundstelleText } from "./fundstelle";
import type { Sprung } from "./sprung";

const SYMBOLGROESSE = 16;
/** So viele Buchzüge nennt die Zeile höchstens („statt 3. Lb5 oder 3. Lc4“). */
const HOECHSTENS_BUCHZUEGE = 2;

/** Ein Zug mit Nummer in der Sprache des Lesers. Beispiel: „Bc4“ → „6. Lc4“. */
function zugtext(fen: string, san: string): string {
  return zugMitNummer(fen, sanInSprache(san, sprache()));
}

/** Gold die Buchzüge, rot der gespielte Zug, auf der Stellung davor. */
function marken(fund: Eroeffnungsabweichung): Markierung[] {
  const pfeil = (san: string, farbe: "gold" | "rot"): Markierung[] => {
    const felder = zugFelder(fund.fen, san);
    return felder ? [{ typ: "pfeil", farbe, ...felder }] : [];
  };
  const buch = fund.buchzuege.slice(0, HOECHSTENS_BUCHZUEGE).flatMap((z) => pfeil(z, "gold"));
  return [...buch, ...pfeil(fund.gespielt, "rot")];
}

/** „Nicht üben“ oder „Doch üben“ mit dem Satz, ob die Stelle in die Wiederholung kommt. */
function Uebenwahl({ fund, eintrag }: { fund: Eroeffnungsabweichung; eintrag: Partieeintrag }) {
  const verworfen = useSpeicher(
    (z) => z.daten.eigeneAbweichungen.eintraege[fund.kennung]?.verworfen ?? false,
  );
  const setze = (neu: boolean) =>
    void aendere((d) => ({
      ...d,
      ...mitVerworfen(d, fund.kennung, eintragAus(fund, eintrag.partie), neu, new Date()),
    }));
  return (
    <p className="hinweis buchabweichung-status" data-testid="buchabweichung-status">
      <span>{t(verworfen ? "eigeneabweichung.verworfen" : "eigeneabweichung.inWiederholung")}</span>
      <button
        type="button"
        className="zeitleiste-sprung"
        data-testid="buchabweichung-ueben"
        onClick={() => setze(!verworfen)}
      >
        {t(verworfen ? "eigeneabweichung.dochUeben" : "eigeneabweichung.nichtUeben")}
      </button>
    </p>
  );
}

/**
 * Die Zeile zur ersten eigenen Abweichung; ohne Abweichung oder während die Buchdaten laden nichts.
 * Beispiel: Spanisch, 6. Lc4 statt 6. Le2 → „Hier verlässt du das Buch: 6. Lc4 statt 6. Le2“,
 * „Spanische Partie, Kapitel 2, Abb. 2.5“, „Zur Stellung“, „Nicht üben“.
 */
export function Buchabweichung({
  eintrag,
  beiSprung,
}: {
  eintrag: Partieeintrag;
  beiSprung: (sprung: Sprung) => void;
}) {
  const quellen = useAbweichungsquellen();
  const partie = eintrag.partie;
  const fund = useMemo(
    () => (quellen ? findeEigeneAbweichung(partie, quellen) : null),
    [quellen, partie],
  );
  if (!fund) return null;
  const buch = fund.buchzuege.slice(0, HOECHSTENS_BUCHZUEGE).map((z) => zugtext(fund.fen, z));
  return (
    <section
      className="karte buchabweichung"
      data-testid="buchabweichung"
      data-tour="auswertung-buch"
    >
      <p className="buchabweichung-satz">
        <CornerDownRight size={SYMBOLGROESSE} aria-hidden="true" />{" "}
        {t("eigeneabweichung.satz", {
          gespielt: zugtext(fund.fen, fund.gespielt),
          buch: buch.join(t("eigeneabweichung.oder")),
        })}
      </p>
      <p className="hinweis">{fundstelleText(fund)}</p>
      <button
        type="button"
        className="zeitleiste-sprung"
        onClick={() => beiSprung({ stelle: fund.halbzug, marken: marken(fund) })}
      >
        {t("eigeneabweichung.zurStellung")}
      </button>
      <Uebenwahl fund={fund} eintrag={eintrag} />
    </section>
  );
}
