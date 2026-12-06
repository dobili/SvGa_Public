/**
 * Blatt eines Bots im Sammelalbum (Wunsch des Autors, 6.12.2026): großes Porträt, Stärke, der
 * Satz zur Persönlichkeit aus der Gegnerwahl, erster Sieg, Bilanz je Zeitklasse und „Herausfordern“.
 *
 * Rolle im Gesamtbild: Öffnet sich über dem Album (Botalbum.tsx). „Herausfordern“ nutzt denselben
 * Einstieg wie die Revanche gegen den Rivalen (spielstart/vorbelegung.ts): Bot vorbelegt,
 * gewertet, zuletzt gewählte Bedenkzeit; der Leser tippt auf der Startseite „Spielen“.
 * Abhängigkeiten: auswertung/Blatt.tsx, botalbum.ts, Bilanzzeile.tsx, GegnerBild.tsx,
 * zeitartzeichen.ts, staerkeangabe.ts, botfolge.ts, vorbelegung.ts, speicher, i18n.
 */
import { type Gegner } from "../../../engine/gegner";
import { t } from "../../../i18n/sprache";
import { WERTUNGSTEMPI } from "../../../spiel/elomodell";
import { besiegtIn } from "../../../speicher/besiegt";
import { useSpeicher } from "../../../speicher/speicher";
import { Blatt } from "../auswertung/Blatt";
import { ZEITARTZEICHEN, zeitartname } from "../bausteine/zeitartzeichen";
import { zahlDes } from "../gegner/botfolge";
import { GegnerBild } from "../gegner/GegnerBild";
import { staerketext } from "../gegner/staerkeangabe";
import { useSpielvorbelegung } from "../spielstart/vorbelegung";
import { bilanzJeTempo, ersterSiegText, gespeichertePartien, partienDer } from "./botalbum";
import { Bilanzzeile } from "./Bilanzzeile";

/** Größe des Zeitart-Zeichens in der Bilanztabelle (Bildpunkte). */
const ZEICHEN = 16;

/** Die Bilanz je Zeitklasse als kleine Liste mit Zeichen. */
function BilanzJeZeitklasse({ bot }: { bot: Gegner }) {
  const spiel = useSpeicher((z) => z.daten.spiel);
  const je = bilanzJeTempo(gespeichertePartien(spiel), bot.kennung);
  return (
    <ul className="botblatt-bilanz" aria-label={t("botalbum.blatt.bilanzTitel")}>
      {WERTUNGSTEMPI.map((tempo) => {
        const Zeichen = ZEITARTZEICHEN[tempo];
        return (
          <li key={tempo}>
            <Zeichen size={ZEICHEN} aria-hidden="true" />
            <span className="botblatt-zeitart">{zeitartname(tempo)}</span>
            {partienDer(je[tempo]) > 0 ? (
              <Bilanzzeile bilanz={je[tempo]} testid={`botblatt-bilanz-${tempo}`} />
            ) : (
              <span className="botalbum-zeile">{t("botalbum.blatt.keinePartie")}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Das Blatt; `beiSchliessen` schließt es. */
export function Botblatt({ bot, beiSchliessen }: { bot: Gegner; beiSchliessen: () => void }) {
  const besiegt = useSpeicher((z) => z.daten.spiel.besiegt);
  const ersterSieg = useSpeicher((z) => z.daten.spiel.ersterSieg);
  const spiele = useSpielvorbelegung();
  const tempi = besiegtIn(besiegt, bot.kennung);
  // Die Stärke steht wie in der Gegnerwahl in Schnellschach (botfolge ordnet ebenso).
  const staerke = staerketext(zahlDes(bot, "rapid"));
  return (
    <Blatt
      titel={bot.name}
      beiSchliessen={beiSchliessen}
      testid="botblatt"
      kinder={
        <>
          <div className="botblatt-kopf">
            <span className={tempi.length > 0 ? "botblatt-bild" : "botblatt-bild botalbum-offen"}>
              <GegnerBild bot={bot.kennung} eigene={[]} name={bot.name} besiegtIn={tempi} />
            </span>
            <div className="botblatt-angaben">
              <p className="botalbum-zeile">{staerke}</p>
              <p data-testid="botblatt-sieg">
                {tempi.length > 0 ? ersterSiegText(ersterSieg, bot.kennung) : t("botalbum.offen")}
              </p>
            </div>
          </div>
          <p className="botblatt-satz">{t(bot.beschreibung)}</p>
          <h3 className="botblatt-unterkopf">{t("botalbum.blatt.bilanzTitel")}</h3>
          <BilanzJeZeitklasse bot={bot} />
          <p className="hinweis">{t("botalbum.blatt.bilanzHinweis")}</p>
          <button
            type="button"
            className="knopf-haupt"
            data-testid="botblatt-herausfordern"
            onClick={() => spiele({ bot: bot.kennung, tempo: null })}
          >
            {t("botalbum.herausfordern")}
          </button>
        </>
      }
    />
  );
}
