"""Evaluate the deployed INT8 cat/dog signal on COCO val2017, shard 0.

Usage: python notebook/calibrate_gate.py data/coco-val/part0.parquet
Source: https://huggingface.co/datasets/detection-datasets/coco/tree/main/data
Only aggregate results and the threshold leave this local evaluation.
"""
import hashlib
import json
import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
import pyarrow.parquet as pq
from sklearn.metrics import roc_auc_score, roc_curve
from sklearn.model_selection import train_test_split


def evaluate(shard, session, manifest):
    mean, std = (np.array(manifest["input"][key], dtype=np.float32) for key in ("mean", "std"))
    side = manifest["input"]["side"]
    labels, scores = [], []
    for batch in pq.ParquetFile(shard).iter_batches(64, columns=["objects.category", "image.bytes"]):
        for example in batch.to_pylist():
            categories = example["objects"]["category"]
            labels.append(bool({15, 16}.intersection(categories)))
            encoded = np.frombuffer(example["image"]["bytes"], dtype=np.uint8)
            rgb = cv2.resize(cv2.imdecode(encoded, cv2.IMREAD_COLOR), (side, side))[:, :, ::-1]
            x = (rgb.astype(np.float32) / 255 - mean) / std
            # Dynamic quantization uses each image's range, as in the browser.
            score = session.run(["pet_probability"], {"images": x.transpose(2, 0, 1)[None]})[0]
            scores.append(float(score.item()))
    return np.array(labels), np.array(scores)


def metrics(labels, scores, cutoff):
    passed = scores >= cutoff
    return {
        "pet": int(labels.sum()), "other": int((~labels).sum()),
        "pet_flagged": int((labels & ~passed).sum()),
        "other_passed": int((~labels & passed).sum()),
        "false_negative_rate": float((~passed)[labels].mean()),
        "false_positive_rate": float(passed[~labels].mean()),
    }


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    folder = root / "outputs/pawpularity"
    meta = json.loads((folder / "manifest.json").read_text(encoding="utf8"))
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    session = ort.InferenceSession(str(folder / meta["artifact"]), options, providers=["CPUExecutionProvider"])
    shard = Path(sys.argv[1])
    y, s = evaluate(shard, session, meta)
    cal, test = train_test_split(np.arange(len(y)), test_size=0.5, random_state=2027, stratify=y)
    fp, tp, thresholds = roc_curve(y[cal], s[cal])
    cutoff = float(thresholds[np.argmax(tp - fp)])
    report = {
        "model": meta["sha256"], "shard": hashlib.sha256(shard.read_bytes()).hexdigest(),
        "threshold": cutoff, "calibration": metrics(y[cal], s[cal], cutoff),
        "baseline": metrics(y[test], s[test], .5),
        "test": metrics(y[test], s[test], cutoff),
        "auc": float(roc_auc_score(y[test], s[test])),
    }
    (root / "outputs/gate.json").write_text(json.dumps(report, indent=2), encoding="utf8")
    print(json.dumps(report, indent=2))
