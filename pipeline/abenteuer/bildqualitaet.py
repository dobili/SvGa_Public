"""Bildqualität der Gemini-Bilder gegen LimeZu (Wunsch des Autors, 2.12.2026).

Warum: „Die Assets, gerade die wir mit Gemini erstellt und dann runterskaliert haben, sollen nicht
zu verpixelt sein und vernünftig vom Design her zu den gekauften (LimeZu Modern Exteriors/Interiors)
passen.“ Diese Prüfung misst jedes Katalogbild aus Gemini (Messgrößen in ``bildqualitaet_mass.py``)
und vergleicht mit Grenzen, die aus den LimeZu-Bildern des Katalogs stammen (95. Perzentil, gemessen
am 2.12.2026 über 992 LimeZu-Bilder, siehe ``GRENZEN``). Ein Bild ist ein Befund, wenn es
``FEHLER_AB`` Grenzen oder mehr überschreitet.

Bestand: ``katalog_korrekturen/gemini_bilder.json`` (Bilddatei → Werkzeug im privaten Paket, das sie
aus ``ki-roh`` zuschneidet); dazu jeder Katalogeintrag, dessen Hinweis Gemini nennt, außer
Umfärbungen gekaufter Bilder und Handzeichnungen (``KEIN_GEMINI``).

Aufruf: ``python -m pipeline.abenteuer.bildqualitaet [--privat PRIVAT] [--alle] [--bericht DATEI]
[--bogen ORDNER] [--vergleich DATEI.json]``; ``--alle`` listet jedes Bild mit Messwerten,
``--bogen`` schreibt Vergleichsbögen (nur lokal), ``--vergleich`` speichert die Messwerte bzw.
vergleicht mit einer früher gespeicherten Messung (vorher/nachher). Dauertest mit Obergrenze in
``pipeline/tests/test_abenteuer_bildqualitaet.py`` (darf nur sinken). Ausnahmen mit Grund in
``GEPRUEFT``.
"""

from __future__ import annotations

import argparse
import functools
import json
import os
import re
import sys
from pathlib import Path

from pipeline.abenteuer.moebelliste import lade_moebel

WURZEL = Path(__file__).resolve().parents[2]
BESTAND = WURZEL / "inhalte" / "abenteuer" / "katalog_korrekturen" / "gemini_bilder.json"
LIMEZU = ("modern-exteriors/", "modern-interiors/")
LIMEZU_FARBE_MIN = 20  # Pixel, ab denen eine LimeZu-Farbe zur Palette des Verfahrens gehört
# Grenzen = 95. Perzentil der LimeZu-Bilder im Katalog (2.12.2026). „palette“ misst gegen die Farben,
# die LimeZu selbst benutzt (``limezu_farben``); ΔE 4 ist ein deutlich sichtbarer Abstand. „umriss_schwarz“:
# LimeZu umrandet nie schwarz (95. Perzentil 0). „licht_y“: unten heller als oben.
GRENZEN: dict[str, float] = {
    "farben": 12.5,
    "palette": 4.0,
    "sprenkel": 0.29,
    "matsch": 0.20,
    "halbdurchsichtig": 0.17,
    "saum": 0.02,
    "umriss_hell": 0.90,
    "umriss_schwarz": 0.05,
    "treppchen": 0.11,
    "licht_y": 0.15,
    "doppelt": 1.5,
}
FEHLER_AB = 2  # so viele überschrittene Grenzen machen ein Bild zum Befund
KEIN_GEMINI = re.compile(r"umgefärbt|von Hand gezeichnet")
# Bild → Grund, warum es trotz Überschreitungen so bleibt.
GEPRUEFT: dict[str, str] = {
    "spiel/eigene/kreidezeichnung_platz.png": "Kreidestriche flach auf dem Pflaster: kein Umriss, "
    "dünne Striche "
    "mit offenen Enden sind gewollt (Sichtprüfung 2.12.2026)",
    "spiel/eigene/gelaender_holz_waagrecht_kurz.png": "drei Neuerzeugungen (4.12.2026) füllten die Lücken "
    "dunkel oder machten den Holm schwer; das alte ist klarer (Sichtprüfung 12.12.2026)",
    "spiel/eigene/treppe_zum_betrachter.png": "Palette 4,07 knapp über 4; die Stufen werden zum Betrachter "
    "gewollt heller (licht_y), sauberer Umriss (Sichtprüfung 12.12.2026)",
}


def nur_fein_im_spiel(namen: list[str], moebel: dict[str, dict]) -> bool:
    """Zeigt das Spiel das Bild nur als feine Fassung (jeder Eintrag mit ``quelle_fein``)?

    Warum (12.12.2026): Die Grenzen sind für 1×-Bilder neben LimeZu geeicht. Hat jeder Katalogeintrag
    eine feine Fassung, ist das 1×-Bild nur noch Vorlage für Editor und Prüfungen; Farbe und Umriss der
    feinen Fassung gegen das 1×-Bild prüft test_abenteuer_fein15."""
    return all(moebel.get(n, {}).get("quelle_fein") for n in namen)


