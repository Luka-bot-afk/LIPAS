"""Run a scripted spacewalk at Apollo 11 from many start days and record when each path gives an alert."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / '05_E_lipas_model'))
from lunar_physics import physics_radiation
from scripts.run_14day_flagship_study import (
    DRIVERS, EXPANDED_FEATURE_NAMES, MODEL_DIR, SITES, TABLE, WINDOWS, attach_history, build_site_rows, load_model,
    load_table, lstm_predict_batch, predict, row_to_inputs,
)

SITE = SITES[0]
# 7 h 37 min, the length of the second Apollo 17 spacewalk. The last step is shorter.
MINUTES = 457
TIMES = [*range(0, MINUTES, 5), MINUTES]
LUNAR_HOURS_PER_MINUTE = 24.0 / (29.530588 * 1440.0)
# Only the proton caution of 10 has a cited source, the NOAA S1 level.
LIMITS = {'radiation_caution': 0.095, 'radiation_stop': 0.15, 'solar_caution': 14.0, 'solar_stop': 22.0,
          'proton_caution': 10.0, 'proton_stop': 50.0}
STOP_LIMITS = (0.10, 0.11, 0.12, 0.13, 0.14, 0.145, 0.15, 0.16, 0.17, 0.18, 0.19, 0.20)
WAIT_MINUTES = 30
PATHS = ('lipas', 'physics', 'goes', 'combined')
SCRIPTS = ('storm', 'storm_without_protons', 'quiet')


# Scripted drivers at minute t. The first changed steps are T+45 for solar activity, T+50 for Bz,
# T+60 for Kp and T+75 for protons. Bz returns to minus 2 nT at T+160.
def drivers(t, script):
    if script == 'quiet':
        t = 0
    solar = (5.0 if t < 40 else 5.0 + 18.0 * (t - 40) / 30.0 if t < 70 else 23.0 + 8.0 * (t - 70) / 50.0 if t < 120
             else 31.0 - 10.0 * (t - 120) / 80.0 if t < 200 else max(6.0, 21.0 - 0.04 * (t - 200)))
    kp = 2.5 if t < 55 else 2.5 + 5.0 * (t - 55) / 45.0 if t < 100 else 7.5 if t < 180 else max(2.5, 7.5 - 0.025 * (t - 180))
    bz = -1.0 if t < 50 else -12.0 if t < 160 else -2.0
    protons = (1.0 if t < 70 or script == 'storm_without_protons' else 1.0 + 80.0 * (t - 70) / 50.0 if t < 120
               else 81.0 - 40.0 * (t - 120) / 100.0 if t < 220 else max(1.0, 41.0 - 0.15 * (t - 220)))
    return {'solar_activity': solar, 'kp_index': kp, 'imf_bz': bz, 'proton_flux': protons,
            'solar_wind_speed': 400.0 + max(0.0, kp - 2.5) * 80.0, 'solar_wind_density': 5.0 + max(0.0, kp - 2.5) * 2.0}


def level(value, caution, stop):
    return 2 if value >= stop else 1 if value >= caution else 0


# An alert drops only after 30 minutes in a row below its level.
def with_wait(levels):
    out, held, since = [], 0, None
    for t, x in zip(TIMES, levels):
        if x >= held:
            held, since = x, None
        else:
            since = t if since is None else since
            if t - since >= WAIT_MINUTES:
                held = max(y for u, y in zip(TIMES, levels) if since <= u <= t)
                since = None
        out.append(held)
    return out


def raw_levels(rows, stop=LIMITS['radiation_stop']):
    def hazard(rad, solar):
        return max(level(rad, LIMITS['radiation_caution'], stop), level(solar, LIMITS['solar_caution'], LIMITS['solar_stop']))
    goes = [level(r['proton_flux'], LIMITS['proton_caution'], LIMITS['proton_stop']) for r in rows]
    physics = [hazard(r['physics_radiation'], r['solar_activity']) for r in rows]
    return {'lipas': [hazard(r['lipas_radiation'], r['lipas_solar']) for r in rows], 'physics': physics, 'goes': goes,
            'combined': [max(a, b) for a, b in zip(physics, goes)]}


def first(levels, value):
    return next((t for t, x in zip(TIMES, levels) if x >= value), None)


# First minute from which the path stays at go, after its last alert.
def clear(levels):
    last = max((i for i, x in enumerate(levels) if x > 0), default=None)
    return None if last is None or last == len(levels) - 1 else TIMES[last + 1]


# The spacewalk from one base row. Every step gives LIPAS the scripted drivers as today's values.
def simulate(base, script, model_dir):
    rows, jobs = [], []
    col = {c: i for i, c in enumerate(EXPANDED_FEATURE_NAMES)}
    for t in TIMES:
        d = drivers(t, script)
        row = base.copy()
        hour = (float(base['local_solar_time']) + t * LUNAR_HOURS_PER_MINUTE) % 24.0
        rad = physics_radiation(d['solar_activity'], d['kp_index'], d['proton_flux'], float(base['lat']), d['imf_bz'], d['solar_wind_speed'])
        row['solar_activity'], row['radiation_mSv'], row['local_solar_time'], row['hour_of_day'] = d['solar_activity'], rad, hour, hour
        for c in DRIVERS:
            row[c] = d[c]
        hist = np.array(base['history'], dtype=float)
        hist[-1] = [float(row[c]) for c in EXPANDED_FEATURE_NAMES]
        jobs.append((row, hist))
        rows.append({'t_min': t, 'local_solar_time': hour, **d, 'physics_radiation': rad})
    network = lstm_predict_batch([h for _, h in jobs])
    for rec, (row, hist), n in zip(rows, jobs, network):
        f = predict(row, row_to_inputs(row), hist, n, model_dir)[0]
        rec.update(lipas_radiation=f['radiation_mSv'], lipas_solar=f['solar_activity'], lipas_temperature_C=f['temperature_C'])
    return rows


def alerts(rows, stop=LIMITS['radiation_stop']):
    lv = {k: with_wait(v) for k, v in raw_levels(rows, stop).items()}
    return lv, {k: {'caution': first(v, 1), 'stop': first(v, 2), 'all_clear': clear(v)} for k, v in lv.items()}


def spread(values):
    known = [v for v in values if v is not None]
    return {'median': float(np.median(known)) if known else None, 'min': min(known, default=None), 'max': max(known, default=None),
            'days_with_alert': len(known), 'days': len(values)}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--csv', default=str(TABLE))
    ap.add_argument('--model-dir', default=str(MODEL_DIR))
    ap.add_argument('--day', help='run one start day, YYYY-MM-DD, instead of all days')
    ap.add_argument('--out-dir', default=str(HERE / 'rerun/mission'))
    args = ap.parse_args()
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    load_model(args.model_dir)
    df = load_table(args.csv)
    if args.day:
        day = pd.Timestamp(args.day)
        base = build_site_rows(df, SITE, day, day)
        if base.empty:
            raise SystemExit(f'{args.day} is not in the study table')
        parts = [attach_history(df, base, SITE)]
    else:
        parts = [attach_history(df, build_site_rows(df, SITE, *map(pd.Timestamp, w)), SITE) for w in WINDOWS.values()]
        # Start in lunar morning, so the whole spacewalk is in daylight.
        parts = [p[(p.local_solar_time >= 7.0) & (p.local_solar_time < 10.0)] for p in parts]
    base = pd.concat(parts, ignore_index=True)
    names = {0: 'go', 1: 'caution', 2: 'stop'}
    per_day, limit_rows, events = [], [], {'site': SITE, 'minutes': MINUTES, 'limits': LIMITS, 'wait_minutes': WAIT_MINUTES,
                                           'start_days': len(base), 'example_day': str(base.date[0].date())}
    for script in SCRIPTS:
        by_limit = {s: [] for s in STOP_LIMITS}
        for i, row in base.iterrows():
            rows = simulate(row, script, args.model_dir)
            lv, al = alerts(rows)
            # Danger is protons at or above the GOES caution, so the GOES path sets the reference.
            danger = first([level(r['proton_flux'], LIMITS['proton_caution'], np.inf) for r in rows], 1)
            for p in PATHS:
                per_day.append({'script': script, 'start_day': str(row['date'].date()), 'path': p, 'danger_starts': danger, **al[p]})
            for s in STOP_LIMITS:
                by_limit[s].append(alerts(rows, s)[1])
            if i == 0:
                t = pd.DataFrame(rows)
                for p in PATHS:
                    t[f'{p}_status'] = [names[x] for x in lv[p]]
                t.to_csv(out / f'example_{script}.csv', index=False, float_format='%.6g')
                events[f'example_{script}'] = {'danger_starts': danger, **al}
        for s, days in by_limit.items():
            for p in ('lipas', 'physics', 'combined'):
                x = spread([d[p]['stop'] for d in days])
                limit_rows.append({'script': script, 'radiation_stop_limit': s, 'path': p, **{f'stop_{k}': v for k, v in x.items()}})
    per_day = pd.DataFrame(per_day)
    for script in SCRIPTS:
        events[f'all_days_{script}'] = {
            p: {k: spread([None if pd.isna(v) else int(v) for v in g[k]]) for k in ('caution', 'stop', 'all_clear')}
            for p, g in per_day[per_day.script == script].groupby('path', sort=False)}
    per_day.to_csv(out / 'alerts_by_start_day.csv', index=False)
    pd.DataFrame(limit_rows).to_csv(out / 'stop_limit_check.csv', index=False)
    (out / 'events.json').write_text(json.dumps(events, indent=2) + '\n')
    for key in ('example_storm', 'all_days_storm', 'all_days_storm_without_protons', 'all_days_quiet'):
        print(key, json.dumps(events[key]))
    print(f'wrote 6 files to {out}')


if __name__ == '__main__':
    main()
