"""Rebuild the study table from the training table, the site file and OMNI2.

Changes made to the training table:
1. Each site gets its own local time: the shared clock plus longitude / 15 hours.
2. Temperature is recomputed with the table's own formula at that local time.
3. Micrometeorite flux and dust are recomputed with the true length of each year.
4. Regolith depth and thermal inertia come from lunar_sites.py.
5. Kp, Bz, wind speed and density come from OMNI2 wherever it has a value.
6. Every target is the value on the next day. The last day has none.
Solar activity, radiation and moonquakes are not changed.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / '05_E_lipas_model'))
from lunar_physics import SIGMA_SB, _APOLLO_NIGHTSIDE_POLY_COEFFS
from lunar_sites import LUNAR_SITES

BASE = ROOT / 'data/ingested_extended/extended_training_window_B_ready.csv.xz'
OMNI = ROOT / 'data/archives/omni2_daily.csv.xz'
STUDY = ROOT / 'data/study/lipas_study_table.csv.xz'
CORE = ['solar_activity', 'radiation_mSv', 'temperature_C', 'moonquakes_per_day', 'meteor_flux_1e15', 'dust_g_cm3']
DRIVERS = ['solar_wind_speed', 'solar_wind_density', 'imf_bz', 'kp_index']


# The clock stored in the training table for every site: hours since a new Moon, as a 24 hour day.
def shared_clock(dates):
    return ((dates - pd.Timestamp('2000-01-06')).dt.days % 29.530588) / 29.530588 * 24.0


# The temperature formula that generated the training table, found by matching all its rows.
def table_temperature(lat, hour):
    lat = np.radians(np.asarray(lat, dtype=float))
    hour = np.asarray(hour, dtype=float) % 24.0
    c = np.cos(lat) * np.maximum(0.0, np.cos(np.pi * (hour - 12.0) / 12.0))
    day = np.maximum((1361.0 * 0.93 * np.maximum(c, 1e-300) / (0.95 * SIGMA_SB)) ** 0.25 - 273.15, -200.0)
    after = np.where(hour >= 18.0, hour - 18.0, hour + 6.0)
    night = np.polyval(_APOLLO_NIGHTSIDE_POLY_COEFFS, np.clip(after, 0.0, 12.0)) - (1.0 - np.cos(lat)) * 60.0
    return np.where((hour >= 6.0) & (hour <= 18.0) & (c > 1e-6), day, night)


def table_flux(dates, true_year_length=True):
    doy = dates.dt.day_of_year
    if true_year_length:
        phase = doy / np.where(dates.dt.is_leap_year, 366.0, 365.0)
    else:
        phase = (doy % 365) / 365.0
    return 1.6 * (1.0 + 0.18 * (0.5 + 0.5 * np.sin(2 * np.pi * phase)))


def table_dust(flux):
    return 1.5 + 0.08 * (flux - 1.6)


def build(base, omni):
    # Stop unless the formulas reproduce the training table, so only the listed changes are made.
    old = {'local_solar_time': shared_clock(base.date), 'temperature_C': table_temperature(base.lat, base.local_solar_time),
           'meteor_flux_1e15': table_flux(base.date, False), 'dust_g_cm3': table_dust(base.meteor_flux_1e15)}
    for col, value in old.items():
        gap = float(np.abs(base[col] - value).max())
        print(f'training table {col}: largest gap to its formula {gap:.1e}')
        if gap > 1e-6:
            raise SystemExit(f'{col} does not follow its formula')

    df = base.sort_values(['site', 'date']).reset_index(drop=True)
    df['local_solar_time'] = (shared_clock(df.date) + df.lon / 15.0) % 24.0
    df['hour_of_day'] = df.local_solar_time
    df['temperature_C'] = table_temperature(df.lat, df.local_solar_time)
    df['meteor_flux_1e15'] = table_flux(df.date)
    df['dust_g_cm3'] = table_dust(df.meteor_flux_1e15)
    sites = {s.name: s for s in LUNAR_SITES}
    df['regolith_depth'] = df.site.map(lambda s: sites[s].regolith_depth)
    df['thermal_inertia'] = df.site.map(lambda s: sites[s].thermal_inertia)

    omni = omni.drop_duplicates('date').set_index('date')[DRIVERS].reindex(df.date).reset_index(drop=True)
    df['drivers_filled'] = omni.isna().any(axis=1).astype(int)
    for c in DRIVERS:
        df[c] = omni[c].fillna(df[c])
    df['defaults_filled'] = (df.date == '2026-07-06').astype(int)
    df['moonquakes_filled'] = (df.moonquakes_per_day == 46.0).astype(int)

    for c in CORE:
        df[f'target_{c}'] = df.groupby('site')[c].shift(-1)
    # Six decimals are far finer than any input.
    num = df.select_dtypes('number').columns
    df[num] = df[num].round(6)
    return df


def main():
    ap = argparse.ArgumentParser(description='Rebuild the study table and compare it with the bundled copy.')
    ap.add_argument('--out', default=str(ROOT / 'rerun/lipas_study_table.csv.xz'))
    args = ap.parse_args()
    df = build(pd.read_csv(BASE, parse_dates=['date']), pd.read_csv(OMNI, parse_dates=['date']))
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out, index=False)
    print(f'wrote {out}: {len(df)} rows, {df.date.min().date()} to {df.date.max().date()}, {df.site.nunique()} sites')
    print(f'days with a filled driver: {df[df.drivers_filled == 1].date.nunique()}')
    if STUDY.exists() and out.resolve() != STUDY.resolve():
        ref = pd.read_csv(STUDY, parse_dates=['date'])
        num = ref.select_dtypes('number').columns
        same = list(ref.columns) == list(df.columns) and len(ref) == len(df) and ref.site.equals(df.site) \
            and np.allclose(ref[num], df[num], atol=2e-6, equal_nan=True)
        print('PASS: matches the bundled study table' if same else 'FAIL: differs from the bundled study table')
        raise SystemExit(0 if same else 1)


if __name__ == '__main__':
    main()
