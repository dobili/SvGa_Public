/**
 * Regler für Musik und Geräusche im Spielmenü des Abenteuers, dazu der Stummschalter (T1, T2).
 *
 * Rolle im Gesamtbild: Teil von anbindung/AbenteuerAnsicht.tsx (Spielmenü); die Werte stehen in
 * den Einstellungen der App (Feld abenteuerton) und gehen mit der Datensicherung mit. Ist der
 * allgemeine Ton der App aus, sagt ein Hinweis, dass die Regler erst damit wirken. Dazu der
 * Schalter „Geräusche als Text“ (ton/untertitel.ts); er wirkt auch bei ausgeschaltetem Ton.
 * Abhängigkeiten: app/einstellungen.ts, i18n, Menuekachel.tsx.
 */
import { aendereEinstellungen, useEinstellungen } from "../../app/einstellungen";
import { t } from "../../i18n/sprache";
import { Aktton } from "./Aktton";
import { Ladestandzeile } from "./Ladestand";
import { Menuezeile, Schalter } from "./Menuekachel";

/** Schrittweite der Regler in Prozent. */
const SCHRITT = 10;
const HOECHSTENS = 100;

/** Regler für Musik und Geräusche, Stummschalter und „Geräusche als Text“ im Spielmenü (T1, T2). */
export function Tonregler() {
  const { abenteuerton } = useEinstellungen();
  const setze = (teil: Partial<typeof abenteuerton>) =>
    aendereEinstellungen({ abenteuerton: { ...abenteuerton, ...teil } });
  const regler = (art: "musik" | "geraeusche") => (
    <Menuezeile symbol={art} name={t(`abenteuer.ton.${art}`)}>
      <input
        type="range"
        className="abenteuer-lautstaerke"
        aria-label={t(`abenteuer.ton.${art}`)}
        min={0}
        max={HOECHSTENS}
        step={SCHRITT}
        value={abenteuerton[art]}
        disabled={abenteuerton.stumm}
        data-testid={`abenteuer-ton-${art}`}
        onChange={(e) => setze({ [art]: Number(e.target.value) })}
      />
    </Menuezeile>
  );
  return (
    <section
      className="abenteuer-ton-zeilen"
      aria-label={t("abenteuer.ton.titel")}
      data-testid="abenteuer-ton"
    >
      <Menuezeile symbol={abenteuerton.stumm ? "stumm" : "ton"} name={t("abenteuer.ton.stumm")}>
        <Schalter
          name={t("abenteuer.ton.stumm")}
          an={abenteuerton.stumm}
          testid="abenteuer-ton-stumm"
          beiWechsel={(stumm) => setze({ stumm })}
        />
      </Menuezeile>
      {regler("musik")}
      {regler("geraeusche")}
      <Menuezeile symbol="untertitel" name={t("abenteuer.ton.untertitel")}>
        <Schalter
          name={t("abenteuer.ton.untertitel")}
          an={abenteuerton.untertitel}
          testid="abenteuer-ton-untertitel"
          beiWechsel={(untertitel) => setze({ untertitel })}
        />
      </Menuezeile>
      <Ladestandzeile />
      <Aktton />
    </section>
  );
}
