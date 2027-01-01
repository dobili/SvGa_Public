"""Dauertests Begleitung lückenlos (Befund des Autors 22.12.2026: Juno zwischen Maple Falls und Riverton).

Warum: Juno wollte nach Akt 1 mit {held} nach Riverton, stand aber in Maple Falls am Schachclub und lief
erst in Cedar Creek plötzlich mit. ``pipeline/abenteuer/begleitluecke-lauf.cjs`` spielt das Spiel und geht
bei jedem Stand der Begleitung alle offenen Übergänge ab: Dazukommen und Fortgehen muss erzählt sein.
OFFEN hält gemeldete Funde, deren Behebung eine Entscheidung zur Geschichte braucht; die Zahl sinkt nur.
"""

import json
import os
import shutil
import subprocess
from pathlib import Path

import pytest

HAUPTORDNER = Path(__file__).resolve().parents[2]
SKRIPT = HAUPTORDNER / "pipeline" / "abenteuer" / "begleitluecke-lauf.cjs"
INKJS = HAUPTORDNER / "app" / "node_modules" / "inkjs"
# Obergrenze der offenen, gemeldeten Funde: darf nur sinken (Ziel 0).
OFFEN_HOECHSTENS = 0
# Startwert 2 brauchte neben anderen Läufen 3192 Sekunden (23.12.2026); an der Zeitgrenze zählt er nicht.
SEKUNDEN = 6000
# Startwert 2 kommt bis nach dem Epilog; Startwert 1 bleibt in der Simulation nach der Arena hängen.
STARTWERT = "2"


def node(quelltext: str) -> object:
    """Führt JavaScript mit den Regeln des Laufs (``b``) aus und liest dessen JSON-Ausgabe."""
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    kopf = f"const b = require({json.dumps(str(SKRIPT))});"
    ergebnis = subprocess.run(
        ["node", "-e", kopf + f"console.log(JSON.stringify({quelltext}))"],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=120,
        check=True,
    )
    return json.loads(ergebnis.stdout)


def test_wechsel_und_nennung():
    assert node('b.wechsel(new Set(["juno"]), new Set(["mutter"]))') == [
        {"wer": "mutter", "art": "dazu"},
        {"wer": "juno", "art": "fort"},
    ]
    assert node('b.nennt(["erzaehler: Mama bleibt unten."], "mutter")') is True
    assert node('b.nennt(["juno: Da bist du ja!"], "juno")') is True
    assert node('b.nennt(["erzaehler: Der Weg endet hier."], "juno")') is False


def test_einsteigende_aus_dem_tag():
    assert node('b.einsteigende(["fahrzeug:bus>abfahrt:held,kettering"])') == ["held", "kettering"]
    assert node('b.einsteigende(["fahrzeug:bus>ankunft"])') is None


def test_wartet_anderswo():
    assert node('b.WARTET.test("Juno wartet in Cedar Creek am Steg.")') is True
    assert node('b.WARTET.test("Juno wartet schon neben einem grünen Fahrrad.")') is False


def test_beim_zweiten_mal_ohne_zeile():
    """Der Merker gilt nur an seiner Grenze und erst, wenn der Satz einmal gesagt ist."""
    grenze = '"mapleFalls.park", "wegMapleCedar.landstrasse", "dazu"'
    assert node(f"b.schonErzaehlt({{vars: {{junoEinholenErzaehlt: true}}}}, {grenze})") is True
    assert node(f"b.schonErzaehlt({{vars: {{}}}}, {grenze})") is False
    fort = '"mapleFalls.park", "wegMapleCedar.landstrasse", "fort"'
    assert node(f"b.schonErzaehlt({{vars: {{junoEinholenErzaehlt: true}}}}, {fort})") is False


def reise(vor="[]", nach="[]", dort="[]", zeilen="[]", drin="null") -> list[str]:
    """Funde der Reiseregel als „figur art“."""
    modul = 'require("./pipeline/abenteuer/begleitluecke-reise.cjs")'
    lage = (
        f"vor: new Set({vor}), nach: new Set({nach}), dort: new Set({dort}), zeilen: {zeilen}, drin: {drin}"
    )
    return node(f"{modul}.reisefunde({{ {lage} }}).map((f) => f.wer + ' ' + f.art)")


