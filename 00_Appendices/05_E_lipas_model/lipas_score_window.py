"""Score LIPAS, the network alone, the replicas and persistence on Window A or Window B."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
APP = ROOT.parent
sys.path[:0] = [str(ROOT), str(APP / '04_D_data/scripts')]

from build_study_table import table_temperature
from data_ingestion import diviner_temp_C
from lunar_physics import ARCHIVES, physics_temperature
from lunar_sites import get_site_by_name
from nextday_serve import LST_STEP_PER_DAY, site_temperature
from scoring import BLOCK_DAYS, score
from scripts.run_14day_flagship_study import (
    HAZARDS, MODEL_DIR, SITES, TABLE, WINDOWS, attach_history, attach_lstm_output, build_site_rows, load_model,
    load_table, predict, replica_vector, row_to_inputs,
)

# CRaTER and Diviner measurements, kept apart from the evaluation targets.
MEASURED = APP / '04_D_data/data/measurements'
BIAS_CARRY = json.loads((MODEL_DIR / 'archive_priors.json').read_text())['nextday_serve']['temperature']['bias_carry']
SHARED = ('solar_activity', 'radiation_mSv')


def daily_rows(df, start, end, model_dir):
    crater = pd.read_csv(MEASURED / 'crater_daily_dose.csv', parse_dates=['date']).set_index('date').surface_mSv_h
    rows = []
    for site in sorted(df.site.unique(), key=lambda s: (s not in SITES, s)):
        # The network and the solar rule both read the 72 days ending on the current day.
        sub = attach_lstm_output(attach_history(df, build_site_rows(df, site, start, end), site))
        table = df[df.site == site].set_index('date')
        for _, row in sub.iterrows():
            day = row['date']
            lipas, physics, network = predict(row, model_dir=model_dir)
            replica = replica_vector(row, physics)
            target = day + pd.Timedelta(days=1)
            rec = {'site': site, 'date': str(day.date()), 'target_date': str(target.date()), 'local_solar_time': row['local_solar_time']}
            for h in HAZARDS:
                rec.update({f'truth_{h}': row[f'target_{h}'], f'lipas_{h}': lipas[h], f'network_{h}': network[h],
                            f'replica_{h}': replica[h], f'persistence_{h}': row[h]})
            for h in SHARED:
                rec[f'recurrence27_{h}'] = table[h].get(target - pd.Timedelta(days=27), np.nan)
            # Radiation against CRaTER. In the second run today's radiation input is the CRaTER value.
            today = crater.get(day, np.nan)
            rec.update(truth_crater=crater.get(target, np.nan), persistence_crater=today,
                       recurrence27_crater=crater.get(target - pd.Timedelta(days=27), np.nan), lipas_crater=np.nan)
            if np.isfinite(today):
                inputs = row_to_inputs(row)
                inputs[HAZARDS.index('radiation_mSv')] = float(today)
                rec['lipas_crater'] = predict(row, inputs=inputs, model_dir=model_dir)[0]['radiation_mSv']
            rows.append(rec)
    return pd.DataFrame(rows)


# Temperature forecasts made 24 hours before each orbiter pass, for the local time of the pass.
def diviner_rows(daily, start, end):
    p = pd.read_csv(MEASURED / 'diviner_passes.csv', parse_dates=['time_utc'])
    p = p[(p.time_utc >= start) & (p.time_utc < end + pd.Timedelta(days=1))]
    climate = json.loads((MEASURED / 'diviner_climatology_2009_2015.json').read_text())['sites']
    network = daily.set_index(['site', 'target_date']).network_temperature_C
    rows = []
    for r in p.itertuples():
        s, h, doy = get_site_by_name(r.site), r.local_time_h, r.time_utc.day_of_year
        before = r.time_utc - pd.Timedelta(days=1)
        today = float(table_temperature(s.lat, h - LST_STEP_PER_DAY))
        lipas = site_temperature(s.lat, s.lon, h, doy) + BIAS_CARRY * (
            today - site_temperature(s.lat, s.lon, h - LST_STEP_PER_DAY, before.day_of_year))
        rows.append({
            'site': r.site, 'time_utc': r.time_utc, 'local_time_h': h, 'truth_diviner': r.temperature_C,
            'lipas': float(np.clip(lipas, -230.0, 130.0)),
            'network': network.get((r.site, str(r.time_utc.date())), np.nan),
            'replica': physics_temperature(s.lat, s.lon, h, s.albedo, s.emissivity, doy, s.terrain, s.thermal_inertia),
            'persistence': today, 'diviner_mean_2009_2015': diviner_temp_C(climate, r.site, h),
            'table_formula': float(table_temperature(s.lat, h)),
        })
    return pd.DataFrame(rows)


def groups(df):
    yield 'main sites', df[df.site.isin(SITES)]
    for s in SITES:
        yield s, df[df.site == s]
    yield 'all 12 sites', df


def score_all(daily, passes, w, start, end):
    days = [str(d.date()) for d in pd.date_range(start, end)]
    out = []

    def add(answer, hazard, group, sub, truth, columns):
        have = {k: sub[c] for k, c in columns.items()}
        for rec in score(sub[truth], have, sub.date, days, BLOCK_DAYS[w]):
            out.append({'window': w, 'answer': answer, 'hazard': hazard, 'sites': group, **rec})

    for group, sub in groups(daily):
        for h in HAZARDS:
            names = ['lipas', 'network', 'replica', 'persistence'] + (['recurrence27'] if h in SHARED else [])
            add('table', h, group, sub, f'truth_{h}', {n: f'{n}_{h}' for n in names})
        add('CRaTER, table input', 'radiation_mSv', group, sub, 'truth_crater',
            {n: f'{n}_radiation_mSv' for n in ('lipas', 'network', 'replica', 'persistence')})
        add('CRaTER, CRaTER input', 'radiation_mSv', group, sub, 'truth_crater',
            {n: f'{n}_crater' for n in ('lipas', 'persistence', 'recurrence27')})
    if len(passes):
        month = passes.time_utc.dt.strftime('%Y-%m')
        months = [str(m) for m in pd.period_range(start, end, freq='M')]
        names = ['lipas', 'network', 'replica', 'persistence', 'diviner_mean_2009_2015', 'table_formula']
        for group, sub in groups(passes):
            if len(sub):
                for rec in score(sub.truth_diviner, {n: sub[n] for n in names}, month[sub.index], months, 1 if w == 'A' else 0):
                    rec['days'] = int(sub.time_utc.dt.date.nunique())
                    out.append({'window': w, 'answer': 'Diviner', 'hazard': 'temperature_C', 'sites': group, **rec})
    return pd.DataFrame(out)


# Days on which the solar rule changed the forecast, and whether the change helped.
def solar_rule(daily):
    d = daily[daily.site == SITES[0]]
    gap = (d.lipas_solar_activity - d.truth_solar_activity).abs() - (d.persistence_solar_activity - d.truth_solar_activity).abs()
    changed = (d.lipas_solar_activity - d.persistence_solar_activity).abs() > 1e-6
    return {'days': len(d), 'changed': int(changed.sum()), 'better': int((changed & (gap < 0)).sum()), 'worse': int((changed & (gap > 0)).sum())}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--window-label', required=True, choices=['A', 'B'])
    ap.add_argument('--model-dir', default=str(MODEL_DIR), help='model folder (default: models/chosen7)')
    ap.add_argument('--csv', default=str(TABLE), help='study table')
    ap.add_argument('--out-dir', default=str(ROOT / 'rerun'), help='output folder (default: 05_E_lipas_model/rerun)')
    args = ap.parse_args()
    for extra in ('diviner/site_climatology.json', 'diviner/prp_polar_site_temps.json', 'mem3/mem3_flux_summary.json'):
        if (ARCHIVES / extra).exists():
            raise SystemExit(f'{ARCHIVES / extra} would change the physics formulas. Move it away to reproduce the scores.')
    w = args.window_label
    start, end = (pd.Timestamp(x) for x in WINDOWS[w])
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    load_model(args.model_dir)
    daily = daily_rows(load_table(args.csv), start, end, args.model_dir)
    passes = diviner_rows(daily, start, end)
    scores = score_all(daily, passes, w, start, end)
    daily[daily.site.isin(SITES)].to_csv(out / f'window{w}_rows.csv', index=False, float_format='%.7g')
    daily.to_csv(out / f'window{w}_rows_12_sites.csv.xz', index=False, float_format='%.7g')
    passes.to_csv(out / f'window{w}_diviner_passes.csv', index=False, float_format='%.7g')
    scores.to_csv(out / f'window{w}_scores.csv', index=False, float_format='%.7g')
    rule = solar_rule(daily)
    (out / f'window{w}_solar_rule.json').write_text(json.dumps(rule, indent=2) + '\n')
    main_scores = scores[scores.sites == 'main sites'].pivot_table(index=['answer', 'hazard'], columns='forecast', values='rmse', sort=False)
    print(main_scores.to_string(float_format='%.5g'))
    print('solar rule', rule)
    print(f'wrote window{w} files to {out}')


if __name__ == '__main__':
    main()
