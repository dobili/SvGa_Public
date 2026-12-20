"""Tests des Abholens von Einsendungen des Karteneditors (editorabholen.py, Dashboard 20.12.2026)."""

import base64
import json

from pipeline.abenteuer import editorabholen, editorrueck

AENDERUNG = {"format": "karteneditor-aenderungen", "fassung": 1, "szenen": [{"datei": "a.json"}]}


class Server:
    """Nachgebildete Schnittstelle /api/admin/editor: zwei neue Einsendungen."""

    def __init__(self):
        self.berichte = {}

    def __call__(self, methode, pfad, koerper):
        if methode == "GET" and pfad.endswith("?stand=neu"):
            return {"einsendungen": [{"id": 5}, {"id": 4}]}
        nummer = int(pfad.split("/")[4])
        if methode == "GET":
            return {
                "einsendung": {"id": nummer, "notiz": "enger" if nummer == 4 else ""},
                "aenderungen": AENDERUNG,
            }
        self.berichte[nummer] = koerper
        return {"ok": True}


def test_holt_ab_arbeitet_ein_und_berichtet(tmp_path, monkeypatch):
    monkeypatch.setattr(editorrueck, "BERICHTSORDNER", tmp_path / "bericht")

    def ruecklauf(argumente):
        ordner = tmp_path / "bericht" / argumente[0].rsplit("/", 1)[1].removesuffix(".json")
        ordner.mkdir(parents=True)
        (ordner / "bericht.md").write_text("# Rücklauf\n", encoding="utf-8")
        (ordner / "a.png").write_bytes(b"\x89PNG")
        return 1 if "dashboard-5" in argumente[0] else 0

    monkeypatch.setattr(editorrueck, "main", ruecklauf)
    server = Server()
    assert editorabholen.hole_ab(server, tmp_path / "privat", None, False, True) == [4, 5]
    abgelegt = tmp_path / "privat" / "editor" / "rueck" / "dashboard-4.json"
    assert json.loads(abgelegt.read_text(encoding="utf-8")) == AENDERUNG
    assert server.berichte[4]["stand"] == "eingearbeitet"
    assert server.berichte[4]["bericht"].startswith("Notiz des Autors: enger")
    assert server.berichte[5]["stand"] == "konflikt"
    assert base64.b64decode(server.berichte[4]["bilder"][0]["daten"]) == b"\x89PNG"


def test_trocken_legt_nur_ab(tmp_path, monkeypatch):
    monkeypatch.setattr(
        editorrueck, "main", lambda _a: (_ for _ in ()).throw(AssertionError("kein Rücklauf"))
    )
    server = Server()
    assert editorabholen.hole_ab(server, tmp_path, 4, True, False) == [4]
    assert (tmp_path / "editor" / "rueck" / "dashboard-4.json").exists()
    assert server.berichte == {}


def test_zu_grosse_vorschau_bleibt_draussen(tmp_path):
    (tmp_path / "klein.png").write_bytes(b"x")
    (tmp_path / "gross.png").write_bytes(b"x" * (editorabholen.BILD_BYTES + 1))
    assert [b["name"] for b in editorabholen.bilder_des_berichts(tmp_path)] == ["klein.png"]


def test_pins_im_bericht_und_antwort():
    text = editorabholen.pinliste(
        {"pins": [{"id": "p1", "datei": "a.json", "x": 4, "y": 8, "text": "Zaun?", "foto": True}]}
    )
    assert "## Aufträge (Pins)" in text and "- p1 a (4, 8): Zaun? [Foto]" in text
    assert editorabholen.pinliste({}) == ""
    gesendet = []
    editorabholen.beantworte_pin(
        lambda m, p, k: gesendet.append((m, p, k)) or {}, "p1", "erledigt", "ergänzt"
    )
    assert gesendet == [("POST", "/api/admin/editor/pin/p1", {"stand": "erledigt", "antwort": "ergänzt"})]
    try:
        editorabholen.beantworte_pin(lambda *_: {}, "../x", "erledigt", None)
    except ValueError:
        pass
    else:
        raise AssertionError("ungültige Kennung angenommen")