def privat_ordner(angabe: Path | None) -> Path | None:
    """Das private Paket: Angabe, ``SVGA_PRIVAT`` oder ``schach-abenteuer-inhalte`` neben dem Repository."""
    if angabe:
        return angabe
    if os.environ.get("SVGA_PRIVAT"):
        return Path(os.environ["SVGA_PRIVAT"])
    nachbar = WURZEL.parent / "schach-abenteuer-inhalte"
    return nachbar if nachbar.exists() else None


def gemini_bilder(moebel: dict[str, dict]) -> dict[str, list[str]]:
    """Bilddatei → Katalognamen aller Gemini-Bilder (Bestandsliste und Hinweise, ohne Umfärbungen)."""
    bestand = json.loads(BESTAND.read_text(encoding="utf-8"))
    bilder: dict[str, list[str]] = {}
    for name, angabe in moebel.items():
        quelle, hinweis = angabe["quelle"], angabe.get("hinweis", "")
        if KEIN_GEMINI.search(hinweis):
            continue
        if quelle in bestand or "gemini" in hinweis.lower():
            bilder.setdefault(quelle, []).append(name)
    return bilder


def lade_palette(privat: Path):
    """Die LimeZu-Farben (``limezu_farben``) als Lab-Feld, Grundlage der Messgröße ``palette``."""
    from pipeline.abenteuer.bildqualitaet_mass import lab

    return lab(limezu_farben(privat))


@functools.lru_cache(maxsize=2)
def limezu_farben(privat: Path, mindestens: int = LIMEZU_FARBE_MIN):
    """Alle Farben der LimeZu-Bilder im Katalog, die mindestens ``mindestens`` Pixel decken (RGB-Feld).

    Warum nicht nur die Palettenbilder: Die Paletten (rund 300 Farben) kennen etwa keine
    schiefergrauen Dachtöne; auf sie gezogen würden Dächer türkis. Die Bilder selbst nutzen rund
    1900 Farben, die so oft vorkommen (2.12.2026); das ist die Palette für ``pixelraster``.
    """
    import numpy as np
    from PIL import Image

    zahl: dict[int, int] = {}
    for quelle in sorted({a["quelle"] for a in lade_moebel().values() if a["quelle"].startswith(LIMEZU)}):
        if not (privat / quelle).exists():
            continue
        feld = np.array(Image.open(privat / quelle).convert("RGBA"))
        rgb = feld[feld[..., 3] >= 128][:, :3].astype(np.int64)
        werte, anzahl = np.unique((rgb[:, 0] << 16) | (rgb[:, 1] << 8) | rgb[:, 2], return_counts=True)
        for w, n in zip(werte.tolist(), anzahl.tolist(), strict=False):
            zahl[w] = zahl.get(w, 0) + n
    oft = np.array([w for w, n in zahl.items() if n >= mindestens], np.int64)
    return np.stack([(oft >> 16) & 255, (oft >> 8) & 255, oft & 255], 1).astype(np.uint8)


def bild_von(privat: Path, angabe: dict):
    """Das Katalogbild im Spielmaß (mit Ausschnitt), wie die App es aus der Quelle schneidet."""
    from PIL import Image

    bild = Image.open(privat / angabe["quelle"]).convert("RGBA")
    if "ausschnitt" in angabe:
        bild = bild.crop(tuple(angabe["ausschnitt"]))
    return bild


def ueberschritten(werte: dict[str, float]) -> list[str]:
    """Messgrößen über ihrer Grenze, als „name wert>grenze“."""
    return [f"{k} {werte[k]:g}>{g:g}" for k, g in GRENZEN.items() if werte.get(k, 0) > g]


def messung(privat: Path) -> dict[str, dict]:
    """Bilddatei → Messwerte, Katalognamen und überschrittene Grenzen, für alle Gemini-Bilder."""
    from pipeline.abenteuer.bildqualitaet_mass import messen

    moebel = lade_moebel()
    palette = lade_palette(privat)
    ergebnis: dict[str, dict] = {}
    for quelle, namen in sorted(gemini_bilder(moebel).items()):
        if not (privat / quelle).exists():
            continue
        werte = messen(bild_von(privat, moebel[namen[0]]), palette)
        if werte is None:
            continue
        ergebnis[quelle] = {"namen": namen, "werte": werte, "ueber": ueberschritten(werte)}
    return ergebnis


def pruefe(privat: Path | None = None) -> list[str]:
    """Befunde: Gemini-Bilder mit FEHLER_AB oder mehr überschrittenen Grenzen (ohne GEPRUEFT)."""
    ordner = privat_ordner(privat)
    if ordner is None:
        return []
    befunde = []
    moebel = lade_moebel()
    for quelle, eintrag in messung(ordner).items():
        if nur_fein_im_spiel(eintrag["namen"], moebel):
            continue
        if len(eintrag["ueber"]) >= FEHLER_AB and quelle not in GEPRUEFT:
            befunde.append(f"{quelle} ({', '.join(eintrag['namen'][:2])}): {'; '.join(eintrag['ueber'])}")
    return befunde


