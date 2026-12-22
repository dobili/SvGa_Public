/**
 * „Zuletzt besiegt“ oben im Bot-Album: die Porträts der zuletzt besiegten Bots; ohne Sieg ein Satz,
 * der zum ersten gewerteten Sieg einlädt.
 *
 * Rolle im Gesamtbild: Stand bis zum Umbau des Profils (22.12.2026) in der Karte „Bot-Album“;
 * seitdem führt dort eine Zeile direkt ins Album, und die Reihe steht hier.
 * Abhängigkeiten: botalbum.ts, GegnerBild.tsx, speicher, i18n, Stil in ui/stil/botalbum.css.
 */
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import { GegnerBild } from "../gegner/GegnerBild";
import { zuletztBesiegt } from "./botalbum";
import "../../stil/botalbum.css";

/** Die Reihe. Beispiel: Tom, danach Felix besiegt → Porträts Felix, Tom. */
export function ZuletztBesiegt() {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  const ersterSieg = useSpeicher((z) => z.daten.spiel.ersterSieg);
  const zuletzt = zuletztBesiegt(besiegt, ersterSieg);
  if (zuletzt.length === 0) return <p className="hinweis">{t("botalbum.karte.leer")}</p>;
  return (
    <section data-testid="botalbum-zuletzt">
      <h2 className="karte-titel">{t("botalbum.karte.zuletzt")}</h2>
      <ul className="botalbum-reihe" aria-label={t("botalbum.karte.zuletzt")}>
        {zuletzt.map((g) => (
          <li key={g.kennung} title={g.name}>
            <GegnerBild bot={g.kennung} eigene={[]} name={g.name} />
          </li>
        ))}
      </ul>
    </section>
  );
}
