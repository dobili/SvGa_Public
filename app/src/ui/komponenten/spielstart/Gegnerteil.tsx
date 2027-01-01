/**
 * Den Gegner wechseln, ohne die Seite zu verlassen: vorgefertigte Bots, eigene Stufe, eigene Bots.
 *
 * Rolle im Gesamtbild: Wunsch des Autors, 1.1.2027: Wer auf „Freie Partie“ eine Stellung aufgebaut
 * hat, konnte den Gegner nicht mehr ändern und hätte sie nach einem Umweg neu aufbauen müssen.
 * Derselbe Teil steht im Blatt „Partie einstellen“ (Zeile „Gegner ›“) und in einem eigenen Blatt,
 * das die Zeile auf der Seite öffnet. Gitter und Regler sind die der Seiten „Gegner aussuchen“,
 * „Eigene Stufe“ und „Eigene Bots“.
 * Abhängigkeiten: VorgefertigteGitter, EigeneGitter, EigeneStufe, Auswahl, startangaben.tsx,
 * spielwahl.ts, uhrwahl.ts, i18n, lucide-react.
 */
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { gegnerVon } from "../../../engine/gegner";
import { istGruppe } from "../../../engine/gruppe";
import { t } from "../../../i18n/sprache";
import { wertungstempo } from "../../../spiel/elomodell";
import { useSpeicher } from "../../../speicher/speicher";
import { Auswahl } from "../bausteine/Auswahl";
import { VorgefertigteGitter } from "../gegner/Gegnerstufen";
import { EigeneStufe } from "../gegnereditor/EigeneStufe";
import { EigeneGitter } from "./EigeneGitter";
import { mitBot } from "./spielwahl";
import { gegnerangabe, type Startgegner } from "./startangaben";
import { wirksameUhr } from "./uhrwahl";
import type { Spielwahl } from "./useSpielwahl";

/** Größe des Pfeils in der Zeile (Bildpunkte). */
const PFEIL = 18;
type Gegnerart = "gegner" | "stufe" | "eigene";
const ARTTEXT = {
  gegner: "spielen.gegnerwahl.bots",
  stufe: "spielen.kategorie.stufe",
  eigene: "spielen.kategorie.eigene",
} as const;

/** Die Art des Bots: vorgefertigt (auch Gruppe), eigener Bot, sonst eigene Stufe. */
function artVon(bot: string | null, eigene: readonly { readonly kennung: string }[]): Gegnerart {
  if (gegnerVon(bot) !== null || istGruppe(bot)) return "gegner";
  return eigene.some((g) => g.kennung === bot) ? "eigene" : "stufe";
}

/** Zeile „Gegner: Tom ›“ mit Bild; `beiTipp` öffnet die Wahl. */
export function Gegnerzeile({ sw, beiTipp }: { sw: Spielwahl; beiTipp: () => void }) {
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  const v = sw.wahl.vorlieben;
  const bekannt = artVon(v.bot, eigene) !== "stufe";
  const art: Startgegner = v.gegner === "mensch" ? "mensch" : bekannt ? "bot" : "stufe";
  const { bild, name } = gegnerangabe({
    art,
    bot: v.bot,
    stufe: v.stufenJePhase.mittelspiel,
    eigene,
    farbe: sw.wahl.farbe,
    uhr: "",
    gewertet: false,
    staerke: null,
  });
  return (
    <button
      type="button"
      className="blatt-zeile gegnerzeile"
      data-testid="gegnerzeile"
      onClick={beiTipp}
    >
      <span className="startleiste-bild">{bild}</span>
      <span className="blatt-zeile-text">
        <span>{t("spielen.gegnerwahl.zeile")}</span>
        <span className="blatt-zeile-klein">{name}</span>
      </span>
      <ChevronRight size={PFEIL} aria-hidden="true" />
    </button>
  );
}

/**
 * Die Wahl. Ein Tipp auf einen Bot übernimmt ihn und ruft `fertig`; die eigene Stufe bleibt offen,
 * weil dort Regler stehen. Beispiel: Stellung aufgebaut, Stufe 10 gewählt, Tipp auf Tom → dieselbe
 * Stellung gegen Tom.
 */
export function Gegnerteil({ sw, fertig }: { sw: Spielwahl; fertig: () => void }) {
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  const v = sw.wahl.vorlieben;
  const [art, setzeArt] = useState<Gegnerart>(() => artVon(v.bot, eigene));
  const waehle = (bot: string | null) =>
    sw.setze({ ...sw.wahl, vorlieben: mitBot(v, bot, eigene) });
  const bot = v.gegner === "engine" ? v.bot : null;
  return (
    <div className="gegnerteil spielwahl">
      <Auswahl
        name={t("spielen.gegnerwahl.art")}
        werte={eigene.length > 0 ? ["gegner", "stufe", "eigene"] : ["gegner", "stufe"]}
        gewaehlt={art}
        text={(a) => t(ARTTEXT[a])}
        beiWahl={(a) => {
          setzeArt(a);
          if (a === "stufe") waehle(null);
        }}
      />
      {art === "gegner" && (
        <VorgefertigteGitter
          bot={bot}
          beiBot={(neu) => {
            waehle(neu);
            fertig();
          }}
          imBlatt
          tempo={wertungstempo(wirksameUhr(sw.fen, v.uhr))}
        />
      )}
      {art === "eigene" && (
        <EigeneGitter
          bot={bot}
          eigene={eigene}
          beiBot={(neu) => {
            waehle(neu);
            fertig();
          }}
        />
      )}
      {art === "stufe" && (
        <>
          <EigeneStufe v={{ ...v, gegner: "engine", bot: null }} mit={sw.mit} />
          <button type="button" className="knopf-haupt" onClick={fertig}>
            {t("spielen.gegnerwahl.fertig")}
          </button>
        </>
      )}
    </div>
  );
}
