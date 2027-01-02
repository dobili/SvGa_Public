"""Dauertests Niemand an zwei Orten zugleich (Befund D8, 22.12.2026: Juno im Club und vor der Schule).

Warum: Eine Person hat oft mehrere Figuren (juno, junoClub) mit eigenen Bedingungen; gelten zwei zugleich,
steht sie doppelt. ``pipeline/abenteuer/doppelt-lauf.cjs`` spielt das Spiel und stellt zu jedem Stand und
fünf Tageszeiten alle Karten auf. Im selben Ort ist jeder neue Fund ein Fehler; Personen in zwei weit
entfernten Orten (OFFEN_FERN) sind gemeldet, beide Listen dürfen nur kürzer werden.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
STAND_NACH_AKT_1 = Path(__file__).resolve().parent / "altstaende" / "0.4.14-nach-akt1-heimfahrt.json"
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "doppelt-lauf.cjs"
GEPRUEFT = HAUPTORDNER / "pipeline" / "abenteuer" / "doppelt-geprueft.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Obergrenzen der gemeldeten Funde: dürfen nur sinken (Ziel 0).
OFFEN_HOECHSTENS = 1
FERN_HOECHSTENS = 20
SEKUNDEN = 1200
# Startwert 2 kommt bis nach dem Epilog.
STARTWERT = "2"


def node(quelltext: str) -> object:
    """Führt JavaScript mit den Regeln des Laufs (``d``) und der Listen (``g``) aus, liest dessen JSON."""
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    kopf = f"const d = require({json.dumps(str(SKRIPT))}), g = require({json.dumps(str(GEPRUEFT))});"
    ergebnis = subprocess.run(
        ["node", "-e", kopf + f"console.log(JSON.stringify({quelltext}))"],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )
    return json.loads(ergebnis.stdout)


def test_gemeldete_funde_sinken_nur():
    offen, fern = node("[Object.keys(g.OFFEN).length, g.OFFEN_FERN.size]")
    assert offen <= OFFEN_HOECHSTENS
    assert fern <= FERN_HOECHSTENS


def test_im_selben_ort_zaehlt_jeder_fund():
    assert node('g.nurFern("figur|juno|mapleFalls.aussen.juno + mapleFalls.clubraum.junoClub")') is False
    assert (
        node('g.bekannt("figur|juno|mapleFalls.aussen.juno + mapleFalls.clubraum.junoClub") ?? null') is None
    )
    assert node('g.nurFern("figur|juno|capitalArena.halle.juno + mapleFalls.clubraum.junoClub")') is True


def test_wer_unsichtbar_wartet_zaehlt_nicht():
    regeln = json.dumps(str(SKRIPT.with_name("gesamtsimulation-regeln.cjs")))
    st = f"Object.assign(require({regeln}).neuerStand(1), {{vars: {{geholt: WERT}}}})"
    figur = '{kennung: "a.b", auftritt: {wartet: "nicht geholt"}}'
    assert node(f"d.sichtbar({st.replace('WERT', 'false')}, {figur})") is False
    assert node(f"d.sichtbar({st.replace('WERT', 'true')}, {figur})") is True


def nach_dem_epilog(person: str, merker: str, stunde: int) -> list[str]:
    """Wo die Person nach dem Epilog zur Stunde steht, mit weiteren Merkern (Aufstellung wie die App)."""
    stand = json.dumps(str(STAND_NACH_AKT_1))
    laden = json.dumps(str(SKRIPT.with_name("altstand-lauf.cjs")))
    regeln = json.dumps(str(SKRIPT.with_name("gesamtsimulation-regeln.cjs")))
    return node(f"""(() => {{
        const welt = require({regeln}).ladeWelt(), st = require({laden}).ladeStand({stand});
        st.staende = [];
        st.besucht = new Set(["siliconBay", "capitalArena"]);
        const ende = {{ epilogGesehen: true, abschiedGesehen: true, arenaGesehen: true }};
        Object.assign(st.vars, ende, {merker});
        return d.aufstellung(welt, st, {stunde}).get({json.dumps(person)}) || [];
    }})()""")


def test_fester_platz_versperrt_keine_nebenquest():
    """D8 darf niemanden dort wegnehmen, wo eine offene Nebenquest ihn braucht (22.12.2026).

    Theo öffnet in der Akademie den Serverraum (Spielberichte), Dr. Lin zeigt in der Halle ihre Mappe
    (Spuren von Perfect Move); beides kann erst nach dem Epilog dran sein.
    """
    offen = "{ victorFalschGesagt: true, serverraumOffen: false }"
    assert any("akademie" in p for p in nach_dem_epilog("theo", offen, 10))
    assert nach_dem_epilog("theo", "{ victorFalschGesagt: true, serverraumOffen: true }", 10) == [
        "siliconBay.kellerclub.theoKeller"
    ]
    mappe = "{ kellerclubFertig: true, aussageGesehen: true, spurenPM: 6, mappeGezeigt: false }"
    assert nach_dem_epilog("lin", mappe, 10) == ["capitalArena.halle.lin"]
    # Kellerclub noch offen: Der Pfeil zeigt in die Halle, also steht sie auch dort (Verifizierer).
    beides = "{ kellerclubFertig: false, aussageGesehen: true, spurenPM: 6, mappeGezeigt: false }"
    assert "capitalArena.halle.lin" in nach_dem_epilog("lin", beides, 10)
    danach = "{ kellerclubFertig: true, aussageGesehen: true, spurenPM: 6, mappeGezeigt: true }"
    assert len(nach_dem_epilog("lin", danach, 10)) == 1


def mama_in_ironwood(merker: str) -> list[str]:
    """Wo Mama nach ihrer Partie in Ironwood steht (Feier noch offen), mit weiteren Merkern."""
    stand = json.dumps(str(STAND_NACH_AKT_1))
    laden = json.dumps(str(SKRIPT.with_name("altstand-lauf.cjs")))
    regeln = json.dumps(str(SKRIPT.with_name("gesamtsimulation-regeln.cjs")))
    return node(f"""(() => {{
        const welt = require({regeln}).ladeWelt(), st = require({laden}).ladeStand({stand});
        st.staende = [];
        st.besucht = new Set(["ironwood"]);
        const partie = {{ mamaFotoGesehen: true, mamaInKantine: true, mamaSpielt: true, kaufGesehen: true }};
        Object.assign(st.vars, partie, {{ feierGesehen: false }}, {merker});
        return d.aufstellung(welt, st, 12).get("mutter") || [];
    }})()""")


def test_mama_wartet_am_bus_nicht_auch_in_der_kantine():
    """Wer die Feier ablehnt, traf Mama vor der Abfahrt in der Kantine und am Bus (Nachtlauf 2.1.2027)."""
    kantine, bus = "ironwood.kantine.mama", "ironwood.aussen.mamaBus"
    assert mama_in_ironwood("{ einladungGesehen: false }") == [kantine]
    assert mama_in_ironwood("{ einladungGesehen: true, abfahrtSiliconGesehen: false }") == [bus]
    assert mama_in_ironwood("{ einladungGesehen: true, abfahrtSiliconGesehen: true }") == [kantine]


@pytest.mark.skipif(os.environ.get("ABENTEUER_SIMULATION") != "1", reason="nur mit ABENTEUER_SIMULATION=1")
def test_niemand_steht_doppelt():
    if not INKJS.exists():
        pytest.skip("app/node_modules/inkjs fehlt")
    ergebnis = subprocess.run(
        ["node", str(SKRIPT), "--startwerte", STARTWERT, "--sekunden", str(SEKUNDEN)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=SEKUNDEN * 2,
        check=False,
    )
    assert "Abspann: ja" in ergebnis.stdout, ergebnis.stdout + ergebnis.stderr
    assert ergebnis.returncode == 0, ergebnis.stdout
