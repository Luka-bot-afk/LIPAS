"""Download the orbiter position from JPL Horizons, then list its passes over the sites and its daily height."""
import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / '05_E_lipas_model'))
from lunar_sites import LUNAR_SITES

RAW = ROOT / 'rerun/raw/lro'
OUT = ROOT / 'rerun/measurements'
API = 'https://ssd.jpl.nasa.gov/api/horizons.api'
MOON_KM = 1737.4
MAX_DEG = 0.5
# Each window, plus the extra day needed for next day values. The prototype study uses 2025.
SPANS = {'A': ('2019-01-01', '2021-01-02'), 'B': ('2024-05-01', '2024-05-30'), '2025': ('2025-01-01', '2026-01-03')}


# The point of the Moon below the orbiter, every minute.
def fetch(start, stop):
    path = RAW / f'{start:%Y%m%d}.txt'
    if not (path.exists() and '$$EOE' in path.read_text()):
        q = {'format': 'text', 'COMMAND': "'301'", 'CENTER': "'@-85'", 'MAKE_EPHEM': "'YES'", 'EPHEM_TYPE': "'OBSERVER'",
             'START_TIME': f"'{start:%Y-%m-%d}'", 'STOP_TIME': f"'{stop:%Y-%m-%d}'", 'STEP_SIZE': "'1 m'", 'QUANTITIES': "'14,20'",
             'CSV_FORMAT': "'YES'", 'OBJ_DATA': "'NO'", 'CAL_FORMAT': "'JD'", 'ANG_FORMAT': "'DEG'"}
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(requests.get(API, params=q, timeout=600).text)
    body = path.read_text().split('$$SOE')[1].split('$$EOE')[0]
    p = [line.split(',') for line in body.strip().splitlines()]
    return np.array([[float(x[0]), float(x[3]), float(x[4]), float(x[5]) * 149597870.7 - MOON_KM] for x in p])


def unit(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)


def passes(track):
    v, out = unit(track[:, 1], track[:, 2]), []
    a, d = v[:-1], v[1:] - v[:-1]
    joined = np.diff(track[:, 0]) < 0.001
    for s in LUNAR_SITES:
        if s.name.startswith('Equatorial'):
            continue
        p = unit(s.lon, s.lat)
        u = np.clip(((p - a) * d).sum(1) / (d * d).sum(1), 0, 1)
        c = a + u[:, None] * d
        ang = np.degrees(np.arccos(np.clip(c @ p / np.linalg.norm(c, axis=1), -1, 1)))
        idx = np.where(joined & (ang < MAX_DEG))[0]
        for g in np.split(idx, np.where(np.diff(idx) > 20)[0] + 1) if len(idx) else []:
            k = g[np.argmin(ang[g])]
            jd = track[k, 0] + u[k] * (track[k + 1, 0] - track[k, 0])
            out.append({'site': s.name, 'julian_day': jd, 'track_distance_deg': ang[k], 'height_km': track[k, 3]})
    df = pd.DataFrame(out)
    df.insert(1, 'time_utc', pd.to_datetime(df.julian_day - 2440587.5, unit="D").dt.round("s"))
    # Near the pole the orbiter passes many times a day. The closest pass of each day is kept.
    polar = df.site.str.contains('Nobile Rim')
    near = df[polar].groupby(df.time_utc.dt.date)['track_distance_deg'].idxmin()
    df = df[~polar | df.index.isin(near)].sort_values('julian_day')
    # The prototype study is scored at the two main sites only.
    main_sites = df.site.str.startswith('Apollo 11') | df.site.str.contains('Nobile Rim')
    return df[main_sites | (df.time_utc < SPANS['2025'][0])]


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--window-label', choices=list(SPANS), nargs='*', default=list(SPANS))
    args = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    parts = []
    for w in args.window_label:
        start, end = (pd.Timestamp(x) for x in SPANS[w])
        edges = [start, *pd.date_range(start + pd.Timedelta(days=1), end, freq='MS'), end]
        for a, b in zip(edges[:-1], edges[1:]):
            if a < b:
                parts.append(fetch(a, b))
                print('track', a.date(), 'to', b.date(), flush=True)
    track = np.concatenate(parts)
    track = track[np.unique(track[:, 0], return_index=True)[1]]
    passes(track).round(6).to_csv(OUT / 'lro_passes.csv', index=False)
    day = pd.to_datetime(track[:, 0] - 2440587.5, unit='D').round('min')
    # Share of the dose that reaches the orbiter from open sky, compared with the open half sky at the surface.
    factor = 1.0 / (1.0 + np.sqrt(1.0 - (MOON_KM / (MOON_KM + track[:, 3])) ** 2))
    daily = pd.DataFrame({'date': day.strftime('%Y-%m-%d'), 'height_km': track[:, 3], 'surface_factor': factor}).groupby('date')
    daily = daily.mean()[daily.size() >= 1440].round(6)
    daily.to_csv(OUT / 'lro_daily_height.csv')
    print('wrote', OUT / 'lro_passes.csv', 'and', OUT / 'lro_daily_height.csv')


if __name__ == '__main__':
    main()
