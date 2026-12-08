/**
 * Hülle, die eine Karte im Profil mit einem kleinen Pfeil zu- und wieder aufklappt (Wunsch des
 * Autors, 7.12.2026: „Dann kann jeder für sich immer entscheiden, welche der Menüs er häufiger
 * sehen will und welche nicht.“ Anlass: „Dein Aussehen“ nimmt viel Platz und ändert sich selten).
 *
 * Rolle im Gesamtbild: Ich.tsx und Profilkarten.tsx legen sie um jede Karte; die Karten selbst
 * bleiben unverändert. Offen liegt der Pfeil oben rechts auf der Karte (die erste Zeile der Karte
 * hält ihm per Stil Platz frei, auch neben ⓘ und Zähler); zu steht nur eine schmale Karte mit
 * Zeichen, Titel und Pfeil, die ganz antippbar ist. Die Wahl merkt sich das Gerät
 * (klappzustand.ts).
 * Abhängigkeiten: klappzustand.ts, Titelsymbol, lucide-react, i18n, Stil in ui/stil/klappkarte.css.
 */
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState, type ReactNode } from "react";
import { t } from "../../../i18n/sprache";
import { Titelsymbol, type Abschnittsart } from "../bausteine/Titelsymbol";
import { liesEingeklappt, schalteEingeklappt } from "./klappzustand";

/** Größe des Pfeils (Bildpunkte), wie die Zeichen der Titel. */
const PFEILGROESSE = 18;

/**
 * Zeigt die Karte mit Pfeil zum Zuklappen oder, zugeklappt, nur ihren Titel.
 *
 * Eingaben: Kennung (Merker, Testkennung), Titel wie auf der Karte, wahlweise ihr Titelzeichen,
 * die Karte selbst.
 * Beispiel: <Klappkarte kennung="extras" titel="Dein Aussehen"><ExtrasKarte /></Klappkarte>.
 * Sonderfälle: Zeichnet die Karte gerade nichts (Fortschritt lädt noch), blendet der Stil auch den
 * Pfeil aus. Zugeklappt wird die Karte gar nicht gebaut; aufgeklappt beginnt sie neu (offene
 * Aufklapper darin sind wieder zu).
 */
export function Klappkarte({
  kennung,
  titel,
  symbol,
  children,
}: {
  kennung: string;
  titel: string;
  symbol?: Abschnittsart;
  children: ReactNode;
}) {
  const [zu, setzeZu] = useState(() => liesEingeklappt().has(kennung));
  const umschalten = () => setzeZu(schalteEingeklappt(kennung));
  if (zu)
    return (
      <section className="karte klappkarte-zu" data-testid={`klappkarte-zu-${kennung}`}>
        <button
          type="button"
          className="klappkarte-zeile"
          aria-expanded={false}
          aria-label={t("profil.klappen.auf", { titel })}
          onClick={umschalten}
        >
          <span className="karte-titel">
            {symbol && <Titelsymbol art={symbol} />}
            {titel}
          </span>
          <ChevronDown size={PFEILGROESSE} aria-hidden="true" />
        </button>
      </section>
    );
  return (
    <div className="klappkarte" data-testid={`klappkarte-${kennung}`}>
      {children}
      <button
        type="button"
        className="klappkarte-pfeil"
        data-tour="profil-klappen"
        aria-expanded={true}
        aria-label={t("profil.klappen.zu", { titel })}
        onClick={umschalten}
      >
        <ChevronUp size={PFEILGROESSE} aria-hidden="true" />
      </button>
    </div>
  );
}
