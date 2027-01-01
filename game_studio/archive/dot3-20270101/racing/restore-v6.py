"""Reassemble the original v6 source ZIP and verify its digest (Python 3)."""
from pathlib import Path
import hashlib, zipfile
base = Path(__file__).resolve().parent
target = base / "Speed-Legend-v6-Source.zip"
parts = [base / f"{target.name}.part{i:02}" for i in range(1, 6)]
data = b"".join(p.read_bytes() for p in parts)
assert len(data) == 30486654
assert hashlib.sha256(data).hexdigest() == "f4434424ab60eaa2b33a104fcf072fbed0b4188281050b369ac08adb7fea7040"
if target.exists():
    assert target.read_bytes() == data, "Existing output differs; will not overwrite it."
else:
    target.write_bytes(data)
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
print("Verified", target.name, len(data))
