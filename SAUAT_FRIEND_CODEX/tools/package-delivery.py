"""Build the handoff ZIP from delivery/ and tools/, excluding local QA files."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent.parent
archive = root / "SAUAT_delivery_draft.zip"
files = sorted(
    path
    for folder in (root / "delivery", root / "tools")
    for path in folder.rglob("*")
    if path.is_file() and not any(part in {".qa", "__pycache__"} for part in path.relative_to(root).parts)
)

with ZipFile(archive, "w", compression=ZIP_DEFLATED, compresslevel=9) as output:
    for path in files:
        output.write(path, path.relative_to(root).as_posix())

print(f"{archive}: {len(files)} files")
