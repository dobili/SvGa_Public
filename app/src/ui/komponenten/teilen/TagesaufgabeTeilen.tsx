/**
 * Teilen der gelösten Tagesaufgabe: ein Bild mit der Stellung, dem Auftrag und der eigenen Serie.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026): Die Tagesaufgabe soll sich wie ein
 * tägliches Rätsel weitergeben lassen. Das Bild zeigt die Stellung, nie die Lösung. An einem Tag
 * haben alle dieselbe Aufgabe (training/kurzplaene.ts, tagesaufgabe), und alle stammen aus freier
 * Quelle (Lichess, CC0). Den Link zum Mitlösen teilt der Knopf „Freunde herausfordern“ daneben.
 * Abhängigkeiten: brettbild.ts, teilbild.ts, teileBild.ts, i18n.
 */
import { useState } from "react";
import type { Taktikaufgabe } from "../../../daten/trainerdaten";
import { datumText, t, tZahl } from "../../../i18n/sprache";
import { tagesschluessel } from "../../../training/kurzplaene";
import { Knopfsymbol } from "../bausteine/Knopfsymbol";
import { brettbildSvg } from "./brettbild";
import { herkunftszeile, teilbildSvg } from "./teilbild";
import { teileBild } from "./teileBild";

/** Das ganze Bild, schon übersetzt. */
function tagesbild(aufgabe: Taktikaufgabe, serie: number, heute: Date): string {
  const farbe = t(aufgabe.amZug === "w" ? "farbe.w" : "farbe.b");
  return teilbildSvg({
    ueberschrift: t("tagesteilen.ueberschrift", { datum: datumText(heute) }),
    name: t(`tagesteilen.${aufgabe.ziel}`, { farbe }),
    zeile: tZahl("tagesteilen.serie", serie, { anzahl: serie }),
    bild: brettbildSvg(aufgabe.fen, aufgabe.amZug === "b"),
    fuss: t("app.titel"),
    adresse: herkunftszeile(),
  });
}

/** Der Knopf „Tagesaufgabe teilen“ mit kurzer Meldung nach Herunterladen oder Fehler. */
export function TagesaufgabeTeilen({ aufgabe, serie }: { aufgabe: Taktikaufgabe; serie: number }) {
  const [meldung, setzeMeldung] = useState<"gespeichert" | "fehler" | null>(null);
  const teile = async () => {
    const heute = new Date();
    const datei = `schach-von-grund-auf-tagesaufgabe-${tagesschluessel(heute)}.png`;
    try {
      const ergebnis = await teileBild(tagesbild(aufgabe, serie, heute), datei);
      setzeMeldung(ergebnis === "gespeichert" ? "gespeichert" : null);
    } catch (fehler) {
      console.warn("Tagesaufgabe nicht geteilt:", fehler);
      setzeMeldung("fehler");
    }
  };
  return (
    <p className="teilen" data-testid="tagesaufgabe-teilen">
      <button type="button" className="knopf-zweit teilen-knopf" onClick={() => void teile()}>
        <Knopfsymbol art="teilen" />
        {t("tagesteilen.knopf")}
      </button>
      {meldung && (
        <span className="teilen-meldung" role="status">
          {t(meldung === "gespeichert" ? "teilen.gespeichert" : "teilen.fehler")}
        </span>
      )}
    </p>
  );
}
