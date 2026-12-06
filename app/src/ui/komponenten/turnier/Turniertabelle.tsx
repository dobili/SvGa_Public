/**
 * Tabelle, Paarungen und Historie des Monatsturniers (Wunsch des Autors, 6.12.2026).
 *
 * Rolle im Gesamtbild: Bausteine der Seite „Monatsturnier“ (spielstart/seiten/TurnierSeite.tsx).
 * Die Tabelle zeigt Platz, Porträt, Name, Punkte, Partien und Feinwertung Sonneborn-Berger, die
 * eigene Zeile hervorgehoben; darunter die Paarungen je Runde mit Ergebnis, offene eigene Partien
 * mit Knopf „Spielen“. Die Rechnung steht in training/turniertabelle.ts.
 * Abhängigkeiten: training/turniertabelle.ts, training/monatsturnier.ts, GegnerBild,
 * profil/Spielerbild, turnierangaben.ts, i18n, Stil turnier.css.
 */
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import type { Punktwert } from "../../../spiel/wertung";
import { LESER, type Monatsturnier, type Turnierehrung } from "../../../training/monatsturnier";
import { paarungen, turniertabelle, type Paarung } from "../../../training/turniertabelle";
import { Spielerbild } from "../../profil/Spielerbild";
import { GegnerBild } from "../gegner/GegnerBild";
import { zeitartname } from "../bausteine/zeitartzeichen";
import { feinwertungText, monatMitJahr, punkteText, teilnehmername } from "./turnierangaben";

/** Das Bild eines Teilnehmers: Porträt des Lesers oder des Bots. */
function Teilnehmerbild({ teilnehmer }: { teilnehmer: string }) {
  const profil = useSpeicher((z) => z.daten.profil);
  if (teilnehmer === LESER) return <Spielerbild profil={profil} />;
  return <GegnerBild bot={teilnehmer} eigene={[]} name={teilnehmername(teilnehmer)} />;
}

/**
 * Die Tabelle. Beispiel: nach zwei Partien sechs Zeilen, der Leser mit 1½ Punkten auf Platz 2.
 */
export function Tabelle({ turnier, jetzt }: { turnier: Monatsturnier; jetzt: Date }) {
  const zeilen = turniertabelle(turnier, jetzt);
  return (
    <table className="turniertabelle" data-testid="turniertabelle">
      <caption className="nur-vorlesen">{t("turnier.tabelle")}</caption>
      <thead>
        <tr>
          <th scope="col">{t("turnier.spalte.platz")}</th>
          <th scope="col" colSpan={2}>
            {t("turnier.spalte.name")}
          </th>
          <th scope="col">{t("turnier.spalte.punkte")}</th>
          <th scope="col">{t("turnier.spalte.partien")}</th>
          <th scope="col">
            <abbr title={t("turnier.spalte.feinLang")}>{t("turnier.spalte.fein")}</abbr>
          </th>
        </tr>
      </thead>
      <tbody>
        {zeilen.map((z) => (
          <tr
            key={z.teilnehmer}
            className={z.teilnehmer === LESER ? "turnier-ich" : undefined}
            data-testid={z.teilnehmer === LESER ? "turnier-eigene-zeile" : undefined}
          >
            <td className="turnier-zahl">{z.platz}</td>
            <td className="turnier-bild">
              <Teilnehmerbild teilnehmer={z.teilnehmer} />
            </td>
            <td className="turnier-name">{teilnehmername(z.teilnehmer)}</td>
            <td className="turnier-zahl turnier-punkte">{punkteText(z.punkte)}</td>
            <td className="turnier-zahl">{z.partien}</td>
            <td className="turnier-zahl">{feinwertungText(z.feinwertung)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Ergebnis als „1 : 0“, „½ : ½“ oder „–“ (offen). */
function ergebnisText(weiss: Punktwert | null): string {
  if (weiss === null) return t("turnier.offen");
  return `${punkteText(weiss)} : ${punkteText(1 - weiss)}`;
}

/** Eine Paarung; eine offene eigene Partie bekommt den Knopf „Spielen“. */
function Paarungszeile({ p, spiele }: { p: Paarung; spiele: ((bot: string) => void) | null }) {
  const eigene = p.weiss === LESER || p.schwarz === LESER;
  const bot = p.weiss === LESER ? p.schwarz : p.weiss;
  return (
    <li className={eigene ? "turnier-paarung turnier-ich" : "turnier-paarung"}>
      <span className="turnier-paar">
        {teilnehmername(p.weiss)} – {teilnehmername(p.schwarz)}
      </span>
      {eigene && p.weissPunkte === null && spiele ? (
        <button
          type="button"
          className="knopf-link"
          data-testid={`turnier-spiele-${bot}`}
          onClick={() => spiele(bot)}
        >
          {t("turnier.spielen")}
        </button>
      ) : (
        <span className="turnier-ergebnis">{ergebnisText(p.weissPunkte)}</span>
      )}
    </li>
  );
}

/** Die Paarungen je Runde; `spiele` null, wenn keine Partie mehr beginnen kann. */
export function Paarungen({
  turnier,
  jetzt,
  spiele,
}: {
  turnier: Monatsturnier;
  jetzt: Date;
  spiele: ((bot: string) => void) | null;
}) {
  const liste = paarungen(turnier, jetzt);
  const runden = [...new Set(liste.map((p) => p.runde))];
  return (
    <div className="turnier-runden" data-testid="turnier-paarungen">
      {runden.map((runde) => (
        <section key={runde} className="turnier-runde">
          <h3>{t("turnier.runde", { runde })}</h3>
          <ul>
            {liste
              .filter((p) => p.runde === runde)
              .map((p) => (
                <Paarungszeile key={`${p.weiss}-${p.schwarz}`} p={p} spiele={spiele} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Die Turnierhistorie, neueste zuerst. Beispiel: „November 2026 · Schnellschach: Platz 2, 3½ Punkte“. */
export function Historie({ historie }: { historie: readonly Turnierehrung[] }) {
  if (historie.length === 0) return null;
  return (
    <section className="karte" data-testid="turnier-historie">
      <h2 className="karte-titel">{t("turnier.historie")}</h2>
      <ul className="turnier-historie">
        {[...historie].reverse().map((e) => (
          <li key={e.monat} className={e.platz === 1 ? "turnier-sieg" : undefined}>
            <span>
              {monatMitJahr(e.monat)} · {zeitartname(e.tempo)}
            </span>
            <strong>{t("turnier.ehrung", { platz: e.platz, punkte: punkteText(e.punkte) })}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
