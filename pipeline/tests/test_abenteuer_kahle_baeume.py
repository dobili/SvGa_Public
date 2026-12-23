"""Dauertest: Im Winter, mit und ohne Schnee, steht kein belaubter Laubbaum, keiner wird gerechnet.

Warum: Der Autor hat den gerechneten kahlen Baum („Strichmännchen“) schon am 7.12.2026 durch gezeichnete
ersetzen lassen und möchte ihn nie wieder sehen (22.12.2026). Trotzdem standen noch vier in Silicon Bay,
26 am Bahndamm (Winter nur nach dem Stand der Geschichte) und elf Fichten am Geysirbecken, die als
Laubbaum galten. Im Schnee standen bis 23.12.2026 noch 97 belaubte Laubbäume (Riverton, Kanalweg,
Schleuse, Lockport, Ironwood, Steinbruch). Die Rechnung ist seither fort; dieser Test sorgt dafür, dass
jede Karte in jedem Stand kahl gezeichnete Bäume (Katalogfeld ``kahl``) hat. Ohne privates Paket.
"""

from pipeline.abenteuer import jahreszeit as J
from pipeline.abenteuer.bedingung import erfuellt
from pipeline.abenteuer.moebelliste import lade_moebel
from pipeline.abenteuer.winter import faerbe, sorte

# „Szene: Möbel“ → Grund, warum dieser belaubte Baum im Winter bleibt (derzeit keiner).
GEPRUEFT: dict[str, str] = {}
WINTER = ("winter", "winter_mild")


def _belaubt(szene: dict, variablen: dict, katalog: dict) -> list[str]:
    """Laubbäume mit Laub, die in diesem Stand zu sehen sind."""
    namen = [
        o["moebel"]
        for o in szene.get("objekte", [])
        if o.get("moebel") in katalog and ("wenn" not in o or erfuellt(o["wenn"], variablen))
    ]
    return [n for n in namen if sorte(n, katalog[n].get("art")) == "laubbaum" and not katalog[n].get("kahl")]


def _befunde(szenen: dict[str, dict]) -> set[str]:
    """„Szene: Möbel“ für jede Karte, jeden Stand und jede Fassung im Winter."""
    katalog, befunde = lade_moebel(), set()
    for eintrag in J.karteneintraege(J.lade_orte()).values():
        for _, meilensteine in J.STAENDE:
            for neben in J.faelle(eintrag):
                variablen = {**neben, **meilensteine}
                name = J.fassung(eintrag, variablen)
                szene = szenen.get(name, {})
                zeit = J.jahreszeit_vorgabe(eintrag, variablen) or szene.get("jahreszeit")
                if zeit in WINTER:
                    befunde |= {f"{name}: {n}" for n in _belaubt(szene, variablen, katalog)}
    return befunde


def test_im_winter_nur_gezeichnete_kahle_baeume():
    befunde = _befunde(J.lade_szenen())
    assert sorted(befunde - set(GEPRUEFT)) == []
    assert set(GEPRUEFT) <= befunde, "behobene Ausnahmen streichen"


def test_belaubter_baum_wird_gemeldet():
    szenen = J.lade_szenen()
    faelle = {"weg-cedar-riverton-bahndamm": "wc5Birke", "steinbruch-grube": "st5Birke"}  # ohne, mit Schnee
    for name in faelle:
        ohne = [{k: v for k, v in o.items() if k != "wenn"} for o in szenen[name]["objekte"]]
        szenen[name] = {**szenen[name], "objekte": ohne}
    befunde = _befunde(szenen)
    assert all(f"{name}: {baum}" in befunde for name, baum in faelle.items())


def test_kein_baum_wird_gerechnet_entlaubt():
    """Der Umriss eines Laubbaums bleibt in jeder Jahreszeit; Fichten sind Nadelbäume."""
    baum = [(70, 150, 60, 255)] * 12 + [(110, 75, 45, 255), (0, 0, 0, 0)] * 6
    for zeit in ("winter", "winter_mild", "herbst"):
        assert [p[3] for p in faerbe("laubbaum", zeit, 4, 6, baum)] == [p[3] for p in baum], zeit
    assert sorte("ntFichteGross", "baum") == "nadelbaum"
