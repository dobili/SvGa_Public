/**
 * Bildschirm einer geschickten Stellung (Auftrag 25.12.2026): Brett, Einladung, „Gegen einen Bot
 * spielen“.
 *
 * Rolle im Gesamtbild: Eingetragen in app/zusatzansichten.ts; der Sprung (stellungssprung.ts) gibt
 * die FEN als Wert mit. Der Knopf öffnet „Spielen“ mit dieser Stellung; dort wählt man den Bot, die
 * eigene Seite ist die am Zug. Eine laufende Partie bleibt, bis man die neue beginnt.
 * Abhängigkeiten: Brett, Kopfzeile, Navigation, spiel/, i18n.
 */
import { useNavigation } from "../../../app/navigationsKontext";
import { t } from "../../../i18n/sprache";
import { spielbar } from "../../../spiel/partie";
import { amZugVon } from "../../../spiel/stellungsbau";
import { Brett } from "../../brett/Brett";
import { Kopfzeile } from "../rahmen/Kopfzeile";
import { Stellungsknopf } from "./Stellungsknopf";

/** Die Stellung mit Einladung und Knöpfen. */
function Einladung({ fen }: { readonly fen: string }) {
  const { navigiere } = useNavigation();
  const schwarz = amZugVon(fen) === "black";
  const farbe = t(schwarz ? "farbe.b" : "farbe.w");
  const satz = t("teilen.stellung.einladung", { farbe });
  return (
    <section className="karte">
      <p>{satz}</p>
      <div className="startbrett">
        <Brett fen={fen} markierungen={[]} beschriftung={satz} gedreht={schwarz} />
      </div>
      <button
        type="button"
        className="knopf-haupt"
        onClick={() => navigiere({ bildschirm: "spielen", startFen: fen })}
      >
        {t("teilen.stellung.spielen")}
      </button>
      <Stellungsknopf fen={fen} />
    </section>
  );
}

/** Der Bildschirm. Beispiel: Wert „4k3/8/8/8/8/8/4P3/4K3 w - - 0 1“ → Brett und „Du spielst Weiß“. */
export function Stellungsherausforderung({ wert }: { readonly wert: string | null }) {
  return (
    <div className="bildschirm" data-testid="stellungsherausforderung">
      <Kopfzeile titel={t("teilen.titel")} zurueckText={t("spielen.zurueck")} />
      {wert && spielbar(wert) ? (
        <Einladung fen={wert} />
      ) : (
        <p className="hinweis">{t("teilen.ungueltig")}</p>
      )}
    </div>
  );
}
