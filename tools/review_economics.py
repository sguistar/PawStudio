"""Execute the portable economics notebook and export a private HTML reading copy."""
from pathlib import Path
from html import escape
import nbformat
from nbclient import NotebookClient
import markdown

root = Path(__file__).resolve().parents[1]
out = root / 'outputs' / 'stage4'
out.mkdir(parents=True, exist_ok=True)
book = nbformat.read(root/'notebook/unit_economics_sim.ipynb', as_version=4)
nbformat.validate(book)
NotebookClient(book,timeout=180,kernel_name='python3',record_timing=False).execute(cwd=str(out))
nbformat.write(book, out/'economics-executed.ipynb')
sections = []
for c in book.cells:
    if c.cell_type=='markdown':
        sections.append(markdown.markdown(c.source))
        continue
    sections.append('<details><summary>Calculation</summary><pre>'+escape(c.source)+'</pre></details>')
    for item in c.outputs:
        d=item.get('data',{})
        if 'text/html' in d:
            sections.append('<div class="table">'+d['text/html']+'</div>')
        elif 'image/png' in d:
            sections.append('<img alt="Distribution of simulated orders in three scenarios" src="data:image/png;base64,'+d['image/png']+'">')
        elif item.get('text'):
            sections.append('<pre>'+escape(item.text)+'</pre>')
html = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>PawStudio • Funding scenarios</title><style>
body{margin:0 auto;max-width:960px;padding:4vw;font:17px/1.55 system-ui;color:#193e36;background:#fffefa}
h1{font-size:clamp(26px,4vw,42px);line-height:1.1}h2{margin-top:1.5em;border-top:1px solid #b8cbc5;padding-top:1em}
img{width:100%;height:auto}summary{font-size:14px;color:#45665e;cursor:pointer}pre{font:14px/1.6 monospace;
background:#f0f6f2;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px}
.table{overflow:auto;margin:14px 0}table{border:0;border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{border:0;border-bottom:1px solid #dae4de;text-align:right;padding:9px 7px}thead{background:#164d40;color:white}
tbody tr:nth-child(even){background:#eef5ee}a{color:#186754}</style><main>"""
(root/'submission'/'economics.html').write_text(html+'\n'.join(sections)+'</main></html>',encoding='utf8')
print((out/'pawstudio_monthly_usd.csv').read_text())
print((out/'pawstudio_reserve_usd.csv').read_text())
