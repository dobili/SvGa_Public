/**
 * Das Tagesrätsel in der Oberwelt (Erweiterung, 6.12.2026): die Zeile im Tagebuch mit „Lösen“ und
 * die Ergebniskarte danach mit Serie, Münzen und einem Satz von Ambrose (nach dem Abschied von
 * Mr. Abernathy), als Sprechblase mit Porträt wie in der Rätselansicht.
 *
 * Rolle im Gesamtbild: reine Anzeige. Die Zeile steht oben auf der Aufgabenseite des Tagebuchs
 * (oberwelt/TagebuchSeiten.tsx), „Lösen“ startet über die Oberwelt die Runde TAGESRAETSEL
 * (useAufgabenrunde.ts, auftraege.ts); die Karte zeigt Ergebniskarten.tsx statt der Rundenkarte.
 * Regeln in regeln/tagesraetsel.ts.
 * Abhängigkeiten: regeln/tagesraetsel.ts, regeln/tageskalender.ts, anbindung/Raetselanzeige.tsx,
 * texte/texte.ts.
 */
import { Raetselmeldung } from "../anbindung/Raetselanzeige";
import { tagDesGeraets } from "../regeln/tageskalender";
import { serieHeute, tagesraetselFrei, tagesraetselOffen } from "../regeln/tagesraetsel";
import type { Tagesraetselergebnis } from "../schnittstelle/aufgaben";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Aufgabenkarte } from "./Aufgabenkarte";

/** Ambrose erscheint in Sprechblasen als Geist (wie in der Rätselansicht). */
const AMBROSE = "ambrose";

/** „Serie: 1 Tag“ oder „Serie: 3 Tage“; bei 0 nichts. */
function serietext(serie: number): string {
  if (serie <= 0) return "";
  return tSpiel(serie === 1 ? "tagesraetsel.serie.eins" : "tagesraetsel.serie.mehr", {
    anzahl: serie,
  });
}

/**
 * Die Zeile im Tagebuch, ab dem Einstieg (erste bestandene Clubrunde). Offen: „Mr. Abernathys
 * Rätsel des Tages wartet“ mit „Lösen“; gespielt: „Morgen kommt das nächste“. Die Serie steht dabei.
 * Beispiel: Serie 3, heute offen → „Tagesrätsel – … Serie: 3 Tage“ und der Knopf.
 */
export function Tagesraetselzeile({
  stand,
  beiLoesen,
}: {
  readonly stand: Abenteuerstand;
  readonly beiLoesen: () => void;
}) {
  if (!tagesraetselFrei(stand)) return null;
  const tag = tagDesGeraets(new Date());
  const offen = tagesraetselOffen(stand.dialogvariablen, tag);
  const serie = serietext(serieHeute(stand.dialogvariablen, tag));
  return (
    <Aufgabenkarte
      symbol="partien"
      titel={tSpiel("tagebuch.tagesraetsel.titel")}
      testid="abenteuer-tagesraetsel"
      text={
        <>
          {tSpiel(offen ? "tagebuch.tagesraetsel.offen" : "tagebuch.tagesraetsel.erledigt")}
          {serie && ` ${serie}`}
        </>
      }
      knopf={
        offen && (
          <button
            type="button"
            className="knopf-zweit"
            data-testid="abenteuer-tagesraetsel-loesen"
            onClick={beiLoesen}
          >
            {tSpiel("tagebuch.tagesraetsel.loesen")}
          </button>
        )
      }
    />
  );
}

/**
 * Die Ergebniskarte des Tagesrätsels: gelöst mit Münzen oder verfehlt, die Serie (oder der Hinweis,
 * dass heute schon gewertet war), der Satz des Tages und „Weiter“. Kein „Noch einmal“: ein Versuch
 * je Tag. Beispiel: gelöst, Serie 7 → „Gelöst! 30 Münzen.“, „Serie: 7 Tage“, Ambrose: „…“.
 */
export function Tagesraetselkarte({
  ergebnis,
  beiWeiter,
}: {
  readonly ergebnis: Tagesraetselergebnis;
  readonly beiWeiter: () => void;
}) {
  const { geloest, gewertet, muenzen, serie, sprecher, satz } = ergebnis;
  const kopf =
    geloest && gewertet
      ? "tagesraetsel.geloest"
      : geloest
        ? "tagesraetsel.geloestOhne"
        : "tagesraetsel.verfehlt";
  const ratgeber = {
    sprecher,
    name: tSpiel(`figur.${sprecher}.name`),
    geist: sprecher === AMBROSE,
  };
  return (
    <section
      className="abenteuer-ergebnis"
      role="status"
      data-testid="abenteuer-tagesraetsel-ergebnis"
    >
      <p>
        <strong>{tSpiel(kopf, { muenzen })}</strong>
      </p>
      <p>{gewertet ? serietext(serie) : tSpiel("tagesraetsel.schonGewertet")}</p>
      <Raetselmeldung richtig={geloest} text={tSpiel(satz)} ratgeber={ratgeber} />
      <button type="button" className="knopf-haupt" onClick={beiWeiter}>
        {tSpiel("ergebnis.weiter")}
      </button>
    </section>
  );
}
