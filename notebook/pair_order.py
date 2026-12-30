"""Measure pair ordering by score gap on existing Phase 1 predictions.

Only compare photos evaluated by the same fitted model. Input rows identify
profiles, not multiple views of an individual animal. Pairs share examples.
"""
from pathlib import Path

import numpy as np
import pandas as pd

FOLDER = Path(__file__).resolve().parents[1] / "outputs" / "pawpularity"
BANDS = [0, 5, 10, 20]
NAMES = ["[0,5)", "[5,10)", "[10,20)", "[20,100]"]


def compare_groups(groups, column):
    total = np.zeros(len(BANDS), dtype=np.int64)
    correct = np.zeros_like(total)
    for group in groups:
        # Round as shown in the UI so displayed ties are not judged as wins.
        score = np.rint(group[column].to_numpy() * 10).astype(int)
        actual = group.actual.to_numpy()
        for i in range(1, len(group)):
            ds = score[i] - score[:i]
            dy = actual[i] - actual[:i]
            keep = (ds != 0) & (dy != 0)
            band = np.searchsorted(BANDS[1:], np.abs(ds[keep]) / 10, side="right")
            right = ds[keep] * dy[keep] > 0
            total += np.bincount(band, minlength=len(BANDS))
            correct += np.bincount(band[right], minlength=len(BANDS))
    return pd.DataFrame({"gap": NAMES, "pairs": total, "correct": correct,
                         "agreement": correct / total})


if __name__ == "__main__":
    oof = pd.read_csv(FOLDER / "oof.csv")
    holdout = pd.read_csv(FOLDER / "errors.csv")
    dev = compare_groups((rows for _, rows in oof.groupby("fold")), "CNN FP32")
    test = compare_groups([holdout], "estimate")
    report = pd.concat([dev.assign(split="within_fold"), test.assign(split="holdout_int8")])
    report.to_csv(FOLDER / "pair_order.csv", index=False)
    print(report.to_string(index=False))
