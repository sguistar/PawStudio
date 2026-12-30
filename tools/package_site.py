"""Package only assets in this build. Never zip a working directory wholesale."""
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "web" / "dist"
PACKAGE = ROOT / "submission" / "PawStudio-static.zip"


def static_package():
    sw = (DIST / "sw.js").read_text(encoding="utf-8")
    files = json.loads(re.search(r"FILES = (\[.*?\]);", sw)[1])
    base = files[0]
    names = {item.removeprefix(base) for item in files if item != base}
    names.update({"sw.js", "third-party.md", "notices.txt"})
    assert "index.html" in names
    size = 0
    with ZipFile(PACKAGE, "w", compression=ZIP_DEFLATED) as bundle:
        for name in sorted(names):
            file = DIST / name
            if not file.resolve().is_relative_to(DIST.resolve()) or file.stat().st_size > 25 * 1024**2:
                raise ValueError(f"Unexpected release file {name}")
            size += file.stat().st_size
            bundle.write(file, name)
    print(f"{len(names)} files, {size:,} bytes unpacked, {PACKAGE.stat().st_size:,} bytes zipped")


if __name__ == "__main__":
    static_package()
