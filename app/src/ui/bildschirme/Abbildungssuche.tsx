/**
 * Bildschirm „Abbildung suchen“: ein Suchfeld, darunter die Treffer als Diagramme mit ihrer
 * Unterschrift; ein Tipp öffnet die Abbildung.
 *
 * Rolle im Gesamtbild: Eintrag im Bereich Nachschlagen (22.12.2026), Ansicht „zusatz“ mit der
 * Kennung „abbildungssuche“ (app/zusatzansichten.ts). Der Suchtext bleibt für die Sitzung gemerkt,
 * damit man nach einer Abbildung zurück zu denselben Treffern kommt.
 * Abhängigkeiten: daten/abbildungssuche.ts, nachschlagen/steckbriefdaten.ts, Brett, i18n.
 */
import { useMemo, useState } from "react";
import { useNavigation } from "../../app/navigationsKontext";
import { istSuchbar, sucheAbbildungen, unterschriftstext } from "../../daten/abbildungssuche";
import type { Abbildung, Kapitel } from "../../daten/laden";
import { t, tZahl } from "../../i18n/sprache";
import { Brett } from "../brett/Brett";
import { buchmarkierungen } from "../komponenten/abbildung/buchmarkierungen";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { useDaten } from "../komponenten/bausteine/useDaten";
import { ladeAlleKapitel } from "../komponenten/nachschlagen/steckbriefdaten";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import "../stil/abbildungssuche.css";

/** Merker für den Suchtext (nur diese Sitzung, nur dieser Browser). */
const MERKER_SUCHTEXT = "abbildungssuche-text";
/** So viele Diagramme zeigt die Liste auf einmal; „Weitere zeigen“ legt so viele nach. */
const JE_SCHUB = 20;

function gemerkterText(): string {
  try {
    return sessionStorage.getItem(MERKER_SUCHTEXT) ?? "";
  } catch {
    // Ohne Zugriff auf den Sitzungsspeicher (privates Fenster) beginnt die Suche leer.
    return "";
  }
}

function merkeText(text: string): void {
  try {
    sessionStorage.setItem(MERKER_SUCHTEXT, text);
  } catch {
    // Merken ist nur Bequemlichkeit; ohne Speicher beginnt die Suche beim nächsten Mal leer.
  }
}

/** Ein Treffer: kleines Diagramm, Nummer und Unterschrift als Knopf. */
function Treffer({ abbildung }: { abbildung: Abbildung }) {
  const { navigiere } = useNavigation();
  const titel = t("abbildung.titel", { nummer: abbildung.id });
  return (
    <li>
      <button
        type="button"
        className="suchtreffer"
        onClick={() => navigiere({ bildschirm: "abbildung", nummer: abbildung.id })}
      >
        <span className="suchtreffer-brett" aria-hidden="true">
          <Brett
            fen={abbildung.fen}
            markierungen={buchmarkierungen(abbildung)}
            koordinaten={false}
            beschriftung={titel}
          />
        </span>
        <span className="suchtreffer-text">
          <strong>{titel}</strong>
          <span>{unterschriftstext(abbildung)}</span>
        </span>
      </button>
    </li>
  );
}

/** Die Treffer in Schüben, oben ihre Zahl. */
function Trefferliste({ kapitel, text }: { kapitel: readonly Kapitel[]; text: string }) {
  const [schuebe, setzeSchuebe] = useState(1);
  const treffer = useMemo(() => sucheAbbildungen(kapitel, text), [kapitel, text]);
  if (treffer.length === 0)
    return (
      <p className="hinweis" role="status">
        {t("abbildungssuche.keine")}
      </p>
    );
  const sichtbar = treffer.slice(0, schuebe * JE_SCHUB);
  return (
    <>
      <p className="hinweis" role="status" data-testid="abbildungssuche-zahl">
        {tZahl("abbildungssuche.treffer", treffer.length, { anzahl: treffer.length })}
      </p>
      <ul className="suchtrefferliste">
        {sichtbar.map((a) => (
          <Treffer key={a.id} abbildung={a} />
        ))}
      </ul>
      {sichtbar.length < treffer.length && (
        <button type="button" className="knopf-zweit" onClick={() => setzeSchuebe(schuebe + 1)}>
          {t("abbildungssuche.mehr")}
        </button>
      )}
    </>
  );
}

/** Der Bildschirm. Beispiel: „Fesselung“ → alle Abbildungen, deren Unterschrift das Wort enthält. */
export function Abbildungssuche() {
  const kapitel = useDaten(ladeAlleKapitel, "alle-kapitel");
  const [text, setzeText] = useState(gemerkterText);
  const aendereText = (neu: string) => {
    setzeText(neu);
    merkeText(neu);
  };
  return (
    <div className="bildschirm" data-testid="abbildungssuche">
      <Kopfzeile titel={t("abbildungssuche.titel")} zurueckText={t("nachschlagen.titel")} />
      <input
        type="search"
        className="suchfeld"
        aria-label={t("abbildungssuche.feld")}
        placeholder={t("abbildungssuche.beispiel")}
        value={text}
        onChange={(ereignis) => aendereText(ereignis.target.value)}
      />
      {!istSuchbar(text) && <p className="hinweis">{t("abbildungssuche.einleitung")}</p>}
      {kapitel.art === "laedt" && <p className="lade">…</p>}
      {kapitel.art === "fehler" && <Ladefehler meldung={kapitel.meldung} />}
      {kapitel.art === "fertig" && istSuchbar(text) && (
        <Trefferliste key={text} kapitel={kapitel.wert} text={text} />
      )}
    </div>
  );
}
