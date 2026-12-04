/**
 * Bildschirm „Mit Ziel ausspielen“: eine Abbildung des Buches gegen die Engine in voller Stärke
 * ausspielen, mit Ziel „Gewinne“, „Halte Remis“ oder „Setze matt in N“.
 *
 * Rolle im Gesamtbild: Empfehlung Q5-1c. Geöffnet über den Knopf an der Abbildung
 * (AbbildungKarten.tsx); eingetragen in app/zusatzansichten.ts unter „zielpartie“, der Wert ist
 * die Nummer der Abbildung. Das Ziel kommt aus abbildungsziele.json (offline aus Tablebase und
 * Stockfish, pipeline/trainer/abbildungsziele.py); die Partie selbst spielt derselbe Baustein wie
 * der Endspieltrainer (ui/trainer/useEndspielpartie.ts). Nicht in der Elo-Wertung, nicht in den
 * Duellen, kein Eintrag in der Partienliste: Es ist eine Übung, keine Partie.
 * Abhängigkeiten: daten/trainerdaten.ts, training/zielpartie.ts, useEndspielpartie, Brettbereich,
 * Kopfzeile, i18n.
 */
import { useMemo, useState } from "react";
import type { Abbildungsziel, Abbildungsziele } from "../../daten/trainerdaten";
import { ladeAbbildungsziele } from "../../daten/trainerdaten";
import { sprache, t } from "../../i18n/sprache";
import { sanInSprache } from "../../schach/notation";
import { stellungAusFen } from "../../schach/stellung";
import { zugFelder } from "../../schach/weiterspielen";
import type { Endspielergebnis } from "../../training/endspieltrainer";
import { stellungNach } from "../../training/uebungsaufgabe";
import { auftragAusZiel } from "../../training/zielpartie";
import { useDaten } from "../komponenten/bausteine/useDaten";
import { Brettbereich } from "../komponenten/brettbedienung/Brettbereich";
import { useBrettbedienung } from "../komponenten/brettbedienung/useBrettbedienung";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { useEndspielpartie } from "../trainer/useEndspielpartie";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";

/** Kennung in ZUSATZANSICHTEN (app/zusatzansichten.ts). */
export const ANSICHT_ZIELPARTIE = "zielpartie";
const KEINE_WAHL = () => undefined;

/** Der Satz zum Ergebnis, wie im Endspieltrainer, mit „Das Matt“ für das Mattziel. */
function ergebnistext(e: Endspielergebnis, ziel: Abbildungsziel["ziel"]): string {
  if (e.art === "erreicht") return t(`endspiel.erreicht.${e.grund}`);
  const grund = t(`endspiel.verfehlt.${e.grund}`, { ziel: t(`endspiel.zielkurz.${ziel}`) });
  return e.gehalten
    ? `${grund} ${t("endspiel.gehalten", { zug: sanInSprache(e.gehalten, sprache()) })}`
    : grund;
}

/** Der Auftrag über dem Brett, etwa „Weiß: Setze matt in höchstens 3 Zügen.“ */
function auftragstext(ziel: Abbildungsziel): string {
  const farbe = t(ziel.leser === "w" ? "farbe.w" : "farbe.b");
  if (ziel.ziel === "matt" && ziel.mattIn === 1) return t("zielpartie.ziel.matt1", { farbe });
  return t(`zielpartie.ziel.${ziel.ziel}`, { farbe, zuege: ziel.mattIn ?? 0 });
}

/** Die Partie zu einem Ziel; „Noch einmal“ beginnt sie über einen neuen Schlüssel neu. */
function Partie({
  ziel,
  massstab,
  nochmal,
}: {
  ziel: Abbildungsziel;
  massstab: Abbildungsziele["massstab"];
  nochmal: () => void;
}) {
  const auftrag = useMemo(() => auftragAusZiel(ziel), [ziel]);
  const stand = useEndspielpartie(auftrag, massstab, KEINE_WAHL);
  const fertig = stand.ergebnis !== null;
  const bedienung = useBrettbedienung(
    { fen: stand.fen, spiele: stand.spiele },
    stand.leserAmZug && !fertig ? "ziehen" : null,
    KEINE_WAHL,
  );
  const stellung = useMemo(() => stellungAusFen(stand.fen), [stand.fen]);
  const letzter = stand.zuege.length
    ? zugFelder(stellungNach(ziel.fen, stand.zuege.slice(0, -1)), stand.zuege.at(-1) ?? "")
    : null;
  return (
    <section className="karte" data-testid="zielpartie">
      <p className="trainer-auftrag" data-testid="zielpartie-auftrag">
        {auftragstext(ziel)}
      </p>
      {stellung.ok && (
        <Brettbereich
          stellung={stellung.wert}
          markierungen={[]}
          letzterZug={letzter}
          bedienung={bedienung}
          beschriftung={t("zielpartie.titel", { nummer: ziel.abbildung })}
          anfangsGedreht={ziel.leser === "b"}
        />
      )}
      <p className="hinweis">
        {t(`zielpartie.quelle.${ziel.quelle}`)} {t("zielpartie.wertung")}
      </p>
      {!fertig && (
        <p className="hinweis" role="status" data-testid="zielpartie-status">
          {stand.fehler
            ? t("partie.engineFehler", { fehler: stand.fehler })
            : t(stand.engineDenkt ? "partie.engineDenkt" : "partie.duBistAmZug")}
        </p>
      )}
      {stand.ergebnis && (
        <p
          className={`meldung ${stand.ergebnis.art === "erreicht" ? "gut" : "schlecht"}`}
          role="status"
          data-testid="zielpartie-ergebnis"
        >
          {ergebnistext(stand.ergebnis, ziel.ziel)}
        </p>
      )}
      <div className="knopfzeile">
        {fertig ? (
          <button type="button" className="knopf-haupt" onClick={nochmal}>
            {t("zielpartie.nochmal")}
          </button>
        ) : (
          <button type="button" className="knopf-link" onClick={stand.gibAuf}>
            {t("endspiel.aufgeben")}
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Der Bildschirm. Eingabe: Nummer der Abbildung als Wert der Ansicht (etwa „8.4“).
 * Sonderfall: Ohne Ziel zur Nummer (unklare Stellung) steht nur ein Hinweis da.
 */
export function Zielpartie({ wert }: { readonly wert: string | null }) {
  const daten = useDaten(ladeAbbildungsziele, "trainer-abbildungsziele");
  const [durchlauf, setzeDurchlauf] = useState(0);
  const nummer = wert ?? "";
  const ziel = daten.art === "fertig" ? daten.wert.ziele.find((z) => z.abbildung === nummer) : null;
  return (
    <div className="bildschirm">
      <Kopfzeile titel={t("zielpartie.titel", { nummer })} zurueckText={t("zielpartie.zurueck")} />
      {daten.art === "laedt" && <p className="lade">…</p>}
      {daten.art === "fehler" && <Ladefehler meldung={daten.meldung} />}
      {daten.art === "fertig" && !ziel && <p className="hinweis">{t("zielpartie.keinZiel")}</p>}
      {daten.art === "fertig" && ziel && (
        <Partie
          key={durchlauf}
          ziel={ziel}
          massstab={daten.wert.massstab}
          nochmal={() => setzeDurchlauf(durchlauf + 1)}
        />
      )}
    </div>
  );
}
