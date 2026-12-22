/**
 * Sammelalbum der Bots (Wunsch des Autors, 6.12.2026), Bildschirm „botalbum“ in der Ansicht
 * „zusatz“ (app/zusatzansichten.ts): alle vorgefertigten Bots als Gitter in der Folge der
 * Gegnerwahl. Besiegte farbig mit Name, Datum des ersten Siegs und Bilanz (S/R/N), die übrigen
 * blass mit Name und Stärke. Ein Tipp öffnet das Blatt des Bots (Botblatt.tsx).
 *
 * Rolle im Gesamtbild: Sammlung zum Durchblättern wie das Fundstückalbum; geöffnet aus der
 * Zeile „Bot-Album“ im Profil. Anders als dort zeigen die Lücken den Bot (blass), weil er ein Ziel ist.
 * Abhängigkeiten: botalbum.ts, botfolge.ts, Botblatt.tsx, GegnerBild.tsx, staerkeangabe.ts,
 * speicher, Kopfzeile, i18n.
 */
import { useEffect, useState } from "react";
import { type Gegner } from "../../../engine/gegner";
import { t } from "../../../i18n/sprache";
import { besiegtIn } from "../../../speicher/besiegt";
import { useSpeicher } from "../../../speicher/speicher";
import type { Partie } from "../../../spiel/partie";
import { botfolge, zahlDes } from "../gegner/botfolge";
import { GegnerBild } from "../gegner/GegnerBild";
import { staerketext } from "../gegner/staerkeangabe";
import { Kopfzeile } from "../rahmen/Kopfzeile";
import {
  besiegteAnzahl,
  bilanzJeTempo,
  ersterSiegText,
  gesamtbilanz,
  gespeichertePartien,
  partienDer,
} from "./botalbum";
import { Bilanzzeile } from "./Bilanzzeile";
import { Botblatt } from "./Botblatt";
import { ZuletztBesiegt } from "./ZuletztBesiegt";
import "../../stil/botalbum.css";

/** Eine Kachel: Porträt, Name und darunter Datum und Bilanz (besiegt) oder die Stärke. */
function Kachel({
  bot,
  partien,
  beiTipp,
}: {
  bot: Gegner;
  partien: readonly Partie[];
  beiTipp: () => void;
}) {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  const ersterSieg = useSpeicher((z) => z.daten.spiel.ersterSieg);
  const tempi = besiegtIn(besiegt, bot.kennung);
  const geschafft = tempi.length > 0;
  const bilanz = gesamtbilanz(bilanzJeTempo(partien, bot.kennung));
  return (
    <button
      type="button"
      className={geschafft ? "botalbum-kachel" : "botalbum-kachel botalbum-offen"}
      data-testid={`botalbum-kachel-${bot.kennung}`}
      data-besiegt={geschafft}
      onClick={beiTipp}
    >
      <GegnerBild bot={bot.kennung} eigene={[]} name={bot.name} besiegtIn={tempi} />
      <span className="botalbum-name">{bot.name}</span>
      {geschafft ? (
        <>
          <span className="botalbum-zeile">{ersterSiegText(ersterSieg, bot.kennung)}</span>
          {/* Ohne gespeicherte Partie keine Zeile „0 S · 0 R · 0 N“ (Partien gelöscht oder alt). */}
          {partienDer(bilanz) > 0 ? <Bilanzzeile bilanz={bilanz} /> : null}
        </>
      ) : (
        <span className="botalbum-zeile">{staerketext(zahlDes(bot, "rapid"))}</span>
      )}
    </button>
  );
}

/** Das Album; den Wert der Ansicht braucht es nicht. */
export function Botalbum() {
  // Das Album beginnt oben, nicht in der Höhe, in der man im Profil stand (wie Fundstückalbum).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);
  const spiel = useSpeicher((z) => z.daten.spiel);
  const [offen, setzeOffen] = useState<Gegner | null>(null);
  const bots = botfolge();
  const partien = gespeichertePartien(spiel);
  return (
    <div className="bildschirm" data-testid="botalbum">
      <Kopfzeile titel={t("botalbum.titel")} zurueckText={t("botalbum.zurueck")} />
      <p className="botalbum-stand" data-testid="botalbum-stand">
        {t("botalbum.stand", { anzahl: besiegteAnzahl(spiel.besiegt, bots), gesamt: bots.length })}
      </p>
      <p className="hinweis">{t("botalbum.erklaerung")}</p>
      <ZuletztBesiegt />
      <ol className="botalbum-gitter" data-tour="botalbum-gitter">
        {bots.map((bot) => (
          <li key={bot.kennung}>
            <Kachel bot={bot} partien={partien} beiTipp={() => setzeOffen(bot)} />
          </li>
        ))}
      </ol>
      {offen ? <Botblatt bot={offen} beiSchliessen={() => setzeOffen(null)} /> : null}
    </div>
  );
}
