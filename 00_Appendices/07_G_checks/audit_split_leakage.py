import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent
sys.path.insert(0, str(APP / '05_E_lipas_model'))
import pandas as pd

from data_ingestion import split_extended_dataset

CSV = '04_D_data/data/ingested_extended/extended_training_window_B_ready.csv.xz'
WINDOWS = {'window_A': ('2019-01-01', '2020-12-31'), 'window_B': ('2024-05-01', '2024-05-28')}


# Recreate the chronological 70/15/15 split used in training.
def load_split():
    df = pd.read_csv(APP / CSV, parse_dates=['date'])
    return df, split_extended_dataset(df, val_frac=0.15, test_frac=0.15, chronological=True)


# Pass only if every evaluation day lies in the test split.
def audit(df=None, split=None):
    if split is None:
        df, split = load_split()
    dates = {k: pd.to_datetime(split[f'dates_{k}']) for k in ('train', 'val', 'test')}
    sets = {k: set(v) for k, v in dates.items()}
    out = {'csv': CSV, 'splits': {}, 'windows': {}}
    for k, v in dates.items():
        out['splits'][k] = {'rows': len(v), 'start': str(v.min().date()), 'end': str(v.max().date())}
    ok = True
    for name, (start, end) in WINDOWS.items():
        days = pd.date_range(start, end, freq='D')
        counts = {k.upper(): sum(d in sets[k] for d in days) for k in sets}
        counts['UNKNOWN'] = sum(not any(d in s for s in sets.values()) for d in days)
        good = counts['TRAIN'] == 0 and counts['VAL'] == 0 and counts['UNKNOWN'] == 0 and counts['TEST'] == len(days)
        out['windows'][name] = {'start': start, 'end': end, 'days': len(days), 'membership': counts, 'ok_test_only': good}
        ok = ok and good
    out['ok'] = ok
    return out


def main():
    report = audit()
    print(json.dumps(report, indent=2))
    print('PASS' if report['ok'] else 'FAIL_LEAKAGE')
    return 0 if report['ok'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
