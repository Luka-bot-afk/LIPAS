import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path.insert(0, str(APP / '05_E_lipas_model'))
CSV = APP / '04_D_data/data/ingested_extended/extended_training_window_B_ready_eval.csv.xz'
# Evaluation windows: A covers 2019 and 2020, B covers May 2024.
WINDOWS = {'A': ('2019-01-01', '2020-12-31'), 'B': ('2024-05-01', '2024-05-28')}


# Score one replica over all three sites. label overrides the default target column.
def run(hazard, replica, label=None):
    # Imported here because that module loads the replicas.
    from scripts.run_14day_flagship_study import SITES, build_site_rows
    ap = argparse.ArgumentParser(description=f'Score the {hazard} replica on Window A or Window B.')
    ap.add_argument('--window-label', required=True, choices=['A', 'B'], help='evaluation window')
    ap.add_argument('--csv', default=str(CSV), help='evaluation table')
    ap.add_argument('--out', help='optional CSV path for daily rows')
    args = ap.parse_args()
    w = args.window_label
    start, end = (pd.Timestamp(x) for x in WINDOWS[w])
    df = pd.read_csv(args.csv, parse_dates=['date'])
    rows = []
    for site in SITES:
        for _, row in build_site_rows(df, site, start, end).iterrows():
            d = pd.Timestamp(row['date'])
            doy = int(d.day_of_year)
            # Use the replica specific label when given, otherwise the next day value.
            truth = label(row, site, doy, w) if label else float(row[f'target_{hazard}'])
            rows.append({'site': site, 'date': str(d.date()), 'truth': truth, 'replica': float(replica(row, doy))})
    res = pd.DataFrame(rows)
    # RMSE pooled over all site days.
    rmse = float(np.sqrt(np.mean((res['replica'] - res['truth']) ** 2)))
    print(f'Window {w} {hazard}: rows={len(res)} replica_rmse={rmse:.6f}')
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        res.to_csv(args.out, index=False)
    return rmse
