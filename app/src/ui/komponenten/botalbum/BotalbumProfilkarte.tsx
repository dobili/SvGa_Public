/**
 * Karte „Bot-Album“ im Profil (Sammelalbum der Bots, Wunsch des Autors, 6.12.2026; PROFILKARTEN
 * Rang 45): wie viele der Bots besiegt sind, eine Reihe der zuletzt besiegten Porträts und der Weg
 * ins Album.
 *
 * Rolle im Gesamtbild: Immer sichtbar, weil das Album ein Ziel neben den Erfolgen ist; ohne Sieg
 * lädt ein Satz zum ersten gewerteten Sieg ein.
 * Abhängigkeiten: botalbum.ts, engine/gegner.ts, GegnerBild.tsx, speicher, Navigation, i18n.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { GEGNER } from "../../../engine/gegner";
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import { GegnerBild } from "../gegner/GegnerBild";
import { BOTALBUM, besiegteAnzahl, zuletztBesiegt } from "./botalbum";
import "../../stil/botalbum.css";

/** Die Karte im Profil. */
export function BotalbumProfilkarte() {
  const { navigiere } = useNavigation();
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  const ersterSieg = useSpeicher((z) => z.daten.spiel.ersterSieg);
  const anzahl = besiegteAnzahl(besiegt);
  const zuletzt = zuletztBesiegt(besiegt, ersterSieg);
  return (
    <section className="karte" data-testid="profilkarte-botalbum" data-tour="profil-botalbum">
      <h2 className="karte-titel">{t("botalbum.karte.titel")}</h2>
      <p data-testid="botalbum-karte-stand">
        {t("botalbum.stand", { anzahl, gesamt: GEGNER.length })}
      </p>
      {zuletzt.length > 0 ? (
        <ul className="botalbum-reihe" aria-label={t("botalbum.karte.zuletzt")}>
          {zuletzt.map((g) => (
            <li key={g.kennung} title={g.name}>
              <GegnerBild bot={g.kennung} eigene={[]} name={g.name} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="hinweis">{t("botalbum.karte.leer")}</p>
      )}
      <button
        type="button"
        className="knopf-zweit"
        onClick={() => navigiere({ bildschirm: "zusatz", kennung: BOTALBUM })}
      >
        {t("botalbum.karte.oeffnen")}
      </button>
    </section>
  );
}
