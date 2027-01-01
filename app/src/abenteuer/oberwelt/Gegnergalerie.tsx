/**
 * Gegnergalerie auf der Gegnerseite des Tagebuchs (Wunsch des Autors, 6.12.2026): je Gegner eine
 * Karte mit Porträt, Name, Ort und Bilanz (Siege, Remis, Niederlagen) und dem Knopf „Revanche“;
 * wer noch nicht getroffen ist, steht als Schattenriss mit „???“ da.
 *
 * Zwei aufklappbare Teile: die Gegner der Geschichte und die Herausforderer (Bots der App). Erst
 * ein geöffneter Teil lädt seine Porträts; das Tagebuch hält alle Seiten im Dokument, und gut 150
 * Porträts bei jedem Öffnen wären zu viel. Farben fest hell wie das ganze Buch (tagebuch.css).
 * Regeln (wer getroffen ist, Bilanz, wer eine Revanche anbietet) in regeln/gegnergalerie.ts, die
 * Revanche selbst in regeln/revanche.ts und oberwelt/revanchestart.ts.
 * Rolle im Gesamtbild: Teil von oberwelt/TagebuchSeiten.tsx (GegnerSeite).
 * Abhängigkeiten: regeln/gegnergalerie.ts, dialog/Portraet.tsx, texte/texte.ts, erfolge.css.
 */
import { useState } from "react";
import type { Spieldaten } from "../daten/laden";
import { Portraet } from "../dialog/Portraet";
import { gegnergalerie, type Galerieeintrag } from "../regeln/gegnergalerie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Buchtitel } from "./Buchtitel";
import "../erfolge.css";

/** Eine Karte der Galerie. */
function Galeriekarte({
  eintrag,
  bilder,
  beiRevanche,
}: {
  readonly eintrag: Galerieeintrag;
  readonly bilder: boolean;
  readonly beiRevanche: (gegner: string) => void;
}) {
  const { getroffen, bilanz, revanche } = eintrag;
  const name = getroffen ? tSpiel(eintrag.name) : tSpiel("galerie.unbekannt");
  return (
    <li
      className={getroffen ? "abenteuer-galeriekarte" : "abenteuer-galeriekarte schatten"}
      data-testid="abenteuer-galeriekarte"
      data-getroffen={getroffen ? "ja" : "nein"}
    >
      <span className="abenteuer-galeriebild" aria-hidden="true">
        {bilder && <Portraet sprecher={eintrag.sprecher} stimmung={null} />}
      </span>
      <span className="abenteuer-galerietext">
        <strong>{name}</strong>
        {getroffen && eintrag.ort && <span>{tSpiel(eintrag.ort)}</span>}
        {getroffen && (
          <span className="abenteuer-galeriebilanz">
            {tSpiel("galerie.bilanz", {
              siege: bilanz.siege,
              remis: bilanz.remis,
              niederlagen: bilanz.niederlagen,
            })}
          </span>
        )}
      </span>
      {getroffen && revanche && (
        <button
          type="button"
          className="knopf-zweit"
          aria-label={tSpiel("galerie.revancheGegen", { name })}
          data-testid="abenteuer-revanche"
          onClick={() => beiRevanche(revanche)}
        >
          {tSpiel("galerie.revanche")}
        </button>
      )}
    </li>
  );
}

/** Ein aufklappbarer Teil der Galerie; die Porträts laden erst beim Öffnen. */
function Galerieteil({
  titel,
  eintraege,
  testid,
  beiRevanche,
}: {
  readonly titel: string;
  readonly eintraege: readonly Galerieeintrag[];
  readonly testid: string;
  readonly beiRevanche: (gegner: string) => void;
}) {
  const [offen, setzeOffen] = useState(false);
  const getroffen = eintraege.filter((e) => e.getroffen).length;
  return (
    <details
      className="abenteuer-sammlung-ort abenteuer-galerieteil"
      data-testid={testid}
      onToggle={(e) => setzeOffen(e.currentTarget.open)}
    >
      <summary>
        <span>{tSpiel(titel)}</span>
        <span className="abenteuer-sammlung-stand">
          {tSpiel("galerie.getroffen", { anzahl: getroffen, gesamt: eintraege.length })}
        </span>
      </summary>
      <ul className="abenteuer-galerie">
        {eintraege.map((e) => (
          <Galeriekarte key={e.schluessel} eintrag={e} bilder={offen} beiRevanche={beiRevanche} />
        ))}
      </ul>
    </details>
  );
}

/**
 * Die Galerie. Beispiel: Skater Jo zweimal besiegt, einmal verloren → Karte „Skater Jo · Maple
 * Falls · 2 Siege · 0 Remis · 1 Niederlage“ mit „Revanche“.
 */
export function Gegnergalerie({
  stand,
  daten,
  beiRevanche,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten;
  readonly beiRevanche: (gegner: string) => void;
}) {
  const alle = gegnergalerie(stand, daten);
  return (
    <>
      <Buchtitel titel={tSpiel("galerie.titel")} erklaerung={tSpiel("galerie.einleitung")} />
      <Galerieteil
        titel="galerie.geschichte"
        eintraege={alle.filter((e) => e.bereich === "geschichte")}
        testid="abenteuer-galerie-geschichte"
        beiRevanche={beiRevanche}
      />
      <Galerieteil
        titel="galerie.herausforderer"
        eintraege={alle.filter((e) => e.bereich === "herausforderer")}
        testid="abenteuer-galerie-herausforderer"
        beiRevanche={beiRevanche}
      />
    </>
  );
}
