/**
 * Die Zeilen im Profil: je Unterseite Zeichen, Name und Stand; ein Tipp öffnet sie. Das Bot-Album
 * hat seinen eigenen Bildschirm und öffnet ihn direkt.
 *
 * Rolle im Gesamtbild: Umbau des Profils (22.12.2026), statt der langen Reihe voller Karten.
 * Abhängigkeiten: profilstaende.ts, kennungen.ts, botalbum.ts, Navigation, i18n, lucide-react,
 * Stil in ui/stil/profilseiten.css.
 */
import {
  Bot,
  CalendarDays,
  Medal,
  Palette,
  Route,
  ScrollText,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { Ansicht } from "../../../app/stapel";
import { useNavigation } from "../../../app/navigationsKontext";
import { t, type Textschluessel } from "../../../i18n/sprache";
import "../../stil/profilseiten.css";
import { BOTALBUM } from "../botalbum/botalbum";
import { profilansicht } from "./kennungen";
import {
  useAussehenstand,
  useBotstand,
  useErfolgsstand,
  usePartienstand,
  useRekordzeile,
  useWegstand,
  useWertungszeile,
} from "./profilstaende";

/** Größe des Zeichens links (Bildpunkte); den Pfeil rechts bringt der Stil des Eintrags mit. */
const ZEICHENGROESSE = 24;

/** Eine Zeile; `useStand` ist ein Hook, weil jede Zahl anders entsteht. */
interface Zeile {
  readonly kennung: string;
  readonly symbol: LucideIcon;
  readonly name: Textschluessel;
  readonly useStand: () => string;
  readonly ziel: Ansicht;
  /** Ziel-Kennung für die Tour (tour/touren.ts). */
  readonly tour: string;
}

/** Die Zeilen in ihrer Reihenfolge; eine neue ist ein Eintrag mehr. */
const ZEILEN: readonly Zeile[] = [
  {
    kennung: "wertung",
    symbol: Trophy,
    name: "profilseiten.wertung",
    useStand: useWertungszeile,
    ziel: profilansicht("profil-wertung"),
    tour: "profil-zeile-wertung",
  },
  {
    kennung: "erfolge",
    symbol: Medal,
    name: "profilseiten.erfolge",
    useStand: useErfolgsstand,
    ziel: profilansicht("profil-erfolge"),
    tour: "profil-zeile-erfolge",
  },
  {
    kennung: "rekorde",
    symbol: CalendarDays,
    name: "profilseiten.rekorde",
    useStand: useRekordzeile,
    ziel: profilansicht("profil-rekorde"),
    tour: "profil-zeile-rekorde",
  },
  {
    kennung: "weg",
    symbol: Route,
    name: "profilseiten.weg",
    useStand: useWegstand,
    ziel: profilansicht("profil-weg"),
    tour: "profil-zeile-weg",
  },
  {
    kennung: "aussehen",
    symbol: Palette,
    name: "profilseiten.aussehen",
    useStand: useAussehenstand,
    ziel: profilansicht("profil-aussehen"),
    tour: "profil-zeile-aussehen",
  },
  {
    kennung: "botalbum",
    symbol: Bot,
    name: "botalbum.karte.titel",
    useStand: useBotstand,
    ziel: { bildschirm: "zusatz", kennung: BOTALBUM },
    tour: "profil-botalbum",
  },
  {
    kennung: "partien",
    symbol: ScrollText,
    name: "profilseiten.partien",
    useStand: usePartienstand,
    ziel: profilansicht("profil-partien"),
    tour: "profil-zeile-partien",
  },
];

function Profilzeile({ zeile }: { zeile: Zeile }) {
  const { navigiere } = useNavigation();
  const stand = zeile.useStand();
  const Symbol = zeile.symbol;
  return (
    <li>
      <button
        type="button"
        className="nachschlage-eintrag profilzeile"
        data-testid={`profilzeile-${zeile.kennung}`}
        data-tour={zeile.tour}
        onClick={() => navigiere(zeile.ziel)}
      >
        <span className="nachschlage-symbol" aria-hidden="true">
          <Symbol size={ZEICHENGROESSE} />
        </span>
        <span className="kapitel-text">
          <span className="kapitel-titel">{t(zeile.name)}</span>
          <span className="kapitel-zusatz">{stand}</span>
        </span>
      </button>
    </li>
  );
}

/** Die Liste. Beispiel: „Erfolge · 12 von 48 Orden und Abzeichen“, „Partien · 11 Partien“. */
export function Profilzeilen() {
  return (
    <nav aria-label={t("profilseiten.liste")}>
      <ul className="profilzeilen">
        {ZEILEN.map((zeile) => (
          <Profilzeile key={zeile.kennung} zeile={zeile} />
        ))}
      </ul>
    </nav>
  );
}
