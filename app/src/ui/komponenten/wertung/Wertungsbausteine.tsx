/**
 * Bausteine der Wertung: Kopf mit ⓘ und Maßstab, die drei Kacheln je Zeitklasse und der
 * Leerzustand ohne gewertete Partie.
 *
 * Rolle im Gesamtbild: Seit dem Umbau des Profils (22.12.2026) an zwei Stellen: in der Übersicht
 * (profilseiten/Wertungsuebersicht.tsx) und auf der Seite „Wertung“ (Wertungskarte.tsx).
 * Abhängigkeiten: wertungskacheln.ts, fortschritt/wertungsmassstab.ts, Infoblase, Leerzustand,
 * Navigation, i18n, Stil in ui/stil/wertungskarte.css.
 */
import { Play } from "lucide-react";
import { useNavigation } from "../../../app/navigationsKontext";
import { t, tZahl } from "../../../i18n/sprache";
import type { Wertungstempo } from "../../../spiel/elomodell";
import "../../stil/wertungskarte.css";
import { MitInfoblase } from "../bausteine/Infoblase";
import { Leerzustand } from "../bausteine/Leerzustand";
import { Titelsymbol } from "../bausteine/Titelsymbol";
import { grenzText, type Wertungsmassstab } from "../fortschritt/wertungsmassstab";
import { zeitklassenname } from "../fortschritt/wertungstext";
import { zahlInMassstab, type Wertungskachel } from "./wertungskacheln";

/** Steht für eine Zahl ohne Entsprechung im Maßstab. */
const OHNE_ZAHL = "–";

/** Die Zahl einer Kachel als Text: „1310“, „≈ 1460“, „unter 1660“, „über 2480“ (FIDE) oder „–“. */
function kachelzahl(kachel: Wertungskachel, massstab: Wertungsmassstab): string {
  if (kachel.wert === null) return OHNE_ZAHL;
  const zahl = zahlInMassstab(kachel.tempo, kachel.wert, massstab);
  if (zahl === null) return grenzText(kachel.tempo, kachel.wert, massstab) ?? OHNE_ZAHL;
  return kachel.geschaetzt ? t("profil.wertung.ungefaehr", { zahl }) : String(zahl);
}

/**
 * Überschrift „Deine Wertung“ mit ⓘ (Weniger Text P2, 31.10.2026): Die Regeln, welche Partien
 * zählen, und dass die Wertung je Zeitklasse getrennt steht, stehen vollständig in der Blase.
 */
function TitelMitRegeln() {
  return (
    <MitInfoblase
      zeile={
        <h2 className="karte-titel">
          <Titelsymbol art="wertung" />
          {t("profil.wertung.titel")}
        </h2>
      }
      thema={t("profil.wertung.titel")}
      erklaerung={
        <>
          <p>{t("profil.wertung.einladung")}</p>
          <p>{t("profil.wertung.welchePartien")}</p>
        </>
      }
    />
  );
}

/** Kopf der Karte: Titel mit ⓘ und der gewählte Maßstab mit Hinweis auf die Einstellungen. */
export function Wertungskopf({ massstab }: { massstab: Wertungsmassstab }) {
  return (
    <>
      <TitelMitRegeln />
      <p className="hinweis" data-testid="wertung-massstab">
        {t("profil.wertung.massstab", { liste: t(`wertung.massstab.${massstab}`) })}
      </p>
    </>
  );
}

/** Eine Kachel: Zeitklasse, Zahl, „3 Partien“ oder „geschätzt“; ein Tipp wählt sie. */
function Kachel({
  kachel,
  massstab,
  gewaehlt,
  beiWahl,
}: {
  kachel: Wertungskachel;
  massstab: Wertungsmassstab;
  /** null: Die Kachel ist ein Weg, keine Auswahl (Profil). */
  gewaehlt: boolean | null;
  beiWahl: (tempo: Wertungstempo) => void;
}) {
  const zusatz = kachel.geschaetzt
    ? t("profil.wertung.geschaetzt")
    : tZahl("profil.wertung.partien", kachel.partien, { anzahl: kachel.partien });
  return (
    <button
      type="button"
      className={`wertungskachel${gewaehlt ? " gewaehlt" : ""}${kachel.geschaetzt ? " geschaetzt" : ""}`}
      aria-pressed={gewaehlt ?? undefined}
      data-testid={`wertung-kachel-${kachel.tempo}`}
      onClick={() => beiWahl(kachel.tempo)}
    >
      <span className="wertungskachel-klasse">{zeitklassenname(kachel.tempo)}</span>
      <span className="wertungskachel-zahl" data-testid={`wertung-zahl-${kachel.tempo}`}>
        {kachelzahl(kachel, massstab)}
      </span>
      <span className="wertungskachel-zusatz">{zusatz}</span>
    </button>
  );
}

/**
 * Ohne gewertete Partie: leere Zeitkacheln, „Noch keine Wertung.“ und „Erste Partie“ (Weniger
 * Text P1); der frühere Einladungssatz und die Regeln stehen im ⓘ der Überschrift.
 */
export function Wertungseinladung() {
  const { wechsleBereich } = useNavigation();
  return (
    <section className="karte wertung" data-testid="wertung" data-tour="einstellungen-wertung">
      <TitelMitRegeln />
      <Leerzustand
        bild="zeitkacheln"
        zeile={t("wenigertext.seiten.wertung.leer")}
        testid="wertung-einladung"
        knopf={{
          text: t("wenigertext.seiten.knopf.erstePartie"),
          symbol: Play,
          beiTipp: () => wechsleBereich("spielen"),
          haupt: true,
        }}
      />
    </section>
  );
}

/**
 * Die drei Kacheln nebeneinander; `gewaehlt` ist im Profil null (dort führt ein Tipp zur Seite).
 * Beispiel: 1500 aus drei Schnellschach-Partien → „≈ 1300“, „1500 · 3 Partien“, „≈ 1650“.
 */
export function Wertungskachelreihe({
  kacheln,
  massstab,
  gewaehlt,
  beiWahl,
}: {
  kacheln: readonly Wertungskachel[];
  massstab: Wertungsmassstab;
  gewaehlt: Wertungstempo | null;
  beiWahl: (tempo: Wertungstempo) => void;
}) {
  return (
    <div className="wertungskacheln" role="group" aria-label={t("profil.wertung.zeitklassen")}>
      {kacheln.map((k) => (
        <Kachel
          key={k.tempo}
          kachel={k}
          massstab={massstab}
          gewaehlt={gewaehlt === null ? null : k.tempo === gewaehlt}
          beiWahl={beiWahl}
        />
      ))}
    </div>
  );
}
