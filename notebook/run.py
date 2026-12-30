"""Run the standalone Kaggle notebook using the current shared Python environment."""
import argparse
import os
from pathlib import Path

import nbformat
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
mode = parser.add_mutually_exclusive_group(required=True)
mode.add_argument("--smoke", action="store_true", help="Use 100 synthetic patterns")
mode.add_argument("--data", type=Path, help="Official directory with train.csv and train/")
args = parser.parse_args()
os.environ["PAW_SMOKE"] = str(int(args.smoke))
if args.data:
    os.environ["PAW_DATA"] = str(args.data.resolve())
out = ROOT / "outputs" / ("synthetic" if args.smoke else "pawpularity")
out.mkdir(parents=True, exist_ok=True)
book = nbformat.read(Path(__file__).with_name("train_and_export_onnx.ipynb"), as_version=4)
client = NotebookClient(book, timeout=3600, kernel_name="python3", record_timing=False)
client.on_cell_start = lambda cell, cell_index: print(f"Cell {cell_index+1}/{len(book.cells)}", flush=True)
client.execute(cwd=str(ROOT))
nbformat.write(book, out / "executed.ipynb")
print((out / "manifest.json").read_text(encoding="utf-8"))
