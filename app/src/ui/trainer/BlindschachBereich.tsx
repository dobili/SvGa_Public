/**
 * Blindschach-Trainer: Startkarte mit Übung und Stufe, dann eine Runde.
 *
 * Rolle im Gesamtbild: Trainer „blindschach“ (freigegeben vom Autor, 12/2026). Drei Übungen, die
 * aufeinander aufbauen: „Feld sehen“ (Farben und Diagonalen ohne Brett), „Stellung merken“
 * (Abbildung des Buches einprägen, dann Fragen) und „Blind ziehen“ (kurze Taktikaufgaben ohne
 * Brett lösen). Jede Übung hat die Stufen gemischt, leicht, mittel, schwer; Übung und Stufe merkt
 * sich das Gerät (useGemerkt.ts). Keine Wiederholungskarten: Die Fragen entstehen zufällig, und die
 * Taktikaufgaben haben ihre Karten schon im Taktiktrainer (Entscheidung in ENTSCHEIDUNGEN.md).
 * Abhängigkeiten: training/blindfelder.ts, training/blindstellung.ts, training/blindzuege.ts,
 * daten/trainerdaten.ts, training/buchstellungen.ts, Rundenablauf, Startkarte, i18n.
 */
import { useState } from "react";
import { ladeTaktik } from "../../daten/trainerdaten";
import { t } from "../../i18n/sprache";
import { feldsehrunde } from "../../training/blindfelder";
import { merkrunde } from "../../training/blindstellung";
import { blindrunde } from "../../training/blindzuege";
import { ladeBuchstellungen } from "../../training/buchstellungen";
import { ZUFALL } from "../../training/zufall";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { useDaten, type Ladezustand } from "../komponenten/bausteine/useDaten";
import { BlindFeldfrage } from "./BlindFelder";
import { BlindMerkaufgabe } from "./BlindMerken";
import { BlindZugaufgabe } from "./BlindZiehen";
import { Rundenablauf, type Darstellung } from "./Rundenablauf";
import {
  aufgabenzahl,
  einstellung,
  wortstufenzeile,
  type Einstellung,
} from "./startkarte/einstellung";
import { Startkarte } from "./startkarte/Startkarte";
import { useGemerkt, useGemerkteWortstufe } from "./startkarte/useGemerkt";
import type { Trainerstufe } from "../../training/stufen";

const KENNUNG = "blindschach";
export type Blindart = "feld" | "merken" | "ziehen";
const ARTEN: readonly Blindart[] = ["feld", "merken", "ziehen"];
/** Aufgaben je Runde: Feldfragen gehen schnell, Merk- und Zugaufgaben brauchen Zeit. */
const ANZAHL: Readonly<Record<Blindart, number>> = { feld: 12, merken: 5, ziehen: 5 };

type Daten = {
  readonly buch: Ladezustand<Awaited<ReturnType<typeof ladeBuchstellungen>>>;
  readonly taktik: Ladezustand<Awaited<ReturnType<typeof ladeTaktik>>>;
};

/** Der Ladezustand der Daten, die eine Übung braucht („Feld sehen“ braucht keine). */
function ladezustand(art: Blindart, daten: Daten): Ladezustand<unknown> | null {
  if (art === "merken") return daten.buch;
  if (art === "ziehen") return daten.taktik;
  return null;
}

/** Die Aufgaben einer Runde, jede schon mit ihrer Darstellung. */
function erzeuge(art: Blindart, stufe: Trainerstufe | null, daten: Daten): Darstellung[] {
  const n = ANZAHL[art];
  if (art === "feld")
    return feldsehrunde(n, ZUFALL, stufe).map((f) => (r) => <BlindFeldfrage frage={f} runde={r} />);
  if (art === "merken")
    return daten.buch.art === "fertig"
      ? merkrunde(daten.buch.wert, n, ZUFALL, stufe).map((a) => (r) => (
          <BlindMerkaufgabe aufgabe={a} runde={r} />
        ))
      : [];
  return daten.taktik.art === "fertig"
    ? blindrunde(daten.taktik.wert.aufgaben, n, ZUFALL, stufe).map((a) => (r) => (
        <BlindZugaufgabe aufgabe={a} runde={r} />
      ))
    : [];
}

/** Die Zeilen der Startkarte: Übung und Stufe (die Erklärung der Stufen je Übung). */
function startzeilen(
  art: Blindart,
  setzeArt: (art: Blindart) => void,
  stufe: Trainerstufe | null,
  setzeStufe: (stufe: Trainerstufe | null) => void,
): Einstellung[] {
  const uebung = einstellung({
    kennung: "uebung",
    titel: t("trainerstart.zeile.uebung"),
    symbol: "uebung",
    optionen: ARTEN.map((a) => ({ wert: a, text: t(`blindschach.art.${a}.name`) })),
    wert: art,
    setze: setzeArt,
    erklaerung: t(`blindschach.art.${art}.text`),
    testkennung: "zeile-uebung",
  });
  return [uebung, wortstufenzeile(stufe, setzeStufe, t(`blindschach.stufen.${art}`))];
}

/** Der Blindschach-Trainer: Übung und Stufe wählen, dann eine Runde. */
export function BlindschachBereich() {
  const buch = useDaten(ladeBuchstellungen, "buchstellungen");
  const taktik = useDaten(ladeTaktik, "trainer-taktik");
  const [art, setzeArt] = useGemerkt<Blindart>(KENNUNG, "uebung", ARTEN, "feld");
  const [stufe, setzeStufe] = useGemerkteWortstufe(KENNUNG);
  const [laeuft, setzeLaeuft] = useState(false);
  const [durchlauf, setzeDurchlauf] = useState(0);
  const daten: Daten = { buch, taktik };
  const zustand = ladezustand(art, daten);
  if (zustand?.art === "fehler") return <Ladefehler meldung={zustand.meldung} />;
  const bereit = zustand === null || zustand.art === "fertig";
  if (!laeuft || !bereit)
    return (
      <Startkarte
        kennung={KENNUNG}
        testkennung="blindschach-wahl"
        zeilen={startzeilen(art, setzeArt, stufe, setzeStufe)}
        start={{
          zusatz: aufgabenzahl(ANZAHL[art]),
          starte: () => setzeLaeuft(true),
          gesperrt: !bereit,
          testkennung: "blindschach-start",
        }}
      />
    );
  return (
    <Rundenablauf
      key={`${art}-${stufe}-${durchlauf}`}
      kennung={KENNUNG}
      erzeuge={() => erzeuge(art, stufe, daten)}
      nochmal={() => setzeDurchlauf(durchlauf + 1)}
      zurAuswahl={() => setzeLaeuft(false)}
    />
  );
}
