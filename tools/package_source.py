"""Build the shareable source archive from a small allowlist."""
from pathlib import Path
import json
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
files = {root / path for path in [
    'README.en.md' if (root/'README.en.md').exists() else 'README.md','LICENSE','docs/phase-2.md','.gitignore','dev.ps1',
    'backend/main.py','docs/model-release.json','web/index.html','web/offline.js',
    'web/package.json','web/package-lock.json','web/tsconfig.json','web/vite.config.ts',
    'web/public/paw.svg','submission/Demo-script.md','submission/Kaggle-Writeup.md','submission/PawStudio-Kaggle.ipynb'
]}
for folder, pattern in [('web/src','*.ts'),('web/src','*.tsx'),('web/src','*.css'),
                        ('web/src/ai','gate.json'),('web/public/samples','*.jpg'),
                        ('tools','*.py'),('notebook','*.py'),('notebook','*.ipynb')]:
    files.update(p for p in (root / folder).rglob(pattern) if not any(
        part.startswith('.') for part in p.relative_to(root).parts))
out = root / 'submission/PawStudio-source.zip'
with ZipFile(out, 'w', ZIP_DEFLATED) as archive:
    for file in sorted(files):
        data = file.read_bytes()
        if file.suffix == '.ipynb' and any(c.get('outputs') for c in json.loads(data)['cells']):
            raise ValueError('Notebook must be free of saved outputs')
        archive.writestr('README.md' if file.name=='README.en.md' else file.relative_to(root).as_posix(),data)
print(f'{len(files)} source files, {out.stat().st_size:,} bytes')