def vergleichsbild(moebel: dict[str, dict], angabe: dict, privat: Path):
    """LimeZu-Bild derselben Art mit der ähnlichsten Fläche (für den Bogen), sonst None."""
    flaeche = angabe["breite"] * angabe["hoehe"]
    kandidaten = [
        a for a in moebel.values()
        if a["quelle"].startswith(LIMEZU)
        and a.get("art") == angabe.get("art")
        and (privat / a["quelle"]).exists()
    ]  # fmt: skip
    if not kandidaten:
        return None, ""
    bester = min(kandidaten, key=lambda a: abs(a["breite"] * a["hoehe"] - flaeche))
    return bild_von(privat, bester), Path(bester["quelle"]).name


def boegen(privat: Path, ergebnis: dict[str, dict], ordner: Path) -> list[Path]:
    """Vergleichsbögen, schlechteste zuerst (meiste Überschreitungen, dann Palettenabstand)."""
    from pipeline.abenteuer.bildqualitaet_bogen import boegen_schreiben, zeile

    moebel = lade_moebel()
    reihe = sorted(ergebnis.items(), key=lambda e: (-len(e[1]["ueber"]), -e[1]["werte"]["palette"]))
    zeilen = []
    for quelle, eintrag in reihe:
        angabe = moebel[eintrag["namen"][0]]
        vergleich, vname = vergleichsbild(moebel, angabe, privat)
        befund = "; ".join(eintrag["ueber"]) or "ohne Überschreitung"
        zeilen.append(
            zeile(
                f"{Path(quelle).name} ({eintrag['namen'][0]})",
                befund,
                bild_von(privat, angabe),
                vergleich,
                vname,
            )
        )
    return boegen_schreiben(zeilen, ordner, "bildqualitaet")


def bericht(ergebnis: dict[str, dict], frueher: dict[str, dict] | None) -> str:
    """Tabelle (Markdown): Bild, Befundzahl, Palette, Farben, Sprenkel, Matsch, Umriss, vorher/nachher."""
    zeilen = [
        "| Bild | Grenzen über | Palette | Farben | Sprenkel | Matsch | Umriss | vorher |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for quelle, e in sorted(ergebnis.items(), key=lambda x: -len(x[1]["ueber"])):
        w = e["werte"]
        vorher = ""
        if frueher and quelle in frueher:
            f = frueher[quelle]
            vorher = f"{len(f['ueber'])} über, Palette {f['werte']['palette']}"
        zeilen.append(
            f"| {Path(quelle).name} | {len(e['ueber'])} | {w['palette']} | {w['farben']} | {w['sprenkel']} "
            f"| {w['matsch']} | {w['umriss_hell']} | {vorher} |"
        )
    return "\n".join(zeilen) + "\n"


def main() -> None:
    """Befehlszeile: Befunde zählen und nennen, auf Wunsch Bericht, Bögen und Vergleich."""
    teile = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    teile.add_argument("--privat", type=Path)
    teile.add_argument("--alle", action="store_true", help="jedes Bild mit Messwerten nennen")
    teile.add_argument("--bericht", type=Path, help="Tabelle als Markdown hierhin")
    teile.add_argument("--bogen", type=Path, help="Vergleichsbögen in diesen Ordner (nur lokal)")
    teile.add_argument("--vergleich", type=Path, help="Messung hierhin speichern bzw. mit ihr vergleichen")
    arg = teile.parse_args()
    privat = privat_ordner(arg.privat)
    if privat is None:
        sys.exit("privates Paket nicht gefunden (--privat oder SVGA_PRIVAT)")
    ergebnis = messung(privat)
    frueher = None
    if arg.vergleich and arg.vergleich.exists():
        frueher = json.loads(arg.vergleich.read_text(encoding="utf-8"))
    elif arg.vergleich:
        arg.vergleich.write_text(json.dumps(ergebnis, ensure_ascii=False, indent=1), encoding="utf-8")
    befunde = [q for q, e in ergebnis.items() if len(e["ueber"]) >= FEHLER_AB and q not in GEPRUEFT]
    for quelle, e in ergebnis.items():
        if arg.alle or quelle in befunde:
            print(f"{'BEFUND ' if quelle in befunde else ''}{quelle}: {'; '.join(e['ueber']) or '–'}")
    if arg.bericht:
        arg.bericht.write_text(bericht(ergebnis, frueher), encoding="utf-8")
    if arg.bogen:
        print(f"{len(boegen(privat, ergebnis, arg.bogen))} Bögen nach {arg.bogen}")
    print(f"{len(ergebnis)} Gemini-Bilder gemessen, {len(befunde)} Befunde (ab {FEHLER_AB} Grenzen).")


if __name__ == "__main__":
    main()