def test_reise_text_gegen_begleitung():
    """Der Befund am Morgenzug und je Regel eine Gegenprobe."""
    bleibt = '["erzaehler: Mama bleibt hier. „Ich komme mit dem Fernbus nach.“"]'
    assert reise(vor='["mutter"]', dort='["mutter"]', zeilen=bleibt) == ["mutter doppelt"]
    assert reise(vor='["mutter"]', zeilen=bleibt) == []
    zettel = '["juno: Der Zettel vom Coach wartet auf deine Mama."]'
    assert reise(vor='["juno"]', dort='["juno", "mutter"]', zeilen=zettel) == []
    # Fährt mit und ist da: kein Fund; fährt mit und ist nirgends: verloren.
    assert reise(vor='["juno"]', nach='["juno"]', drin='["held", "juno"]') == []
    assert reise(vor='["juno"]', drin='["held", "juno"]') == ["juno verloren"]
    # Am Ziel geht jemand mit, der vorher nicht da war und den keiner nennt.
    assert reise(nach='["juno"]') == ["juno dazu"]
    assert reise(nach='["juno"]', zeilen='["juno: Da bist du ja!"]') == []


def test_offene_funde_nur_weniger():
    ausnahmen = 'require("./pipeline/abenteuer/begleitluecke-geprueft.cjs")'
    offen = node(f"Object.values({ausnahmen}.OFFEN)")
    assert len(offen) <= OFFEN_HOECHSTENS
    assert all(offen)
    assert all(node(f"Object.values({ausnahmen}.GEPRUEFT)"))


def test_lauf_ohne_neue_funde():
    if os.environ.get("ABENTEUER_SIMULATION") != "1":
        pytest.skip("Der Lauf dauert bis zu 20 Minuten; mit ABENTEUER_SIMULATION=1 starten")
    if shutil.which("node") is None or not INKJS.exists():
        pytest.skip("Node oder app/node_modules/inkjs fehlt (vorher im Ordner app/ npm ci)")
    ergebnis = subprocess.run(
        ["node", str(SKRIPT), "--startwerte", STARTWERT, "--sekunden", str(SEKUNDEN)],
        cwd=HAUPTORDNER,
        capture_output=True,
        text=True,
        timeout=SEKUNDEN + 600,
    )
    assert ergebnis.returncode == 0, ergebnis.stdout[-4000:] + ergebnis.stderr[-1000:]


def test_mit_laterne_gehoert_der_steinbruch_dazu():
    """Die Laterne ist freiwillig; die Prüfung geht die dunklen Wege trotzdem ab (23.12.2026)."""
    stand = "{ vars: { ankunftIronwoodGesehen: true }, besitz: new Set(), karte: 'ironwood.aussen' }"
    welt = "require('./pipeline/abenteuer/gesamtsimulation-welt.cjs').ladeWelt()"
    ziele = "b.offeneUebergaenge(w, st).map(([, a]) => a.ziel.karte)"
    ohne, mit = node(
        f"((w, s) => [s, b.mitLaterne(s)].map((st) => {ziele}))({welt}, "
        f"Object.assign(require('./pipeline/abenteuer/gesamtsimulation-regeln.cjs').neuerStand(1), {stand}))"
    )
    assert "steinbruch.stollen" not in ohne
    assert "steinbruch.stollen" in mit


def test_die_probe_aendert_das_spiel_nicht():
    """Partien, Runden und besuchte Orte waren geteilt, jede Probe änderte das Spiel (28.12.2026)."""
    stand = "{ partien: { a: 1 }, staende: [{ k: 'q', i: 0 }], besucht: new Set(['x']), leser: null }"
    ergebnis = node(
        f"((st) => {{ const k = b.eigeneSammlungen(st); k.partien.a = 9; k.staende[0].i = 9; "
        f"k.staende.push(1); k.besucht.add('y'); return [st.partien.a, st.staende, [...st.besucht]]; }})"
        f"({stand})"
    )
    assert ergebnis == [1, [{"k": "q", "i": 0}], ["x"]]


def test_der_weg_spielt_die_ankunft_mit():
    """Vom Deich nach Port Delacroix und zurück: Der Held ist angekommen, Mama bleibt erzählt dort."""
    stand = (
        "{ vars: { mamaVorausDelacroix: true, endeAkt1Gesehen: true }, karte: 'wegSiliconDelacroix.deich' }"
    )
    angekommen = node(
        "((p, st) => b.offeneUebergaenge(p.welt, st, p).filter(([k]) => k === 'portDelacroix.aussen')"
        ".map(([, , dort]) => dort.vars.ankunftPortDelacroixGesehen))(b.probebuehne(), "
        f"Object.assign(require('./pipeline/abenteuer/gesamtsimulation-regeln.cjs').neuerStand(1), {stand}))"
    )
    assert angekommen and all(angekommen)


def test_eine_erinnerung_hat_einen_schluessel_fuer_jedes_ende():
    assert node('b.herkunft("erinnerung-london.rueckkehr")') == "erinnerung-london"
    assert node('b.herkunft("ironwood-aussen.anleger")') == "ironwood-aussen.anleger"
