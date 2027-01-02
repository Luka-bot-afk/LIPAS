"""RMSE and block bootstrap ranges. Sites that share a day are kept together, so each day counts once."""
import numpy as np
import pandas as pd

DRAWS = 5000
SEED = 20261231
BLOCK_DAYS = {'A': 27, 'B': 7, 'prototype': 27}


# RMSE is the typical size of the error. Missing pairs are left out.
def rmse(a, b):
    a, b = np.asarray(a, dtype=float), np.asarray(b, dtype=float)
    m = np.isfinite(a) & np.isfinite(b)
    return float(np.sqrt(np.mean((a[m] - b[m]) ** 2))) if m.any() else float('nan')


# Row numbers of 5000 resampled series, built from blocks of consecutive units that wrap at the end.
def resample(n, block):
    rng = np.random.default_rng(SEED)
    start = rng.integers(0, n, (DRAWS, int(np.ceil(n / block))))
    return ((start[:, :, None] + np.arange(block)) % n).reshape(DRAWS, -1)[:, :n]


# unit is the day of each row, or its month for Diviner passes. block 0 gives no ranges.
# Each forecast is compared with the reference on the rows where both exist.
def score(truth, forecasts, unit, all_units, block, reference='persistence'):
    truth, unit = np.asarray(truth, dtype=float), pd.Index(unit)
    all_units = pd.Index(all_units)
    pos = all_units.get_indexer(unit)
    draws = resample(len(all_units), block) if block else None

    def sums(values, keep):
        err = np.where(keep, (np.asarray(values, dtype=float) - truth) ** 2, 0.0)
        return np.bincount(pos, err, len(all_units)), np.bincount(pos, keep.astype(float), len(all_units))

    def spread(total, count):
        with np.errstate(invalid='ignore', divide='ignore'):
            return np.sqrt(total[draws].sum(1) / count[draws].sum(1))

    out = []
    for name, values in forecasts.items():
        ok = np.isfinite(truth) & np.isfinite(np.asarray(values, dtype=float))
        rec = {'forecast': name, 'rows': int(ok.sum()), 'days': int(pd.Index(unit[ok]).nunique()), 'rmse': rmse(values, truth)}
        if ok.any() and draws is not None:
            rec['rmse_low'], rec['rmse_high'] = np.nanpercentile(spread(*sums(values, ok)), [2.5, 97.5])
        if ok.any() and name != reference and reference in forecasts:
            both = ok & np.isfinite(np.asarray(forecasts[reference], dtype=float))
            a, b = sums(values, both), sums(forecasts[reference], both)
            rec['minus_persistence'] = float(np.sqrt(a[0].sum() / a[1].sum()) - np.sqrt(b[0].sum() / b[1].sum()))
            if draws is not None:
                rec['minus_low'], rec['minus_high'] = np.nanpercentile(spread(*a) - spread(*b), [2.5, 97.5])
        out.append(rec)
    return out
