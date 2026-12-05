/**
 * Knopf „Neues Spiel+“ mit Rückfrage (Erweiterung L, freigegeben vom Autor, 5.12.2026): nach dem
 * Abspann die Geschichte noch einmal von vorn, mit stärkeren Gegnern (Regelwerk R10), Fundstücke
 * und Karten bleiben (regeln/durchlauf.ts).
 *
 * Warum mit Rückfrage: Der Knopf beginnt einen neuen Speicherplatz in Akt 1. Die Rückfrage sagt
 * vorher, was bleibt und was neu beginnt, und dass der fertige Spielstand in der Ladeliste bleibt;
 * so tippt niemand aus Versehen aus dem Nachspiel zurück an den Anfang.
 * Rolle im Gesamtbild: Hauptmenue.tsx zeigt ihn unter „Fortsetzen“ für den zuletzt gespielten
 * Stand, Spielmenue.tsx in der Welt; beide nur, wenn der Abspann gesehen wurde
 * (`neuesSpielPlusMoeglich`). Den neuen Stand legt AbenteuerAnsicht.tsx an.
 * Bedienung wie die Löschrückfrage der Ladeliste: Pixelknöpfe, die Rückfrage als Warnung, die
 * Zurück-Taste heißt dort „Nein“ (app/blattstapel.ts).
 * Abhängigkeiten: app/blattstapel.ts, i18n, regeln/durchlauf.ts.
 */
import { useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import { durchlaufDes, neuesSpielPlusMoeglich } from "../regeln/durchlauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/**
 * Der Knopf mit Rückfrage; ohne gesehenen Abspann nichts.
 * Eingaben: der Stand, aus dem der neue Durchlauf entsteht, und was „Ja“ auslöst.
 * Beispiel: Stand mit abschiedGesehen in Durchlauf 1 → Knopf „Neues Spiel+“, Rückfrage nennt
 * „Durchlauf 2“.
 */
export function NeuesSpielPlus({
  stand,
  beiStart,
}: {
  readonly stand: Abenteuerstand | null;
  readonly beiStart: (stand: Abenteuerstand) => void;
}) {
  const [frage, setzeFrage] = useState(false);
  // Zurück-Taste bei offener Rückfrage wie „Nein“.
  useZurueckSchliesst(frage, () => setzeFrage(false));
  if (!stand || !neuesSpielPlusMoeglich(stand)) return null;
  return (
    <>
      <button
        type="button"
        className="knopf-zweit"
        data-testid="abenteuer-neues-spiel-plus"
        aria-expanded={frage}
        onClick={() => setzeFrage(!frage)}
      >
        {t("abenteuer.durchlauf.knopf")}
      </button>
      {frage && (
        <p
          className="abenteuer-platz-frage"
          role="alert"
          data-testid="abenteuer-neues-spiel-plus-frage"
        >
          {t("abenteuer.durchlauf.frage", { durchlauf: durchlaufDes(stand) + 1 })}
          <button
            type="button"
            className="knopf-haupt"
            data-testid="abenteuer-neues-spiel-plus-ja"
            onClick={() => {
              setzeFrage(false);
              beiStart(stand);
            }}
          >
            {t("abenteuer.durchlauf.ja")}
          </button>
          <button type="button" className="knopf-zweit" onClick={() => setzeFrage(false)}>
            {t("abenteuer.ladeliste.nein")}
          </button>
        </p>
      )}
    </>
  );
}
