"""Der Hauptpfeil zeigt auf ein Ziel, das den Questschritt voranbringt, nicht auf eines, das weiterschickt.

Warum: Auftrag des Hauptchats (20.11.2026). In Desert Springs zeigte der Pfeil auf Mira, die nur
„Dot sagt, du sollst erst zu Mr. Okoro.“ sagte. Questschritte können seither ``umwege`` tragen
(Bedingung und Ziel); ``pipeline/abenteuer/pfeilziel.cjs`` spricht mit der Gesamtsimulation jedes
Pfeilziel einer Hauptquest an und meldet, wo das Gespräch nicht weiterbringt.

Der ganze Lauf dauert einige Minuten und läuft wie die Gesamtsimulation nur mit
``ABENTEUER_SIMULATION=1``, einmal ohne Uhr und einmal je Tagesphase (SIM_STUNDE,
gesamtsimulation-uhr.cjs: Tagesabläufe der Figuren, Regel 1). Die Wahl des Pfeilziels (Umweg vor
Ziel vor Gegner) wird immer geprüft.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "pfeilziel.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
ZEITBUDGET_SEKUNDEN = 600  # seit 14.12.2026: 8 Pflichtpartien mehr in den Clubs ab Akt 3

ohne_node = pytest.mark.skipif(
    shutil.which("node") is None or not INKJS.exists(),
    reason="Node oder app/node_modules/inkjs fehlt",
)


def auswertung(ausdruck: str):
    """Wertet einen Ausdruck mit dem Modul ``p`` (pfeilziel.cjs) in Node aus, Ergebnis als JSON."""
    skript = f"const p = require({json.dumps(str(SKRIPT))}); console.log(JSON.stringify({ausdruck}));"
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    return json.loads(lauf.stdout)


@ohne_node
def test_umweg_vor_ziel_vor_gegner():
    daten = '{ begegnungen: [{ kennung: "o.kampf", gegner: "o.mira" }], runden: [] }'
    schritt = (
        '{ ereignis: { art: "partie", begegnung: "o.kampf" },'
        ' umwege: [{ wenn: "nicht briefGelesen", ziel: { karte: "o.laden", objekt: "okoro" } }] }'
    )
    assert auswertung(f"p.pfeilziel({schritt}, {{}}, {daten})") == {
        "karte": "o.laden",
        "objekt": "okoro",
        "umweg": "nicht briefGelesen",
    }
    assert auswertung(f"p.pfeilziel({schritt}, {{ briefGelesen: true }}, {daten})") == {"figur": "o.mira"}


@ohne_node
def test_loest_aus():
    partie = '{ art: "partie", begegnung: "o.kampf" }'
    assert auswertung(f'p.loestAus({{ partie: "o.kampf" }}, {partie})') is True
    assert auswertung(f"p.loestAus({{}}, {partie})") is False
    dialog = '{ art: "dialog", knoten: "d.ende" }'
    assert auswertung(f'p.loestAus({{ besucht: ["d.ende"] }}, {dialog})') is True
    # Ein Dialogschritt nach einer Partie: Das Gespräch startet sie, das bringt weiter.
    assert auswertung(f'p.loestAus({{ partie: "o.vorrunde" }}, {dialog})') is True


@ohne_node
def test_ausloeser_ohne_karte_gilt_im_ganzen_ort():
    """Der Steg in Cedar Creek hat keine `karte`; ohne ihn blieb der fehlende Pfeil auf Mae ungemeldet."""
    welt = (
        '{ orte: [{ kennung: "a", figuren: [],'
        ' ausloeser: [{ name: "steg", karte: "a.park", dialog: "a.x" }] },'
        ' { kennung: "b", figuren: [], ausloeser: [{ name: "steg", dialog: "b.steg" }] }] }'
    )
    assert auswertung(f'p.knotenZu({welt}, {{ karte: "b.aussen", objekt: "steg" }})') == "b.steg"
    assert auswertung(f'p.knotenZu({welt}, {{ karte: "a.aussen", objekt: "steg" }})') is None


def weiter_bei(knoten: str, runde: str, merker: str) -> bool:
    """Bringt das Gespräch ``knoten`` die Runde weiter, wenn zuletzt jemand unterwegs angesprochen wurde?"""
    skript = f"""
        const p = require({json.dumps(str(SKRIPT))});
        const r = require({json.dumps(str(SKRIPT.with_name("gesamtsimulation-regeln.cjs")))});
        const welt = r.ladeWelt(), st = r.neuerStand(1);
        Object.assign(st.vars, {merker}, {{ amplatz: false, ablauf: "freizeit", tageszeit: "morgen" }});
        const stand = {{ ...st, besitz: [...st.besitz] }};
        const e = {{ art: "aufgaben", runde: {json.dumps(runde)} }};
        console.log(p.versuche(welt, stand, {json.dumps(knoten)}, e, 1, undefined) === null);
    """
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    return json.loads(lauf.stdout)


@ohne_node
def test_ziel_an_seinem_platz_und_echte_funde_bleiben():
    """Tomas um 7 Uhr (22.12.2026): kein Fund, nur weil die zuletzt angesprochene Figur unterwegs war.

    Gegenproben mit eingebautem Fehler: der Pfeil auf Dot statt auf Tomas, und Tomas vor der
    Versöhnung („garage_wartet“), bleiben Funde.
    """
    tomas, reihe = "desert-springs-garage.tomas", "desertSprings.reiheTomas"
    bereit = "{ miraGarageGesehen: true, versoehnungGesehen: true }"
    assert weiter_bei(tomas, reihe, bereit) is True
    assert weiter_bei("desert-springs-garage.dot", reihe, bereit) is False
    assert weiter_bei(tomas, reihe, "{ miraGarageGesehen: true }") is False


def schlaeft(stand: str, ohne_nachtszene: bool = False) -> bool:
    """Schläft {rivale} in Ghost Town bei diesem Stand (pfeilnacht.cjs)?"""
    skript = f"""
        const n = require({json.dumps(str(SKRIPT.with_name("pfeilnacht.cjs")))});
        const welt = require({json.dumps(str(SKRIPT.with_name("gesamtsimulation-regeln.cjs")))}).ladeWelt();
        const vars = {{ grabGesehen: true, kerzeGesehen: true, abzeichenGefunden: true }};
        if ({json.dumps(ohne_nachtszene)})
          for (const f of welt.orte.find((o) => o.kennung === "ghostTown").figuren) delete f.nachtszene;
        console.log(n.schlaeft(welt, {{ vars, ...{stand} }}, {{ figur: "ghostTown.victor" }}));
    """
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    return json.loads(lauf.stdout)


@ohne_node
def test_zielfigur_ist_in_der_erzaehlten_nacht_wach():
    """Ghost Town (24.12.2026): Nach der Erinnerung ist es Nacht, {rivale} wartet im Saloon.

    Gegenprobe ohne `nachtszene`: Fund. Nächte, in die der Spieler selbst wartet, zählen nicht.
    """
    nacht = '{ stunde: 22, uhrVon: "text" }'
    assert schlaeft(nacht) is False
    assert schlaeft(nacht, ohne_nachtszene=True) is True
    assert schlaeft('{ stunde: 22, uhrVon: "warten" }', ohne_nachtszene=True) is False
    assert schlaeft('{ stunde: 12, uhrVon: "text" }', ohne_nachtszene=True) is False


@ohne_node
def test_vorrunden_der_arena_sind_pflicht():
    """Alle Vorrunden stehen bei den Pflichtpartien, die der Spieler nicht endlos aufschiebt."""
    skript = (
        f"const w = require({json.dumps(str(SKRIPT.with_name('gesamtsimulation-welt.cjs')))}).ladeWelt();"
        "console.log(JSON.stringify([...w.questBegegnungen].filter((k) => /^capitalArena/.test(k))))"
    )
    lauf = subprocess.run(["node", "-e", skript], cwd=HAUPTORDNER, capture_output=True, text=True, check=True)
    pflicht = set(json.loads(lauf.stdout))
    daten = json.loads((HAUPTORDNER / "inhalte/abenteuer/begegnungen.json").read_text(encoding="utf-8"))
    runden = {b["kennung"] for b in daten["begegnungen"] if b["kennung"].startswith("capitalArena.runde")}
    assert len(runden) == 4 and runden <= pflicht


# Spieluhr und Tagesabläufe (22.11.2026): je Tagesphase ein Lauf mit fester Uhr (Morgen, Mittag,
# Abend, Nacht wie ZIELE in regeln/spieluhr.ts); ohne Wert der Lauf ohne Uhr wie bisher.
PHASEN = [None, "7", "12", "19", "22"]


@pytest.mark.parametrize("stunde", PHASEN)
def test_ganze_pruefung_ohne_funde(stunde):
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert einige Minuten; mit ABENTEUER_SIMULATION=1 starten")
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    befehl = ["node", str(SKRIPT), "--sekunden", str(ZEITBUDGET_SEKUNDEN)]
    umgebung = {**os.environ, **({"SIM_STUNDE": stunde} if stunde else {})}
    lauf = subprocess.run(befehl, cwd=HAUPTORDNER, capture_output=True, text=True, env=umgebung)
    assert lauf.returncode == 0, lauf.stdout[-4000:]
    assert lauf.stdout.strip().endswith("0 Funde")
