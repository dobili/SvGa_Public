/**
 * Knopf „Neues Spiel+“ mit Rückfrage und Wahl (Erweiterung L, freigegeben vom Autor, 5.12.2026;
 * Wahl seit 6.12.2026): nach dem Abspann die Geschichte noch einmal von vorn, mit stärkeren
 * Gegnern (Regelwerk R10), Fundstücke bleiben (regeln/durchlauf.ts).
 *
 * Warum mit Rückfrage: Der Knopf beginnt einen neuen Speicherplatz in Akt 1. Die Rückfrage sagt
 * vorher, was bleibt und was neu beginnt, und dass der fertige Spielstand in der Ladeliste bleibt;
 * so tippt niemand aus Versehen aus dem Nachspiel zurück an den Anfang.
 * Warum die Wahl hier: Wer die Geschichte kennt, darf Held oder Heldin und Rivale oder Rivalin neu
 * wählen (dieselben Knöpfe wie auf der Startkarte, Heldwahl.tsx) und sich mit einer Kartenregel
 * mehr Widerstand holen (regeln/kartenregel.ts). Vorgabe ist der alte Stand mit allen Karten.
 * Rolle im Gesamtbild: Hauptmenue.tsx zeigt ihn unter „Fortsetzen“ für den zuletzt gespielten
 * Stand, Spielmenue.tsx in der Welt; beide nur, wenn der Abspann gesehen wurde
 * (`neuesSpielPlusMoeglich`) oder auf dem Gerät des Autors in einer Testfassung (Testabkürzung,
 * testende.ts). Den neuen Stand legt AbenteuerAnsicht.tsx an.
 * Bedienung wie die Löschrückfrage der Ladeliste: Pixelknöpfe, die Rückfrage als Warnung, die
 * Zurück-Taste heißt dort „Nein“ (app/blattstapel.ts).
 * Abhängigkeiten: app/blattstapel.ts, i18n, regeln/durchlauf.ts, regeln/kartenregel.ts,
 * Heldwahl.tsx, testende.ts.
 */
import { useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import {
  durchlaufDes,
  neuesSpielPlusMoeglich,
  vorgabeDerWahl,
  type Spielpluswahl,
} from "../regeln/durchlauf";
import { KARTENREGELN } from "../regeln/kartenregel";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { Heldwahl, Rivalwahl } from "./Heldwahl";
import { testknoepfeAn } from "./testende";

/**
 * Zeigt der Knopf sich für diesen Stand? Nach dem Abspann immer; vorher nur als Testabkürzung des
 * Autors (Testfassung auf seinem Gerät), damit er Spiel+ prüfen kann, ohne durchzuspielen.
 */
function sichtbarFuer(stand: Abenteuerstand): { readonly zeigen: boolean; readonly test: boolean } {
  if (neuesSpielPlusMoeglich(stand)) return { zeigen: true, test: false };
  const test = testknoepfeAn();
  return { zeigen: test, test };
}

/** Die Wahl der Kartenregel als Reihe von Knöpfen (wie die Zeitklassen der Deckwahl). */
function Kartenregelwahl({
  wahl,
  beiWahl,
}: {
  readonly wahl: Spielpluswahl;
  readonly beiWahl: (wahl: Spielpluswahl) => void;
}) {
  return (
    <fieldset className="abenteuer-heldwahl" data-testid="abenteuer-kartenregel">
      <legend>{t("abenteuer.durchlauf.kartenFrage")}</legend>
      {KARTENREGELN.map((regel) => (
        <button
          key={regel}
          type="button"
          className="knopf-zweit"
          aria-pressed={wahl.kartenregel === regel}
          data-testid={`abenteuer-kartenregel-${regel}`}
          onClick={() => beiWahl({ ...wahl, kartenregel: regel })}
        >
          {t(`abenteuer.durchlauf.karten.${regel}`)}
        </button>
      ))}
    </fieldset>
  );
}

/**
 * Der Knopf mit Rückfrage und Wahl; ohne gesehenen Abspann nichts (außer Testabkürzung).
 * Eingaben: der Stand, aus dem der neue Durchlauf entsteht, und was „Ja“ mit der Wahl auslöst.
 * Beispiel: Stand mit abschiedGesehen in Durchlauf 1 → Knopf „Neues Spiel+“, Rückfrage nennt
 * „Durchlauf 2“, darunter Figur, Rivale und Karten.
 */
export function NeuesSpielPlus({
  stand,
  beiStart,
}: {
  readonly stand: Abenteuerstand | null;
  readonly beiStart: (stand: Abenteuerstand, wahl: Spielpluswahl) => void;
}) {
  const [wahl, setzeWahl] = useState<Spielpluswahl | null>(null);
  // Zurück-Taste bei offener Rückfrage wie „Nein“.
  useZurueckSchliesst(wahl !== null, () => setzeWahl(null));
  if (!stand) return null;
  const sicht = sichtbarFuer(stand);
  if (!sicht.zeigen) return null;
  return (
    <>
      <button
        type="button"
        className="knopf-zweit"
        data-testid="abenteuer-neues-spiel-plus"
        aria-expanded={wahl !== null}
        onClick={() => setzeWahl(wahl ? null : vorgabeDerWahl(stand))}
      >
        {t("abenteuer.durchlauf.knopf")}
        {sicht.test && ` ${t("abenteuer.durchlauf.test")}`}
      </button>
      {wahl && (
        <div
          className="abenteuer-platz-frage"
          role="alert"
          data-testid="abenteuer-neues-spiel-plus-frage"
        >
          <p>{t("abenteuer.durchlauf.frage", { durchlauf: durchlaufDes(stand) + 1 })}</p>
          <Heldwahl figur={wahl.figur} beiWahl={(figur) => setzeWahl({ ...wahl, figur })} />
          <Rivalwahl rivalin={wahl.rivalin} beiWahl={(r) => setzeWahl({ ...wahl, rivalin: r })} />
          <Kartenregelwahl wahl={wahl} beiWahl={setzeWahl} />
          <button
            type="button"
            className="knopf-haupt"
            data-testid="abenteuer-neues-spiel-plus-ja"
            onClick={() => {
              setzeWahl(null);
              beiStart(stand, wahl);
            }}
          >
            {t("abenteuer.durchlauf.ja")}
          </button>
          <button type="button" className="knopf-zweit" onClick={() => setzeWahl(null)}>
            {t("abenteuer.ladeliste.nein")}
          </button>
        </div>
      )}
    </>
  );
}
