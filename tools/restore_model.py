"""Recover the reviewed ONNX bytes from the companion static ZIP."""
import hashlib
import json
from pathlib import Path
import sys
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
package = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'submission/PawStudio-static.zip'
manifest = (root / 'docs/model-release.json').read_bytes()
model = json.loads(manifest)
gate = json.loads((root / 'web/src/ai/gate.json').read_text(encoding='utf8'))
name = 'pawstudio_multitask_int8.onnx'
with ZipFile(package) as archive:
    payload = archive.read('models/' + name)
if not (model['sha256'] == gate['model'] == hashlib.sha256(payload).hexdigest()):
    raise ValueError('The static bundle and the calibration must be from the same release.')
target = root / 'outputs/pawpularity'
target.mkdir(parents=True, exist_ok=True)
files = {target / name: payload, target / 'manifest.json': manifest}
for path, data in files.items():
    if path.exists() and path.read_bytes() != data:
        raise FileExistsError(f'Preserving different local experiment at {path}')
for path, data in files.items():
    if not path.exists():
        path.write_bytes(data)
print(f'Ready: {name} ({len(payload):,} bytes)')
