"""Download CRaTER housekeeping records and compute the daily dose rate at the lunar surface.

The instrument adds up dose all day. Only the start of each daily file is needed: the dose of a day is
the first record of the next day minus the first record of that day.
"""
import argparse
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'rerun/raw/crater'
OUT = ROOT / 'rerun/measurements'
BASE = 'https://pds-ppi.igpp.ucla.edu/data/LRO-L-CRAT-3_4-DDR-PROCESSED-V1.0/DATA'
SPANS = {'A': ('2019-01-01', '2021-01-01'), 'B': ('2024-05-01', '2024-05-29'), '2025': ('2025-01-01', '2026-01-01')}
# Measured step of 13.6 microrad (Mazur et al. 2011, Table 1) against the 20 microrad used in the archive.
STEP_CORRECTION = 13.6 / 20.0
# The total sometimes drops by one full 16 bit counter, 65536 steps of 20 microrad, and jumps back up later.
# A large rise without an earlier drop is a real storm and is kept.
ROLLOVER = 65536 * 20e-6
# Dose equivalent per dose in silicon at the surface, 57.1 microSv/h over 13.2 microGy/h (Zhang et al. 2020).
SV_PER_GY = 57.1 / 13.2


def get(url, **kw):
    for _ in range(6):
        try:
            r = requests.get(url, timeout=20, **kw)
            if r.status_code in (200, 206, 404):
                return r
        except requests.RequestException:
            pass
    raise SystemExit(f'could not read {url}')


# The first six records of one day. An empty file marks a day with no data in the archive.
def fetch(day):
    path = RAW / f'{day:%Y%j}.txt'
    if path.exists():
        return
    folder, name = f'{BASE}/{day:%Y}/{day:%Y%j}/', f'CRAT_L2_HK_{day:%Y%j}_V01.TAB'
    r = get(folder + name, headers={'Range': 'bytes=0-1973'})
    if r.status_code == 404:
        found = sorted(set(re.findall(r'CRAT_L2_HK_\d+_V\d+\.TAB', get(folder).text)))
        r = get(folder + found[-1], headers={'Range': 'bytes=0-1973'}) if found else None
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(r.text if r is not None else '')


# Time in seconds and total dose in rad (archive scale) of the first record that belongs to the day.
def first_record(day):
    path = RAW / f'{day:%Y%j}.txt'
    for line in path.read_text().splitlines() if path.exists() else []:
        p = [x.strip().strip('"') for x in line.split(',')]
        if len(p) > 30 and p[2].startswith(f'{day:%Y-%m-%d}'):
            return pd.Timestamp(p[2]), float(p[29])
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--window-label', choices=list(SPANS), nargs='*', default=list(SPANS))
    args = ap.parse_args()
    height = pd.read_csv(OUT / 'lro_daily_height.csv').set_index('date')
    rows = []
    for w in args.window_label:
        days = pd.date_range(SPANS[w][0], pd.Timestamp(SPANS[w][1]) + pd.Timedelta(days=1))
        with ThreadPoolExecutor(4) as ex:
            list(ex.map(fetch, days))
        dropped = False
        for d in days[:-1]:
            a, b = first_record(d), first_record(d + pd.Timedelta(days=1))
            raw, note = np.nan, ''
            if a is None or b is None:
                note = 'missing record'
            elif not 23.0 <= (b[0] - a[0]).total_seconds() / 3600.0 <= 25.0:
                note = 'gap in the record'
            else:
                rise = b[1] - a[1]
                if rise > ROLLOVER and dropped:
                    rise, note, dropped = rise - ROLLOVER, 'one rollover removed', False
                elif -ROLLOVER < rise <= 0:
                    rise, note, dropped = rise + ROLLOVER, 'one rollover added', True
                raw = rise / ((b[0] - a[0]).total_seconds() / 86400.0)
                if raw <= 0:
                    raw, note = np.nan, 'counter reset'
            f = height.surface_factor.get(str(d.date()), np.nan)
            # rad per day to microGy per hour, then to mSv per hour at the surface.
            si = raw * STEP_CORRECTION * f * 1e4 / 24.0
            rows.append({'date': str(d.date()), 'archive_rad_per_day': raw, 'surface_factor': f,
                         'surface_silicon_microGy_h': si, 'surface_mSv_h': si * SV_PER_GY / 1000.0, 'note': note})
    df = pd.DataFrame(rows).round(8)
    df.to_csv(OUT / 'crater_daily_dose.csv', index=False)
    print(f'wrote {OUT / "crater_daily_dose.csv"}: {len(df)} days, {df.surface_mSv_h.notna().sum()} with a dose')


if __name__ == '__main__':
    main()
