/**
 * Knöpfe der Karten „Mittelspiel“ und „Endspiel“ (Q15-1): „Kapitel 9“ öffnet die Buchstelle zum
 * Typ (Abbildung, sonst das Kapitel), „Üben“ den passenden Trainer, wo möglich mit Thema.
 *
 * Rolle im Gesamtbild: Wie die Buchzeilen der Fehlerkarten (Buchzeilen.tsx) führt die Karte vom
 * Befund zum Buch und zur Übung. Sichtbar kurz („Kapitel 9“, „Üben“), damit beide neben
 * „Zur Stellung“ passen; vorgelesen wird die ganze Stelle („Im Buch: Kapitel 9, Abb. 9.23“).
 * Abhängigkeiten: spiel/phasenkarte.ts, buchzeilen.ts (uebenName), app/navigationsKontext.ts, i18n.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { t } from "../../../i18n/sprache";
import type { Buchstelle, Phasenkarte, Uebungsziel } from "../../../spiel/phasenkarte";
import { uebenName } from "./buchzeilen";

/** „Kapitel N“: öffnet die Abbildung zum Typ, ohne passende das Kapitel. */
function Buchknopf({ buch }: { buch: Buchstelle }) {
  const { navigiere } = useNavigation();
  const name = buch.abbildung
    ? t("phasenkarte.buchAbbildung", { kapitel: buch.kapitel, abbildung: buch.abbildung })
    : t("phasenkarte.buchKapitel", { kapitel: buch.kapitel });
  return (
    <button
      type="button"
      className="zeitleiste-sprung"
      data-testid="phasenkarte-buch"
      aria-label={name}
      onClick={() =>
        navigiere(
          buch.abbildung
            ? { bildschirm: "abbildung", nummer: buch.abbildung }
            : { bildschirm: "kapitel", nummer: buch.kapitel },
        )
      }
    >
      {t("phasenkarte.kapitel", { kapitel: buch.kapitel })}
    </button>
  );
}

/** „Üben“: öffnet den Trainer, mit Thema, wo es eines gibt. */
function Uebenknopf({ ueben }: { ueben: Uebungsziel }) {
  const { navigiere } = useNavigation();
  return (
    <button
      type="button"
      className="zeitleiste-sprung"
      data-testid="phasenkarte-ueben"
      aria-label={t("buchbezug.ueben", { name: uebenName(ueben.trainer, ueben.thema) })}
      onClick={() =>
        navigiere(
          ueben.thema
            ? { bildschirm: "trainer", kennung: ueben.trainer, thema: ueben.thema }
            : { bildschirm: "trainer", kennung: ueben.trainer },
        )
      }
    >
      {t("buchbezug.uebenKurz")}
    </button>
  );
}

/**
 * Buch- und Übenknopf einer Phasenkarte; ohne Buchstelle und Trainer nichts.
 * Beispiel: Turmendspiel → „Kapitel 9“ (Abb. 9.23) und „Üben“ (Endspieltrainer, Turmendspiel).
 */
export function Phasenverweise({ karte }: { karte: Phasenkarte }) {
  return (
    <>
      {karte.buch && <Buchknopf buch={karte.buch} />}
      {karte.ueben && <Uebenknopf ueben={karte.ueben} />}
    </>
  );
}
