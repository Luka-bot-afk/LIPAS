"""Download Diviner data for each orbiter pass over a site and reduce it to one surface temperature per pass.

Needs lro_passes.csv from fetch_lro_track.py. Only the footprints near a site are kept, but every 10 minute
file is downloaded in full (about 850 files of 10 to 30 MB each).
"""
import argparse
import io
import sys
import zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd
import requests

from reduce_diviner import reduce_pass

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'rerun/raw/diviner'
OUT = ROOT / 'rerun/measurements'
sys.path.insert(0, str(ROOT.parent / '05_E_lipas_model'))
from lunar_sites import get_site_by_name
BASE = 'https://pds-geosciences.wustl.edu/lro/lro-l-dlre-4-rdr-v1/lrodlr_1002/data'
MAX_DEG = 0.5
# Column number, name and type of the fields used, in the archive record of 33 fields.
FIELDS = {2: 'jdate', 3: 'orbit', 17: 'c', 23: 'tb', 24: 'clat', 25: 'clon', 26: 'cemis', 29: 'cloctime', 30: 'qca', 32: 'qmi'}
RECORD = 342


def names_for(t):
    return sorted({(t + pd.Timedelta(seconds=s)).floor('10min').strftime('%Y%m%d%H%M') for s in (-12, 0, 12)})


def fetch(job):
    name, places = job
    path = RAW / f'{name}.csv'
    if path.exists():
        return name
    url = f'{BASE}/{name[:4]}/{name[:6]}/{name[:8]}/{name}_rdr.zip'
    for _ in range(5):
        try:
            r = requests.get(url, timeout=180)
            if r.status_code in (200, 404):
                break
        except requests.RequestException:
            r = None
    if r is None or r.status_code != 200:
        return f'{name} missing'
    z = zipfile.ZipFile(io.BytesIO(r.content))
    text = np.frombuffer(z.read(z.namelist()[0]), dtype='S1')
    text = text[:len(text) // RECORD * RECORD].reshape(-1, RECORD)
    ends = np.where(text[-1] == b',')[0]
    starts = np.concatenate([[0], ends + 1])
    ends = np.concatenate([ends, [RECORD - 2]])
    # The first four records are headings.
    text = text[4:]

    def column(i, rows=slice(None)):
        part = np.ascontiguousarray(text[rows, starts[i]:ends[i]])
        return part.view(f'S{ends[i] - starts[i]}').ravel().astype(float)

    lat, lon, parts = np.radians(column(24)), np.radians(column(25)), []
    for site, slat, slon in places:
        p, q = np.radians(slat), np.radians(slon)
        c = np.sin(p) * np.sin(lat) + np.cos(p) * np.cos(lat) * np.cos(lon - q)
        near = np.where(np.degrees(np.arccos(np.clip(c, -1, 1))) <= MAX_DEG)[0]
        if len(near):
            d = pd.DataFrame({n: column(i, near) for i, n in FIELDS.items()})
            d.insert(0, 'site', site)
            parts.append(d[d.c >= 3])
    RAW.mkdir(parents=True, exist_ok=True)
    (pd.concat(parts) if parts else pd.DataFrame(columns=['site', *FIELDS.values()])).to_csv(path, index=False)
    return name


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--start', help='first pass date (default: all passes)')
    ap.add_argument('--end', help='last pass date (default: all passes)')
    ap.add_argument('--passes', default=str(OUT / 'lro_passes.csv'))
    args = ap.parse_args()
    passes = pd.read_csv(args.passes, parse_dates=['time_utc'])
    if args.start:
        passes = passes[passes.time_utc >= args.start]
    if args.end:
        passes = passes[passes.time_utc < pd.Timestamp(args.end) + pd.Timedelta(days=1)]
    jobs = {}
    for r in passes.itertuples():
        s = get_site_by_name(r.site)
        for name in names_for(r.time_utc):
            jobs.setdefault(name, set()).add((r.site, s.lat, s.lon))
    print(len(passes), 'passes,', len(jobs), 'files', flush=True)
    with ProcessPoolExecutor(4) as ex:
        for i, done in enumerate(ex.map(fetch, sorted(jobs.items())), 1):
            if done.endswith('missing') or i % 50 == 0:
                print(i, done, flush=True)
    rows = []
    for r in passes.itertuples():
        parts = [pd.read_csv(RAW / f'{n}.csv') for n in names_for(r.time_utc) if (RAW / f'{n}.csv').exists()]
        parts = [d[(d.site == r.site) & ((d.jdate - r.julian_day).abs() < 120 / 86400)] for d in parts if len(d)]
        d = pd.concat(parts) if parts else []
        x = reduce_pass(d) if len(d) else None
        if x:
            rows.append({'site': r.site, 'time_utc': r.time_utc, 'track_distance_deg': r.track_distance_deg, **x})
    df = pd.DataFrame(rows).round({f'channel_{c}_K': 3 for c in range(3, 10)} | {'temperature_C': 3, 'local_time_h': 4, 'julian_day': 6})
    df.to_csv(OUT / 'diviner_passes.csv', index=False)
    print(f'wrote {OUT / "diviner_passes.csv"}: {len(df)} of {len(passes)} passes gave a temperature')


if __name__ == '__main__':
    main()
