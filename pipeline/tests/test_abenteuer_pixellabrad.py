"""Tests für pipeline/abenteuer/pixellabrad.py: Radzustände von Held, Heldin und Juno."""

import json
import zipfile

from pipeline.abenteuer import pixellabrad as R

PNG = b"\x89PNG-Probe"


def _zustand(name: str, ordner: str, richtungen: tuple[str, ...], bilder: int) -> dict:
    stamm = f"{ordner}/animations/Lange_Beschreibung"
    animation = {r: [f"{stamm}/{r}/frame_{i:03d}.png" for i in range(bilder)] for r in richtungen}
    return {
        "character": {"name": name, "size": {"width": 48, "height": 48}},
        "folder": ordner,
        "frames": {"animations": {"Lange_Beschreibung": animation} if richtungen else {}},
    }


def _export(pfad):
    zustaende = [
        {"character": {"name": "Idle", "size": {"width": 32, "height": 32}}, "folder": "Idle", "frames": {}},
        _zustand("sitting on a small r", "sitting_on_a_small_r", R.RICHTUNGEN, 11),
        _zustand("standing still on th", "standing_still_on_th", (), 0),
        _zustand("pushing a small red", "pushing_a_small_red", ("south", "north", "east", "west"), 9),
    ]
    pfad.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(pfad, "w") as z:
        z.writestr("metadata.json", json.dumps({"states": zustaende}))
        for s in zustaende[1:]:
            for r in R.RICHTUNGEN:
                z.writestr(f"{s['folder']}/rotations/{r}.png", PNG)
            for liste in s["frames"]["animations"].get("Lange_Beschreibung", {}).values():
                for bild in liste:
                    z.writestr(bild, PNG)


def test_ordner_nach_zustandsnamen():
    assert R.radordner("sitting on a small g") == "radfahren"
    assert R.radordner("standing_still_on_th") == "radstehen"
    assert R.radordner("pushing a small gree") == "radaufsteigen"
    assert R.radordner("Sitting on an invisi") is None
    assert R.radordner("Idle") is None


def test_legt_drei_radzustaende_wie_die_uebrigen_zustaende_ab(tmp_path):
    _export(tmp_path / R.RADEXPORTE["juno"])
    figur = tmp_path / R.ZIEL / "juno"
    (figur / "zustaende" / "sitzstuhl").mkdir(parents=True)
    zahl = R.uebernimm_figur(tmp_path, "juno")
    assert zahl == {
        "radfahren": {"rotations": 8, "richtungen": 8, "bilder": 11},
        "radstehen": {"rotations": 8, "richtungen": 0, "bilder": 0},
        "radaufsteigen": {"rotations": 8, "richtungen": 4, "bilder": 9},
    }
    fahren = figur / "zustaende" / "radfahren"
    assert (fahren / "rotations" / "north-east.png").exists()
    assert (fahren / "animations" / "south-west" / "frame_010.png").exists()
    assert json.loads((fahren / "metadata.json").read_text())["states"][0]["character"]["size"]["width"] == 48
    assert (figur / "zustaende" / "sitzstuhl").exists()  # andere Zustände bleiben


def test_ohne_export_oder_figur_geschieht_nichts(tmp_path):
    assert R.uebernimm_figur(tmp_path, "held-0") is None
    assert R.uebernimm_figur(tmp_path, "abe") is None
    assert set(R.RADEXPORTE) == {"held-0", "heldin-0", "juno", "statist.radler", "statist.radlerin"}


def test_schieben_nach_osten_ist_das_spiegelbild_von_westen(tmp_path):
    # Radfahrer der Karten (28.12.2026): Nach Osten verdeckte das Rad die Beine.
    from PIL import Image

    zustand = tmp_path / "radaufsteigen"
    for ordner in ("rotations", "animations/west", "animations/east"):
        (zustand / ordner).mkdir(parents=True)
    west = Image.new("RGBA", (4, 1))
    west.putpixel((0, 0), (255, 0, 0, 255))
    for ziel in ("rotations/west.png", "rotations/east.png", "animations/west/frame_000.png"):
        west.save(zustand / ziel)
    assert R.spiegele_osten(zustand) == 2
    for ziel in ("rotations/east.png", "animations/east/frame_000.png"):
        assert Image.open(zustand / ziel).getpixel((3, 0)) == (255, 0, 0, 255)


def test_groessere_leinwand_verliert_den_helm_nicht(tmp_path):
    # Fahrbilder auf 68 × 68: Der Radbogen schnitt oben 20 Zeilen ab (28.12.2026).
    from PIL import Image

    for i, oben in enumerate((10, 13)):
        bild = Image.new("RGBA", (68, 68))
        bild.paste((0, 0, 0, 255), (30, oben, 38, 58))
        bild.paste((255, 0, 0, 255), (30, oben, 38, oben + 2))  # Helm
        bild.save(tmp_path / f"frame_{i:03d}.png")
    assert R.auf_leinwand(tmp_path) == 2
    for pfad in tmp_path.glob("*.png"):
        bild = Image.open(pfad)
        rahmen = bild.getchannel("A").getbbox()
        assert bild.size == (R.LEINWAND, R.LEINWAND)
        assert rahmen[3] == R.REIFEN + 1
        assert bild.getpixel((24, rahmen[1])) == (255, 0, 0, 255)
    assert R.auf_leinwand(tmp_path) == 0
