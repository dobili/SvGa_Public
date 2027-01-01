/**
 * „Einstellungen“ im Hauptmenü als eigene Seite (Befund des Autors, 1.1.2027).
 *
 * Warum: Der Knopf öffnete das Spielmenü mit „Weiterspielen“, „Hilfe“ und „Zurück zur App“ über der
 * oberen Hälfte des Hauptmenüs. Hier steht gleich, was der Leser sucht: Ton, Joystick, Ambrose am
 * Brett und das Spielpaket (Menueeinstellungen.tsx). „Problem melden“, Rechtliches und der Weg zur App
 * sind im Hauptmenü eigene Knöpfe; es geht also nichts verloren.
 * Rolle im Gesamtbild: ersetzt das Hauptmenü wie die Ladeliste (Hauptmenue.tsx), Nacht als Grund.
 * „Zurück“ und die Zurück-Taste führen ins Hauptmenü. In der Welt bleibt es beim Spielmenü.
 * Abhängigkeiten: app/blattstapel.ts, i18n, Menueeinstellungen.tsx, hauptmenue.css.
 */
import { useEffect, useRef } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import { Menueeinstellungen } from "./Menueeinstellungen";
import "../spielmenue.css";

/** Die Seite; `beiLoeschen` löscht das Spielpaket, `beiZurueck` führt ins Hauptmenü. */
export function Einstellungsseite({
  beiLoeschen,
  beiZurueck,
}: {
  readonly beiLoeschen: () => void;
  readonly beiZurueck: () => void;
}) {
  const titel = useRef<HTMLHeadingElement>(null);
  useZurueckSchliesst(true, beiZurueck);
  useEffect(() => {
    titel.current?.focus();
  }, []);
  return (
    <section
      className="abenteuer-hauptmenue abenteuer-ladeliste"
      data-testid="abenteuer-einstellungsseite"
      aria-labelledby="abenteuer-einstellungsseite-titel"
    >
      <h2 id="abenteuer-einstellungsseite-titel" ref={titel} tabIndex={-1}>
        {t("abenteuer.hauptmenue.einstellungen")}
      </h2>
      <div className="abenteuer-einstellungskarte">
        <Menueeinstellungen beiLoeschen={beiLoeschen} />
      </div>
      <button
        type="button"
        className="knopf-zweit"
        data-testid="abenteuer-einstellungsseite-zurueck"
        onClick={beiZurueck}
      >
        {t("abenteuer.ladeliste.zurueck")}
      </button>
    </section>
  );
}
